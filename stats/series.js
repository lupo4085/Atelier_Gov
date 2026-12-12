// 国家统计办公室（Numerofra）：全站数据的源头。别的网站（国家银行等）要用统计数字，都从这里取。
// 每个指标是一串按期排列的数：AG 2093 年的数是定好的表；之后由模型按期推下去（趋势 + 由编号散列得到的小幅波动），
// 所以网站时间往前走，新的数会在发布日自动出现，任何人看到的都一样。
// 发布规则：每个指标有固定的发布日，当天 09:30（民用时）发布；国内生产总值先发初步估计，三个月后发修订值。
// 兰德政府时期（AG 2083–2092）的数据：未经核实的一律不发布；核实过的只发布核实过的那几项（见 LANDE）。
// 新定的数字（待作者审定）：人口、就业率、平均月薪、增长率等，见 CHANGELOG。

const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const noise = (k) => (hash(k) % 2001) / 1000 - 1; // −1 到 1
const r1 = (x) => Math.round(x * 10) / 10;
export const REL_HOUR = 9.5;

/* ---------- 期 ---------- */
// 月：t = (年 − 2093) × 12 + (月 − 1)；季：k = (年 − 2093) × 4 + (季 − 1)
export const mT = (y, m) => (y - 2093) * 12 + m - 1;
export const tM = (t) => [2093 + Math.floor(t / 12), (t % 12 + 12) % 12 + 1];
export const qK = (y, q) => (y - 2093) * 4 + q - 1;
export const kQ = (k) => [2093 + Math.floor(k / 4), (k % 4 + 4) % 4 + 1];

/* ---------- 指标 ---------- */
const CPI93 = [14.8, 14.1, 13.2, 12.6, 11.9, 11.0, 10.4, 9.8, 9.3, 8.8, 8.4, 8.1];
const memo = {};
const iter = (id, start, f) => (t) => { const a = memo[id] || (memo[id] = [...start]); while (a.length <= t) a.push(f(a[a.length - 1], a.length)); return a[t]; };
// 消费物价同比涨幅：向 3% 的目标回落，每月有小幅波动
export const cpi = iter('cpi', CPI93, (x, t) => r1(3 + (x - 3) * 0.92 + 0.25 * noise('cpi' + t)));
// 国内生产总值环比实际增长（%）：战后先跌后升
const GDP93 = [-1.4, 0.3, 0.8, 1.1];
export const gdp = (k) => k < 4 ? GDP93[k] : r1(0.55 + 0.6 * Math.pow(0.85, k - 3) + 0.25 * noise('gdp' + k));
export const gdpFirst = (k) => r1(gdp(k) + 0.2 * noise('gdp1' + k));
// 就业率：20 至 90 岁居民中有工作的比例（%）。基本生活保障让人不必为生存工作，所以不按「失业率」统计
export const emp = (t) => r1(72.0 - (72.0 - 63.4) * Math.pow(0.9, t) + 0.15 * noise('emp' + t));
// 在市议会登记求职的人数（万人）
export const seek = (t) => Math.round(240 + (640 - 240) * Math.pow(0.9, t) + 6 * noise('seek' + t));
// 平均月薪（税前，镑）
export const earn = (t) => Math.round(2860 * Math.pow(1.0042, t) * (1 + 0.003 * noise('earn' + t)));
export const earnYoY = (t) => r1((earn(t) / earn(t - 12) - 1) * 100);
// 人口：AG 2093 年普查（标准时点 6 月 1 日）；之后每年 6 月 1 日的估计数，年增长约 0.6%
export const POP93 = 131284600;
export const pop = (y) => y <= 2093 ? POP93 : Math.round(pop(y - 1) * (1 + 0.006 + 0.0015 * noise('pop' + y)) / 100) * 100;

// 基本生活保障配额（《基本生活保障法》：数量每年由本办公室核定，在联邦公报上公布）
// 食物：每人每月若干镑的额度，任何食品店都能用；每年按上一年 11 月的消费物价涨幅调整，取整到 5 镑；未行冠礼年龄者为成人的六成。
// 用电：每户每月 240 千瓦时，另按户内人数每人 60 千瓦时。供暖：每户按 70 平方米计，常年月平均气温每低于 18°C 一度，每平方米每日 0.12 千瓦时。
// 住所：一人 30 平方米，每多一人加 12 平方米，冬季室内不低于 18°C。AG 2093 年的配额是本办公室成立后临时核定的。
const r5 = (x) => Math.round(x / 5) * 5;
export const quota = (y) => {
  const food = y <= 2093 ? 260 : r5(quota(y - 1).food * (1 + cpi(mT(y - 1, 11)) / 100));
  return { y, food, child: r5(food * 0.6), elec: 240, per: 60, area: 70, k: 0.12, base: 18, room1: 30, roomN: 12, temp: 18, idx: y <= 2093 ? null : cpi(mT(y - 1, 11)) };
};
export const heat = (q, tm) => Math.round(q.area * 26 * Math.max(0, q.base - tm) * q.k / 50) * 50;

