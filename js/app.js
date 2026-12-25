import { CONFIG } from './config.js?v=20261225a';
import { FLOORS, VILLAS } from './data.js?v=20261225a';
import { dims } from './dims.js?v=20261225a';
import * as store from './store.js?v=20261225a';
import { createScene, W, H } from './scene.js?v=20261225a';
import { t, L, lang, setLang, FEATURES, PLACES, GALLERY, FACADE } from './i18n.js?v=20261225a';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const im = n => `assets/img/${n}.jpg`;
const I = {
  dim: '<svg class="i" viewBox="0 0 24 24"><path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4"/></svg>',
  filt: '<svg class="i" viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4"/></svg>',
  heart: '<svg class="i heart" viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-1.9A4.2 4.2 0 0 1 20 9c0 6-8 11-8 11z"/></svg>',
  cmp: '<svg class="i" viewBox="0 0 24 24"><path d="M12 4v16M4 8h5v11H4zM15 5h5v14h-5z"/></svg>',
  moon: '<svg class="i" viewBox="0 0 24 24"><path d="M19 14.5A8 8 0 0 1 9.500 5 8 8 0 1 0 19 14.500z"/></svg>',
  sun: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="13" r="4"/><path d="M12 5V3M4.500 7.500 6 9M19.500 7.500 18 9M2 13h2M20 13h2M5 20h14"/></svg>',
  plus: '<svg class="i" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg class="i" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  user: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.500 20c.8-4 3.800-6 7.500-6s6.700 2 7.500 6"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>', up: '<svg class="i" viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
};
const saved = (k, d) => { try { return new Set(JSON.parse(localStorage.getItem(k)) || d); } catch { return new Set(d); } };
const fav = saved('muather-fav', []), cmp = saved('muather-cmp', []);
const keep = (k, s) => { try { localStorage.setItem(k, JSON.stringify([...s])); } catch {} };
const F = { type: 'all', status: 'all' };
let hot = null, current = null, floor = 1, busy = false;
const touch = matchMedia('(max-width:760px), (hover:none)');

