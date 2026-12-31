/*
 * SIGRAM Inventaire: the count with a telephone or a hand-held reader. One office at a time, one scan after the other; the
 * telephone says at once whether the bien is at its place, already read, from elsewhere or unknown. No network is needed:
 * store.js keeps and sends. SIGRAM has the last word, and nothing here changes the register.
 */
import { kv, ops, uid, pairing, getMap, fileMap, send, files } from './store.js';

const $ = (q, r = document) => r.querySelector(q);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { lang: 'fr', me: null, map: null, v: '', got: 0, ops: [], camp: null, svc: '', local: '', last: null, items: [], byCode: new Map(), lots: new Map(), seen: new Map(), unknown: new Set(), eye: false };
const L = (fr, ar) => S.lang === 'ar' ? ar : fr, nb = n => n.toLocaleString('fr-FR').replace(/\u202f/g, ' '), ltr = s => `<bdi dir="ltr">${esc(s)}</bdi>`;
const P = { ok: 'M5 12.5 10 17.5 19.5 7', warn: 'M12 4 21.5 20h-19zM12 10v4.5M12 17.4v.1', bad: 'M6 6l12 12M18 6 6 18', cam: 'M4 8h3.5L9 5.5h6L16.5 8H20v11H4zM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4', mail: 'M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5', key: 'M4 7h16v10H4zM7.5 10.5v.1M11 10.5v.1M14.5 10.5v.1M8 14h8', dots: 'M4.5 11.5h1v1h-1zM11.5 11.5h1v1h-1zM18.5 11.5h1v1h-1z', dot: 'M12 18.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13', again: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5', place: 'M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11zM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4' };
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const CONDS = [['neuf', 'Neuf', 'جديد'], ['bon', 'Bon', 'جيد'], ['moyen', 'Moyen', 'متوسط'], ['mauvais', 'Mauvais', 'رديء'], ['hs', 'H.S.', 'معطل']];
const OUT = { perdu: ['déclaré perdu', 'مصرح بضياعه'], reforme: ['réformé', 'أُخرج من الخدمة'], sorti: ['sorti du patrimoine', 'خارج الممتلكات'] }, LIVE = ['magasin', 'affecte', 'reparation', 'a-reformer'], STORE = 'magasin';
const app = () => $('#app'); let toastT = 0;
function toast(text, bad) { const t = $('#toast'); clearTimeout(toastT); t.textContent = text; t.className = 'on' + (bad ? ' bad' : ''); toastT = setTimeout(() => { t.className = ''; }, bad ? 7000 : 3200); }
let au = null;
/** one short high note: at its place; two: already read or from elsewhere; a long low one: unknown. The telephone shakes too */
function signal(k) {
  try { navigator.vibrate && navigator.vibrate(k === 'ok' ? 40 : k === 'warn' ? [60, 60, 60] : 350); } catch { /* not every telephone */ }
  try { au = au || new (window.AudioContext || window.webkitAudioContext)(); if (au.state === 'suspended') au.resume(); const note = (f, at, d) => { const o = au.createOscillator(), g = au.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, au.currentTime + at); g.gain.exponentialRampToValueAtTime(.001, au.currentTime + at + d); o.connect(g).connect(au.destination); o.start(au.currentTime + at); o.stop(au.currentTime + at + d); };
    if (k === 'ok') note(1400, 0, .12); else if (k === 'warn') { note(900, 0, .12); note(900, .17, .14); } else note(240, 0, .45); } catch { /* silent */ }
}

