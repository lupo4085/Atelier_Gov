// 国家统计办公室：由 GitHub Actions 每小时运行（跟在天气发布之后）。
// 读取气象厅的天气存档、预警记录和全国事件表，整理成 stats/data/live.json：
//   climate：各月全国与各省的平均气温、与常年同月的差（距平），以及当月已有的天数；
//   energy：各月的停电次数与时长、寒潮次数、地震次数与最大震级、磁暴次数；
//   warn：各月各级预警的「省·日」数（预警记录只保留 60 天，这里逐月累积，不会丢）。
// 第一次运行还会写 stats/data/census.json：AG 2093 年普查的各省、各城镇人口（由城镇规模推算，总数与 series.js 一致）。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../weather/engine.js';
import { POP93 } from '../series.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(root, f))); } catch { return d; } };
const B = rd('weather/data/base.json'), script = rd('weather/data/script.json', []), wlog = rd('weather/data/warnings-log.json', []);
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const u = (k) => (hash(k) % 10000) / 10000;
const r1 = (x) => Math.round(x * 10) / 10;

/* ---------- 普查 ---------- */
const censusPath = 'stats/data/census.json';
if (!fs.existsSync(path.join(root, censusPath))) {
  const w = B.c.map((c) => c[0] === '叙拉古' ? 18600000 : c[3] === 0 ? 600000 + 2600000 * Math.pow(u('t' + c[0]), 1.6) : c[3] === 1 ? 150000 + 650000 * Math.pow(u('t' + c[0]), 1.4) : 20000 + 140000 * Math.pow(u('t' + c[0]), 1.3));
  const prov = [...new Set(B.c.map((c) => c[2]))];
  const rural = Object.fromEntries(prov.map((p) => [p, 0.06 + 0.08 * u('r' + p)]));
  const raw = prov.map((p) => { const ts = B.c.map((c, i) => [c, w[i]]).filter(([c]) => c[2] === p), s = ts.reduce((a, [, v]) => a + v, 0); return { p, ts, s, tot: s / (1 - rural[p]) }; });
  const k = POP93 / raw.reduce((a, x) => a + x.tot, 0);
  const out = raw.map((x) => ({ zh: x.p, pop: 0, towns: x.ts.map(([c, v]) => [c[0], c[1], Math.round(v * k / 100) * 100]), rural: 0 }));
  out.forEach((o, i) => { const t = o.towns.reduce((a, x) => a + x[2], 0); o.rural = Math.round((raw[i].tot * k - t) / 100) * 100; o.pop = t + o.rural; });
  const diff = POP93 - out.reduce((a, o) => a + o.pop, 0); out[0].rural += diff; out[0].pop += diff; // 凑整
  fs.mkdirSync(path.join(root, 'stats/data'), { recursive: true });
  fs.writeFileSync(path.join(root, censusPath), JSON.stringify({ ref: [2093, 6, 1], total: POP93, prov: out.sort((a, b) => b.pop - a.pop) }));
}

/* ---------- 各省常年月平均气温（核定供暖配额用） ---------- */
if (!fs.existsSync(path.join(root, 'stats/data/normals.json'))) {
  const by = {};
  for (const c of B.c) (by[c[2]] ||= []).push(c[8]);
  fs.writeFileSync(path.join(root, 'stats/data/normals.json'), JSON.stringify(Object.fromEntries(Object.entries(by).map(([p, l]) => [p, l[0].map((_, m) => r1(l.reduce((a, x) => a + x[m], 0) / l.length))]))));
}

/* ---------- 气候 ---------- */
const live = rd('stats/data/live.json', { climate: {}, energy: {}, warn: {} });
const arch = path.join(root, 'weather/data/archive'), months = {};
for (const y of fs.existsSync(arch) ? fs.readdirSync(arch) : []) for (const f of fs.readdirSync(path.join(arch, y))) {
  const a = JSON.parse(fs.readFileSync(path.join(arch, y, f))), key = `${a.date[0]}-${a.date[1]}`;
  (months[key] ||= []).push(a);
}
const provOf = B.c.map((c) => c[2]);
for (const [key, days] of Object.entries(months)) {
  const m = +key.split('-')[1], sum = {}, cnt = {};
  for (const d of days) d.c.forEach((x, i) => { const p = provOf[i], mean = (x[0] + x[1]) / 2, anom = mean - B.c[i][8][m - 1]; (sum[p] ||= [0, 0]); sum[p][0] += mean; sum[p][1] += anom; cnt[p] = (cnt[p] || 0) + 1; });
  const prov = Object.fromEntries(Object.keys(sum).map((p) => [p, [r1(sum[p][0] / cnt[p]), r1(sum[p][1] / cnt[p])]]));
  const P = Object.values(prov);
  live.climate[key] = { days: days.length, t: r1(P.reduce((a, x) => a + x[0], 0) / P.length), a: r1(P.reduce((a, x) => a + x[1], 0) / P.length), prov };
}

/* ---------- 能源与事件 ---------- */
const D = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
const mk = (n) => { const a = E.dayToDate(Math.floor(n)); return `${a.y}-${a.m}`; };
const en = {};
const add = (k, f) => { const o = en[k] ||= { out: 0, hrs: 0, wave: 0, quake: 0, qmax: 0, storm: 0 }; f(o); };
for (const e of script) {
  if (e.kind === 'blackout' || e.kind === 'outage') {
    const a = D(e.from2), b = D(e.to2);
    add(mk(a), (o) => { o.out++; });
    for (let d = Math.floor(a); d <= Math.floor(b); d++) add(mk(d), (o) => { o.hrs += Math.max(0, Math.min(b, d + 1) - Math.max(a, d)) * 28; });
  }
  if (e.kind === 'wave') add(mk(D(e.front)), (o) => { o.wave++; });
  if (e.kind === 'quake') add(mk(D(e.at)), (o) => { o.quake++; o.qmax = Math.max(o.qmax, e.mag); });
  if (e.kind === 'storm') add(mk(D(e.at)), (o) => { o.storm++; });
}
live.energy = Object.fromEntries(Object.entries(en).map(([k, o]) => [k, { ...o, hrs: r1(o.hrs) }]));

/* ---------- 预警（逐月累积） ---------- */
for (const x of wlog) {
  const k = mk(x.d), dk = String(x.d), m = live.warn[k] ||= { days: {} };
  m.days[dk] = x.w.map((w) => [w[0], w[1], w[2].length]);
}
for (const m of Object.values(live.warn)) { const c = [0, 0, 0, 0, 0]; for (const ws of Object.values(m.days)) for (const [, l, n] of ws) c[l] += n; m.lv = c; }

live.updated = E.volNow(Date.now()).day;
fs.writeFileSync(path.join(root, 'stats/data/live.json'), JSON.stringify(live));
console.log('统计：', Object.keys(live.climate).length, '个月的气候，', Object.keys(live.energy).length, '个月的能源与事件');
