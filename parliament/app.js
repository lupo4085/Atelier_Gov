// 国家议会（Parlamkamra）子站：民议院（Vokalkamra）与参议院（Keltkamra）共用一个站。
// 会动的部分全部按阿特利尔历推算：
//   两院今天是否开会（民议院全职，每周第 2–4、8–10 日开全院会议；参议院兼职，四个会期、每月两次委员会、每会期末全院会议）；
//   选举日历（民议院四年一届，自 AG 2092 年起；参议院首届与民议院同年选出、任期两年，此后每八年一届，与民议院错开两年）；
//   年度预算法（每年 9 月行政院提交、12 月民议院表决、联邦主席公布；财政立法只经民议院）。
// 其他法案由值班台「议会」栏写入 data/bills.json，每个阶段的日期一到才显示。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { holiday } from '../gov/formlib.js?v=hol5';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, T = (p) => Array.isArray(p) ? t(p[0], p[1]) : (p ?? '');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const now = E.volNow(Date.now()), D0 = now.day, H0 = now.hour, A0 = E.dayToDate(D0);
const day = (a) => E.dateToDay(a[0], a[1], a[2]);
const dA = (a) => t(`AG ${a[0]} 年 ${a[1]} 月 ${a[2]} 日`, `${a[2]} de ${MON[a[1] - 1]} de ${a[0]}`);
const dN = (n) => { const a = E.dayToDate(n); return dA([a.y, a.m, a.d]); };
const md = (m, d) => t(`${m} 月 ${d} 日`, `${d} de ${MON[m - 1]}`);
const wd = (n) => ((E.dayToDate(n).d - 1) % 13) + 1; // 每月 26 天 = 两个十三日周；第 12 日周末，第 13 日安息日

/* ---------- 两院的会期 ---------- */
const V_DAYS = [2, 3, 4, 8, 9, 10], V_OPEN = 10, V_CLOSE = 19;
const vRecess = (n) => { const a = E.dayToDate(n); return (a.m === 7 && a.d >= 14) || a.m === 8 || (a.m === 12 && a.d >= 16) || (a.m === 1 && a.d <= 5); };
const vSits = (n) => !holiday(E, n) && !vRecess(n) && V_DAYS.includes(wd(n));
const K_SES = [[2, 1, 5, 26], [6, 1, 8, 26], [9, 1, 11, 26], [12, 1, 12, 15]];
const K_PLEN = { 5: [22, 24], 8: [22, 24], 11: [22, 24], 12: [9, 11] }, K_CM = [6, 19];
const kSes = (n) => { const a = E.dayToDate(n), x = a.m * 100 + a.d; const i = K_SES.findIndex(([m1, d1, m2, d2]) => x >= m1 * 100 + d1 && x <= m2 * 100 + d2); return i; };
const kKind = (n) => { if (holiday(E, n) || kSes(n) < 0) return null; const a = E.dayToDate(n), p = K_PLEN[a.m]; if (p && a.d >= p[0] && a.d <= p[1]) return 'plen'; if (K_CM.includes(a.d)) return 'cm'; return null; };
const next = (f, from = D0 + 1) => { for (let n = from; n < from + 400; n++) if (f(n)) return n; return null; };

function vToday() {
  if (vRecess(D0) || holiday(E, D0)) { const n = next(vSits); return [['休会中', 'Reposa'], [`${holiday(E, D0) ? '今天是公共假期。' : ''}下次全院会议：${dN(n)}。`, `Al posta parlamkara: ${dN(n)}.`]]; }
  if (vSits(D0)) {
    if (H0 < V_OPEN) return [['今天开会', 'Takana: parlamkara'], [`全院会议 ${V_OPEN}:00 开始。`, `De ${V_OPEN}:00.`]];
    if (H0 < V_CLOSE) return [['正在开会', 'Kasta parlamkara'], [`全院会议开到 ${V_CLOSE}:00。`, `Vi ${V_CLOSE}:00.`]];
    return [['今天的会议已结束', 'Al parlamkara de takana esta fina'], [`下次全院会议：${dN(next(vSits))}。`, `Al posta: ${dN(next(vSits))}.`]];
  }
  const w = wd(D0);
  return [[w >= 12 ? '今天不开会' : '今天是委员会日', w >= 12 ? 'Takana ni un parlamkara' : 'Takana: al parlamkonsils'], [`下次全院会议：${dN(next(vSits))}。`, `Al posta parlamkara: ${dN(next(vSits))}.`]];
}
function kToday() {
  const i = kSes(D0), k = kKind(D0);
  if (k === 'plen') { const a = E.dayToDate(D0); return [['全院会议', 'Parlamkara de al soma Keltkamra'], [`第 ${i + 1} 会期的全院会议，第 ${a.d - K_PLEN[a.m][0] + 1} 天。`, `Al parlamkara ${i + 1}, kana ${a.d - K_PLEN[a.m][0] + 1}.`]]; }
  if (k === 'cm') return [['委员会开会', 'Al parlamkonsils obra'], [`九个专业委员会今天开会。下次全院会议：${dN(next((n) => kKind(n) === 'plen'))}。`, `Al nivra parlamkonsils obra takana. Al posta parlamkara: ${dN(next((n) => kKind(n) === 'plen'))}.`]];
  if (i < 0) { const n = next((x) => kSes(x) >= 0); return [['休会中', 'Reposa'], [`下一会期 ${dN(n)} 开始。`, `Al posta parlamkara: ${dN(n)}.`]]; }
  return [[`第 ${i + 1} 会期`, `Parlamkara ${i + 1}`], [`今天没有会议。下次委员会会议：${dN(next((n) => kKind(n) === 'cm'))}。`, `Ni un obra takana. Al posta: ${dN(next((n) => kKind(n) === 'cm'))}.`]];
}

