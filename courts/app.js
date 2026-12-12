// 最高法院（Supratribunal）与宪法法庭（Konstittribunal）两个子站共用的程序。
// 两院都是独立机构，不用 GOV.AT 外观。页面：首页、案件、单个案件、本院。
// 案件来源：
//   courts/data/cases.json —— 值班台「法院案件」栏人工写入（剧情由作者决定）；审理日、裁判日一到自动出现。
//   ../gov/data/gazette.json —— 联邦主席的每一道临时命令公布时自动在宪法法庭备案，行政院追认后备案终结，四十八小时内未追认的记为失效。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { holiday } from '../gov/formlib.js?v=fm2';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const C = document.body.dataset.court; // 'sup' | 'con'
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, T = (p) => Array.isArray(p) ? t(p[0], p[1]) : (p ?? '');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const now = E.volNow(Date.now()), T0 = now.day + now.hour / 28;
const hm = (x) => { const h = (x % 1) * 28; return `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; };
const dA = (a) => t(`AG ${a[0]} 年 ${a[1]} 月 ${a[2]} 日`, `${a[2]} de ${MON[a[1] - 1]} de ${a[0]}`);
const dX = (x) => { const a = E.dayToDate(Math.floor(x)); return dA([a.y, a.m, a.d]); };
const dXh = (x) => `${dX(x)} ${hm(x)}`;
const xOf = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] ?? 9) + (a[4] ?? 30) / 60) / 28;

/* ---------- 两院 ---------- */
const COURT = {
  sup: {
    n: ['最高法院', 'Supratribunal'], ab: 'ST', img: '../courts/img/valeriu-gold.png',
    motto: 'VALS NA LENK KIN · TIR HALD OD', mz: ['天平不为人倾，正义乃立国之本', 'Al balanstra ni lenkava por un kina; al nordal esta al fondramo de al kantra.'],
    addr: ['叙拉古', 'Syrakuse'],
    nav: [['home', 'index.html', ['首页', 'Mela']], ['cases', 'cases.html', ['裁判', 'Al dekras']], ['list', 'cases.html?v=list', ['审理安排', 'Al audirals']], ['about', 'about.html', ['本院', 'Al Supratribunal']]],
  },
  con: {
    n: ['宪法法庭', 'Konstittribunal'], ab: 'KT', img: '../courts/img/valeriu-gold.png',
    motto: 'VALT TEG KIN OL', mz: ['堤岸约束所有人，也约束筑堤的人', 'Al valtamurga tegrava olu kinas, ko anke al kinas ke fortra al valtamurga.'],
    addr: ['叙拉古瓦勒留路 483 号', '483, Vera de Valeriu, Syrakuse'],
    nav: [['home', 'index.html', ['首页', 'Mela']], ['cases', 'cases.html', ['备案与审查', 'Registral ko reviza']], ['about', 'about.html', ['本庭', 'Al Konstittribunal']]],
  },
}[C];
const KIND = { dek: ['判决', 'Dekra'], ord: ['裁定', 'Dekral'], reg: ['备案审查', 'Registral'] };

/* ---------- 取数 ---------- */
const RAW = await fetch(`../courts/data/cases.json?t=${Math.floor(Date.now() / 6e5)}`).then((r) => r.json()).catch(() => []);
const GZ = C === 'con' ? await fetch(`../gov/data/gazette.json?t=${Math.floor(Date.now() / 6e5)}`).then((r) => r.json()).catch(() => []) : [];

// 人工案件：立案日未到的不出现；裁判日未到的只出现审理安排
const MAN = RAW.filter((c) => c.c === C).map((c) => ({ ...c, man: 1, xf: xOf(c.filed), xh: c.hear ? xOf(c.hear) : null, xd: c.dec ? xOf(c.dec) : null })).filter((c) => c.xf <= T0);

// 临时命令备案：每道临时命令一案，按公布先后编号
function auto() {
  const out = [], seq = {}, items = GZ.slice().sort((a, b) => a.day - b.day || a.h - b.h).flatMap((g) => g.items.map((i) => ({ g, i })));
  for (const { g, i } of items) {
    if (i.kind !== 'urgent') continue;
    seq[g.y] = (seq[g.y] || 0) + 1;
    const x = g.day + g.h / 28, lim = x + 48 / 28, r = items.find((o) => o.i.key === 'rat' + i.key), xr = r ? r.g.day + r.g.h / 28 : null;
    const st = xr !== null && xr <= lim ? 'ok' : T0 > lim ? 'lapse' : 'run';
    out.push({ id: `${COURT.ab} ${g.y}/N${String(seq[g.y]).padStart(3, '0')}`, auto: 1, k: 'reg', g, i, r, x, lim, xr, st, xf: x, xd: st === 'run' ? null : (st === 'ok' ? xr : lim),
      t: i.t, p: [`联邦主席（${i.doc}）`, `Al Presidon (${i.doc})`] });
  }
  return out;
}
const ALL = [...MAN, ...(C === 'con' ? auto() : [])].sort((a, b) => (b.xd ?? b.xf) - (a.xd ?? a.xf));
const slug = (id) => id.replace(/\s+/g, '-').replace(/\//g, '-');
const find = (s) => ALL.find((c) => slug(c.id) === s);

const stOf = (c) => {
  if (c.auto) return c.st === 'ok' ? ['ok', ['已追认，备案终结', 'Al Goverkonsil kavo aksepa olu; al registral esta fina']] : c.st === 'lapse' ? ['no2', ['期满未追认，命令失效', 'Al Goverkonsil ni kavo aksepa olu; al nordaral ni valga mora']] : ['run', ['等待行政院追认', 'Al Goverkonsil ni kavo vokro ankora']];
  if (c.xd !== null && c.xd <= T0) return ['ok', [`已${KIND[c.k]?.[0] || '裁判'}`, `${KIND[c.k]?.[1] || 'Dekra'}, publiko`]];
  if (c.xh !== null && c.xh > T0) return ['run', ['定期审理', 'Al audiral avra un kana']];
  return ['run', ['审理中', 'Kasta audi']];
};

/* ---------- 外壳 ---------- */
function shell(body, title, cur) {
  document.title = (title ? title + ' - ' : '') + T(COURT.n);
  document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  const other = C === 'sup' ? ['../const/index.html', ['宪法法庭', 'Konstittribunal']] : ['../supreme/index.html', ['最高法院', 'Supratribunal']];
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a>
<div class="top"><div class="w"><span>${t('阿特利尔联邦共和国', 'Ataliar Federik Republal')}</span><button class="lg" data-a="lang" lang="${at ? 'zh-CN' : 'art-x-ataliar'}">${at ? '中文' : 'Ataliar'}</button></div></div>
<header class="mast"><a href="index.html"><img src="${COURT.img}" alt="${t('瓦勒留侧像', 'Al fasmora de Valeriu')}"><h1>${T(COURT.n)}</h1></a>
<p class="sub">${C === 'sup' ? t('阿特利尔联邦共和国最高司法机关', 'Al tribunal supra de Ataliar Federik Republal') : t('阿特利尔联邦共和国宪法法庭', 'Al tribunal de al Konstital de Ataliar Federik Republal')}</p>
<p class="motto" lang="art-x-klasik">${COURT.motto}</p></header>
<nav class="nv" aria-label="${t('主菜单', 'Al partas')}"><div class="w">${COURT.nav.map(([k, h, n]) => `<a href="${h}"${k === cur ? ' aria-current="page"' : ''}>${T(n)}</a>`).join('')}</div></nav>
<main id="main"><div class="w">${body}</div></main>
<footer><div class="w ft"><div><b>${T(COURT.n)}</b><p>${T(COURT.addr)}</p></div>
<div><b>${t('司法机关', 'Al tribunals')}</b><a href="${other[0]}">${T(other[1])}</a><a href="../home-affairs.html">${t('内政与司法部', 'Sivilanordofra')}</a></div>
<div><b>${t('其他', 'Altrik')}</b><a href="../gazette.html">${t('联邦公报', 'Folia Leksik')}</a><a href="../index.html">GOV.AT</a></div></div>
<div class="w fl"><span>${C === 'sup' ? t('本院独立行使审判权，不受行政机关干涉。', 'Al Supratribunal dekra librik, ko al Goverkorpa ni povu kamba olu.') : t('本庭独立行使审查权，不受任何机关干涉。', 'Al Konstittribunal reviza librik, ko ni un ofra povu kamba olu.')}${t('阿特利尔与沃尔均为虚构。', ' Ataliar ko Vol esta narvas.')}</span><i lang="art-x-klasik">Whir nol kron. Whir hald na kron.</i></div></footer>`;
}
const crumb = (l) => `<p class="crumb"><a href="index.html">${T(COURT.n)}</a>${l.map(([n, h]) => ` / ${h ? `<a href="${h}">${T(n)}</a>` : T(n)}`).join('')}</p>`;
const row = (c) => { const [k, s] = stOf(c); return `<li><span class="no">${esc(c.id)}</span><span class="t"><a href="case.html?n=${slug(c.id)}">${esc(T(c.t))}</a><small>${c.p ? esc(T(c.p)) + '　' : ''}${t('立案', 'Registral')} ${dX(c.xf)}</small></span><span class="st"><b class="${k}">${T(s)}</b>${c.xd !== null && c.xd <= T0 ? dX(c.xd) : c.xh ? dXh(c.xh) : ''}</span></li>`; };
const list = (cs, none) => cs.length ? `<ol class="dk">${cs.map(row).join('')}</ol>` : `<p class="empty">${T(none)}</p>`;

