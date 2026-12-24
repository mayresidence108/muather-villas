// The living aerial: WebGL2 camera, tree sway, light, traffic, dusk-to-night, dive.
import { CONFIG } from './config.js?v=20261224f';
import { VILLAS } from './data.js?v=20261224f';
export const W = 2576, H = 1449;
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

const VS = `#version 300 es
in vec2 a; out vec2 q; void main(){ q=a; gl_Position=vec4(a,0.,1.); }`;

const COMMON = `
uniform float uNight,uTime;
vec3 night(vec3 c,float glow){
  float l=dot(c,vec3(.3,.59,.11));
  vec3 n=mix(vec3(l),c,.62); n=pow(n,vec3(1.22))*vec3(.33,.40,.60);
  return n+c*glow*vec3(1.7,1.2,.62);
}`;

const BG = `#version 300 es
precision highp float; in vec2 q; out vec4 o;
uniform sampler2D uImg,uMask,uVid,uKeep; uniform vec2 uRes,uCam,uFocus; uniform float uScale,uBlur,uHasVid;
${COMMON}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec3 look(vec2 p){
  vec2 uv=clamp(p/vec2(${W}.,${H}.),.0005,.9995);
  float sway=texture(uMask,uv).b;
  uv+=sway*vec2(sin(uTime*1.25+p.x*.021+p.y*.013)+.5*sin(uTime*2.3+p.x*.05),.45*cos(uTime*1.05+p.x*.017))*vec2(1.5/${W}.,1.3/${H}.);
  vec3 c=texture(uImg,uv).rgb;
  if(uHasVid>0.) c=mix(c,texture(uVid,uv).rgb,(1.-texture(uKeep,uv).r)*uHasVid);
  return c;
}
void main(){
  vec2 s=vec2(q.x,-q.y)*.5*uRes; vec2 p=uCam+s/uScale;
  vec3 c;
  if(uBlur>.001){ c=vec3(0.); float j=h(gl_FragCoord.xy);
    for(int i=0;i<14;i++){ float k=(float(i)+j)/14.; c+=look(mix(p,uFocus,k*uBlur)); } c/=14.;
  } else c=look(p);
  vec2 uv=p/vec2(${W}.,${H}.);
  float g=texture(uMask,uv).g;
  float bloom=textureLod(uMask,uv,2.5).g*.5+textureLod(uMask,uv,4.2).g*1.1+textureLod(uMask,uv,5.6).g*1.3;
  float flick=.94+.06*sin(uTime*2.+floor(p.x/60.)*7.);
  // golden hour: slow cloud shade and drifting sun haze from the top left
  float cl=fb(p*.0013+vec2(uTime*.018,uTime*.007));
  vec3 day=c*(.93+.16*cl);
  float ray=exp(-length(uv*vec2(1.5,1.7))*1.25), hz=fb(p*.0022-vec2(uTime*.03,0.));
  day+=vec3(1.,.62,.28)*ray*(.10+.22*hz)*(.9+.1*sin(uTime*.35));
  day+=c*g*.10*flick;
  vec3 nt=night(c,(g*1.5+bloom*.75)*flick)+vec3(1.,.55,.2)*bloom*.05;
  c=mix(day,nt,uNight);
  vec2 v=q*.5; c*=1.-dot(v,v)*.5;
  o=vec4(c+(h(gl_FragCoord.xy+uTime)-.5)*.012,1.);
}`;