/* ---------- 发布日 ---------- */
// 返回 [年, 月, 日]；修订值另算
const nextM = (y, m, k = 1) => { const t = mT(y, m) + k; return tM(t); };
export const RULE = {
  cpi: (t) => { const [y, m] = tM(t + 1); return [y, m, 6]; },
  labour: (t) => { const [y, m] = tM(t + 1); return [y, m, 13]; },
  gdp: (k) => { const [y, q] = kQ(k), [yy, mm] = nextM(y, q * 3, 2); return [yy, mm, 26]; },
  gdpRev: (k) => { const [y, q] = kQ(k), [yy, mm] = nextM(y, q * 3, 5); return [yy, mm, 26]; },
  climate: (t) => { const [y, m] = tM(t + 1); return [y, m, 3]; },
  energy: (t) => { const [y, m] = tM(t + 1); return [y, m, 9]; },
  pop: (y) => y === 2093 ? [2093, 11, 13] : [y + 1, 6, 13],
  quota: (y) => y <= 2093 ? [2092, 12, 20] : [y - 1, 12, 13],
};
// 指标说明：id、名称、单位、频率、发布规则、最早一期
export const IND = {
  cpi: { n: ['消费物价指数', 'Al gral de al kostas de vivral'], u: '%', d: ['同比涨幅：与上一年同月相比', 'Kve al kostas kavo monta en un kavora'], f: 'm', rule: 'cpi', t0: 0, topic: 'econ' },
  gdp: { n: ['国内生产总值', 'Al pagal soma de al merkatal'], u: '%', d: ['环比实际增长：与上一季度相比，扣除物价变化', 'Kve olu kavo monta de al karima ante, sina al kostamonta'], f: 'q', rule: 'gdp', t0: 0, topic: 'econ' },
  emp: { n: ['就业率', 'Al kinas ke obra'], u: '%', d: ['20 至 90 岁居民中有工作的比例', 'Al parta de al melasidons de 20 vi 90 kavoras ke obra'], f: 'm', rule: 'labour', t0: 0, topic: 'work' },
  seek: { n: ['登记求职人数', 'Al kinas ke viski obra'], u: ['万人', '×10 000'], d: ['在市议会登记、正在找工作的人数', 'Al kinas ke kavo registra en al konsil de urba ko kasta viski obra'], f: 'm', rule: 'labour', t0: 0, topic: 'work' },
  earn: { n: ['平均月薪', 'Al pagal de obra egal'], u: ['镑', 'pagals'], d: ['全职雇员的税前月薪', 'Al pagal de un kama, ante al fiskal, de al kinas ke obra al soma kara'], f: 'm', rule: 'labour', t0: 0, topic: 'work' },
  pop: { n: ['人口', 'Al melasidons'], u: ['人', 'kinas'], d: ['每年 6 月 1 日的常住人口；AG 2093 年为普查数', 'Al melasidons en 1 de Sekkama; 2093 esta al numra de al kinanumral'], f: 'y', rule: 'pop', t0: 2093, topic: 'people' },
  climate: { n: ['气温距平', 'Al termanta ko al karimal'], u: '°C', d: ['全国月平均气温与常年同月相比', 'Al termanta egal de al kama, mora o meno pra al karimal'], f: 'm', rule: 'climate', t0: 11, topic: 'env' },
  quota: { n: ['基本生活保障配额', 'Al porsas de al vivral'], u: ['镑', 'pagals'], d: ['每年核定的能源、食物与住所配额；这里的数字是每人每月的食物配额', 'Al porsas de elektro, de gara ko de mela de al soma kavora; ta numra esta al porsa de gara de un kina en un kama'], f: 'y', rule: 'quota', t0: 2093, topic: 'life' },
  energy: { n: ['停电与寒潮', 'Al elektromerkals ko al fromatorvas'], u: '', d: ['每月的停电次数、停电时长与寒潮次数', 'Al elektromerkals, sev karas, ko al fromatorvas en al kama'], f: 'm', rule: 'energy', t0: 11, topic: 'env' },
};
export const TOPIC = {
  econ: [['经济与物价', 'Al merkatal ko al kostas'], ['cpi', 'gdp']],
  work: [['劳动与收入', 'Al obra ko al pagal'], ['emp', 'seek', 'earn']],
  people: [['人口与普查', 'Al melasidons ko al kinanumral'], ['pop']],
  env: [['能源与气候', 'Al elektra ko al seiral'], ['climate', 'energy']],
  life: [['生活保障', 'Al vivral'], ['quota']],
};

