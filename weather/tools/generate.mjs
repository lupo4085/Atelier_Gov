// 由 GitHub Actions 定时运行：沃尔进入新的一天时，发布新预报，并把前一天的天气存档。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../engine.js';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data'), rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f))); } catch { return d; } };
const B = E.prepare(rd('base.json')), script = rd('script.json', []), now = E.volNow(Date.now()), old = rd('forecast.json', {}), key = JSON.stringify(script);
if (old.day === now.day && old.script === key && !process.argv.includes('--force')) { console.log('今天已经发布过'); process.exit(0); }
const r = E.issue(B, now.day, script); r.script = key;
fs.writeFileSync(path.join(dir, 'forecast.json'), JSON.stringify(r));
// 往期预警：每天每种灾害记最高的一条
const sum = (w) => Object.values(w.filter((x) => x.d === 0).reduce((o, x) => { if (!o[x.h] || o[x.h].l < x.l) o[x.h] = x; return o; }, {})).sort((a, b) => b.l - a.l).map((x) => [x.h, x.l, x.pr, x.nc]);
let log = rd('warnings-log.json', []).filter((x) => x.d !== now.day && x.d > now.day - 60);
for (let d = now.day - 7; d < now.day; d++) if (!log.some((x) => x.d === d)) log.push({ d, w: sum(E.issue(B, d, script, 1).w) });
log.push({ d: now.day, w: sum(r.w) }); log.sort((a, b) => a.d - b.d);
fs.writeFileSync(path.join(dir, 'warnings-log.json'), JSON.stringify(log));
for (let d = Math.max(E.dateToDay(2093, 12, 1), now.day - 12); d < now.day; d++) {
  const a = E.dayToDate(d), p = path.join(dir, 'archive', String(a.y), `${String(a.m).padStart(2, '0')}-${String(a.d).padStart(2, '0')}.json`);
  if (fs.existsSync(p)) continue;
  fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify({ date: [a.y, a.m, a.d], c: E.archive(B, d, script) }));
}
console.log(`AG ${now.y} 年 ${now.m} 月 ${now.d} 日，预警 ${r.w.length} 条`);
