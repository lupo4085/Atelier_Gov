// 编印联邦公报。由 GitHub Actions 在发布天气预报之后运行。
// 三种来源：每年固定的公文、红色预警引出的天灾认定、人工录入的 gov/data/manual.json。已经刊出的内容不再改动。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../weather/engine.js';
import { HZ, MON } from '../../weather/i18n.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(root, f))); } catch { return d; } };
const now = E.volNow(Date.now()), B = rd('weather/data/base.json'), start = E.dateToDay(2093, 11, 20);
const G = rd('gov/data/gazette.json', []), have = new Set(G.flatMap((g) => g.items.map((i) => i.key)));
import yearly from '../data/yearly.js';
const pv = (p) => B.c.find((c) => p.startsWith(c[0]))?.[1] || p;
const log = rd('weather/data/warnings-log.json', []);
let act = null; // 前一天仍然有效的认定
function red(day) {
  const w = (log.find((x) => x.d === day)?.w || []).filter((x) => x[1] === 4), full = day === now.day ? (rd('weather/data/forecast.json', {}).w || []).filter((x) => x.d === 0 && x.l === 4) : [];
  if (!w.length) { act = null; return []; }
  // 连续的红色预警只认定一次；出现新的灾害才补发
  const all = [...new Set(w.map((x) => x[0]))], hz = all.filter((h) => !act?.includes(h)), pr = [...new Set([...w.filter((x) => hz.includes(x[0])).flatMap((x) => x[2]), ...full.filter((x) => hz.includes(x.h)).flatMap((x) => x.pr)])];
  act = [...(act || []), ...hz];
  if (!hz.length) return [];
  const a = E.dayToDate(day);
  return [{ key: 'red' + day, kind: 'urgent', org: 'pres', fm: { day, hz, pr }, t: [`关于认定${hz.map((h) => HZ[h][0]).join('、')}为天灾的临时命令`, `Urgentnordaral de torva grava: ${hz.map((h) => HZ[h][1]).join(', ')}`], b: [
    [`国家气象厅于 AG ${a.y} 年 ${a.m} 月 ${a.d} 日发布红色预警。依据《阿特利尔国家基本法》关于紧急状态下临时处置权的规定，现认定${pr.join('、')}发生天灾。红色预警扩大到其他地区的，本命令同样适用。`, `Al Meteorofra kavo dovo un preklamal ruda en ${a.d} de ${MON[a.m - 1]} de ${a.y}. Komo al Konstital de Ataliar parlo de al nordaral en al kara urgent, al Presidon dekra ke un torva grava esta en ${[...new Set(pr.map(pv))].join(', ')}. Si al preklamal ruda trava vi altrik kantras, ta nordaral valga anke en olu.`],
    ['铁路、航空和渡轮的经营者因天灾取消班次的，应当向旅客全额退款，或免费改签其他合理路线。', 'Si al merkorpas de al fernikvera, de al aeravas o de al navas merka un travla por al torva grava, olu sevu re-dovo al soma pagal vi al travlors, o dovo vi olu sina kosta un altrik vera rezik.'],
    ['联邦交通警察可以封闭受影响的公路。相关市议会应当开放公共建筑，为无法返回住所的人提供临时住处。', 'Al Kordors Federik de Transra povu klosa al veras ke al torva brisa. Al konsils de urba sevu klosa ni al formos publikal, ko dovo un mela por un kara vi al kinas ke ni povu retrava vi sev mela.'],
    ['国防部应当根据市议会的请求派出救援部队。', 'Al Defralofra sevu dovo al soldiks de salvakorda, si al konsil de urba prevalo olu.'],
    ['本命令自公布之时起生效，有效期四十八小时。行政院应当在此期限内表决追认；未获追认的，本命令失效。', 'Ta nordaral valga de al kara ke olu ver publiko, por 48 kaoras. Ante ta limta, al Goverkonsil sevu vokro si olu aksepa olu; si al Goverkonsil ni aksepa olu, ta nordaral ni valga mora.']] }];
}
// 次日由行政院追认前一天的临时命令
const ratify = (day) => G.filter((g) => g.day === day - 1).flatMap((g) => g.items).filter((i) => i.kind === 'urgent').map((i) => ({ key: 'rat' + i.key, kind: 'decree', org: 'gover', t: ['关于追认天灾临时命令的决定', 'Dekral de aksepa de al Urgentnordaral por al torva grava'], b: [[`行政院依法表决，追认联邦主席发布的 ${i.doc} 号临时命令。`, `Komo al leksmo parlo, al Goverkonsil kavo vokro, ko aksepa al Urgentnordaral ${i.doc} ke al Presidon kavo dovo.`], ['该命令的效力延续至红色预警解除之时。', 'Lo nordaral servo vi al fina de al preklamal ruda.']] }));
const PRE = { pres: 'PRE', gover: 'GOV', siv: 'SIV', eks: 'EKS', def: 'DEF', fis: 'FIS', for: 'FOR', ens: 'ENS', sal: 'SAL' }, manual = rd('gov/data/manual.json', []);
let n = 0;
for (let day = start; day <= now.day; day++) {
  const a = E.dayToDate(day), hand = manual.filter((x) => x.y === a.y && x.m === a.m && x.d === a.d).map((x) => ({ ...x, key: x.key || `man${day}-${x.t[0]}` })), items = [...ratify(day), ...red(day), ...yearly(a.y, a.m, a.d), ...hand].filter((i) => !have.has(i.key));
  if (!items.length) continue;
  const hour = day === now.day ? Math.floor(now.hour * 60) / 60 : 10, ly = G.filter((g) => g.y === a.y), doy = (a.m - 1) * 26 + a.d, no = Math.max(0, ...ly.map((g) => g.no)) + 1, guess = Math.round(doy * 48 / 280);
  const g = { y: a.y, m: a.m, d: a.d, day, h: hour, no: ly.some((x) => x.day > day) ? no : Math.max(no, guess), items };
  let doc = Math.max(0, ...ly.flatMap((x) => x.items.map((i) => i.dn || 0)), Math.floor(doy * .385) - 1);
  for (const i of items) { i.dn = ++doc; i.doc = `${PRE[i.org] || 'GOV'} ${a.y}/${String(doc).padStart(3, '0')}`; }
  G.push(g); n += items.length;
}
G.sort((a, b) => b.day - a.day || b.no - a.no);
if (n || !fs.existsSync(path.join(root, 'gov/data/gazette.json'))) fs.writeFileSync(path.join(root, 'gov/data/gazette.json'), JSON.stringify(G, null, 1));
console.log(`联邦公报新刊 ${n} 条，共 ${G.length} 期`);
