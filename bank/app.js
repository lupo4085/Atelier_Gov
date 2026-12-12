// 阿特利尔国家银行（Trezora de Ataliar）子站：首页、货币政策、纸币、统计、新闻与出版物、本行职责、关于本行。
// 独立机构，不用 GOV.AT 外观。版式参考英格兰银行：色块区分主题，颜色取自纸币。
// 时间按阿特利尔历走：下次议息日、日程、旧币截止日都随日期自动变化。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { RATE, TARGET, MPC0, DECISIONS, CPI, CPI_RELEASE_DAY, cpiRel, cpiMonth, C, KIND, NEWS, EVENTS, NOTES, NOTE100, DUTIES, SCAM } from './data.js?v=bk2';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, T = (p) => t(p[0], p[1]);
const now = E.volNow(Date.now()), day = (a) => E.dateToDay(a[0], a[1], a[2]);
const dA = (a) => t(`AG ${a[0]} 年 ${a[1]} 月 ${a[2]} 日`, `${a[2]} de ${MON[a[1] - 1]} de ${a[0]}`);
const dS = (a) => t(`${a[1]} 月 ${a[2]} 日`, `${a[2]} de ${MON[a[1] - 1]}`);
const toA = (n) => { const x = E.dayToDate(n); return [x.y, x.m, x.d]; };
const pct = (x) => x.toFixed(2) + '%';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- 由日期推出的数 ---------- */
// 下次议息日：从首次会议起每 52 天；当天 12:00 公布
const mpcDays = (k) => { const out = []; let d = day(MPC0); while (out.length < k) { if (d > now.day || (d === now.day && now.hour < 12)) out.push(d); d += 52; } return out; };
const NEXT = mpcDays(3);
// 最近公布的消费物价：某月的数在次月 6 日发布
const cpiShown = () => { let n = 0; while (n < CPI.length && day(cpiRel(n)) + 9.5 / 28 <= now.day + now.hour / 28) n++; return n; };
const CPN = cpiShown();
const OLD_END = [2093, 12, 26], oldOver = now.day > day(OLD_END);
const upcoming = () => [...EVENTS.map((e) => ({ ...e, x: day(e.d) })), ...NEXT.slice(0, 2).map((x) => ({ x, d: toA(x), k: 'pol', t: ['货币政策决议与会议纪要', 'Al dekral ko al arkiva de al Pagalkonsil'] }))].filter((e) => e.x >= now.day).sort((a, b) => a.x - b.x);

