/*
 * SIGRAM Terrain: the streetlights, checked in the street with a telephone. The nearest pole comes by itself under the
 * thumb; one tap says whether it works. Works without any network: store.js keeps and sends, gps.js says where one is.
 */
import { kv, ops, uid, pairing, getMap, fileMap, send, files } from './store.js';
import { Gps, metres, bearing } from './gps.js';

const Lf = window.L, $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { lang: 'fr', dark: false, me: null, map: null, v: '', got: 0, q: null, since: '', all: false, image: 'auto', ops: [], items: new Map(), sel: null, held: false, mode: null, follow: true, have: new Set(), log: [] };
const L = (fr, ar) => S.lang === 'ar' ? ar : fr.replace(/« /g, '«\u00a0').replace(/ ([»?!:;%])/g, '\u00a0$1');
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
const nb = n => n.toLocaleString('fr-FR'), ltr = s => `<bdi dir="ltr">${esc(s)}</bdi>`, one = s => `\u2066${s}\u2069`;
const far = m => m < 1000 ? `${m < 10 ? Math.round(m) : Math.round(m / 5) * 5} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`;

// the pictograms of SIGRAM (src/renderer/icons.js), drawn from the emblem: a dark outline, one flat colour, straight cuts
const HEAD = '<path d="M6 21.5V7a4.5 4.5 0 0 1 4.5-4.5H13M3 21.5h6"/><path class="i-b" d="M13 2.5h6l2.5 6h-9.5z"/>';
const P = {
  phone: '<path class="i-b" d="M6 2.5h12v19H6z"/><path d="M10.5 18h3"/>', lamp: HEAD + '<path d="M13.5 12.5V15M20 12.5V15M16.75 13.500v3"/>', ok: '<path d="m3.5 12.5 6 6L20.5 6"/>', warn: '<path class="i-b" d="M12 2.5 22.5 21h-21z"/><path d="M12 9v6M12 17v2"/>',
  cam: '<path class="i-b" d="M2.5 7H8l2-3.5h4L16 7h5.5v13.5h-19z"/><circle cx="12" cy="13.2" r="3.7"/>', list: '<path class="i-b" d="M4 4.5h16v17H4z"/><path class="i-s" d="M8.5 2h7v5h-7z"/><path d="M8 12h8M8 16.5h5"/>', here: '<path d="M12 1.500v4.500M12 18v4.500M1.500 12h4.500M18 12h4.500"/><circle class="i-b" cx="12" cy="12" r="6"/><circle class="i-s" cx="12" cy="12" r="1.500"/>',
  plus: '<path d="M12 3.5v17M3.5 12h17"/>', x: '<path d="m4.500 4.500 15 15M19.500 4.500l-15 15"/>', dots: '<path class="i-s" d="M3.5 10.5h3v3h-3zM10.5 10.5h3v3h-3zM17.5 10.5h3v3h-3z"/>', sync: '<path d="M20.5 11A8.6 8.6 0 0 0 5 7M3.5 13A8.6 8.6 0 0 0 19 17"/><path d="M4.5 2.5V7.5h5M19.5 21.5v-5h-5"/>',
  prev: '<path d="m15.500 4.500-7.500 7.500 7.500 7.500"/>', next: '<path d="m8.500 4.500 7.500 7.500-7.500 7.500"/>', down: '<path d="m5.5 8.5 6.5 7 6.5-7"/>', go: '<path d="M3 12h17M13.5 5.500 20 12l-6.500 6.500"/>', move: '<path d="M12 5v14M5 12h14M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3"/>', arrow: '<path class="i-s" d="M12 2 20 21.500 12 17 4 21.500z"/>',
  moon: '<path class="i-b" d="M20 14.500A9 9 0 1 1 10 3.500a7.500 7.500 0 0 0 10 11z"/>', map: '<path class="i-b" d="M2 5.5 8.5 3l7 2.5L22 3v15.5L15.5 21l-7-2.5L2 21z"/><path d="M8.5 3v15.5M15.5 5.5V21"/>', scan: '<path d="M2.5 8V2.5H8M16 2.5h5.5V8M21.5 16v5.5H16M8 21.5H2.5V16"/><path class="i-b" d="M7.500 7.500h9v9h-9z"/>', again: '<path d="M3.5 12a8.7 8.7 0 1 0 3-6.5M3.5 3v5.5H9M12 7.5V13l4 2"/>', net: '<path d="M12 2v12M6.5 8.5 12 14l5.5-5.5"/><path class="i-b" d="M2.5 17.5h19v4h-19z"/>',
  trash: '<path class="i-b" d="M5 6.5h14l-1.2 15H6.2z"/><path d="M2.5 6.5h19M8.5 6.5v-4h7v4M10 11v6M14 11v6"/>', lang: '<path class="i-b" d="M2.500 3.500h19v13.500h-9L7 21.500V17H2.500z"/><path d="M7 8h10M7 12.500h6"/>', note: '<path class="i-b" d="m3 21 1.2-5.5L16.5 3.2l4.3 4.3L8.5 19.8z"/><path d="m13.5 6.2 4.3 4.3"/>', pin: '<path class="i-b" d="M6 2.5h12l2 8.5-8 10.5L4 11z"/><path d="M12 6.5 14.8 9.3 12 12 9.2 9.3z"/>', cabinet: '<path class="i-b" d="M4.5 2.5h15v17h-15z"/><path d="M12 2.5v17M9.5 10v2.5M14.5 10v2.5M7 19.5v2M17 19.5v2"/>', transformer: '<path class="i-b" d="M13.5 2 4.5 13.5H11L9.5 22l10-12h-7z"/>', search: '<circle class="i-b" cx="10" cy="10" r="7"/><path d="m15 15 6.5 6.5"/>', done: '<path class="i-b" d="M6.5 2.5h11l3.5 13-9 6-9-6z"/><path d="m8 11 3 3 5-5.5"/>',
  'f-off': HEAD + '<path d="m13.500 13 6.500 6.500M20 13l-6.500 6.500"/>', 'f-blink': HEAD + '<path d="M13.500 12.500V15M20 12.500V15M13.500 19v2.500M20 19v2.500M16.750 15.500v3"/>', 'f-day': '<circle class="i-b" cx="12" cy="12" r="4.700"/><path d="M12 1.500V4M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.700 1.700M17.700 17.700l1.700 1.700M4.600 19.400l1.700-1.700M17.700 6.300l1.700-1.700"/>', 'f-damaged': '<path d="M4 21.500h7M7.500 21.500V13l-2-3 4-2.500-2-5H13"/><path class="i-b" d="m13 2.500 6 2 .5 6-9-3z"/>', 'f-cable': '<path class="i-b" d="M13.500 1.500 6.500 12H12l-1.500 7 8-10.500H13z"/><path d="M2 16.500c3 0 3 5 6.500 5H22"/>', 'f-sector': '<path d="M5 21.500V6h4M12 21.500V3h4.500M19 21.500V9h3M2 21.500h20"/><path class="i-b" d="M8 5h3v3.500H8zM15.500 2H19v3.500h-3.500z"/>', 'f-other': '<path class="i-b" d="M2 3.5h20v13.5H12.5L7 21.8V17H2z"/><path d="M7 10.300h.1M12 10.300h.1M17 10.300h.1"/>',
};
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;
// the garland of the emblem closed round the shield: everything is checked (doneFigure of SIGRAM)
const fruit = (x, y, a, z) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${z})"><path class="d-g" d="M-4-6c-5 0-9-3-10-9 5-1 9 1 11 5-1-5 0-9 3-12 4 3 5 7 3 12 3-4 7-6 11-5-1 6-5 9-10 9z"/><path class="d-r" d="M0-6c8-2 14 1 14 8S8 13 0 13-14 9-14 2-8-8 0-6z"/><path class="d-n" d="M-7 4c0-4 3-5 5-3M0-1c0 3 0 4 0 5M7 4c0-4-3-5-5-3"/></g>`;
const DONE = () => `<svg class="figure" viewBox="12 10 136 108" aria-hidden="true"><path class="d-n" d="M52 96C30 86 22 62 34 36M108 96c22-10 30-34 18-60"/>${fruit(35, 36, 14, .85)}${fruit(29, 60, -4, .9)}${fruit(39, 84, -30, .95)}${fruit(125, 36, -14, .85)}${fruit(131, 60, 4, .9)}${fruit(121, 84, 30, .95)}<path class="d-y" d="M46 96q34-12 68 0l-7 17q-27-9-54 0z"/><path class="d-u" d="M50 105q30-10 60 0l-3 8q-27-9-54 0z"/><path class="d-n" d="M46 96q34-12 68 0l-7 17q-27-9-54 0z"/><path class="d-g" d="M62 26h36l8 34-26 18-26-18z"/><path class="d-w" d="m66 48 6-6 7 7 13-14 6 6-19 20z"/></svg>`;

const FAULTS = [['off', 'Lampe éteinte', 'مصباح مطفأ'], ['blink', 'Clignote', 'يومض'], ['day', 'Allumée le jour', 'مشتعل نهاراً'], ['damaged', 'Mât ou lampe abîmé', 'عمود أو مصباح متضرر'], ['cable', 'Câble visible', 'سلك ظاهر'], ['sector', 'Toute la rue éteinte', 'الشارع كله مطفأ'], ['other', 'Autre', 'أخرى']];
const POST_FAULTS = [['off', 'Hors tension', 'بدون تيار'], ['damaged', 'Abîmé', 'متضرر'], ['cable', 'Câble visible', 'سلك ظاهر'], ['other', 'Autre', 'أخرى']];
const LAMPS = [['led', 'LED', 'LED'], ['sodium', 'Sodium', 'صوديوم'], ['halide', 'Iodures', 'هاليد'], ['mercury', 'Mercure', 'زئبق'], ['other', 'Autre', 'أخرى']];
const SUPPORTS = [['steel', 'Mât en acier', 'عمود فولاذي'], ['concrete', 'Poteau en béton', 'عمود إسمنتي'], ['wood', 'Poteau en bois', 'عمود خشبي'], ['wall', 'Sur façade', 'على الواجهة'], ['other', 'Autre', 'أخرى']];
const word = (l, k) => { const x = l.find(v => v[0] === k); return x ? L(x[1], x[2]) : ''; };
const stateName = s => ({ ok: L('En service', 'مشغل'), fault: L('En panne', 'معطل'), repair: L('En réparation', 'قيد الإصلاح') }[s] || L('À contrôler', 'للمراقبة'));
const kindName = k => k === 'cabinet' ? L('Armoire électrique', 'خزانة كهربائية') : k === 'transformer' ? L('Poste de transformation', 'محول كهربائي') : L('Point lumineux', 'نقطة ضوئية');
const two = (n, k) => String(n).padStart(k, '0'), codeOf = (kind, q, n) => kind ? `${kind === 'cabinet' ? 'AR' : 'PT'}-${two(q, 2)}-${two(n, 2)}` : `EP-${two(q, 2)}-${two(n, 3)}`;

