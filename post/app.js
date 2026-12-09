// 阿特利尔邮政：查邮编与投递、邮资与寄件、投递动态。
// 读取的系统：全国邮编（gov/postcode.js + gov/data/postcodes.json）、气象厅预警（weather/data/forecast.json）、全国事件表（weather/data/script.json，大停电与局部停电）、节日停送日。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { AREA, build, parse, sample } from '../gov/postcode.js?v=tps0ln';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
const [FC, B, script, PX] = await Promise.all([J('../weather/data/forecast.json', {}), J('../weather/data/base.json?v=tps0ln'), J('../weather/data/script.json', []), J('../gov/data/postcodes.json', {})]);
E.prepare(B);
const P = build(B, PX);
let now = E.volNow(Date.now());
const pad = (n) => String(n).padStart(2, '0'), hm = (h) => pad(Math.floor(h)) + ':' + pad(Math.round((h % 1) * 60));
const dt = (d) => { const a = E.dayToDate(now.day + d); return t(`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`); }, dn = (d) => d === 0 ? t('今天', 'Takana') : d === 1 ? t('明天', 'Postkana') : dt(d);
const cn = (i) => at ? B.c[i][1] : B.c[i][0], prov = (i) => B.c[i][2], cap = (i) => B.c[i][2] === B.c[i][0] + '省';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/* ---------- 投递状态：由节日、预警和全国事件表推算，所有人看到同样的结果 ---------- */
// 停送日：建国纪念日、圣安卡洛斯日、新年
const STOP = (d) => { const a = E.dayToDate(now.day + d); return a.m === 12 && a.d === 16 ? ['建国纪念日', 'Al kana de al fondra de Ataliar'] : a.m === 12 && a.d >= 18 && a.d <= 21 ? ['圣安卡洛斯日', 'Ankaloskana'] : a.m === 1 && a.d <= 3 ? ['新年', 'Primkana'] : null; };
const warn = (d) => FC.day === undefined ? [] : (FC.w || []).filter((w) => w.d === now.day + d - FC.day);
const lvl = (pv, d) => Math.max(0, ...warn(d).filter((w) => w.pr.includes(pv)).map((w) => w.l));
const evAt = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
// 值班台写进全国事件表的停电：柜台停止营业，投递照常但可能延误
const dark = (i, d) => script.filter((m) => (m.kind === 'blackout' || m.kind === 'outage') && evAt(m.to2) > now.day + d && evAt(m.from2) < now.day + d + 1 && (m.kind === 'outage' ? m.out.some((c) => P.D.get(c)?.town === i) : !m.cities || m.cities.includes(B.c[i][0])));
// 0 正常 1 可能延误 2 暂停
function state(i, d, wild) {
  const s = STOP(d), l = lvl(prov(i), d), k = dark(i, d);
  if (s) return { s: 2, why: t(`${s[0]}，全国停送。电报照常收发。`, `${s[1]}: al Skrimos ni dovo skrimos. Al telegra perma en servo.`) };
  if (l >= 4) return { s: 2, why: t(`${prov(i)}发布红色预警，投递暂停，邮件留在邮局。`, `Un preklamal ruda esta en ${prov(i)}. Al Skrimos ni dovo; al skrimos perma en al Skrimos.`) };
  if (k.length) return { s: 1, why: t(`${k[0].name || '停电'}：柜台暂停营业，投递照常，可能延误。`, `Al elektro merka: al Skrimos esta klosa, mi vira dovo al skrimos; olu porva venra posta.`) };
  if (l >= 3) return { s: 1, why: t(`${prov(i)}发布橙色预警，投递可能延误。`, `Un preklamal orva esta en ${prov(i)}. Al skrimos porva venra posta.`) };
  if (wild) return { s: 0, why: t('荒野投递区不投递到户，邮件留在最近的邮局待领。', 'En al vildra, vira ni dovo al skrimos vi al melas; olu perma en al Skrimos supra proksim.') };
  return { s: 0, why: t('正常投递。', 'Vira dovo al skrimos takana.') };
}
const last = (i) => B.c[i][0] === '叙拉古' ? 19 : cap(i) || B.c[i][7] ? 18 : 17;
const SN = [['正常', 'Klara'], ['可能延误', 'Porva venra posta'], ['暂停', 'Silve']], SC = ['ok', 'p', 'x'];

