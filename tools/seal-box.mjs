/*
 * Puts the address and the password of the phones' letterbox in the next update, encrypted like the plan (tools/seal-plan.mjs).
 *   node tools/seal-box.mjs <rev> <address> <file holding the password> <source folder> <plan.json> [an earlier plan.json ...]
 * The archives that hold one of these plans connect to it by themselves. Raise <rev> when the address or the password changes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const [rev, url, word, dir, ...plans] = process.argv.slice(2), token = word && fs.readFileSync(word, 'utf8').trim();
if (!(Number(rev) > 0) || !/^https:\/\/[\w.-]+$/.test(url || '') || !token || !plans.length) { console.error('node tools/seal-box.mjs <rev> <address> <password file> <source folder> <plan.json> [...]'); process.exit(1); }
const { seal, open } = createRequire(import.meta.url)(path.resolve(dir, 'src/main/lights-sealed.js'));
const round = l => l.map(x => x.map(v => Math.round(v * 1e6) / 1e6)), limits = [...new Map(plans.map(f => round(JSON.parse(fs.readFileSync(f, 'utf8')).limit)).map(l => [JSON.stringify(l), l])).values()];
const text = seal({ rev: Number(rev), url, token }, limits);
for (const l of limits) if (open(JSON.parse(text), l).token !== token) throw new Error('the sealed letterbox does not open');
if (text.includes(token) || text.includes(url)) throw new Error('not sealed');
fs.writeFileSync(path.join(dir, 'src/main/field-box.sealed'), text);
console.log(`letterbox sealed for ${limits.length} outline(s)`);
