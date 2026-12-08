// 沃尔天气引擎。浏览器和 GitHub Actions 共用同一份代码：同一天、同一地点，永远得到同一个天气。
export const EPOCH = Date.UTC(2025, 0, 1), DAY = 100800, Y0 = 2092; // 与 time-service.html 相同的起点
const PI2 = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- 历法 ---------- */
export const isLeap = (y) => y !== Y0 && (((y - Y0) % 7) + 7) % 7 === 0 && (y - Y0) % 350 !== 0;
export const yearLen = (y) => isLeap(y) ? 313 : 312;
export const monthLen = (y, m) => m === 7 && isLeap(y) ? 27 : 26;
export function dayToDate(n) {
  let y = Y0, d = n;
  while (d < 0) { y--; d += yearLen(y); }
  while (d >= yearLen(y)) { d -= yearLen(y); y++; }
  const doy = d; let m = 1;
  while (d >= monthLen(y, m)) { d -= monthLen(y, m); m++; }
  return { y, m, d: d + 1, doy };
}
export function dateToDay(y, m, d) {
  let n = 0;
  if (y >= Y0) for (let i = Y0; i < y; i++) n += yearLen(i); else for (let i = y; i < Y0; i++) n -= yearLen(i);
  for (let i = 1; i < m; i++) n += monthLen(y, i);
  return n + d - 1;
}
export function volNow(ms) {
  const s = (ms - EPOCH) / 1000, a = dayToDate(Math.floor(s / DAY)), t = (s + (a.m >= 3 && a.m <= 8 ? 3600 : 0)) / DAY;
  const day = Math.floor(t);
  return { t, day, hour: (t - day) * 28, ...dayToDate(day) };
}

/* ---------- 随机数与噪声 ---------- */
export function rng(seed) {
  let a = (seed ^ 0x9E3779B9) >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f(); f(); f.g = () => Math.sqrt(-2 * Math.log(1 - f())) * Math.cos(PI2 * f());
  return f;
}
const hs = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974711); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vn(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); const p = hs(X, Y, s), q = hs(X + 1, Y, s), r = hs(X, Y + 1, s), w = hs(X + 1, Y + 1, s); return p + (q - p) * a + (r - p) * b + (p - q - r + w) * a * b; }
const tex4 = (x, y, s) => (vn(x / 104, y / 104, s) + vn(x / 48, y / 48, s + 1) * .8 + vn(x / 24, y / 24, s + 2) * .6 + vn(x / 12, y / 12, s + 3) * .35 - 1.375) * 3.1;
const tex2 = (x, y, s) => (vn(x / 46, y / 46, s) + vn(x / 20, y / 20, s + 1) - 1) * 2.7;
function waves(seed, n, lmin, lmax, pmin, pmax) {
  const r = rng(seed), o = [];
  for (let i = 0; i < n; i++) { const l = lmin + (lmax - lmin) * r(), th = (r() - .5) * 2.2, per = pmin + (pmax - pmin) * r(); o.push([PI2 / l * Math.cos(th), PI2 / l * Math.sin(th), PI2 / per, r() * PI2]); }
  const k = Math.sqrt(2 / n);
  return (x, y, t) => { let s = 0; for (const w of o) s += Math.cos(w[0] * x + w[1] * y - w[2] * t + w[3]); return s * k; };
}
const nT = waves(11, 12, 700, 2400, 3, 11), nP = waves(23, 12, 420, 1500, 2, 6), nC = waves(37, 8, 500, 1800, 2, 7), nX = waves(51, 8, 90, 420, 40, 400);

/* ---------- 底图与气候 ---------- */
const b64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return T ? new T(u.buffer) : u; };
export function prepare(B) {
  if (!B.TG) { B.TG = b64(B.T, Int8Array); B.PG = b64(B.P); B.LG = b64(B.L); B.AG = b64(B.A); }
  return B;
}
const GI = { i: 0, u: 0, v: 0 };
function loc(B, x, y) { const gx = clamp((x - B.x0) / B.st - .5, 0, B.W - 1.001), gy = clamp((y - B.y0) / B.st - .5, 0, B.H - 1.001), X = Math.floor(gx), Y = Math.floor(gy); GI.i = Y * B.W + X; GI.u = gx - X; GI.v = gy - Y; }
const bil = (A, o, W) => { const i = GI.i + o, u = GI.u, v = GI.v; return (A[i] * (1 - u) + A[i + 1] * u) * (1 - v) + (A[i + W] * (1 - u) + A[i + W + 1] * u) * v; };
// 一个地点的不变量，算一次反复用
export function site(B, x, y, T, P) {
  loc(B, x, y); const n = B.W * B.H;
  if (!T) { T = []; P = []; for (let m = 0; m < 12; m++) { T.push(bil(B.TG, m * n, B.W) / 2); P.push(Math.pow(bil(B.PG, m * n, B.W) / 10, 2)); } }
  const S = B.S, Tw = Math.max(...T), Tj = Math.min(...T);
  return { x, y, T, P, L: bil(B.LG, 0, B.W) / 255, lon: x * S[0][0] + y * S[1][0] + S[2][0], lat: x * S[0][1] + y * S[1][1] + S[2][1] + 18, Tw, Tj, Pa: P.reduce((a, b) => a + b), ex: 1 + .14 * nX(x, y, 0) };
}
const season = (ph) => ({ w: .5 + .5 * Math.cos(PI2 * (ph - .05)), su: clamp(.5 + .62 * Math.cos(PI2 * (ph - .54)), 0, 1), jet: clamp(.45 + .6 * Math.cos(PI2 * (ph - .9)), .05, 1) });
export function phase(t) { const n = Math.floor(t), a = dayToDate(n); return (a.doy + t - n) / yearLen(a.y); }
const yearF = new Map();
export function jetYear(y) { if (!yearF.has(y)) { const r = rng(y * 977 + 5); yearF.set(y, .9 + .22 * r() + .07 * Math.sin(PI2 * (y - 2088) / 11.2)); } return yearF.get(y); }

