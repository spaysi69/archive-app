// Installs the real installer on a Windows that never had SIGRAM and looks at its first screen: node install.cjs <work folder>
const { _electron } = require('playwright-core'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const R = path.resolve(process.argv[2]), ROOT = path.resolve(__dirname, '../..'), at = n => path.join(ROOT, n), want = /Archive-Setup-([\d.]+)\.exe/.exec(fs.readFileSync(at('Install.bat'), 'utf8'))[1];
let bad = 0; const T = (n, c) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n); };
const reg = n => { try { return execFileSync('reg', ['query', 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ma.aitmelloul.archive', '/v', n]).toString().trim().split(/\s{2,}/).pop(); } catch { return ''; } };
const wait = async (f, s) => { for (let i = 0; i < s * 2; i++) { if (f()) return true; await new Promise(r => setTimeout(r, 500)); } return false; };
const close = () => { try { execFileSync('taskkill', ['/F', '/IM', 'Archive.exe'], { stdio: 'ignore' }); } catch {} };
(async () => {
  fs.mkdirSync(path.join(R, 'shots'), { recursive: true });
  const b = Buffer.concat([fs.readFileSync(at('Archive-Setup.part0')), fs.readFileSync(at('Archive-Setup.part1'))]), exe = path.join(R, 'setup.exe');
  T('the installer is the one SHA256 names', crypto.createHash('sha256').update(b).digest('hex') === fs.readFileSync(at('SHA256'), 'utf8').trim()); fs.writeFileSync(exe, b);
  const dir = path.join(process.env.LOCALAPPDATA, 'Programs', 'Archive'), prog = path.join(dir, 'Archive.exe');
  execFileSync(exe, ['/S'], { timeout: 240000 }); T('installed', await wait(() => fs.existsSync(prog) && reg('DisplayVersion'), 60));
  T('Windows shows ' + reg('DisplayVersion'), reg('DisplayVersion') === want);
  T('version of the program', execFileSync('powershell', ['-NoProfile', '-Command', `(Get-Item '${prog}').VersionInfo.ProductVersion`]).toString().trim().startsWith(want));
  await new Promise(r => setTimeout(r, 3000)); close(); await new Promise(r => setTimeout(r, 1500));
  // a computer that knows nothing: neither settings nor archive
  fs.rmSync(path.join(process.env.APPDATA, 'Archive'), { recursive: true, force: true });
  const app = await _electron.launch({ executablePath: prog, args: [], env: { ...process.env } }), page = await app.firstWindow(), errs = [];
  page.on('pageerror', e => errs.push(e.message));
  try {
    await page.waitForSelector('.login input[type=password]', { timeout: 60000 }); T('straight to the sign-in screen', true);
    T('no shared folder asked', await page.locator('.welcome').count() === 0);
    T('runs ' + want + ' at once', (await page.evaluate(() => api.update.get())).current === want);
    T('from the installed program', await app.evaluate(({ app }) => app.isPackaged && app.getAppPath().endsWith('app.asar')));
  } catch (e) { T(e.message.slice(0, 200), false); }
  await page.waitForTimeout(1500); await page.screenshot({ path: path.join(R, 'shots', 'first.png') }); T('no error ' + errs.join(' | ').slice(0, 300), !errs.length);
  await app.close().catch(() => {}); close();
  execFileSync(exe, ['/S'], { timeout: 240000 }); await new Promise(r => setTimeout(r, 4000)); close(); T('installed again over itself', reg('DisplayVersion') === want && fs.existsSync(prog));
  await new Promise(r => setTimeout(r, 1500)); execFileSync(path.join(dir, 'Uninstall Archive.exe'), ['/S']); T('uninstalled', await wait(() => !fs.existsSync(prog), 60));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