/* ═══════════════════════════════════════ what is known: the list of SIGRAM, and over it what was read here since */
const svc = id => S.map.svcs.find(x => x[0] === id), svcName = id => { if (id === STORE) return L('Magasin communal', 'المخزن الجماعي'); const x = svc(id); return x ? L(x[1], x[2] || x[1]) : ''; };
const where = (s, l) => s ? [l, svcName(s)].filter(Boolean).join(' · ') : L('emplacement non précisé', 'مكان غير محدد');
function build() {
  const m = S.map; S.items = m.items.map(([id, code, des, sv, local, status, cond, n, lot, pcs, old, serial, conso]) => ({ id, code, des, svc: m.svcs[sv] ? m.svcs[sv][0] : '', local, status, cond, n, lot, pcs: pcs || null, old, serial, conso, k: code.replace(/^CAM-(\w{3})-(\d{4})-\d$/, '$1$2') }));
  S.byCode = new Map(S.items.map(i => [i.k, i])); S.lots = new Map(); for (const i of S.items) if (i.lot) S.lots.set(i.lot, (S.lots.get(i.lot) || []).concat(i));
  if (S.camp && !m.camps.some(c => c.id === S.camp)) { S.camp = null; S.eye = false; shutEye(); }
  replay();
}
const camp = () => S.map.camps.find(c => c.id === S.camp);
function replay() {
  S.seen = new Map(); S.unknown = new Set(); const c = S.map && camp(); if (!c) return;
  for (const [id, v] of Object.entries(c.seen)) S.seen.set(id, { pcs: v === 1 ? null : new Set(v), svc: '', far: true }); for (const u of c.unknown) S.unknown.add(u);
  for (const o of S.ops.filter(o => o.camp === S.camp).sort((a, b) => a.t < b.t ? -1 : 1)) lay(o);
}
function lay(o) {
  const f = find(o.code); if (!f || f.bad) return;
  if (o.a === 'undo') { if (!f.it) S.unknown.delete(f.code); else { const s = S.seen.get(f.it.id); if (s && s.pcs && f.piece) { s.pcs.delete(f.piece); if (!s.pcs.size) S.seen.delete(f.it.id); } else S.seen.delete(f.it.id); } return; }
  if (!f.it) { S.unknown.add(f.code); return; }
  const was = S.seen.get(f.it.id), lot = f.piece && f.it.pcs && f.it.pcs.length > 1 && !(was && !was.pcs);
  S.seen.set(f.it.id, { svc: o.s, local: o.l, cond: o.cond || (was && was.cond) || '', t: o.t, pcs: lot ? new Set([...(was && was.pcs || []), f.piece]) : null });
}
function find(raw) {
  const t = String(raw).trim().replace(/[?]/g, m => /CQ/.test(raw) ? 'M' : m), m = /CAM\W?(MMB|INF|ENG|DIV)\W?(\d{4})(?:\W?(\d))?(?:[/!](\d{1,4}))?/i.exec(t);
  if (m) {
    const k = m[1].toUpperCase() + m[2], piece = +m[4] || 0; let it = S.byCode.get(k); const code = it ? it.code : `CAM-${m[1].toUpperCase()}-${m[2]}${m[3] ? '-' + m[3] : ''}`;
    if (it && m[3] && it.code.slice(-1) !== m[3]) return { bad: true, code: it.code };
    if (it && piece && it.lot) it = (S.lots.get(it.lot) || []).find(x => x.pcs && x.pcs.includes(piece)) || it;
    return { it: it || null, code, piece };
  }
  const p = t.toLowerCase(), pl = x => String(x).replace(/[^0-9a-z\u0600-\u06ff]/gi, '').toLowerCase(); if (p.length < 2) return null;
  const old = S.items.filter(i => i.old && i.old.toLowerCase() === p), l = old.length ? old : p.length > 4 ? S.items.filter(i => i.serial && (/-ENG-/.test(i.code) ? i.serial.split(/[,;]/).some(x => pl(x) === pl(p)) : i.serial.toLowerCase() === p)) : [];
  return l.length === 1 ? { it: l[0], code: l[0].code, piece: 0 } : null;
}
const inScope = i => LIVE.includes(i.status) && i.status !== 'reparation' && !i.conso && (S.svc === STORE ? i.status === STORE && !i.svc : i.svc === S.svc && (!S.local || i.local === S.local));
const here = () => S.items.filter(inScope), isSeen = i => S.seen.has(i.id);