/* ---------- 天气系统：气旋、寒潮、热浪、热带气旋 ---------- */
const sysMemo = new Map();
function make(cls, k) {
  const key = cls + k; if (sysMemo.has(key)) return sysMemo.get(key);
  const r = rng(Math.imul(k + 100003, 7919) + cls.charCodeAt(0) * 104729 + cls.charCodeAt(1) * 1299), o = [];
  if (cls === 'ex') {
    const t0 = k * 3 + r() * 2.4, a = dayToDate(Math.floor(t0)), s = season(phase(t0)), y = jetYear(s.jet > .5 && a.m < 4 ? a.y - 1 : a.y), go = r() < .4 + .55 * s.jet;
    const q = r(), big = r() < .05 ? 1.35 : 1, A = (15 + 24 * q) * (.5 + .62 * s.jet) * y * big, rad = 5 + 2.2 * r(), lat = 60 - 5 * s.jet + (r() - .5) * 9, vx = 7.5 + 4 * r(), vy = -.4 + (r() - .5) * 1.1, lee = r(), rot = r() * .8 - .3;
    if (go) {
      o.push({ k: 'ex', t0, life: 9, lon: -180, lat, vx, vy, A, rad, rot, id: k * 4 });
      if (lee < .6) o.push({ k: 'ex', t0: t0 + 130 / vx, life: 6, lon: -55, lat: clamp(lat - 1, 50, 60), vx: 7 + 2 * lee, vy: .2, A: A * .72, rad: rad * .85, rot: .3, id: k * 4 + 1, lee: 1 });
    }
  } else if (cls === 'co') {
    const t0 = k * 5 + r() * 4, s = season(phase(t0)), y = jetYear(dayToDate(Math.floor(t0)).y);
    if (r() < .18 + .6 * s.w) o.push({ k: 'co', t0, life: 7.5, lon: -128 + 95 * r(), lat: 72, vx: 2 + 2.5 * r(), vy: -2 - 2.2 * r(), A: (4.5 + 7.5 * r() + (r() < .12 ? 5 : 0)) * (.55 + .5 * s.w) * y, rx: 17, ry: 9.5, id: k * 4 + 2 });
  } else if (cls === 'he') {
    const t0 = k * 6 + r() * 5, s = season(phase(t0));
    if (r() < .28 + .42 * s.su) o.push({ k: 'he', t0, life: 7, lon: -135 + 115 * r(), lat: 22 + 34 * r(), vx: .6 + 1.4 * r(), vy: (r() - .5) * .8, A: 3 + 5 * r() + (r() < .1 ? 4 : 0), rx: 15, ry: 9, id: k * 4 + 3 });
  } else if (cls === 'tc') {
    const t0 = k * 5 + r() * 4, p = phase(t0), s = Math.exp(-Math.pow((p - .68) / .12, 2));
    if (r() < .62 * s) { const w = r() < .25, A = 22 + 34 * r(); o.push({ k: 'tc', t0, life: 9, lon: w ? -168 : 2 + 5 * r(), lat: w ? 14 + 5 * r() : 9 + 9 * r(), vx: w ? 2 + r() : -(4.2 + 2.2 * r()), vy: w ? 2 + r() : .8 + 1.7 * r(), A: w ? A * .75 : A, rad: 2.5 + .8 * r(), rot: 0, id: k * 4, w }); }
  }
  sysMemo.set(key, o); return o;
}
const CLS = [['ex', 3, 24], ['co', 5, 9], ['he', 6, 8], ['tc', 5, 10]];

// 一段时间里登陆的强风暴，用来命名
export function storms(a, z) {
  const o = [];
  for (const [c, step] of [['ex', 3], ['tc', 5]]) for (let k = Math.floor(a / step) - 4; k <= Math.ceil(z / step); k++) for (const q of make(c, k)) {
    if (q.lee || (c === 'tc' && q.w)) continue;
    const age = c === 'ex' ? 40 / q.vx : Math.max(1, (q.lon + 25) / -q.vx), I = age < q.life ? Math.pow(Math.sin(Math.PI * age / q.life), c === 'tc' ? .5 : .7) * q.A : 0, t = q.t0 + age;
    if (t >= a && t < z && I >= (c === 'ex' ? 36 : 36)) o.push({ k: c, id: q.id, t, end: q.t0 + q.life, I, lat: q.lat + q.vy * age });
  }
  return o.sort((p, q) => p.t - q.t);
}

