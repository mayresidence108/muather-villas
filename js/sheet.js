// A4 plan sheets on canvas, then a small hand-built PDF or the print dialog.
import { CONFIG } from './config.js?v=20261225a';
import { FLOORS } from './data.js?v=20261225a';
import { dims } from './dims.js?v=20261225a';
import { t, L, lang } from './i18n.js?v=20261225a';
const PW = 1488, PH = 2105; // A4 at 180 dpi
const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

async function page(v, i, dim) {
  const f = FLOORS[v.t][i], ar = lang === 'ar', c = document.createElement('canvas'); c.width = PW; c.height = PH;
  const x = c.getContext('2d'), [plan, logo] = await Promise.all([load(f.img), load('assets/img/may_logo_108_gold.png')]);
  const font = (px, w = 400) => x.font = ar ? `${w} ${px}px "ITF Waha"` : `${w} ${px * 1.12}px "Cormorant Garamond"`;
  const M = 90, start = ar ? PW - M : M, end = ar ? M : PW - M, A = ar ? 'right' : 'left', Z = ar ? 'left' : 'right';
  const txt = (s, px, X, Y, col, al, w) => { font(px, w); x.fillStyle = col; x.textAlign = al; x.fillText(s, X, Y); };
  x.direction = ar ? 'rtl' : 'ltr';
  x.fillStyle = '#f6f2e7'; x.fillRect(0, 0, PW, PH);
  x.fillStyle = '#3f1521'; x.fillRect(0, 0, PW, 250);
  const lh = 170, lw = lh * logo.width / logo.height; x.drawImage(logo, ar ? M - 10 : PW - M - lw + 10, 40, lw, lh);
  txt(`${t('villa')} ${v.id}`, 62, start, 120, '#fff', A, 500);
  txt(`${t(v.t)}، ${L(f)}`.replace('،', ar ? '،' : ','), 32, start, 178, '#dcbd78', A);
  // plan and table side by side
  const top = 320, ph = 1440, s = Math.min(760 / plan.width, ph / plan.height), w = plan.width * s, h = plan.height * s;
  const px = ar ? M : PW - M - w; x.drawImage(plan, px, top, w, h);
  if (dim) {
    const k = h / 1800, d = dims(v, i); x.save(); x.direction = 'ltr'; x.translate(px, top); x.textBaseline = 'middle';
    for (const [col, lw] of [['#f6f2e7cc', 5], ['#741833', 2]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); for (const o of d) { x.moveTo(o.x1 * k, o.y1 * k); x.lineTo(o.x2 * k, o.y2 * k); for (const [a, b] of [[o.x1, o.y1], [o.x2, o.y2]]) { x.moveTo((a - (o.h ? 0 : 9)) * k, (b - (o.h ? 9 : 0)) * k); x.lineTo((a + (o.h ? 0 : 9)) * k, (b + (o.h ? 9 : 0)) * k); } } x.stroke(); }
    for (const o of d) { x.save(); x.translate(o.x * k, o.y * k); if (!o.h) x.rotate(-Math.PI / 2); x.fillStyle = '#f6f2e7'; x.fillRect(-20, -10, 40, 20); txt(o.s, 18, 0, 1, '#741833', 'center', 500); x.restore(); }
    x.restore();
  }
  const tx = start, tz = ar ? px + w + 60 : px - 60; let y = top + 30;
  txt(t('space'), 26, tx, y, '#977424', A, 500); txt(`${t('area')} (${t('m2')})`, 26, tz, y, '#977424', Z, 500); y += 24;
  const line = (col = '#ddd2ba') => { x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.moveTo(tx, y); x.lineTo(tz, y); x.stroke(); }; line('#977424');
  f.rooms.forEach((r, k) => { y += 52; txt(`${k + 1}`, 24, tx, y, '#977424', A); txt(L(r), 26, tx + (ar ? -52 : 52), y, '#34131d', A); txt(r.m.toFixed(1), 26, tz, y, '#34131d', Z); y += 18; line(); });
  const sum = o => f.rooms.filter(r => r.out === o).reduce((a, r) => a + r.m, 0);
  for (const [k, o] of [['floorIn', false], ['floorOut', true]]) if (sum(o)) { y += 56; txt(t(k), 26, tx, y, '#34131d', A, 500); txt(sum(o).toFixed(1), 28, tz, y, '#34131d', Z, 500); }
  y += 90; txt(t('netAll'), 26, tx, y, '#977424', A, 500); y += 52; txt(`${FLOORS[v.t].flatMap(f => f.rooms).reduce((a, r) => a + r.m, 0).toFixed(1)} ${t('m2')}`, 38, tx, y, '#3f1521', A, 500);
  x.strokeStyle = '#977424'; x.beginPath(); x.moveTo(M, PH - 190); x.lineTo(PW - M, PH - 190); x.stroke();
  txt(t('addr'), 26, start, PH - 135, '#34131d', A); x.direction = 'ltr'; txt(CONFIG.phone, 28, end, PH - 135, '#34131d', Z, 500); x.direction = ar ? 'rtl' : 'ltr';
  txt(`${t('netNote')} ${t('illus')}`, 22, start, PH - 88, '#6f555c', A);
  x.direction = 'ltr'; txt(`${i + 1} / 4`, 22, end, PH - 88, '#6f555c', Z);
  return c;
}
export async function sheets(v, dim) {
  await Promise.all(['400 20px "ITF Waha"', '500 20px "ITF Waha"', '400 20px "Cormorant Garamond"', '500 20px "Cormorant Garamond"'].map(f => document.fonts.load(f, 'فيلا Villa')));
  const out = []; for (let i = 0; i < 4; i++) out.push(await page(v, i, dim)); return out;
}
export async function pdf(cs) {
  const enc = new TextEncoder(), parts = [], off = []; let n = 0;
  const put = b => { if (typeof b === 'string') b = enc.encode(b); parts.push(b); n += b.length; };
  const obj = (id, f) => { off[id] = n; put(`${id} 0 obj\n`); f(); put('\nendobj\n'); };
  put('%PDF-1.4\n');
  obj(1, () => put('<</Type/Catalog/Pages 2 0 R>>'));
  obj(2, () => put(`<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}]>>`));
  for (let i = 0; i < cs.length; i++) {
    const p = 3 + i * 3, j = new Uint8Array(await (await new Promise(r => cs[i].toBlob(r, 'image/jpeg', .9))).arrayBuffer()), d = 'q 595.28 0 0 841.89 0 0 cm /I Do Q';
    obj(p, () => put(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${p + 2} 0 R>>>>/Contents ${p + 1} 0 R>>`));
    obj(p + 1, () => put(`<</Length ${d.length}>>stream\n${d}\nendstream`));
    obj(p + 2, () => { put(`<</Type/XObject/Subtype/Image/Width ${cs[i].width}/Height ${cs[i].height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>stream\n`); put(j); put('\nendstream'); });
  }
  const x = n, N = off.length;
  put(`xref\n0 ${N}\n0000000000 65535 f \n${off.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