/* ═══════════════════════════════════════ one scan */
async function put(o) { const x = { id: uid(), t: new Date().toISOString(), camp: S.camp, ...o }; try { await ops.put(x); } catch { toast(L('Le téléphone n’a plus de place : rien n’a été noté.', 'لا توجد مساحة في الهاتف: لم يُسجل شيء.'), true); throw new Error('full'); } S.ops.push(x); return x; }
let line = Promise.resolve();
const scan = raw => line = line.then(() => one(raw)).catch(() => {});
async function one(raw) {
  const f = find(raw);
  if (!f || f.bad) { S.last = { kind: 'bad', t: f ? L('Clé de contrôle fausse', 'مفتاح المراقبة خاطئ') : L('Code non reconnu', 'رمز غير معروف'), p: f ? L(`Le bon numéro finit par ${f.code.slice(-1)} : ${f.code}. Vérifiez l’étiquette.`, `الرقم الصحيح ${f.code}. تحقق من الملصق.`) : String(raw).slice(0, 60) }; signal('bad'); draw(); return 'bad'; }
  if (!f.it) {
    const was = S.unknown.has(f.code); await put({ a: 'scan', code: f.code, s: S.svc, l: S.local }); S.unknown.add(f.code);
    S.last = { kind: 'bad', code: f.code, t: L('Absent du registre', 'غير موجود في السجل'), p: `${f.code} · ${was ? L('déjà noté', 'سبق تسجيله') : L('noté comme trouvé sans correspondance', 'سُجل كموجود بدون مطابقة')}`, undo: true, note: true }; signal('bad'); after(); return 'bad';
  }
  const i = f.it, was = S.seen.get(i.id), again = was ? f.piece && was.pcs ? was.pcs.has(f.piece) : true : false, raw2 = f.piece ? i.code + '/' + f.piece : i.code, code = f.piece && i.lot ? (S.byCode.has(f.code.replace(/^CAM-(\w{3})-(\d{4})-\d$/, '$1$2')) ? f.code + '/' + f.piece : raw2) : i.code;
  const o = await put({ a: 'scan', code, s: S.svc, l: S.local, cond: '' }); lay(o); const now = S.seen.get(i.id), part = now.pcs ? ` · ${L(`pièce ${f.piece}, ${now.pcs.size} sur ${i.pcs.length}`, `القطعة ${f.piece}، ${now.pcs.size} من ${i.pcs.length}`)}` : i.n > 1 ? ` · ${L(`lot de ${i.n}`, `دفعة من ${i.n}`)}` : '';
  const dead = !LIVE.includes(i.status), away = !dead && (i.svc ? i.svc !== S.svc || (S.local && i.local && i.local !== S.local) : S.svc !== STORE);
  S.last = { kind: dead || away || again ? 'warn' : 'ok', code, it: i, t: i.des, cond: now.cond || i.cond, undo: true, p: (again ? L('Déjà lu', 'سبقت قراءته') : dead ? L('Au registre : ', 'في السجل: ') + L(...(OUT[i.status] || [i.status, i.status])) : away ? (i.svc ? L('Attendu dans : ', 'مكانه: ') + where(i.svc, i.local) : L('Sans emplacement au registre : noté ici', 'بدون مكان في السجل: سُجل هنا')) : L('À sa place', 'في مكانه')) + part };
  signal(S.last.kind); after(); return S.last.kind;
}
async function setCond(c) { const x = S.last; if (!x || !x.it) return; const o = await put({ a: 'scan', code: x.code, s: S.svc, l: S.local, cond: c }); lay(o); x.cond = c; draw(); }
async function undo() { const x = S.last; if (!x) return; const mine = S.ops.filter(o => o.camp === S.camp && o.code === x.code && !o.sent); if (!S.ops.some(o => o.camp === S.camp && o.code === x.code && o.sent)) { for (const o of mine) await ops.del(o.id); S.ops = S.ops.filter(o => !mine.includes(o)); replay(); } else { lay(await put({ a: 'undo', code: x.code })); } S.last = null; draw(); }
function after() { draw(); clearTimeout(after.t); after.t = setTimeout(() => exchange('some'), 20000); }

/* ═══════════════════════════════════════ sending and receiving: grouped, and rarely */
const waiting = () => S.ops.filter(o => !o.sent || Date.now() - o.sentAt > 10 * 6e4), left = () => S.ops.filter(o => !o.sent).length;
let busy = false;
async function exchange(why) {
  if (busy || !S.me) return; if (!S.me.url) { if (why === 'hand') byFile(); return; }
  if (!navigator.onLine) { if (why === 'hand') toast(L('Pas de réseau. Tout est gardé et partira plus tard.', 'لا توجد شبكة. كل شيء محفوظ وسيُرسل لاحقاً.')); return; }
  const l = waiting(), old = l.length && Date.now() - Math.min(...l.map(o => Date.parse(o.t))), go = l.length && (why === 'hand' || why === 'leave' || l.length >= 40 || old > 5 * 6e4), ask = why === 'hand' || !S.map || Date.now() - S.got > (S.ops.some(o => o.sent) ? 3 : 20) * 6e4;
  if (!go && !ask) return; busy = true; draw();
  try { if (go) await send(S.me, l); if (ask) { const r = await getMap(S.me, S.map ? S.v : ''); S.got = Date.now(); await kv.set('got', S.got); if (r) await take(r); } if (why === 'hand') toast(l.length ? L(`${nb(l.length)} ${l.length > 1 ? 'lectures envoyées' : 'lecture envoyée'}`, `أُرسلت ${nb(l.length)} قراءة`) : L('Tout est à jour', 'كل شيء محدَّث')); S.tries = 0; }
  catch (e) {
    if (e.message === 'denied' && !S.map && (S.tries = (S.tries || 0) + 1) < 12) { setTimeout(() => exchange('first'), 10000); }
    else if (why === 'hand' || !S.map) toast(e.message === 'denied' ? L('Ce téléphone n’est plus relié. Scannez un nouveau code dans SIGRAM.', 'هذا الهاتف لم يعد مرتبطاً. امسح رمزاً جديداً في SIGRAM.') : L('L’envoi n’a pas abouti. Tout est gardé ; réessayez plus tard.', 'لم يتم الإرسال. كل شيء محفوظ؛ أعد المحاولة لاحقاً.'), true);
  } finally { busy = false; draw(); }
}
async function take({ v, map }) {
  S.map = map; S.v = v; await kv.set('map', map); await kv.set('v', v); if (map.box && map.box !== S.me.url) { S.me.url = map.box; await kv.set('me', S.me); }
  // what SIGRAM answered is in the inventory: the telephone need not keep it
  const no = {}; for (const o of S.ops.filter(o => map.done[o.id])) { const a = map.done[o.id]; if (a[0] === '!') no[a.slice(1)] = (no[a.slice(1)] || 0) + 1; await ops.del(o.id); } S.ops = S.ops.filter(o => !map.done[o.id]);
  const n = Object.values(no).reduce((a, b) => a + b, 0); if (n) toast(no['inv-camp-closed'] ? L(`${n} lecture(s) arrivée(s) après la clôture : non comptées.`, `${n} قراءة وصلت بعد الإغلاق: لم تُحسب.`) : L(`${n} lecture(s) refusée(s) par SIGRAM.`, `رفض SIGRAM ${n} قراءة.`), true);
  build();
}
async function byFile() {
  const l = waiting(); const o = card(`<h2>${L('Échange par fichier', 'التبادل بالملفات')}</h2><p>${L('Envoyez le fichier de vos lectures au poste, qui l’ouvre dans Terminaux mobiles.', 'أرسل ملف قراءاتك إلى الحاسوب، ويُفتح في الأجهزة المحمولة.')}</p><button class="big go" data-b="give" ${l.length ? '' : 'disabled'}>${L(`Envoyer ${nb(l.length)} ${l.length > 1 ? 'lectures' : 'lecture'}`, `إرسال ${nb(l.length)} قراءة`)}</button><button class="big" data-b="open">${L('Ouvrir la liste reçue', 'فتح اللائحة المستلمة')}</button><input type="file" accept=".txt,text/plain" hidden>`), inp = $('input', o);
  $('[data-b=give]', o).onclick = async () => { const f = await files(S.me, l); try { if (navigator.canShare && navigator.canShare({ files: f.files })) await navigator.share({ files: f.files }); else for (const x of f.files) { const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = x.name; a.click(); } await f.given(); o.remove(); draw(); } catch { /* not shared: nothing is lost */ } };
  $('[data-b=open]', o).onclick = () => inp.click(); inp.onchange = () => openFile(inp.files[0], o);
}
async function openFile(f, o) { if (!f) return; try { await take(await fileMap(S.me, await f.text())); if (o) o.remove(); toast(L('Liste à jour', 'اللائحة محدَّثة')); draw(); } catch { toast(L('Ce fichier n’est pas pour ce téléphone.', 'هذا الملف ليس لهذا الهاتف.'), true); } }