/* ---------- 写定的寒潮：回暖、冷锋、暴风雪、晴冷、回升 ---------- */
// [距冷锋过境的天数, 降温比例, 锋前回暖(度), 风(米/秒), 雨雪, 放晴, 压过随机天气的程度]
const KF = [[-2.6, 0, 0, 0, -9, 0, 0], [-1.2, 0, 4, 1, -9, 0, .3], [-.25, 0, 5, 4, .1, 0, .8], [0, .1, 2, 8, .42, 0, 1], [.4, .4, 0, 10, .55, 0, 1], [1.2, .72, 0, 9, .5, 0, 1], [2, .86, 0, 6, .36, 0, 1], [2.5, .92, 0, 2, .05, .1, 1], [2.9, .95, 0, 0, -9, 1, 1], [3.6, 1, 0, 0, -9, 1, 1], [4.6, 1, 0, 0, -9, 1, 1], [5.8, .9, 0, 0, -9, .8, .9], [8, 0, 0, 0, -9, 0, 0]];
export const waveStart = (e) => dateToDay(e.front[0], e.front[1], e.front[2]) + (e.front[3] || 0) / 28;
const waveS = (e, q, t) => (t - waveStart(e) - (q.x * .45 + q.y * .89 - 687) / 900) / (e.len || 1);
export function wave(e, q, t) {
  const s = waveS(e, q, t), tail = e.tail || 0; if (s <= -2.6 || s >= 8 + tail + (tail ? 20 : 0)) return null;
  const A = e.amp * clamp((q.lat - 12) / 24, .15, 1) * (1 + ((e.west ?? 1) - 1) * clamp(1 - (q.lon + 136) / 9, 0, 1));
  const left = !tail || s < 5.8 ? 0 : s < 8 + tail ? .4 : .4 * (8 + tail + 20 - s) / 20;
  if (s >= 8) return { s, dT: -A * left, wind: 0, wet: -9, clr: 0, lock: 0 };
  let i = 1; while (KF[i][0] < s) i++; const a = KF[i - 1], b = KF[i], f = (s - a[0]) / (b[0] - a[0]), v = a.map((z, k) => z + (b[k] - z) * f);
  const gl = clamp((q.lat - 22) / 14, 0, 1), snow = (e.snow ?? 1) * (1 + ((e.coast ?? 1) - 1) * clamp(1 - (q.lon + 136) / 9, 0, 1));
  return { s, dT: -A * Math.max(v[1], left) + v[2], wind: v[3] * (e.wind ?? 1) * (1.25 - .5 * q.L) * gl, wet: a[4] < -1 || b[4] < -1 || !gl ? -9 : v[4] * snow - (1 - gl) * .5, clr: v[5] * gl, lock: v[6] * (e.lock ?? 1) };
}
// 一个地点此刻处在哪场寒潮的哪一步。0 回暖 1 冷锋 2 暴风雪 3 晴冷 4 回升
export function waveStage(script, q, t) {
  let r = null;
  for (const e of script) if (e.kind === 'wave') { const s = waveS(e, q, t); if (s > -5 / (e.len || 1) && s < 8 && (!r || Math.abs(s - 1) < Math.abs(r.s - 1))) r = { e, s, stage: s < -2.6 ? -1 : s < -.25 ? 0 : s < .4 ? 1 : s < 2.7 ? 2 : s < 5.8 ? 3 : 4, at: [-2.6, -.25, .4, 2.7, 5.8].map((k) => t + (k - s) * (e.len || 1)) }; }
  return r;
}

/* ---------- 某一时刻的全国形势 ---------- */
export function moment(B, t, opt = {}) {
  const ph = phase(t), s = season(ph), n = Math.floor(t), h = (t - n) * 28, lead = opt.issue == null ? 0 : Math.max(0, t - opt.issue), S = B.S, list = [];
  for (const [c, step, back] of CLS) for (let k = Math.floor((t - back) / step) - 1; k <= Math.floor(t / step); k++) for (const q of make(c, k)) {
    const age = t - q.t0; if (age <= 0 || age >= q.life) continue;
    let jx = 0, jy = 0, ja = 1;
    if (lead) { const e = rng(q.id * 31 + Math.floor(opt.issue) * 17 + c.charCodeAt(0)); jx = e.g() * .32 * lead; jy = e.g() * .18 * lead; ja = clamp(1 + e.g() * .035 * lead, .6, 1.4); }
    const lon = q.lon + q.vx * age + jx, lat = q.lat + q.vy * age + jy;
    let I = Math.pow(Math.sin(Math.PI * clamp(age / q.life, 0, 1)), q.k === 'tc' ? .5 : .7) * ja * q.A;
    if (q.k === 'ex' && !q.lee) I *= Math.exp(-Math.max(0, lon + 130) / 34);
    if (q.k === 'tc') I *= q.w ? Math.exp(-Math.max(0, lon + 147) / 8) : Math.exp(-Math.max(0, -33 - lon) / 20);
    if (I < .6) continue;
    const lo = lon - S[2][0], la = lat - 18 - S[2][1];
    list.push({ k: q.k, id: q.id, lee: q.lee, A: I, lon, lat, rad: q.rad, rx: q.rx, ry: q.ry, rot: q.rot + age * .07, cl: Math.cos(lat * Math.PI / 180), px: lo / S[0][0], py: la / S[1][1] });
  }
  const f = ph * 12 - .5, m0 = (Math.floor(f) + 12) % 12, sc = [];
  for (const e of opt.script || []) if (e.from) { const a = dateToDay(...e.from), z = dateToDay(...e.to) + 1; if (t > a - 1 && t < z + 1) sc.push({ ...e, I: clamp(Math.min(t - a + 1, z + 1 - t), 0, 1) }); }
  const cyc = Math.floor((t * 28 + 60) / 24), pf = ((t * 28 + 60) / 24) % 1;
  return { B, t, ph, ...s, h, lead, list, m0, m1: (m0 + 1) % 12, mf: f - Math.floor(f), sc, th: t * 28, cyc, pf, wv: (opt.script || []).filter((e) => e.kind === 'wave' && t > waveStart(e) - 4 && t < waveStart(e) + 34 + (e.tail || 0)), err: lead ? errW(Math.floor(opt.issue)) : null };
}
const errM = new Map();
function errW(i) { if (!errM.has(i)) { errM.clear(); errM.set(i, waves(i * 13 + 7, 8, 500, 1900, 3, 9)); } return errM.get(i); }

