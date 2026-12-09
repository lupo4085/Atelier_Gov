// 国家铁路的线路与时刻表。交通局也从这里读取线路。
import { BRANCH, ROAD_ONLY } from './branch.js?v=tps0ln';
export { ROAD_ONLY };
const H = (a, z, s) => { const o = []; for (let h = a; h <= z; h += s) o.push(h); return o; };
export const LINES = [
  { id: 'sm', c: '#012269', n: ['叙拉古–米斯特干线', 'Fernikvera Syrakuse – Mist'], st: '叙拉古 特米尔 吕斯哈恩 塔尔哈恩 博落格 多尔斯泰 埃尔登 托尔斯克 诺德菲尔 伊斯克达尔 诺德斯特 温尔斯特 斯滕基恩 格里德霍尔德 托尔基恩 赫尔霍尔德 切尔 米斯特', hrs: 19, runs: [['M', 1, [8, 10, 14, 18, 22, 26, 6], 0, 17], ['M', 101, H(5, 25, 4), 0, 11], ['M', 708, [7, 12, 16, 20, 23, 26].map((h) => h + 1 / 6), 0, 6], ['M', 301, H(7, 23, 4), 11, 17]] },
  { id: 'wc', c: '#00A8F3', n: ['西海岸干线', 'Fernikvera de Vespa'], st: '维尔米斯 奥斯特哈恩 加尔沃恩 安瑟尔姆 叙拉古 法尔盖特 特雷尔汗 诺尔克雷斯特 吕斯克雷斯特 温德拉斯', v: 400, runs: [['M', 401, H(6, 24, 3), 0, 9], ['M', 451, H(7.5, 25.5, 3), 3, 7]] },
  { id: 'sr', c: '#D3432E', n: ['南方快速', 'Fernikvera Roka de Suda'], st: '埃尔登 格洛博 伊尔德斯泰 卡尔德伦 诺德罗克 布伦霍尔特', v: 420, runs: [['M', 501, H(6.25, 24.25, 3), 0, 5]] },
  { id: 'ml', c: '#2E8B57', n: ['中部平原线', 'Fernikvera de Vildra'], st: '温尔斯特 林菲尔 斯滕斯特 安可米 赫恩阿里斯 西尔肯 图尔梅克', v: 380, runs: [['M', 601, H(6.5, 24.5, 3), 0, 6]] },
  { id: 'nl', c: '#7A4FA3', n: ['北方高原线', 'Fernikvera de Norka'], st: '温尔斯特 维尔斯克 弗罗斯特韦尔 格里姆霍尔德 伊斯克莫', v: 300, runs: [['R', 11, H(7, 23, 4), 0, 4]] },
  { id: 'ed', c: '#C77700', n: ['东部荒漠线', 'Fernikvera de Duna'], st: '米斯特 克雷夫达尔 赫恩凯斯 敦洛克 佐尔达尔 米尔凯恩斯', v: 400, runs: [['M', 801, H(6.75, 24.75, 3), 0, 5]] },
  { id: 'ec', c: '#0E8C8C', n: ['东部沿海线', 'Fernikvera de Orta'], st: '西尔哈尔德 佐尔瓦恩 奥斯特瓦恩 凯什达尔 米尔凯恩斯 佐尔洛克 纳尔凯斯', v: 380, runs: [['M', 901, H(6, 24, 3), 0, 6]] },
  { id: 'sy', c: '#E0559A', n: ['叙拉古都会区线', 'Fernikvera de Ronda Syrakuse'], st: '法尔哈恩 多尔克雷斯特 叙拉古 奥斯特沃恩 安瑟尔姆', v: 260, commuter: 1, runs: [['C', 1, H(5, 27, 1), 0, 4]] },
  // 区域线（R 字头）：由公路网推出，见 rail/branch.js
  ...BRANCH.map((b) => ({ id: b.id, c: '#5E6B7B', n: b.n, st: b.st, v: b.v, r: 1, g: b.g, runs: [['R', b.n0, H(6, 24, b.step), 0, b.st.split(' ').length - 1]] })),
].map((l) => ({ ...l, st: l.st.split(' ') }));
export const TRUNK = LINES.filter((l) => !l.r), REGIONAL = LINES.filter((l) => l.r);
export const KM = 8.3;
export function network(E, B) {
  const ix = new Map(B.c.map((c, i) => [c[0], i])), S = [...new Set(LINES.flatMap((l) => l.st))], T = [];
  const D = (a, b) => { const p = B.c[ix.get(a)], q = B.c[ix.get(b)]; return Math.hypot(p[4] - q[4], p[5] - q[5]) * KM; };
  for (const l of LINES) {
    l.seg = l.st.slice(1).map((x, i) => D(l.st[i], x));
    const stop = .05, sum = l.seg.reduce((a, b) => a + b, 0), v = l.hrs ? sum / (l.hrs - stop * (l.st.length - 2)) : l.v;
    for (const [pre, n0, deps, a, z] of l.runs) deps.forEach((h0, j) => [0, 1].forEach((rev) => {
      const ids = []; for (let i = a; i <= z; i++) ids.push(i); if (rev) ids.reverse();
      let t = h0 + (rev && l.commuter ? .5 : 0); const st = ids.map((i, k) => { if (k) t += l.seg[Math.min(i, ids[k - 1])] / v; const ar = t, last = k === ids.length - 1; if (k && !last) t += stop; return { s: l.st[i], ar, de: t }; });
      T.push({ id: `${l.id}${n0}-${j}-${rev}`, l, no: `${pre} ${n0 + j * 2 + (n0 === 708 ? -rev : rev)}`, st });
    }));
  }
  const seed = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const plat = (run, s) => 1 + seed(run.l.id + s + (run.id.endsWith('1') ? 'b' : 'a') + run.no[0]) % (s === '叙拉古' ? 16 : ['温尔斯特', '米斯特', '埃尔登', '米尔凯恩斯'].includes(s) ? 10 : 4);
  const kms = (stops) => stops.slice(1).reduce((a, x, i) => a + D(stops[i], x), 0);
  return { S, T, D, ix, plat, seed, kms };
}
export const fare = (km) => Math.round((2 + Math.sqrt(km) * .48727) * 2) / 2;
// 天气对线路的影响：0 正常，1 可能晚点，2 减速，3 停运
export const wx = (o) => o.cm >= 34 || o.lv >= 11 ? [3, o.cm >= 34 ? 'snow' : 'wind'] : o.cm >= 15 || o.lv >= 9 ? [2, o.cm >= 15 ? 'snow' : 'wind'] : o.lo <= -40 ? [1, 'cold'] : [0, ''];
export const noTrain = (a) => a.m === 12 && a.d === 18;
