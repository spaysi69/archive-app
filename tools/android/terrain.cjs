// Runs the Android application with an invented plan: node terrain.cjs <source folder> <work folder> <apk>. Needs a started emulator and adb.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const [, , src, work, apk] = process.argv, R = path.resolve(work), ADB = path.join(process.env.ANDROID_HOME, 'platform-tools/adb'), APP = 'com.sigram.terrain';
const adb = (...a) => execFileSync(ADB, a, { encoding: 'utf8', maxBuffer: 1e8, timeout: 90000 }), sh = c => { try { return adb('shell', c).trim(); } catch (e) { return String(e.stdout || '').trim(); } };
const W = ms => new Promise(r => setTimeout(r, ms)), shot = n => fs.writeFileSync(path.join(R, 'shots', n + '.png'), execFileSync(ADB, ['exec-out', 'screencap', '-p'], { maxBuffer: 1e8 }));
let bad = 0; const T = (n, c) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n); };
let ws = null;
/** the page inside the application, through the debugging door that test versions of Android leave open */
async function page() {
  if (ws) { try { ws.close(); } catch { /* already gone */ } ws = null; }
  for (let i = 0; i < 40; i++) {
    try {
      const pid = sh('pidof ' + APP); if (!pid) throw 0; adb('forward', 'tcp:9333', 'localabstract:webview_devtools_remote_' + pid);
      const t = (await (await fetch('http://127.0.0.1:9333/json')).json()).find(x => x.type === 'page' && /terrain/.test(x.url)); if (!t) throw 0;
      ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((y, n) => { ws.onopen = y; ws.onerror = n; });
      let k = 0; const w = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (w.has(m.id)) { w.get(m.id)(m); w.delete(m.id); } };
      const ev = async x => { const r = await Promise.race([new Promise(r => { w.set(++k, r); ws.send(JSON.stringify({ id: k, method: 'Runtime.evaluate', params: { expression: x, awaitPromise: true, returnByValue: true, userGesture: true } })); }), W(20000).then(() => null)]); if (!r) return null; if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
      if (await ev('document.readyState') === 'complete' && await ev("!!document.querySelector('#app').children.length")) return ev;
    } catch { /* not yet */ }
    await W(1000);
  }
  throw new Error('the page did not open');
}
const until = async (ev, x, s = 15) => { for (let i = 0; i < s * 2; i++) { if (await ev(x)) return true; await W(500); } return false; };
const top = () => (/(?:topResumedActivity|ResumedActivity|mResumedActivity)[^\n]*? ([\w.]+)\/[\w.$]+/.exec(sh('dumpsys activity activities')) || [])[1] || '';
const go = (...a) => adb('shell', 'am', 'start', '-n', APP + '/.Main', ...a);