/* ═══════════════════════════════════════ the camera: bar codes and QR codes where the telephone can, QR codes everywhere */
let stream = null, tick = 0, det = null;
const shutEye = () => { clearTimeout(tick); if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } };
async function openEye(onCode) {
  const v = $('.eye video'), msg = $('.eye p'); if (!v) return;
  try {
    if (det === null) { det = false; if ('BarcodeDetector' in window) { const f = await BarcodeDetector.getSupportedFormats().catch(() => []), w = ['qr_code', 'code_128'].filter(x => f.includes(x)); if (w.length) det = new BarcodeDetector({ formats: w }); } if (!det && !window.jsQR) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../terrain/lib/jsQR.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); }
    const my = stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); if (!v.isConnected) return shutEye();
    v.srcObject = my; await v.play(); msg.textContent = det ? L('Visez l’étiquette', 'وجّه نحو الملصق') : L('Visez le code QR', 'وجّه نحو رمز QR');
    const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); let last = '', at = 0;
    const look = async () => {
      if (stream !== my || !v.isConnected) return; let t = '';
      try { if (det) { const r = await det.detect(v); if (r.length) t = r[0].rawValue; } else if (v.videoWidth) { const w = 720, h = Math.round(v.videoHeight * w / v.videoWidth); c.width = w; c.height = h; g.drawImage(v, 0, 0, w, h); const r = window.jsQR(g.getImageData(0, 0, w, h).data, w, h, { inversionAttempts: 'dontInvert' }); if (r) t = r.data; } } catch { /* next picture */ }
      const now = Date.now(); if (t && t === last) { if (now - at > 2500) last = ''; else at = now; } if (t && t !== last) { last = t; at = now; const k = await onCode(t), e = $('.eye'); if (e) { e.classList.add(k === 'bad' ? 'no' : 'hit'); setTimeout(() => e.classList.remove('no', 'hit'), 500); } }
      tick = setTimeout(look, 90);
    }; look();
  } catch { if (msg && msg.isConnected) msg.textContent = L('Caméra indisponible : autorisez-la, ou tapez le numéro.', 'الكاميرا غير متاحة: اسمح بها أو اكتب الرقم.'); }
}
/* the reader of a hand-held terminal types like a keyboard: very fast, then Enter. A reader set for QWERTY on an AZERTY telephone is understood */
const AZ = { Q: 'A', q: 'a', '?': 'M', ',': 'm', ')': '-', 'à': '0', '&': '1', 'é': '2', '"': '3', "'": '4', '(': '5', '-': '6', 'è': '7', '_': '8', 'ç': '9', '!': '/' };
let buf = '', lastT = 0;
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || !S.camp || $('.veil')) return; const now = performance.now(); if (now - lastT > 150) buf = ''; lastT = now;
  if (e.key === 'Enter' || e.key === 'Tab') { if (buf.length >= 4) { e.preventDefault(); const t = buf; scan(/CAM/i.test(t) || !/CQ[?,]/i.test(t) ? t : [...t].map(c => AZ[c] || c).join('')); } buf = ''; } else if (e.key.length === 1) buf += e.key;
});