/* ---------- 兰德政府时期 ---------- */
// 核实过的才发布。人口：AG 2080 年普查是共和国时期做的，原始表册保存完整，已核实。
// 兰德政府 AG 2083–2092 年公布的物价、增长、就业和人口数字，与银行流水、电网负荷和配给记录对不上，不予发布。
export const LANDE = {
  pop: [[2080, 138920400, ['AG 2080 年普查（共和国时期），原始表册已核实', 'Al kinanumral de 2080; vira kavo miri al tormas']]],
  note: ['兰德政府时期（AG 2083–2092）公布的统计，与银行流水、电网负荷和配给记录对不上。本办公室只发布核实过的部分；其余不予发布，也不作估算。', 'Al numras ke al nalgov kavo publiko de 2083 vi 2092 ni esta egal ko al arkivas de al trezoras, de al elektral ko de al gara. Vira publiko sola kve vira kavo miri; vira ni publiko al altrik numras.'],
};

/* ---------- 读数 ---------- */
// 某指标在 now（日数 + 小时）时已发布的各期；返回 [{ p, v, rel, rev }]
export function released(id, E, now) {
  const T0 = now.day + now.hour / 28, I = IND[id], out = [];
  const at = (a) => E.dateToDay(a[0], a[1], a[2]) + REL_HOUR / 28;
  if (I.f === 'm' && id !== 'climate' && id !== 'energy') {
    for (let t = I.t0; ; t++) { const r = at(RULE[I.rule](t)); if (r > T0) break; out.push({ p: tM(t), v: VAL[id](t), rel: r }); }
  } else if (I.f === 'q') {
    for (let k = I.t0; ; k++) { const r = at(RULE.gdp(k)); if (r > T0) break; const rv = at(RULE.gdpRev(k)) <= T0; out.push({ p: kQ(k), v: rv ? gdp(k) : gdpFirst(k), rel: r, first: !rv, firstV: gdpFirst(k) }); }
  } else if (I.f === 'y') {
    for (let y = I.t0; ; y++) { const r = at(RULE[I.rule](y)); if (r > T0) break; out.push({ p: [y], v: id === 'quota' ? quota(y).food : pop(y), rel: r }); }
  }
  return out;
}
const VAL = { cpi, emp, seek, earn };
// 某指标下一次发布的日子
export function nextRelease(id, E, now) {
  const T0 = now.day + now.hour / 28, I = IND[id], at = (a) => E.dateToDay(a[0], a[1], a[2]) + REL_HOUR / 28;
  if (I.f === 'q') { for (let k = 0; k < 400; k++) { for (const [rr, w] of [[RULE.gdp(k), 0], [RULE.gdpRev(k), 1]]) if (at(rr) > T0) return { d: rr, p: kQ(k), rev: w }; } }
  if (I.f === 'y') { for (let y = I.t0; y < I.t0 + 200; y++) if (at(RULE[I.rule](y)) > T0) return { d: RULE[I.rule](y), p: [y] }; }
  for (let t = I.t0; t < 4000; t++) { const rr = RULE[I.rule](t); if (at(rr) > T0) return { d: rr, p: tM(t) }; }
  return null;
}
// 发布日历：from 到 to（日数）之间的各项发布
export function calendar(E, from, to) {
  const out = [], push = (id, d, p, x = {}) => { const n = E.dateToDay(d[0], d[1], d[2]); if (n >= from && n <= to) out.push({ id, d, n, p, ...x }); };
  const [y0] = [E.dayToDate(from).y];
  for (let t = mT(y0 - 1, 1); t < mT(y0 + 2, 1); t++) {
    if (t < 0) continue;
    push('cpi', RULE.cpi(t), tM(t)); push('labour', RULE.labour(t), tM(t));
    if (t >= 11) { push('climate', RULE.climate(t), tM(t)); push('energy', RULE.energy(t), tM(t)); }
  }
  for (let k = 0; k < (y0 - 2093 + 3) * 4; k++) { push('gdp', RULE.gdp(k), kQ(k)); push('gdp', RULE.gdpRev(k), kQ(k), { rev: 1 }); }
  for (let y = 2093; y < y0 + 3; y++) { push('pop', RULE.pop(y), [y]); push('quota', RULE.quota(y), [y]); }
  for (const s of SPECIAL) push(s.id, s.d, null, { t: s.t });
  return out.sort((a, b) => a.n - b.n);
}
// 不按期的专项发布
export const SPECIAL = [
  { id: 'census2', d: [2094, 3, 13], t: ['AG 2093 年普查：第二批结果（各省年龄与家庭结构）', 'Al kinanumral de 2093: al numras de al kantras (kavoras ko dorvas)'] },
  { id: 'fiscal', d: [2094, 6, 13], t: ['首份《财政收支透明度报告》（AG 2093 财政年度）', 'Al torma primik de al pagal de fiskal de al Goverkorpa (al kavora 2093)'] },
];
export const CAL_N = { cpi: ['消费物价', 'Al kostas de vivral'], labour: ['劳动力市场：就业、求职与月薪', 'Al obra: al kinas ke obra, ke viski obra, ko al pagal'], gdp: ['国内生产总值', 'Al pagal soma de al merkatal'], climate: ['气候月报', 'Al seiral de al kama'], energy: ['能源月报：停电与寒潮', 'Al elektromerkals ko al fromatorvas'], pop: ['人口', 'Al melasidons'], quota: ['基本生活保障配额核定', 'Al porsas de al vivral'] };
