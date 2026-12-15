// 公共假期：日期、适用地区、依据。holidays.html 用它；以后表单、邮政、议会等各处的「节日」都应当从这里取。
// 浏览器和 Node 都能用，不碰页面。E 是 weather/engine.js（历法）。
// 阿特利尔历每月 26 日 = 两个十三日周，周与月对齐：同一个日子每年都落在同一个周日次上，所以公共假期从不落在周末，不设补假。
import { AREA, AREA_AT } from './postcode.js?v=hol1';

export const FOUNDED = 2093; // 联邦共和国 AG 2092-12-16 成立；公共假期从 AG 2093 年算起

// 十三日周的名字（手册 v8.2「星期」）：第 12 日 Jorena 是周末，第 13 日 Ankira 是安息日
export const WEEK = ['Fervela', 'Klarvena', 'Nordana', 'Verdola', 'Kordana', 'Regalta', 'Grondira', 'Relvona', 'Gelvana', 'Dormeva', 'Frostala', 'Jorena', 'Ankira'];
export const wd = (d) => ((d - 1) % 13) + 1;

// 鬼灵节是西部几个省的地区性公共假期，由各省自己规定（邮区字母）
export const GHOST = ['SY', 'SK', 'TM', 'GL', 'VM', 'KS'];

// 法定节庆分两类（《世界设定集》「法定节庆」）：hol 法定假日，带薪放假；mem 纪念日，不放假，国家机构举行纪念活动
// by：fixed 每年固定的日期；decree 行政院当年 11 月的规定（新年由上一年的规定定下）；prov 各省规定
// 法定假日落在周末或与另一个假日重叠时，在假日之后补休一个工作日（见 year）
export const HOL = [
  { id: 'ny', kind: 'hol', n: ['新年', 'Primkana'], m: 1, d: 1, len: 5, by: 'decree', prev: 1,
    x: ['全年最长的法定假日。由上一年 11 月行政院会议规定，惯例为 1 月 1 日至 5 日；联邦主席和行政委员会在叙拉古发表年度全国讲话。', 'Al festas publikal altrik avra kanas meno pra ta. Al Goverkonsil dekra olu en Deunkama de al kavora ante; komo al kavoras ante, olu esta de 1 vi 5 de Unkama. Al Presidon ko al Goverkonsil parlo vi al soma Ataliar en Syrakuse.'] },
  { id: 'spring', kind: 'hol', n: ['春季假期', 'Al Festa de al karima primik'], m: 3, d: 22, len: 3, by: 'fixed',
    x: ['以传统农事与春分庆祝为主题，连休三日，正值三月契礼季。', 'Por al obra de al tara ko al festa de al kana egal de nokra ko darva; al kinas reposa trel kanas, en al kama de al avanaras.'] },
  { id: 'moon', kind: 'mem', n: ['新月节', 'Al Festa de Jorena'], m: 4, d: 3, len: 1, by: 'fixed',
    x: ['全国非必要灯光熄灭一小时，时刻由阿特利尔大学天体物理学系每年公布。', 'Al lumvas ke ni esta primik merka un kaora en al soma Ataliar. Ataliar Universal dovo al kara en al soma kavora.'] },
  { id: 'labour', kind: 'hol', n: ['全国劳动节', 'Al Festa de Obra'], m: 5, d: 1, len: 4, by: 'fixed',
    x: ['表彰战后重建工作者。联邦行政院依例公布过去一年的劳动保护执法数据。', 'Por al kinas ke kavo obra ko re-forga Ataliar posta al belgal. Al Goverkonsil publiko al numras de al leksmo de obra de al kavora ante.'] },
  { id: 'summer', kind: 'hol', n: ['夏季假期', 'Al Festa de al parta de kavora'], m: 5, d: 26, len: 1, by: 'fixed',
    x: ['上半财政年度结束日，单日法定假日。', 'Ta kana fina al parta primik de al kavora de fiskal; olu esta un kana de festa.'] },
  { id: 'tomb', kind: 'mem', n: ['扫墓日', 'Al kana de al morkits'], m: 6, d: 14, len: 1, by: 'fixed',
    x: ['各家前往先人安息之地祭扫。', 'Al soma dorva trava vi al mela kepa sev morkits reposa.'] },
  { id: 'aug', kind: 'mem', n: ['八月革命纪念日', 'Al kana de al Revoltal de Oldkama'], m: 8, d: 17, len: 1, by: 'fixed',
    x: ['纪念 AG 2092 年 8 月 17 日八月革命终结兰德政府的统治。', 'Por al Revoltal de Oldkama, ke fina al goverkorpa de Lande en 17 de Oldkama, 2092.'] },
  { id: 'ghost', kind: 'hol', n: ['鬼灵节', 'Al Festa de Sulmas'], m: 9, d: 13, len: 1, by: 'prov', areas: GHOST,
    x: ['西部几个省的地区性公共假期，纪念死在港口的亡魂。其他地方许多用人单位这天也放假，但在法律上不是公共假期。', 'Ta esta un festa publikal de uns kantras federik de vespa, por al sulmas ke kavo morka en al marportas. En al kantras altrik, uns obrakorpas anke reposa en ta kana; mi al leksmo ni dekra olu un festa publikal.'] },
  { id: 'ash', kind: 'hol', n: ['灰烬日', 'Al kana de Greva'], m: 10, d: 18, len: 1, by: 'fixed',
    x: ['纪念先祖学会用火。各地教堂清晨点燃圣火，司辰诵读圣典，把灰烬归还大地。', 'Por al kinas de al kavoras ante, ke kavo enstro al fogra. En al darva, al talonas krasa al fogra ankora; al sidonas lerda al Torma de Anka, ko dovo al greva vi al tara.'] },
  { id: 'war', kind: 'hol', n: ['战争罪行反思日', 'Al kana por rembe al nalnordals de al belgal'], m: 11, d: 14, len: 1, by: 'fixed',
    x: ['反思 AG 2083 年至 2088 年对外战争中阿特利尔对他国平民造成的伤害与罪行。全国降半旗，试鸣防空警报，不举办娱乐活动。', 'Por rembe al nalnordals ke Ataliar kavo fara vi al kinas de al taras altrik en al belgal de 2083 vi 2088. Al flagoras de Ataliar ver lev, vira fara un miral de al preklamals de aerava, ko vira ni fara festas.'] },
  { id: 'fallen', kind: 'mem', n: ['阵亡将士纪念日', 'Al kana de al soldiks morkit'], m: 11, d: 26, len: 1, by: 'fixed',
    x: ['军队驻地向公众开放，各地举行阵亡将士公祭。', 'Al soma kina povu entra al melas de al armada; en al urbas, vira rembe al soldiks ke kavo morka en al belgal.'] },
  { id: 'nf', kind: 'hol', n: ['建国纪念日', 'Al kana de al fondra de Ataliar'], m: 12, d: 16, len: 1, by: 'fixed',
    x: ['纪念 AG 2092 年 12 月 16 日联邦共和国成立。', 'Por al fondra de Ataliar Federik Republal en 16 de Dedovkama, 2092.'] },
  { id: 'ank', kind: 'hol', n: ['圣安卡洛斯日', 'Ankaloskana'], m: 12, d: 18, len: 4, by: 'decree',
    x: ['由行政院每年 11 月规定，惯例为 12 月 18 日至 21 日。19 日至 21 日教堂闭堂，各家在门廊点灯。', 'Al Goverkonsil dekra olu en Deunkama de al soma kavora; komo al kavoras ante, olu esta de 18 vi 21 de Dedovkama. De 19 vi 21, al talonas silve, ko al soma dorva krasa un lumva de porta.'] },
];