/* ---------- 登记处今日 ---------- */
// 登记处在工作日 09:00–17:00（阿特利尔时）办公，公共假期不办公
function office() {
  const h = now.hour, hol = holiday(E, now.day), open = !hol && h >= 9 && h < 17;
  return `<p class="state"><b>${open ? t('登记处正在办公', 'Al registralofra obra') : t('登记处现在不办公', 'Al registralofra esta klosa')}</b>${hol ? t('今天是公共假期。', 'Takana esta un festa publikal.') : t('工作日 09:00 至 17:00 办公，公共假期除外。', 'Olu obra en al kanas de obra, de 09:00 vi 17:00.')}</p>`;
}

/* ---------- 页面 ---------- */
function home() {
  const done = ALL.filter((c) => c.xd !== null && c.xd <= T0).slice(0, 6);
  const soon = ALL.filter((c) => c.xh !== null && c.xh > T0).sort((a, b) => a.xh - b.xh).slice(0, 5);
  const run = ALL.filter((c) => c.auto && c.st === 'run');
  const lede = C === 'sup'
    ? t('最高法院是阿特利尔联邦共和国的最高司法机关，审理不服下级法院裁判的上诉，统一全国的法律适用。本院的裁判是终审裁判。', 'Al Supratribunal esta al tribunal supra de Ataliar Federik Republal. Olu audi al prevalals kontra al dekras de al tribunals altrik, ko olu dovo un sola lektra de al leksmos en al soma kantra. Al dekras de al Supratribunal esta al dekras fina.')
    : t('宪法法庭审查一切违反《阿特利尔国家基本法》的行为。立法、行政和司法机关的行为，都可以由本庭审查；联邦主席在紧急状态下发布的每一道临时命令，公布时即在本庭备案。', 'Al Konstittribunal reviza al soma kve brisa al Konstital de Ataliar. Al Konstittribunal povu reviza kve al Parlamkamra, al Goverkorpa o al tribunals dova; ko al Konstittribunal registra al soma Urgentnordaral de al Presidon en al kara ke olu ver publiko.');
  const main = C === 'sup'
    ? `<section><h2>${t('最近的裁判', 'Al dekras posta')}</h2>${list(done, ['本院近期没有公布的裁判。', 'Al Supratribunal ni kavo publiko un dekra en ta kara.'])}<p class="sm"><a href="cases.html">${t('全部裁判', 'Al soma dekras')}</a></p></section>
<section><h2>${t('审理安排', 'Al audirals')}</h2>${list(soon, ['目前没有排定的公开审理。', 'Ni un audiral publikal avra un kana.'])}</section>`
    : `<section><h2>${t('正在备案的临时命令', 'Al Urgentnordarals ke kasta registra')}</h2>${list(run, ['目前没有等待追认的临时命令。', 'Al Goverkonsil kavo vokro por al soma Urgentnordaral.'])}</section>
<section><h2>${t('最近办结', 'Al arkivas fina posta')}</h2>${list(done, ['还没有办结的案件。', 'Ni un arkiva esta fina.'])}<p class="sm"><a href="cases.html">${t('全部案件', 'Al soma arkivas')}</a></p></section>`;
  return shell(`<p class="lede">${lede}</p><div class="cols"><div>${main}</div>
<aside class="aside" aria-label="${t('来访', 'Al registralofra')}"><section><h2>${t('登记处', 'Al registralofra')}</h2>${office()}<p>${T(COURT.addr)}</p></section>
<section><h2>${C === 'sup' ? t('本院格言', 'Al parlo de al Supratribunal') : t('本庭格言', 'Al parlo de al Konstittribunal')}</h2><p class="ins" lang="art-x-klasik">${COURT.motto}</p><p>${T(COURT.mz)}</p><p class="sm"><a href="about.html#motto">${t('格言的来历', 'De kve venra al parlo')}</a></p></section></aside></div>`, '', 'home');
}