/* ---------- 选举 ---------- */
// 选举日为每年 10 月 12 日（周末）。民议院 AG 2092 年起每四年；参议院首届 AG 2092 年（任期两年），此后 AG 2094 年起每八年。
const EL_M = 10, EL_D = 12;
function elections(until = A0.y + 12) {
  const out = [];
  for (let y = 2092; y <= until; y += 4) out.push({ c: 'v', y });
  out.push({ c: 'k', y: 2092, first: 1 }); for (let y = 2094; y <= until; y += 8) out.push({ c: 'k', y });
  return out.map((e) => ({ ...e, n: day([e.y, EL_M, EL_D]) })).sort((a, b) => a.n - b.n || (a.c < b.c ? 1 : -1));
}
const nextEl = (c) => elections().find((e) => e.c === c && e.n >= D0);
const termOf = (c) => { const es = elections().filter((e) => e.c === c && e.n < D0), i = es.length, last = es[i - 1], nx = nextEl(c); return { i, from: last.y, to: nx.y }; };

/* ---------- 法案 ---------- */
const ST = {
  intro: ['提出', 'Dovo'], v1: ['民议院一读', 'Vokalkamra: lerda un'], cm: ['民议院委员会审查', 'Vokalkamra: al parlamkonsil miri'], v2: ['民议院二读', 'Vokalkamra: lerda dov'], v3: ['民议院三读并表决', 'Vokalkamra: lerda trel ko vokro'],
  k: ['参议院审议', 'Keltkamra: miri'], km: ['参议院提出修正', 'Keltkamra: korektal'], back: ['民议院书面说明理由', 'Vokalkamra: dovo al rezonals'], k2: ['参议院再次审议', 'Keltkamra: miri ankora'],
  cool: ['冷却期', 'Kara de reposa'], over: ['民议院以三分之二多数通过', 'Vokalkamra: vokro de dov partas de trel'], pass: ['两院通过', 'Al dov kamras vokro por olu'], ref: ['全民公决', 'Vokrala de al soma sivilon'],
  pub: ['联邦主席签署公布', 'Al Presidon dovo sev signmo; publiko'], fail: ['未获通过', 'Al plana ni ver aksepa'],
};
const TIER = {
  fis: { n: ['财政立法', 'Leksmo fiskal'], base: ['intro', 'v1', 'cm', 'v2', 'v3', 'pub'], rule: ['预算、税收和国债只由民议院审议。参议院不审议财政立法，但审查预算的执行情况。', 'Al Vokalkamra sola miri al plana de fiskal ko al soma leksmo fiskal. Al Keltkamra ni miri al leksmos fiskal, mi olu miri kve al Goverkorpa fara ko al pagal.'] },
  ord: { n: ['普通立法', 'Leksmo'], base: ['intro', 'v1', 'v2', 'v3', 'k', 'pass', 'pub'], rule: ['民议院通过后送参议院审议。参议院可以修正或暂缓；民议院不采纳修正的，须书面说明理由，两院往返审议。仍不能一致的，冷却期满后，民议院可以三分之二多数通过。', 'Posta al Vokalkamra vokro por al plana, al Keltkamra miri olu. Al Keltkamra povu dovo un korektal o reposa al plana; si al Vokalkamra ni aksepa al korektal, olu sevu dovo al rezonals, ko al dov kamras miri al plana ankora. Si olu ni egal, posta un kara de reposa, al Vokalkamra povu vokro por al plana de dov partas de trel.'] },
  fed: { n: ['联邦立法', 'Leksmo federik'], base: ['intro', 'v1', 'v2', 'v3', 'k', 'pass', 'pub'], rule: ['涉及三支核心利益的法律，须两院都同意。两院不能一致的，交全民公决。', 'Si un leksmo kamba al tribvas, al dov kamras sevu vokro por olu. Si olu ni egal, al soma sivilon vokro.'] },
  con: { n: ['修宪', 'Korektal de al Konstital'], base: ['intro', 'v1', 'v2', 'v3', 'k', 'cool', 'pub'], rule: ['修改《基本法》须两院各以超级多数通过，并经冷却期；必要时交全民公决。永恒条款不得修改。', 'Por korektal de al Konstital, al dov kamras sevu vokro de mora partas, ko posta un kara de reposa; si olu sevu, al soma sivilon vokro. Un parta de al artilas ni povu ver korektal en al soma kara.'] },
};
const POS = { km: 'k', back: 'k', k2: 'k', over: 'pass', ref: 'pass', cool: 'cool' };
const RAW = await fetch(`data/bills.json?t=${Math.floor(Date.now() / 6e5)}`).then((r) => r.json()).catch(() => []);
// 每年的预算法（财政年度为次年）
function budgets() {
  const out = [];
  for (let y = 2093; y <= A0.y; y++) out.push({ id: `PB ${y}/B`, auto: 1, tier: 'fis', y, t: [`AG ${y + 1} 年度预算法`, `Leksmo de al plana de fiskal de ${y + 1}`], by: ['行政院', 'Goverkonsil'],
    sum: [`行政院提出的 AG ${y + 1} 财政年度预算。财政年度为 1 月 1 日至 12 月 26 日。`, `Al plana de fiskal de ${y + 1}, ke al Goverkonsil dovo. Al kavora fiskal esta de 1 de Unkama vi 26 de Dedovkama.`],
    st: [['intro', [y, 9, 10], ['行政院提交预算草案。', 'Al Goverkonsil dovo al plana vi al Vokalkamra.']], ['v1', [y, 9, 15]], ['cm', [y, 10, 2], ['预算委员会开始逐项审查。', 'Al parlamkonsil de fiskal miri al soma parta.']], ['v2', [y, 11, 16]], ['v3', [y, 12, 3]], ['pub', [y, 12, 6], ['在联邦公报公布，次年 1 月 1 日施行。', `Olu ver publiko en al Folia Leksik, ko valga de 1 de Unkama de ${y + 1}.`]]].map(([s, d, n]) => ({ s, d, n })) });
  return out;
}
const vis = (b) => (b.st || []).map((x) => ({ ...x, n0: day(x.d) })).filter((x) => x.n0 <= D0).sort((a, c) => a.n0 - c.n0);
const BILLS = [...RAW.map((b) => ({ ...b, st: (b.st || []).map((x) => Array.isArray(x) ? { s: x[0], d: x[1], n: x[2] } : x) })), ...budgets()].map((b) => ({ ...b, v: vis(b) })).filter((b) => b.v.length).sort((a, c) => c.v.at(-1).n0 - a.v.at(-1).n0);
const slug = (id) => id.replace(/\s+/g, '-').replace(/\//g, '-');
const last = (b) => b.v.at(-1);
const done = (b) => ['pub', 'fail'].includes(last(b).s);

/* ---------- 外壳 ---------- */
const NAV = [['home', 'index.html', ['首页', 'Mela']], ['bills', 'bills.html', ['法案', 'Al planas de leksmo']], ['budget', 'budget.html', ['预算', 'Fiskal']], '|', ['vokal', 'vokal.html', ['民议院', 'Vokalkamra']], ['kelt', 'kelt.html', ['参议院', 'Keltkamra']], '|', ['elect', 'elections.html', ['选举', 'Vokrala']], ['about', 'about.html', ['关于议会', 'Parlamkamra']]];
function shell(body, title, cur) {
  document.title = (title ? title + ' - ' : '') + t('国家议会', 'Parlamkamra');
  document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a>
<header class="hd"><div class="w"><a class="br" href="index.html"><img src="../nationalicon/nationicon.png" alt="${t('阿特利尔国徽', 'Al signmo de Ataliar')}"><span><b>${t('国家议会', 'Parlamkamra')}</b><i>${t('民议院与参议院', 'Vokalkamra ko Keltkamra')}</i></span></a><button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div></header>
<nav class="nv" aria-label="${t('主菜单', 'Al partas')}"><div class="w">${NAV.map((x) => x === '|' ? '<span class="sep" aria-hidden="true"></span>' : `<a href="${x[1]}"${x[0] === cur ? ' aria-current="page"' : ''}>${T(x[2])}</a>`).join('')}</div></nav>
<main id="main">${body}</main>
<footer><div class="w ft"><div><b>${t('民议院', 'Vokalkamra')}</b><p>${t('叙拉古瓦勒留路 38–39 号', '38–39, Vera de Valeriu, Syrakuse')}</p></div><div><b>${t('参议院', 'Keltkamra')}</b><p>${t('叙拉古沃尔斯山路 28 号', '28, Vera de Vorsmonta, Syrakuse')}</p></div>
<div><b>${t('其他', 'Altrik')}</b><a href="../laws.html">${t('现行法律', 'Al leksmos')}</a><a href="../gazette.html">${t('联邦公报', 'Folia Leksik')}</a><a href="../index.html">GOV.AT</a></div></div>
<div class="w fl"><span>${t('国家议会不得被解散。阿特利尔与沃尔均为虚构。', 'Ni un kina povu klosa al Parlamkamra. Ataliar ko Vol esta narvas.')}</span><i lang="art-x-klasik">Whir nol kron. Whir hald na kron.</i></div></footer>`;
}
const crumb = (l) => `<p class="crumb"><a href="index.html">${t('国家议会', 'Parlamkamra')}</a>${l.map(([n, h]) => ` / ${h ? `<a href="${h}">${T(n)}</a>` : T(n)}`).join('')}</p>`;
const W = (s) => `<div class="w">${s}</div>`;
const row = (b) => { const l = last(b); return `<li><span><a href="bill.html?n=${slug(b.id)}">${esc(T(b.t))}</a><small><span class="tier">${T(TIER[b.tier].n)}</span>${esc(b.id)}　${esc(T(b.by))}</small></span><span class="st"><b>${T(ST[l.s])}</b>${dA(l.d)}</span></li>`; };
const list = (bs, none) => bs.length ? `<ul class="bl">${bs.map(row).join('')}</ul>` : `<p class="empty">${T(none)}</p>`;
const days = (n) => t(`还有 ${n - D0} 天`, `Posta ${n - D0} kanas`);

/* ---------- 页面 ---------- */
function home() {
  const [vs, vp] = vToday(), [ks, kp] = kToday(), ev = nextEl('v'), ek = nextEl('k'), tv = termOf('v'), tk = termOf('k');
  return shell(`<section class="today" aria-label="${t('两院今天', 'Al dov kamras takana')}" style="margin:0"><div class="w">
<div class="ch"><span class="tag v">${t('民议院', 'Vokalkamra')}</span><p class="now">${T(vs)}</p><p>${T(vp)}</p><p class="mu">${t(`第 ${tv.i} 届，AG ${tv.from}–${tv.to} 年`, `Parlamkamra ${tv.i}, ${tv.from}–${tv.to}`)}</p></div>
<div class="ch"><span class="tag k">${t('参议院', 'Keltkamra')}</span><p class="now">${T(ks)}</p><p>${T(kp)}</p><p class="mu">${t(`第 ${tk.i} 届，AG ${tk.from}–${tk.to} 年${tk.i === 1 ? '（首届任期两年）' : ''}`, `Keltkamra ${tk.i}, ${tk.from}–${tk.to}`)}</p></div></div></section>
${W(`<div class="cols"><div><section><h2>${t('最近的法案', 'Al planas de leksmo posta')}</h2>${list(BILLS.slice(0, 8), ['还没有法案。', 'Ni un plana.'])}<p class="sm"><a href="bills.html">${t('全部法案', 'Al soma planas')}</a></p></section></div>
<aside class="side"><section><h2>${t('下次选举', 'Al vokrala posta')}</h2><p>${t('参议院', 'Keltkamra')}：${dN(ek.n)}</p><p class="big">${days(ek.n)}</p></section><section><p>${t('民议院', 'Vokalkamra')}：${dN(ev.n)}</p><p class="mu sm">${days(ev.n)}</p><p class="sm"><a href="elections.html">${t('选举日历', 'Al kanas de vokrala')}</a></p></section>
<section><h2>${t('预算', 'Fiskal')}</h2><p>${budgetLine()}</p><p class="sm"><a href="budget.html">${t('预算审议进度', 'Al plana de fiskal')}</a></p></section></aside></div>`)}`, '', 'home');
}
function budgetLine() { const b = BILLS.find((x) => x.auto && x.y === A0.y) || BILLS.find((x) => x.auto); if (!b) return t('本年度预算草案将于 9 月提交。', 'Al plana de fiskal venra en Nivkama.'); return `${esc(T(b.t))}：${T(ST[last(b).s])}`; }

function bills() {
  const tf = Q.get('t') || '', st = Q.get('s') || '';
  let bs = BILLS; if (tf) bs = bs.filter((b) => b.tier === tf); if (st === 'run') bs = bs.filter((b) => !done(b)); if (st === 'done') bs = bs.filter(done);
  return shell(W(`${crumb([[['法案', 'Al planas de leksmo']]])}<div class="ph"><h1>${t('法案', 'Al planas de leksmo')}</h1><p>${t('正在审议和已经办结的法案。每部法案按所属类别走不同的程序。', 'Al planas de leksmo ke kasta ver miri, ko al planas fina. Al soma plana avra sev vera, komo sev parta.')}</p></div>
<form class="flt" style="display:flex;gap:14px;flex-wrap:wrap;align-items:end;margin:8px 0 18px"><label class="sm">${t('类别', 'Parta')}<br><select name="t"><option value="">${t('全部', 'Olu')}</option>${Object.entries(TIER).map(([k, v]) => `<option value="${k}"${k === tf ? ' selected' : ''}>${T(v.n)}</option>`).join('')}</select></label><label class="sm">${t('进度', 'Kara')}<br><select name="s"><option value="">${t('全部', 'Olu')}</option><option value="run"${st === 'run' ? ' selected' : ''}>${t('审议中', 'Kasta miri')}</option><option value="done"${st === 'done' ? ' selected' : ''}>${t('已办结', 'Fina')}</option></select></label><button class="lg" style="margin:0;background:var(--blue);border-color:var(--blue)">${t('筛选', 'Viski')}</button></form>
${list(bs, tf || st ? ['没有符合条件的法案。', 'Ni un plana.'] : ['还没有法案。', 'Ni un plana.'])}`), t('法案', 'Al planas de leksmo'), 'bills');
}

function track(b) {
  const base = TIER[b.tier].base, reached = Math.max(-1, ...b.v.map((x) => base.indexOf(POS[x.s] || x.s)));
  const rest = last(b).s === 'fail' ? [] : base.slice(reached + 1);
  return `<ol class="track">${b.v.map((x) => `<li><b>${T(ST[x.s])}</b><time>${dA(x.d)}</time>${x.n ? `<div>${esc(T(x.n))}</div>` : ''}</li>`).join('')}${rest.map((s) => `<li class="todo"><b>${T(ST[s])}</b></li>`).join('')}</ol>`;
}
function bill() {
  const b = BILLS.find((x) => slug(x.id) === Q.get('n'));
  if (!b) return shell(W(`${crumb([[['法案', 'Al planas de leksmo'], 'bills.html']])}<div class="ph"><h1>${t('没有这部法案', 'Ni un plana avra ta numra')}</h1><p><a href="bills.html">${t('法案列表', 'Al planas de leksmo')}</a></p></div>`), '', 'bills');
  return shell(W(`${crumb([[['法案', 'Al planas de leksmo'], 'bills.html'], [[b.id, b.id]]])}<div class="ph"><p class="sm"><span class="tier">${T(TIER[b.tier].n)}</span>${esc(b.id)}</p><h1>${esc(T(b.t))}</h1>${b.sum ? `<p>${esc(T(b.sum))}</p>` : ''}</div>
<div class="cols"><div><section><h2>${t('进度', 'Kara')}</h2>${track(b)}</section></div><aside class="side">${b.by ? `<section><h2>${t('提出者', 'Dovo de')}</h2><p>${esc(T(b.by))}</p></section>` : ''}<section><h2>${T(TIER[b.tier].n)}</h2><p>${T(TIER[b.tier].rule)}</p></section></aside></div>`), T(b.t), 'bills');
}

function budget() {
  const bs = BILLS.filter((b) => b.auto), cur = bs[0];
  return shell(W(`${crumb([[['预算', 'Fiskal']]])}<div class="ph"><h1>${t('预算', 'Fiskal')}</h1><p>${T(TIER.fis.rule)}</p></div>
<div class="cols"><div>${cur ? `<section><h2>${esc(T(cur.t))}</h2>${track(cur)}</section>` : ''}
<section><h2>${t('每年的预算审议', 'Al plana de fiskal en al soma kavora')}</h2><div class="tw"><table><thead><tr><th>${t('阶段', 'Parta')}</th><th>${t('日期', 'Kana')}</th></tr></thead><tbody>${budgets()[0].st.map((x) => `<tr><td>${T(ST[x.s])}</td><td>${md(x.d[1], x.d[2])}</td></tr>`).join('')}<tr><td>${t('参议院审查本年度预算执行情况', 'Al Keltkamra miri kve al Goverkorpa fara ko al pagal')}</td><td>${md(12, 9)}–${md(12, 11)}</td></tr></tbody></table></div></section>
${bs.length > 1 ? `<section><h2>${t('往年', 'Al kavoras ante')}</h2>${list(bs.slice(1), ['', ''])}</section>` : ''}</div>
<aside class="side"><section><h2>${t('数字从哪里来', 'De kve venra al numras')}</h2><p>${t('物价、收入和人口数字来自国家统计办公室。基本生活保障配额每年 12 月 13 日核定。', 'Al numras de al kostas, de al pagal de obra ko de al kinas venra de al Numerofra. Al porsas de al vivral ver dekra en 13 de Dedovkama.')}</p><p class="sm"><a href="../stats/series.html?s=quota">${t('基本生活保障配额', 'Al porsas de al vivral')}</a></p><p class="sm"><a href="../economy.html">${t('财政、劳动与经济部', 'Fiskobramerkatofra')}</a></p></section></aside></div>`), t('预算', 'Fiskal'), 'budget');
}

const CM = [['自然科学与工程', 'Naturlogi ko Struklogi'], ['医学与公共卫生', 'Mediklogi ko medikal publikal'], ['法学与司法', 'Nordlogi ko al tribunals'], ['经济与财政', 'Merkatlogi ko fiskal'], ['军事与安全', 'Armada ko sekurte'], ['农业与环境', 'Agriko ko naturofra'], ['能源、工业与基础设施', 'Forsafondral'], ['社会与公共服务', 'Al kinas ko al servos publikal'], ['教育与人文', 'Enstral ko Karonlogi']];
function vokal() {
  const sit = []; for (let n = D0; sit.length < 8 && n < D0 + 80; n++) if (vSits(n)) sit.push(n);
  const [s, p] = vToday(), tv = termOf('v');
  return shell(W(`${crumb([[['民议院', 'Vokalkamra']]])}<div class="ph"><h1>${t('民议院', 'Vokalkamra')}</h1><p>${t('国家议会的下院，由全体公民直接选举，全职议员，对政府的组成和财政负最终责任。', 'Al kamra sub de al Parlamkamra. Al soma sivilon vokro por olu; al parlamons obra en al soma kara. Olu avra al dekra fina de al Goverkonsil ko de al fiskal.')}</p></div>
<div class="cols"><div class="prose"><section><h2>${t('组成', 'Al parlamons')}</h2><div class="seats"><div><span class="big">600</span><span>${t('席', 'sidals')}</span></div><div><span class="big">4</span><span>${t('年一届', 'kavoras')}</span></div><div><span class="big">${tv.i}</span><span>${t(`届（AG ${tv.from}–${tv.to}）`, `(${tv.from}–${tv.to})`)}</span></div></div>
<p>${t('民议员按混合比例制选出：选民一票投给本选区的候选人，一票按比例分配席位。任期四年，固定不变。民议院不能被解散；任何解散议会的行为，都使政府立即失去合法性。', 'Al vokrala esta proportal: al soma sivilon vokro por un kina de sev kantra, ko por al sidals proportal. Al kara de obra esta 4 kavoras. Ni un kina povu klosa al Vokalkamra; si un kina klosa olu, al Goverkorpa ni valga mora.')}</p></section>
<section><h2>${t('职权', 'Al obra')}</h2><p>${t('选举行政院七名委员；以建设性不信任动议更换行政院，须同时提出完整的七人名单。审议并通过全部立法；预算、税收和国债只由民议院决定。质询和监督政府。', 'Al Vokalkamra vokro por al nor goverons de al Goverkonsil. Si olu volu kamba al Goverkonsil, olu sevu dovo al namras de nor goverons altrik. Olu miri ko vokro por al soma leksmo; sola al Vokalkamra dekra al plana de fiskal ko al soma leksmo fiskal. Olu kverido ko miri al Goverkorpa.')}</p></section>
<section><h2>${t('开会', 'Al parlamkara')}</h2><p>${t(`全院会议在每周第 2 至 4 日、第 8 至 10 日举行，${V_OPEN}:00 至 ${V_CLOSE}:00；其余工作日为委员会日。夏季（7 月 14 日至 8 月 26 日）和圣安卡洛斯日至新年（12 月 16 日至 1 月 5 日）休会。全院会议允许旁听。`, `Al parlamkara esta en al kanas 2–4 ko 8–10 de al soma semana, de ${V_OPEN}:00 vi ${V_CLOSE}:00; en al kanas de obra altrik, al parlamkonsils obra. Reposa: de 14 de Norkama vi 26 de Oldkama, ko de 16 de Dedovkama vi 5 de Unkama. Al soma kina povu audi al parlamkara.`)}</p></section></div>
<aside class="side"><section><h2>${t('今天', 'Takana')}</h2><p><b>${T(s)}</b></p><p>${T(p)}</p></section><section><h2>${t('接下来的全院会议', 'Al parlamkaras posta')}</h2>${sit.map((n) => `<p>${dN(n)}</p>`).join('')}</section><section><h2>${t('地址', 'Al mela')}</h2><p>${t('叙拉古瓦勒留路 38–39 号', '38–39, Vera de Valeriu, Syrakuse')}</p></section></aside></div>`), t('民议院', 'Vokalkamra'), 'vokal');
}

function kelt() {
  const y = A0.y, [s, p] = kToday(), tk = termOf('k');
  const ses = K_SES.map(([m1, d1, m2, d2], i) => { const a = day([y, m1, d1]), b = day([y, m2, d2]), pl = K_PLEN[m2]; return `<tr class="${b < D0 ? 'past' : a <= D0 ? 'next' : ''}"><td>${t(`第 ${i + 1} 会期`, `Parlamkara ${i + 1}`)}</td><td>${md(m1, d1)}–${md(m2, d2)}</td><td>${md(m2, pl[0])}–${md(m2, pl[1])}</td></tr>`; }).join('');
  return shell(W(`${crumb([[['参议院', 'Keltkamra']]])}<div class="ph"><h1>${t('参议院', 'Keltkamra')}</h1><p>${t('国家议会的上院，专家议会。参议员是仍在本行业工作的专家，兼职履职，负责审查立法和监督政府。', 'Al kamra supra de al Parlamkamra, al kamra de al mestras. Al parlamons de al Keltkamra obra ankora en sev obra; olu miri al leksmos ko al Goverkorpa.')}</p></div>
<div class="cols"><div class="prose"><section><h2>${t('组成', 'Al parlamons')}</h2><div class="seats"><div><span class="big">90</span><span>${t('席，三支各 30 席', 'sidals; 30 por al soma tribva')}</span></div><div><span class="big">8</span><span>${t('年一届', 'kavoras')}</span></div><div><span class="big">${tk.i}</span><span>${t(`届（AG ${tk.from}–${tk.to}）`, `(${tk.from}–${tk.to})`)}</span></div></div>
<p>${t('参议员先由各专业协会在会员中选举提名，再由全体公民按三支分区确认投票。任期八年，全体同时换届，选举在两次民议院选举的正中间。首届参议院与民议院同在 AG 2092 年选出，任期缩短为两年，此后与民议院错开两年。参议员连任不得超过两届。', 'Al mestrakorpas vokro ko dovo al namras de sev mestras; posta al soma sivilon de al soma tribva vokro si olu aksepa olu. Al kara de obra esta 8 kavoras, ko al soma Keltkamra kamba en un. En 2092, al sivilon kavo vokro por al Keltkamra premira ko por al Vokalkamra premira; al Keltkamra premira obra por 2 kavoras. Un parlamon povu obra en al Keltkamra ni mora pra dov karas.')}</p></section>
<section><h2>${t('职权', 'Al obra')}</h2><p>${t('审查民议院通过的普通立法，可以修正或暂缓；涉及三支核心利益的联邦立法和修宪，须参议院同意。不审议财政立法，但审查预算的执行。质询政府；确认四个独立监督机构的人选。可以随时邀请院外专家咨询。', 'Al Keltkamra miri al leksmos ke al Vokalkamra vokro por, ko povu dovo un korektal o reposa olu. Por al leksmos federik ko al korektals de al Konstital, al Keltkamra sevu vokro por olu. Olu ni miri al leksmos fiskal, mi olu miri kve al Goverkorpa fara ko al pagal. Olu kverido al Goverkorpa, ko aksepa al kinas de al kesta ofras librik. Olu povu kverido al mestras altrik en al soma kara.')}</p></section>
<section><h2>${t('九个专业委员会', 'Al nivra parlamkonsils')}</h2><div class="cm">${CM.map((c, i) => `<div><b>${T(c)}</b><span>${t('9 人，三支各 3 人', '9 parlamons, 3 por al soma tribva')}</span></div>`).join('')}</div><p class="sm mu" style="margin-top:10px">${t(`会期中每月 ${K_CM[0]} 日、${K_CM[1]} 日开会；危机时可在四十八小时内紧急召集。`, `Olu obra en ${K_CM[0]} ko ${K_CM[1]} de al soma kama; en al kara urgent, olu povu venra ante 48 kaoras.`)}</p></section>
<section><h2>${t(`AG ${y} 年会期`, `Al parlamkaras de ${y}`)}</h2><div class="tw"><table><thead><tr><th>${t('会期', 'Parlamkara')}</th><th>${t('起止', 'Kanas')}</th><th>${t('全院会议', 'Al soma Keltkamra')}</th></tr></thead><tbody>${ses}</tbody></table></div><p class="sm mu">${t('全院紧急会议须三分之一参议员联署请求。', 'Por un parlamkara urgent, un parta de trel de al parlamons sevu prevalo olu.')}</p></section></div>
<aside class="side"><section><h2>${t('今天', 'Takana')}</h2><p><b>${T(s)}</b></p><p>${T(p)}</p></section><section><h2>${t('下次选举', 'Al vokrala posta')}</h2><p>${dN(nextEl('k').n)}</p><p class="mu sm">${days(nextEl('k').n)}</p></section><section><h2>${t('地址', 'Al mela')}</h2><p>${t('叙拉古沃尔斯山路 28 号', '28, Vera de Vorsmonta, Syrakuse')}</p></section></aside></div>`), t('参议院', 'Keltkamra'), 'kelt');
}

function elect() {
  const es = elections(A0.y + 16), nx = { v: nextEl('v'), k: nextEl('k') };
  return shell(W(`${crumb([[['选举', 'Vokrala']]])}<div class="ph"><h1>${t('选举', 'Vokrala')}</h1><p>${t(`两院的选举日都是 ${EL_M} 月 ${EL_D} 日。民议院每四年一次；参议院每八年一次，在两次民议院选举的正中间。公民每两年至少有一次国家选举。`, `Al vokralas esta en ${EL_D} de ${MON[EL_M - 1]}. Al Vokalkamra: posta 4 kavoras; al Keltkamra: posta 8 kavoras. Al soma sivilon vokro ni meno pra en 2 kavoras.`)}</p></div>
<div class="tw"><table><thead><tr><th>${t('日期', 'Kana')}</th><th>${t('选举', 'Vokrala')}</th><th>${t('任期', 'Kara de obra')}</th><th class="r"></th></tr></thead><tbody>${es.map((e) => { const nx2 = nx[e.c] && nx[e.c].n === e.n, to = e.c === 'v' ? e.y + 4 : e.first ? 2094 : e.y + 8; return `<tr class="${e.n < D0 ? 'past' : nx2 ? 'next' : ''}"><td>${dN(e.n)}</td><td>${e.c === 'v' ? t('民议院大选', 'Vokalkamra') : t('参议院选举', 'Keltkamra')}${e.first ? t('（首届，任期两年）', ' (premira, 2 kavoras)') : ''}</td><td>AG ${e.y}–${to}</td><td class="r">${e.n < D0 ? t('已举行', 'Fina') : nx2 ? days(e.n) : ''}</td></tr>`; }).join('')}</tbody></table></div>
<div class="cols" style="margin-top:30px"><div class="prose"><h2>${t('怎么选', 'Kve al sivilon vokro')}</h2><h3>${t('民议院', 'Vokalkamra')}</h3><p>${t('混合比例制。每位选民两票：一票选本选区的议员，一票决定各方在全院的比例。', 'Al vokrala esta proportal. Al soma sivilon avra dov vokros: un por un kina de sev kantra, ko un por al sidals proportal.')}</p><h3>${t('参议院', 'Keltkamra')}</h3><p>${t('三重选举：各专业协会的会员选出候选人；协会提名；全体公民按三支分区对每位候选人投「认可」或「不认可」。获得多数认可的候选人当选；未获认可的，由协会另行提名。', 'Al mestras de al soma mestrakorpa vokro por al kinas, ko al mestrakorpa dovo al namras. Posta al soma sivilon de al soma tribva vokro si olu aksepa al soma kina. Si al soma sivilon aksepa un kina, olu entra al Keltkamra; si ni, al mestrakorpa dovo un namra altrik.')}</p></div>
<aside class="side"><section><h2>${t('选举委员会', 'Al konsil de vokrala')}</h2><p>${t('选举由独立的选举委员会组织，不受行政院和两院指挥。', 'Un konsil librik dova al vokralas; al Goverkonsil ko al dov kamras ni povu kamba olu.')}</p></section></aside></div>`), t('选举', 'Vokrala'), 'elect');
}

function about() {
  const P = [
    ['two', ['两院制', 'Dov kamras'], [['国家议会由民议院和参议院组成。民议院代表全体公民的当下意志，掌握政府的组成和财政；参议院是专家议会，负责审查立法和监督政府。两院的产生方式、任期和职权都不同，任何一次选举都不能同时改变两院。', 'Al Parlamkamra esta al Vokalkamra ko al Keltkamra. Al Vokalkamra parlo por al soma sivilon de takana, ko dekra al Goverkonsil ko al fiskal; al Keltkamra esta al kamra de al mestras, ke miri al leksmos ko al Goverkorpa. Al sivilon vokro por al dov kamras en dov veras, ko al dov kamras avra dov karas de obra; un vokrala ni povu kamba al dov kamras en un.']]],
    ['law', ['立法的四种程序', 'Al kesta veras de al leksmos'], Object.values(TIER).map((x) => [`${x.n[0]}：${x.rule[0]}`, `${x.n[1]}: ${x.rule[1]}`])],
    ['history', ['历史', 'Al karona'], [['兰德政府非法解散了议会。八月革命以后，AG 2092 年举行了第一次民议院选举，第一届参议院同年选出。第一届民议院通过了《阿特利尔国家基本法》，阿特利尔联邦共和国于 AG 2092 年 12 月 16 日成立。基本法规定，议会不得被解散。', 'Al goverkorpa de Lande kavo klosa al Parlamkamra kontra al leksmo. Posta al Revoltal de Oldkama, al sivilon kavo vokro por al Vokalkamra premira en 2092, ko anke por al Keltkamra premira. Al Vokalkamra premira kavo vokro por al Konstital de Ataliar, ko Ataliar Federik Republal kavo naksa en 16 de Dedovkama de 2092. Al Konstital dekra ke ni un kina povu klosa al Parlamkamra.']]],
  ];
  return shell(W(`${crumb([[['关于议会', 'Parlamkamra']]])}<div class="ph"><h1>${t('关于国家议会', 'Al Parlamkamra')}</h1></div>
<div class="prose">${P.map(([id, h, ps]) => `<section id="${id}"><h2>${T(h)}</h2>${ps.map((p) => `<p>${T(p)}</p>`).join('')}</section>`).join('')}</div>`), t('关于议会', 'Parlamkamra'), 'about');
}

/* ---------- 启动 ---------- */
const PAGES = { home, bills, bill, budget, vokal, kelt, elect, about };
const draw = () => { app.innerHTML = (PAGES[page] || home)(); };
draw();
app.addEventListener('click', (e) => { const a = e.target.closest('[data-a]'); if (a?.dataset.a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); draw(); } });
