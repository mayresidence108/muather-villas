// Data layer. Same interface for demo mode (localStorage) and Supabase.
import { CONFIG } from './config.js';
import { VILLAS } from './data.js';

export const demo = !CONFIG.supabaseUrl;
const subs = new Set();
export const units = new Map(VILLAS.map(v => [v.id, { ...v, price: null, status: 'available', hold: null }]));
export let staff = false;
export let ready = false;
export const onChange = f => (subs.add(f), () => subs.delete(f));
const emit = () => subs.forEach(f => f());

const live = u => u.status === 'reserved' && u.hold && new Date(u.hold) < new Date() ? 'available' : u.status;
export const statusOf = id => live(units.get(id));

function apply(rows) {
  for (const r of rows) {
    const u = units.get(r.id);
    if (u) Object.assign(u, { price: r.price, status: r.status, hold: r.hold_until || null });
  }
  ready = true;
  emit();
}

/* ---------- demo ---------- */
const KEY = 'muather-demo-v1';
const chan = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
function seed() {
  const sold = new Set([5, 18, 24, 31, 42]), held = new Set([9, 16, 29, 37, 45]);
  return {
    villas: VILLAS.map(v => ({
      id: v.id,
      price: CONFIG.demoPrice[v.t] + (v.id >= 13 && v.id <= 36 ? 0 : 150000),
      status: sold.has(v.id) ? 'sold' : held.has(v.id) ? 'reserved' : 'available',
      hold_until: null,
    })),
    bookings: [],
  };
}
let mem = null;
function dbRead() {
  try { const d = JSON.parse(localStorage.getItem(KEY)); if (d?.villas?.length === VILLAS.length) return d; } catch {}
  return mem || (mem = seed());
}
function dbWrite(d) {
  mem = d;
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  chan?.postMessage(1);
  apply(d.villas);
}

/* ---------- supabase ---------- */
let sb = null;
const must = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
const pull = async () => apply(must(await sb.from('villas').select('id,price,status,hold_until')));

export async function init() {
  setInterval(emit, 60000); // holds expire by time
  if (demo) {
    apply(dbRead().villas);
    if (chan) chan.onmessage = () => apply(dbRead().villas);
    addEventListener('storage', e => { if (e.key === KEY) apply(dbRead().villas); });
    try { staff = sessionStorage.getItem('muather-staff') === '1'; } catch {}
    emit();
    return;
  }
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
  await pull();
  sb.channel('villas').on('postgres_changes', { event: '*', schema: 'public', table: 'villas' }, pull).subscribe();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pull().catch(() => {}); });
  staff = await isStaff();
  emit();
}
async function isStaff() {
  const { data } = await sb.auth.getSession();
  if (!data.session) return false;
  return must(await sb.rpc('is_staff')) === true;
}

export async function login(password) {
  if (demo) {
    staff = password === CONFIG.demoPassword;
    if (staff) try { sessionStorage.setItem('muather-staff', '1'); } catch {}
  } else {
    const { error } = await sb.auth.signInWithPassword({ email: CONFIG.staffEmail, password });
    staff = !error && await isStaff();
  }
  emit();
  return staff;
}
export async function logout() {
  staff = false;
  if (demo) { try { sessionStorage.removeItem('muather-staff'); } catch {} } else await sb.auth.signOut();
  emit();
}

export async function update(id, patch) {
  if (!staff) throw new Error('not_staff');
  if (demo) {
    const d = dbRead(), r = d.villas.find(v => v.id === id);
    Object.assign(r, patch);
    if (patch.status) r.hold_until = null;
    return dbWrite(d);
  }
  const body = { ...patch };
  if (patch.status) body.hold_until = null;
  must(await sb.from('villas').update(body).eq('id', id).select().single());
  await pull();
}

// Resolves to { hold_until }. Throws 'taken' when someone else got there first.
export async function book({ villa, name, phone, note }) {
  if (demo) {
    const d = dbRead(), r = d.villas.find(v => v.id === villa);
    if (live({ status: r.status, hold: r.hold_until }) !== 'available') throw new Error('taken');
    r.status = 'reserved';
    r.hold_until = new Date(Date.now() + CONFIG.holdHours * 36e5).toISOString();
    d.bookings.unshift({ id: Date.now(), villa_id: villa, name, phone, note, status: 'pending', created_at: new Date().toISOString() });
    dbWrite(d);
    return { hold_until: r.hold_until };
  }
  const { data, error } = await sb.rpc('request_booking', { p_villa: villa, p_name: name, p_phone: phone, p_note: note });
  if (error) throw new Error(/taken/.test(error.message) ? 'taken' : /limit/.test(error.message) ? 'limit' : error.message);
  await pull();
  return { hold_until: data };
}

export async function bookings() {
  if (!staff) return [];
  if (demo) return dbRead().bookings;
  return must(await sb.from('bookings').select('*').order('created_at', { ascending: false }).limit(300));
}
// decision: 'confirmed' keeps the villa reserved with no expiry; 'cancelled' releases it.
export async function decide(id, decision) {
  if (!staff) throw new Error('not_staff');
  if (demo) {
    const d = dbRead(), b = d.bookings.find(x => x.id === id), r = d.villas.find(v => v.id === b.villa_id);
    b.status = decision;
    if (r.status !== 'sold') Object.assign(r, { hold_until: null, status: decision === 'confirmed' ? 'reserved' : 'available' });
    return dbWrite(d);
  }
  must(await sb.rpc('decide_booking', { p_id: id, p_decision: decision }));
  await pull();
}
