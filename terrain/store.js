/*
 * What the telephone keeps, and how it talks to SIGRAM. Everything done in the street is written on the telephone first, and
 * stays there until SIGRAM has answered that it is in the archive. Parcels are closed with a key only the two of them have.
 */
const open = new Promise((ok, no) => { const r = indexedDB.open('sigram-terrain', 1); r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('ops', { keyPath: 'id' }); }; r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const run = async (s, way, fn) => { const db = await open; return new Promise((ok, no) => { const t = db.transaction(s, way), r = fn(t.objectStore(s)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
export const kv = { get: k => run('kv', 'readonly', s => s.get(k)), set: (k, v) => run('kv', 'readwrite', s => s.put(v, k)), clear: () => run('kv', 'readwrite', s => s.clear()) };
export const ops = { all: () => run('ops', 'readonly', s => s.getAll()), put: o => run('ops', 'readwrite', s => s.put(o)), del: id => run('ops', 'readwrite', s => s.delete(id)), clear: () => run('ops', 'readwrite', s => s.clear()) };

const enc = new TextEncoder(), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
export const to64 = b => { let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); };
const url64 = b => to64(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const uid = () => url64(crypto.getRandomValues(new Uint8Array(12)));
const derive = async (key, what) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(), info: enc.encode('sigram-field-' + what) }, await crypto.subtle.importKey('raw', un64(key), 'HKDF', false, ['deriveBits']), 256));
const aes = async (me, way, use) => crypto.subtle.importKey('raw', await derive(me.key, way), 'AES-GCM', false, [use]);
async function seal(me, bytes) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(me.id) }, await aes(me, 'out', 'encrypt'), bytes));
  const b = new Uint8Array(16 + c.length); b.set(enc.encode('SGT1')); b.set(iv, 4); b.set(c, 16); return b;
}
async function read(me, b) {
  const z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(4, 16), additionalData: enc.encode(me.id) }, await aes(me, 'map', 'decrypt'), b.slice(16));
  return JSON.parse(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
}

/** the square code: number.key.letterbox */
export function pairing(text) {
  const m = /#?([0-9a-f]{12})\.([\w-]{43})\.([\w-]*)$/.exec(String(text).trim()); if (!m) return null;
  let url = ''; try { url = m[3] ? new TextDecoder().decode(un64(m[3])) : ''; } catch { return null; }
  return { id: m[1], key: m[2], url: /^https:\/\/|^http:\/\/127\.0\.0\.1/.test(url) ? url : '' };
}
const ask = async (me, at, o = {}) => {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 60000);
  try { const r = await fetch(me.url + at, { ...o, signal: c.signal, cache: 'no-store', headers: { Authorization: 'Bearer ' + me.id + '.' + url64(await derive(me.key, 'pass')) } }); if (r.status === 401) throw new Error('denied'); if (!r.ok) throw new Error('failed'); return r; }
  catch (e) { if (e.message === 'denied' || e.message === 'failed') throw e; throw new Error('offline'); } finally { clearTimeout(t); }
};
/** the map, when it has changed; null otherwise */
export async function getMap(me, have) {
  const r = await ask(me, '/map' + (have ? '?have=' + have : '')); if (r.status === 204) return null;
  return { v: r.headers.get('X-Version') || '', map: await read(me, new Uint8Array(await r.arrayBuffer())) };
}
export async function fileMap(me, text) {
  const m = /^SIGRAM-CARTE ([0-9a-f]{12})\s+([\s\S]+)$/.exec(text.trim()); if (!m || m[1] !== me.id) throw new Error('other');
  return { v: '', map: await read(me, un64(m[2].replace(/\s/g, ''))) };
}
/** parcels of what is waiting: 300 things or 5 MB each */
async function parcels(me, list) {
  const out = []; let part = [], size = 0;
  const shut = async () => { if (!part.length) return; let n = 0; const photos = [], head = part.map(({ blob, sent, sentAt, ...o }) => { if (blob) { o.ph = [n, blob.length]; n += blob.length; photos.push(blob); } return o; }), j = enc.encode(JSON.stringify({ ops: head })), b = new Uint8Array(4 + j.length + n); new DataView(b.buffer).setUint32(0, j.length, true); b.set(j, 4); let k = 4 + j.length; for (const p of photos) { b.set(p, k); k += p.length; } out.push({ list: part, bytes: await seal(me, b) }); part = []; size = 0; };
  for (const o of list) { const s = 300 + (o.blob ? o.blob.length : 0); if (part.length >= 300 || size + s > 5e6) await shut(); part.push(o); size += s; }
  await shut(); return out;
}
const mark = async list => { for (const o of list) { o.sent = true; o.sentAt = Date.now(); await ops.put(o); } };
export async function send(me, list) { for (const p of await parcels(me, list)) { await ask(me, '/out/' + uid(), { method: 'POST', body: p.bytes }); await mark(p.list); } }
/** without a letterbox: the same parcels as files, to hand over by any means */
export async function files(me, list) { const day = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-'), l = await parcels(me, list); return { files: l.map((p, i) => new File([`SIGRAM-TERRAIN ${me.id}\n${to64(p.bytes)}\n`], `terrain-${day}${l.length > 1 ? '-' + (i + 1) : ''}.txt`, { type: 'text/plain' })), given: () => mark(list) }; }