/* ---------- 降水 ---------- */
const ang = (a) => { a = (a + Math.PI) % PI2; return (a < 0 ? a + PI2 : a) - Math.PI; };
export function wet(M, q, T) {
  const x = q.x, y = q.y, Pm = q.P[M.m0] * (1 - M.mf) + q.P[M.m1] * M.mf, W = clamp(Pm / 90, 0, 1.4);
  let st = 0, cv = 0;
  for (const s of M.list) {
    if (s.k === 'ex') {
      const sc = s.rad / 5.6, dx = (x - s.px) / 1.25, dy = s.py - y, r = Math.hypot(dx, dy) / sc + 1; if (r > 640) continue;
      const th = Math.atan2(dy, dx), L = Math.log(r / 60), a1 = ang(th - (.45 + s.rot - 1.12 * L)) / .31, a2 = ang(th - (.55 + s.rot - .28 * L)) / .36, amp = clamp(s.A / 30, 0, 1.15) * (.25 + .75 * clamp(Pm / 60, 0, 1));
      const cold = 1.25 * Math.exp(-a1 * a1 - Math.pow((r - 230) / 210, 2)), warm = Math.exp(-a2 * a2 - Math.pow((r - 200) / 160, 2)), head = 1.05 * Math.exp(-Math.pow((r - 85) / 48, 2)) * (.55 + .45 * Math.cos(ang(th - 2.4 - s.rot)));
      st = Math.max(st, amp * cold, amp * warm, amp * head); cv = Math.max(cv, amp * .8 * Math.exp(-Math.pow((r - 210) / 130, 2)) * clamp(Math.cos(ang(th - 3.6 - s.rot)), 0, 1));
    } else if (s.k === 'tc') {
      const dx = x - s.px, dy = s.py - y, r = Math.hypot(dx, dy) / (s.rad * 15); if (r > 4) continue;
      st = Math.max(st, clamp(s.A / 30, 0, 1.3) * 1.15 * Math.exp(-Math.pow(r / 1.9, 2)) * (.8 + .3 * Math.cos(Math.atan2(dy, dx) + 2.2 * r - M.th * .5)));
    }
  }
  const dr = M.th * 5.2, X = x - dr, Y = y + M.th * .8, pf = M.pf, g = (pf + .5) % 1, w1 = Math.sin(Math.PI * pf) ** 2, w2 = Math.sin(Math.PI * g) ** 2, c1 = M.cyc * 8, c2 = Math.floor((M.th + 60) / 24 + .5) * 8 + 4;
  const n1 = (w1 * tex4(X, Y, 100 + c1) + w2 * tex4(X, Y, 100 + c2)) * 1.15, n2 = (w1 * tex2(X, Y, 500 + c1) + w2 * tex2(X, Y, 500 + c2)) * 1.15;
  let np = nP(x, y, M.t); if (M.err) np += .13 * M.lead * M.err(x, y, M.t + 50);
  st = Math.min(st, 1.1); let f = st * .92 + .36 * (n1 * .75 + n2 * .45) * clamp(st * 2.2, 0, 1) - .68;
  const b = .35 * Math.pow(W, .7) + .14 * Math.max(0, Pm - 130) / 130 - .06 * M.jet * (q.lat > 40 ? 1 : 0) + .22 * np + .2 * n1 - .56; if (b > f) f = b;
  const sum = M.su * clamp((T - 13) / 10, 0, 1) * clamp(Pm / 40, 0, 1) * q.L, diu = Math.exp(-Math.pow((M.h - 18) / 4.2, 2)) * .65 + .35;
  const c = Math.max(cv, sum * diu * .9 * (1 + .35 * np)) * 1.0 + .42 * n2 - 1.0; if (c > f && (cv > .15 || sum > .15)) f = c;
  f -= 1.1 * clamp(1 - Pm / 16, 0, 1);
  for (const s of M.list) if (s.k === 'he') { const a = (q.lon - s.lon) / s.rx, d = (q.lat - s.lat) / s.ry; f -= .09 * s.A * Math.exp(-a * a - d * d); }
  let add = 0; for (const e of M.sc) if (e.wet) add += e.wet * e.I * Math.exp(-((x - e.x) ** 2 + (y - e.y) ** 2) / (2 * e.r * e.r)); f += add;
  q._clr = 0; for (const e of M.wv) { const w = wave(e, q, M.t); if (!w) continue; if (w.wet > -1) f = Math.max(f, w.wet + .16 * n1); f -= 2.2 * w.clr; q._clr = Math.max(q._clr, w.clr); }
  q._f = f; q._np = np; q._W = W; q._Pm = Pm; q._th = sum > .3 && f > .3 ? f * sum * diu * 1.6 : 0;
  return f > 0 ? .22 * Math.exp(3.5 * Math.min(f, 1.15)) : 0;
}

