// 气压场、锋面、海区、山地与道路的计算。只依赖天气引擎给出的形势，结果和预报一致。
const exp = Math.exp, sq = (v) => v * v;
export function pressure(E, M, q) {
  const { lat, lon } = q;
  let p = 1012 + 6 * exp(-sq((lat - 30) / 12)) - 8 * exp(-sq((lat - 62) / 12)) + (12 * M.w - 6) * exp(-sq((lat - 45) / 15) - sq((lon + 82) / 34));
  for (const s of M.list) {
    if (s.k === 'ex' || s.k === 'tc') p -= s.A * exp(-(sq((lon - s.lon) * s.cl) + sq(lat - s.lat)) / (2 * s.rad * s.rad));
    else p += s.A * (s.k === 'co' ? 1.3 : .9) * exp(-sq((lon - s.lon) / s.rx) - sq((lat - s.lat) / s.ry));
  }
  for (const e of M.wv) { const w = E.wave(e, q, M.t); if (w) p -= w.dT * .75; }
  return p;
}
// 等值线：返回折线
export function contour(g, W, H, v) {
  const adj = new Map(), pt = new Map(), key = (x, y, e) => e === 0 ? 2 * (y * W + x) : e === 1 ? 2 * (y * W + x + 1) + 1 : e === 2 ? 2 * ((y + 1) * W + x) : 2 * (y * W + x) + 1;
  const T = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[0, 1]], 5: [[3, 0], [2, 1]], 6: [[0, 2]], 7: [[3, 0]], 8: [[3, 0]], 9: [[0, 2]], 10: [[0, 1], [3, 2]], 11: [[0, 1]], 12: [[3, 1]], 13: [[2, 1]], 14: [[3, 2]] };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    const a = g[y * W + x], b = g[y * W + x + 1], c = g[(y + 1) * W + x + 1], d = g[(y + 1) * W + x], k = (a > v ? 8 : 0) | (b > v ? 4 : 0) | (c > v ? 2 : 0) | (d > v ? 1 : 0), f = (m, n) => (v - m) / (n - m);
    for (const [s, e] of T[k] || []) { const ks = [s, e].map((z) => { const id = key(x, y, z); if (!pt.has(id)) { pt.set(id, z === 0 ? [x + f(a, b), y] : z === 1 ? [x + 1, y + f(b, c)] : z === 2 ? [x + f(d, c), y + 1] : [x, y + f(a, d)]); adj.set(id, []); } return id; }); adj.get(ks[0]).push(ks[1]); adj.get(ks[1]).push(ks[0]); }
  }
  const out = [], seen = new Set(), go = (s) => { const r = []; let p = s; while (p !== undefined && !seen.has(p)) { seen.add(p); r.push(pt.get(p)); p = adj.get(p).find((z) => !seen.has(z)); } return r; };
  for (const [s, n] of adj) if (n.length === 1 && !seen.has(s)) out.push(go(s));
  for (const s of adj.keys()) if (!seen.has(s)) { const r = go(s); r.push(r[0]); out.push(r); }
  return out.filter((r) => r.length > 4);
}
// 气旋的冷锋与暖锋，与雨带走同一条螺线
export function fronts(s) {
  if (s.k !== 'ex' || s.A < 9) return [];
  const sc = s.rad / 5.6, len = Math.min(1, s.A / 26), line = (a, b, r1) => { const o = []; for (let r = 75; r <= 75 + (r1 - 75) * len; r += 12) { const th = a + s.rot - b * Math.log(r / 60), h = (r - 1) * sc; o.push([s.px + 1.25 * h * Math.cos(th), s.py - h * Math.sin(th)]); } return o; };
  return [{ k: 'c', p: line(.45, 1.12, 400) }, { k: 'w', p: line(.55, .28, 300) }];
}
/* ---------- 道路 ---------- */
export function roadLevel(d) { // 一天的小结 → 等级与原因
  const r = [[d.cm >= 36 ? 3 : d.cm >= 18 ? 2 : d.cm >= 5 ? 1 : 0, '积雪'], [d.lv >= 11 ? 3 : d.lv >= 9 ? 2 : d.lv >= 7 ? 1 : 0, '横风'], [d.dust > 2.6 ? 3 : d.dust > 1.8 ? 2 : d.dust > 1 ? 1 : 0, '沙尘'], [d.fog > .8 ? 2 : d.fog > .55 ? 1 : 0, '大雾'], [d.lo < -44 ? 2 : d.lo < -36 ? 1 : 0, '严寒'], [d.mm - d.cm >= 100 ? 2 : d.mm - d.cm >= 50 ? 1 : 0, '暴雨'], [d.lo < 0 && d.mm > 1 ? 1 : 0, '结冰']];
  if (d.cm >= 10 && d.lv >= 8) r.push([Math.min(3, r[0][0] + 1), '吹雪']);
  r.sort((a, b) => b[0] - a[0]);
  return { l: r[0][0], why: r[0][0] ? r[0][1] : '' };
}
/* ---------- 海区：[中文, 阿特利尔语, 取样点, 多边形, 浪的折减] ---------- */
export const SEAS = [
  ['极北海', 'Maro de Norka', [1150, 60], [[900, -50], [1980, -50], [1980, 440], [900, 440]], 1],
  ['诺尔海', 'Maro Nol', [560, 220], [[150, -50], [900, -50], [900, 540], [660, 540], [430, 420], [150, 400]], 1],
  ['特雷尔湾', 'Gulfa Trel', [520, 462], [[430, 420], [660, 440], [760, 520], [560, 580], [450, 530]], .55],
  ['叙拉古湾', 'Gulfa Syrakuse', [330, 500], [[150, 400], [430, 420], [450, 530], [560, 620], [150, 620]], .9],
  ['西洋', 'Maro de Vespa', [200, 680], [[150, 620], [560, 620], [400, 820], [150, 820]], 1],
  ['海沟海', 'Marofunda', [165, 930], [[150, 820], [400, 820], [400, 1322], [150, 1322]], 1],
  ['穆恩海', 'Maro Murn', [2080, 260], [[1980, -50], [2510, -50], [2510, 430], [2510, 470], [1700, 470], [1980, 400]], .9],
  ['瓦恩海', 'Maro Varn', [2190, 570], [[1980, 430], [2510, 430], [2510, 690], [1900, 690]], .85],
  ['凯恩斯海', 'Maro Cairns', [2300, 780], [[1900, 690], [2510, 690], [2510, 880], [1900, 880]], .85],
  ['群岛海', 'Maro de Islas', [2260, 960], [[1900, 880], [2510, 880], [2510, 1322], [2080, 1322], [2080, 960], [1900, 960]], .8],
  ['图尔海', 'Maro Tul', [1960, 1120], [[1400, 960], [2080, 960], [2080, 1322], [1400, 1322]], .8],
];
export const seaHeight = (sp, k) => .016 * sp * sp * k + .4;
/* ---------- 山地：[中文, 阿特利尔语, x, y, 取样点海拔, 各层海拔] ---------- */
export const HILLS = [
  ['卡尔罗斯山', 'Karlos', 1171, 801, 5840, [4000, 6000, 8000, 9438], [1140, 835]],
  ['温尔斯特山地', 'Al gorkas de Wennerster', 1230, 742, 4710, [3000, 4000, 5000], [1345, 735]],
  ['赫尔弗恩山地', 'Al gorkas de Helvurn', 1061, 566, 4144, [2500, 3500, 4500], [1085, 560]],
  ['斯隆达克山地', 'Al gorkas de Throndak', 1053, 440, 3486, [2000, 3000, 4000]],
  ['北境山地', 'Al gorkas de norka', 1000, 338, 3660, [2000, 3000, 4000]],
  ['弗罗斯特韦尔山地', 'Al gorkas de Frostvell', 1304, 470, 2015, [1000, 1800, 2600], [1285, 440]],
  ['格里姆霍尔德山地', 'Al gorkas de Grimhold', 1518, 470, 1930, [1000, 1800, 2600], [1560, 480]],
  ['杜恩菲尔山地', 'Al gorkas de Durnfel', 1628, 772, 1757, [1000, 1600, 2200]],
  ['托尔斯克山地', 'Al gorkas de Torsk', 928, 661, 1893, [1000, 1600, 2200], [895, 680]],
];
export const lapse = (T, h0, h) => T - 6.5 * (h - h0) / 1000;
export const chill = (T, sp) => { const v = sp * 3.6; return T > 8 || v < 5 ? T : 13.12 + .6215 * T - 11.37 * Math.pow(v, .16) + .3965 * T * Math.pow(v, .16); };
export function avalanche(n72, pack, d) { // 三天新雪、积雪总量（厘米）、当天小结
  if (pack < 12) return 1;
  let a = n72 >= 90 ? 5 : n72 >= 55 ? 4 : n72 >= 28 ? 3 : n72 >= 10 ? 2 : 1;
  if (d.lv >= 8 && n72 >= 10) a++;
  if (d.hi > 1) a++;
  return Math.min(5, a);
}
/* ---------- 风暴命名：每年 9 月 1 日从头开始 ---------- */
export const NAMES = [['阿尔玛', 'Alma'], ['布兰', 'Bran'], ['卡维娜', 'Kavena'], ['多林', 'Dorin'], ['埃斯拉', 'Esira'], ['费文', 'Fervin'], ['格蕾拉', 'Grela'], ['霍尔特', 'Holt'], ['伊莎', 'Isa'], ['约雷娜', 'Jorena'], ['洛林', 'Lorin'], ['梅薇', 'Meve'], ['诺德', 'Nord'], ['奥尔文', 'Orvin'], ['佩拉', 'Pela'], ['蕾维', 'Reve'], ['索恩', 'Sorn'], ['蒂拉', 'Tira'], ['乌夫', 'Uff'], ['维尔娜', 'Verna'], ['温', 'Wyn'], ['伊薇', 'Yeva'], ['佐尔', 'Zor']];
export function season(E, t) {
  const a = E.dayToDate(Math.floor(t)), y = a.m >= 9 ? a.y : a.y - 1;
  return E.storms(E.dateToDay(y, 9, 1), E.dateToDay(y + 1, 9, 1)).map((s, i) => ({ ...s, n: NAMES[i % NAMES.length] }));
}