const gps = new Gps(turn => moved(turn));
const app = () => $('#app');
let toastT = 0;
function toast(text, act, run, bad) {
  const t = $('#toast'); clearTimeout(toastT); t.className = 'on' + (bad ? ' bad' : '') + ($('.veil') ? ' high' : ''); document.body.classList.add('said'); t.innerHTML = `<span>${esc(text)}</span>${act ? `<button type="button">${esc(act)}</button>` : ''}`;
  if (act) $('button', t).onclick = () => { hush(); run(); };
  toastT = setTimeout(hush, act || bad ? 7000 : 3000);
}
const hush = () => { clearTimeout(toastT); $('#toast').className = ''; $('#toast').innerHTML = ''; document.body.classList.remove('said'); };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n || 18); } catch { /* not every telephone */ } };

/* ═══════════════════════════════════════════════════════════ what is known: the map, and over it what was done here since */
function build() {
  const m = S.map, it = S.items = new Map(); if (!m) return;
  const put = (kind, a) => { const code = codeOf(kind, a[0], a[1]); it.set(code, { code, kind, q: a[0], at: [a[2], a[3]], s: a[4] || 'unknown', w: a[5] == null ? '' : m.streets[a[5]] || '', c: a[6], f: a[7], t: a[8] || {}, img: a[9] }); };
  for (const a of m.poles) put('', a); for (const a of m.posts) put(a[0] === 'c' ? 'cabinet' : 'transformer', a.slice(1));
  for (const [id, lat, lon, q] of m.seen) it.set('?' + id, { code: '?' + id, seen: id, q, at: [lat, lon], s: 'seen', c: '', t: {}, img: 0 });
  for (const o of S.ops.slice().sort((a, b) => a.t < b.t ? -1 : 1)) lay(o);
}
const quarterAt = at => { for (const q of S.map.quarters) if (inside(at, q.ring)) return q.n; return 0; };
function inside([y, x], r) { let is = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][0] > y) !== (r[j][0] > y) && x < (r[j][1] - r[i][1]) * (y - r[i][0]) / (r[j][0] - r[i][0]) + r[i][1]) is = !is; return is; }
function lay(o) {
  const it = S.items, day = o.t.slice(0, 10);
  if (o.a === 'yes' || o.a === 'add') { const x = o.a === 'yes' ? it.get('?' + o.seen) : null, at = o.at || (x && x.at); if (x) it.delete(x.code); if (at) it.set('+' + o.id, { code: '+' + o.id, fresh: true, kind: o.kind || '', q: x ? x.q : quarterAt(at), at, s: 'unknown', w: '', c: '', t: {}, img: o.blob ? 1 : 0 }); return; }
  if (o.a === 'no') { it.delete('?' + o.seen); return; }
  const p = it.get(o.code); if (!p) return;
  if (o.a === 'state') { p.s = o.state === 'fault' && p.s === 'repair' ? 'repair' : o.state; p.c = day; p.f = o.state === 'ok' ? null : { k: o.kind, u: o.urgent }; }
  else if (o.a === 'photo') p.img++; else if (o.a === 'move') p.at = o.at; else if (o.a === 'sheet') p.t = { ...p.t, ...o.values };
}
const checked = p => p.c && p.c >= S.since, todo = p => p.seen ? true : !checked(p);
const inQ = p => S.q == null || p.q === S.q;
/** what was done today with this telephone, for the person who did it */
const day = () => { if (!S.day || S.day.d !== today()) S.day = { d: today(), seen: 0, fault: 0, photo: 0 }; return S.day; };
function count(o, n) { const d = day(); if (o.a === 'state') { d.seen += n; if (o.state === 'fault') d.fault += n; } if (o.blob) d.photo += n; for (const k of ['seen', 'fault', 'photo']) d[k] = Math.max(0, d[k]); kv.set('day', d).catch(() => {}); }
async function act(o, said) {
  const x = { id: uid(), t: new Date().toISOString(), ...o };
  try { await ops.put(x); } catch { toast(L('Le téléphone n’a plus de place : rien n’a été enregistré. Libérez de l’espace.', 'لا توجد مساحة في الهاتف: لم يُسجَّل أي شيء. حرر مساحة.'), null, null, true); return null; }
  S.ops.push(x); count(x, 1); buzz(); build(); draw();
  if (said) toast(said, L('Annuler', 'تراجع'), async () => { if (x.sent) return toast(L('Déjà envoyé à SIGRAM.', 'أُرسل إلى SIGRAM.')); S.ops = S.ops.filter(y => y !== x && !(y.code === '+' + x.id)); await ops.del(x.id); count(x, -1); build(); S.step = null; S.sel = o.code || (o.seen ? '?' + o.seen : null); S.held = true; draw(); });
  return x;
}

/* ═══════════════════════════════════════════════════════════ sending and receiving: grouped, and rarely */
const waiting = () => S.ops.filter(o => !o.sent || Date.now() - o.sentAt > 3 * 864e5);
let busy = false;
async function exchange(why) {
  if (busy || !S.me) return; if (!S.me.url) { if (why === 'hand') byFile(); return; }
  if (!navigator.onLine) { if (why === 'hand') toast(L('Pas de réseau. Tout est gardé sur le téléphone et partira plus tard.', 'لا توجد شبكة. كل شيء محفوظ في الهاتف وسيُرسل لاحقاً.')); return; }
  const l = waiting().filter(o => why === 'hand' || Date.now() - Date.parse(o.t) > 15000), old = l.length && Date.now() - Math.min(...l.map(o => Date.parse(o.t)));
  const go = l.length && (why === 'hand' || why === 'leave' || l.length >= 40 || old > 15 * 6e4), ask = why === 'hand' || !S.map || Date.now() - S.got > (S.ops.some(o => o.sent) ? 10 : 45) * 6e4;
  if (!go && !ask) return;
  busy = true; head();
  try {
    if (go) await send(S.me, l);
    if (ask) { const r = await getMap(S.me, S.map ? S.v : ''); S.got = Date.now(); await kv.set('got', S.got); if (r) await take(r); }
    S.bad = ''; if (why === 'hand') toast(l.length ? L(`${nb(l.length)} envois faits`, `أُرسل ${nb(l.length)}`) : L('Tout est à jour', 'كل شيء محدَّث'));
  } catch (e) {
    S.bad = e.message;
    // a phone just linked: its map can take a minute to reach the letterbox nearest to it
    if (e.message === 'denied' && !S.map && (S.tries = (S.tries || 0) + 1) < 8) { setTimeout(() => exchange('first'), 20000); toast(L('SIGRAM prépare la carte. Gardez cette page ouverte une minute.', 'يحضّر SIGRAM الخريطة. أبقِ هذه الصفحة مفتوحة دقيقة.')); }
    else if (why === 'hand' || !S.map) toast(e.message === 'denied' ? L('Ce téléphone n’est plus relié à SIGRAM. Scannez un nouveau code.', 'هذا الهاتف لم يعد مرتبطاً بـ SIGRAM. امسح رمزاً جديداً.') : L('L’envoi n’a pas abouti. Rien n’est perdu ; réessayez plus tard.', 'لم يتم الإرسال. لم يضع أي شيء؛ حاول لاحقاً.'), null, null, true); }
  finally { busy = false; S.map && $('#map') ? draw() : render(); }
}
async function take({ v, map }) {
  const first = !S.map; S.map = map; S.v = v; await kv.set('map', map); await kv.set('v', v);
  if (map.box && map.box !== S.me.url) { S.me.url = map.box; await kv.set('me', S.me); }
  // what SIGRAM has answered is in the archive: the telephone can let it go
  for (const o of S.ops.slice()) { const a = map.done[o.id]; if (a == null) continue; if (a === '!' || a === '~') { S.log.unshift({ a, code: o.code || '', t: o.t }); S.log = S.log.slice(0, 50); await kv.set('log', S.log); } else if (S.sel === '+' + o.id) S.sel = a; await ops.del(o.id); S.ops.splice(S.ops.indexOf(o), 1); }
  for (const o of S.ops) if (o.code && o.code[0] === '+') { const a = map.done[o.code.slice(1)]; if (a && a.length > 1) { o.code = a; await ops.put(o); } }
  build(); if (first) { render(); offerImage(); }
}
/** once, with the first map or at the next opening with a network: without the image kept on the telephone, the street costs data and needs the network */
async function offerImage() {
  if (!S.map || !S.names || whole() || getting || !navigator.onLine || $('.veil') || await kv.get('asked')) return; await kv.set('asked', 1);
  sheet(`<h2>${L('Garder l’image satellite sur ce téléphone ?', 'حفظ صورة القمر الصناعي في هذا الهاتف؟')}</h2><p>${L('65 Mo, une seule fois, de préférence par Wi-Fi. Dans la rue, la carte n’a ensuite plus besoin d’internet.', '65 م.ب، مرة واحدة، ويفضل عبر الواي فاي. بعدها لا تحتاج الخريطة في الشارع إلى الإنترنت.')}</p><button class="big go" data-s="yes">${icon('net')}${L('Télécharger l’image', 'تحميل الصورة')}</button><button class="big" data-s="shut">${L('Plus tard', 'لاحقاً')}</button>`, { yes: () => { shut(); keepImage(); } });
}
async function byFile() {
  const l = waiting(); if (!l.length) return toast(L('Rien à envoyer', 'لا شيء للإرسال'));
  const f = await files(S.me, l);
  sheet(`<h2>${L('Donner le travail à SIGRAM', 'تسليم العمل إلى SIGRAM')}</h2><p>${L(`${nb(l.length)} éléments dans un fichier fermé. Envoyez-le à l’ordinateur (courriel, WhatsApp, câble), puis dans SIGRAM : Éclairage public, « Téléphones », « Recevoir un fichier ».`, `${nb(l.length)} عنصر في ملف مغلق. أرسله إلى الحاسوب (بريد، واتساب، سلك)، ثم في SIGRAM: الإنارة العمومية، «الهواتف»، «استقبال ملف».`)}</p>
    <button class="big go" data-s="share">${L('Partager le fichier', 'مشاركة الملف')}</button><button class="big" data-s="save">${L('L’enregistrer sur le téléphone', 'حفظه في الهاتف')}</button>`, {
    share: async () => { try { if (navigator.canShare && navigator.canShare({ files: f.files })) await navigator.share({ files: f.files }); else return toast(L('Ce téléphone ne sait pas partager : enregistrez le fichier.', 'هذا الهاتف لا يدعم المشاركة: احفظ الملف.'), null, null, true); } catch { return; } await f.given(); shut(); head(); },
    save: async () => { for (const x of f.files) { const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = x.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); } await f.given(); shut(); head(); },
  });
}