const CVS = `#version 300 es
in vec2 a; out vec2 t; out vec2 w; uniform vec2 uRes,uCam,uPos,uSize; uniform float uScale;
void main(){ t=a*1.5+.5; w=uPos+a*1.5*uSize; vec2 c=(w-uCam)*uScale/(uRes*.5); gl_Position=vec4(c.x,-c.y,0.,1.); }`;
const CFS = `#version 300 es
precision highp float; in vec2 t,w; out vec4 o;
uniform sampler2D uImg,uMask; uniform vec2 uSize,uL1,uL2,uDir; uniform vec3 uTint; uniform float uFade,uHead;
${COMMON}
void main(){
  float occ=smoothstep(.12,.5,texture(uMask,w/vec2(${W}.,${H}.)).r);
  vec4 s=vec4(0.); if(all(greaterThan(t,vec2(0.)))&&all(lessThan(t,vec2(1.)))) s=texture(uImg,t);
  vec2 ed=smoothstep(vec2(0.),vec2(.035),t)*smoothstep(vec2(0.),vec2(.035),1.-t); s*=ed.x*ed.y;
  vec2 d=(t-vec2(.5,.80))*vec2(1.,2.1); float sh=smoothstep(.42,.05,length(d))*.42*(1.-s.a);
  vec3 c=mix(s.rgb,night(s.rgb/max(s.a,.01),.0)*s.a,uNight);
  vec2 p1=(t-uL1)*uSize,p2=(t-uL2)*uSize;
  float g=exp(-dot(p1,p1)/30.)+exp(-dot(p2,p2)/30.);
  g+=.35*(exp(-dot(p1,p1)/240.)+exp(-dot(p2,p2)/240.));
  vec2 bc=((uL1+uL2)*.5-t)*uSize+uDir*30.; float beam=uHead*exp(-(dot(bc,bc)-pow(dot(bc,uDir),2.)*.75)/240.);
  c+=uTint*(g*mix(.28,1.,uNight)+beam*mix(.0,.45,uNight));
  float k=uFade*(1.-occ); o=vec4(c*k,(s.a+sh)*k);
}`;

const A = { f: 'carA', s: [100, 75.5], l: [[.63, .68], [.87, .62]], head: 0 };
const B = { f: 'carB', s: [98, 80.4], l: [[.60, .70], [.85, .63]], head: 1 };
const C = { f: 'carC', s: [106, 67.7], l: [[.27, .58], [.12, .53]], head: 0 };
const D = { f: 'carD', s: [101, 61.8], l: [[.27, .63], [.11, .52]], head: 1 };
// [car, from, to, scale, speed px/s, start offset s, pause s]
const LANES = [
  // left street: only the lane beside the villas is visible from the air
  [A, [960, 1412], [-90, 782], 1, 88, 0, 6],
  [A, [960, 1412], [-90, 782], 1, 88, 11, 6],
  // front street
  [C, [960, 1378], [2690, 1001], 1, 92, 2, 7],
  [C, [960, 1378], [2690, 1001], 1, 92, 15, 7],
  // right street
  [A, [2690, 884], [1130, -21], .9, 96, 6, 6],
  [B, [1130, 37], [2690, 942], .9, 90, 1, 8],
  [A, [2690, 884], [1130, -21], .9, 96, 16, 6],
];

// white where the still is kept over the clip: the villa silhouettes, pulled in a little
// so a car in the clip always passes behind the building itself
function keepMask() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  const path = v => { x.beginPath(); v.p.forEach(([a, b]) => x.lineTo(a, b)); x.closePath(); };
  x.fillStyle = '#fff'; VILLAS.forEach(v => { path(v); x.fill(); });
  x.strokeStyle = '#000'; x.lineWidth = 7; x.lineJoin = 'round'; VILLAS.forEach(v => { path(v); x.stroke(); });
  return c;
}

