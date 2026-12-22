#!/usr/bin/env node
/*
 * The app's source lives in updates/: every file once, compressed, under its SHA-256, and the list in
 * updates/manifest.json. This turns it into a normal folder to work in, and back into a release.
 *
 *   node tools/app.mjs unpack <folder>   the app's source, every file checked
 *   node tools/app.mjs pack <folder>     the folder becomes the release: files, manifest, VERSION, README
 *   node tools/app.mjs check             the release in this repository is complete and consistent
 *
 * The version comes from <folder>/package.json. Nothing is published before the commit is on main:
 * from then on the installed copies offer it.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p);
const STORE = at('updates', 'files'), LIST = at('updates', 'manifest.json');
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const stop = msg => { console.error('Stopped: ' + msg); process.exit(1); };
const manifest = () => JSON.parse(fs.readFileSync(LIST, 'utf8'));
const stored = h => zlib.gunzipSync(fs.readFileSync(path.join(STORE, h + '.gz')));
const nums = v => /^\d+\.\d+\.\d+$/.test(v) ? v.split('.').map(Number) : stop(`"${v}" is not a version like 1.11.0`);
const older = (a, b) => { const x = nums(a), y = nums(b), i = x.findIndex((n, k) => n !== y[k]); return i >= 0 && x[i] < y[i]; };
// what the installed copies have been offered: a version not on main yet can still be packed again
const published = () => { try { return execFileSync('git', ['show', 'origin/main:VERSION'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return manifest().version; } };

function unpack(dir) {
  if (fs.existsSync(dir) && fs.readdirSync(dir).length) stop(`${dir} is not empty`);
  const m = manifest();
  for (const [rel, [h]] of Object.entries(m.files)) {
    const b = stored(h); if (sha(b) !== h) stop(`${rel} is damaged`);
    const to = path.join(dir, rel);
    fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, b);
  }
  console.log(`${Object.keys(m.files).length} files of ${m.version} in ${dir}`);
}

function walk(dir, rel = '') {
  return fs.readdirSync(path.join(dir, rel)).sort().flatMap(n => {
    const r = rel ? `${rel}/${n}` : n;
    return fs.statSync(path.join(dir, r)).isDirectory() ? walk(dir, r) : [r];
  });
}

function pack(dir) {
  const old = manifest(), pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')), v = pkg.version;
  if (older(v, old.version)) stop(`package.json says ${v}, the release here is already ${old.version}`);
  const files = {}, content = {};
  for (const rel of walk(dir)) { const b = fs.readFileSync(path.join(dir, rel)), h = sha(b); files[rel] = [h, b.length]; content[h] = b; }
  // boot.js starts the versions downloaded later: installed copies refuse a release whose boot.js is not theirs
  if (!files['src/boot.js'] || files['src/boot.js'][0] !== old.boot) stop('src/boot.js has changed: that needs a new installer, not an update');
  for (const rel of ['package.json', 'src/main/main.js', 'src/renderer/index.html']) if (!files[rel]) stop(`${rel} is missing from ${dir}`);
  const names = new Set([...Object.keys(files), ...Object.keys(old.files)]);
  const diff = [...names].filter(f => (files[f] || [])[0] !== (old.files[f] || [])[0]);
  if (diff.length && !older(published(), v)) stop(`${diff.length} files changed but ${v} is already published: raise the version in package.json`);

  let added = 0, dropped = 0;
  for (const [h, b] of Object.entries(content)) { const p = path.join(STORE, h + '.gz'); if (!fs.existsSync(p)) { fs.writeFileSync(p, zlib.gzipSync(b, { level: 9 })); added++; } }
  for (const n of fs.readdirSync(STORE)) if (!content[n.slice(0, -3)]) { fs.unlinkSync(path.join(STORE, n)); dropped++; }
  fs.writeFileSync(LIST, JSON.stringify({ version: v, electron: old.electron, boot: old.boot, files }));
  fs.writeFileSync(at('VERSION'), v + '\n');
  const readme = fs.readFileSync(at('README.md'), 'utf8');
  fs.writeFileSync(at('README.md'), readme.replace(/(Current version: \*\*)[\d.]+(\*\*)/, `$1${v}$2`));
  for (const f of diff) console.log((files[f] ? old.files[f] ? 'changed  ' : 'new      ' : 'removed  ') + f);
  console.log(`${v}: ${diff.length} files differ from ${old.version}; ${added} stored, ${dropped} old ones removed`);
  check();
}

function check() {
  const m = manifest(), bad = [], used = new Set();
  for (const [rel, [h, size]] of Object.entries(m.files)) {
    used.add(h);
    try { const b = stored(h); if (sha(b) !== h || b.length !== size) bad.push(`${rel}: the stored file is not the one listed`); }
    catch { bad.push(`${rel}: not in updates/files`); }
  }
  for (const n of fs.readdirSync(STORE)) if (!used.has(n.replace(/\.gz$/, ''))) bad.push(`updates/files/${n}: listed nowhere`);
  const v = fs.readFileSync(at('VERSION'), 'utf8').trim(), readme = fs.readFileSync(at('README.md'), 'utf8');
  if (v !== m.version) bad.push(`VERSION says ${v}, the manifest ${m.version}`);
  if (!bad.length && JSON.parse(stored(m.files['package.json'][0])).version !== v) bad.push('package.json has another version');
  if (!m.files['src/boot.js'] || m.files['src/boot.js'][0] !== m.boot) bad.push('src/boot.js is not the one named by "boot"');
  if (!readme.includes(`Current version: **${v}**`)) bad.push(`README.md does not give ${v} as the current version`);
  if (!readme.includes(`## What changed in ${v}\n`)) bad.push(`README.md does not say what changed in ${v}`);
  if (bad.length) stop(`${bad.length} problems\n  ` + bad.slice(0, 20).join('\n  '));
  console.log(`${v}: ${Object.keys(m.files).length} files, all present and intact`);
}

const [cmd, dir] = process.argv.slice(2);
if (cmd === 'check') check();
else if ((cmd === 'unpack' || cmd === 'pack') && dir) (cmd === 'pack' ? pack : unpack)(path.resolve(dir));
else stop('node tools/app.mjs unpack <folder> | pack <folder> | check');