/* ═══════════════════════════════════════════════════════════ sheets that come over the map */
function sheet(html, acts = {}, full) {
  const over = $('.veil'); shut(true); hush(); const back = document.activeElement, d = document.createElement('div'); d.className = 'veil' + (full ? ' full' : '') + (over ? ' still' : '');
  d.innerHTML = `<section class="card" role="dialog" aria-modal="true" tabindex="-1">${full ? '' : '<i class="grab"></i>'}<button class="ico shut" type="button" data-s="shut" aria-label="${L('Fermer', 'إغلاق')}">${icon('x')}</button>${html}</section>`;
  d.onclick = e => { if (e.target === d) return shut(); const b = e.target.closest('[data-s]'); if (!b) return; if (b.dataset.s === 'shut') shut(); else if (acts[b.dataset.s]) acts[b.dataset.s](b, d); };
  d.onkeydown = e => { if (e.key === 'Escape') shut(); }; d.back = back; document.body.append(d); const h = $('h2', d), c = $('.card', d); if (h) { h.id = 'st'; c.setAttribute('aria-labelledby', 'st'); } app().inert = true; c.focus({ preventScroll: true }); if (!full) pull(d, c); trail(); return d;
}
/** at: at once, when another sheet takes its place */
function shut(at) {
  const d = $('.veil'); if (!d) return; if (d.end) d.end(); app().inert = false; if (d.back && d.back.isConnected) d.back.focus({ preventScroll: true });
  if (at || calm()) d.remove(); else { d.className = d.className.replace('veil', 'veiled'); d.inert = true; setTimeout(() => d.remove(), 180); } trail();
}
/** a sheet is pulled down to close it, from its top */
function pull(d, c) {
  let y = null, m = 0; c.addEventListener('touchstart', e => { const t = e.touches[0]; y = c.scrollTop <= 0 && t.clientY - c.getBoundingClientRect().top < 64 ? t.clientY : null; m = 0; }, { passive: true });
  c.addEventListener('touchmove', e => { if (y == null) return; m = Math.max(0, e.touches[0].clientY - y); if (m > 6) { e.preventDefault(); c.style.transition = 'none'; c.style.transform = `translateY(${m}px)`; } }, { passive: false });
  const off = () => { if (y == null) return; y = null; c.style.transition = ''; if (m > 90) shut(); else c.style.transform = ''; }; c.addEventListener('touchend', off); c.addEventListener('touchcancel', off);
}
/* the "back" of the telephone closes what is open instead of leaving the application */
const deep = () => !!($('.veil') || S.mode || S.step === 'fault'); let trailT = 0, trailed = false, own = false;
function trail() { if (inApp) return; clearTimeout(trailT); trailT = setTimeout(() => { if (own) return; const n = deep(); if (n && !trailed) { trailed = true; history.pushState({ over: 1 }, ''); } else if (!n && trailed) { own = true; history.back(); } }, 60); }
addEventListener('popstate', () => { trailed = false; if (own) { own = false; return trail(); } if ($('.veil')) shut(); else if (S.mode) { S.mode = null; draw(); } else if (S.step) { S.step = null; pole(); } trail(); });

/* ═══════════════════════════════════════════════════════════ the Android application (android/): the same screens, installed */
const inApp = / SigramTerrain\//.test(navigator.userAgent), android = !inApp && /Android/.test(navigator.userAgent), APK = 'sigram-terrain.apk';
/** a code opened by the camera of an Android telephone: the application first, the browser if they prefer */
function offer(hash) {
  const c = hash.slice(1), here = () => { shut(); join(hash); };
  if (!pairing(hash)) return here();
  sheet(`<h2>${L('Relier ce téléphone', 'ربط هذا الهاتف')}</h2><p><b>1.</b> ${L('Installez l’application, une seule fois. Si le téléphone le demande, autorisez l’installation depuis le navigateur.', 'ثبّت التطبيق مرة واحدة. إن طلب الهاتف ذلك، اسمح بالتثبيت من المتصفح.')}</p><a class="big go" href="${APK}" download>${icon('phone')}${L('Télécharger l’application', 'تحميل التطبيق')}</a>
    <p><b>2.</b> ${L('Une fois installée, revenez ici.', 'بعد التثبيت، ارجع إلى هنا.')}</p><a class="big" href="intent://lier?c=${encodeURIComponent(c)}#Intent;scheme=sigram-terrain;package=com.sigram.terrain;end">${L('Ouvrir dans l’application', 'فتح في التطبيق')}</a><button class="link" data-s="here">${L('Continuer dans le navigateur', 'المتابعة في المتصفح')}</button>`, { here });
}

/* ═══════════════════════════════════════════════════════════ first screen: joining SIGRAM */
function welcome() {
  document.documentElement.style.setProperty('--foot', '0px');
  app().innerHTML = `<main class="hello"><div class="field"><img data-crest src="lib/crest.webp" alt="${L('Emblème de la commune', 'شعار الجماعة')}" width="384" height="384"></div><div class="join"><h1>SIGRAM Terrain</h1><p class="sub">${L('Éclairage public, commune Ait Melloul', 'الإنارة العمومية، جماعة أيت ملول')}</p>
    ${S.me ? `<p class="note">${busy ? L('Réception de la carte…', 'استلام الخريطة…') : S.me.url ? L('La carte n’est pas encore arrivée. Ouvrez l’éclairage public dans SIGRAM, puis réessayez.', 'لم تصل الخريطة بعد. افتح الإنارة العمومية في SIGRAM ثم حاول مجدداً.') : L('Ce téléphone est relié. Il lui faut maintenant la carte : dans SIGRAM, « Téléphones », « Enregistrer la carte », puis envoyez le fichier à ce téléphone.', 'هذا الهاتف مرتبط. يحتاج الآن إلى الخريطة: في SIGRAM، «الهواتف»، «حفظ الخريطة»، ثم أرسل الملف إلى هذا الهاتف.')}</p>${busy ? '<i class="wait"></i>' : ''}
      ${S.me.url ? `<button class="big go" data-h="again" ${busy ? 'disabled' : ''}>${icon('sync')}${L('Réessayer', 'إعادة المحاولة')}</button>` : ''}<label class="big ${S.me.url ? '' : 'go'}">${icon('map')}${L('Ouvrir le fichier de la carte', 'فتح ملف الخريطة')}<input type="file" accept=".txt,text/plain" hidden data-f="map"></label>`
    : `<ol class="steps"><li>${L('Sur l’ordinateur, ouvrez SIGRAM, puis « Éclairage public ».', 'في الحاسوب، افتح SIGRAM ثم «الإنارة العمومية».')}</li><li>${L('Dans le menu « … », choisissez « Téléphones » : un code carré s’affiche.', 'في القائمة «…»، اختر «الهواتف»: يظهر رمز مربع.')}</li><li>${L('Scannez-le avec ce téléphone.', 'امسحه بهذا الهاتف.')}</li></ol><button class="big go" data-h="scan">${icon('scan')}${L('Scanner le code', 'مسح الرمز')}</button><button class="big" data-h="paste">${L('Coller le lien', 'لصق الرابط')}</button>`}
    <div class="foot">${android ? `<a class="link" href="${APK}" download>${L('Télécharger l’application Android', 'تحميل تطبيق أندرويد')}</a>` : ''}<button class="link" data-h="lang" lang="${S.lang === 'ar' ? 'fr' : 'ar'}">${S.lang === 'ar' ? 'Français' : 'العربية'}</button></div></div></main>`;
  app().onclick = e => { const b = e.target.closest('[data-h]'); if (b) ({ scan, paste, lang: () => setLang(S.lang === 'ar' ? 'fr' : 'ar'), again: () => { exchange('hand'); welcome(); } })[b.dataset.h](); };
  const f = $('[data-f=map]'); if (f) f.onchange = () => openMap(f.files[0]);
}
async function openMap(f) { if (!f) return; try { await take(await fileMap(S.me, await f.text())); S.got = Date.now(); toast(L('Carte reçue', 'تم استلام الخريطة')); render(); } catch { toast(L('Ce fichier n’est pas la carte de ce téléphone.', 'هذا الملف ليس خريطة هذا الهاتف.'), null, null, true); } }
async function join(text) {
  const p = pairing(text); if (!p) { toast(L('Ce code ne vient pas de SIGRAM.', 'هذا الرمز ليس من SIGRAM.'), null, null, true); return false; }
  if (S.me && S.me.id === p.id) { S.me = p; await kv.set('me', p); return true; }
  if (S.ops.length && !confirm(L(`${S.ops.length} éléments n’ont pas été confirmés par SIGRAM et seront perdus. Continuer ?`, `${S.ops.length} عنصر لم يؤكده SIGRAM وسيضيع. متابعة؟`))) return false;
  await ops.clear(); for (const k of ['map', 'v', 'got', 'log']) await kv.set(k, null); Object.assign(S, { me: p, map: null, v: '', got: 0, ops: [], log: [], sel: null }); await kv.set('me', p);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  S.tries = 0; shut(); render(); exchange('hand'); render(); return true;
}
function paste() { const d = sheet(`<h2>${L('Coller le lien', 'لصق الرابط')}</h2><label class="f">${L('Lien donné par SIGRAM', 'الرابط الذي يعطيه SIGRAM')}<input id="link" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button class="big go" data-s="ok">${L('Relier ce téléphone', 'ربط هذا الهاتف')}</button>`, { ok: () => join($('#link').value) }); $('#link', d).focus(); }
async function scan() {
  let st; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); } catch { return toast(L('L’appareil photo n’est pas autorisé. Autorisez-le dans les réglages, ou collez le lien.', 'الكاميرا غير مسموح بها. اسمح بها في الإعدادات أو الصق الرابط.'), null, null, true); }
  if (!window.jsQR) await new Promise(r => { const s = document.createElement('script'); s.src = 'lib/jsQR.js'; s.onload = s.onerror = r; document.head.append(s); });
  const d = sheet(`<h2>${L('Visez le code carré', 'وجّه نحو الرمز المربع')}</h2><video playsinline muted></video>`, {}, true), v = $('video', d); v.srcObject = st; let on = true; d.end = () => { on = false; st.getTracks().forEach(t => t.stop()); }; await v.play().catch(() => {});
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  const look = async () => { if (!on) return; if (v.videoWidth) { const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; g.drawImage(v, 0, 0, c.width, c.height); const q = window.jsQR && window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (q && pairing(q.data)) { buzz(40); d.end(); await join(q.data); shut(); return; } } setTimeout(look, 160); }; look();
}