export function createScene(canvas, still, onView) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  const cam = { x: 1262, y: 800, z: 1 };
  let vw = 1, vh = 1, base = 1, blur = 0, nightV = 0, nightT = 0, focus = [W / 2, H / 2];
  let running = false, raf = 0, last = 0, t = 0, anim = null, mx = 0, my = 0, sx = 0, sy = 0, vidOn = 0, fresh = false, vidReady = false, vid = null, vidTex = null, hold = false, clipAt = -1, movedAt = -1e9;
  let bg, car, tex = {}, ok = false;

  const scaleOf = () => base * cam.z;
  function clamp() {
    const s = scaleOf(), hw = vw / 2 / s, hh = vh / 2 / s;
    cam.x = Math.min(W - hw, Math.max(hw, cam.x));
    cam.y = Math.min(H - hh, Math.max(hh, cam.y));
  }
  // what is on screen now, idle drift included
  function view() {
    const s = scaleOf(), hw = vw / 2 / s, hh = vh / 2 / s;
    const f = RM ? 0 : 1 / cam.z;
    let x = cam.x + (Math.sin(t * .13) * 9 + sx * 16) * f, y = cam.y + (Math.cos(t * .11) * 5 + sy * 9) * f;
    x = Math.min(W - hw, Math.max(hw, x)); y = Math.min(H - hh, Math.max(hh, y));
    return { x, y, s };
  }
  function size() {
    const r = canvas.parentElement.getBoundingClientRect();
    vw = Math.max(1, r.width); vh = Math.max(1, r.height);
    const dpr = Math.min(devicePixelRatio || 1, vw < 800 ? 2 : 1.75);
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    base = Math.max(vw / W, vh / H) * 1.006;
    clamp(); if (!running) draw(0);
  }

  function prog(v, f) {
    const p = gl.createProgram();
    for (const [k, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  }
  function texture(src, mip) {
    const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (src) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D); }
    return x;
  }
  const img = n => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = `assets/img/${n}`; });

  async function load() {
    const [a, m, ...cs] = await Promise.all([img('aerial.jpg'), img('mask.jpg'), ...['carA', 'carB', 'carC', 'carD'].map(c => img(c + '.png'))]);
    still.src = a.src;
    if (!gl) return;
    try {
      bg = prog(VS, BG); car = prog(CVS, CFS);
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      tex.a = texture(a, true); tex.m = texture(m, true);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      cs.forEach((c, i) => tex['car' + 'ABCD'[i]] = texture(c, true));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      tex.keep = texture(keepMask());
      vidTex = texture(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      ok = true; canvas.hidden = false; still.hidden = true;
    } catch (e) { console.warn('scene: still image fallback', e); }
    const V = CONFIG.aerialVideo, src = innerWidth < 800 ? V.small : (canvas.width >= 2000 && V.large) || V.medium;
    if (ok && src && !RM) {
      vid = Object.assign(document.createElement('video'), { src, muted: true, loop: true, playsInline: true });
      vid.setAttribute('muted', ''); vid.setAttribute('playsinline', ''); vid.preload = 'auto'; vid.tabIndex = -1; vid.setAttribute('aria-hidden', 'true');
      vid.style.cssText = 'position:absolute;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none'; canvas.parentElement.prepend(vid); // phones only run a clip that is on the page
      // upload a frame only when the clip has a new one
      if (vid.requestVideoFrameCallback) { const on = () => { fresh = true; vid.requestVideoFrameCallback(on); }; vid.requestVideoFrameCallback(on); }
      if (running && !hold) vid.play().catch(() => {});
    }
  }

  function draw(now) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
    sx += (mx - sx) * .04; sy += (my - sy) * .04;
    nightV += (nightT - nightV) * Math.min(1, dt * 1.6);
    if (anim) anim(now);
    const v = view(); onView(v, vw, vh);
    if (!ok) { still.style.filter = nightT ? 'brightness(.45) saturate(.8) hue-rotate(-8deg)' : ''; return; }
    if (vid && vid.readyState >= 2 && (fresh || !vid.requestVideoFrameCallback)) {
      fresh = false; gl.bindTexture(gl.TEXTURE_2D, vidTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
      vidReady = true;
    }
    // a phone saving power can freeze the clip on its first frame: then the drawn cars drive instead
    if (vid && vid.currentTime !== clipAt) { if (clipAt >= 0 && !vid.paused) movedAt = now; clipAt = vid.currentTime; }
    vidOn = Math.max(0, Math.min(1, vidOn + (vidReady && now - movedAt < 1500 ? dt : -dt)));
    gl.viewport(0, 0, canvas.width, canvas.height); gl.disable(gl.BLEND);
    const bind = (u, unit, x) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u, unit); };
    let u = bg.u; gl.useProgram(bg.p);
    bind(u.uImg, 0, tex.a); bind(u.uMask, 1, tex.m); bind(u.uVid, 2, vidTex); bind(u.uKeep, 3, tex.keep); gl.activeTexture(gl.TEXTURE0);
    gl.uniform2f(u.uRes, vw, vh); gl.uniform2f(u.uCam, v.x, v.y); gl.uniform2f(u.uFocus, ...focus);
    gl.uniform1f(u.uScale, v.s); gl.uniform1f(u.uBlur, blur); gl.uniform1f(u.uHasVid, vidOn);
    gl.uniform1f(u.uNight, nightV); gl.uniform1f(u.uTime, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (RM || vidOn > .5 || blur > .12) return;
    u = car.u; gl.useProgram(car.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    bind(u.uMask, 1, tex.m);
    gl.uniform2f(u.uRes, vw, vh); gl.uniform2f(u.uCam, v.x, v.y); gl.uniform1f(u.uScale, v.s);
    gl.uniform1f(u.uNight, nightV); gl.uniform1f(u.uTime, t);
    for (const [c, p, q, k, sp, off, pause] of LANES) {
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy), dur = len / sp;
      const e = ((t + off + 5) % (dur + pause)) / dur; if (e > 1) continue;
      bind(u.uImg, 0, tex[c.f]);
      gl.uniform2f(u.uPos, p[0] + dx * e, p[1] + dy * e); gl.uniform2f(u.uSize, c.s[0] * k, c.s[1] * k);
      gl.uniform2f(u.uL1, ...c.l[0]); gl.uniform2f(u.uL2, ...c.l[1]); gl.uniform2f(u.uDir, dx / len, dy / len);
      gl.uniform3f(u.uTint, ...(c.head ? [1, .86, .6] : [.95, .13, .05])); gl.uniform1f(u.uHead, c.head);
      gl.uniform1f(u.uFade, Math.min(1, e * 14, (1 - e) * 14));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }
  const loop = now => { draw(now); raf = requestAnimationFrame(loop); };

  // log-space zoom so the dive keeps an even speed
  function fly(to, ms, { peak = 0, ease = e => e < .5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2 } = {}) {
    return new Promise(res => {
      if (RM || !running) { Object.assign(cam, to); clamp(); blur = 0; if (!running) draw(0); return res(); }
      const a = { ...cam }, z0 = Math.log(a.z), z1 = Math.log(to.z), s0 = performance.now();
      const wide = to.z >= a.z ? to : a, far = to.z >= a.z ? a : to;
      focus = [wide.x, wide.y];
      const same = Math.abs(to.z - a.z) < .01; let done = false;
      const finish = () => { if (done) return; done = true; anim = null; blur = 0; Object.assign(cam, to); clamp(); res(); };
      anim = now => {
        const e = Math.min(1, Math.max(0, (now - s0) / ms)), k = ease(e);
        cam.z = Math.exp(z0 + (z1 - z0) * k);
        const m = same ? k : (1 / a.z - 1 / cam.z) / (1 / a.z - 1 / to.z); // keeps the target fixed on screen
        cam.x = a.x + (to.x - a.x) * m; cam.y = a.y + (to.y - a.y) * m;
        blur = peak * Math.sin(Math.PI * Math.min(1, e * 1.05)) ** 2; clamp();
        if (e >= 1) finish();
      };
      setTimeout(finish, ms + 400);
    });
  }

  addEventListener('resize', size);
  return {
    load, size, fly, cam, get scale() { return scaleOf(); }, get night() { return nightT; },
    start(wait) { if (!running) { running = true; hold = !!wait; last = 0; if (!hold) vid?.play().catch(() => {}); raf = requestAnimationFrame(loop); } },
    // call from a tap: that is what lets a phone in power saving run the clip
    wake() { if (vid?.paused) vid.play().then(() => { if (hold || !running) vid.pause(); }).catch(() => {}); },
    play() { hold = false; if (running) vid?.play().catch(() => {}); },
    stop() { running = false; cancelAnimationFrame(raf); vid?.pause(); },
    setNight(v) { nightT = v ? 1 : 0; if (!running) { nightV = nightT; draw(0); } },
    pointer(x, y) { mx = x; my = y; },
    pan(dx, dy) { if (anim) return; const s = scaleOf(); cam.x -= dx / s; cam.y -= dy / s; clamp(); },
    zoomAt(f, px, py) {
      if (anim) return;
      const s = scaleOf(), x = cam.x + (px - vw / 2) / s, y = cam.y + (py - vh / 2) / s;
      cam.z = Math.min(4, Math.max(1, cam.z * f)); const s2 = scaleOf();
      cam.x = x - (px - vw / 2) / s2; cam.y = y - (py - vh / 2) / s2; clamp();
    },
  };
}
