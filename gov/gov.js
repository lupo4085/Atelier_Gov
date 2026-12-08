// GOV.AT：全站共用的页眉、页脚、语言和预警，以及首页、机构目录、联邦公报
import * as E from '../weather/engine.js?v=tpr0h6';
import * as FL from '../weather/fields.js?v=tpr0h6';
import { roadnet } from '../weather/roadnet.js?v=tpr0h6';
import { WX, HZ, COL, MON } from '../weather/i18n.js?v=tpr0h6';
import { LINES, wx, noTrain } from '../rail/net.js?v=tpr0h6';
import DEF from './dept/def.js?v=tpr0h6';
import BACK from './dept/siv-back.js?v=tpr0h6';
import SIV from './dept/siv.js?v=tpr0h6';
import EKS from './dept/eks.js?v=tpr0h6';
import FIS from './dept/fis.js?v=tpr0h6';
import FOR from './dept/for.js?v=tpr0h6';
import ENS from './dept/ens.js?v=tpr0h6';
import SAL from './dept/sal.js?v=tpr0h6';
import { LAWS } from './laws.js?v=tpr0h6';
import { COUNCIL, SEVEN, AGENCY, FREE, FIRM } from './orgs.js?v=tpr0h6';

const $ = (q) => document.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let mode = ['zh', 'both', 'at'].includes(store.get('met-lang')) ? store.get('met-lang') : 'at'; // 首次打开显示阿特利尔语
const J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
const bi = (p) => p[0] === p[1] ? p[0] : `<span class="bi"><span class="zh">${p[0]}</span> <span class="at">${p[1]}</span></span>`, plain = (p) => mode === 'at' ? p[1] : p[0], pad = (n) => String(n).padStart(2, '0'), hm = (h) => `${pad(Math.floor(h))}:${pad(Math.floor(h * 60 + 1e-6) % 60)}`;
const [FC, G, B, RDJ, script] = await Promise.all([J('weather/data/forecast.json', {}), J('gov/data/gazette.json', []), page === 'home' || page === 'dept' ? J('weather/data/base.json?v=tpr0h6') : null, page === 'home' ? J('weather/data/roads.json?v=tpr0h6') : null, J('weather/data/script.json', [])]);
let now = E.volNow(Date.now());
const date = (a) => [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`], full = (a) => [`AG ${a.y} 年 ${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}, ${a.y}`], G0 = G.filter((g) => g.day <= now.day);
SIV.services.back = BACK;
const DEPT = { siv: SIV, eks: EKS, def: DEF, fis: FIS, for: FOR, ens: ENS, sal: SAL }, ORG = new Map([COUNCIL, ...SEVEN, { id: 'pres', n: ['联邦主席', 'Presidon'] }].map((o) => [o.id, o]));

/* ---------- 外框 ---------- */
const top = FC.day === now.day && FC.w ? FC.w.filter((w) => w.d === 0).sort((a, b) => b.l - a.l)[0] : null;
function shell(body, crumb) {
  const fm = G0.flatMap((g) => g.items.map((i) => ({ g, i }))).find((x) => x.i.fm && top?.l === 4 && x.g.day > now.day - 8), nav = [['home', 'index.html', ['首页', 'Mela']], ['orgs', 'departments.html', ['政府机构', 'Al ofras']], ['gazette', 'gazette.html', ['联邦公报', 'Folia Leksik']], ['about', 'atelier-gov-introduction/index.html', ['国家介绍', 'Ataliar']]];
  const al = top && top.l >= 3 ? `<a class="alert ${top.l === 4 ? 'r' : 'o'}" href="${fm ? `gazette.html?n=${fm.g.y}-${fm.g.no}` : 'weather/warnings.html'}"><span class="w" style="display:block">${fm ? bi([`联邦主席已发布天灾令：${fm.i.fm.pr.slice(0, 4).join('、')}。请留在安全的地方。`, `Al Presidon kavo dekra un torva grava. Perma en mela.`]) : bi([`${COL[top.l][0]}${HZ[top.h][0]}预警：${top.pr.slice(0, 4).join('、')}`, `Preklamal ${COL[top.l][1]}, ${HZ[top.h][1]}`])}</span></a>` : '';
  return `<a class="skip" href="#main">${plain(['跳到正文', 'Vi al torma'])}</a><header><div class="w"><a class="logo" href="index.html"><img src="gov/emblem.png" alt=""><span>${mode === 'zh' ? '阿特利尔联邦政府' : mode === 'at' ? 'Gover de Ataliar' : '阿特利尔联邦政府<small>Gover de Ataliar</small>'}</span></a><nav aria-label="${plain(['主导航', 'Al veras'])}">${nav.map(([k, h, n]) => `<a href="${h}"${k === page || (k === 'orgs' && page === 'dept') ? ' aria-current="page"' : ''}>${bi(n)}</a>`).join('')}</nav></div></header>
<div class="phase"><div class="w"><span class="tag">BETA</span><span id="clk"></span><span>${bi(['政府正在整理旧共和国的档案，如有缺漏，请联系国家档案馆。', 'Vira kesta jurma al tormas de al publika kavo.'])}</span><div class="lang" role="group" aria-label="${plain(['语言', 'Parlal'])}">${[['zh', '中文'], ['both', plain(['对照', 'Dov'])], ['at', 'Ataliar']].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${mode === k}">${n}</button>`).join('')}</div></div></div>${al}
${crumb ? `<div class="w crumb"><a href="index.html">${plain(['首页', 'Mela'])}</a> › ${crumb}</div>` : ''}<main id="main">${body}</main>
<footer><div class="w"><i>Whir nol kron. Whir hald na kron.</i>${bi(['阿特利尔联邦共和国', 'Publika Keltik de Ataliar'])}<div>${bi(['阿特利尔与沃尔均为虚构，这里不是现实中的政府', 'Ataliar ko Vol esta un narva. Ta gover ni esta verdik.'])}</div></div></footer>`;
}
const clock = () => { const n = E.volNow(Date.now()); if (n.day !== now.day) { location.reload(); return; } now = n; $('#clk').textContent = plain([`${full(n)[0]} ${hm(n.hour)}`, `${full(n)[1]}, ${hm(n.hour)}`]); };

/* ---------- 首页 ---------- */
const SERV = [
  [['公民身份与生活', 'Kina ko dorva'], [[['出生、死亡、婚姻与民事', 'Naksal, morkal ko mevra'], 'home-affairs.html?s=civil'], [['护照与通行证', 'Pasatorma'], 'home-affairs.html?s=pass'], [['签证', 'Entratorma'], 'foreign-affairs.html?s=visa'], [['医疗', 'Medikte'], 'health.html']]],
  [['天气与出行', 'Seiral ko travla'], [[['天气预报与预警', 'Seiral ko preklamals'], 'weather/index.html', ['国家气象厅', 'Meteorofra']], [['实时路况', 'Al veras takara'], 'transport/index.html', ['联邦交通局', 'Travofra']], [['火车', 'Fernikvera'], 'rail/index.html', ['阿特利尔国家铁路，独立公司', 'Un merkorpa librik']], [['出国旅行建议', 'Travla en lo taras'], 'foreign-affairs.html?s=travel']]],
  [['工作与税务', 'Obra ko fiskal'], [[['缴税', 'Fiskalkolval'], 'economy.html?s=tax'], [['企业登记', 'Merkorpa'], 'economy.html?s=firm'], [['基本生活保障', 'Vivral'], 'economy.html?s=base'], [['政府招聘', 'Obra en gover'], 'jobs.html']]],
  [['时间与研究', 'Kara ko reskal'], [[['国家标准时', 'Kara de Ataliar'], 'time-service.html'], [['研究与统计', 'Reskal ko numras'], 'data-research.html']]],
];
const index = () => [...Object.values(DEPT).flatMap((d) => Object.entries(d.services).map(([k, x]) => [x.n, `${d.href}?s=${k}`])), ...SERV.flatMap(([, l]) => l.map(([n, h]) => [n, h])), ...[COUNCIL, ...SEVEN].flatMap((o) => [[o.n, 'departments.html#' + o.id], ...o.l]), ...[...AGENCY, ...FREE, ...FIRM].filter((o) => o.h).map((o) => [o.n, o.h]), ...G0.flatMap((g) => g.items.map((i) => [i.t, `gazette.html?n=${g.y}-${g.no}`]))];
let live = null;
function takara() {
  if (live) return live;
  E.prepare(B);
  const moms = new Map(), mom = (t) => { const k = t.toFixed(3); if (!moms.has(k)) moms.set(k, E.moment(B, t, { issue: now.day, script })); return moms.get(k); }, O = { M: (d, h) => mom(d + h / 28) };
  const c = B.c.find((x) => x[0] === '叙拉古'), o = E.now(mom(now.t), E.site(B, c[4], c[5], c[8], c[9])), N = roadnet(E, FL, B, RDJ, now.day, mom), sh = N.levels(0).filter((z) => z.l === 3).length, hol = noTrain(E.dayToDate(now.day));
  const bad = LINES.filter((l) => l.st.some((s) => { const x = B.c.find((y) => y[0] === s); return wx(E.daySummary(B, E.site(B, x[4], x[5], x[8], x[9]), now.day, O, 4))[0] >= 2; })).length, a = E.dayToDate(now.day);
  const fest = a.m === 12 && a.d < 18 ? [['圣安卡洛斯日，12 月 18 日至 21 日', 'Ankaloskana, 18 vi 21 de Dedovkama'], 18 - a.d] : a.m === 12 && a.d <= 21 ? [['圣安卡洛斯日', 'Ankaloskana'], 0] : a.m === 12 ? [['新年，1 月 1 日至 5 日', 'Primkana, 1 vi 5 de Unkama'], 27 - a.d] : a.m === 1 && a.d <= 5 ? [['新年', 'Primkana'], 0] : null;
  return live = [[['叙拉古的天气', 'Seiral en Syrakuse'], [`${WX[o.ic]?.[0] || ''} ${String(Math.round(o.T)).replace('-', '−')}°`, `${WX[o.ic]?.[1] || ''}, ${String(Math.round(o.T)).replace('-', '−')}°`], 'weather/index.html'], [['预警', 'Preklamals'], top ? [`最高${COL[top.l][0]}，${HZ[top.h][0]}`, `Supra ${COL[top.l][1]}, ${HZ[top.h][1]}`] : ['没有预警', 'Ni un preklamal'], 'weather/warnings.html'], [['公路', 'Al veras'], sh ? [`${sh} 段封闭`, `${sh} klosa`] : ['全部开放', 'Klara'], 'transport/index.html'], [['火车', 'Fernikvera'], hol ? ['今天没有火车', 'Takana ni un fernikvera'] : bad ? [`${bad} 条线路受天气影响`, `${bad} avra tardal`] : ['正常', 'Klara'], 'rail/status.html'], ...(fest ? [[['假期', 'Festa'], fest[1] ? [`${fest[0][0]}，还有 ${fest[1]} 天`, `${fest[0][1]}, posta ${fest[1]} kanas`] : fest[0], 'gazette.html']] : [])];
}
const gz = (g, i) => `<li><a href="gazette.html?n=${g.y}-${g.no}">${bi(i.t)}</a><small>${plain(date(g))}，${plain(ORG.get(i.org)?.n || COUNCIL.n)}</small></li>`;
function home() {
  const N = G0.flatMap((g) => g.items.map((i) => gz(g, i))).slice(0, 4);
  return shell(`<div class="hero"><div class="w"><h1>${bi(['欢迎来到阿特利尔联邦政府', 'Bona venra en Ataliar'])}</h1><form class="search" role="search"><input id="q" type="search" autocomplete="off" placeholder="${plain(['搜索服务、机构和公报', 'Viski un servo, un ofra, un folia'])}" aria-label="${plain(['搜索', 'Viski'])}"><button aria-label="${plain(['搜索', 'Viski'])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a6 6 0 1 0 .01 0ZM14.5 14.5 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><div class="res" id="res" hidden></div></form><div class="hot"><span>${plain(['常用', 'Takara'])}</span>${[[['天气', 'Seiral'], 'weather/index.html'], [['路况', 'Al veras'], 'transport/index.html'], [['火车', 'Fernikvera'], 'rail/index.html']].map(([n, h]) => `<a href="${h}">${plain(n)}</a>`).join('')}</div></div></div>
<div class="w mn"><div class="grid"><div><h2>${bi(['政府服务', 'Servos de gover'])}</h2>${SERV.map(([n, l]) => `<h3>${bi(n)}</h3><ul class="ls">${l.map(([a, h, s]) => `<li><a href="${h}">${bi(a)}</a>${s ? `<small>${plain(s)}</small>` : ''}</li>`).join('')}</ul>`).join('')}</div>
<div><h2>${bi(['现在', 'Takara'])}</h2><dl class="now">${takara().map(([n, x, h]) => `<dt><a href="${h}">${bi(n)}</a></dt><dd>${plain(x)}</dd>`).join('')}</dl><h2 style="margin-top:40px">${bi(['联邦公报', 'Folia Leksik'])}</h2><ul class="ls">${N.join('') || `<li>${plain(['没有公报', 'Ni un folia'])}</li>`}</ul></div></div></div>
<div class="grey"><div class="w g3"><div><h4>${bi(['行政院与七部', 'Goverkonsil ko al nor ofras'])}</h4><ul>${[COUNCIL, ...SEVEN].map((o) => `<li><a href="${o.h || 'departments.html#' + o.id}">${bi(o.n)}</a></li>`).join('')}</ul></div><div><h4>${bi(['不归行政院管的机构', 'Ofras librik'])}</h4><ul>${FREE.map((o) => `<li>${o.h ? `<a href="${o.h}">${bi(o.n)}</a>` : bi(o.n)}</li>`).join('')}</ul></div><div><h4>${bi(['信息公开', 'Transpal'])}</h4><ul><li><a href="laws.html">${bi(['法规', 'Al leksmos'])}</a></li><li><a href="transparency.html">${bi(['申请公开文件', 'Kvera un torma'])}</a></li><li><a href="transparency.html#disclosure-records">${bi(['过往披露', 'Al tormas kavo'])}</a></li><li><a href="contact-form.html">${bi(['联系政府', 'Skrida vi al gover'])}</a></li></ul></div></div></div>`);
}

/* ---------- 政府机构 ---------- */
const card = (o, c = '') => `<div class="card ${c}"${o.id ? ` id="${o.id}"` : ''}><h3>${o.h ? `<a href="${o.h}">${bi(o.n)}</a>` : bi(o.n)}</h3><p>${bi(o.x)}</p>${o.l ? `<div>${o.l.map(([n, h]) => `<a href="${h}">${plain(n)}</a>`).join('')}</div>` : ''}</div>`;
const orgs = () => shell(`<div class="w mn"><h1>${bi(['政府机构', 'Al ofras de gover'])}</h1><p class="lead">${bi(['最高行政权不授予任何一个人，而授予由七名委员组成的行政院。七名委员各掌一部。', 'Al forsa de gover ni esta de un kina. Nor goverons dekra en un, ko un goveron avra un ofra.'])}</p>
<section class="cat"><h2>${bi(['行政院与七部', 'Goverkonsil ko al nor ofras'])}</h2><div class="cards">${card(COUNCIL, 'k')}${SEVEN.map((o) => card(o)).join('')}</div></section>
<section class="cat"><h2>${bi(['专业机构', 'Ofras de komprete'])}</h2><div class="cards">${AGENCY.map((o) => card(o)).join('')}</div></section>
<section class="cat"><h2>${bi(['不归行政院管的机构', 'Ofras librik'])}</h2><p>${bi(['它们不听行政院的命令，有的专门监督行政院。', 'Al Goverkonsil ni povu norva ta ofras. Uns esta inspektors de al Goverkonsil.'])}</p><div class="cards">${FREE.map((o) => card(o, 'f')).join('')}</div></section>
<section class="cat"><h2>${bi(['公司与地方政府', 'Merkorpas ko konsils'])}</h2><div class="cards">${FIRM.map((o) => card(o, 'f')).join('')}</div></section></div>`, plain(['政府机构', 'Al ofras']));

/* ---------- 部门门面：一套骨架，内容在 gov/dept/ ---------- */
function dept() {
  const D = DEPT[document.body.dataset.org], o = ORG.get(D.id), k = Q.get('s'), S = D.services[k], url = (x) => `${D.href}?s=${x}`;
  let M; const mm = {}, wx = (z) => { if (!M) { E.prepare(B); M = E.moment(B, now.t, { issue: now.day, script }); } const x = B.c.find((y) => y[0] === z); return E.now(M, E.site(B, x[4], x[5], x[8], x[9])); };
  const hd = E.dayToDate(now.day), fest = (hd.m === 12 && (hd.d === 16 || (hd.d >= 18 && hd.d <= 21))) || (hd.m === 1 && hd.d <= 5), open = [['办公', 'Obra'], fest ? ['假期，临时值班', 'Festa. Al viglors servo'] : now.hour >= 9 && now.hour < 18 ? ['正在办公，18:00 结束', 'Klara vi 18:00'] : ['已下班，09:00 开始', 'Klosa vi 09:00']];
  const c = { E, B, now, bi, plain, date, wx, memo: (k, f) => mm[k] ??= f(), warn: (day, l) => (FC.w || []).filter((w) => w.d === day - FC.day && w.l >= l), prov: (z) => B.c.find((x) => z.startsWith(x[0]))?.[1] || z };
  const bold = (x) => x.map((z) => z.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')), body = (b) => b.map(([t, x, u]) => t === 'h' ? `<h3>${bi(x)}</h3>` : t === 'k' ? `<dl class="kv">${Object.entries({ who: ['适用对象', 'Por kvera'], doc: ['所需材料', 'Al tormas'], fee: ['费用', 'Pagal'], time: ['期限', 'Kara'], at: ['受理机关', 'Ofra'] }).filter(([z]) => x[z]).map(([z, l]) => `<dt>${bi(l)}</dt><dd>${bi(x[z])}</dd>`).join('')}</dl>` : t === 'o' ? `<ol class="dot">${x.map((y) => `<li>${bi(bold(y))}</li>`).join('')}</ol>` : t === 'a' ? `<p><a class="go" href="${u}">${bi(x)}</a></p>` : t === 'q' ? `<blockquote>${bi(x)}</blockquote>` : t === 'l' ? `<ul class="dot">${x.map((y) => `<li>${bi(bold(y))}</li>`).join('')}</ul>` : `<p>${bi(x)}</p>`).join('');
  const band = (h, x) => `<div class="band"><div class="w"><div class="bc"><a href="index.html">${plain(['首页', 'Mela'])}</a> › <a href="departments.html">${plain(['政府机构', 'Al ofras'])}</a> › ${S ? `<a href="${D.href}">${plain(o.n)}</a> › ${plain(S.n)}` : plain(o.n)}</div><h1>${bi(h)}</h1>${x ? `<p>${bi(x)}</p>` : ''}</div></div>`;
  const list = (g) => `<h3>${bi(g[0])}</h3><ul class="ls">${g[1].map((x) => `<li><a href="${url(x)}"${x === k ? ' aria-current="page"' : ''}>${bi(D.services[x].n)}</a>${S ? '' : `<small>${bi(D.services[x].x)}</small>`}</li>`).join('')}</ul>`;
  const st = `style="--d:${D.color};--dd:${D.dark}"`;
  if (S?.ch) return shell(`<div class="dept" ${st}>${band(S.n)}<div class="w mn"><div class="grid gd"><div class="guide"><p class="sum">${bi(S.sum)}</p><dl class="kv">${S.meta.map(([l, x, h]) => `<dt>${bi(l)}</dt><dd>${h ? `<a href="${h}">${bi(x)}</a>` : bi(x)}</dd>`).join('')}</dl>${S.ch.map(([t, b], i) => `<section id="c${i + 1}"><h2><i>${i + 1}</i>${bi(t)}</h2>${body(b)}</section>`).join('')}<section class="hist"><h2>${bi(['修订记录', 'Al re-leksals'])}</h2><dl class="kv">${S.hist.map(([d, x]) => `<dt>${bi(d)}</dt><dd>${bi(x)}</dd>`).join('')}</dl></section></div><aside><nav class="toc" aria-label="${plain(['目录', 'Al partas'])}"><h2>${bi(['目录', 'Al partas'])}</h2><ol>${S.ch.map(([t], i) => `<li><a href="#c${i + 1}">${plain(t)}</a></li>`).join('')}</ol><button class="pr" data-print>${plain(['打印本指南', 'Porta su torma'])}</button></nav></aside></div></div></div>`);
  if (S) return shell(`<div class="dept" ${st}>${band(S.n)}<div class="w mn"><div class="grid"><div class="guide">${S.live ? S.live(c) : ''}${body(S.b)}</div><aside><h2>${bi(o.n)}</h2>${D.groups.map(list).join('')}</aside></div></div></div>`);
  const N = G0.flatMap((g) => g.items.filter((i) => i.org === D.id).map((i) => gz(g, i))).slice(0, 4);
  return shell(`<div class="dept" ${st}>${band(o.n, D.lead)}<div class="w"><section class="ops"><h2>${bi(D.ops.n)}</h2><div>${D.ops.l.map(([n, x]) => `<div><b>${bi(n)}</b><span>${bi(x)}</span></div>`).join('')}</div></section></div>
<div class="w mn"><div class="grid"><div><h2>${bi(['服务与信息', 'Servos'])}</h2>${D.groups.map(list).join('')}</div><div><div class="warnbox"><b>${bi(D.box.n)}</b><p>${bi(D.box.x)}</p><a href="${url(D.box.s)}">${plain(['怎么做', 'Kve ena devu fara'])}</a></div><h2>${bi(['本部现在', 'Takara'])}</h2><dl class="now">${[...D.live(c), open].map(([n, x, h]) => `<dt>${h ? `<a href="${url(h)}">${bi(n)}</a>` : bi(n)}</dt><dd>${plain(x)}</dd>`).join('')}</dl><h2 style="margin-top:40px">${bi(['本部公报', 'Folia Leksik'])}</h2><ul class="ls">${N.join('') || `<li>${plain(['最近没有', 'Ni un'])}</li>`}</ul></div></div></div>
<div class="grey"><div class="w"><h2>${bi(['主要负责人', 'Al servons'])}</h2><div class="ppl">${D.people.map(([t, n]) => `<div><i class="${n ? '' : 'no'}" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M9 4l7 8h8l7-8 2 14-5 9-8 9-8-9-5-9z"/></svg></i><div><b>${n ? bi(n) : `<em>${plain(['待公布', 'Posta'])}</em>`}</b><span>${bi(t)}</span></div></div>`).join('')}</div>${D.bodies ? `<h2 style="margin-top:34px">${bi(['下属机构', 'Al ofras'])}</h2><ul class="bod">${D.bodies.map((x) => `<li>${x[2] ? `<a href="${x[2]}">${bi(x)}</a>` : bi([x[0], x[1]])}</li>`).join('')}</ul>` : ''}<div class="addr">${D.addr.map((x) => `<span>${bi(x)}</span>`).join('')}<i>${bi(D.motto)}</i></div></div></div></div>`);
}

/* ---------- 联邦公报 ---------- */
const KIND = { urgent: ['联邦主席临时命令', 'Urgentnorval de Presidon'], decree: ['行政院令', 'Leksal de Goverkonsil'], notice: ['通告', 'Klamal'] }, no = (g) => [`第 ${g.no} 号`, `Folia ${g.no}`];
const mast = (g) => `<div class="mast"><div><span class="flag"><img src="gov/emblem.png" alt=""></span><span><h1>${plain(['联邦公报', 'Folia Leksik'])}</h1><small>GOVERKONSIL${mode === 'at' ? '' : ' · FOLIA LEKSIK'}</small></span></div>${g ? `<b>${plain([`AG ${g.y} 年 ${no(g)[0]}`, `${no(g)[1]}, ${g.y}`])}</b>` : ''}</div><div class="sub"><span>${g ? plain([`叙拉古，${full(g)[0]} ${hm(g.h)} 发布`, `Syrakuse, ${full(g)[1]}, ${hm(g.h)}`]) : plain(['法令与通告，以刊登在公报上的为准', 'Un leksal ke ni esta en al folia ni esta leksal'])}</span><span>${plain(['内阁办公厅编印', 'Kabinetofra'])}</span></div>`;
function gazette() {
  const k = Q.get('n'), g = G0.find((x) => `${x.y}-${x.no}` === k), c = plain(['联邦公报', 'Folia Leksik']);
  if (!g) return shell(`<div class="w mn" style="padding-top:10px">${mast()}${G0.map((x) => `<div class="iss"><div><b>${plain(no(x))}</b>${plain(full(x))}</div><ul>${x.items.map((i) => `<li><a href="?n=${x.y}-${x.no}">${bi(i.t)}</a><small>${plain(KIND[i.kind])}，${plain(ORG.get(i.org)?.n || COUNCIL.n)}，${i.doc}</small></li>`).join('')}</ul></div>`).join('')}<p style="margin-top:24px">${bi(['AG 2093 年 11 月 20 日以前的公报仍在整理。', 'Al folias ante 20 de Deunkama, 2093, ni esta en ta mela.'])}</p></div>`, c);
  return shell(`<div class="w mn" style="padding-top:10px">${mast(g)}${g.items.map((i) => `<article class="doc"><div class="hd"><small>${plain(KIND[i.kind])}</small><h2>${bi(i.t)}</h2><small>${i.doc}</small></div>${i.to ? `<p class="to">${bi(i.to)}：</p>` : ''}${i.pre ? `<p class="pre">${bi(i.pre)}</p>` : ''}<div class="art">${arts(i).map((p, n) => p.c ? `<h3>${bi(p.c)}</h3>` : `<b>${i.b.length > 1 ? plain([i.kind !== 'notice' || i.to ? `第 ${p.n} 条` : `${p.n}`, i.to ? `Artila ${p.n}` : `${p.n}`]) : ''}</b><span>${bi(p.x)}</span>`).join('')}</div><div class="sig"><span>${plain(ORG.get(i.org)?.n || COUNCIL.n)}<small>${plain(full(g))}</small></span></div></article>`).join('')}<p style="margin-top:40px"><a href="gazette.html">${plain(['全部公报', 'Al folias'])}</a></p></div>`, `<a href="gazette.html">${c}</a> › ${plain(no(g))}`);
}

const arts = (i) => { let n = 0; return i.b.map((p) => p[0] === 'c' ? { c: p[1] } : { n: ++n, x: p }); };

/* ---------- 法规库 ---------- */
const LST = { v: ['现行', 'Valgiv'], d: ['起草中', 'Ver skrida'], r: ['重订中', 'Ver re-leksa'] };
function laws() {
  const l = LAWS.find((x) => x.id === Q.get('l')), c = plain(['法规', 'Al leksmos']);
  if (!l) return shell(`<div class="w mn"><h1>${bi(['法规', 'Al leksmos'])}</h1><p class="lead">${bi(['联邦现行和正在起草的法律。条文以刊登在联邦公报上的为准。', 'Al leksmos de Ataliar. Al verdik esta en Folia Leksik.'])}</p>${['v', 'r', 'd'].map((k) => `<section class="cat"><h2>${bi(LST[k])}</h2><ul class="ls lw">${LAWS.filter((x) => x.st === k).map((x) => `<li>${x.a ? `<a href="?l=${x.id}">${bi(x.n)}</a>` : `<b>${bi(x.n)}</b>`}${x.y ? ` <span>${x.y}</span>` : ''}<small>${bi(x.x)} ${plain(x.by)}</small></li>`).join('')}</ul></section>`).join('')}</div>`, c);
  return shell(`<div class="w mn" style="padding-top:10px"><article class="doc"><div class="hd"><small>${plain(l.by)}</small><h2>${bi(l.n)}</h2><small>${bi(l.part || LST[l.st])}</small></div><div class="art">${(l.a || []).map(([n, x]) => n === 'c' ? `<h3>${bi(x)}</h3>` : `<b id="a${n}">${plain([`第 ${n} 条`, `Artila ${n}`])}</b><span>${bi(x)}</span>`).join('')}</div></article><p style="margin-top:40px"><a href="laws.html">${plain(['全部法规', 'Al leksmos'])}</a></p></div>`, `<a href="laws.html">${c}</a> › ${plain(l.n)}`);
}

/* ---------- 运行 ---------- */
const TT = { home: ['阿特利尔联邦政府 - GOV.AT', 'Gover de Ataliar - GOV.AT'], orgs: ['政府机构 - GOV.AT', 'Al ofras - GOV.AT'], gazette: ['联邦公报 - GOV.AT', 'Folia Leksik - GOV.AT'], laws: ['法规 - GOV.AT', 'Al leksmos - GOV.AT'] };
if (page === 'dept') { const D = DEPT[document.body.dataset.org], n = (D.services[Q.get('s')] || ORG.get(D.id)).n; TT.dept = [`${n[0]} - GOV.AT`, `${n[1]} - GOV.AT`]; }
function render() { document.body.className = mode === 'both' ? 'both' : 'only-' + mode; document.documentElement.lang = mode === 'at' ? 'art-x-ataliar' : 'zh-CN'; document.title = plain(TT[page]); const y = scrollY; app.innerHTML = { home, orgs, gazette, dept, laws }[page](); clock(); scrollTo({ top: y, behavior: 'instant' }); }
function find() { const v = $('#q').value.trim().toLowerCase(), box = $('#res'); if (!v) { box.hidden = true; return; } const seen = new Set(), l = index().filter(([n, h]) => (n[0].toLowerCase().includes(v) || n[1].toLowerCase().includes(v)) && !seen.has(n[0]) && seen.add(n[0])).slice(0, 8); box.hidden = false; box.innerHTML = l.map(([n, h]) => `<a href="${h}">${bi(n)}</a>`).join('') || `<p>${plain(['没有找到', 'Ni kavo viski'])}</p>`; }
app.addEventListener('click', (e) => { if (e.target.closest('[data-print]')) { print(); return; } const b = e.target.closest('[data-lang]'); if (b) { mode = b.dataset.lang; store.set('met-lang', mode); render(); } else if ($('#res') && !e.target.closest('.search')) $('#res').hidden = true; });
app.addEventListener('input', (e) => { if (e.target.id === 'q') find(); });
app.addEventListener('submit', (e) => { e.preventDefault(); find(); const a = $('#res a'); if (a) a.focus(); });
render();
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
setInterval(clock, 5000);