/* ═══════════════════════════════════════════════════════════ the map */
const M = { map: null, marks: new Map() };
const FILL = { unknown: '#ffffff', ok: '#48b564', fault: '#e7313c', repair: '#f8e92d' }, INK = '#161a18';
const size = z => z < 14 ? 1.6 : z < 15 ? 2.5 : z < 16 ? 4 : z < 17 ? 6 : z < 18 ? 8 : 10;
const Pole = Lf.CircleMarker.extend({
  _updateBounds() { Lf.CircleMarker.prototype._updateBounds.call(this); this._pxBounds = this._pxBounds.pad ? this._pxBounds.pad(1.2) : this._pxBounds; if (M.map && M.map.getZoom() >= 18) this._pxBounds.extend(this._point.add([84, 0])); },
  _updatePath() {
    const v = this._renderer, p = this.options.p; if (!v._drawing || this._empty()) return;
    const g = v._ctx, { x, y } = this._point, on = S.sel === p.code, z = M.map.getZoom(), r = this._radius * (!todo(p) && !on ? .72 : 1) + (on ? 2 : 0);
    g.globalAlpha = inQ(p) ? 1 : .35;
    if (on) { g.beginPath(); g.arc(x, y, r + 8, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke(); }
    g.beginPath();
    if (p.seen) { const q = r * 1.25 + 1, c = q * .55; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(x + a * q, y + b * (q - c)); g.lineTo(x + a * q, y + b * q); g.lineTo(x + a * (q - c), y + b * q); } g.lineWidth = r < 4 ? 2.5 : 5; g.strokeStyle = INK; g.stroke(); g.lineWidth = r < 4 ? 1.2 : 2.4; g.strokeStyle = '#fff'; g.stroke(); g.globalAlpha = 1; return; }
    if (p.kind === 'cabinet') g.rect(x - r * .9, y - r * 1.3, r * 1.8, r * 2.6);
    else if (p.kind) { g.moveTo(x, y - r * 1.35); g.lineTo(x + r * 1.35, y); g.lineTo(x, y + r * 1.35); g.lineTo(x - r * 1.35, y); g.closePath(); }
    else if (p.s === 'fault') { g.moveTo(x, y - r * 1.3); g.lineTo(x + r * 1.25, y + r); g.lineTo(x - r * 1.25, y + r); g.closePath(); }
    else if (p.s === 'repair') g.rect(x - r, y - r, r * 2, r * 2); else g.arc(x, y, r, 0, 7);
    g.fillStyle = p.kind && p.s === 'unknown' ? '#2cb1e4' : FILL[p.s] || '#fff'; g.fill(); g.lineWidth = r < 4 ? 1 : 2; g.strokeStyle = INK; g.stroke();
    if (r >= 5 && !todo(p) && p.s === 'ok') { g.beginPath(); g.moveTo(x - r * .45, y); g.lineTo(x - r * .1, y + r * .38); g.lineTo(x + r * .5, y - r * .38); g.lineWidth = 2; g.strokeStyle = '#fff'; g.stroke(); }
    if (z >= 18 && !p.fresh) { g.font = '600 13px "Public Sans", sans-serif'; g.textBaseline = 'middle'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = 'rgba(16,20,18,.85)'; const t = p.code.slice(3); g.strokeText(t, x + r + 6, y); g.fillStyle = '#fff'; g.fillText(t, x + r + 6, y); }
    g.globalAlpha = 1;
  },
});
const pics = new Map();
function pic(n) {
  let b = pics.get(n); if (b) pics.delete(n); else b = caches.match(new URL(`image/${n}.webp`, location).href).then(r => r && r.blob()).then(b => b && createImageBitmap(b)).catch(() => null);
  pics.set(n, b); for (const [k, v] of pics) { if (pics.size <= 9) break; pics.delete(k); v.then(i => i && setTimeout(() => i.close(), 4000)); } return b;
}
/** the image kept on the telephone: blocks of 2048 px at zooms 19, 17 and 15 */
const Kept = Lf.GridLayer.extend({
  createTile({ x, y, z }, done) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    (async () => {
      const lv = z >= 18 ? 19 : z >= 16 ? 17 : 15, n = 256 * 2 ** (lv - z), X = x * n, Y = y * n, g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
      for (let i = Math.floor(X / 2048); i * 2048 < X + n; i++) for (let j = Math.floor(Y / 2048); j * 2048 < Y + n; j++) {
        const k = `${lv}_${i}_${j}`; if (!S.have.has(k)) continue; const im = await pic(k); if (!im) continue;
        const l = Math.max(X, i * 2048), t = Math.max(Y, j * 2048), r = Math.min(X + n, i * 2048 + 2048), b = Math.min(Y + n, j * 2048 + 2048), q = 256 / n;
        g.drawImage(im, l - i * 2048, t - j * 2048, r - l, b - t, (l - X) * q, (t - Y) * q, (r - l) * q, (b - t) * q);
      }
    })().then(() => done(null, c), e => done(e, c));
    return c;
  },
});
const whole = () => S.names && S.have.size >= S.names.length;
function online() {   // the newest image comes from the internet; with the image kept here, only when it is asked for
  const want = S.image === 'net' || (S.image === 'auto' && !whole());
  if (want && !M.net) M.net = Lf.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { minZoom: 11, maxZoom: 21, maxNativeZoom: 19, bounds: Lf.latLngBounds(S.map.limit), keepBuffer: 1, zIndex: 2 }).addTo(M.map);
  else if (!want && M.net) { M.net.remove(); M.net = null; }
}
function screen() {
  app().innerHTML = `<header class="bar"><img class="crest" data-crest src="lib/crest.webp" alt="" width="384" height="384"><button class="where" type="button" data-b="quarters"><b></b><span></span>${icon('down')}</button><button class="mail" type="button" data-b="mail">${icon('sync')}<span></span></button><button class="ico" type="button" data-b="menu" aria-label="${L('Menu', 'القائمة')}">${icon('dots')}</button><i class="done"></i></header>
    <main id="map" dir="ltr" aria-label="${L('Carte', 'الخريطة')}"></main>
    <div class="chips"><button class="gps" type="button" data-b="gps"></button><span class="chip img" hidden></span><span class="chip off" hidden>${L('Sans réseau', 'بدون شبكة')}</span></div>
    <div class="side"><button class="ico round" type="button" data-b="add" aria-label="${L('Ajouter un point', 'إضافة نقطة')}">${icon('plus')}</button><button class="ico round" type="button" data-b="here" aria-label="${L('Ma position', 'موقعي')}">${icon('here')}</button></div>
    <div class="cross" hidden></div><section class="pole" id="pole" aria-live="polite"></section>`;
  if (M.foot) M.foot.disconnect(); M.foot = new ResizeObserver(() => { const e = $('#pole'); if (e) document.documentElement.style.setProperty('--foot', e.offsetHeight + 'px'); }); M.foot.observe($('#pole')); swipe($('#pole')); M.was = null; chips();
  const limit = Lf.latLngBounds(S.map.limit), map = M.map = Lf.map('map', { zoomControl: false, attributionControl: false, minZoom: 11, maxZoom: 21, zoomSnap: .25, maxBounds: limit.pad(.2), preferCanvas: true, fadeAnimation: false, tap: false });
  Lf.control.attribution({ prefix: false, position: 'topright' }).addAttribution('Esri, Maxar · © Maxar 2022–2023 CC BY-NC · © OpenStreetMap').addTo(map);
  map.fitBounds(limit); new Kept({ minZoom: 11, maxZoom: 21, bounds: limit, keepBuffer: 1, zIndex: 1 }).addTo(map); M.net = null; online();
  map.createPane('limits').style.zIndex = 390; map.getPane('limits').style.pointerEvents = 'none'; M.lim = Lf.layerGroup().addTo(map); limits();
  M.canvas = Lf.canvas({ padding: .3, tolerance: 14 }); M.marks.clear();
  map.on('zoomend', () => { const r = size(map.getZoom()); for (const m of M.marks.values()) m.setRadius(r); });
  map.on('dragstart', () => { if (!S.mode) { S.follow = false; hereState(); } });
  map.on('move', () => { if (S.mode) modeText(); });
  if (M.size) M.size.disconnect(); M.size = new ResizeObserver(() => { if (M.map === map) { map.invalidateSize({ pan: false }); if (S.mode) modeText(); else { const p = S.items.get(S.sel); if (p && map.getBounds().pad(.6).contains(p.at) && !map.getBounds().pad(-.08).contains(p.at)) map.setView(p.at, map.getZoom(), { animate: false }); } } }); M.size.observe($('#map'));
  M.me = null; M.ring = null; marks(); if (gps.at) moved();
  app().onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return;
    // the panel has just gone to another pole by itself: a finger already on its way was for the one before
    if (Date.now() - (S.swap || 0) < 600 && b.closest('.pole')) return; BTN[b.dataset.b] && BTN[b.dataset.b](b); };
  draw();
}
/** the image being downloaded, the missing network: said quietly, beside the GPS */
function chips() { const i = $('.chip.img'), o = $('.chip.off'); if (!i) return; i.hidden = !getting; if (getting) i.textContent = L('Image ', 'الصورة ') + one(Math.floor(S.have.size / S.names.length * 100) + ' %'); o.hidden = navigator.onLine; }
/** the panel is pushed aside for the next pole or the one before; the arrows do the same */
function swipe(e) {
  let x = null, y = 0, m = 0; e.addEventListener('touchstart', t => { const p = t.touches[0]; x = t.touches.length === 1 && !S.mode && !S.step && S.sel ? p.clientX : null; y = p.clientY; m = 0; }, { passive: true });
  e.addEventListener('touchmove', t => { if (x == null) return; const p = t.touches[0], d = p.clientX - x; if (!m && Math.abs(p.clientY - y) > Math.abs(d)) { if (Math.abs(p.clientY - y) > 8) x = null; return; } if (!m && Math.abs(d) < 12) return; m = d; t.preventDefault(); const c = e.firstElementChild; c.style.transition = 'none'; c.style.transform = `translateX(${d * .6}px)`; c.style.opacity = 1 - Math.min(.6, Math.abs(d) / 300); }, { passive: false });
  const off = () => { const c = e.firstElementChild, d = m; if (x == null) return; x = null; m = 0; if (Math.abs(d) > 64) { M.from = d < 0 ? 1 : -1; step((d < 0) === (S.lang !== 'ar') ? 1 : -1); } if (c && c.isConnected) { c.style.transition = ''; c.style.transform = ''; c.style.opacity = ''; } }; e.addEventListener('touchend', off); e.addEventListener('touchcancel', off);
}
/** the answer is seen on the map as well: a ring that opens round the pole */
function pulse(p, bad) { if (!p || !M.map || calm()) return; const m = Lf.marker(p.at, { interactive: false, keyboard: false, icon: Lf.divIcon({ className: 'pulse' + (bad ? ' bad' : ''), iconSize: [72, 72], html: '<i></i>' }) }).addTo(M.map); setTimeout(() => m.remove(), 620); }
function limits() {
  const svg = M.svg = M.svg && M.svg._map === M.map ? M.svg : Lf.svg({ pane: 'limits', padding: .5 }), o = { renderer: svg, pane: 'limits', interactive: false }; M.lim.clearLayers();
  Lf.polygon([[[-80, -179], [-80, 179], [80, 179], [80, -179]], S.map.limit], { ...o, stroke: false, fillColor: S.dark ? '#0d1210' : '#f4f6f3', fillOpacity: 1 }).addTo(M.lim);
  for (const q of S.map.quarters) { const on = S.q === q.n; for (const [w, c] of on ? [[7, INK], [4, '#fff']] : [[1.2, 'rgba(255,255,255,.75)']]) Lf.polygon(q.ring, { ...o, fill: false, weight: w, color: c }).addTo(M.lim); }
}
function marks() {
  const r = size(M.map.getZoom());
  for (const [k, m] of M.marks) if (!S.items.has(k)) { m.remove(); M.marks.delete(k); }
  for (const [k, p] of S.items) {
    let m = M.marks.get(k); if (m) { m.options.p = p; if (m.getLatLng().lat !== p.at[0] || m.getLatLng().lng !== p.at[1]) m.setLatLng(p.at); continue; }
    m = new Pole(p.at, { radius: r, renderer: M.canvas, p }); m.on('click', e => { Lf.DomEvent.stop(e); if (S.mode) return; pick(k, true); }); m.addTo(M.map); M.marks.set(k, m);
  }
  M.canvas._redraw && M.canvas._redraw();
}
function pick(code, held, go) { S.sel = code; S.held = !!held; S.step = null; draw(); const p = S.items.get(code); if (p && (go || !M.map.getBounds().pad(-.12).contains(p.at))) M.map.setView(p.at, Math.max(M.map.getZoom(), 18.5), { animate: false }); if (p && go) { S.follow = false; hereState(); } }