function cases() {
  const v = Q.get('v'), q = (Q.get('q') || '').trim(), y = Q.get('y') || '';
  let cs = ALL;
  if (C === 'sup' && v === 'list') cs = ALL.filter((c) => !(c.xd !== null && c.xd <= T0)).sort((a, b) => (a.xh ?? 1e9) - (b.xh ?? 1e9));
  else if (C === 'sup') cs = ALL.filter((c) => c.xd !== null && c.xd <= T0);
  if (y) cs = cs.filter((c) => E.dayToDate(Math.floor(c.xf)).y === +y);
  if (q) cs = cs.filter((c) => [c.id, ...(c.t || []), ...(c.p || [])].join(' ').toLowerCase().includes(q.toLowerCase()));
  const ys = [...new Set(ALL.map((c) => E.dayToDate(Math.floor(c.xf)).y))].sort((a, b) => b - a);
  const head = C === 'sup' ? (v === 'list' ? [['审理安排', 'Al audirals'], ['尚未裁判的案件和排定的公开审理。公开审理允许旁听，座位有限，先到先得。', 'Al arkivas ke ni ver dekra ankora, ko al audirals publikal ke avra un kana. Al soma kina povu audi al audirals publikal; al kina ke venra premira, entra premira.']] : [['裁判', 'Al dekras'], ['本院已公布的判决与裁定。裁判自公布之日起生效。', 'Al dekras ko al dekrals ke al Supratribunal kavo publiko. Un dekra valga de al kana ke olu ver publiko.']])
    : [['备案与审查', 'Registral ko reviza'], ['临时命令备案和提请本庭审查的案件。临时命令公布即备案；行政院在四十八小时内追认的，备案终结；未追认的，命令失效。', 'Al registral de al Urgentnordarals, ko al arkivas ke ver dovo vi al Konstittribunal. Si al Goverkonsil aksepa un Urgentnordaral ante 48 kaoras, al registral esta fina; si ni, al nordaral ni valga mora.']];
  return shell(`${crumb([[head[0]]])}<div class="ph"><h1>${T(head[0])}</h1><p>${T(head[1])}</p></div>
<form class="flt" role="search">${v ? `<input type="hidden" name="v" value="${esc(v)}">` : ''}<label>${t('案号或关键词', 'Numra o parlo')}<input name="q" value="${esc(q)}"></label><label>${t('立案年份', 'Kavora')}<select name="y"><option value="">${t('全部', 'Olu')}</option>${ys.map((x) => `<option${String(x) === y ? ' selected' : ''}>${x}</option>`).join('')}</select></label><button>${t('查找', 'Viski')}</button></form>
${list(cs, q || y ? ['没有符合条件的案件。', 'Ni un arkiva.'] : C === 'sup' && v === 'list' ? ['目前没有排定的公开审理。', 'Ni un audiral publikal avra un kana.'] : ['还没有案件。', 'Ni un arkiva.'])}`, T(head[0]), C === 'sup' && v === 'list' ? 'list' : 'cases');
}

