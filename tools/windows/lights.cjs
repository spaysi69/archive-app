// Runs the packed app on Windows with an invented plan: node lights.cjs <source folder> <work folder>
const { _electron } = require('playwright-core'), fs = require('fs'), path = require('path');
const [, , src, work] = process.argv, R = path.resolve(work), J = JSON.stringify;
(async () => {
  for (const d of ['arch', 'cfg/Archive', 'shots']) fs.mkdirSync(path.join(R, d), { recursive: true });
  fs.writeFileSync(path.join(R, 'cfg/Archive/settings.json'), J({ lang: 'fr', frDefault: true, introSeen: true }));
  const box = (a, o, h) => [[a - h, o - h], [a - h, o + h], [a + h, o + h], [a + h, o - h], [a - h, o - h]];
  const plan = { format: 'sigram-lights', version: 1, commune: 'Commune Exemple', limit: box(10, 10, .01), quarters: [{ n: 1, name: 'Hay Exemple', at: [10, 10], ring: box(10, 10, .005) }], transformers: [],
    streets: ['Rue Exemple'], poles: Array.from({ length: 30 }, (_, i) => [1, i + 1, 10 + i * 1e-4, 10, 0]), seen: [[9.999, 10.001, 1], [9.998, 10.001, 0]], seenOn: '2025-01-01', roads: [[[9.996, 10], [10.004, 10]]] };
  fs.writeFileSync(path.join(R, 'plan.json'), J(plan));
  const app = await _electron.launch({ executablePath: require('electron'), args: [path.resolve(src)], env: { ...process.env, ARCHIVE_TEST_ROOT: path.join(R, 'arch'), ARCHIVE_NO_SPLASH: '1', ARCHIVE_NO_UPDATE: '1', XDG_CONFIG_HOME: path.join(R, 'cfg') } });
  const page = await app.firstWindow(), errs = [], W = ms => page.waitForTimeout(ms); page.setDefaultTimeout(15000);
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  let bad = 0; const T = (n, c) => { if (!c) bad++; console.log((c ? 'ok   ' : 'FAIL ') + n); }, shot = n => page.screenshot({ path: path.join(R, 'shots', n + '.png') });
  const data = () => JSON.parse(fs.readFileSync(path.join(R, 'arch/.archive/lights.json'), 'utf8'));
  const save = f => app.evaluate(({ dialog }, f) => { dialog.showSaveDialog = async () => ({ canceled: false, filePath: f }); }, path.join(R, f)), size = f => fs.statSync(path.join(R, f)).size;
  try {
    await page.waitForSelector('.login input[type=password]', { timeout: 60000 }); const o = page.getByText('Autre compte'); if (await o.count()) await o.click();
    await page.locator('.login input:visible').first().fill('admin'); await page.fill('.login input[type=password]', 'admin'); await page.keyboard.press('Enter');
    await page.waitForSelector('[data-act=lights]');
    await app.evaluate(({ dialog }, f) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [f] }); }, path.join(R, 'plan.json'));
    await page.evaluate(() => api.lights.importPlan()); T('plan loaded', data().poles.length === 30);
    await page.click('[data-act=lights]'); await W(3000); await shot('map');
    await page.click('[data-quarter="1"]'); await page.click('#lt-round'); await page.fill('#lr-off', '3 5-7'); await page.click('.lt-sheet [type=submit]'); await W(1000);
    T('round written', data().poles.filter(p => p.s === 'fault').length === 4);
    await page.locator('#toasts .toast:not(.out) .linkish').last().click(); await W(1000); T('round taken back', data().poles.every(p => p.s === 'unknown' && !p.h));
    await page.evaluate(() => api.lights.op('move', { code: 'EP-01-002', at: [10.0002, 10.0003] })); T('moved', data().poles[1].at[1] === 10.0003);
    await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = c.height = 200; const b = await new Promise(r => c.toBlob(r, 'image/jpeg'));
      await api.lights.op('confirmSeen', { id: 1, photo: new Uint8Array(await b.arrayBuffer()) });
    }); const img = data().poles.at(-1).img; T('place confirmed with its photo', data().poles.length === 31 && fs.existsSync(path.join(R, 'arch/.archive/lights-photos', img[0].id + '.jpg')));
    for (const kind of ['transformer', 'cabinet']) await page.evaluate(k => api.lights.op('add', { at: [10.001, 10.001], kind: k }), kind); T('numbered by themselves', data().posts.map(p => p.kind[0] + p.q + p.n).join() === 't11,c11');
    await page.evaluate(() => api.lights.op('setState', { code: 'EP-01-001', state: 'fault', kind: 'off' }));
    await Promise.all(Array.from({ length: 8 }, (_, i) => page.evaluate(n => api.lights.op('setState', { code: `EP-01-0${n}`, state: 'ok' }), i + 10))); T('eight changes at once', data().poles.filter(p => p.s === 'ok').length === 8);
    await page.evaluate(() => api.lights.op('feed', { from: 'AR-01-01', codes: ['EP-01-020', 'EP-01-021'], exact: true })); T('linked to a cabinet', data().poles.filter(p => p.a === 'AR-01-01').length === 2);
    await page.evaluate(() => api.lights.op('remove', { codes: ['PT-01-01', 'EP-01-030'] })); T('deleted', data().posts.length === 1 && data().poles.length === 30 && data().trash.length === 2);
    await page.evaluate(() => api.lights.op('restore', { codes: ['PT-01-01', 'EP-01-030'] })); T('put back', data().posts.length === 2 && data().poles.length === 31 && !data().trash.length);
    const edge = await page.evaluate(async () => { const q = (await api.lights.get()).plan.quarters[0]; return (await api.lights.op('setBorder', { n: 1, ring: q.ring.map(p => [p[0], p[1] + (p[1] > 10 ? .002 : 0)]) })).pole; }); T('border stretched', !!data().base && data().quarters[0].ring.some(p => p[1] > 10.006));
    await page.evaluate(at => api.lights.op('undoBorder', { at }), edge.at); T('border back', data().quarters[0].ring.every(p => p[1] < 10.006));
    for (const [k, f] of [['round', 'tournee.pdf'], ['places', 'endroits.pdf'], ['report', 'rapport.pdf'], ['kml', 'carte.kml']]) { await save(f); await page.evaluate(k => api.lights.paper({ kind: k, q: 1 }), k); T(f, size(f) > 1500); }
    await save('bon.pdf'); await page.evaluate(() => api.lights.order({ codes: ['EP-01-001'], who: 'Équipe Exemple' })); T('bon.pdf', size('bon.pdf') > 1500 && data().poles[0].s === 'repair');
    await save('liste.csv'); await page.evaluate(() => api.lights.csv()); T('liste.csv', size('liste.csv') > 500);
    await page.click('#lt-toboard'); await W(500); await shot('board'); T('safety copy', fs.existsSync(path.join(R, 'arch/.archive/lights.prev.json')) && !fs.readdirSync(path.join(R, 'arch/.archive')).some(f => /^lights\.json.*tmp$/.test(f)));
  } catch (e) { bad++; console.log('ERR ' + e.message); await shot('error').catch(() => {}); }
  if (errs.length) { bad++; console.log(errs); }
  await app.close(); process.exit(bad ? 1 : 0);
})();
