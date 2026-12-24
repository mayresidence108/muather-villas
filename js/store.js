// Villa statuses. Everyone reads status.json from the site; staff write it through the GitHub API
// with an edit key that is limited to this one repository and stays on their device.
import { CONFIG } from './config.js?v=20261224f';
import { VILLAS } from './data.js?v=20261224f';

export const STATES = ['available', 'reserved', 'sold'];
export const units = new Map(VILLAS.map(v => [v.id, { ...v, status: 'available' }]));
export let role = null;      // null | 'client' | 'staff'
export let canWrite = false; // a working edit key is saved on this device
export let ready = false;    // statuses have loaded at least once
const subs = new Set(), emit = () => subs.forEach(f => f());
export const onChange = f => (subs.add(f), () => subs.delete(f));
export const isStaff = () => role === 'staff';
export const statusOf = id => ready ? units.get(id).status : '';

const G = CONFIG.github, API = `https://api.github.com/repos/${G.owner}/${G.repo}`;
const RK = 'muather-role', TK = 'muather-edit-key';
const get = (s, k) => { try { return s.getItem(k); } catch { return null; } };
const put = (s, k, v) => { try { v ? s.setItem(k, v) : s.removeItem(k); } catch {} };
let key = null, last = '', writing = 0;
const headers = k => ({ Accept: 'application/vnd.github+json', Authorization: `Bearer ${k}` });
const enc = s => btoa(String.fromCharCode(...new TextEncoder().encode(s)));
const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0)));
const clean = d => (d && typeof d === 'object' && d.villas && typeof d.villas === 'object' ? d : { villas: {} });
const stateIn = (d, id) => (STATES.includes(d.villas[id]?.s) ? d.villas[id].s : 'available');

async function read() {
  if (key) {
    const r = await fetch(`${API}/contents/${G.path}?ref=${G.branch}&t=${Date.now()}`, { headers: headers(key), cache: 'no-store' });
    if (r.ok) { const j = await r.json(); return { data: clean(JSON.parse(dec(j.content))), sha: j.sha }; }
    if (r.status === 401) dropKey(); // revoked or expired: carry on as a reader
    else throw new Error('offline');
  }
  const r = await fetch(`${G.path}?t=${Date.now()}`, { cache: 'no-store' });
  if (!r.ok) throw new Error('offline');
  return { data: clean(await r.json()) };
}
function apply(d) {
  const now = VILLAS.map(v => stateIn(d, v.id)).join();
  if (ready && now === last) return;
  last = now; ready = true;
  for (const v of VILLAS) units.get(v.id).status = stateIn(d, v.id);
  emit();
}
async function poll() {
  if (writing) return;
  const { data } = await read();
  if (!writing) apply(data);
}
function dropKey() { key = null; canWrite = false; put(localStorage, TK); emit(); }

async function check(k) {
  const r = await fetch(API, { headers: headers(k), cache: 'no-store' });
  return r.ok && !!(await r.json()).permissions?.push;
}
export async function setKey(k) {
  if (!await check(k)) return false;
  key = k; canWrite = true; put(localStorage, TK, k); emit();
  poll().catch(() => {});
  return true;
}
export const forgetKey = dropKey;

export async function init() {
  key = get(localStorage, TK); canWrite = !!key;
  const again = () => { if (!document.hidden) poll().catch(() => {}); };
  setInterval(again, 30000);
  document.addEventListener('visibilitychange', again);
  await poll();
}
{ const r = get(sessionStorage, RK); if (r === 'client' || r === 'staff') role = r; }

export function setRole(r) { role = r; put(sessionStorage, RK, r); emit(); }
export async function login(password) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password.trim()));
  const ok = [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') === CONFIG.staffHash;
  if (ok) setRole('staff');
  return ok;
}

// Throws 'key' (no permission), 'changed' (someone else changed it first) or 'offline'.
let queue = Promise.resolve();
export function setStatus(id, s) {
  const seen = units.get(id).status;
  const job = queue.then(async () => {
    if (!isStaff() || !key) throw new Error('key');
    writing++;
    try {
      for (let n = 0; n < 3; n++) {
        const { data, sha } = await read();
        if (!sha) throw new Error('key');
        if (stateIn(data, id) === s) return apply(data);
        if (stateIn(data, id) !== seen) { apply(data); throw new Error('changed'); }
        data.villas[id] = { s, at: new Date().toISOString() };
        const r = await fetch(`${API}/contents/${G.path}`, { method: 'PUT', headers: { ...headers(key), 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: `Villa ${id}: ${s}`, content: enc(JSON.stringify(data, null, 1) + '\n'), branch: G.branch, sha }) });
        if (r.ok) return apply(data);
        if ([401, 403, 404].includes(r.status)) throw new Error('key');
        if (r.status !== 409 && r.status !== 422) throw new Error('offline');
      }
      throw new Error('offline');
    } finally { writing--; }
  });
  queue = job.catch(() => {});
  return job;
}