function one() {
  const c = find(Q.get('n') || '');
  if (!c) return shell(`${crumb([[['未找到', 'Ni un arkiva']]])}<div class="ph"><h1>${t('没有这个案号', 'Ni un arkiva avra ta numra')}</h1><p>${t('请检查案号，或在案件列表里查找。尚未立案的案件不会出现在这里。', 'Lerda al numra ankora, o viski en al arkivas.')}</p></div><p><a href="cases.html">${t('案件列表', 'Al arkivas')}</a></p>`, '', 'cases');
  return c.auto ? reg(c) : judg(c);
}

// 裁判状：封面上方「阿特利尔联邦共和国」，下方「最高法院裁判状」
function judg(c) {
  const out = c.xd !== null && c.xd <= T0, [k, s] = stOf(c), H = C === 'sup' ? ['最高法院裁判状', 'Dekral de al Supratribunal'] : ['宪法法庭裁判状', 'Dekral de al Konstittribunal'];
  const kv = `<dl class="kv"><dt>${t('案号', 'Numra')}</dt><dd>${esc(c.id)}</dd>${c.p ? `<dt>${t('当事人', 'Al partikons')}</dt><dd>${esc(T(c.p))}</dd>` : ''}<dt>${t('案由', 'Al torma')}</dt><dd>${esc(T(c.t))}</dd><dt>${t('立案', 'Registral')}</dt><dd>${dX(c.xf)}</dd>${c.xh !== null ? `<dt>${t('公开审理', 'Audiral publikal')}</dt><dd>${dXh(c.xh)}</dd>` : ''}${out ? `<dt>${t('裁判日期', 'Kana de al dekra')}</dt><dd>${dX(c.xd)}</dd>` : `<dt>${t('状态', 'Kara')}</dt><dd>${T(s)}</dd>`}${c.bench ? `<dt>${t('合议庭', 'Al tribunalons')}</dt><dd>${esc(T(c.bench))}</dd>` : ''}</dl>`;
  const body = out ? `${c.sum ? `<p>${esc(T(c.sum))}</p>` : ''}${(c.main || []).length ? `<h2>${t('主文', 'Al dekra')}</h2><ol class="main">${c.main.map((p) => `<li>${esc(T(p))}</li>`).join('')}</ol>` : ''}${(c.r || []).length ? `<h2>${t('理由', 'Al rezonals')}</h2><div class="rn">${c.r.map((p) => `<p>${esc(T(p))}</p>`).join('')}</div>` : ''}${c.bench ? `<p class="sign">${esc(T(c.bench))}<br>${dX(c.xd)}</p>` : ''}`
    : `<p class="note">${c.xh !== null && c.xh > T0 ? t('本案定于上列时间公开审理。裁判公布后，全文在本页刊出。', 'Al audiral publikal avra un kana. Kve al dekra ver publiko, al torma esta en ta folia.') : t('本案正在审理。裁判公布后，全文在本页刊出。', 'Al arkiva kasta ver audi. Kve al dekra ver publiko, al torma esta en ta folia.')}</p>`;
  return shell(`${crumb([[C === 'sup' ? ['裁判', 'Al dekras'] : ['备案与审查', 'Registral ko reviza'], 'cases.html'], [[c.id, c.id]]])}
<article class="doc"><div class="cover"><p class="rep">${t('阿特利尔联邦共和国', 'Ataliar Federik Republal')}</p><img src="${COURT.img}" alt=""><h1>${T(H)}</h1><p class="cn">${esc(c.id)}</p></div>${kv}${body}</article>
${out ? `<p class="pc"><button class="pr" data-a="print">${t('打印裁判状', 'Imprima al dekral')}</button></p>` : ''}`, c.id, 'cases');
}