/* ═══════════════════════════════════════════════════════════ where I am, and what is near */
function near(at = gps.at) { if (!at) return []; const l = []; for (const p of S.items.values()) if (inQ(p) && (S.all || todo(p) || p.code === S.sel)) l.push([metres(at, p.at), p]); return l.sort((a, b) => a[0] - b[0]); }
let nearT = 0;
function moved(turn) {
  const g = $('.gps'); if (!g || !M.map) return;
  const t = gps.error === 'denied' ? L('GPS refusé', 'GPS مرفوض') : gps.error === 'none' ? L('Pas de GPS', 'لا يوجد GPS') : !gps.at ? L('Recherche du GPS…', 'البحث عن GPS…') : `GPS ± ${Math.round(gps.acc)} m`;
  g.textContent = t; g.dataset.q = !gps.at || gps.error === 'denied' ? 'none' : gps.acc <= 8 ? 'good' : gps.acc <= 20 ? 'fair' : 'poor';
  if (!gps.at) return;
  if (!M.me) {
    M.ring = Lf.circle(gps.at, { radius: gps.acc, renderer: M.svg, pane: 'limits', interactive: false, weight: 1.5, color: '#1a73e8', fillColor: '#1a73e8', fillOpacity: .16 }).addTo(M.map);
    M.me = Lf.marker(gps.at, { interactive: false, keyboard: false, zIndexOffset: 1000, icon: Lf.divIcon({ className: 'me', iconSize: [64, 64], html: '<i class="cone"></i><i class="dot"></i>' }) }).addTo(M.map);
    if (inside(gps.at, S.map.limit)) M.map.setView(gps.at, 18.5, { animate: false }); else { S.follow = false; S.away = true; }
  }
  if (!turn) { M.me.setLatLng(gps.at); M.ring.setLatLng(gps.at).setRadius(gps.acc); if (S.follow && !S.mode) { const c = M.map.latLngToContainerPoint(gps.at), s = M.map.getSize(); if (Math.hypot(c.x - s.x / 2, c.y - s.y * .42) > 40) M.map.panBy([c.x - s.x / 2, c.y - s.y * .42], { animate: true, duration: .4 }); } }
  const cone = M.me.getElement() && $('.cone', M.me.getElement()); if (cone) { cone.style.display = gps.heading == null ? 'none' : ''; cone.style.transform = `rotate(${gps.heading}deg)`; }
  if (S.mode) return modeText();
  // the nearest one comes by itself, unless one was chosen by hand; it changes only when another is clearly nearer
  if (!turn && Date.now() - nearT > 900 && !S.held && !S.step) { nearT = Date.now(); const l = near(); if (l.length) { const now = S.items.get(S.sel), d = now && (S.all || todo(now)) ? metres(gps.at, now.at) : 1e9; if (l[0][0] < d - Math.max(3, gps.acc * .3)) { S.sel = l[0][1].code; S.swap = Date.now(); draw(); return; } } else if (!$('.pole .figure')) { S.sel = null; draw(); return; } }
  distance();
}
function distance() {
  const e = $('#pole .far'), p = S.items.get(S.sel); if (!e || !p || !gps.at) return; const d = metres(gps.at, p.at), l = near().filter(x => x[1] !== p && Math.abs(x[0] - d) < Math.max(4, gps.acc * .6) && x[0] < 40);
  if (!e.firstChild) e.innerHTML = `<i>${icon('arrow')}</i><b dir="ltr"></b>`; $('b', e).textContent = far(d); $('i', e).style.transform = `rotate(${bearing(gps.at, p.at) - (gps.heading || 0)}deg)`;
  const w = $('#pole .doubt'); if (w) { const m = d > Math.max(45, gps.acc * 2) ? L('Vous êtes loin de ce point.', 'أنت بعيد عن هذه النقطة.') : l.length && d < 25 ? L('Un autre point est tout près : vérifiez le numéro.', 'توجد نقطة أخرى قريبة جداً: تحقق من الرقم.') : ''; if (w.textContent !== m) w.textContent = m; w.hidden = !m; }
}
const hereState = () => { const b = $('[data-b=here]'); if (b) b.classList.toggle('on', S.follow && !!gps.at); };