/* ═══════════════════════════════════════ screens */
function card(html) { const o = document.createElement('div'); o.className = 'veil'; o.innerHTML = `<div class="card" role="dialog" aria-modal="true"><button class="ico shut" type="button" aria-label="${L('Fermer', 'إغلاق')}">${icon('bad')}</button>${html}</div>`; const was = document.activeElement, bye = o.remove.bind(o); o.remove = () => { bye(); removeEventListener('keydown', esc1); if (was && was.isConnected) was.focus(); }; const esc1 = e => { if (e.key === 'Escape') o.remove(); }; addEventListener('keydown', esc1); o.addEventListener('click', e => { if (e.target === o || e.target.closest('.shut')) o.remove(); }); document.body.append(o); $('button, input', o).focus(); return o; }
const mail = () => `<button class="ico ${busy ? 'busy' : ''}" type="button" data-b="send" aria-label="${esc(left() ? L(`Envoyer, ${left()} en attente`, `إرسال، ${left()} في الانتظار`) : L('Mettre à jour', 'تحديث'))}">${icon('mail')}${left() ? `<b>${left()}</b>` : ''}</button>`;
function draw() {
  document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; const a = app();
  if (!S.me) return welcome(a); if (!S.map) { a.innerHTML = `<main class="hello"><h1>${L('SIGRAM prépare la liste', 'يحضّر SIGRAM اللائحة')}</h1><p>${S.me.url ? L('Gardez cette page ouverte une minute.', 'أبقِ هذه الصفحة مفتوحة دقيقة.') : L('Ouvrez le fichier « campagne » envoyé par le poste.', 'افتح ملف «campagne» المرسل من الحاسوب.')}</p><button class="big go" type="button" data-b="${S.me.url ? 'send' : 'file'}">${S.me.url ? L('Réessayer', 'أعد المحاولة') : L('Ouvrir le fichier', 'فتح الملف')}</button><button class="big" type="button" data-b="more">${L('Autres actions', 'إجراءات أخرى')}</button></main>`; return; }
  const c = camp(); if (!c) return pickCamp(a); if (!S.svc) return pickPlace(a, c);
  const H = here(), seen = H.filter(isSeen).length, todo = H.filter(i => !isSeen(i)), mine = S.items.filter(i => { const s = S.seen.get(i.id); return s && (s.svc === S.svc && (!S.local || s.local === S.local) || s.far && inScope(i)); }), x = S.last;
  // the camera stays open while the rest is drawn again
  if (!$('#body')) { a.innerHTML = `<header class="bar"></header><div id="eye"></div><div id="body" style="display:contents"></div>`; }
  $('.bar').innerHTML = `<button class="where" type="button" data-b="place"><b>${esc(S.local || svcName(S.svc))}</b><span>${esc(S.local ? svcName(S.svc) : c.label)}</span></button>${mail()}<button class="ico" type="button" data-b="more" aria-label="${L('Autres actions', 'إجراءات أخرى')}">${icon('dots')}</button><i class="done" style="transform:scaleX(${H.length ? seen / H.length : 0})"></i>`;
  if (S.eye && !$('.eye')) { $('#eye').innerHTML = `<div class="eye"><video playsinline muted></video><div class="aim"></div><p role="status">${L('Ouverture de la caméra…', 'جارٍ فتح الكاميرا…')}</p><button class="ico" type="button" data-b="eye" aria-label="${L('Fermer la caméra', 'إغلاق الكاميرا')}">${icon('bad')}</button></div>`; openEye(scan); } else if (!S.eye) { shutEye(); $('#eye').innerHTML = ''; }
  const b = $('#body'), top = $('.list') ? $('.list').scrollTop : 0;
  b.innerHTML = `<section class="last ${x ? x.kind : ''}" role="status" aria-live="assertive">${x ? `<div class="t">${icon(x.kind === 'ok' ? 'ok' : x.kind === 'warn' ? 'warn' : 'bad')}<span dir="auto">${esc(x.t)}</span>${x.undo ? `<button class="mid" type="button" data-b="undo">${L('Annuler', 'تراجع')}</button>` : ''}</div><p dir="auto">${x.it ? ltr(x.it.code) + ' · ' : ''}${esc(x.p)}</p>${x.it ? `<div class="cond" role="group" aria-label="${L('État', 'الحالة')}">${CONDS.map(([k, f, r]) => `<button type="button" data-cond="${k}" aria-pressed="${x.cond === k}">${L(f, r)}</button>`).join('')}</div>` : ''}` : `<div class="t"><span>${seen ? L('Scannez l’étiquette suivante', 'امسح الملصق التالي') : L('Scannez la première étiquette', 'امسح أول ملصق')}</span></div><p>${L('Caméra, lecteur du terminal ou numéro au clavier.', 'الكاميرا أو قارئ الجهاز أو الرقم باللوحة.')}</p>`}</section>
    <main class="list" tabindex="-1"><h2><span>${L('À voir ici', 'للمعاينة هنا')}</span><span>${seen} / ${H.length}</span></h2>${todo.map(i => row(i)).join('') || `<p class="none">${H.length ? L('Tout est vu ici. Passez au bureau suivant.', 'تمت معاينة الكل هنا. انتقل إلى المكتب التالي.') : L('Le registre n’a aucun bien ici. Scannez ce que vous trouvez.', 'لا يوجد أي منقول هنا في السجل. امسح ما تجده.')}</p>`}
    ${mine.length ? `<h2><span>${L('Vus ici', 'تمت معاينتها هنا')}</span><span>${mine.length}</span></h2>${mine.map(i => row(i, true)).join('')}` : ''}</main>
    <nav class="foot"><button class="big" type="button" data-b="type">${icon('key')}${L('Numéro', 'الرقم')}</button><button class="big ${S.eye ? '' : 'go'}" type="button" data-b="eye">${icon('cam')}${S.eye ? L('Fermer', 'إغلاق') : L('Caméra', 'الكاميرا')}</button></nav>`;
  $('.list').scrollTop = top;
}
function row(i, seen) { const s = S.seen.get(i.id), part = s && s.pcs ? `${s.pcs.size} / ${i.pcs.length}` : i.n > 1 ? `× ${i.n}` : ''; return `<button class="row ${seen ? 'seen' : ''}" type="button" data-it="${i.id}">${icon(seen ? 'ok' : 'dot')}<span><b dir="auto">${esc(i.des)}</b><small>${ltr(i.code)}${!S.local && i.local && !seen ? ' · ' + esc(i.local) : ''}</small></span>${part ? `<span class="n">${ltr(part)}</span>` : ''}</button>`; }
function pickCamp(a) {
  shutEye(); const l = S.map.camps; if (l.length === 1) { S.camp = l[0].id; kv.set('camp', S.camp); replay(); return draw(); }
  a.innerHTML = `<header class="bar"><div class="where"><b>${L('Campagnes d’inventaire', 'حملات الجرد')}</b><span dir="auto">${esc(S.map.who)}</span></div>${mail()}<button class="ico" type="button" data-b="more" aria-label="${L('Autres actions', 'إجراءات أخرى')}">${icon('dots')}</button></header><main class="list">${l.map(c => `<button class="row" type="button" data-camp="${c.id}"><span><b dir="auto">${esc(c.label)}</b><small>${esc(c.scope ? where(c.scope.serviceId, c.scope.local) : L('Toute la commune', 'كل الجماعة'))}</small></span></button>`).join('') || `<p class="none">${L('Aucune campagne ouverte. Ouvrez-en une dans SIGRAM, puis touchez la flèche en haut pour mettre à jour.', 'لا توجد أي حملة مفتوحة. افتح واحدة في SIGRAM ثم المس السهم في الأعلى للتحديث.')}</p>`}</main>`;
}
function places(c) {
  const sc = c.scope, out = new Map(), add = (s, l) => { const k = s + '|' + l; if (!out.has(k)) out.set(k, { s, l, n: 0, k: 0 }); return out.get(k); };
  if (!sc || sc.serviceId === STORE) add(STORE, ''); for (const [id, , , ls] of S.map.svcs) if (!sc || sc.serviceId === id) { if (!sc || !sc.local) add(id, ''); for (const l of ls) if (!sc || !sc.local || sc.local === l) add(id, l); } if (sc && sc.local) add(sc.serviceId, sc.local);
  for (const i of S.items) if (LIVE.includes(i.status) && i.status !== 'reparation' && !i.conso) { const s = i.svc || (i.status === STORE && (!sc || sc.serviceId === STORE) && !i.svc ? STORE : ''); if (!s || sc && (sc.serviceId !== s || sc.local && sc.local !== i.local)) continue; const p = add(s, i.svc ? i.local : ''); p.n++; if (isSeen(i)) p.k++; } return [...out.values()];
}
function pickPlace(a, c) {
  shutEye(); S.eye = false; const all = places(c), rows = q => { const w = q.trim().toLowerCase(), hit = all.filter(p => !w || (p.l + ' ' + svcName(p.s)).toLowerCase().includes(w)); let s = null; return hit.map(p => `${p.s !== s ? (s = p.s, `<h2><span dir="auto">${esc(svcName(p.s))}</span></h2>`) : ''}<button class="row ${p.n && p.k === p.n ? 'seen' : ''}" type="button" data-place="${esc(p.s + '|' + p.l)}">${icon(p.n && p.k === p.n ? 'ok' : 'place')}<span><b dir="auto">${esc(p.l || (p.s === STORE ? L('Magasin', 'المخزن') : L('Tout le service', 'كل المصلحة')))}</b></span><span class="n">${p.n ? `${p.k} / ${p.n}` : ''}</span></button>`).join('') || `<p class="none">${L('Aucun bureau de ce nom.', 'لا يوجد مكتب بهذا الاسم.')}</p>`; };
  a.innerHTML = `<header class="bar"><button class="where" type="button" data-b="camp"><b dir="auto">${esc(c.label)}</b><span>${L('Où êtes-vous ?', 'أين أنت؟')}</span></button>${mail()}<button class="ico" type="button" data-b="more" aria-label="${L('Autres actions', 'إجراءات أخرى')}">${icon('dots')}</button></header><div class="find"><input type="search" aria-label="${L('Chercher un bureau', 'البحث عن مكتب')}" placeholder="${L('Chercher un bureau', 'البحث عن مكتب')}" value="${esc(S.q || '')}"></div><main class="list">${rows(S.q || '')}</main>`; const i = $('.find input'); i.oninput = () => { S.q = i.value; $('.list').innerHTML = rows(S.q); };
}
function welcome(a) {
  shutEye(); a.innerHTML = `<main class="hello"><h1>${L('Inventaire des biens', 'جرد المنقولات')}</h1><p>${L('Dans SIGRAM : Campagnes, puis Terminaux mobiles, puis Ajouter. Scannez ici le code affiché.', 'في SIGRAM: حملات الجرد ثم الأجهزة المحمولة ثم إضافة. امسح هنا الرمز المعروض.')}</p><div id="eye"></div><button class="big go" type="button" data-b="pair">${icon('cam')}${L('Scanner le code', 'مسح الرمز')}</button><button class="big" type="button" data-b="lang">${S.lang === 'ar' ? 'Français' : 'العربية'}</button></main>`;
}
async function pair(text) { const p = pairing(text); if (!p || !/^c0/.test(p.id)) { toast(L('Ce code n’est pas celui d’un terminal de l’inventaire.', 'هذا ليس رمز جهاز الجرد.'), true); return 'bad'; } await kv.clear(); await ops.clear(); Object.assign(S, { me: p, map: null, ops: [], camp: null, svc: '' }); await kv.set('me', p); await kv.set('lang', S.lang); shutEye(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); draw(); exchange('first'); return 'ok'; }
function more() {
  const o = card(`<h2>${esc(S.map ? S.map.phone : 'SIGRAM')}</h2>${S.map ? `<p dir="auto">${esc(S.map.who)} · ${esc(S.map.commune)}</p>` : ''}${S.map && S.camp ? `<button class="row" data-m="place">${icon('place')}<span>${L('Changer de bureau', 'تغيير المكتب')}</span></button><button class="row" data-m="camp">${icon('again')}<span>${L('Changer de campagne', 'تغيير الحملة')}</span></button>` : ''}<button class="row" data-m="file">${icon('mail')}<span>${L('Échange par fichier', 'التبادل بالملفات')}</span></button><button class="row" data-m="lang">${icon('key')}<span>${S.lang === 'ar' ? 'Français' : 'العربية'}</span></button><button class="row" data-m="off">${icon('bad')}<span>${L('Détacher ce téléphone', 'فصل هذا الهاتف')}</span></button>`);
  o.addEventListener('click', async e => { const m = e.target.closest('[data-m]'); if (!m) return; const k = m.dataset.m; o.remove(); if (k === 'off') { const n = S.ops.length, q = card(`<h2>${L('Détacher ce téléphone ?', 'فصل هذا الهاتف؟')}</h2><p>${n ? L(`${n} lecture(s) sans réponse de SIGRAM seront perdues.`, `ستضيع ${n} قراءة لم يجب عنها SIGRAM.`) : L('Tout est arrivé dans SIGRAM.', 'وصل كل شيء إلى SIGRAM.')}</p><button class="big">${L('Détacher', 'فصل')}</button>`); $('.big', q).onclick = async () => { await kv.clear(); await ops.clear(); Object.assign(S, { me: null, map: null, ops: [], camp: null, svc: '', last: null, eye: false }); q.remove(); draw(); }; return; } act(k); });
}
function type() { const o = card(`<h2>${L('Numéro du bien', 'رقم المنقول')}</h2><form><label class="f">${L('Numéro, ancien numéro, immatriculation ou n° de série', 'الرقم أو الرقم القديم أو رقم التسجيل أو الرقم التسلسلي')}<input autocapitalize="characters" autocomplete="off" spellcheck="false" enterkeyhint="done" dir="ltr" placeholder="MMB 12"></label><button class="big go" type="submit">${L('Compter', 'إحصاء')}</button></form>`), i = $('input', o); i.focus(); $('form', o).onsubmit = e => { e.preventDefault(); const t = i.value.trim(), m = /^(?:cam\W?)?(mmb|inf|eng|div)\W*(\d{1,4})$/i.exec(t); if (!t) return; o.remove(); scan(m ? `CAM-${m[1].toUpperCase()}-${m[2].padStart(4, '0')}` : t); }; }
/** one bien of the list: seen without its label, or its place */
function item(id) { const i = S.items.find(x => x.id === id), s = S.seen.get(id), o = card(`<h2 dir="auto">${esc(i.des)}</h2><p>${ltr(i.code)}${i.old ? ` · ${L('ancien n°', 'رقم قديم')} ${ltr(i.old)}` : ''}${i.serial ? ` · ${/-ENG-/.test(i.code) ? L('Immat.', 'رقم التسجيل') : 'S/N'} ${ltr(i.serial)}` : ''}</p><p dir="auto">${L('Au registre : ', 'في السجل: ')}${esc(where(i.svc || (i.status === STORE ? STORE : ''), i.local))}</p>${s ? `<button class="big" data-k="no">${L('Annuler la lecture', 'إلغاء القراءة')}</button>` : `<p>${L('Étiquette absente ou illisible ?', 'الملصق غير موجود أو غير مقروء؟')}</p><button class="big go" data-k="yes">${L('Il est là, le compter', 'إنه هنا، إحصاؤه')}</button>`}`);
  $('[data-k]', o).onclick = async e => { const k = e.currentTarget.dataset.k; o.remove(); if (k === 'yes') return scan(i.code); S.last = { code: i.code }; await undo(); }; }
