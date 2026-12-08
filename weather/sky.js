// 恒星活动、极光、月相与潮汐。和天气一样按沃尔时间推算，所有人看到同样的结果。
const PI2 = Math.PI * 2, RAD = Math.PI / 180, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// 磁极偏向阿特利尔：北纬 81 度，西经 90 度
export const POLE = [-90, 81];
export const magLat = (lon, lat) => Math.asin(clamp(Math.sin(lat * RAD) * Math.sin(POLE[1] * RAD) + Math.cos(lat * RAD) * Math.cos(POLE[1] * RAD) * Math.cos((lon - POLE[0]) * RAD), -1, 1)) / RAD;
// 极光带：磁暴越强越往南。lo、hi 是头顶能看到的范围，see 是能望见的南界
export const oval = (kp) => { const lo = 66 - 2 * kp; return { lo, hi: lo + 5 + 1.3 * kp, see: lo - 4 - .75 * kp }; };
export function view(kp, ml) { const o = oval(kp); return ml >= o.lo && ml <= o.hi ? 1 : ml < o.lo ? clamp((ml - o.see) / (o.lo - o.see), 0, 1) : clamp(1 - (ml - o.hi) / 9, 0, 1); }

/* ---------- 月亮：26 天一圆 ---------- */
export const moonAge = (t) => ((t % 26) + 26) % 26; // 0 新月，13 满月
export const moonLit = (t) => .5 - .5 * Math.cos(PI2 * moonAge(t) / 26);
export const moonUp = (t) => Math.cos(PI2 * (t - .5 - t / 26)) > 0;

/* ---------- 恒星活动与磁暴 ---------- */
export function star(E, script = []) {
  // 11.2 年周期，上一个极小年约在 AG 2090 年
  const cycle = (t) => { const a = E.dayToDate(Math.floor(t)); return .5 - .5 * Math.cos(PI2 * (a.y + a.doy / 312 - 2090.3) / 11.2); };
  const memo = new Map();
  function shots(d) {
    if (memo.has(d)) return memo.get(d);
    const r = E.rng(d * 6151 + 77), o = [];
    if (r() < .06 + .28 * cycle(d)) o.push({ t: d + r(), tr: 1.4 + 1.5 * r(), k: Math.min(8.2, 4.2 - 1.2 * Math.log(1 - r())), dur: .5 + .6 * r(), jk: r.g(), jt: r.g() });
    memo.set(d, o);
    return o;
  }
  const told = script.map((s) => { const [y, m, d, h = 0] = s.at; return { t: E.dateToDay(y, m, d) + h / 28 - 2.3, tr: 2.3, k: s.kp, dur: s.dur || 1.4, jk: -.8, jt: 0 }; });
  const all = (a, z) => { const o = [...told]; for (let d = Math.floor(a); d <= z; d++) o.push(...shots(d)); return o; };
  // 磁情指数 0–9。给出 issue 时，只用那一刻已经看到的爆发，路上的还有误差
  function kp(t, issue = t) {
    const a = cycle(t), ph = ((t + 5) / 23.1) % 1, st = (c, w) => Math.exp(-(((ph - c) / w) ** 2));
    let v = .9 + .9 * a + .7 * Math.sin(t * 5.1 + Math.sin(t * 1.7) * 2) * Math.sin(t * .61 + 1) + 2.2 * st(.3, .05) + 1.5 * st(.72, .04) + .5 * Math.sin(t * 17.3) * Math.sin(t * 3.9);
    for (const s of all(t - 6, t)) {
      if (s.t > issue) continue;
      let arr = s.t + s.tr, k = s.k;
      if (arr > issue) { const lead = arr - issue; arr += s.jt * .07 * lead; k = clamp(k + s.jk * .35 * lead, 3, 9); }
      const x = (t - arr) / s.dur;
      if (x > 0) v = Math.max(v, k * Math.min(1, x / .1) * Math.exp(-Math.max(0, x - .7) * .9));
    }
    return clamp(v, 0, 9);
  }
  // 未来三天里最强的一段
  function storm(now) {
    let peak = 0, pt = 0, a = null, z = null;
    for (let t = now; t < now + 3.2; t += 1 / 28) { const v = kp(t, now); if (v > peak) { peak = v; pt = t; } if (v >= 5) { a ??= t; z = t; } }
    return { peak, pt, a, z, l: peak >= 8.6 ? 4 : peak >= 7.4 ? 3 : peak >= 6.4 ? 2 : 0 };
  }
  return { cycle, kp, storm };
}

/* ---------- 潮汐 ---------- */
// [城市, 大洋（0 沃尔大洋，1 阿特利尔洋）, 海的方向（八方位）, 港湾收窄程度]
export const PORTS = [['叙拉古', 0, 6, .7], ['多尔克雷斯特', 0, 6, .67], ['特雷尔汗', 0, 1, .75], ['安瑟尔姆', 0, 7, .6], ['科尔斯泰', 0, 7, .52], ['维尔米斯', 0, 6, .57], ['西尔哈尔德', 1, 1, .69], ['佐尔瓦恩', 1, 2, .59], ['奥斯特瓦恩', 1, 2, .61], ['凯什达尔', 1, 1, .61], ['克雷夫肯', 1, 2, .68], ['佐尔洛克', 1, 5, .43], ['纳尔凯斯', 1, 4, .62], ['沃尔克达尔', 1, 5, .59], ['德拉斯洛克', 1, 6, .67], ['奥斯特肯', 1, 1, .52]];
export function port(p, y) {
  const A = (p[1] ? .55 : 1.25) * (.5 + p[3]), g = PI2 * ((p[1] ? 2 + (y - 390) * 8.3 / 790 : 4 + (800 - y) * 8.3 / 790) / 14);
  // 沃尔的太阳潮有月亮潮的六成，所以大潮很大，小潮很小
  const at = (t) => { const ms = PI2 * (t - .5 - t / 26), ss = PI2 * (t - .5); return 1.9 * A + A * Math.cos(2 * ms - g) + .62 * A * Math.cos(2 * ss - g) + .22 * A * Math.cos(ms - g / 2) * Math.sin(PI2 * t / 24); };
  function turns(a, z) { // 高潮与低潮
    const o = [], s = 1 / 168;
    for (let k = Math.ceil(a / s); k * s < z; k++) { const t = k * s + 1e-7; const u = at(t - s), v = at(t), w = at(t + s); if (v > u && v >= w) o.push({ t, h: v, hi: 1 }); else if (v < u && v <= w) o.push({ t, h: v, hi: 0 }); }
    return o;
  }
  return { A, at, turns, spring: 1.9 * A + 1.62 * A, dir: p[2] };
}
// 向岸的风把水推高
export const surge = (p, sp, dir) => { const k = Math.cos((dir - p.dir) * Math.PI / 4); return k > 0 ? .0015 * k * sp * sp : 0; };
