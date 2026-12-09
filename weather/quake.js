// 沃尔地震引擎。和天气一样按沃尔时间推算：同一时刻，所有人看到同一批地震。
// 地震带：kind 决定深度，rate 是每天次数（m0 级以上），max 是随机地震的震级上限，w 是宽度（度），pts 是经纬度。
// 国内随机地震不超过 6 级，更大的地震只能写进 data/script.json。
export const BELTS = [
  { n: ['阿特利尔海沟', 'Marofunda de Ataliar'], kind: 'sub', home: 1, rate: 34, m0: 2, max: 6, w: 1.6, lab: [-159, 4], pts: [[-158, -24], [-157, -8], [-159, 8], [-158, 20], [-157, 30], [-155, 33]] },
  { n: ['西部外海地震带', 'Al linia de tremtaras en al maro dista de vespa'], kind: 'lock', home: 1, rate: 0, lab: [-144, 68], since: 1707, pts: [[-153, 37], [-149, 46], [-142, 55], [-130, 62], [-118, 69], [-106, 74]] },
  { n: ['阿特利尔大断层', 'Al faltra de Ataliar'], kind: 'col', home: 1, rate: 30, m0: 2, max: 6, w: 1.3, lab: [-103, 52], pts: [[-101, 66], [-103, 57], [-99, 50], [-103, 42], [-108, 32], [-104, 20], [-98, 8], [-96, -4], [-101, -18], [-106, -30]] },
  { n: ['卡尔罗斯地震带', 'Al linia de tremtaras de Karlos'], kind: 'col', home: 1, rate: 28, m0: 2, max: 6, w: 2.6, lab: [-84, 33], pts: [[-95, 52], [-90, 42], [-84, 33], [-80, 24]] },
  { n: ['西部连接断裂带', 'Al faltra ke kelta al kantras de vespa'], kind: 'slip', home: 1, rate: 12, m0: 2, max: 5.8, w: 1, lab: [-130, 38], pts: [[-153, 30], [-138, 36], [-122, 40], [-104, 42]] },
  { n: ['东部沿海地震带', 'Al linia de tremtaras de al maro de orta'], kind: 'sub', home: 1, rate: 24, m0: 2, max: 6, w: 1.7, lab: [-20, 64], pts: [[-34, 70], [-30, 58], [-21, 50], [-15, 36], [-16, 20], [-30, 8], [-34, 0], [-50, -4]] },
  { n: ['中洋脊', 'Al gorkas infra al maro'], kind: 'rid', sea: ['阿特利尔洋', 'Maro Ataliar'], rate: 3, m0: 4.2, max: 6.6, w: .6, lab: [-38, -24], pts: [[-2, 82], [8, 66], [4, 48], [-3, 32], [-10, 20], [-16, 6], [-30, -8], [-36, -20], [-44, -44], [-30, -60]] },
  { n: ['东大陆海沟', 'Marofunda de orta'], kind: 'sub', sea: ['沃尔大洋', 'Maro Vol'], rate: 5, m0: 4.2, max: 7.9, w: 1.8, lab: [160, 30], pts: [[150, 66], [147, 50], [158, 34], [163, 18], [158, 2], [150, -14], [138, -28]] },
  { n: ['南部碰撞带', 'Suda'], kind: 'col', sea: ['沃尔大洋', 'Maro Vol'], rate: 2.6, m0: 4.2, max: 7.3, w: 2.4, lab: [76, -12], pts: [[34, -24], [48, -10], [66, -7], [82, -16], [98, -14], [112, -4], [124, -26]] },
  { n: ['绕极海岭', 'Al maro de suda'], kind: 'rid', sea: ['沃尔大洋', 'Maro Vol'], rate: 2.4, m0: 4.2, max: 6.5, w: .7, lab: [-100, -60], pts: [[-180, -58], [-140, -54], [-100, -60], [-60, -56], [-30, -60], [10, -56], [50, -60], [95, -54], [138, -28]] },
];
const RAD = Math.PI / 180, RV = 7008, BV = .95;
export const km = (a, b, c, d) => { const x = Math.sin((d - b) * RAD / 2), y = Math.sin((c - a) * RAD / 2); return 2 * RV * Math.asin(Math.min(1, Math.sqrt(x * x + Math.cos(b * RAD) * Math.cos(d * RAD) * y * y))); };
export const bearing = (a, b, c, d) => { const y = Math.sin((c - a) * RAD) * Math.cos(d * RAD), x = Math.cos(b * RAD) * Math.sin(d * RAD) - Math.sin(b * RAD) * Math.cos(d * RAD) * Math.cos((c - a) * RAD); return ((Math.atan2(y, x) / RAD + 360 + 22.5) % 360) / 45 | 0; };
// 预估烈度
export const intensity = (q, d) => { const r = Math.hypot(d, Math.max(8, q.z)); return 2.2 + 1.5 * q.m - 3.4 * Math.log10(r) - .002 * r; };
function along(p, f) {
  let s = 0; const d = [];
  for (let i = 1; i < p.length; i++) d.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  s = f * d.reduce((a, b) => a + b, 0);
  for (let i = 0; i < d.length; i++) { if (s <= d[i]) { const u = s / d[i]; return [p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u]; } s -= d[i]; }
  return p[p.length - 1];
}
const segD = (x, y, a, b) => { const k = Math.cos(y * RAD), X = (b[0] - a[0]) * k, Y = b[1] - a[1], u = (x - a[0]) * k, v = y - a[1], f = Math.max(0, Math.min(1, (u * X + v * Y) / (X * X + Y * Y))); return Math.hypot(u - X * f, v - Y * f); };
const LOCK = BELTS[1].pts;
// 沉寂带两侧三度以内没有任何地震
export const silent = (x, y) => LOCK.some((p, i) => i && segD(x, y, LOCK[i - 1], p) < 3);