/* ═══════════════════════════════════════════════════════════ what is on the screen */
function head() {
  const w = $('.where'); if (!w) return; const q = S.map.quarters.find(x => x.n === S.q), l = [...S.items.values()].filter(p => inQ(p) && !p.seen), n = l.filter(checked).length;
  $('b', w).textContent = q ? `${q.n} ${q.name}` : L('Toute la commune', 'الجماعة كاملة'); $('span', w).textContent = L(`${nb(n)} sur ${nb(l.length)} contrôlés`, `${nb(n)} من ${nb(l.length)}`); $('.done').style.transform = `scaleX(${l.length ? n / l.length : 0})`;
  const u = waiting().length, m = $('.mail'); m.classList.toggle('busy', busy); m.classList.toggle('some', u > 0); $('span', m).textContent = u ? nb(u) : ''; m.setAttribute('aria-label', u ? L(`${u} à envoyer`, `${u} للإرسال`) : L('Tout est envoyé', 'أُرسل كل شيء'));
}
function draw() { if (!M.map || !$('#map')) return; if (S.sel && !S.items.has(S.sel)) { S.sel = null; S.held = false; } head(); marks(); pole(); hereState(); }
function pole() {
  const e = $('#pole'), p = S.items.get(S.sel); $('.cross').hidden = !S.mode; app().classList.toggle('placing', !!S.mode); trail();
  if (S.mode) { M.was = null; return modeBar(e); }
  if (!p) { M.was = null; const l = near(), all = gps.at && !l.length; e.innerHTML = `<div class="in">${all ? DONE() : ''}<p class="none">${!gps.at ? L('Touchez un point sur la carte, ou attendez le GPS : le plus proche s’affichera ici.', 'المس نقطة على الخريطة أو انتظر GPS: ستظهر الأقرب هنا.') : !l.length ? L('Tout est contrôlé ici.', 'تمت مراقبة كل شيء هنا.') : L('Touchez un point sur la carte.', 'المس نقطة على الخريطة.')}</p>${all ? `<button class="big go" type="button" data-b="quarters">${L('Choisir un autre quartier', 'اختيار حي آخر')}</button>` : ''}</div>`; return; }
  const q = S.map.quarters.find(x => x.n === p.q), where = [p.w, q && q.name].filter(Boolean).join(' · '), title = p.seen ? L('Point à confirmer', 'نقطة للتأكيد') : p.fresh ? L('Nouveau : ', 'جديد: ') + kindName(p.kind).toLowerCase() : ltr(p.code);
  const top = `<div class="t"><button class="ico" type="button" data-b="prev" aria-label="${L('Point précédent', 'النقطة السابقة')}">${icon('prev')}</button><div><h2>${title}</h2><p>${esc(where)}</p></div><span class="far"></span><button class="ico" type="button" data-b="next" aria-label="${L('Point suivant', 'النقطة التالية')}">${icon('next')}</button></div><p class="doubt" hidden></p>`;
  if (S.step === 'noted' && (S.noted !== p.code || p.s === 'ok')) S.step = null;
  // another pole comes in from the side it was asked from; the same one, answered, does not move
  const key = p.code + (S.step === 'fault' ? '!' : ''), from = M.was == null || M.was === key ? '' : S.step === 'fault' || M.was === p.code + '!' ? ' rise' : M.from < 0 ? ' left' : ' right'; M.was = key; M.from = 0;
  const show = h => { e.innerHTML = `<div class="in${from}">${h}</div>`; };
  const st = () => `<p class="st" data-s="${p.s}"><i></i>${esc(stateName(p.s))}${p.f && p.f.k ? ` · ${esc(word(p.kind ? POST_FAULTS : FAULTS, p.f.k))}` : ''}${p.c ? ` <span>${p.c === today() ? L('vu aujourd’hui', 'شوهد اليوم') : L('vu le ', 'شوهد في ') + ltr(p.c.split('-').reverse().join('/'))}</span>` : ''}</p>`, pics = p.img ? ` (${p.img})` : '', fiche = p.kind ? '' : `<button class="mid" type="button" data-b="sheet">${icon('list')}${L('Fiche', 'البطاقة')}</button>`, plus = `<button class="mid" type="button" data-b="more">${icon('dots')}${L('Plus', 'المزيد')}</button>`;
  if (S.step === 'fault') show(`${top}<div class="kinds">${(p.kind ? POST_FAULTS : FAULTS).map(k => `<button type="button" data-b="kind" data-k="${k[0]}">${icon('f-' + k[0])}<span>${esc(L(k[1], k[2]))}</span></button>`).join('')}</div><div class="two"><label class="tick"><input type="checkbox" id="urgent"> ${L('Danger immédiat', 'خطر فوري')}</label><button class="mid" type="button" data-b="nofault">${L('Retour', 'رجوع')}</button></div>`);
  else if (S.step === 'noted') show(`${top}${st()}<div class="acts"><button class="big ${p.img ? '' : 'go'}" type="button" data-b="photo">${icon('cam')}${L('Photo', 'صورة')}${pics}</button><button class="big ${p.img ? 'go' : ''}" type="button" data-b="onward">${L('Suivant', 'التالي')}${icon('go', 'flip')}</button></div><div class="acts small">${fiche}${plus}</div>`);
  else if (p.seen) show(`${top}<p class="ask">${L('La photo aérienne montre un poteau ici. Y est-il ?', 'تُظهر الصورة عموداً هنا. هل هو موجود؟')}</p><div class="acts"><button class="big go" type="button" data-b="yes">${icon('cam')}${L('Oui, photo', 'نعم، صورة')}</button><button class="big" type="button" data-b="no">${icon('x')}${L('Rien ici', 'لا شيء هنا')}</button></div>`);
  else show(`${top}${st()}<div class="acts"><button class="big go" type="button" data-b="ok">${icon('ok')}${L('En service', 'مشغل')}</button><button class="big bad" type="button" data-b="fault">${icon('warn')}${L('En panne', 'معطل')}</button></div>
    <div class="acts small"><button class="mid" type="button" data-b="photo">${icon('cam')}${L('Photo', 'صورة')}${pics}</button>${fiche}${plus}</div>`);
  distance();
}
/** after an answer, the next one to check, the nearest first */
function onward() { S.step = null; S.held = false; const from = gps.at || (S.items.get(S.sel) || {}).at, l = near(from).filter(x => todo(x[1]) && x[1].code !== S.sel); S.sel = l.length ? l[0][1].code : null; draw(); const p = S.items.get(S.sel); if (p && !S.follow) M.map.setView(p.at, M.map.getZoom(), { animate: true }); }
function step(n) { S.step = null; if (!M.from) M.from = n * (S.lang === 'ar' ? -1 : 1); const l = near(gps.at || M.map.getCenter() && [M.map.getCenter().lat, M.map.getCenter().lng]).slice(0, 60); if (!l.length) return; const i = l.findIndex(x => x[1].code === S.sel); pick(l[(i + n + l.length) % l.length][1].code, true); }
/** the photo, upright; older telephones refuse the option and read it as an image instead */
const upright = f => createImageBitmap(f, { imageOrientation: 'from-image' }).catch(async () => { const i = new Image(), u = URL.createObjectURL(f.slice(0, f.size, f.type)); try { i.src = u; await i.decode(); return i; } finally { URL.revokeObjectURL(u); } });
async function photo() {
  const f = await new Promise(r => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.capture = 'environment'; i.onchange = () => r(i.files[0]); i.oncancel = () => r(null); i.id = 'shot'; i.hidden = true; const old = $('#shot'); if (old) old.remove(); document.body.append(i); i.click(); }); if (!f) return null;
  try {
    const b = await upright(f), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); if (b.close) b.close();
    return new Uint8Array(await (await new Promise(r => c.toBlob(r, 'image/jpeg', .78))).arrayBuffer());
  } catch { toast(L('Cette photo ne peut pas être lue. Reprenez-la.', 'تعذرت قراءة هذه الصورة. أعد التقاطها.'), null, null, true); return null; }
}

/* placing by the middle of the map: the finger never hides the place */
function toMode(m) { S.mode = m; shut(); hush(); pole(); M.map.invalidateSize({ pan: false }); const at = m && (m.from || gps.at); if (at) under(at); hereState(); modeText(); }
const middle = () => { const s = M.map.getSize(), c = M.map.containerPointToLatLng([s.x / 2, s.y * .42]); return [c.lat, c.lng]; };
function modeBar(e) {
  const m = S.mode; e.innerHTML = `<div class="in"><h2>${m.code ? L('Nouvelle place de ', 'المكان الجديد لـ ') + (m.code[0] === '+' ? L('ce point', 'هذه النقطة') : ltr(m.code)) : L('Ajouter', 'إضافة')}</h2>${m.code ? '' : `<div class="seg" role="group">${['', 'cabinet', 'transformer'].map(k => `<button type="button" data-b="akind" data-k="${k}" aria-pressed="${m.kind === k}">${icon(k || 'lamp')}${esc(k ? k === 'cabinet' ? L('Armoire', 'خزانة') : L('Poste', 'محول') : L('Point lumineux', 'نقطة ضوئية'))}</button>`).join('')}</div>`}
    <p class="ask" id="mt"></p><button class="mid wide" type="button" data-b="avg">${icon('here')}${L('Je suis à son pied', 'أنا عند قاعدته')}</button><div class="acts"><button class="big" type="button" data-b="unmode">${L('Annuler', 'إلغاء')}</button><button class="big go" type="button" data-b="place">${icon('ok')}${L('Placer ici', 'وضع هنا')}</button></div></div>`; modeText();
}
const modeText = () => { const t = $('#mt'), b = $('#map').getBoundingClientRect(); $('.cross').style.top = b.top + M.map.getSize().y * .42 + 'px'; $('.cross').style.left = b.left + b.width / 2 + 'px'; if (t && !S.mode.wait) t.textContent = gps.at ? L(`Glissez la carte sous la croix. Elle est à ${one(far(metres(gps.at, middle())))} de vous.`, `حرّك الخريطة تحت العلامة. تبعد عنك ${one(far(metres(gps.at, middle())))}.`) : L('Glissez la carte sous la croix.', 'حرّك الخريطة تحت العلامة.'); };
/** puts the place under the cross, which sits above the panel */
function under(at) { const z = Math.max(M.map.getZoom(), 19.5); M.map.setView(at, z, { animate: false }); const s = M.map.getSize(); M.map.panBy([0, s.y * .08], { animate: false }); }

