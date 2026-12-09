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
import heat from '../data/heat.js';
const yearly = (a) => {
  const k = `${a.m}-${a.d}`, y = a.y, o = [];
  if (k === '11-20') o.push({ key: 'hol' + y, kind: 'decree', org: 'gover', t: [`关于 AG ${y} 年圣安卡洛斯日及新年公共假期的规定`, `Leksal por al festas publikal de Ankaloskana ko de Primkana, ${y}`], b: [['圣安卡洛斯日公共假期为 12 月 18 日至 12 月 21 日。', 'Al festa publikal de Ankaloskana esta de 18 vi 21 de Dedovkama.'], ['新年公共假期为 1 月 1 日至 1 月 5 日。12 月 22 日至 12 月 26 日为工作日，各单位可自行安排轮休。', 'Al festa publikal de Primkana esta de 1 vi 5 de Unkama. De 22 vi 26 de Dedovkama esta kanas de obra; al soma ofra povu dekra sola kveka sev servons reposa.'], ['12 月 19 日至 12 月 21 日教堂闭堂期间，联邦各机关保留值班；消防、医疗、铁路等紧急与基本服务不受本令影响。', 'De 19 vi 21 de Dedovkama, ven al talonas silve, al ofras federik perma viglors; al servos urgent ko primik, komo al kordors de fogra, al medikal ko al fernikvera, ni kamba por ta leksal.'], ['鬼灵节仍为相关联邦省的地区性公共假期，不在本令规定范围之内。', 'Al Festa de Sulmas perma un festa publikal de al kantras federik ke avra olu; ta leksal ni parlo de olu.'], ['本令自公布之日起施行。', 'Ta leksal valga de al kana ke olu ver publiko.']] });
  if (k === '12-2') o.push({ key: 'end' + y, kind: 'notice', org: 'gover', t: ['关于年末公文与假期值班', 'Al skrimos de kavora ko al viglors de festa'], b: [['各部本年度的公文，请在 12 月 18 日以前办结。', 'Al nor ofras devu finala al skrimos de ta kavora ante 18 de Dedovkama.'], ['假期里各部昼夜有人值班。行政院紧急电话 01 2092 0000 不中断。', 'En al kara de festa, al nor ofras kiru avra viglors en ankana ko nokra. Al distaparlo urgent de Goverkonsil, 01 2092 0000, kiru perma.'], ['不值班的公务员，请回家过节。工作可以停，家不能停。', 'Al servons ke ni esta viglors sevu retrava vi sev dorvas. Al obra povu merka; al mela ni povu merka.']] });
  if (k === '12-8') o.push(heat(y));
  if (k === '12-8') o.push({ key: 'fire' + y, kind: 'notice', org: 'for', t: ['圣火经过的公路', 'Al veras de fogra ankora'], b: [['圣火正从温尔斯特送往各城，经过 M2 和 M5 至 M9，最迟 12 月 17 日送达。', 'Al fogra ankora kasta trava de Wennerster vi al urbas, su M2 ko de M5 vi M9. Olu kiru venra ante 18 de Dedovkama.'], ['在路上遇到圣火队伍，请慢行，保持距离。', 'Si ena miri al kinas ke trava ko al fogra ankora su al vera, trava lev ko perma dista, doru.']] });
  if (k === '12-10') o.push({ key: 'duty' + y, kind: 'notice', org: 'def', t: ['圣安卡洛斯日期间的军队勤务', 'Al servo de al armada en Ankaloskana'], b: [['12 月 18 日至 21 日，各训练场停止实弹训练。', 'De 18 vi 21 de Dedovkama, al soma kantra de enstral merka al enstral de rifla.'], ['救援部队、边境部队和宪兵照常值班。', 'Al viglors, al soldiks de limra ko al stormkorp kiru perma.'], ['不值班的士兵可以回家。路远的，请在 12 月 16 日以前动身。', 'Al soldiks ke ni esta viglors povu retrava vi mela. Si al mela esta dista, trava ante 16 de Dedovkama.']] });
  if (k === '12-14') o.push({ key: 'lamp' + y, kind: 'notice', org: 'siv', t: ['门廊灯', 'Al lumva de porta'], b: [['12 月 19 日至 21 日教堂闭堂，各家会在门廊点灯。请不要让灯无人看守。', 'De 19 vi 21 de Dedovkama, al talonas silve. Ven al kinas lumva al porta de mela, vira preva: nova lanka un lumva sina kordor.']] });
  if (k === '12-16') o.push({ key: 'nat' + y, kind: 'notice', org: 'gover', t: [`联邦共和国成立 ${y - 2092} 周年`, `Al kana de Ataliar Federik Republal, ${y - 2092}`], b: [['AG 2092 年 12 月 16 日，阿特利尔联邦共和国成立。我们所知有限，我们所守无疆。', 'En 16 de Dedovkama, 2092, al Ataliar Federik Republal kavo naksa. Whir nol kron. Whir hald na kron.']] });
  return o;
};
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
  const a = E.dayToDate(day), hand = manual.filter((x) => x.y === a.y && x.m === a.m && x.d === a.d).map((x) => ({ ...x, key: x.key || `man${day}-${x.t[0]}` })), items = [...ratify(day), ...red(day), ...yearly(a), ...hand].filter((i) => !have.has(i.key));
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