const U = id => store.units.get(id), ST = id => store.statusOf(id);
const stat = id => !ST(id) ? '' : `<span class="st" style="--c:var(--${ST(id)})">${t(ST(id))}</span>`;
const match = v => (F.type === 'all' || v.t === F.type) && (F.status === 'all' || ST(v.id) === F.status);
const net = (type, out) => FLOORS[type].flatMap(f => f.rooms).filter(r => out === undefined || r.out === out).reduce((a, r) => a + r.m, 0);
const sq = (x, d = 1) => `<span class="num">${x.toFixed(d)}</span> ${t('m2')}`, area = id => `${t('netS')} ${sq(net(U(id).t))}`;
const wa = (id, book) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(id && book ? (lang === 'ar' ? `السلام عليكم، أرغب بحجز فيلا رقم ${id} (${t(U(id).t)}) في فلل المعذر.` : `Hello, I would like to reserve villa ${id} (${t(U(id).t)}) at Al Muather Villas.`) : id ? (lang === 'ar' ? `السلام عليكم، مهتم بفيلا رقم ${id} (${t(U(id).t)}) في فلل المعذر.` : `Hello, I am interested in villa ${id} (${t(U(id).t)}) at Al Muather Villas.`) : (lang === 'ar' ? 'السلام عليكم، أرغب بمعلومات عن فلل المعذر.' : 'Hello, I would like details about Al Muather Villas.'))}`;
let toastT; const toast = m => { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 3200); };

/* ---------- aerial ---------- */
const stage = $('#stage'), spots = $('#spots');
const scene = createScene($('#gl'), $('#still'), (v, vw, vh) => {
  const tx = vw / 2 - v.x * v.s, ty = vh / 2 - v.y * v.s;
  const mk = document.body.classList.contains('arriving') ? null : spots._at; // no marker work while the entry move is running
  // the slow drift only slides the finished layer; markers are redrawn when the zoom changes or it has slid far
  if (mk !== null && mk && mk.s === v.s && Math.abs(tx - mk.x) < 60 && Math.abs(ty - mk.y) < 60) spots.style.transform = `translate3d(${tx - mk.x}px,${ty - mk.y}px,0)`;
  else if (mk !== null) {
    spots._at = { x: tx, y: ty, s: v.s }; spots.style.transform = 'translate3d(0,0,0)';
    spots.firstElementChild?.setAttribute('transform', `translate(${tx} ${ty}) scale(${v.s})`);
    spots.style.setProperty('--k', 1 / v.s);
  }
  const m = Math.max(.62, Math.min(1.25, v.s * 1.15)) / v.s;
  if (Math.abs(m - (spots._m || 0)) > .002) { spots._m = m; $$('#spots .mk').forEach(g => g.setAttribute('transform', `translate(${g.dataset.c}) scale(${m})`)); }
  if (!$('#still').hidden) Object.assign($('#still').style, { width: W * v.s + 'px', height: H * v.s + 'px', transform: `translate(${tx}px,${ty}px)`, inset: '0 auto auto 0', maxWidth: 'none' });
  if (hot && !touch.matches) {
    const c = $('#card'), u = U(hot), ys = u.p.map(p => p[1]), ch = c.offsetHeight, x = u.c[0] * v.s + tx, top = Math.min(...ys) * v.s + ty, bot = Math.max(...ys) * v.s + ty;
    const y = top - ch - 14 > 90 ? top - ch - 14 : bot + 14;
    c.style.transform = `translate(${Math.min(vw - 288, Math.max(16, x - 136))}px,${Math.min(vh - ch - 16, y)}px)`;
  }
});
const path = p => 'M' + p.map(a => a.join(' ')).join('L') + 'Z';
spots.innerHTML = `<g><path class="veil" fill-rule="evenodd"/>${VILLAS.map(v => `<g class="v" data-id="${v.id}"><path d="${path(v.p)}"/></g>`).join('')}${VILLAS.map(v => `<g class="v m" data-id="${v.id}"><g class="mk" data-c="${v.c.join(' ')}"><circle r="12"/><text y="4">${v.id}</text></g></g>`).join('')}</g>`;

function paint() {
  for (const g of $$('#spots .v')) {
    const id = +g.dataset.id;
    g.style.setProperty('--c', `var(--${ST(id) || 'tan'})`);
    g.classList.toggle('off', !match(U(id))); g.classList.toggle('on', id === hot);
  }
  spots.classList.toggle('hot', !!hot);
  if (hot) $('.veil').setAttribute('d', `M-900 -900H4000V3000H-900Z${path(U(hot).p)}`);
}
function light(id) {
  if (id === hot) return; hot = id; paint(); const c = $('#card'); c.hidden = !id; c.className = 'card glass'; if (!id) return;
  c.innerHTML = `<h3><span>${t('villa')} <span class="num">${id}</span></span>${stat(id)}</h3><div>${t(U(id).t)}</div><div class="p">${area(id)}</div>
   <div class="go"><button class="btn" data-open="${id}">${t('open')}</button><button class="btn g" data-a="unlight">${t('close')}</button></div>`;
}
for (const n of ['touchend', 'click']) document.addEventListener(n, () => { if (!current) scene.wake(); }, { passive: true });
const ptr = new Map(); let moved = 0, pinch = 0;
stage.addEventListener('pointerdown', e => { if (e.target.closest('#ui > *, .card')) return; if (fOpen) { fOpen = false; renderUI(); } ptr.set(e.pointerId, [e.clientX, e.clientY]); if (ptr.size === 1) moved = 0; pinch = 0; });
addEventListener('pointermove', e => {
  const p = ptr.get(e.pointerId), r = stage.getBoundingClientRect();
  if (e.pointerType === 'mouse') scene.pointer(e.clientX / r.width * 2 - 1, e.clientY / r.height * 2 - 1);
  if (!p) { if (e.pointerType === 'mouse' && !busy) light(+e.target.closest?.('.spots .v')?.dataset.id || null); return; }
  if (ptr.size === 1) { const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.hypot(dx, dy); if (moved > 5) { scene.pan(dx, dy); if (e.pointerType === 'mouse') light(null); } }
  ptr.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptr.size === 2) { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r.top); pinch = d; moved = 99; }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { ptr.delete(e.pointerId); pinch = 0; });
const zoom = (f, x = innerWidth / 2, y = stage.clientHeight / 2) => { scene.zoomAt(f, x, y); stage.classList.toggle('zoomed', scene.cam.z > 1.05); };
stage.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); zoom(Math.exp(-e.deltaY * .01), e.clientX, e.clientY); } }, { passive: false });
stage.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
spots.addEventListener('click', e => {
  if (moved > 8 || busy) return; const id = +e.target.closest('.v')?.dataset.id;
  if (!id) return light(null);
  if (touch.matches) light(id); else go(id);
});
new IntersectionObserver(([e]) => document.body.classList.toggle('atstage', e.isIntersecting), { rootMargin: '-50% 0px 0px 0px' }).observe(stage);
let entered = false;
// a tall phone sees only a slice of the site: open on the corner where both streets, and their traffic, are in view
const home = () => ({ x: innerWidth / innerHeight < .75 ? 1960 : 1262, y: 800, z: 1 });
new IntersectionObserver(([e]) => { if (!current && entered) e.isIntersecting ? scene.start() : scene.stop(); }).observe(stage);

/* ---------- home ---------- */
const seg = (k, opts, dots) => `<div class="seg" role="group" aria-label="${t(k)}">${opts.map(o => `<button data-f="${k}" data-v="${o}" aria-pressed="${F[k] === o}">${dots && o !== 'all' ? `<span class="dot" style="--c:var(--${o})"></span>` : ''}${o === 'One' ? t('One').split(',')[0] : t(o)}</button>`).join('')}</div>`;
const filters = () => seg('type', ['all', 'One', 'Two']) + '<span class="sep"></span>' + seg('status', ['all', 'available', 'reserved', 'sold'], true);
const tgl = (id, big) => `<button class="${big ? 'ib' : 'tg'}" data-fav="${id}" aria-pressed="${fav.has(id)}" aria-label="${t(fav.has(id) ? 'rmFav' : 'addFav')}">${I.heart}</button><button class="${big ? 'ib' : 'tg'}" data-cmp="${id}" aria-pressed="${cmp.has(id)}" aria-label="${t(cmp.has(id) ? 'rmCmp' : 'addCmp')}">${I.cmp}</button>`;
const swap = () => { const k = store.isStaff() ? 'toClient' : 'toStaff'; return `<button class="ib sw" data-a="swap" aria-label="${t(k + 'L')}" title="${t(k + 'L')}">${I.user}<span>${t(k)}</span></button>`; };
let fOpen = false; // phones: the filters stay folded into one small button
function renderUI() {
  const n = VILLAS.filter(match).length, on = [F.type, F.status].filter(x => x !== 'all').map(t).join('، ');
  $('#ui').classList.toggle('fopen', fOpen);
  $('#ui').innerHTML = `<header class="top"><img src="assets/img/may_logo_108_white.png" alt="${t('sub')} 108">
    <a href="#villas">${t('nav_villas')}</a><a href="#sizes">${t('nav_sizes')}</a><a href="#features">${t('nav_features')}</a><a href="#location">${t('nav_loc')}</a><a href="#contact">${t('nav_contact')}</a>
    <button class="ib" data-a="favs" aria-label="${t('fav')}">${I.heart}<span class="num">${fav.size}</span></button>
    ${swap()}<button class="ib lg" data-a="lang"><b>${t('lang')}</b></button></header>
   <div class="hero"><h1>${t('pick')}</h1><p>${t(touch.matches ? 'pickTouch' : 'pickHint')}</p></div>
   <button class="fbtn glass" data-a="filt" aria-expanded="${fOpen}">${fOpen ? I.x : I.filt}<span>${fOpen ? t('close') : on || t('filt')}</span></button>
   <div class="filter glass">${filters()}<span class="sep"></span><span class="count"><span class="num">${n}</span> ${t('villasN')}</span></div>
   <div class="tools glass"><button data-a="night" aria-label="${t(scene.night ? 'day' : 'night')}" title="${t(scene.night ? 'day' : 'night')}">${scene.night ? I.sun : I.moon}</button><button data-a="zin" aria-label="${t('zin')}">${I.plus}</button><button data-a="zout" aria-label="${t('zout')}">${I.minus}</button></div>`;
}
const row = v => `<div class="row"><a href="#/villa/${v.id}" data-open="${v.id}"><span class="n">${v.id}</span><span class="d">${t(v.t)}<small>${area(v.id)}</small>${stat(v.id)}</span></a>${tgl(v.id)}</div>`;
function renderList() {
  const e = $('#vl'); if (!e) return; const m = VILLAS.filter(match);
  e.innerHTML = `<div class="lhead"><h2>${t('allV')}</h2><div class="filter2">${filters().replaceAll('<span class="sep"></span>', '')}</div></div>
   ${m.length ? `<div class="list lite">${m.map(row).join('')}</div>` : `<p>${t('none')} <button class="btn g" data-a="reset">${t('reset')}</button></p>`}`;
}
const sizeCard = k => { const ids = VILLAS.filter(v => v.t === k).map(v => v.id), sum = f => f.rooms.reduce((a, r) => a + r.m, 0); return `<article class="rv"><img src="${im(FACADE[k])}" alt="${t(k)}" loading="lazy"><h3>${t(k)}</h3><p>${t('villasN2')} <span class="num">${ids.length}</span></p>
  <b class="big"><span class="num">${net(k).toFixed(1)}</span> <small>${t('m2')}</small></b><p>${t('netAll')}</p>
  <table>${[3, 2, 1, 0].map(i => `<tr><th scope="row">${L(FLOORS[k][i])}</th><td>${sq(sum(FLOORS[k][i]))}</td></tr>`).join('')}<tr class="sum"><th scope="row">${t('floorIn')}</th><td>${sq(net(k, false))}</td></tr><tr><th scope="row">${t('floorOut')}</th><td>${sq(net(k, true))}</td></tr></table>
  <button class="btn" data-show="${k}">${t('show_' + k)}</button></article>`; };
function renderMain() {
  $('#main').innerHTML = `<section class="s about"><h2 class="rv">${t('about')}</h2><p class="rv">${t('aboutT')}</p>
    <div class="stats rv">${[[48, 's_villas'], [2, 's_types'], [5, 's_beds'], [4, 's_levels']].map(([n, k]) => `<div><b>${n}</b>${t(k)}</div>`).join('')}</div></section>
   <section class="s" id="villas" style="padding-top:0"><div id="vl"></div></section>
   <section class="s sizes" id="sizes"><h2 class="rv">${t('sizes')}</h2><p class="rv">${t('sizesP')}</p><div class="two">${['One', 'Two'].map(sizeCard).join('')}</div><p class="note">${t('netNote')}</p></section>
   <section class="s feat" id="features"><h2 class="rv">${t('features')}</h2><div class="rail" tabindex="0">${FEATURES.map(f => `<article><div class="im"><img src="${im(f.img)}" alt="" loading="lazy"></div><h3>${L(f)[0]}</h3><p>${L(f)[1]}</p></article>`).join('')}</div></section>
   <section class="s loc" id="location"><figure class="rv"><img src="assets/img/map_v2.jpg" alt="${t('locate')}: ${t('addr')}" loading="lazy"></figure>
    <div class="rv"><h2>${t('locate')}</h2><p style="margin-top:14px">${t('locateT')}</p><div class="cats">${PLACES.map(c => `<div><h3>${L(c)}</h3>${c.items.length ? `<ul>${c.items.map(i => `<li>${i[lang === 'ar' ? 0 : 1]}</li>`).join('')}</ul>` : `<p>${t('soon')}</p>`}</div>`).join('')}</div></div></section>
   <section class="s end" id="contact"><div><h2>${t('contact')}</h2><p>${t('contactT')}</p><div class="acts"><a class="btn" href="${wa()}" target="_blank" rel="noopener">${t('wa')}</a><a class="btn g" href="tel:+${CONFIG.whatsapp}"><span class="num" dir="ltr">${CONFIG.phone}</span></a></div></div>
    <img src="assets/img/may_logo_108_gold.png" alt="${t('sub')}"><div class="ft"><span>${t('addr')}</span><span>${t('num')}</span><button data-a="staff">${t('staff')}</button></div></section>`;
  renderList(); reveal();
}
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
const reveal = () => $$('.rv:not(.in)').forEach(e => io.observe(e));
function renderBar() {
  $('#bar').innerHTML = (cmp.size && !current ? `<div><span>${t('cmp')} <span class="num">${cmp.size}/3</span></span><button class="btn" data-a="cmp">${t('cmp')}</button><button class="ib" data-a="cmpclear" aria-label="${t('close')}">${I.x}</button></div>` : '')
    + (store.isStaff() && !current ? `<div><span>${t('staffOn')}</span><button class="btn" data-a="staff">${t('manage')}</button><button class="ib" data-a="out">${t('out')}</button></div>` : '');
}

/* ---------- villa page ---------- */
const V = $('#villa');
const setB = (id, s, k, g) => `<button class="btn ${g ? 'g' : ''}" data-set="${s}" data-id="${id}" ${pendingIds.has(id) ? 'disabled' : ''}>${t(k)}</button>`;
const cta = id => {
  const s = ST(id);
  if (store.isStaff() && s) return s === 'available' ? setB(id, 'reserved', 'doRes') + setB(id, 'sold', 'doSold', 1) : s === 'reserved' ? setB(id, 'available', 'doFree') + setB(id, 'sold', 'doSold', 1) : setB(id, 'available', 'doAvail');
  if (s === 'available') return `<a class="btn" href="${wa(id, true)}" target="_blank" rel="noopener">${t('book')}</a><a class="btn g" href="tel:+${CONFIG.whatsapp}">${t('call')}</a>`;
  return `<a class="btn" href="${wa(id)}" target="_blank" rel="noopener">${t(s ? 'ask' : 'wa')}</a>`;
};
function facts(id) {
  const u = U(id);
  return `<div class="m"><span>${t(u.t)}</span>${stat(id)}</div><div class="pr">${area(id)}</div>`;
}
function renderVilla(id, dive) {
  const v = U(id), o = CONFIG.official[v.t], n1 = x => `<span class="num">${x.toFixed(1)}</span> ${t('m2')}`, clip = dive && CONFIG.diveVideo[v.t];
  V.className = 'villa' + (dive ? ' dive' : ''); V.hidden = false; V.scrollTop = 0; V.setAttribute('aria-label', `${t('villa')} ${id}`);
  V.innerHTML = `<div class="vh"><img src="${im(FACADE[v.t])}" alt="${t(v.t)}">${clip ? `<video src="${clip}" autoplay muted playsinline></video>` : ''}
    <div class="vtop"><button class="ib" data-a="back">${I.up}<span>${t('back')}</span></button><span id="vsw">${swap()}</span><span id="vtg" style="display:flex;gap:6px">${tgl(id, true)}</span></div>
    <div class="vt"><div><h1>${t('villa')} <span>${id}</span></h1><div id="vfacts">${facts(id)}</div></div><div class="acts" id="vcta">${cta(id)}</div></div></div>
   <section class="s facts"><dl>${[o.land && ['land', n1(o.land)], o.built && ['built', n1(o.built)], ['fTot', n1(net(v.t))], ['fIn', n1(net(v.t, false))], ['fOut', n1(net(v.t, true))], ['bedrooms', '<span class="num">5</span>'], v.t === 'Two' && ['fLift', t('yes')]].filter(Boolean).map(([k, x]) => `<div><dt>${t(k)}</dt><dd>${x}</dd></div>`).join('')}</dl></section>
   <section class="s plans" id="plans"><div class="ph"><h2>${t('plans')}</h2><button class="dt" data-a="dims" aria-pressed="${dimOn}">${I.dim}<span>${t(dimOn ? 'dimOff' : 'dimOn')}</span></button><small>${t('dimNote')}</small></div><div class="stack" role="tablist" aria-label="${t('plans')}">${[3, 2, 1, 0].map(i => `<button role="tab" data-floor="${i}"><b>${L(FLOORS[v.t][i])}</b><small><span class="num">${FLOORS[v.t][i].rooms.reduce((a, r) => a + r.m, 0).toFixed(0)}</span> ${t('m2')}</small></button>`).join('')}</div>
    <div class="view${dimOn ? ' dims' : ''}">${FLOORS[v.t].map((f, i) => `<div class="pl" data-i="${i}" style="--r:${f.ratio}"><img src="${f.img}" alt="${L(f)}">${dimLayer(v, i, f)}${f.rooms.map((r, k) => `<button class="pin" tabindex="-1" data-r="${k}" style="left:${r.x * 100}%;top:${r.y * 100}%" aria-label="${esc(L(r))}"></button>`).join('')}</div>`).join('')}</div>
    <div id="areas"></div></section>
   <section class="s pics"><div><h3>${t('gallery')}</h3><p class="note">${t('illus')}</p></div><div class="gal">${GALLERY[v.t].map((g, i) => `<button data-pic="${i}" aria-label="${t('pic')} ${i + 1}"><img src="${im(g)}" alt="" loading="lazy"></button>`).join('')}</div></section>
   <div class="vbar"><div><b style="font-weight:500">${t('villa')} <span class="num">${id}</span></b> <span class="hid" id="vprice">${area(id)}</span></div><div class="acts"><button class="btn g hid" data-a="print">${t('print')}</button><button class="btn g" data-a="pdf">${t('pdf')}</button><span id="vcta2" class="acts">${cta(id)}</span></div></div>`;
  const vid = $('#villa video'); if (vid) vid.onended = vid.onerror = () => vid.remove();
  V.classList.add('athero'); new IntersectionObserver(([e]) => V.classList.toggle('athero', e.isIntersecting), { root: V, rootMargin: '-45% 0px 0px 0px' }).observe($('#villa .vh'));
  setFloor(1);
}
let dimOn = false; // wall-to-wall sizes over the plans, off until asked for
function dimLayer(v, i, f) {
  const W = 1800 * f.ratio, k = 9, d = dims(v, i), p = d.map(o => `M${o.x1} ${o.y1}L${o.x2} ${o.y2}` + (o.h ? `M${o.x1} ${o.y1 - k}v${2 * k}M${o.x2} ${o.y1 - k}v${2 * k}` : `M${o.x1 - k} ${o.y1}h${2 * k}M${o.x1 - k} ${o.y2}h${2 * k}`)).join('');
  return `<div class="dm"><svg viewBox="0 0 ${W} 1800" preserveAspectRatio="none" aria-hidden="true"><path d="${p}"/><path d="${p}"/></svg>${d.map(o => `<span class="${o.h ? '' : 'u'}${o.s < 2.7 ? ' s' : ''}" style="left:${o.x / W * 100}%;top:${o.y / 18}%">${o.s}</span>`).join('')}</div>`;
}
function setFloor(i) {
  floor = i; const f = FLOORS[U(current).t][i], s = o => f.rooms.filter(r => r.out === o).reduce((a, r) => a + r.m, 0);
  $$('#villa .pl').forEach(p => { const d = +p.dataset.i - i; p.className = 'pl' + (d > 0 ? ' up' : d < 0 ? ' dn' : ''); p.inert = !!d; });
  $('#villa .stack').style.setProperty('--i', 3 - i);
  $$('#villa [data-floor]').forEach(b => b.setAttribute('aria-selected', +b.dataset.floor === i));
  $('#areas').innerHTML = `<table class="areas"><caption>${L(f)}</caption><thead><tr><th></th><th>${t('space')}</th><th>${t('area')} (${t('m2')})</th></tr></thead><tbody>${f.rooms.map((r, k) => `<tr data-r="${k}"><td class="num">${k + 1}</td><td>${L(r)}</td><td class="num">${r.m.toFixed(1)}</td></tr>`).join('')}</tbody>
   <tfoot><tr><td colspan="2">${t('floorIn')}</td><td class="num">${s(false).toFixed(1)}</td></tr>${s(true) ? `<tr><td colspan="2">${t('floorOut')}</td><td class="num">${s(true).toFixed(1)}</td></tr>` : ''}</tfoot></table><p>${t('netNote')}</p>`;
}
const room = r => $$(`#villa [data-r]`).forEach(e => e.classList.toggle('on', e.dataset.r === r && (e.tagName === 'TR' || +e.parentElement.dataset.i === floor)));
V.addEventListener('pointerover', e => room(e.target.closest('[data-r]')?.dataset.r));
V.addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (r) room(r.dataset.r); });
let sw = null; V.addEventListener('touchstart', e => { sw = e.target.closest('.view') ? e.touches[0].clientX : null; }, { passive: true });
V.addEventListener('touchend', e => { if (sw === null) return; const d = e.changedTouches[0].clientX - sw; if (Math.abs(d) > 60) setFloor(Math.min(3, Math.max(0, floor + (d > 0 ? 1 : -1)))); });