// 地区：national 全国；ghost 规定了鬼灵节的省。area 是邮区字母（可选），决定一个省属于哪一组
export const REGION = {
  national: { n: ['全国', 'Al soma Ataliar'], has: (h) => !h.areas },
  ghost: { n: ['西部规定了鬼灵节的省', 'Al kantras de vespa ke avra al Festa de Sulmas'], has: () => true },
};
export const regionOf = (area) => GHOST.includes(area) ? 'ghost' : 'national';
export const provinces = () => Object.entries(AREA).map(([k, zh]) => ({ k, zh, at: AREA_AT[zh] || zh, r: regionOf(k) }));
export const offDay = (d) => wd(d) >= 12; // 周末 Jorena、安息日 Ankira
// 名称；补休日加注
export const nameOf = (x) => x.sub ? [`${x.h.n[0]}（补休）`, `${x.h.n[1]} (kana de reposa)`] : x.h.n;

// 行政院规定是 11 月 20 日刊登的：今年的圣安卡洛斯日、明年的新年都看今年 11 月 20 日以后有没有这份规定
export const decreeDay = (E, y) => E.dateToDay(y, 11, 20);

// 某一年里某地区的公共假期（按日期排序）。返回 { h, y, a（首日日序）, b（末日日序）, ok（规定是否已刊登）, dy（规定所属年份） }
export function year(E, y, region = 'national', today = Infinity, kind = 'hol') {
  if (y < FOUNDED) return [];
  const base = HOL.filter((h) => REGION[region].has(h)).map((h) => {
    const a = E.dateToDay(y, h.m, h.d), dy = h.prev ? y - 1 : y;
    return { h, y, a, b: a + h.len - 1, dy, ok: h.by !== 'decree' || today >= decreeDay(E, dy) };
  }).sort((p, q) => p.a - q.a);
  // 补休：法定假日的某一天落在周末（Jorena、Ankira）或与另一个假日重叠，就在假日之后补一个工作日
  const hol = base.filter((x) => x.h.kind === 'hol'), taken = new Set(), subs = [];
  for (const x of hol) for (let n = x.a; n <= x.b; n++) taken.add(n);
  const seen = new Set();
  for (const x of hol) {
    let need = 0;
    for (let n = x.a; n <= x.b; n++) { if (offDay(E.dayToDate(n).d) || seen.has(n)) need++; seen.add(n); }
    let n = x.b;
    while (need > 0) { n++; if (offDay(E.dayToDate(n).d) || taken.has(n)) continue; taken.add(n); need--; subs.push({ ...x, a: n, b: n, sub: x }); }
  }
  return [...base, ...subs].filter((x) => !kind || x.h.kind === kind).sort((p, q) => p.a - q.a);
}