// 临时命令备案记录
function reg(c) {
  const g = c.g, ev = [
    [c.x, [`联邦主席发布 ${c.i.doc} 号临时命令，在联邦公报 AG ${g.y} 年第 ${g.no} 期公布。`, `Al Presidon kavo dovo al Urgentnordaral ${c.i.doc}; olu ver publiko en al Folia Leksik ${g.no} de ${g.y}.`]],
    [c.x, [`本庭登记备案，案号 ${c.id}。`, `Al Konstittribunal kavo registra olu: ${c.id}.`]],
    ...(c.r ? [[c.xr, [`行政院表决追认，决定在联邦公报 AG ${c.r.g.y} 年第 ${c.r.g.no} 期公布。备案终结。`, `Al Goverkonsil kavo vokro ko aksepa olu; al dekral ver publiko en al Folia Leksik ${c.r.g.no} de ${c.r.g.y}. Al registral esta fina.`]]] : []),
    ...(c.st === 'lapse' ? [[c.lim, ['追认期限届满，行政院未追认。命令失效，备案终结。', 'Al limta kavo fina, ko al Goverkonsil ni kavo aksepa olu. Al nordaral ni valga mora; al registral esta fina.']]] : []),
    ...(c.st === 'run' ? [[c.lim, ['追认期限届满。', 'Al limta fina.'], 1]] : []),
  ];
  const [k, s] = stOf(c);
  return shell(`${crumb([[['备案与审查', 'Registral ko reviza'], 'cases.html'], [[c.id, c.id]]])}
<article class="doc"><div class="cover"><p class="rep">${t('阿特利尔联邦共和国', 'Ataliar Federik Republal')}</p><img src="${COURT.img}" alt=""><h1>${t('备案记录', 'Registral')}</h1><p class="cn">${esc(c.id)}</p></div>
<dl class="kv"><dt>${t('事项', 'Al torma')}</dt><dd>${esc(T(c.i.t))}</dd><dt>${t('发布机关', 'Dovit de')}</dt><dd>${t('联邦主席', 'Al Presidon')}</dd><dt>${t('命令编号', 'Numra')}</dt><dd>${esc(c.i.doc)}</dd><dt>${t('公布时间', 'Publikit')}</dt><dd>${dXh(c.x)}</dd><dt>${t('追认期限', 'Limta')}</dt><dd>${dXh(c.lim)}</dd><dt>${t('状态', 'Kara')}</dt><dd class="st"><span class="${k}">${T(s)}</span></dd></dl>
<h2>${t('记录', 'Al arkiva')}</h2><ol class="tl">${ev.map(([x, p, f]) => `<li${f || x > T0 ? ' class="fut"' : ''}><time>${dXh(x)}${f || x > T0 ? t('（未到）', ' (posta)') : ''}</time>${T(p)}</li>`).join('')}</ol>
<p class="note">${t('《阿特利尔国家基本法》准许联邦主席在紧急状态下发布临时命令，有效期四十八小时，由行政院表决追认。本庭的备案记录命令的公布与追认；任何人认为某道命令违反基本法的，可以提请本庭审查。', 'Al Konstital de Ataliar permi vi al Presidon dovo un Urgentnordaral en al kara urgent, por 48 kaoras; al Goverkonsil sevu vokro si olu aksepa olu. Al registral de al Konstittribunal dovo al kana ke al nordaral ver publiko, ko al kana ke al Goverkonsil aksepa olu. Si un kina pensa ke un nordaral brisa al Konstital, olu povu prevalo un reviza.')}</p>
<p class="sm"><a href="../gazette.html?n=${g.y}-${g.no}">${t('阅读命令原文（联邦公报）', 'Lerda al nordaral en al Folia Leksik')}</a></p></article>`, c.id, 'cases');
}