/* ---------- 气温与风 ---------- */
export function base(M, q) { // 不含昼夜变化
  const T0 = q.T[M.m0] * (1 - M.mf) + q.T[M.m1] * M.mf; let T = T0 + (1 + 1.1 * M.w) * nT(q.x, q.y, M.t) * (.6 + .5 * q.L);
  for (const s of M.list) if (s.k === 'co' || s.k === 'he') { const a = (q.lon - s.lon) / s.rx, d = (q.lat - s.lat) / s.ry; let e = s.A * Math.exp(-a * a - d * d); if (q.lat < 24) e *= .4; T += s.k === 'he' ? e : -e * (q.lon < -128 ? .55 : 1); }
  if (M.err) T += .18 * M.lead * M.err(q.x, q.y, M.t);
  let dT = 0, lk = 0; for (const e of M.wv) { const w = wave(e, q, M.t); if (w) { dT = w.dT < 0 && dT < 0 ? Math.min(dT, w.dT) : dT + w.dT; lk = Math.max(lk, w.lock); } } T = T0 + (T - T0) * (1 - lk) + dT;
  for (const e of M.sc) if (e.temp) T += e.temp * e.I * Math.exp(-((q.x - e.x) ** 2 + (q.y - e.y) ** 2) / (2 * e.r * e.r));
  return T;
}
export function wind(M, q) {
  const lat = q.lat; let u = lat < 23 ? -3.2 : 1.2 + 6 * M.jet * Math.exp(-Math.pow((lat - 52) / 13, 2)), v = 1 * nC(q.x, q.y, M.t * .8); u += 2.6 * nT(q.y, q.x, M.t); v += 2.2 * nC(q.x + 900, q.y, M.t * 1.3);
  const K = 6.56e-4 / (1.247e-4 * Math.sin(Math.max(lat, 16) * Math.PI / 180));
  for (const s of M.list) if (s.k === 'ex' || s.k === 'tc') {
    const dx = (q.lon - s.lon) * s.cl, dy = lat - s.lat, e = s.A * Math.exp(-(dx * dx + dy * dy) / (2 * s.rad * s.rad)) / (s.rad * s.rad) * K * (s.k === 'tc' ? .42 : 1); u -= e * dy; v += e * dx;
  }
  let sp = Math.hypot(u, v); const k = sp / (1 + sp / 75) / (sp || 1) * (.8 - .27 * q.L) * q.ex, c = Math.cos(.35), n = Math.sin(.35);
  let a = (u * c - v * n) * k, b = (u * n + v * c) * k; sp = Math.hypot(a, b);
  for (const e of M.wv) { const w = wave(e, q, M.t); if (w) sp = sp * (1 - .75 * w.lock * w.clr) + w.wind; }
  for (const e of M.sc) if (e.wind) sp += e.wind * e.I * Math.exp(-((q.x - e.x) ** 2 + (q.y - e.y) ** 2) / (2 * e.r * e.r));
  return { sp, dir: Math.round(((Math.atan2(-a, -b) * 180 / Math.PI + 360) % 360) / 45) % 8 };
}
const BF = [.3, 1.6, 3.4, 5.5, 8, 10.8, 13.9, 17.2, 20.8, 24.5, 28.5, 32.7];
export const level = (s) => { let i = 0; while (i < 12 && s >= BF[i]) i++; return i; };
export function now(M, q) {
  const B0 = base(M, q), mm = wet(M, q, B0), wd = wind(M, q), cloud = clamp(.18 + .5 * Math.min(q._W, 1) + .34 * nC(q.x, q.y, M.t) + (mm > 0 ? .5 : 0) + clamp(q._f + .3, 0, .4), 0, 1) * (1 - .92 * q._clr);
  const amp = (2 + 4.6 * clamp(1 - q._Pm / 70, 0, 1) + 1.4 * M.su) * (1 - .5 * cloud) * (.55 + .45 * q.L), T = B0 + amp * Math.cos(PI2 * (M.h - 17) / 28) - (mm > 0 ? 1.2 * M.su : 0) + cloud * .8 * (M.w - .5);
  const fog = (q._Pm > 25 ? 1 : 0) * clamp(1.35 - wd.sp / 2.6, 0, 1.2) * clamp(.7 + .5 * nC(q.y, q.x, M.t), 0, 1.4) * (mm > .1 ? .2 : 1) * (.45 + .55 * Math.exp(-Math.pow((M.ph - .71) / .1, 2)) + .25 * M.w) * (M.h < 11 || M.h > 23 ? 1 : .5) * (T > -12 ? 1 : 0);
  const dust = q.Pa < 330 && mm === 0 && T > 0 && q._Pm < 25 ? Math.max(0, wd.sp - 5.6) / 2.6 : 0;
  let ic = cloud < .36 ? 's' : cloud < .62 ? 'p' : 'c';
  if (mm > .05) { const hv = mm > 1.1; ic = T <= 0 ? (hv ? 'n' : 'l') : T < 1.8 ? 't' : q._th > .35 ? 'h' : hv ? 'r' : 'd'; } else if (dust > .8) ic = 'u'; else if (fog > .72) ic = 'f';
  return { T, mm, sp: wd.sp, lv: level(wd.sp), dir: wd.dir, ic, cloud, fog, dust, th: q._th, f: q._f };
}
export function popOf(o, lead) { return Math.round(clamp(o.mm > .05 ? 62 + 30 * clamp(o.mm, 0, 1.2) - 4.5 * lead : 42 + o.f * 110, 0, 95) / 5) * 5; }

/* ---------- 一天的小结 ---------- */
export function daySummary(B, q, day, opt, step = 1) {
  let hi = -99, lo = 99, mm = 0, cm = 0, mw = -1, dir = 0, th = 0, fog = 0, dust = 0, pop = 0, w = 0, n = 0; const cnt = {};
  for (let h = 0; h < 28; h += step) {
    const M = typeof opt.M === 'function' ? opt.M(day, h) : moment(B, day + h / 28, opt), o = now(M, q);
    hi = Math.max(hi, o.T); lo = Math.min(lo, o.T); mm += o.mm * step; if (o.T < .8) cm += o.mm * step * clamp(1.05 - o.T * .03, 1, 1.5);
    if (o.sp > mw) { mw = o.sp; dir = o.dir; } th = Math.max(th, o.th); fog += o.fog * step / 28; dust = Math.max(dust, o.dust); pop = Math.max(pop, popOf(o, M.lead)); if (o.mm > .05) w += step; n += step; if (h > 6 && h < 24) cnt[o.ic] = (cnt[o.ic] || 0) + 1;
  }
  const t = Object.entries(cnt); let ic = t.filter((e) => 'spcuf'.includes(e[0])).sort((a, b) => b[1] - a[1])[0]?.[0] || 'c';
  if (w > 5 && mm > 1) ic = cm > mm * .6 ? (cm > 4 ? 'n' : 'l') : cm > .8 ? 't' : th > .35 ? 'h' : mm > 6 ? 'r' : 'd'; else if (th > .35) ic = 'h'; else if (ic === 's' && pop >= 50) ic = 'p';
  return { hi: Math.round(hi), lo: Math.round(lo), mm, cm, lv: level(mw), dir, th, fog, dust, pop, ic };
}