// 某一天是不是公共假期（area 给邮区字母时把鬼灵节算进去）
export function holidayOn(E, n, area) {
  const a = E.dayToDate(n), r = area ? regionOf(area) : 'national';
  return year(E, a.y, r).find((x) => n >= x.a && n <= x.b) || null;
}

// 从 from 起（含）的下一个公共假期
export function next(E, from, region = 'national', today = from, kind = 'hol') {
  const y = E.dayToDate(from).y;
  for (let k = y; k <= y + 2; k++) { const x = year(E, k, region, today, kind).find((z) => z.b >= from); if (x) return x; }
  return null;
}

/* ---------- 沃尔日与地球时间 ----------
   一个沃尔日 = 100800 秒（28 小时）。3 至 8 月叙拉古时间拨快一小时（与 weather/engine.js 的 volNow 相同）。
   给日历文件用：某个沃尔日 0:00 在地球上是哪一刻。 */
export function startMs(E, n) {
  const a = E.dayToDate(n), dst = a.m >= 3 && a.m <= 8 ? 3600 : 0;
  return E.EPOCH + (n * E.DAY - dst) * 1000;
}

// iCalendar（RFC 5545）。名字用页面当前的语言
export function ics(E, items, name, lang) {
  const T = (p) => lang === 'at' ? p[1] : p[0], st = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const fold = (l) => { const o = []; let s = l; while (new TextEncoder().encode(s).length > 73) { let k = 73; while (new TextEncoder().encode(s.slice(0, k)).length > 73) k--; o.push(s.slice(0, k)); s = ' ' + s.slice(k); } o.push(s); return o.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GOV.AT//Festas publikal//AT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:${esc(name)}`];
  for (const x of items) {
    const a = E.dayToDate(x.a), b = E.dayToDate(x.b);
    const span = x.a === x.b ? T([`AG ${a.y} 年 ${a.m} 月 ${a.d} 日`, `${a.d} de ${MONTH[a.m - 1]}, ${a.y}`]) : T([`AG ${a.y} 年 ${a.m} 月 ${a.d} 日至 ${b.d} 日`, `De ${a.d} vi ${b.d} de ${MONTH[a.m - 1]}, ${a.y}`]);
    L.push('BEGIN:VEVENT', `UID:${x.h.id}${x.sub ? '-sub' : ''}-${x.y}@gov.at`, `DTSTAMP:${st(Date.now())}`, `DTSTART:${st(startMs(E, x.a))}`, `DTEND:${st(startMs(E, x.b + 1))}`,
      `SUMMARY:${esc(`${T(nameOf(x))} · AG ${x.y}`)}`,
      `DESCRIPTION:${esc(`${T(['沃尔时间：', 'Al kara de Vol: '])}${span}${T(['。', '.'])}\n${T(x.h.x)}\n${T(['一个沃尔日有 28 小时。', 'Un kana de Vol avra 28 kaoras.'])}`)}`,
      'TRANSP:TRANSPARENT', 'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

// 机器可读的数据，格式仿英国政府的 bank-holidays.json
export function json(E, years, today) {
  const o = {};
  for (const r of Object.keys(REGION)) o[r] = { division: r, name: REGION[r].n, events: years.flatMap((y) => year(E, y, r, today, null)).map((x) => { const a = E.dayToDate(x.a), b = E.dayToDate(x.b); return { id: x.h.id, title: nameOf(x), substitute: !!x.sub, start: iso(a), end: iso(b), days: x.h.len, type: x.h.kind === 'hol' ? 'holiday' : 'commemoration', weekday: [WEEK[wd(a.d) - 1], WEEK[wd(b.d) - 1]], basis: x.h.by, announced: x.ok, notes: x.h.x }; }) };
  o.ghost.provinces = GHOST.map((k) => ({ code: k, name: [AREA[k], AREA_AT[AREA[k]]] }));
  return o;
}

const iso = (a) => `${a.y}-${String(a.m).padStart(2, "0")}-${String(a.d).padStart(2, "0")}`;
const MONTH = ['Unkama', 'Dovkama', 'Trelkama', 'Keskama', 'Pimkama', 'Sekkama', 'Norkama', 'Oldkama', 'Nivkama', 'Dekkama', 'Deunkama', 'Dedovkama'];