/* ---------- 外壳 ---------- */
const nav = () => [['home', 'index.html', t('查邮编与投递', 'Postkoda ko dovo')], ['rates', 'rates.html', t('邮资与寄件', 'Pagal de skrimo')], ['status', 'status.html', t('投递动态', 'Al dovo takara')]];
const nationwide = () => { const s = STOP(0), r = [...new Set(warn(0).filter((w) => w.l >= 4).flatMap((w) => w.pr))]; return s ? t(`今天是${s[0]}，全国停送。电报照常收发。`, `Takana esta ${s[1]}: al Skrimos ni dovo skrimos. Al telegra perma en servo.`) : r.length ? t(`红色预警：${r.join('、')}暂停投递，邮件留在邮局。`, `Preklamal ruda: en ${r.length} kantras, al Skrimos ni dovo skrimos.`) : ''; };
const links = () => nav().map(([k, h, n]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${n}</a>`).join('');
function shell(body) {
  const nw = nationwide();
  document.title = `${{ home: '', rates: t('邮资与寄件', 'Pagal de skrimo') + ' - ', status: t('投递动态', 'Al dovo takara') + ' - ' }[page]}${t('阿特利尔邮政', 'Skrimos de Ataliar')}`; document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a><header><div class="w hd"><a class="br" href="index.html"><img src="mark.svg?v=tps0ln" alt=""><b>skrimos<i>.</i></b><small>${t('阿特利尔邮政', 'Skrimos de Ataliar')}</small></a><nav class="mn" aria-label="${t('主菜单', 'Al partas')}">${links()}</nav><div class="hr"><span id="clk"></span><button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div></div><nav class="mn m" aria-label="${t('主菜单', 'Al partas')}">${links()}</nav></header>
${nw ? `<a class="al ${STOP(0) ? '' : 'r'}" href="status.html"><span class="w"><span>${nw}</span><b>${t('投递动态', 'Al dovo takara')}</b></span></a>` : ''}
<main id="main">${body}</main>
<footer><div class="w ft"><div><b>${t('阿特利尔邮政', 'Skrimos de Ataliar')}</b><p>${t('公营法定公司，由国家所有，归能源、工业与基础设施部监督', 'Un merkorpa publikal de leksmo. Olu esta de Ataliar, ko al Forsafondralofra miri olu.')}</p></div>
<div><b>${t('服务', 'Servos')}</b><ul>${nav().map(([, h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>
<div><b>${t('联系', 'Parlo ko vira')}</b><ul><li>${t('客服电话 108，每日 08:00 至 20:00', 'Klamo 108, de 08:00 vi 20:00')}</li><li><a href="../infrastructure.html?s=post">${t('邮政法与法定专递', 'Al Leksmo de Skrimo')}</a></li><li><a href="../index.html">GOV.AT</a></li></ul></div>
</div><div class="w"><span class="big" aria-hidden="true">skrimos<i>.</i></span><p class="fi">${t('阿特利尔与沃尔均为虚构，这里不是真实的企业。', 'Ataliar ko Vol esta un narva. Ta merkorpa ni esta verdik.')}</p></div></footer>`;
}
function clock() { const n = E.volNow(Date.now()); if (n.day !== now.day) { location.reload(); return; } now = n; const el = $('#clk'); if (el) el.textContent = t(`${n.m} 月 ${n.d} 日 ${hm(Math.floor(n.hour * 60) / 60)}`, `${n.d} de ${MON[n.m - 1]}, ${hm(Math.floor(n.hour * 60) / 60)}`); }

/* ---------- 查邮编与投递 ---------- */
const town = (s) => { const x = String(s || '').trim().toLowerCase(); return x ? B.c.findIndex((c) => c[0] === s.trim() || c[1].toLowerCase() === x) : -1; };
const WHY = { format: ['邮编的格式是两个字母加数字，例如 SY12 4KR。', 'Al postkoda avra al numra de al kantra ko al numra de al mela.'], area: ['没有这个邮区。', 'Ni un kantra de skrimos esta ta.'], district: ['这个邮区里没有这个投递区。', 'Ta kantra de skrimos ni avra ta numra.'], sector: ['扇区号超出范围。', 'Ta numra ni esta en ta kantra.'], unit: ['没有这个邮编。请核对最后两个字母。', 'Ni un postkoda esta ta. Lerda al parta supra posta re.'] };
function result(q, i) {
  const d = q?.d, wild = d?.wild, s = state(i, 0, wild), up = [1, 2, 3, 4, 5].map((k) => [k, state(i, k, wild)]).filter(([, x]) => x.s);
  const rows = [
    ...(q?.ok ? [[t('邮编', 'Postkoda'), `<b>${q.full || q.out}</b>${q.full ? '' : ` <small>${t('只填了前半段，结果覆盖整个投递区', 'Ena kavo skrida sola al parta primik.')}</small>`}`]] : [[t('邮编', 'Postkoda'), `${t('例如', 'Komo')} <b>${sample(P.D.get(P.T.get(i)?.[0]) || [...P.D.values()][0])}</b>`]]),
    [t('邮区', 'Kantra de skrimos'), d ? `${d.a} · ${AREA[d.a]}` : prov(i)],
    [t('投递', 'Dovo'), wild ? t(`荒野投递区，邮件留在${cn(i)}邮局待领`, `Vildra: al skrimos perma en al Skrimos de ${cn(i)}`) : t('每个工作日投递一次，中午以前送到', 'Vira dovo en al soma kana de obra, ante 12:00')],
    [t('最晚收寄', 'Al kara supra posta'), wild ? '—' : t(`邮筒 ${last(i)}:00，邮局柜台 ${last(i) - 1}:30`, `Al kasta de skrimos: ${last(i)}:00. Al Skrimos: ${last(i) - 1}:30.`)],
    [t('最近的邮局', 'Al Skrimos supra proksim'), t(`${cn(i)}邮局`, `Skrimos de ${cn(i)}`)],
    ...(q?.pt ? [[t('投递点', 'Mela de dovo'), t(...q.pt.n)]] : []),
    ...up.map(([k, x]) => [dn(k), `<em class="${SC[x.s]}">${t(...SN[x.s])}</em> ${x.why}`]),
  ];
  return `<div class="res ${SC[s.s]}"><p class="pl">${cn(i)}<span>${prov(i) === B.c[i][0] ? '' : prov(i)}</span></p><h2>${t('今天', 'Takana')}：${t(...SN[s.s])}</h2><p>${s.why}</p><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
}
function home() {
  const raw = Q.get('q') ?? store.get('ps-q') ?? '', pc = parse(P, raw), i = pc.ok ? pc.d.town : town(raw), bad = raw && i < 0;
  const all = B.c.map((c, k) => state(k, 0)), late = all.filter((x) => x.s === 1).length, stop = all.filter((x) => x.s === 2).length;
  const svc = [['rates.html#letter', t('寄信', 'Dovo un skrimo'), t('全国统一邮资，不论远近', 'Al pagal esta egal en al soma Ataliar'), L(1.2)], ['rates.html#parcel', t('寄包裹', 'Dovo un kasta'), t('全国统一邮资，2 至 5 个工作日送达', 'Al pagal esta egal en al soma Ataliar; olu venra en 2 vi 5 kanas de obra'), L(8)], ['rates.html#legal', t('法定专递', 'Skrimo de nordal'), t('政府公文、证件和司法文书只能由本公司投递', 'Sola vira povu dovo al tormas de goverkorpa'), t('寄件机关付费', 'Al ofra ke dovo olu paga')], ['rates.html#return', t('回寄挂号', 'Skrimo ke retrava'), t('寄出后原样寄回，邮戳作为时间凭证', 'Al skrimo retrava vi ena ko al signmo de kara'), L(8)]];
  return shell(`<section class="hero"><div class="w hg"><div class="hl"><h1>${t('今天能送到吗？', 'Vira dovo takana?')}</h1><p class="lead">${t('输入邮编或城镇名，看今天能不能送到、最晚几点寄。', 'Skrida un postkoda o un urba. Ena kiru sable si vira dovo takana, ko kveka ena devu dovo tev skrimo.')}</p><form class="ask"><label for="c">${t('邮编或城镇', 'Postkoda o urba')}</label><div class="fld"><input id="c" name="q" value="${esc(raw)}" placeholder="${t('邮编或城镇', 'Postkoda o urba')}" autocomplete="postal-code"><button>${t('查询', 'Kverido')}</button></div><p class="hint">${t('例如', 'Komo')} SY12 4KR</p></form>
${bad ? `<p class="nb">${t(...(WHY[pc.why] || WHY.format))}</p>` : i >= 0 ? result(pc.ok ? pc : null, i) : ''}</div>
<svg class="route" viewBox="0 0 400 520" aria-hidden="true"><path class="ln" d="M330 60 H150 A95 95 0 0 0 150 250 H250 A95 95 0 0 1 250 440 H70"/><circle class="st0" cx="330" cy="60" r="34"/><circle class="st1" cx="70" cy="440" r="26"/></svg></div></section>
<section class="band"><div class="w sx"><div class="sh"><h2>${t('今天的全国投递', 'Al dovo de takana')}</h2><a href="status.html">${t('投递动态', 'Al dovo takara')}</a></div><div class="nums"><a href="status.html"><b>${B.c.length - late - stop}</b>${t('座城镇正常投递', 'urbas: klara')}</a><a class="${late ? 'p' : ''}" href="status.html"><b>${late}</b>${t('座可能延误', 'urbas: porva venra posta')}</a><a class="${stop ? 'x' : ''}" href="status.html"><b>${stop}</b>${t('座暂停投递', 'urbas: silve')}</a></div></div></section>
<section class="w sx"><div class="sh"><h2>${t('常用服务', 'Al servos')}</h2><a href="rates.html">${t('邮资与寄件', 'Pagal de skrimo')}</a></div><div class="svc">${svc.map(([h, a, b, c]) => `<a href="${h}"><b>${a}</b><span>${b}</span><i>${c}</i></a>`).join('')}</div></section>`);
}

/* ---------- 邮资与寄件 ---------- */
const sec = (id, n, x) => `<section id="${id}"><h2>${n}</h2>${x}</section>`, ol = (a) => `<ol class="st">${a.map((x) => `<li>${x}</li>`).join('')}</ol>`, ul = (a) => `<ul class="bl">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const tb = (h, r) => `<div class="sc"><table class="tb"><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map((x) => `<tr>${x.map((y, k) => k ? `<td>${y}</td>` : `<th scope="row">${y}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const L = (n) => t(`${n.toFixed(2)} 镑`, `${n.toFixed(2)} pagals`);
function rates() {
  const ix = [['letter', t('信件', 'Skrimos')], ['parcel', t('包裹', 'Kastas')], ['reg', t('挂号与保价', 'Skrimo de registral')], ['legal', t('法定专递', 'Skrimo de nordal')], ['return', t('回寄挂号', 'Skrimo ke retrava')], ['intl', t('国际邮件', 'Skrimos vi lo taras')], ['tele', t('电报', 'Telegra')], ['no', t('不能寄的物品', 'Kve ena ni povu dovo')]];
  return shell(`<div class="w doc"><nav class="idx" aria-label="${t('邮资与寄件', 'Pagal de skrimo')}">${ix.map(([k, n]) => `<a href="#${k}">${n}</a>`).join('')}</nav><div class="tx"><h1>${t('邮资与寄件', 'Pagal de skrimo')}</h1><p class="lead">${t('国内邮件全国统一邮资，不论寄往哪里。所有住址都在本公司的投递范围内，这是法律规定的普遍服务义务。', 'Por al skrimos en Ataliar, al pagal esta egal, anke kve dista ena dovo olu. Vira dovo vi al soma mela de Ataliar; al leksmo devu ke vira fara ta.')}</p>
${sec('letter', t('信件', 'Skrimos'), tb([t('种类', 'Forma'), t('重量', 'Peso'), t('邮资', 'Pagal')], [[t('标准信件', 'Skrimo'), t('20 克以内', 'ni mora pra 20 g'), L(1.2)], [t('标准信件', 'Skrimo'), t('100 克以内', 'ni mora pra 100 g'), L(2)], [t('大型信件', 'Skrimo gorkik'), t('500 克以内', 'ni mora pra 500 g'), L(3.5)], [t('文件袋', 'Kasta de tormas'), t('1 千克以内', 'ni mora pra 1 kg'), L(5)], [t('贺卡', 'Skrimo de festa'), t('20 克以内', 'ni mora pra 20 g'), L(1)]]) + `<p class="mu">${t('贺卡价在 12 月 1 日至 12 月 15 日寄出时适用。', 'Por al skrimos de festa ke ena dovo de 1 vi 15 de Dedovkama.')}</p>`)}
${sec('parcel', t('包裹', 'Kastas'), tb([t('重量', 'Peso'), t('送达', 'Kveka olu venra'), t('邮资', 'Pagal')], [[t('2 千克以内', 'ni mora pra 2 kg'), t('2 至 3 个工作日', '2 o 3 kanas de obra'), L(8)], [t('10 千克以内', 'ni mora pra 10 kg'), t('2 至 4 个工作日', '2 vi 4 kanas de obra'), L(15)], [t('20 千克以内', 'ni mora pra 20 kg'), t('3 至 5 个工作日', '3 vi 5 kanas de obra'), L(24)]]) + `<p class="mu">${t('寄往荒野投递区的包裹留在最近的邮局，收件人凭通知单领取，保管 26 日。', 'Si al kasta ira vi al vildra, olu perma en al Skrimos supra proksim por 26 kanas; al kina venra por prena olu.')}</p>`)}
${sec('reg', t('挂号与保价', 'Skrimo de registral'), ul([t('挂号：每件加收 3 镑。收件人签收，寄件人可凭回执查询。', 'Por un skrimo de registral, ena paga 3 pagals mora. Al kina ke prena olu skrida sev namro.'), t('保价：按申报价值的 1% 加收，最低 2 镑。丢失或损坏按申报价值赔偿。', 'Si ena volenu ke vira re-paga, ena paga 1% de al pagal de al kasta, ni meno pra 2 pagals.')]))}
${sec('legal', t('法定专递', 'Skrimo de nordal'), `<p>${t('政府公文、身份证件、护照、司法通知、支票、银行卡、汇款、国家考试试卷和存储介质，只能由阿特利尔邮政投递。以其他方式送达的，不发生法律效力。', 'Al tormas de goverkorpa, al siviltormas, al pasatormas, al klamals de tribunal, al pagaltormas, al tormas de trezora, al pagal ke ver dovo tra al Skrimos, al tormas de provanta de Ataliar ko al numramek, sola al Skrimos de Ataliar povu dovo. Si olu venra tra un vera altrik, olu esta nalvalgiv.')}</p>` + ul([t('邮资由寄件的机关承担，收件人不付费。', 'Al ofra ke dovo olu paga; al kina ke prena olu ni paga.'), t('须本人签收，并出示身份证件。本人不在的，留下通知单，邮件在邮局保管 13 日。', 'Al kina devu prena olu sola, ko dovo sev siviltorma. Si olu ni esta en mela, vira dovo un torma, ko al skrimo perma en al Skrimos por 13 kanas.'), t('信封印有法定专递标记。没有这个标记的「政府来信」，请向本公司或警察核实。', 'Su al skrimo esta al torma de al skrimo de nordal. Si un skrimo de "goverkorpa" ni avra ta, kverido vira o al kordors.')]))}
${sec('return', t('回寄挂号', 'Skrimo ke retrava'), `<p>${t('把邮件挂号寄给自己。本公司在出发和到达时各盖一次邮戳，原样寄回，不拆封。邮资 8 镑。', 'Ena dovo un skrimo de registral vi ena sola. Vira dovo al signmo de kara ven olu sorta ko ven olu venra, ko vira ni lerda olu. Olu kosta 8 pagals.')}</p><div class="nb">${t('本公司不对邮戳在其他国家的法律效力作任何说明。', 'Vira ni parlo de kve al signmo valga en altrik taras.')}</div>`)}
${sec('intl', t('国际邮件', 'Skrimos vi lo taras'), tb([t('种类', 'Forma'), t('邻国', 'Al taras proksim'), t('其他国家', 'Al altrik taras')], [[t('信件 20 克以内', 'Skrimo, 20 g'), L(3), L(4.5)], [t('包裹 2 千克以内', 'Kasta, 2 kg'), L(22), L(34)]]) + ul([t('国际邮件经阿特利尔国际邮件互换局寄出，只作安全扫描，不检查内容，也不接受任何外国政府的检查要求。', 'Al skrimos vi lo taras sorta tra al ofra de skrimos de lo taras. Vira miri olu sola por al sekurte; vira ni lerda olu, ko ni aksepa un prevalal de reviza de ni un goverkorpa de lo taras.'), t('不受理寄往拉尔斯的邮件。', 'Vira ni aksepa al skrimos vi Lars.')]))}
${sec('tele', t('电报', 'Telegra'), `<p>${t('每字 0.10 镑，最低 2 镑。各邮局柜台和电报局受理，停送日照常收发。', 'Un parlal kosta 0.10 pagals, ni meno pra 2 pagals. Al Skrimos aksepa olu, anke en al kanas ke vira ni dovo skrimos.')}</p>`)}
${sec('no', t('不能寄的物品', 'Kve ena ni povu dovo'), ul([t('易燃、易爆物品，包括门廊灯用的灯油。', 'Kve povu fogra o krasa, anke kve servo en al lumvas de porta.'), t('活体动物。', 'Kve vivra.'), t('现金，请用汇款。', 'Al pagals; servo ko al pagal ke ver dovo tra al Skrimos.'), t('战时弹药。发现请拨 999。', 'Al bomras de al belgal. Si ena viski un, klamo 999.')]))}
</div></div>`);
}

/* ---------- 投递动态 ---------- */
let sd = 0;
function status() {
  const rows = B.c.map((c, i) => ({ i, x: state(i, sd) })).filter((r) => r.x.s), by = (s) => rows.filter((r) => r.x.s === s).sort((a, b) => prov(a.i).localeCompare(prov(b.i)) || a.i - b.i);
  const list = (s) => by(s).length ? `<table class="tb"><thead><tr><th>${t('城镇', 'Urba')}</th><th>${t('邮区', 'Kantra de skrimos')}</th><th>${t('原因', 'Kvelo')}</th></tr></thead><tbody>${by(s).map((r) => { const o = P.T.get(r.i) || []; return `<tr><th scope="row">${cn(r.i)}<small>${prov(r.i)}</small></th><td>${o.length ? o[0] + (o.length > 1 ? '–' + o[o.length - 1].replace(/^[A-Z]+/, '') : '') : '—'}</td><td>${r.x.why}</td></tr>`; }).join('')}</tbody></table>` : `<p class="none">${t('没有。', 'Ni un.')}</p>`;
  const stop = STOP(sd);
  return shell(`<section class="w sx stx"><div class="rw"><h1>${t('投递动态', 'Al dovo takara')}</h1><div class="tabs">${[0, 1, 2, 3].map((d) => `<button data-a="sd" data-v="${d}" aria-pressed="${sd === d}">${dn(d)}</button>`).join('')}</div></div>
<p class="mu">${t('根据国家气象厅的预警、全国停电事件和节日停送日每天更新。荒野投递区一律留局待领，不列在这里。', 'Vira re-skrida ta mela en al soma kana, komo al preklamals de al Meteorofra, al elektromerkals ko al festas.')}</p>
${stop ? `<div class="res x"><h2>${t('全国停送', 'Al Skrimos ni dovo')}</h2><p>${t(`${stop[0]}，全国停止投递。电报照常收发。`, `${stop[1]}: al Skrimos ni dovo skrimos. Al telegra perma en servo.`)}</p></div>` : `<h2>${t('暂停投递', 'Silve')}</h2>${list(2)}<h2>${t('可能延误', 'Porva venra posta')}</h2>${list(1)}`}
<h2>${t('停送日', 'Al kanas ke vira ni dovo')}</h2><ul class="bl"><li>${t('12 月 16 日，建国纪念日', '16 de Dedovkama, al kana de al fondra de Ataliar')}</li><li>${t('12 月 18 日至 21 日，圣安卡洛斯日', 'De 18 vi 21 de Dedovkama, Ankaloskana')}</li><li>${t('1 月 1 日至 3 日，新年', 'De 1 vi 3 de Unkama, Primkana')}</li></ul></section>`);
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; document.body.classList.toggle('only-at', at); app.innerHTML = { home, rates, status }[page](); clock(); scrollTo(0, y); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); render(); }
  if (a === 'sd') { sd = +v; render(); }
});
app.addEventListener('submit', (e) => { if (e.target.closest('.ask')) { const v = $('#c').value.trim(); if (v) store.set('ps-q', v); } });
render();
if (location.hash) $(location.hash)?.scrollIntoView();
setInterval(clock, 5000);
setInterval(() => { if (!document.hidden && !['SELECT', 'INPUT'].includes(document.activeElement?.tagName)) render(); }, 60000);