/* ---------- 影响矩阵 ---------- */
export const MATRIX = { 1: [0, 0, 0, 1], 2: [0, 1, 1, 2], 3: [1, 2, 2, 3], 4: [2, 3, 3, 4] };
export const HAZ = ['cold', 'heat', 'wind', 'rain', 'snow', 'thunder', 'dust', 'fog'];
const COLD = [[-25, [-33, -36, -40, -45]], [-15, [-24, -28, -32, -38]], [-5, [-14, -18, -23, -30]], [5, [-4, -8, -14, -22]]];
const lerpT = (tj, i) => { if (tj <= -25) return COLD[0][1][i]; if (tj >= 5) return COLD[3][1][i]; const k = Math.floor((tj + 25) / 10), f = (tj + 25) / 10 - k; return COLD[k][1][i] * (1 - f) + COLD[k + 1][1][i] * f; };
const cnt = (v, a) => a.filter((z) => v >= z).length;
export function impact(q, d) {
  const heat = [27, 30, 34, 38].map((v, i) => Math.max(v, q.Tw + [6.5, 8.5, 10.5, 12.5][i]));
  let c = 0; for (let i = 0; i < 4; i++) if (d.lo <= Math.round(lerpT(q.Tj, i) * 10) / 10) c = i + 1;
  return { cold: q.Tj > 10 ? 0 : c, heat: cnt(d.hi, heat), wind: cnt(d.lv, [6, 7, 8, 10]), rain: cnt(d.mm - d.cm, [40, 70, 110, 160]), snow: cnt(d.cm, [4, 8, 15, 30]), thunder: cnt(d.th, [.75, 1.0, 1.25, 1.6]), dust: cnt(d.dust, [1, 1.6, 2.3, 3.2]), fog: Math.min(3, cnt(d.fog, [.6, .72, .86])) };
}
export function likely(h, d, o) {
  if (h === 'cold' || h === 'heat') return 3;
  if (h === 'wind' || h === 'dust') return d <= 2 ? 3 : 2;
  if (h === 'fog' || h === 'thunder') return d <= 1 ? 3 : d <= 3 ? 2 : 1;
  return clamp((o.pop >= 80 ? 3 : o.pop >= 60 ? 2 : o.pop >= 40 ? 1 : 0) - (d >= 4 ? 1 : 0), 0, 3);
}

/* ---------- 把格点变成多边形 ---------- */
function rings(g, W, H) { // marching squares，g 已经补零边
  const seg = new Map(), pt = {}, K = (x, y, e) => e === 0 ? `${x},${y},h` : e === 1 ? `${x + 1},${y},v` : e === 2 ? `${x},${y + 1},h` : `${x},${y},v`;
  const at = (x, y) => g[y * W + x], it = (a, b) => (.5 - a) / (b - a);
  const add = (x, y, a, b) => { const p = K(x, y, a), q = K(x, y, b); for (const [k, e] of [[p, a], [q, b]]) if (!pt[k]) { const A = at(x, y), Bq = at(x + 1, y), C = at(x + 1, y + 1), D = at(x, y + 1); pt[k] = e === 0 ? [x + it(A, Bq), y] : e === 1 ? [x + 1, y + it(Bq, C)] : e === 2 ? [x + it(D, C), y + 1] : [x, y + it(A, D)]; } if (!seg.has(p)) seg.set(p, []); if (!seg.has(q)) seg.set(q, []); seg.get(p).push(q); seg.get(q).push(p); };
  const T = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[0, 1]], 5: [[3, 0], [2, 1]], 6: [[0, 2]], 7: [[3, 0]], 8: [[3, 0]], 9: [[0, 2]], 10: [[0, 1], [3, 2]], 11: [[0, 1]], 12: [[3, 1]], 13: [[2, 1]], 14: [[3, 2]] };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const c = (at(x, y) > .5 ? 8 : 0) | (at(x + 1, y) > .5 ? 4 : 0) | (at(x + 1, y + 1) > .5 ? 2 : 0) | (at(x, y + 1) > .5 ? 1 : 0); for (const [a, b] of T[c] || []) add(x, y, a, b); }
  const out = [], seen = new Set();
  for (const s of seg.keys()) if (!seen.has(s)) { const r = []; let p = s, prev = null; while (p && !seen.has(p)) { seen.add(p); r.push(pt[p]); const nx = seg.get(p).find((z) => z !== prev && !seen.has(z)); prev = p; p = nx; } if (r.length > 3) out.push(r); }
  return out;
}
function dp(p, tol) { // Douglas-Peucker，闭合环
  let a = 0, b = 0, m = -1; for (let i = 0; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[0][0], p[i][1] - p[0][1]); if (d > m) { m = d; b = i; } }
  const go = (q) => { if (q.length < 3) return q; let k = 0, mx = 0; const [x0, y0] = q[0], [x1, y1] = q[q.length - 1], l = Math.hypot(x1 - x0, y1 - y0) || 1; for (let i = 1; i < q.length - 1; i++) { const d = Math.abs((x1 - x0) * (y0 - q[i][1]) - (x0 - q[i][0]) * (y1 - y0)) / l; if (d > mx) { mx = d; k = i; } } return mx < tol ? [q[0], q[q.length - 1]] : go(q.slice(0, k + 1)).slice(0, -1).concat(go(q.slice(k))); };
  return go(p.slice(a, b + 1)).slice(0, -1).concat(go(p.slice(b).concat([p[0]])).slice(0, -1));
}
const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += p[j][0] * p[i][1] - p[i][0] * p[j][1]; return s / 2; };
export const inside = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
export const KEYC = ['叙拉古', '埃尔登', '温尔斯特', '切尔', '米斯特', '安可米', '米尔凯恩斯', '图尔梅克', '格洛博'];