async function act(b) {
  if (b === 'send') exchange('hand'); else if (b === 'more') more(); else if (b === 'undo') undo(); else if (b === 'type') type(); else if (b === 'file') byFile();
  else if (b === 'lang') { S.lang = S.lang === 'ar' ? 'fr' : 'ar'; await kv.set('lang', S.lang); app().innerHTML = ''; S.last = null; shutEye(); draw(); }
  else if (b === 'eye') { S.eye = !S.eye; draw(); } else if (b === 'pair') { $('#eye').innerHTML = '<div class="eye"><video playsinline muted></video><div class="aim"></div><p role="status"></p></div>'; openEye(pair); }
  else if (b === 'place' || b === 'camp') { shutEye(); S.eye = false; S.last = null; S.svc = ''; if (b === 'camp' && S.map.camps.length > 1) S.camp = null; app().innerHTML = ''; draw(); }
}
document.addEventListener('click', e => {
  if (e.target.closest('.veil')) return; const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.b) act(d.b); else if (d.cond) setCond(d.cond); else if (d.it) item(d.it);
  else if (d.camp) { S.camp = d.camp; kv.set('camp', S.camp); replay(); draw(); }
  else if (d.place) { const i = d.place.indexOf('|'); S.svc = d.place.slice(0, i); S.local = d.place.slice(i + 1); S.last = null; kv.set('at', [S.svc, S.local]); app().innerHTML = ''; draw(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.eye) { S.eye = false; if (S.map && S.svc) draw(); } exchange('leave'); } else exchange('back'); });