/* E：天气引擎；cities：[经度, 纬度]；script：剧本里的地震 */
export function network(E, cities, script = []) {
  const sea = [];
  for (const i of [0, 1, 5]) for (let k = 0; k < 12; k++) { const p = along(BELTS[i].pts, (k + .5) / 12); if (p[1] > 4) sea.push([p[0] + (i === 5 ? -1.2 : 1), p[1]]); }
  const ST = [...cities, ...sea], memo = new Map();
  const near = (x, y) => { let b = 1e9; for (const s of ST) { if (Math.abs(s[1] - y) * 122 > b) continue; const d = km(x, y, s[0], s[1]); if (d < b) b = d; } return b; };
  function add(out, q, r) { // 主震和它的余震
    q.x = (q.x + 540) % 360 - 180;
    if (Math.abs(q.y) > 85 || silent(q.x, q.y)) return;
    out.push(q);
    if (q.m < 5) return;
    const m0 = Math.max(q.bm, q.m - 3.2), top = q.m - 1.1, n = Math.round(10 ** (BV * (top - m0))), L = 10 ** (.5 * q.m - 1.85) / 122;
    const th = r() * Math.PI;
    for (let i = 0; i < n; i++) {
      const m = Math.min(top, m0 - Math.log10(1 - r()) / BV), a = (r() - .5) * L, dt = .02 * (Math.pow(1 + 20 / .02, r()) - 1);
      const e = { ...q, id: q.id + 'a' + i, t: q.t + dt, m: Math.round(m * 10) / 10, x: q.x + (a * Math.cos(th) + r.g() * L * .12) / Math.cos(q.y * RAD), y: q.y + a * Math.sin(th) + r.g() * L * .12, z: Math.max(3, Math.round(q.z + r.g() * 5)), of: q.id, js: r() - .5 };
      if (!silent(e.x, e.y)) out.push(e);
    }
  }
  function dayList(d) {
    if (memo.has(d)) return memo.get(d);
    const out = [];
    BELTS.forEach((b, bi) => {
      if (!b.rate) return;
      const r = E.rng(d * 7919 + bi * 104729 + 13);
      let n = 0; for (let p = r(), L = Math.exp(-b.rate); p > L; p *= r()) n++;
      for (let i = 0; i < n; i++) {
        const c = along(b.pts, r()), gx = r.g() * b.w, gy = r.g() * b.w, m = b.m0 - Math.log10(1 - r() * (1 - 10 ** (-BV * (b.max - b.m0)))) / BV, u = r(), z = b.kind === 'sub' ? 8 + 50 * u + (r() < .2 ? 120 * r() : 0) : b.kind === 'rid' ? 6 + 8 * u : 4 + 20 * u;
        add(out, { id: `${d}-${bi}-${i}`, t: d + r(), m: Math.round(m * 10) / 10, x: c[0] + gx / Math.cos(c[1] * RAD), y: c[1] + gy, z: Math.round(z), b: bi, bm: b.m0, js: r() - .5 }, r);
      }
    });
    const seen = out.filter((q) => q.m >= 4.5 || q.m >= 2 + Math.min(2.5, near(q.x, q.y) / 420));
    memo.set(d, seen);
    return seen;
  }
  const told = [];
  script.forEach((s, i) => {
    const r = E.rng(4242 + i * 31), o = [], [y, mo, d, h = 0, mi = 0] = s.at;
    const t = E.dateToDay(y, mo, d) + (h + mi / 60) / 28, b = s.belt ?? 0;
    const q = { id: 's' + i, t, m: s.mag, x: s.lon, y: s.lat, z: s.depth ?? 15, b, bm: 2.5, js: 0, name: s.name };
    add(o, q, r);
    if (!o.length) o.push(q); // 剧本可以打破沉寂
    told.push(...o);
  });
  return {
    ST, land: cities.length,
    list(a, z) { const o = []; for (let d = Math.floor(a) - 20; d <= z; d++) for (const q of dayList(d)) if (q.t >= a && q.t <= z) o.push(q); for (const q of told) if (q.t >= a && q.t <= z) o.push(q); return o.sort((p, q) => q.t - p.t); },
  };
}