/* ---------- 发布一次预报：七天预报 + 预警 ---------- */
export function issue(B, day, script = [], days = 7) {
  prepare(B);
  const cache = new Map(), opt = { issue: day, script }, OM = { M: (d, h) => { const k = d * 100 + h; if (!cache.has(k)) cache.set(k, moment(B, d + h / 28, opt)); return cache.get(k); } };
  const cs = B.c.map((c) => ({ ...site(B, c[4], c[5], c[8], c[9]), c })), f = cs.map(() => []), W = B.W, H = B.H, warns = [];
  const gs = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (B.AG[j * W + i] > 10) gs.push([j * W + i, site(B, B.x0 + (i + .5) * B.st, B.y0 + (j + .5) * B.st)]);
  const W2 = W * 2 + 4, H2 = H * 2 + 4, needAll = [];
  for (let d = 0; d < days; d++) {
    const need = cs.map((q, k) => { const o = daySummary(B, q, day + d, OM), im = impact(q, o), n = {}; f[k].push([o.hi, o.lo, o.ic, o.pop, o.dir, o.lv, Math.round(o.mm), Math.round(o.cm)]); for (const h of HAZ) { const lk = likely(h, d, o); n[h] = im[h] ? [MATRIX[im[h]][lk], im[h], lk] : [0, 0, lk]; } n.o = o; return n; });
    needAll.push(need);
    const G = {}; for (const h of HAZ) G[h] = new Uint8Array(W * H);
    for (const [i, q] of gs) { const o = daySummary(B, q, day + d, OM, 4), im = impact(q, o); for (const h of HAZ) if (im[h]) G[h][i] = MATRIX[im[h]][likely(h, d, o)]; }
    cache.clear();
    for (const h of HAZ) {
      let above = [];
      for (let L = 4; L >= 1; L--) {
        const g = new Float32Array(W2 * H2); let any = false;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (G[h][j * W + i] >= L) { any = true; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g[(j * 2 + b + 2) * W2 + i * 2 + a + 2] = 1; }
        const disc = (q, r, v) => { const cx = (q.x - B.x0) / 10 + 1.5, cy = (q.y - B.y0) / 10 + 1.5; for (let y = Math.max(1, Math.floor(cy - r)); y <= Math.min(H2 - 2, cy + r); y++) for (let x = Math.max(1, Math.floor(cx - r)); x <= Math.min(W2 - 2, cx + r); x++) if (Math.hypot(x - cx, y - cy) <= r) g[y * W2 + x] = v; };
        cs.forEach((q, k) => { if (need[k][h][0] < L) disc(q, 2.6, 0); }); cs.forEach((q, k) => { if (need[k][h][0] >= L) { any = true; disc(q, 4.2, 1); } });
        if (!any) continue;
        for (let p = 0; p < 2; p++) { const s = g.slice(); for (let y = 1; y < H2 - 1; y++) for (let x = 1; x < W2 - 1; x++) { let v = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) v += s[(y + b) * W2 + x + a]; g[y * W2 + x] = v / 9; } }
        for (let x = 0; x < W2; x++) g[x] = g[(H2 - 1) * W2 + x] = 0; for (let y = 0; y < H2; y++) g[y * W2] = g[y * W2 + W2 - 1] = 0;
        let rs = rings(g, W2, H2).map((r) => dp(r.map(([x, y]) => [B.x0 + (x - 1.5) * 10, B.y0 + (y - 1.5) * 10]), 8).map(([x, y]) => [Math.round(x), Math.round(y)])).filter((r) => r.length > 3 && Math.abs(area(r)) > 2500);
        const outer = rs.filter((r) => !rs.some((z) => z !== r && Math.abs(area(z)) > Math.abs(area(r)) && inside(z, r[0][0], r[0][1]))), kept = [];
        for (const p of outer) {
          const inn = cs.map((q, k) => k).filter((k) => inside(p, cs[k].x, cs[k].y)), act = inn.filter((k) => need[k][h][0] >= L), ar = Math.abs(area(p));
          if (!act.length && (L === 1 || ar < 30000)) continue; if (L === 1 && ar < 14000 && act.length < 2) continue;
          if (!inn.length) continue;
          const holes = rs.filter((r) => r !== p && Math.abs(area(r)) > 9000 && inside(p, r[0][0], r[0][1])), up = above.filter((r) => inside(p, r[0][0], r[0][1]));
          const own = (act.length ? act : inn).filter((k) => !up.some((r) => inside(r, cs[k].x, cs[k].y))), use = own.length ? own : act.length ? act : inn;
          use.sort((a, b) => B.c[b][7] - B.c[a][7] || (h === 'cold' ? need[a].o.lo - need[b].o.lo : h === 'heat' ? need[b].o.hi - need[a].o.hi : need[b].o.lv - need[a].o.lv));
          const O = use.map((k) => need[k].o), rc = [0, 0, 0]; use.forEach((k) => rc[B.c[k][3]]++); const pr = [...new Set(use.map((k) => B.c[k][2]))];
          const tier = use.map((k) => need[k][h]).find((z) => z[0] === L) || [L, ...[1, 2, 3, 4].flatMap((i) => [3, 2, 1, 0].map((l) => [i, l])).find(([i, l]) => MATRIX[i][l] === L)];
          warns.push({ d, h, l: L, p, cut: [...holes, ...up], ar, r: rc.indexOf(Math.max(...rc)), pr: pr.slice(0, 3), ci: use.slice(0, 4), nc: use.length, lo: Math.min(...O.map((o) => o.lo)), hi: Math.max(...O.map((o) => o.hi)), lv: Math.max(...O.map((o) => o.lv)), mm: Math.round(Math.max(...O.map((o) => o.mm))), cm: Math.round(Math.max(...O.map((o) => o.cm))), im: tier[1], lk: tier[2] });
          kept.push(p);
        }
        above = kept.length ? kept.concat(above.filter((r) => !kept.some((p) => inside(p, r[0][0], r[0][1])))) : above;
      }
    }
  }
  // 持续时间与图标位置
  const lab = B.c.filter((c) => KEYC.includes(c[0]));
  for (const w of warns) { const k = w.ci[0]; let a = w.d, b = w.d; while (a > 0 && needAll[a - 1][k][w.h][0] >= w.l) a--; while (b < days - 1 && needAll[b + 1][k][w.h][0] >= w.l) b++; w.sp = [a, b]; }
  for (let d = 0; d < days; d++) {
    const done = [];
    for (const w of warns.filter((z) => z.d === d).sort((a, b) => a.ar - b.ar)) {
      const xs = w.p.map((z) => z[0]), ys = w.p.map((z) => z[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); let best = [1e9, xs[0], ys[0]];
      const edge = (x, y) => Math.min(...w.p.map((z) => Math.hypot(z[0] - x, z[1] - y)));
      for (let y = y0 - 110; y <= y1 + 110; y += 18) for (let x = x0 - 110; x <= x1 + 110; x += 18) {
        if (x < 215 || x > 2445 || y < 15 || y > 1255) continue;
        const ins = inside(w.p, x, y) && !w.cut.some((r) => inside(r, x, y)); let s = ins ? -Math.min(90, edge(x, y)) : 90 + edge(x, y) * 1.4;
        for (const p of done) if (Math.abs(p[0] - x) < 138 && Math.abs(p[1] - y) < 138) s += 3000; for (const c of lab) if (x > c[4] - 85 && x < c[4] + 100 + 44 * c[0].length && Math.abs(y - c[5]) < 98) s += 700;
        if (s < best[0]) best = [s, x, y];
      }
      w.pin = [best[1], best[2]]; done.push(w.pin);
    }
  }
  warns.forEach((w) => delete w.ar);
  return { v: 1, day, date: dayToDate(day), f, w: warns };
}
/* ---------- 长期预报：20 次模拟，越远越接近往年的各种可能 ---------- */
export const LONG = [[7, 12], [13, 25], [26, 38]];
const skill = (d) => d < 7 ? .95 : .06 + .8 * Math.exp(-(d - 7) / 8);
export function longRange(B, day, script, city) {
  prepare(B);
  const N = 20, memo = new Map(), M = (d, h, k) => { const key = `${d},${h},${k}`; if (!memo.has(key)) memo.set(key, moment(B, d + h / 28 + k * 312, k ? {} : { script })); return memo.get(key); };
  const pick = [0, 1, 2].map((r) => { const l = B.c.map((c, i) => i).filter((i) => B.c[i][3] === r), k = l.filter((i) => B.c[i][7]), rest = l.filter((i) => !B.c[i][7]), n = Math.max(1, Math.floor(rest.length / 5)); return k.slice(0, 3).concat(rest.filter((_, j) => j % n === 0).slice(0, 5)); });
  const mk = (i) => site(B, B.c[i][4], B.c[i][5], B.c[i][8], B.c[i][9]), one = (q, d, k) => daySummary(B, q, day + d, { M: (dd, h) => M(dd, h, k) }, 7);
  const ens = (q, d) => { // 返回 20 个成员
    const tr = one(q, d, 0), cl = []; for (let k = 1; k <= N; k++) cl.push(one(q, d, k));
    const nh = cl.reduce((s, o) => s + o.hi, 0) / N, nl = cl.reduce((s, o) => s + o.lo, 0) / N, a = skill(d), b = Math.sqrt(1 - a * a), blk = Math.floor(d / 4);
    return { nh, nl, cl, m: cl.map((o, k) => { const r = rng(day * 131 + k * 7919 + blk * 37), hit = r() < a, j = r.g() * 1.2 * (1 - a), w = hit ? tr : o; return { hi: nh + a * (tr.hi - nh) + b * (o.hi - nh) + j, lo: nl + a * (tr.lo - nl) + b * (o.lo - nl) + j, mm: w.mm, cm: w.cm, lv: w.lv }; }) };
  };
  const sum = (a) => a.reduce((s, v) => s + v, 0), reg = pick.map((ix) => { const qs = ix.map(mk); return LONG.map(([d0, d1], pi) => { const cal = [.82, .52, .25][pi], mix = (v) => { const o = v.map((z) => Math.round((z * cal + (1 - cal) / 3) * 20) / 20), i = o.indexOf(Math.max(...o)); o[i] = Math.round((o[i] + 1 - o.reduce((a, b) => a + b)) * 100) / 100; return o; };
    const T = Array(N).fill(0), P = Array(N).fill(0), C = Array(N).fill(0), CP = Array(N).fill(0), days = d1 - d0 + 1, lo = Array(N).fill(99), lv = Array(N).fill(0), cm = Array(N).fill(0);
    for (const q of qs) for (let d = d0; d <= d1; d++) { const e = ens(q, d); for (let k = 0; k < N; k++) { const o = e.m[k], c = e.cl[k]; T[k] += (o.hi + o.lo - e.nh - e.nl) / 2; C[k] += (c.hi + c.lo - e.nh - e.nl) / 2; P[k] += o.mm; CP[k] += c.mm; lo[k] = Math.min(lo[k], o.lo); lv[k] = Math.max(lv[k], o.lv); cm[k] += o.cm; } }
    const n = qs.length * days, sd = Math.max(.6, Math.sqrt(sum(C.map((v) => v * v)) / N) / n), tv = T.map((v) => v / n), pn = sum(CP) / N || 1, pv = P.map((v) => v / pn), fr = (f) => tv.filter(f).length / N, fp = (f) => pv.filter(f).length / N, md = (x) => [...x].sort((a, b) => a - b)[N >> 1];
    return { t: mix([fr((v) => v < -.43 * sd), fr((v) => Math.abs(v) <= .43 * sd), fr((v) => v > .43 * sd)]), an: md(tv), p: mix([fp((v) => v < .8), fp((v) => v >= .8 && v <= 1.2), fp((v) => v > 1.2)]), lo: Math.round(md(lo)), gale: lv.filter((v) => v >= 8).length / N, snow: md(cm) / qs.length, mm: sum(P) / N / qs.length };
  }); });
  const q = mk(city), plume = []; for (let d = 7; d < 26; d++) { const e = ens(q, d), s = e.m.map((o) => o.hi).sort((a, b) => a - b), l = e.m.map((o) => o.lo).sort((a, b) => a - b); plume.push({ d, q: [s[1], s[5], (s[9] + s[10]) / 2, s[14], s[18]], lo: (l[9] + l[10]) / 2, n: e.nh }); }
  const norm = []; for (let d = 0; d < 7; d++) { let h = 0; for (let k = 1; k <= N; k++) h += one(q, d, k).hi; norm.push(h / N); }
  return { reg, plume, norm };
}
export function archive(B, day, script) { prepare(B); const cache = new Map(), O = { M: (d, h) => { if (!cache.has(h)) cache.set(h, moment(B, d + h / 28, { script })); return cache.get(h); } }; return B.c.map((c) => { const o = daySummary(B, site(B, c[4], c[5], c[8], c[9]), day, O); return [o.hi, o.lo, o.ic, Math.round(o.mm), Math.round(o.cm), o.dir, o.lv]; }); }