let camBack = null;
async function go(id) { // dive from the air, then route
  if (busy) return; busy = true; const u = U(id); new Image().src = im(FACADE[u.t]);
  if (scrollY > 40) scrollTo({ top: 0, behavior: 'instant' });
  light(null); camBack = { ...scene.cam }; stage.classList.add('diving'); scene.start();
  const fly = scene.fly({ x: u.c[0], y: u.c[1] + 45, z: 6 }, 720, { peak: .2, ease: e => e ** 2.2 });
  await Promise.race([fly, new Promise(r => setTimeout(r, 470))]);
  current = id; history.pushState(null, '', `#/villa/${id}`); document.body.classList.add('locked'); renderVilla(id, true); renderBar();
  await fly; scene.stop(); busy = false; V.focus({ preventScroll: true });
}
async function leave() {
  const id = current; current = null; V.classList.add('out'); document.body.classList.remove('locked'); renderBar(); renderList();
  if (scrollY < innerHeight) { scene.start(); scene.fly(camBack || home(), 750).then(() => { stage.classList.remove('diving'); }); } else { Object.assign(scene.cam, camBack || {}); stage.classList.remove('diving'); }
  setTimeout(() => { if (!current) { V.hidden = true; V.innerHTML = ''; } }, 320);
  document.querySelector(`#vl [data-open="${id}"]`)?.focus({ preventScroll: true });
}
function route() {
  const id = +(location.hash.match(/^#\/villa\/(\d+)$/)?.[1] || 0);
  if (U(id)) { if (id !== current) { current = id; camBack ??= { ...scene.cam }; Object.assign(scene.cam, { x: U(id).c[0], y: U(id).c[1], z: 9 }); document.body.classList.add('locked'); renderVilla(id, false); renderBar(); scene.stop(); } }
  else if (current) leave();
}
addEventListener('popstate', route); addEventListener('hashchange', route);

/* ---------- dialogs ---------- */
const D = $('#dlg');
function dialog(title, body, wide) { D.className = wide ? 'wide lite' : 'lite'; D.innerHTML = `<div class="dh"><h2 tabindex="-1" autofocus>${title}</h2><button class="ib" data-a="x" aria-label="${t('close')}">${I.x}</button></div><div class="db">${body}</div>`; if (!D.open) D.showModal(); D.scrollTop = 0; }
D.addEventListener('click', e => { if (e.target === D) D.close(); });
let picAt = 0;
function picDlg(i) { // full-size picture, opened from the small strip
  const g = GALLERY[U(current).t]; picAt = (i + g.length) % g.length;
  D.className = 'lb'; D.innerHTML = `<img src="${im(g[picAt])}" alt="${t('pic')} ${picAt + 1}"><button class="ib x" data-a="x" aria-label="${t('close')}">${I.x}</button><div><button class="ib" data-pic="${picAt - 1}">${t('prev')}</button><span class="num" dir="ltr">${picAt + 1} / ${g.length}</span><button class="ib" data-pic="${picAt + 1}" autofocus>${t('next')}</button></div>`;
  if (!D.open) D.showModal();
}
D.addEventListener('keydown', e => { if (D.className !== 'lb' || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); picDlg(picAt + ((e.key === 'ArrowLeft') === (lang === 'ar') ? 1 : -1)); });
function favDlg() { dialog(t('fav'), fav.size ? `${[...fav].sort((a, b) => a - b).map(i => row(U(i))).join('')}${fav.size > 1 ? `<p style="margin-top:18px"><button class="btn" data-a="cmpfav">${t('cmpFav')}</button></p>` : ''}` : `<p>${t('favEmpty')}</p>`); }
function cmpDlg() {
  const ids = [...cmp]; if (ids.length < 1) return dialog(t('cmp'), `<p>${t('cmpEmpty')}</p>`);
  const col = f => ids.map(i => `<td>${f(U(i), i)}</td>`).join(''), num = f => { const x = ids.map(i => f(U(i))), b = Math.max(...x); return x.map(n => `<td class="num ${ids.length > 1 && n === b && Math.min(...x) !== b ? 'best' : ''}">${n.toFixed(1)}</td>`).join(''); };
  const fl = (k, u) => FLOORS[u.t][k].rooms.reduce((a, r) => a + r.m, 0);
  dialog(t('cmp'), `<div class="cmp"><table><thead><tr><th></th>${ids.map(i => `<th><img src="${im(FACADE[U(i).t])}" alt=""><b>${t('villa')} <span class="num">${i}</span></b></th>`).join('')}</tr></thead><tbody>
   <tr><td>${t('type')}</td>${col(u => t(u.t))}</tr><tr><td>${t('status')}</td>${col((u, i) => stat(i))}</tr>
   <tr><td>${t('netAll')} (${t('m2')})</td>${num(u => net(u.t))}</tr>${[0, 1, 2, 3].map(k => `<tr><td>${L(FLOORS.One[k])}</td>${num(u => fl(k, u))}</tr>`).join('')}<tr><td>${t('floorIn')}</td>${num(u => net(u.t, false))}</tr><tr><td>${t('floorOut')}</td>${num(u => net(u.t, true))}</tr>
   <tr><td>${t('elev')}</td>${col(u => t(u.t === 'Two' ? 'yes' : 'dash'))}</tr>
   <tr><td></td>${ids.map(i => `<td><button class="btn" data-open="${i}">${t('open')}</button> <button class="tg" data-cmp="${i}" aria-label="${t('rmCmp')}">${I.x}</button></td>`).join('')}</tr></tbody></table></div>`, true);
}
function loginDlg() {
  dialog(t('staff'), `<form><label class="fld">${t('pass')}<input type="password" name="p" autocomplete="current-password" required></label><p class="er" role="alert"></p><button class="btn" style="width:100%">${t('enter')}</button></form>`);
  D.querySelector('form').onsubmit = e => { e.preventDefault(); tryLogin(e.target, D.querySelector('.er')).then(ok => { if (!ok) return; if (!store.canWrite) return keyDlg(); D.close(); toast(t('hiStaff')); }); };
}
async function tryLogin(form, er) {
  const b = form.querySelector('.btn'); b.disabled = true; er.textContent = '';
  let ok = false; try { ok = await store.login(form.p.value); } catch {}
  b.disabled = false; if (!ok) { er.textContent = t('bad'); form.p.select(); }
  return ok;
}
let pend = null; // the change waiting for an edit key
function keyDlg(next = null) {
  pend = next;
  dialog(t('keyT'), `<p>${t('keyP')}</p><form><label class="fld">${t('keyL')}<input type="password" name="k" autocomplete="off" dir="ltr" required></label><p class="er" role="alert"></p><button class="btn" style="width:100%">${t('keyS')}</button></form>`);
  D.querySelector('form').onsubmit = async e => {
    e.preventDefault(); const f = e.target, b = f.querySelector('.btn'), er = D.querySelector('.er'); b.disabled = true; er.textContent = '';
    let ok = false, off = false; try { ok = await store.setKey(f.k.value.trim()); } catch { off = true; }
    if (!f.isConnected) return; b.disabled = false;
    if (!ok) { er.textContent = t(off ? 'err' : 'keyBad'); return; }
    D.close(); toast(t('keyOk')); if (pend) { const [id, s] = pend; pend = null; mark(id, s); }
  };
}
const pendingIds = new Set();
async function mark(id, s) {
  if (!store.isStaff()) return; if (!store.canWrite) return keyDlg([id, s]);
  if (pendingIds.has(id)) return; pendingIds.add(id); lock(id, true);
  try { await store.setStatus(id, s); toast(`${t('villa')} ${id}: ${t(s)}`); }
  catch (x) { if (x.message === 'key') keyDlg([id, s]); else toast(t(x.message === 'changed' ? 'changed' : 'err')); }
  finally { pendingIds.delete(id); lock(id, false); syncAdmin(); }
}
const lock = (id, on) => $$(`[data-set][data-id="${id}"], tr[data-id="${id}"] select`).forEach(b => { b.disabled = on; });
function adminDlg() {
  const n = s => VILLAS.filter(v => ST(v.id) === s).length;
  dialog(t('manage'), `${store.canWrite ? '' : `<p class="warn">${t('keyNeed')} <button class="btn" data-a="key">${t('keyL')}</button></p>`}<p id="tally">${store.STATES.map(s => `${t(s)} <b class="num">${n(s)}</b>`).join('، ')}</p>
   <div class="adm"><table><thead><tr><th>${t('villa')}</th><th>${t('type')}</th><th>${t('netAll')} (${t('m2')})</th><th>${t('status')}</th></tr></thead><tbody>${VILLAS.map(v => `<tr data-id="${v.id}"><td class="num">${v.id}</td><td>${t(v.t)}</td><td class="num">${net(v.t).toFixed(1)}</td><td><select aria-label="${t('status')} ${v.id}" ${store.ready ? '' : 'disabled'}>${store.STATES.map(s => `<option value="${s}" ${ST(v.id) === s ? 'selected' : ''}>${t(s)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>
   ${store.canWrite ? `<p class="note"><button class="lnk" data-a="nokey">${t('keyRm')}</button></p>` : ''}`, true);
}
function syncAdmin() {
  if (!D.open || !D.querySelector('.adm')) return;
  D.querySelectorAll('tr[data-id] select').forEach(e => { const id = +e.closest('tr').dataset.id; if (!pendingIds.has(id) && store.ready) { e.value = ST(id); e.disabled = false; } });
  $('#tally').innerHTML = store.STATES.map(s => `${t(s)} <b class="num">${VILLAS.filter(v => ST(v.id) === s).length}</b>`).join('، ');
}
D.addEventListener('change', e => { const tr = e.target.closest('tr[data-id]'); if (tr) mark(+tr.dataset.id, e.target.value); });

/* ---------- plan file ---------- */
async function plan(mode) {
  toast(t('preparing')); const v = U(current);
  try {
    const { sheets, pdf } = await import('./sheet.js?v=20261225a'), cs = await sheets(v, dimOn);
    if (mode === 'pdf') { const a = document.createElement('a'); a.href = URL.createObjectURL(await pdf(cs)); a.download = `AlMuather-Villa-${v.id}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
    else { const P = $('#print'); P.innerHTML = cs.map(c => `<img src="${c.toDataURL('image/jpeg', .9)}">`).join(''); await Promise.all([...P.children].map(i => i.decode())); document.body.classList.add('printing'); addEventListener('afterprint', () => { document.body.classList.remove('printing'); P.innerHTML = ''; }, { once: true }); print(); }
  } catch (e) { console.error(e); toast(t('err')); }
}

/* ---------- actions ---------- */
const refreshToggles = () => { renderUI(); renderList(); renderBar(); if (current) $('#vtg').innerHTML = tgl(current, true); };
function relang() { setLang(lang === 'ar' ? 'en' : 'ar'); if (!G.hidden) gate(); renderUI(); renderMain(); renderBar(); light(null); paint(); if (current) renderVilla(current); }
const A = {
  lang: relang, favs: favDlg, cmp: cmpDlg, unlight: () => light(null), x: () => D.close(), pdf: () => plan('pdf'), print: () => plan('print'),
  back: () => { if (busy) return; history.pushState(null, '', location.pathname + location.search); leave(); },
  dims: () => { dimOn = !dimOn; $('#villa .view').classList.toggle('dims', dimOn); const b = $('#villa .dt'); b.setAttribute('aria-pressed', dimOn); b.lastElementChild.textContent = t(dimOn ? 'dimOff' : 'dimOn'); },
  filt: () => { fOpen = !fOpen; renderUI(); },
  night: () => { scene.setNight(!scene.night); renderUI(); }, zin: () => zoom(1.4), zout: () => zoom(1 / 1.4),
  reset: () => { F.type = F.status = 'all'; sync(); }, cmpclear: () => { cmp.clear(); keep('muather-cmp', cmp); refreshToggles(); },
  cmpfav: () => { cmp.clear(); [...fav].slice(0, 3).forEach(i => cmp.add(i)); keep('muather-cmp', cmp); refreshToggles(); cmpDlg(); },
  swap: () => { if (!store.isStaff()) return loginDlg(); store.setRole('client'); toast(t('asClientOn')); },
  staff: () => store.isStaff() ? adminDlg() : loginDlg(), key: () => keyDlg(), nokey: () => { store.forgetKey(); D.close(); toast(t('keyGone')); },
  out: () => { store.setRole(null); if (D.open) D.close(); scrollTo({ top: 0, behavior: 'instant' }); gate(); }, client: () => { store.setRole('client'); if (!current) scrollTo({ top: 0, behavior: 'instant' }); ungate(); }, gstaff: () => { G.classList.add('pw'); G.querySelector('form').hidden = false; G.querySelector('[name=p]').focus(); },
};
document.addEventListener('click', async e => {
  const b = e.target.closest('button,a[data-open]'); if (!b) return; const d = b.dataset;
  if (d.a) return A[d.a]();
  if (d.open) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); if (D.open) D.close(); if (current) { location.hash = `#/villa/${d.open}`; return; } return go(+d.open); }
  if (d.f) { F[d.f] = d.v; light(null); return sync(); }
  if (d.fav) { const i = +d.fav; fav.has(i) ? fav.delete(i) : fav.add(i); keep('muather-fav', fav); refreshToggles(); if (D.open) favDlg(); return; }
  if (d.cmp) { const i = +d.cmp, inC = !!b.closest('.cmp'); if (cmp.has(i)) cmp.delete(i); else if (cmp.size >= 3) return toast(t('cmpMax')); else cmp.add(i); keep('muather-cmp', cmp); refreshToggles(); if (D.open) inC ? cmpDlg() : favDlg(); return; }
  if (d.pic) return picDlg(+d.pic);
  if (d.floor) return setFloor(+d.floor);
  if (d.set) return mark(+d.id, d.set);
  if (d.show) { F.type = d.show; F.status = 'all'; sync(); return $('#villas').scrollIntoView(); }
  if (d.tab) { admTab = d.tab; return adminDlg(); }
  if (d.dec) { b.disabled = true; try { await store.decide(+d.b, d.dec); toast(t('saved')); } catch { toast(t('err')); } adminDlg(); }
});
setTimeout(() => $('#ui').classList.remove('first'), 2500);
function sync() { renderUI(); renderList(); paint(); }
store.onChange(() => {
  sync(); renderBar();
  if (current && $('#vfacts')) { $('#vfacts').innerHTML = facts(current); $('#vcta').innerHTML = $('#vcta2').innerHTML = cta(current); $('#vsw').innerHTML = swap(); }
  syncAdmin();
  if (hot) { const h = hot; hot = null; light(h); }
});

/* ---------- entry: client or staff ---------- */
const G = $('#gate'), under = [$('#app'), V, $('#bar')];
let setT;
function gate() {
  clearTimeout(setT); G.classList.toggle('set', !!G.dataset.on && !G.hidden); G.dataset.on = 1; setT = setTimeout(() => G.classList.add('set'), 3700); // a language change must not replay the opening
  entered = false; scene.stop();
  document.body.classList.add('gated'); under.forEach(e => { e.inert = true; }); G.hidden = false; G.classList.remove('out', 'solo', 'pw');
  G.querySelector('.act').innerHTML = `<button class="ib lg" data-a="lang">${t('lang')}</button><h1>${t('brand')}</h1><p>${t('gateP')}</p>
   <button class="btn" data-a="client">${t('asClient')}</button><button class="lnk" data-a="gstaff">${t('staff')}</button>
   <form hidden><label class="fld">${t('pass')}<input type="password" name="p" autocomplete="current-password" required></label><button class="btn">${t('enter')}</button><p class="er" role="alert"></p></form>`;
  G.querySelector('form').onsubmit = e => { e.preventDefault(); tryLogin(e.target, G.querySelector('.er')).then(ok => { if (!ok) return; ungate(); toast(t(store.canWrite ? 'hiStaff' : 'keyNeed')); }); };
}
// the aerial only starts running here: nothing heavy plays behind the entry screen
async function ungate() {
  if (entered) return; entered = true;
  await Promise.race([loaded, new Promise(r => setTimeout(r, 2500))]);
  under.forEach(e => { e.inert = false; }); document.body.classList.remove('gated');
  const top = !current && !busy; if (top) { Object.assign(scene.cam, home()); document.body.classList.add('arriving'); scene.cam.z = 1.5; scene.start(true); }
  await new Promise(r => { setTimeout(r, 250); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))); }); // first frames are drawn before the fade
  G.classList.add('out', 'set'); setTimeout(() => { if (entered) G.hidden = true; }, 1150);
  if (top && !current && !busy) await scene.fly(home(), 2600, { ease: e => 1 - (1 - e) ** 4 });
  document.body.classList.remove('arriving');
  if (top) scene.play(); // the traffic clip joins once the move has finished
}
const loaded = scene.load().catch(e => console.warn(e)).then(() => scene.size());
setLang(lang); if (!store.role) { gate(); } renderUI(); renderMain(); paint(); scene.size(); route();
if (store.role) setTimeout(ungate, 2300);
store.init().catch(e => { console.error(e); toast(t('loadErr')); });