/* ---------- 外壳 ---------- */
const NAV = () => [['policy', 'policy.html', t('货币政策', 'Plana de pagal')], ['notes', 'notes.html', t('纸币', 'Pagalfolias')], ['stats', 'stats.html', t('统计', 'Numras')], ['news', 'news.html', t('新闻与出版物', 'Publikals ko tormas')], ['duties', 'duties.html', t('本行职责', 'Kve vira fara')], ['about', 'about.html', t('关于本行', 'Vira')]];
const TITLE = { home: '', policy: ['货币政策', 'Plana de pagal'], notes: ['纸币', 'Pagalfolias'], stats: ['统计', 'Numras'], news: ['新闻与出版物', 'Publikals ko tormas'], duties: ['本行职责', 'Kve vira fara'], about: ['关于本行', 'Vira'] };
function shell(body) {
  document.title = (TITLE[page] ? T(TITLE[page]) + ' - ' : '') + t('阿特利尔国家银行', 'Trezora de Ataliar');
  document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  const alert = !oldOver ? `<a class="al" href="notes.html#exchange"><span class="w"><b class="tag">${t('提醒', 'Klamal')}</b><span>${t(`旧版纸币可以使用到 ${dA(OLD_END)}。之后仍可在本行和各商业银行兑换，不限金额。`, `Al pagalfolias velkarik valga ante ${dA(OLD_END)}. Posti, ena povu kamba olu en vira ko en al soma trezora, sina limta de pagal.`)}</span><u>${t('兑换办法', 'Kvemo kamba olu')}</u></span></a>` : '';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a>
<header><div class="w hd"><a class="br" href="index.html"><img src="img/emblem.png" alt="${t('阿特利尔国徽', 'Al signmo de Ataliar')}"><span><b>${t('阿特利尔国家银行', 'Trezora de Ataliar')}</b><i>Ataliar Sen-Tral Val-Kred</i></span></a>
<form class="sr" action="news.html" role="search"><label for="q">${t('搜索', 'Viski')}</label><input id="q" name="q" placeholder="${t('搜索本行网站', 'Viski su ta mela')}" value="${esc(Q.get('q') || '')}"><button aria-label="${t('搜索', 'Viski')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button></form>
<button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div>
<nav aria-label="${t('主菜单', 'Al partas')}"><div class="w">${NAV().map(([k, h, n]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav></header>
${alert}<main id="main">${body}</main>
<footer><div class="w ft"><div><div class="fb"><img src="img/emblem.png" alt=""><b>${t('阿特利尔国家银行', 'Trezora de Ataliar')}</b></div><p>${t('叙拉古经院巷 184 号，老银行大楼', '184, Strada de al Skolra de Talona, Syrakuse')}<br>${t('总机 010 184 0000', 'Distaparlo 010 184 0000')}<br>${t('公众咨询 184，工作日 09:00 至 17:00', 'Kverido vira: 184, en al kanas de obra, de 09:00 vi 17:00')}</p></div>
<div><b>${t('关于本行', 'Vira')}</b><a href="about.html#law">${t('独立与问责', 'Librante ko kordante')}</a><a href="policy.html#mpc">${t('货币政策委员会', 'Pagalkonsil')}</a><a href="about.html#building">${t('老银行大楼', 'Al formo velkarik')}</a><a href="about.html#contact">${t('联系我们', 'Parlo ko vira')}</a></div>
<div><b>${t('出版物', 'Tormas')}</b><a href="news.html?k=pol">${t('货币政策', 'Plana de pagal')}</a><a href="news.html?k=fin">${t('金融稳定', 'Stabilansa')}</a><a href="stats.html">${t('统计', 'Numras')}</a><a href="news.html">${t('全部新闻', 'Al soma publikals')}</a></div>
<div><b>${t('常用', 'Servos')}</b><a href="notes.html#exchange">${t('兑换旧币与残损币', 'Kamba al pagalfolias')}</a><a href="news.html?n=bonds">${t('胜利债券置换', 'Al pagaltormas de vinka')}</a><a href="duties.html#scam">${t('谨防诈骗', 'Miri al kinas ke parlo komo vira')}</a><a href="../index.html">GOV.AT</a></div></div>
<div class="w fl"><span>${t('本行依据《中央银行法》独立运作。阿特利尔与沃尔均为虚构。', 'Vira obra komo al leksmo de al Trezora, librik de al Goverkorpa. Ataliar ko Vol esta narvas.')}</span><span><i>Whir nol kron. Whir hald na kron.</i></span></div></footer>`;
}
const chip = (k) => `<span class="chip" style="background:${C[k]}">${T(KIND[k] || ['', ''])}</span>`;
const band = (h, sub, k = 'pol') => `<section class="pg" style="--c:${C[k]}"><div class="w"><h1>${h}</h1>${sub ? `<p class="lead">${sub}</p>` : ''}</div></section>`;

/* ---------- 首页 ---------- */
function home() {
  const ev = upcoming().slice(0, 3), cpi = CPI[CPN - 1];
  return shell(`<section class="hero"><div class="w g3">
<div class="hl"><h1>${t('阿特利尔国家银行', 'Trezora de Ataliar')}</h1><p>${t('我们是阿特利尔联邦共和国的中央银行，依法独立于联邦政府。我们的职责是保持币值稳定和金融稳定，让阿特利尔的家庭和企业放心持有、使用阿特利尔镑。', 'Vira esta al trezora supra de Ataliar Federik Republal; komo al leksmo, vira esta librik de al Goverkorpa. Vira korda al stabilansa de al pagal ko de al trezoras, por ke al dorvas ko al merkorpas de Ataliar povu kruve al pagal.')}</p>
<a class="lt" href="news.html?n=${NEWS[0].id}"><small>${t('最新', 'Rezik')}</small><b>${T(NEWS[0].t)}</b></a></div>
<a class="fig" href="policy.html" style="background:${C.pol}"><span>${t('基准利率', 'Pagalanta de gral')}</span><b>${pct(RATE.base)}</b><small>${t('下次决议', 'Al dekral postkara')}：${dA(toA(NEXT[0]))}</small></a>
<a class="fig" href="stats.html" style="background:${C.stat}"><span>${t('消费物价同比涨幅', 'Kostamonta en un kavora')}</span><b>${cpi.toFixed(1)}%</b><small>${t(`目标 ${TARGET}%，AG ${cpiMonth(CPN - 1)[0]} 年 ${cpiMonth(CPN - 1)[1]} 月数据，国家统计办公室发布`, `Vira volenu ${TARGET}%. Al numra de ${MON[cpiMonth(CPN - 1)[1] - 1]} de ${cpiMonth(CPN - 1)[0]}, de al Numerofra.`)}</small></a>
</div></section>
<section class="w sx"><div class="sh"><h2>${t('最新发布', 'Al publikals rezik')}</h2><a href="news.html">${t('查看全部新闻', 'Al soma publikals')}</a></div>
<div class="g4">${NEWS.slice(0, 4).map((n) => `<a class="card" href="news.html?n=${n.id}">${chip(n.k)}<b>${T(n.t)}</b><small>${dA(n.d)}</small></a>`).join('')}</div></section>
<section class="tint" style="--c:${C.note};background:#F1ECF8"><div class="w g2n">
<div>${chip('note')}<h2>${t('2093 系列纸币', 'Al pagalfolias de 2093')}</h2><p>${t('流通纸币有 5、10、20、50 镑四种。正面是门窗与象征图案，背面是桥，面额越大，桥所在的年代越古老。票面文字为古典阿特利尔语。', 'Al pagalfolias ke trava esta de 5, 10, 20 ko 50 pagals. Su al parta primik esta un porta o un fenra ko signmos; su al parta posta esta un ponta. Si al pagal esta mora, al ponta esta mora velkarik. Al skrimos su olus esta en Ataliar velkarik.')}</p>
<p class="mu">${t('100 镑是银行间大额券，只在本行与商业银行之间调拨现金时使用，不对公众流通。', 'Al pagalfolia de 100 pagals trava sola intra vira ko al trezoras; olu ni trava intra al kinas.')}</p>
<div class="bt"><a class="b1" href="notes.html">${t('认识每一张纸币', 'Miri al soma pagalfolia')}</a><a class="b2" href="notes.html#check">${t('辨别真伪', 'Miri si olu esta verdik')}</a></div></div>
<div><div class="nts">${NOTES.map((n) => `<a href="notes.html#n${n.v}"><img src="img/n${n.v}f.jpg" alt="${t(`${n.v} 镑正面`, `${n.v} pagals`)}" loading="lazy"><span><b>${n.v} ${t('镑', 'pagals')}</b><i style="background:${n.c}"></i></span></a>`).join('')}</div>
<a class="n100" href="notes.html#n100"><img src="img/n100f.jpg" alt="${t('100 镑银行间大额券正面', '100 pagals')}" loading="lazy"><span><b>100 ${t('镑', 'pagals')}</b><small>${t('银行间大额券，不对公众流通', 'Sola intra al trezoras')}</small></span></a></div></div></section>
<section class="w sx"><h2>${t('主题', 'Kve vira fara')}</h2><div class="g3t">${DUTIES.map((d) => `<div class="tp"><a class="th" href="${d.h || 'duties.html#' + d.id}" style="background:${C[d.k]}">${T(d.n)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></a><div>${(d.l.length ? d.l : [[t('详细介绍', 'Mora'), 'Mora', 'duties.html#' + d.id]]).map((l) => `<a href="${l[2]}">${t(l[0], l[1])}</a>`).join('')}</div></div>`).join('')}</div></section>
<section class="tint" style="background:#EEF2F7"><div class="w g3p">
<a class="pr" href="news.html?n=bonds" style="background:${C.pay}"><b>${t('胜利债券置换', 'Al pagaltormas de vinka')}</b><span>${t('兰德政府时期发行的胜利债券可以按面值的 40% 置换为联邦国债，窗口开放到 AG 2094 年 6 月 26 日。', 'Ena povu kamba al pagaltormas de vinka de al goverkorpa de Lande vi pagaltormas de Goverkorpa, por 40% de sev pagal, ante 26 de Sekkama de 2094.')}</span><u>${t('置换比例与办理地点', 'Kvemo ko kvepa')}</u></a>
<a class="pr" href="duties.html#scam" style="background:${C.fin}"><b>${T(SCAM[0])}</b><span>${t('本行从不为个人开户，也不会打电话要您转账或提供密码。', 'Vira ni avra al pagal de un kina, ko vira ni klamo vi ena por ke ena paga.')}</span><u>${t('识别和举报', 'Kvemo miri ko klamo')}</u></a>
<a class="pr" href="duties.html" style="background:${C.pol}"><b>${t('本行与经济', 'Vira ko al merkatal')}</b><span>${t('利率怎样影响物价？纸币怎样印出来？给学生和公众的简明读本。', 'Kvemo al pagalanta kamba al kostas? Kvemo vira forga al pagalfolias? Un torma korta por al soma.')}</span><u>${t('开始阅读', 'Lerda')}</u></a>
</div></section>
<section class="w sx g2r"><div><div class="sh"><h2>${t('主要利率', 'Al pagalantas')}</h2><a href="stats.html">${t('统计数据', 'Al numras')}</a></div>${rateTable()}</div>
<div><h2>${t('日程', 'Al kanas postkara')}</h2><div class="evs">${ev.map((e) => `<a href="${e.k === 'pol' ? 'policy.html#dates' : 'stats.html#dates'}"><span style="background:${C[e.k]}"><b>${e.d[2]}</b>${at ? MON[e.d[1] - 1] : e.d[1] + ' 月'}</span>${T(e.t)}</a>`).join('') || `<p class="mu">${t('暂无。', 'Ni un.')}</p>`}</div></div></section>`);
}
const rateTable = () => `<div class="sc"><table class="tb"><thead><tr><th scope="col">${t('利率', 'Pagalanta')}</th><th scope="col" class="r">${t('现行', 'Takana')}</th><th scope="col" class="r">${t('生效', 'De')}</th></tr></thead><tbody>
<tr><th scope="row">${t('基准利率', 'Pagalanta de gral')}</th><td class="r b">${pct(RATE.base)}</td><td class="r mu">${dA(RATE.since)}</td></tr>
<tr><th scope="row">${t('贷款便利利率', 'Pagalanta de pagalprena')}</th><td class="r b">${pct(RATE.lend)}</td><td class="r mu">${dA(RATE.since)}</td></tr>
<tr><th scope="row">${t('存款便利利率', 'Pagalanta de pagalperma')}</th><td class="r b">${pct(RATE.dep)}</td><td class="r mu">${dA(RATE.since)}</td></tr>
<tr><th scope="row">${t('隔夜银行间平均利率', 'Pagalanta de nokra intra al trezoras')}</th><td class="r b">${pct(RATE.on)}</td><td class="r mu">${dA(RATE.onAt)}</td></tr></tbody></table></div>`;

/* ---------- 货币政策 ---------- */
function chart() {
  // 消费物价（折线）与基准利率（阶梯）：AG 2093 年 1–11 月
  const W = 720, H = 280, L = 44, R = 16, TP = 16, B = 36, n = CPN, max = 16, x = (m) => L + (m - 1) * (W - L - R) / Math.max(1, n - 1), y = (v) => TP + (1 - v / max) * (H - TP - B);
  const rateAt = (m) => { let r = null; for (const d of [...DECISIONS].reverse()) if (d.d[1] <= m) r = d.r; return r; };
  let step = ''; for (let m = 2; m <= n; m++) { const r = rateAt(m); step += `${m === 2 ? 'M' : 'L'}${x(m)} ${y(r)}${m < n ? ` L${x(m + 1)} ${y(r)}` : ''}`; }
  const cpi = CPI.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${x(i + 1)} ${y(v)}`).join('');
  const grid = [0, 4, 8, 12, 16].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E8EE"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('');
  const xs = CPI.slice(0, n).map((_, i) => `<text x="${x(i + 1)}" y="${H - 12}" text-anchor="middle">${cpiMonth(i)[1]}</text>`).join('');
  return `<figure class="ch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('2093 年消费物价涨幅与基准利率', 'Al kostamonta ko al pagalanta de gral en 2093')}">${grid}<line x1="${L}" x2="${W - R}" y1="${y(TARGET)}" y2="${y(TARGET)}" stroke="${C.gold}" stroke-dasharray="5 5"/><path d="${cpi}" fill="none" stroke="${C.stat}" stroke-width="3"/><path d="${step}" fill="none" stroke="${C.pol}" stroke-width="3"/>${xs}</svg>
<figcaption><span><i style="background:${C.stat}"></i>${t('消费物价同比涨幅', 'Kostamonta en un kavora')}</span><span><i style="background:${C.pol}"></i>${t('基准利率', 'Pagalanta de gral')}</span><span><i class="dash" style="border-color:${C.gold}"></i>${t(`目标 ${TARGET}%`, `Vira volenu ${TARGET}%`)}</span><span class="mu">${t('横轴为 AG 2093 年的月份', 'Al kamas de 2093')}</span></figcaption></figure>`;
}
function policy() {
  const last = DECISIONS[0];
  return shell(band(t('货币政策', 'Plana de pagal'), t(`货币政策委员会每两个月开一次会，决定基准利率。我们的目标是让消费物价每年上涨 ${TARGET}% 左右。`, `Al Pagalkonsil jurma en al soma dov kamas, ko dekra al pagalanta de gral. Vira volenu ke al kostas monta preste ${TARGET}% en un kavora.`)) + `
<div class="w sx g2r"><div>
<div class="dec" style="--c:${C.pol}"><small>${t('最近一次决议', 'Al dekral supra posta')}：${dA(last.d)}</small><b>${pct(last.r)}</b><p>${T(last.n)} ${t(`表决 ${last.v}。`, `${last.v}.`)}</p><a href="news.html?n=${NEWS.find((n) => n.k === 'pol').id}">${t('阅读决议全文', 'Lerda al dekral')}</a></div>
<h2>${t('物价与利率', 'Al kostas ko al pagalanta')}</h2>${chart()}
<h2 id="history">${t('历次决议', 'Al dekrals')}</h2><div class="sc"><table class="tb"><thead><tr><th scope="col">${t('日期', 'Kana')}</th><th scope="col" class="r">${t('基准利率', 'Pagalanta de gral')}</th><th scope="col">${t('表决', 'Vokro')}</th><th scope="col">${t('说明', 'Kvelo')}</th></tr></thead><tbody>${DECISIONS.map((d) => `<tr><th scope="row" class="nw">${dA(d.d)}</th><td class="r b">${pct(d.r)}</td><td class="nw">${d.v}</td><td>${T(d.n)}</td></tr>`).join('')}</tbody></table></div>
<h2 id="corridor">${t('利率走廊', 'Al vera de al pagalantas')}</h2><p>${t(`商业银行可以随时向本行借隔夜资金，利率 ${pct(RATE.lend)}；也可以把多余资金存在本行，利率 ${pct(RATE.dep)}。两者之间就是利率走廊，银行之间的隔夜利率在走廊内波动。`, `Al trezoras povu prena pagal de vira por un nokra, ko al pagalanta ${pct(RATE.lend)}; olus povu perma sev pagal en vira, ko al pagalanta ${pct(RATE.dep)}. Intra ta dova esta al vera de al pagalantas; al pagalanta de nokra intra al trezoras perma en ta vera.`)}</p></div>
<aside><h2 id="mpc">${t('货币政策委员会', 'Pagalkonsil')}</h2><p>${t('委员会共七人：行长任主席，两位副行长，以及四位外部委员。外部委员任期四年，不得在商业银行任职。', 'Al Pagalkonsil avra norva kinas: al rektor de vira, dov rektors dovima ko kesta kinas de altrik melas. Olus perma por kesta kavoras, ko olus ni povu obra en un trezora.')}</p><p>${t('委员会按多数票决定。每次会议的纪要在决议当天公布，写明每位委员的投票。', 'Al Pagalkonsil dekra komo al vokros supra. Vira publiko al arkiva de al jurma en al soma kana de al dekral, ko al vokro de al soma kina.')}</p>
<h2 id="dates">${t('会议日程', 'Al jurmas postkara')}</h2><ul class="dl">${NEXT.map((x) => `<li><b>${dA(toA(x))}</b><span>${t('12:00 公布决议与会议纪要', 'En 12:00: al dekral ko al arkiva')}</span></li>`).join('')}</ul></aside></div>`);
}

/* ---------- 纸币 ---------- */
let side = {};
function notes() {
  const card = (n, ib) => { const s = side[n.v] || 'f', other = s === 'f' ? 'b' : 'f'; return `<article id="n${n.v}" class="nc" style="--c:${n.c}"><div class="ni"><img src="img/n${n.v}${s}.jpg" alt="${t(`${n.v} 镑${s === 'f' ? '正面' : '背面'}`, `${n.v} pagals`)}"><button data-a="flip" data-v="${n.v}">${s === 'f' ? t('看背面', 'Al parta posta') : t('看正面', 'Al parta primik')}</button></div>
<div class="nt"><h3>${n.v} ${t('镑', 'pagals')}${ib ? ` <small>${t('银行间大额券', 'Intra al trezoras')}</small>` : ''}</h3><dl><div><dt>${t('颜色', 'Kolra')}</dt><dd><i style="background:${n.c}"></i>${T(n.cn)}</dd></div><div><dt>${t('正面', 'Parta primik')}</dt><dd>${T(n.f)}</dd></div><div><dt>${t('背面', 'Parta posta')}</dt><dd>${T(n.b)}</dd></div></dl>${ib ? `<p class="mu">${t('只在本行与商业银行之间调拨现金时使用，不对公众流通，商店和个人不收付。', 'Olu trava sola intra vira ko al trezoras; olu ni trava intra al kinas, ko al merkorpas ni aksepa olu.')}</p>` : ''}</div></article>`; };
  return shell(band(t('纸币', 'Pagalfolias'), t('2093 系列纸币由温尔斯特大教堂设计部设计，阿特利尔印钞署印制。流通纸币有四种面额，上面没有任何人像。', 'Al obrika de arktal de al Talona de Wennerster kavo arkta al pagalfolias de 2093, ko al ofra de pagalfolias de Ataliar kavo forga olus. Kesta pagalfolias trava; ni un kina esta su olus.'), 'note') + `
<div class="w sx"><div class="ncs">${NOTES.map((n) => card(n)).join('')}</div>
<h2 class="mt">${t('100 镑银行间大额券', 'Al pagalfolia de 100 pagals')}</h2><div class="ncs one">${card(NOTE100, true)}</div>
<div class="g2r mt"><section id="design"><h2>${t('门窗与桥', 'Al portas ko al pontas')}</h2><p>${t('正面是门窗，象征阿特利尔对世界开放；背面是桥。面额越大，桥所在的年代越古老：5 镑是今天的斜拉桥，50 镑是古典时期的石拱桥，100 镑是城邦时代的石桥。', 'Su al parta primik esta un porta o un fenra: Ataliar esta aperta vi al volta. Su al parta posta esta un ponta. Si al pagal esta mora, al ponta esta mora velkarik.')}</p><p>${t('票面上的行名 Ataliar Sen-Tral Val-Kred 和面额文字，与国家格言一样按古典阿特利尔语书写。', 'Al namra de vira ko al pagal su al pagalfolias esta en Ataliar velkarik, komo Whir nol kron. Whir hald na kron.')}</p><p>${t('图案里还藏着一些象征，本行从未公布答案。', 'En al pikras esta signmos; vira ni kiru parlo kvepa olus esta.')}</p></section>
<section id="check"><h2>${t('辨别真伪', 'Miri si olu esta verdik')}</h2><ol class="st"><li><b>${t('摸', 'Palmi')}</b>${t('面额数字和行名是凹版印刷，摸上去有明显的凸起。', 'Al numra de al pagal ko al namra de vira monta su al folia; ena povu palmi olus.')}</li><li><b>${t('透光看', 'Miri tra al lumva')}</b>${t('左侧白边里有国徽水印，从正反两面都能看到。', 'En al parta blava esta al signmo de Ataliar; ena povu miri olu de dova partas.')}</li><li><b>${t('转动看', 'Kamba ko miri')}</b>${t('星形图案在转动时会变色。', 'Ven ena kamba al pagalfolia, al esiras kamba sev kolra.')}</li><li><b>${t('放大看', 'Miri ko mora')}</b>${t('细线里有古典阿特利尔语的缩微文字。', 'En al linias esta skrimos forte korta en Ataliar velkarik.')}</li></ol><p class="mu">${t('怀疑收到假币，请交到任一银行，或拨打 184。', 'Si ena pense ke un pagalfolia ni esta verdik, dovo olu en un trezora, o klamo 184.')}</p></section></div>
<section id="exchange" class="mt"><h2>${t('兑换旧币与残损币', 'Kamba al pagalfolias')}</h2><div class="g3p">
<div class="bx" style="border-top-color:${C.note}"><h3>${t('旧版纸币', 'Al pagalfolias velkarik')}</h3><p>${t(`可以使用到 ${dA(OLD_END)}。之后在本行和各商业银行兑换，不限金额，不限期限。`, `Olus valga ante ${dA(OLD_END)}. Posti, ena povu kamba olus en vira ko en al soma trezora, sina limta.`)}</p></div>
<div class="bx" style="border-top-color:${C.pay}"><h3>${t('残损纸币', 'Al pagalfolias brisit')}</h3><p>${t('剩下一半以上的，按全额兑换；不到一半的，交本行鉴定。', 'Si mora pra al parta de olu perma, vira kamba olu komo un pagalfolia soma. Si meno perma, vira miri olu.')}</p></div>
<div class="bx" style="border-top-color:${C.fin}"><h3>${t('兑换地点', 'Kvepa')}</h3><p>${t('本行公众大厅：叙拉古经院巷 184 号，工作日 09:00 至 16:00。各商业银行的营业所也可办理。', 'Al saldra de vira: 184, Strada de al Skolra de Talona, en al kanas de obra, de 09:00 vi 16:00. Al soma trezora tambi aksepa olus.')}</p></div></div></section></div>`);
}

/* ---------- 统计 ---------- */
function stats() {
  return shell(band(t('统计', 'Numras'), t('货币、信贷与利率的统计由本行编制；消费物价由国家统计办公室发布，这里一并列出。', 'Vira skrida al numras de pagal, de pagalprena ko de pagalanta. Al Numerofra publiko al kostas de vivral; vira skrida olus ta tambi.'), 'stat') + `
<div class="w sx g2r"><div><h2>${t('主要利率', 'Al pagalantas')}</h2>${rateTable()}
<h2 class="mt">${t('消费物价同比涨幅', 'Kostamonta en un kavora')}</h2>${chart()}
<div class="sc"><table class="tb"><thead><tr><th scope="col">${t('月份', 'Kama')}</th><th scope="col" class="r">${t('同比涨幅', 'Kostamonta')}</th><th scope="col" class="r">${t('发布日期', 'Kana de publiko')}</th></tr></thead><tbody>${CPI.slice(0, CPN).map((v, i) => [v, i]).reverse().map(([v, i]) => `<tr><th scope="row">${t(`AG ${cpiMonth(i)[0]} 年 ${cpiMonth(i)[1]} 月`, `${MON[cpiMonth(i)[1] - 1]} de ${cpiMonth(i)[0]}`)}</th><td class="r b">${v.toFixed(1)}%</td><td class="r mu">${dA(cpiRel(i))}</td></tr>`).join('')}</tbody></table></div><p class="mu">${t('来源：国家统计办公室。', 'De al Numerofra.')}</p></div>
<aside><h2 id="dates">${t('发布日程', 'Al kanas de publiko')}</h2><ul class="dl">${upcoming().map((e) => `<li style="--c:${C[e.k]}"><b>${dA(e.d)}</b><span>${T(e.t)}</span></li>`).join('') || `<li>${t('暂无。', 'Ni un.')}</li>`}</ul></aside></div>`);
}

/* ---------- 新闻与出版物 ---------- */
function news() {
  const id = Q.get('n'), k = Q.get('k'), q = (Q.get('q') || '').trim().toLowerCase(), it = NEWS.find((n) => n.id === id);
  if (it) return shell(band(T(it.t), `${dA(it.d)}`, it.k) + `<div class="w sx art"><div>${chip(it.k)}${it.b.map((p) => `<p>${T(p)}</p>`).join('')}<p class="mt"><a href="news.html">${t('返回全部新闻', 'Al soma publikals')}</a></p></div></div>`);
  const L = NEWS.filter((n) => (!k || n.k === k) && (!q || (n.t.join(' ') + n.b.flat().join(' ')).toLowerCase().includes(q)));
  const tabs = [['', t('全部', 'Al soma')], ...Object.keys(KIND).map((x) => [x, T(KIND[x])])];
  return shell(band(t('新闻与出版物', 'Publikals ko tormas'), q ? t(`搜索「${esc(q)}」：${L.length} 条`, `Viski «${esc(q)}»: ${L.length}`) : t('本行的决议、公告与报告。', 'Al dekrals, al publikals ko al tormas de vira.')) + `
<div class="w sx"><div class="tabs">${tabs.map(([x, n]) => `<a href="news.html${x ? '?k=' + x : ''}"${(k || '') === x && !q ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div>
<div class="nl">${L.map((n) => `<a href="news.html?n=${n.id}"><span class="mu">${dA(n.d)}</span><b>${T(n.t)}</b>${chip(n.k)}</a>`).join('') || `<p class="mu">${t('没有找到。', 'Vira ni viski un.')}</p>`}</div></div>`);
}

/* ---------- 本行职责 ---------- */
function duties() {
  return shell(band(t('本行职责', 'Kve vira fara'), t('《中央银行法》规定了本行的九项职责。', 'Al leksmo de al Trezora dovo vi vira niv devals.')) + `
<div class="w sx"><div class="g3t">${DUTIES.map((d) => `<section id="${d.id}" class="tp"><h2 class="th" style="background:${C[d.k]}">${T(d.n)}</h2><div>${d.p.map((p) => `<p>${T(p)}</p>`).join('')}${d.l.map((l) => `<a href="${l[2]}">${t(l[0], l[1])}</a>`).join('')}</div></section>`).join('')}</div>
<section id="scam" class="warn mt" style="--c:${C.fin}"><h2>${T(SCAM[0])}</h2><p>${T(SCAM[1])}</p></section></div>`);
}

/* ---------- 关于本行 ---------- */
function about() {
  return shell(band(t('关于本行', 'Vira'), t('阿特利尔国家银行是联邦共和国的中央银行。', 'Al Trezora de Ataliar esta al trezora supra de Ataliar Federik Republal.')) + `
<div class="w sx g2r"><div>
<section id="law"><h2>${t('独立与问责', 'Librante ko kordante')}</h2><p>${t('本行在 AG 2092 年 12 月 16 日联邦共和国成立当天，依据《中央银行法》设立，接替兰德政府时期的国家银行。', 'Vira kavo naksa en 16 de Dedovkama de 2092, en al kana de al fondra de Ataliar Federik Republal, komo al leksmo de al Trezora. Vira kavo prena al obra de al trezora de al goverkorpa de Lande.')}</p><p>${t('货币政策由货币政策委员会决定，行政院和议会不能向本行下达指令。行长每年两次到民议院报告工作，并回答议员的提问。', 'Al Pagalkonsil dekra al plana de pagal; al Goverkonsil ko al Parlamkamra ni povu nordaro vi vira. Dova en al soma kavora, al rektor de vira parlo en al Vokalkamra de sev obra, ko respo vi al parlamons.')}</p></section>
<section id="name" class="mt"><h2>${t('本行的名称', 'Al namra de vira')}</h2><p>${t('本行的通用语名称是 Trezora de Ataliar。纸币上印的是古典语名称 Ataliar Sen-Tral Val-Kred，与国家格言一样，按古典阿特利尔语书写。', 'Al namra de vira esta Trezora de Ataliar. Su al pagalfolias esta al namra velkarik: Ataliar Sen-Tral Val-Kred, en Ataliar velkarik, komo Whir nol kron. Whir hald na kron.')}</p></section>
<section id="gov" class="mt"><h2>${t('组织与治理', 'Kvemo vira obra')}</h2><p>${t('行长和两位副行长由联邦主席任命，任期六年，可以连任一次。本行的预算来自自身的收入，不需要议会拨款；每年的账目由审计署审计并公开。', 'Al Presidon namro al rektor ko al dov rektors dovima, por seka kavoras; olus povu perma un kara mora. Al pagal de vira venra de sev obra, ni de al Parlamkamra. Al Auditofra miri al arkivas de vira en al soma kavora, ko vira publiko olus.')}</p></section>
<section id="building" class="mt"><h2>${t('老银行大楼', 'Al formo velkarik')}</h2><p>${t('本行总部设在叙拉古经院巷 184 号的老银行大楼。一楼公众大厅在工作日开放，可以兑换旧币和残损币。', 'Vira esta en al formo velkarik de al Trezora, 184, Strada de al Skolra de Talona, Syrakuse. Al saldra esta aperta en al kanas de obra; ena povu kamba al pagalfolias ta.')}</p></section></div>
<aside id="contact"><h2>${t('联系我们', 'Parlo ko vira')}</h2><dl class="kv"><div><dt>${t('地址', 'Mela')}</dt><dd>${t('叙拉古经院巷 184 号，老银行大楼', '184, Strada de al Skolra de Talona, Syrakuse')}</dd></div><div><dt>${t('总机', 'Distaparlo')}</dt><dd>010 184 0000</dd></div><div><dt>${t('公众咨询', 'Kverido vira')}</dt><dd>${t('184，工作日 09:00 至 17:00', '184, en al kanas de obra, de 09:00 vi 17:00')}</dd></div><div><dt>${t('公众大厅', 'Al saldra')}</dt><dd>${t('工作日 09:00 至 16:00', 'En al kanas de obra, de 09:00 vi 16:00')}</dd></div></dl></aside></div>`);
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; app.innerHTML = { home, policy, notes, stats, news, duties, about }[page](); scrollTo(0, y); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); render(); }
  if (a === 'flip') { side[v] = (side[v] || 'f') === 'f' ? 'b' : 'f'; render(); }
});
render();
if (location.hash) $(location.hash)?.scrollIntoView();