addEventListener('online', () => exchange('back')); setInterval(() => exchange('some'), 60000);

(async () => {
  S.lang = await kv.get('lang') || (/^ar/.test(navigator.language) ? 'ar' : 'fr'); S.me = await kv.get('me') || null; S.ops = await ops.all(); S.map = await kv.get('map') || null; S.v = await kv.get('v') || ''; S.got = await kv.get('got') || 0;
  // where one was: the campaign goes on
  S.camp = await kv.get('camp') || null; const at = await kv.get('at'); if (at) [S.svc, S.local] = at;
  const h = location.hash; if (h.length > 20) { history.replaceState(null, '', location.pathname); const p = pairing(h); if (p && (!S.me || S.me.id !== p.id || S.me.key !== p.key)) { if (S.me && S.ops.length) { draw(); const o = card(`<h2>${L('Relier à nouveau ce téléphone ?', 'ربط هذا الهاتف من جديد؟')}</h2><p>${L(`${S.ops.length} lecture(s) pas encore confirmées seront perdues.`, `ستضيع ${S.ops.length} قراءة غير مؤكدة.`)}</p><button class="big">${L('Relier', 'ربط')}</button>`); $('.big', o).onclick = () => { o.remove(); pair(h); }; } else await pair(h); } }
  if (S.map) build(); draw(); exchange('back'); if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
addEventListener('hashchange', () => { if (location.hash.length > 20) location.reload(); });