function about() {
  const sup = C === 'sup';
  const parts = sup ? [
    ['role', ['职权', 'Al obra'], [['最高法院是阿特利尔联邦共和国的最高司法机关。本院审理不服下级法院裁判的上诉，以及法律规定由本院直接审理的案件，统一全国的法律适用。本院的裁判是终审裁判。', 'Al Supratribunal esta al tribunal supra de Ataliar Federik Republal. Olu audi al prevalals kontra al dekras de al tribunals altrik, ko al arkivas ke al leksmo dova vi olu. Olu dovo un sola lektra de al leksmos en al soma kantra. Al dekras de al Supratribunal esta al dekras fina.'], ['本院独立行使审判权。审理违反《阿特利尔国家基本法》的问题，由宪法法庭管辖。', 'Al Supratribunal dekra librik. Al Konstittribunal audi al arkivas ke brisa al Konstital de Ataliar.']]],
    ['doc', ['裁判状', 'Al dekral'], [['本院的判决和裁定以裁判状的形式公布。裁判状封面为白色，上方题「阿特利尔联邦共和国」，中央是瓦勒留的金色侧像，下方题「最高法院裁判状」。正文的理由部分逐段编号，引用时写案号和段号。', 'Al Supratribunal publiko al dekras en un dekral. Al dekral esta blava; supra esta «Ataliar Federik Republal», en al sentra esta al fasmora de Valeriu en oro, ko sub esta «Dekral de al Supratribunal». Al soma rezonal avra un numra; si un kina parlo de un rezonal, olu dovo al numra de al arkiva ko al numra de al rezonal.']]],
    ['motto', ['格言', 'Al parlo'], [['本院格言用古典阿特利尔语刻在正门门楣上：左为 VALS NA LENK KIN（天平不为人倾），右为 TIR HALD OD（正义乃立国之本）。语出瓦勒留在城邦时代的讲学。本院所有标识统一采用瓦勒留的侧像。', 'Al parlo de al Supratribunal esta en al Ataliar velkarik, supra al porta: VALS NA LENK KIN ko TIR HALD OD. Valeriu parlo olu kve olu dova al skola en al kara de al urbas. Al soma signmo de al Supratribunal esta al fasmora de Valeriu.']]],
    ['history', ['历史', 'Al karona'], [['AG 1992 年，一架被劫持的客机撞向最高法院，引发叙拉古大火。叙拉古今天严于他处的消防标准，多由这场大火而来。', 'En 1992, kinas kavo prena un aeravo kontra al leksmo, ko al aeravo kavo trava kontra al Supratribunal; al fogra grava de Syrakuse kavo naksa de ta. Al nordova kontra al fogra en Syrakuse esta mora fortra pra en altrik urbas, por ta fogra.']]],
    ['visit', ['旁听', 'Al audirals publikal'], [['公开审理允许旁听，座位有限，先到先得；入场前须接受安全检查。审理日期见审理安排。', 'Al soma kina povu audi al audirals publikal; al kina ke venra premira, entra premira. Ante al entra, al soma kina avra un miral. Al kanas de al audirals esta en «Al audirals».']]],
  ] : [
    ['role', ['职权', 'Al obra'], [['宪法法庭依据《2091 阿特利尔国家基本法》设立，审查一切违反基本法的行为。议会通过的法律、行政机关的命令和决定、法院的裁判，都可以提请本庭审查。', 'Al Konstital de Ataliar de 2091 kavo naksa al Konstittribunal. Olu reviza al soma kve brisa al Konstital. Al soma kina povu dovo vi al Konstittribunal al leksmos de al Parlamkamra, al nordarals ko al dekrals de al Goverkorpa, ko al dekras de al tribunals, por un reviza.']]],
    ['urgent', ['临时命令的备案', 'Al registral de al Urgentnordarals'], [['联邦主席在紧急状态下可以发布临时命令，有效期四十八小时，由行政院在期限内表决追认。每一道临时命令公布时即在本庭登记备案；行政院追认的，备案终结；期满未追认的，命令失效，备案同样终结。备案不是审查结论。', 'En al kara urgent, al Presidon povu dovo un Urgentnordaral por 48 kaoras, ko al Goverkonsil sevu vokro ante al limta si olu aksepa olu. Al Konstittribunal registra al soma Urgentnordaral en al kara ke olu ver publiko. Si al Goverkonsil aksepa olu, al registral esta fina; si ni, al nordaral ni valga mora, ko al registral esta fina. Un registral ni esta un dekra de reviza.']]],
    ['motto', ['格言', 'Al parlo'], [['本庭格言用古典阿特利尔语书写：VALT TEG KIN OL，意为「堤岸约束所有人，也约束筑堤的人」。法律是堤岸；立法者与执政者同样在堤岸之内。本庭标识采用瓦勒留的侧像。', 'Al parlo de al Konstittribunal esta en al Ataliar velkarik: VALT TEG KIN OL. Al leksmo esta un valtamurga; al Parlamkamra ko al Goverkorpa anke esta en al valtamurga. Al signmo de al Konstittribunal esta al fasmora de Valeriu.']]],
    ['visit', ['地址', 'Al mela'], [['叙拉古瓦勒留路 483 号。公开审理允许旁听，座位有限，先到先得。', '483, Vera de Valeriu, Syrakuse. Al soma kina povu audi al audirals publikal; al kina ke venra premira, entra premira.']]],
  ];
  return shell(`${crumb([[sup ? ['本院', 'Al Supratribunal'] : ['本庭', 'Al Konstittribunal']]])}<div class="ph"><h1>${sup ? t('关于本院', 'Al Supratribunal') : t('关于本庭', 'Al Konstittribunal')}</h1></div>
<div class="cols"><div class="prose">${parts.map(([id, h, ps]) => `<section id="${id}"><h2>${T(h)}</h2>${ps.map((p) => `<p>${T(p)}</p>`).join('')}</section>`).join('')}</div>
<aside class="aside"><section><h2>${t('本页内容', 'En ta folia')}</h2>${parts.map(([id, h]) => `<p><a href="#${id}">${T(h)}</a></p>`).join('')}</section><section><h2>${t('登记处', 'Al registralofra')}</h2>${office()}<p>${T(COURT.addr)}</p></section></aside></div>`, sup ? t('本院', 'Al Supratribunal') : t('本庭', 'Al Konstittribunal'), 'about');
}

/* ---------- 启动 ---------- */
const PAGES = { home, cases, case: one, about };
const draw = () => { app.innerHTML = (PAGES[page] || home)(); };
draw();
app.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]'); if (!a) return;
  if (a.dataset.a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); draw(); }
  if (a.dataset.a === 'print') print();
});