(async () => {
  fs.mkdirSync(path.join(R, 'shots'), { recursive: true }); fs.mkdirSync(path.join(R, 'arch/.archive'), { recursive: true });
  const M = path.resolve(src, 'src/main'), { Hub } = require(M + '/store.js'), { Lights } = require(M + '/lights.js'), { Field } = require(M + '/field.js');
  const box = (a, o, h) => [[a - h, o - h], [a - h, o + h], [a + h, o + h], [a + h, o - h], [a - h, o - h]];
  const L = new Lights(new Hub(path.join(R, 'arch'))), me = { id: 'a', name: 'Agent Exemple', role: 'admin' };
  await L.importPlan({ format: 'sigram-lights', version: 1, commune: 'Commune Exemple', limit: box(10, 10, .01), quarters: [{ n: 1, name: 'Hay Exemple', at: [10, 10], ring: box(10, 10, .005) }], transformers: [], streets: ['Rue Exemple'],
    poles: Array.from({ length: 30 }, (_, i) => [1, i + 1, 10 + i * 3e-4, 10, 0]), seen: [[9.999, 10.001, 1]], seenOn: '2025-01-01', roads: [[[9.996, 10], [10.004, 10]]] });
  const F = new Field(L.hub, L, { byId: () => me }, fetch), { id, link } = await F.add({ name: 'Essai' }, me), code = link.split('#')[1], map = `SIGRAM-CARTE ${id}\n${(await F.mapFile(id, me)).toString('base64')}\n`;

  console.log('Android', sh('getprop ro.build.version.release'), (/com\.google\.android\.webview[^\n]*|com\.android\.webview[^\n]*/.exec(sh('dumpsys webviewupdate')) || [''])[0].slice(0, 80));
  T('installed', /Success/.test(adb('install', '-r', apk)));
  // the first opening with no network at all: the copy inside the application
  sh('cmd connectivity airplane-mode enable'); sh('svc wifi disable'); sh('svc data disable'); await W(3000); go(); let ev = await page();
  T('opens without network, from the copy inside', await until(ev, "/SIGRAM/.test(document.body.textContent)", 20)); shot('1-offline');
  sh('am force-stop ' + APP); sh('pm clear ' + APP);   // still without network: what is tried is the copy of this commit, not the page that is live today

  // opened by the phone's page, with the code of SIGRAM
  for (const p of ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'CAMERA']) sh(`pm grant ${APP} android.permission.${p}`);
  adb('emu', 'geo', 'fix', '10.00002', '10.00061');
  go(); ev = await page(); T('says it is the application', await ev("/ SigramTerrain\\//.test(navigator.userAgent)")); T('does not offer to install itself', !await ev("!!document.querySelector('a[href$=\".apk\"]')")); for (let i = 0; i < 3; i++) shot('2-opening-' + i); T('the opening ends by itself', await until(ev, 'Opening.over', 15)); console.log('      opening:', await ev("Opening.why||'the film'")); await W(700); shot('2-welcome');
  await ev("document.querySelector('[data-h=scan]').click()"); T('the camera shows in the page', await until(ev, "(document.querySelector('video')||{}).videoWidth>0")); shot('3-scan');
  sh('input keyevent 4'); await W(1500); T('back closes the camera, not the application', !await ev("!!document.querySelector('.veil')") && top() === APP);
  adb('shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-c', 'android.intent.category.BROWSABLE', '-d', `'sigram-terrain://lier?c=${code}'`); await W(4000); ev = await page();
  T('linked by the code', await until(ev, "!!document.querySelector('[data-f=map]')")); shot('4-linked');
  await ev(`(()=>{const i=document.querySelector('[data-f=map]'),d=new DataTransfer();d.items.add(new File([${JSON.stringify(map)}],'carte.txt',{type:'text/plain'}));i.files=d.files;i.onchange()})()`);
  T('the map is there', await until(ev, "!!document.querySelector('#pole')", 25)); await W(1500); T('no download offered without a network', await ev("!document.querySelector('.veil')"));
  for (let i = 0; i < 6; i++) { adb('emu', 'geo', 'fix', '10.00002', (10.00061 + i * 1e-6).toFixed(6)); await W(1000); }
  T('the GPS brings the nearest pole', await until(ev, "/EP-01-003/.test((document.querySelector('#pole h2')||{}).textContent)", 30)); console.log('     ', await ev("document.querySelector('.gps').textContent+' | '+(document.querySelector('.far')||{}).textContent")); await W(1500); shot('5-pole');
  T('the map fills the screen', await ev("document.querySelector('#map').clientHeight>innerHeight*.4 && document.querySelector('.gps').getBoundingClientRect().left>=0"));
  T('fits the screen', await ev("document.documentElement.scrollWidth<=innerWidth && document.querySelector('[data-b=ok]').getBoundingClientRect().bottom<=innerHeight"));
  await ev("document.querySelector('[data-b=ok]').click()"); await W(1200); T('answered, on to the next', await ev("!/EP-01-003/.test(document.querySelector('#pole h2').textContent)"));
  // a photo with the telephone's own camera
  await ev("document.querySelector('[data-b=photo]').click()"); await W(6000); const cam = top(); T('the camera of the telephone opens: ' + cam, cam && cam !== APP); shot('6-camera');
  for (let i = 0; i < 10 && top() !== APP; i++) {
    const ui = (sh('uiautomator dump /sdcard/u.xml >/dev/null; cat /sdcard/u.xml')).split('<node').filter(n => /clickable="true"/.test(n)), hit = re => { const n = ui.find(n => re.test(n)), b = n && /bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/.exec(n); if (b) sh(`input tap ${(+b[1] + +b[3]) / 2} ${(+b[2] + +b[4]) / 2}`); return !!b; };
    hit(/text="(NEXT|Next|OK|Allow|ALLOW|While using the app|GOT IT)"/) || hit(/(id\/done|content-desc="(Done|OK|Valider)")/) || hit(/(id\/shutter|content-desc="(Shutter|Take photo)")/i) || sh('input keyevent 27'); if (i > 3) console.log('      camera:', ui.map(n => (/content-desc="([^"]*)"/.exec(n) || [])[1] + '/' + (/resource-id="([^"]*)"/.exec(n) || [])[1]).join(', ')); await W(4000);
  }
  await W(2000); T('the photo comes back into the application', top() === APP && await until(ev, "/Photo/.test(document.querySelector('#toast').textContent)||/\\(1\\)/.test(document.querySelector('[data-b=photo]').textContent)", 10)); shot('7-photo');
  // handing the work over as a file
  await ev("document.querySelector('[data-b=mail]').click()"); await W(700); await ev("document.querySelector('[data-s=file]').click()"); await W(1500); await ev("document.querySelector('[data-s=share]').click()"); await W(5000); const sheet = top(); T('sharing opens: ' + sheet, sheet && sheet !== APP); shot('8-share'); sh('input keyevent 4'); await W(1500);
  if (top() !== APP) { sh('input keyevent 4'); await W(1000); }
  const f = sh(`run-as ${APP} ls 2>/dev/null; su 0 sh -c 'cat /data/data/${APP}/cache/lent/terrain-*.txt'`), txt = /SIGRAM-TERRAIN [0-9a-f]{12}\s+[\w+/=\s-]+/.exec(f);
  if (txt) { const s = await F.takeFile(Buffer.from(txt[0])); console.log('     ', JSON.stringify(s)); T('SIGRAM reads the file, photo included', s.ok >= 1 && s.no === 0); console.log('     ', (await F.did(me)).list.map(x => [x.t.slice(11, 16), x.phone, x.code, x.a, x.s || ''].join(' ')).join(' | ')); } else T('SIGRAM reads the file', false);
  // closed, no network, opened again
  sh('am force-stop ' + APP); sh('cmd connectivity airplane-mode enable'); sh('svc wifi disable'); sh('svc data disable'); await W(2000); go(); ev = await page(); T('opened again without network: the map is still there', await until(ev, "!!document.querySelector('#pole')", 25)); await W(2500); shot('9-again');
  // and with the network, the page of the commune
  sh('am force-stop ' + APP); sh('cmd connectivity airplane-mode disable'); sh('svc wifi enable'); sh('svc data enable'); await W(8000); go(); ev = await page(); T('opens with the network too, the work still there', await until(ev, "!!document.querySelector('#pole')", 25));
  const crash = sh(`logcat -d -b crash | grep -c ${APP}`); T('no crash', crash === '0'); if (crash !== '0') console.log(sh('logcat -d -b crash').slice(0, 3000));
})().catch(e => { bad++; console.log('ERR', e.message); try { shot('error'); console.log(sh('logcat -d -b crash').slice(0, 3000)); } catch { /* nothing more to show */ } }).finally(() => { if (ws) ws.close(); process.exit(bad ? 1 : 0); });