const cur = () => S.items.get(S.sel), name = p => p.fresh ? L('Nouveau point', 'نقطة جديدة') : p.code;
const BTN = {
  onward: () => onward(), prev: () => step(-1), next: () => step(1), nofault: () => { S.step = null; pole(); },
  ok: async () => { const p = cur(); if (await act({ a: 'state', code: p.code, state: 'ok' }, `${name(p)} : ${L('en service', 'مشغل')}`)) { pulse(p); onward(); } },
  fault: () => { S.step = 'fault'; pole(); },
  kind: async b => { const p = cur(), k = b.dataset.k; if (await act({ a: 'state', code: p.code, state: 'fault', kind: k, ...($('#urgent').checked ? { urgent: true } : {}) }, `${name(p)} : ${word(p.kind ? POST_FAULTS : FAULTS, k)}`)) { pulse(p, true); S.step = 'noted'; S.noted = p.code; S.held = true; draw(); } },
  yes: async () => { const p = cur(), b = await photo(); if (!b) return; const o = await act({ a: 'yes', seen: p.seen, blob: b }, L('Point confirmé', 'تم تأكيد النقطة')); if (o) { S.sel = '+' + o.id; S.held = true; draw(); } },
  no: async () => { const p = cur(); if (await act({ a: 'no', seen: p.seen }, L('Noté : rien ici', 'سُجّل: لا شيء هنا'))) onward(); },
  photo: async () => { const p = cur(); if (p.img >= 6) return toast(L('Ce point a déjà 6 photos.', 'لهذه النقطة 6 صور.')); const b = await photo(); if (b) { S.held = true; await act({ a: 'photo', code: p.code, blob: b }, L('Photo ajoutée', 'أضيفت الصورة')); } },
  sheet: () => card(cur()), more: () => more(cur()), quarters, menu, mail,
  gps: () => { gps.point(); sheet(`<h2>${L('Précision du GPS', 'دقة GPS')}</h2><p>${gps.error === 'denied' ? L('Le GPS est refusé à cette page. Autorisez la position dans les réglages du navigateur, puis rouvrez l’application.', 'الموقع مرفوض لهذه الصفحة. اسمح به في إعدادات المتصفح ثم أعد فتح التطبيق.') : L('Vous êtes dans le cercle bleu. Il se resserre à ciel ouvert, au bout d’une minute.', 'أنت داخل الدائرة الزرقاء. تضيق تحت السماء المفتوحة بعد دقيقة.')}</p><p>${L('S’il est décalé : mettez-vous au pied d’un point connu, touchez-le sur la carte, puis « Plus », « Je suis au pied de ce point ». Le décalage est corrigé pour les points autour.', 'إن كان منزاحاً: قف عند نقطة معروفة، المسها على الخريطة، ثم «المزيد»، «أنا عند هذه النقطة». يُصحَّح الانزياح للنقط المجاورة.')}</p>${gps.off ? `<p>${L('Une correction est en cours.', 'هناك تصحيح مُفعَّل.')}</p>` : ''}`); },
  here: () => { gps.start(); gps.point(); if (!gps.at) return toast(gps.error === 'denied' ? L('Autorisez la position dans les réglages du téléphone.', 'اسمح بالموقع في إعدادات الهاتف.') : L('Le GPS cherche encore. Mettez-vous à ciel ouvert.', 'GPS ما زال يبحث. قف تحت السماء المفتوحة.')); if (!inside(gps.at, S.map.limit)) return toast(L('Vous êtes hors de la commune.', 'أنت خارج الجماعة.')); S.follow = true; S.held = false; S.step = null; M.map.setView(gps.at, Math.max(M.map.getZoom(), 18.5), { animate: true }); hereState(); moved(); },
  add: () => toMode({ kind: '' }), unmode: () => { S.mode = null; draw(); },
  akind: b => { S.mode.kind = b.dataset.k; pole(); },
  avg: async () => { if (!gps.at) return BTN.here(); const m = S.mode; m.wait = true; $('#mt').textContent = L('Restez immobile 6 secondes…', 'ابق ثابتاً 6 ثوان…'); const at = await gps.careful(6); m.wait = false; if (S.mode !== m) return; if (at) under(at); modeText(); buzz(30); },
  place: async () => {
    const m = S.mode, at = middle().map(v => +v.toFixed(6)); if (!inside(at, S.map.limit)) return toast(L('Cet endroit est hors de la commune.', 'هذا المكان خارج الجماعة.'), null, null, true);
    if (!m.code) { const d = [...S.items.values()].find(p => !p.seen && (p.kind || '') === m.kind && metres(p.at, at) < 4); if (d && !confirm(L(`${name(d)} est à moins de 4 m. Ajouter quand même ?`, `${name(d)} على بعد أقل من 4 أمتار. إضافة رغم ذلك؟`))) return; }
    S.mode = null; const o = await act(m.code ? { a: 'move', code: m.code, at } : { a: 'add', at, ...(m.kind ? { kind: m.kind } : {}) }, m.code ? L('Place corrigée', 'صُحّح المكان') : L('Point ajouté', 'أضيفت النقطة')); if (o) { S.sel = m.code || '+' + o.id; S.held = true; draw(); }
  },
};
const row = (s, i, t, sub = '') => `<button class="row" type="button" data-s="${s}">${icon(i)}<span>${t}${sub ? `<small>${sub}</small>` : ''}</span></button>`;
function more(p) {
  sheet(`<h2>${p.fresh ? esc(name(p)) : ltr(p.code)}</h2>${row('foot', 'here', L('Je suis au pied de ce point', 'أنا عند هذه النقطة'), L('Corrige le GPS pour les points autour', 'يصحح GPS للنقط المجاورة'))}${row('move', 'pin', L('Corriger sa place sur la carte', 'تصحيح مكانها على الخريطة'))}${row('note', 'note', L('Écrire une note', 'كتابة ملاحظة'))}${row('go', 'arrow', L('M’y conduire', 'إرشادي إليها'), L('Ouvre l’application de cartes', 'يفتح تطبيق الخرائط'))}`, {
    foot: () => { shut(); if (!gps.at) return toast(L('Le GPS n’a pas encore trouvé votre position.', 'لم يحدد GPS موقعك بعد.')); toast(gps.correct(p.at) ? L('GPS corrigé pour les points autour', 'صُحّح GPS للنقط المجاورة') : L('Ce point est trop loin de votre position GPS pour la corriger.', 'هذه النقطة بعيدة جداً عن موقعك لتصحيحه.')); buzz(30); },
    move: () => toMode({ code: p.code, from: p.at }),
    go: () => { shut(); window.open(`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${p.at[0]},${p.at[1]}`, '_blank', 'noopener'); },
    note: () => { const d = sheet(`<h2>${L('Note', 'ملاحظة')}</h2><label class="f">${L('Ce que le bureau doit savoir', 'ما يجب أن يعرفه المكتب')}<textarea id="nt" rows="4" maxlength="400" dir="auto"></textarea></label><p>${L('Elle s’ajoute à l’état du point.', 'تُضاف إلى حالة النقطة.')}</p><div class="acts"><button class="big go" data-s="ok">${L('En service, avec la note', 'مشغل، مع الملاحظة')}</button><button class="big bad" data-s="bad">${L('En panne, avec la note', 'معطل، مع الملاحظة')}</button></div>`, { ok: () => put('ok'), bad: () => put('fault') }); $('#nt', d).focus(); const put = async s => { const note = $('#nt').value.trim(); if (!note) return $('#nt').focus(); shut(); await act({ a: 'state', code: p.code, state: s, note, ...(s === 'fault' ? { kind: (p.f && p.f.k) || 'other' } : {}) }, L('Note enregistrée', 'سُجّلت الملاحظة')); S.held = true; draw(); }; },
  });
}
function card(p) {
  const v = p.t || {}, pick = (k, t, l) => `<fieldset><legend>${t}</legend><div class="pick">${l.map(o => `<label><input type="radio" name="${k}" value="${o[0]}" ${v[k] === o[0] ? 'checked' : ''}><span>${esc(L(o[1], o[2]))}</span></label>`).join('')}</div></fieldset>`;
  const num = (k, t, max, l) => `<fieldset><legend id="l-${k}">${t}</legend><div class="pick">${l.map(n => `<button type="button" data-s="set" data-k="${k}" data-n="${n}" aria-pressed="${String(v[k]) === String(n)}">${n}</button>`).join('')}<input name="${k}" aria-labelledby="l-${k}" inputmode="decimal" autocomplete="off" value="${esc(v[k] || '')}" data-max="${max}" dir="ltr"></div></fieldset>`;
  const d = sheet(`<h2>${L('Fiche de ', 'بطاقة ')}${p.fresh ? esc(name(p)) : ltr(p.code)}</h2>${S.last ? `<button class="mid wide" type="button" data-s="same">${L('Comme le point précédent', 'مثل النقطة السابقة')}</button>` : ''}<form>${pick('lamp', L('Lampe', 'المصباح'), LAMPS)}${num('power', L('Puissance (W)', 'القدرة (واط)'), 2000, [60, 90, 120, 150, 250])}${pick('support', L('Support', 'الدعامة'), SUPPORTS)}${num('height', L('Hauteur (m)', 'الارتفاع (م)'), 40, [6, 8, 9, 10, 12])}</form><div class="end"><p class="err" role="alert"></p><button class="big go" type="button" data-s="ok">${L('Enregistrer la fiche', 'حفظ البطاقة')}</button></div>`, {
    set: b => { const e = $(`input[name=${b.dataset.k}]`, d); e.value = e.value === b.dataset.n ? '' : b.dataset.n; marked(); },
    same: () => { for (const [k, x] of Object.entries(S.last)) for (const e of $$(`[name=${k}]`, d)) if (e.type === 'radio') e.checked = e.value === x; else e.value = x; marked(); },
    ok: async () => { const o = {}; for (const e of $$('[name]', d)) { if (e.type === 'radio' && !e.checked) continue; const x = e.value.trim().replace(',', '.'); if (!x) continue; if (e.dataset.max) { const n = Number(x); if (!(n >= 1 && n <= +e.dataset.max) || (e.name === 'power' && !Number.isInteger(n))) { $('.err', d).textContent = L(`Entrez un nombre de 1 à ${e.dataset.max}.`, `أدخل عدداً من 1 إلى ${e.dataset.max}.`); return e.focus(); } o[e.name] = n; } else o[e.name] = x; } if (!Object.keys(o).length) return shut(); S.last = o; kv.set('last', o); shut(); if (await act({ a: 'sheet', code: p.code, values: o }, L('Fiche enregistrée', 'حُفظت البطاقة'))) { S.held = true; draw(); } },
  }, true);
  const marked = () => { $('.err', d).textContent = ''; for (const b of $$('[data-s=set]', d)) b.setAttribute('aria-pressed', $(`input[name=${b.dataset.k}]`, d).value === b.dataset.n); }; d.oninput = marked;
}
function quarters() {
  const mine = gps.at ? quarterAt(gps.at) : 0, many = new Map(); for (const p of S.items.values()) if (!p.seen) { const c = many.get(p.q) || [0, 0]; c[1]++; if (checked(p)) c[0]++; many.set(p.q, c); }
  const list = t => { const w = t.trim().toUpperCase(), m = /^(?:(EP|AR|PT)?[- ]?)?(\d{1,2})[- ](\d{1,3})$/.exec(w); if (m) { const hit = [codeOf('', +m[2], +m[3]), codeOf('cabinet', +m[2], +m[3]), codeOf('transformer', +m[2], +m[3])].filter(c => S.items.has(c) && (!m[1] || c.startsWith(m[1]))); return hit.map(c => `<button class="row" type="button" data-s="pole" data-c="${c}">${icon('lamp')}<span>${ltr(c)}<small>${esc(stateName(S.items.get(c).s))}</small></span></button>`).join('') || `<p>${L('Aucun point avec ce numéro.', 'لا توجد نقطة بهذا الرقم.')}</p>`; }
    return (w ? '' : `<button class="row" type="button" data-s="q" data-n="" aria-current="${S.q == null}"><span>${L('Toute la commune', 'الجماعة كاملة')}</span></button>`) + (S.map.quarters.filter(q => !w || `${q.n} ${q.name}`.toUpperCase().includes(w)).sort((a, b) => (b.n === mine) - (a.n === mine) || a.n - b.n).map(q => { const c = many.get(q.n) || [0, 0], full = c[1] && c[0] >= c[1]; return `<button class="row" type="button" data-s="q" data-n="${q.n}" aria-current="${S.q === q.n}"><b>${q.n}</b><span dir="auto">${esc(q.name)}${q.n === mine ? `<small>${L('Vous êtes ici', 'أنت هنا')}</small>` : ''}</span><em>${full ? icon('done') : ''}<bdi dir="ltr">${c[0]} / ${c[1]}</bdi></em><i class="prog"><i style="transform:scaleX(${c[1] ? c[0] / c[1] : 0})"></i></i></button>`; }).join('') || `<p>${L('Aucun quartier de ce nom.', 'لا يوجد حي بهذا الاسم.')}</p>`); };
  const d = sheet(`<h2>${L('Quartier ou numéro', 'الحي أو الرقم')}</h2><label class="f find">${L('Rechercher (nom, ou 16-42)', 'بحث (اسم، أو 16-42)')}<input id="qq" type="search" enterkeyhint="search" autocomplete="off" dir="auto"></label><div class="rows">${list('')}</div>`, {
    q: async b => { S.q = b.dataset.n === '' ? null : +b.dataset.n; await kv.set('q', S.q); shut(); limits(); S.sel = null; S.held = false; const q = S.map.quarters.find(x => x.n === S.q), at = gps.at; if (q && !(at && inside(at, q.ring))) { S.follow = false; M.map.fitBounds(q.ring, { padding: [20, 20], animate: false }); } else if (!q) M.map.fitBounds(S.map.limit, { animate: false }); draw(); nearT = 0; moved(); },
    pole: b => { shut(); const p = S.items.get(b.dataset.c); if (S.q != null && p.q !== S.q) { S.q = null; limits(); } pick(b.dataset.c, true, true); },
  }, true); $('#qq', d).oninput = e => { $('.rows', d).innerHTML = list(e.target.value); };
}
function mail() {
  const u = waiting().length, s = S.ops.length - u;
  sheet(`<h2>${L('Échanges avec SIGRAM', 'التبادل مع SIGRAM')}</h2><p>${u ? L(`${nb(u)} à envoyer.`, `${nb(u)} للإرسال.`) : L('Rien à envoyer.', 'لا شيء للإرسال.')} ${s ? L(`${nb(s)} envoyés, que SIGRAM n’a pas encore rangés.`, `${nb(s)} أُرسلت ولم يحفظها SIGRAM بعد.`) : ''}</p><p>${S.me.url ? L('L’envoi se fait tout seul, par groupes, quand il y a du réseau.', 'يتم الإرسال تلقائياً، على دفعات، عند توفر الشبكة.') : L('Ce téléphone travaille par fichiers.', 'هذا الهاتف يعمل بالملفات.')}</p>${S.got ? `<p>${L('Carte du ', 'خريطة ')}${ltr(new Date(S.map.at).toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}</p>` : ''}
    ${S.log.length ? `<h3>${L('Non enregistrés', 'لم تُسجَّل')}</h3>${S.log.slice(0, 8).map(x => `<p>${x.code && !/^[+?]/.test(x.code) ? ltr(x.code) + ' : ' : ''}${x.a === '~' ? L('modifié au bureau depuis, laissé tel quel', 'عُدّل في المكتب بعد ذلك، تُرك كما هو') : L('refusé, à refaire', 'مرفوض، أعد العملية')}</p>`).join('')}` : ''}
    ${S.me.url ? `<button class="big go" data-s="now">${icon('sync')}${L('Envoyer et recevoir maintenant', 'إرسال واستقبال الآن')}</button>${u ? `<button class="mid wide" data-s="file">${L('Plutôt par un fichier', 'بملف بدل ذلك')}</button>` : ''}` : `<button class="big go" data-s="file">${L('Envoyer par un fichier', 'إرسال بملف')}</button><button class="big" data-s="map">${icon('map')}${L('Ouvrir une nouvelle carte', 'فتح خريطة جديدة')}</button>`}`,
    { now: () => { shut(); exchange('hand'); }, file: byFile, map: () => { const i = document.createElement('input'); i.type = 'file'; i.accept = '.txt,text/plain'; i.onchange = () => { shut(); openMap(i.files[0]); }; i.click(); } });
}
const flip = (s, i, t, on) => `<button class="row" type="button" role="switch" aria-checked="${!!on}" data-s="${s}">${icon(i)}<span>${t}</span><i class="sw"></i></button>`;
function menu() {
  const n = S.names ? Math.floor(S.have.size / S.names.length * 100) : 0, t = day(), fig = (v, w) => `<div><b>${nb(v)}</b><span>${w}</span></div>`, turn = (b, on) => b.setAttribute('aria-checked', on);
  sheet(`<h2>${esc(S.map.who || 'SIGRAM')}</h2><h3>${L('Aujourd’hui', 'اليوم')}</h3><div class="figs">${fig(t.seen, L(t.seen > 1 ? 'contrôlés' : 'contrôlé', 'مراقَبة'))}${fig(t.fault, L(t.fault > 1 ? 'pannes' : 'panne', 'أعطال'))}${fig(t.photo, L(t.photo > 1 ? 'photos' : 'photo', 'صور'))}</div>
    ${flip('dark', 'moon', L('Écran de nuit', 'شاشة الليل'), S.dark)}${flip('all', 'list', L('Proposer aussi les points déjà contrôlés', 'اقتراح النقط التي روقبت أيضاً'), S.all)}
    ${whole() ? flip('net', 'net', L('Image la plus récente, par internet', 'أحدث صورة، عبر الإنترنت'), S.image === 'net') : row('img', 'map', getting ? L(`Téléchargement de l’image : ${n} %`, `تحميل الصورة: ${n}%`) : L('Télécharger l’image satellite (65 Mo)', 'تحميل صورة القمر الصناعي (65 م.ب)'), L('Une seule fois, par Wi-Fi. La carte ne demande plus internet.', 'مرة واحدة، عبر الواي فاي. لا تحتاج الخريطة بعدها إلى الإنترنت.'))}
    ${row('again', 'again', L('Commencer une nouvelle tournée', 'بدء جولة جديدة'), L('Tous les points redeviennent à contrôler sur ce téléphone', 'تصبح كل النقط للمراقبة من جديد في هذا الهاتف'))}${row('lang', 'lang', S.lang === 'ar' ? 'Français' : 'العربية')}${android ? row('apk', 'phone', L('Télécharger l’application Android', 'تحميل تطبيق أندرويد'), L('Reliez-la ensuite avec un nouveau code de SIGRAM', 'ثم اربطه برمز جديد من SIGRAM')) : ''}${row('out', 'trash', L('Retirer SIGRAM de ce téléphone', 'إزالة SIGRAM من هذا الهاتف'))}`, {
    apk: () => { shut(); location.href = APK; }, img: () => { shut(); if (!whole()) keepImage(); }, net: async b => { S.image = S.image === 'net' ? 'auto' : 'net'; turn(b, S.image === 'net'); await kv.set('image', S.image); online(); }, dark: async b => { S.dark = !S.dark; turn(b, S.dark); theme(); limits(); draw(); await kv.set('dark', S.dark); },
    all: async b => { S.all = !S.all; turn(b, S.all); draw(); await kv.set('all', S.all); }, lang: () => { shut(true); setLang(S.lang === 'ar' ? 'fr' : 'ar'); },
    again: async () => { shut(); const was = S.since; S.since = today(); await kv.set('since', S.since); draw(); toast(L('Nouvelle tournée commencée', 'بدأت جولة جديدة'), L('Annuler', 'تراجع'), async () => { S.since = was; await kv.set('since', was); draw(); }); },
    out: () => sheet(`<h2>${L('Retirer SIGRAM de ce téléphone ?', 'إزالة SIGRAM من هذا الهاتف؟')}</h2><p>${S.ops.length ? L(`${nb(S.ops.length)} éléments ne sont pas encore confirmés par SIGRAM : ils seront perdus.`, `${nb(S.ops.length)} عنصر لم يؤكده SIGRAM بعد: سيضيع.`) : L('La carte et la clé sont effacées. Le travail déjà rangé dans SIGRAM y reste.', 'تُمحى الخريطة والمفتاح. يبقى العمل المحفوظ في SIGRAM.')}</p><button class="big bad" data-s="yes">${L('Retirer SIGRAM', 'إزالة SIGRAM')}</button>`, { yes: async () => { await ops.clear(); await kv.clear(); location.replace(location.pathname); } }),
  });
}
let getting = false;
async function keepImage() {
  if (getting || !S.names) return; getting = true; const c = await caches.open('image-1'), l = S.names.filter(n => !S.have.has(n)).sort((a, b) => a.split('_')[0] - b.split('_')[0]); let i = 0, stop = false; chips();
  toast(L('Téléchargement de l’image. Vous pouvez continuer à travailler.', 'جارٍ تحميل الصورة. يمكنك متابعة العمل.'));
  const go = async () => { while (i < l.length && !stop) { const n = l[i++], u = new URL(`image/${n}.webp`, location).href; try { const r = await fetch(u); if (!r.ok) throw 0; await c.put(u, r); S.have.add(n); chips(); } catch { stop = true; } } };
  await Promise.all([go(), go(), go()]); getting = false; chips();
  if (whole()) { toast(L('Image téléchargée. La carte marche maintenant sans internet.', 'حُمّلت الصورة. تعمل الخريطة الآن بدون إنترنت.')); if (M.map) { online(); M.map.eachLayer(x => x instanceof Kept && x.redraw()); } } else toast(L('Téléchargement interrompu. Il reprendra où il s’est arrêté.', 'انقطع التحميل. سيُستأنف من حيث توقف.'), L('Reprendre', 'استئناف'), keepImage, true);
}

/* ═══════════════════════════════════════════════════════════ start */
const theme = () => { document.documentElement.dataset.theme = S.dark ? 'dark' : 'light'; if (window.Opening && Opening.over) Opening.night(S.dark); else try { localStorage.setItem('dark', S.dark ? '1' : '0'); } catch { /* private browsing */ } };
async function setLang(l) { S.lang = l; await kv.set('lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; render(); }
function render() { if (M.map) { M.map.remove(); M.map = null; M.me = null; M.svg = null; } document.documentElement.lang = S.lang; document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr'; if (S.map) { screen(); gps.start(); awake(); } else welcome(); }
let lock = null; const awake = async () => { try { if (S.map && navigator.wakeLock && document.visibilityState === 'visible' && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch { /* the telephone saves its battery */ } };
(async () => {
  const g = async (k, d) => { const v = await kv.get(k); return v == null ? d : v; };
  S.lang = await g('lang', /^ar/.test(navigator.language) ? 'ar' : 'fr'); S.dark = await g('dark', matchMedia('(prefers-color-scheme: dark)').matches); theme();
  S.me = await g('me', null); S.map = await g('map', null); S.v = await g('v', ''); S.got = await g('got', 0); S.q = await g('q', null); S.all = await g('all', false); S.image = await g('image', 'auto'); S.log = await g('log', []); S.last = await g('last', null); S.day = await g('day', null); S.ops = await ops.all();
  S.since = await g('since', ''); if (!S.since) { const d = new Date(Date.now() - 30 * 864e5); S.since = d.toISOString().slice(0, 10); await kv.set('since', S.since); }
  try { S.have = new Set((await (await caches.open('image-1')).keys()).map(r => r.url.replace(/^.*\/|\.webp$/g, ''))); S.names = await (await fetch('image/index.json')).json(); } catch { S.names = S.names || null; }
  build(); render();
  if (location.hash.length > 20) { const h = location.hash; history.replaceState(null, '', location.pathname); if (android && !(S.me && S.map)) offer(h); else await join(h); }
  if (window.Opening) Opening.ready();
  offerImage();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  exchange('open'); setInterval(() => { if (document.visibilityState === 'visible') exchange('time'); }, 6e4);
  addEventListener('online', () => { chips(); exchange('time'); }); addEventListener('offline', chips);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { awake(); gps.start(); exchange('open'); } else { gps.stop(); exchange('leave'); } });
})();
