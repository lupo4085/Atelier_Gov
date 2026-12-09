import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { LINES, TRUNK, REGIONAL, ROAD_ONLY, network, fare, wx, noTrain } from './net.js?v=tps0ln';
import { mapbox, bindZoom } from '../transport/zoom.js?v=tps0ln';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } }, esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const [FC, GZ, B, MP, script] = await Promise.all([J('../weather/data/forecast.json', {}), J('../gov/data/gazette.json', []), J('../weather/data/base.json?v=tps0ln'), J('../weather/data/map.json?v=tps0ln'), J('../weather/data/script.json', [])]);
E.prepare(B);
let now = E.volNow(Date.now());
const N = network(E, B), moms = new Map(), mom = (x) => { const k = x.toFixed(3); if (!moms.has(k)) moms.set(k, E.moment(B, x, { issue: now.day, script })); return moms.get(k); };
const pad = (n) => String(n).padStart(2, '0'), hm = (h) => { const x = Math.round((((h % 28) + 28) % 28) * 60) % 1680; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); }, dur = (h) => { const x = Math.round(h * 60), a = Math.floor(x / 60), b = x % 60; return at ? `${a} k ${pad(b)} m` : `${a ? a + ' 小时' : ''}${b ? ` ${b} 分` : ''}`.trim(); };
const city = (s) => B.c[N.ix.get(s)], sn = (s) => at ? city(s)[1] + (s === '叙拉古' || s === '米斯特' ? ' Korda' : '') : s + (s === '叙拉古' || s === '米斯特' ? '中央' : ''), dt = (d) => { const a = E.dayToDate(now.day + d); return t(`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`); }, dn = (d) => d === 0 ? t('今天', 'Takana') : d === 1 ? t('明天', 'Postkana') : dt(d), money = (v) => t(`${v.toFixed(2)} 镑`, `£${v.toFixed(2)}`);

/* ---------- 今天的运行情况 ---------- */
// 天灾由气象厅预警、行政院在联邦公报上认定
const red = FC.day === now.day && (FC.w || []).some((w) => w.d === 0 && w.l === 4), fm = red && GZ.find((g) => g.day <= now.day && g.day > now.day - 8 && g.items.some((i) => i.fm));
const O = { M: (d, h) => mom(d + h / 28) }, W = new Map(), WH = { snow: ['大雪', 'nevora'], wind: ['大风', 'verna'], cold: ['严寒', 'froma'] };
const sta = (s, d) => { const k = s + d; if (!W.has(k)) { const c = city(s); W.set(k, wx(E.daySummary(B, E.site(B, c[4], c[5], c[8], c[9]), now.day + d, O, 4))); } return W.get(k); };
const hol = (d) => noTrain(E.dayToDate(now.day + d));
const lineSt = (l, d = 0) => { if (hol(d)) return { l: 3, t: t('圣安卡洛斯日，没有火车', 'Al kana Ankalos. Ni un fernikvera.') }; const w = l.st.map((s) => [s, ...sta(s, d)]).reduce((a, b) => b[1] > a[1] ? b : a); return { l: w[1], s: w[0], t: [t('正常运行', 'Klara'), t(`${w[0]}一带${WH[w[2]]?.[0]}，可能晚点`, `En ${city(w[0])[1]} ko al taras proksim: ${WH[w[2]]?.[1]}. Al fernikveras porva avra tardal.`), t(`${w[0]}一带${WH[w[2]]?.[0]}，列车减速`, `En ${city(w[0])[1]} ko al taras proksim: ${WH[w[2]]?.[1]}. Al fernikveras trava lev.`), t(`${w[0]}一带${WH[w[2]]?.[0]}，部分列车取消`, `En ${city(w[0])[1]} ko al taras proksim: ${WH[w[2]]?.[1]}. Uns fernikveras ver merka.`)][w[1]] }; };
// 一趟车当天的情况：取消或晚点（分钟）。年份、日期相同，所有人看到一样的结果
const run1 = new Map();
function live(r, d) {
  const k = r.id + '|' + d; if (run1.has(k)) return run1.get(k);
  const g = E.rng((now.day + d) * 613 + N.seed(r.id)), x = g(), y = g(), z = g(); let out;
  if (hol(d) || (hol(d + 1) && r.st.at(-1).ar > 28)) out = { x: 1, why: t('圣安卡洛斯日', 'Ankaloskana') };
  else {
    const w = r.st.map((s) => [s.s, ...sta(s.s, d)]).reduce((a, b) => b[1] > a[1] ? b : a), wh = t(`${w[0]}一带${WH[w[2]]?.[0]}`, `${WH[w[2]]?.[1]}, ${city(w[0])[1]}`), small = [t('等待接续列车', 'Vira perma por un fernikvera'), t('线路检修', 'Vira re-forga al trelva'), t('鹿群在线路上', 'Kervos su al trelva'), t('上下车旅客较多', 'Al travlors ke entra ko deskra esta mora.')];
    out = w[1] === 3 ? { x: 1, why: wh } : w[1] === 2 ? { m: Math.round(15 + 55 * y), why: wh } : w[1] === 1 && x < .6 ? { m: Math.round(4 + 22 * y), why: wh } : x < .13 ? { m: Math.round(3 + 17 * y * y), why: small[Math.floor(z * 4)] } : { m: 0 };
    // 从中途某站开始晚点
    out.from = out.m ? Math.floor(z * Math.min(3, r.st.length - 1)) : 0;
  }
  run1.set(k, out); return out;
}
const late = (r, d, i) => { const v = live(r, d); return v.x || i < v.from ? 0 : v.m || 0; };
const find = (id) => N.T.find((r) => r.id === id);

/* ---------- 查车次：按最早到达搜索 ---------- */
const CON = []; for (let d = -1; d <= 12; d++) for (const r of N.T) r.st.slice(1).forEach((b, i) => CON.push({ r, d, i, de: d * 28 + r.st[i].de, ar: d * 28 + b.ar, a: r.st[i].s, b: b.s }));
CON.sort((a, b) => a.de - b.de);
function earliest(from, to, t0) {
  const ar = new Map([[from, t0]]), on = new Map(), got = new Map();
  for (const c of CON) {
    if (c.de < t0) continue; if (c.de > (ar.get(to) ?? 1e9)) break;
    if (live(c.r, c.d).x) continue;
    const k = c.r.id + c.d, ok = on.has(k) || (ar.has(c.a) && ar.get(c.a) + (c.a === from && !got.has(c.a) ? 0 : .25) <= c.de);
    if (!ok) continue; if (!on.has(k)) on.set(k, c);
    if (c.ar < (ar.get(c.b) ?? 1e9)) { ar.set(c.b, c.ar); got.set(c.b, [on.get(k), c]); }
  }
  if (!got.has(to)) return null;
  const L = []; for (let s = to; s !== from;) { const [a, b] = got.get(s); L.unshift({ r: a.r, d: a.d, i: a.i, j: b.i + 1, de: a.de, ar: b.ar, a: a.a, b: b.b }); s = a.a; if (L.length > 8) return null; }
  return L;
}
function search(from, to, t0, n = 5) {
  const out = []; let x = t0;
  while (out.length < n) { const L = earliest(from, to, x); if (!L) break; let d = L[0].de, best = L; // 同样到达时间，选最晚出发
    for (let k = 0; k < 12; k++) { const m = earliest(from, to, d + .01); if (!m || m[m.length - 1].ar > L[L.length - 1].ar + .001) break; best = m; d = m[0].de; }
    out.push(best); x = best[0].de + .01; }
  return out;
}
const legKm = (g) => N.kms(g.r.st.slice(g.i, g.j + 1).map((x) => x.s)), price = (L) => fare(L.reduce((s, g) => s + legKm(g), 0));

/* ---------- 外框 ---------- */
const nav = () => [['plan', 'index.html', t('计划行程', 'Tev travla')], ['dep', 'departures.html', t('实时到发', 'Takara')], ['status', 'status.html', t('运行情况', 'Al trelvas')], ['tickets', 'tickets.html', t('车票与退款', 'Biletas')], ['board', 'on-board.html', t('乘车指南', 'En fernikvera')]];
const TT = () => ({ home: t('阿特利尔国家铁路', 'Fernikvera de Ataliar'), plan: t('行程', 'Tev travla'), dep: t('实时到发', 'Takara'), train: t('列车', 'Fernikvera'), status: t('运行情况', 'Al trelvas'), tickets: t('车票与退款', 'Biletas'), board: t('乘车指南', 'En fernikvera') })[page];
function shell(body) {
  const bad = TRUNK.map((l) => [l, lineSt(l)]).filter((x) => x[1].l >= 2), big = hol(0) ? 2 : bad.some((x) => x[1].l === 3) ? 2 : bad.length ? 1 : 0;
  document.title = page === 'home' ? TT() : `${TT()} - ${t('阿特利尔国家铁路', 'Fernikvera de Ataliar')}`; document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a><header><div class="w hd"><a class="br" href="index.html"><img src="logo.svg?v=tps0ln" alt=""><span><b>${t('阿特利尔国家铁路', 'Fernikvera de Ataliar')}</b>${at ? '' : '<i>Fernikvera de Ataliar</i>'}</span></a><div class="hr"><span id="clk"></span><button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div></div><nav aria-label="${t('主导航', 'Al veras')}"><div class="w">${nav().map(([k, h, n]) => `<a href="${h}"${k === page || (k === 'plan' && page === 'home') || (k === 'dep' && page === 'train') ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav></header>
${big && page !== 'status' ? `<a class="al ${big === 2 ? 'r' : ''}" href="status.html"><span class="w">${hol(0) ? t('今天是圣安卡洛斯日，没有火车。节日平安。', 'Al kana Ankalos. Takana ni un fernikvera trava.') : t(`${bad.map((x) => x[0].n[0]).slice(0, 3).join('、')}${bad.length > 3 ? `等 ${bad.length} 条线路` : ''}受天气影响`, `${bad.length} fernikveras avra tardal de seiral`)}<b>${t('查看', 'Miri')}</b></span></a>` : ''}
<main id="main">${body}</main>
<footer><div class="w ft"><div><img src="logo-white.svg?v=tps0ln" alt=""><p>${t('阿特利尔国家铁路公司', 'Fernikvera de Ataliar')}<br>${t('独立运营的铁路公司', 'Un merkorpa librik')}</p></div><ul>${nav().map(([, h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul><ul><li><a href="../transport/index.html">${t('联邦交通局', 'Travofra de Ataliar')}</a></li><li><a href="../weather/index.html">${t('国家气象厅', 'Meteorofra de Ataliar')}</a></li></ul><p class="fi">${t('阿特利尔与沃尔均为虚构，这里的车次和车票不能用于现实旅行。', 'Ataliar ko Vol esta un narva. Ta biletas ni esta verdik.')}</p></div></footer>`;
}
function clock() { const n = E.volNow(Date.now()); if (n.day !== now.day) { location.reload(); return; } now = n; const el = $('#clk'); if (el) el.textContent = t(`${n.m} 月 ${n.d} 日 ${hm(Math.floor(n.hour * 60) / 60)}`, `${n.d} de ${MON[n.m - 1]}, ${hm(Math.floor(n.hour * 60) / 60)}`); }
const sopt = (v, empty) => `${empty ? `<option value="">${empty}</option>` : ''}${[...N.S].sort((a, b) => ['叙拉古', '埃尔登', '温尔斯特', '米斯特', '米尔凯恩斯'].includes(b) - ['叙拉古', '埃尔登', '温尔斯特', '米斯特', '米尔凯恩斯'].includes(a) || city(a)[1].localeCompare(city(b)[1])).map((s) => `<option value="${city(s)[1]}"${s === v ? ' selected' : ''}>${sn(s)}</option>`).join('')}`;
const byAt = (x) => N.S.find((s) => city(s)[1] === x), from0 = byAt(Q.get('from') || store.get('anr-f') || '') || '叙拉古', to0 = byAt(Q.get('to') || store.get('anr-t') || '') || '埃尔登';
const dopt = (v) => Array.from({ length: 12 }, (_, d) => `<option value="${d}"${d === v ? ' selected' : ''}>${dn(d)}${hol(d) ? t('（停运）', ' (merka)') : ''}</option>`).join('');
const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v15M3.500 15.500 7 19l3.500-3.500M17 20V5M13.500 8.500 17 5l3.500 3.500" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'.replaceAll('500', '5');
const form = (f, o, d, h) => `<form class="pf" action="plan.html"><div class="od"><label>${t('从', 'De')}<select name="from">${sopt(f)}</select></label><button type="button" class="sw" data-a="swap" aria-label="${t('对调', 'Kamba')}">${SWAP}</button><label>${t('到', 'Vi')}<select name="to">${sopt(o)}</select></label></div><div class="od2"><label>${t('日期', 'Kana')}<select name="d">${dopt(d)}</select></label><label>${t('出发不早于', 'Kaora')}<select name="h">${Array.from({ length: 28 }, (_, i) => `<option value="${i}"${i === h ? ' selected' : ''}>${pad(i)}:00</option>`).join('')}</select></label></div><button class="go">${t('查车次和票价', 'Viski')}</button></form>`;

/* ---------- 首页 ---------- */
function scene() { // 天色随沃尔时间变化
  const h = now.hour, k = h < 7 || h > 22 ? 0 : h < 9.5 || h > 19 ? 1 : 2, C = [['#010F33', '#0B3D7A', '#16325F', '#0C2148', '#071634'], ['#34508F', '#F2A878', '#5B6C9E', '#35497C', '#1C2B57'], ['#5CC0F2', '#D8F1FD', '#8FB6D6', '#4F86B0', '#2C5F86']][k], win = k < 2 ? '#FFD98A' : '#D8F1FD', r = E.rng(5);
  let pier = ''; for (let x = -20; x < 1640; x += 110) pier += `<path d="M${x} 420V520M${x + 4} 412Q${x + 55} 470 ${x + 106} 412" stroke="${C[4]}" stroke-width="9" fill="none"/>`;
  const car = (x, n) => `<g transform="translate(${x} 356)"><path d="M0 0H170V46H0Z" fill="#fff"/><path d="M0 34H170V46H0Z" fill="#00A8F3"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${12 + i * 31}" y="10" width="21" height="15" rx="3" fill="${k < 2 ? win : '#012269'}"/>`).join('')}<path d="M171 4V44" stroke="#012269" stroke-width="3"/></g>`;
  return `<svg class="sc" viewBox="0 0 1600 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="sk" x2="0" y2="1"><stop stop-color="${C[0]}"/><stop offset="1" stop-color="${C[1]}"/></linearGradient></defs><path d="M0 0H1600V560H0Z" fill="url(#sk)"/>${k === 0 ? Array.from({ length: 70 }, () => `<circle cx="${(r() * 1600).toFixed()}" cy="${(r() * 260).toFixed()}" r="${(.6 + r()).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(1)}"/>`).join('') : ''}<path d="M0 330 150 210 240 270 420 110 520 200 590 150 760 320 900 220 1010 290 1180 130 1290 240 1380 180 1600 330V560H0Z" fill="${C[2]}"/><path d="M420 110 372 153 408 168 432 150 462 178 480 164ZM1180 130 1140 168 1172 178 1196 160 1226 182 1234 184Z" fill="#fff" opacity="${k ? .95 : .7}"/><path d="M0 400 220 300 420 380 700 290 960 390 1240 300 1600 400V560H0Z" fill="${C[3]}"/>${pier}<path d="M0 402H1600V420H0Z" fill="${C[4]}"/><path d="M0 500Q400 470 800 505T1600 490V560H0Z" fill="${C[4]}"/>${hol(0) ? '' : `<g class="tr">${[0, 1, 2, 3].map((i) => car(i * 172)).join('')}<g transform="translate(688 356)"><path d="M0 0H70Q150 8 178 40Q180 46 170 46H0Z" fill="#fff"/><path d="M0 34H172Q182 44 170 46H0Z" fill="#00A8F3"/><path d="M84 8Q120 12 140 24H96Z" fill="#012269"/><rect x="14" y="10" width="21" height="15" rx="3" fill="${k < 2 ? win : '#012269'}"/><rect x="45" y="10" width="21" height="15" rx="3" fill="${k < 2 ? win : '#012269'}"/></g></g>`}</svg>`;
}
function home() {
  const a = E.dayToDate(now.day), left = a.m === 12 && a.d < 18 ? 18 - a.d : -1;
  const cards = [left > 0 ? ['tickets.html', t('圣安卡洛斯日', 'Ankaloskana'), t(`还有 ${left} 天。12 月 18 日没有火车，节前几趟最挤，现在订还能坐在一起。`, `Ankaloskana kiru venra posta ${left} kanas. En 18 de Dedovkama, ni un fernikvera trava. Al fernikveras ante al festa esta al supra pleniv; si ena pre-prena al biletas en ta kara, ena povu kon-sida.`)] : ['plan.html?from=Syrakuse&to=Mist', t('横穿一整片大陆', 'Trava tra al soma tara'), t('从叙拉古的海边到米斯特，19 个小时，18 站。', 'De al maro de Syrakuse vi Mist: 19 kaoras, 18 stasras.')], ['tickets.html#delay', t('晚点就退钱', 'Tardal'), t('到站晚了半小时，退票价的四分之一。您不用申请，钱会自己回来。', 'Si al fernikvera venra en al stasra 30 kaminras posta al kara, vira dovo vi vena un de kes partas de al pagal de bileta. Vena ni devu prevalo; al pagal kiru retrava vi vena.')], ['on-board.html#animals', t('带上它一起走', 'Trava ko tev melavivanta'), t('随行动物票一张 12 镑。再大的狼也可以，请系好牵引绳。', 'Un bileta por un melavivanta esta £12. Anke un ulvanta forte gorkik povu trava; prena al kordal, doru.')]];
  return shell(`<section class="hero">${scene()}<div class="w"><div class="pc"><h1>${t('去哪里？', 'Kvepa ena trava?')}</h1>${form(from0, to0, hol(0) ? 1 : 0, hol(0) ? 5 : Math.floor(now.hour))}</div></div></section>
<section class="w sx two"><div><h2>${t('实时到发', 'Takara')}</h2><form class="df" action="departures.html"><label>${t('车站', 'Stasra')}<select name="s">${sopt(byAt(store.get('anr-s') || '') || '叙拉古')}</select></label><div class="rd"><label><input type="radio" name="k" value="d" checked>${t('出发', 'Trava')}</label><label><input type="radio" name="k" value="a">${t('到达', 'Venra')}</label></div><button class="go">${t('看车站大屏', 'Miri')}</button></form></div><div><h2>${t('运行情况', 'Al trelvas')}</h2>${stlist(0)}</div></section>
<section class="sf"><div class="w sx"><div class="cds">${cards.map(([h, n, x]) => `<a href="${h}"><h3>${n}</h3><p>${x}</p></a>`).join('')}</div></div></section>`);
}
const SW = () => [[t('正常', 'Klara'), 'ok'], [t('可能晚点', 'Tardal'), 'y'], [t('减速', 'Lev'), 'o'], [t('部分取消', 'Merka'), 'r']];
const srow = (d) => (l) => { const s = lineSt(l, d); return `<li><i style="background:${l.c}"></i><div><b>${t(...l.n)}</b>${s.l ? `<small>${s.t}</small>` : ''}</div><span class="tg ${SW()[s.l][1]}">${hol(d) ? t('停运', 'Merka') : SW()[s.l][0]}</span></li>`; };
// 干线逐条列出；区域线只给一行总数，受影响的收在下面
const stlist = (d) => { const bad = REGIONAL.filter((l) => lineSt(l, d).l), w = hol(d) ? 3 : Math.max(0, ...bad.map((l) => lineSt(l, d).l));
  return `<ul class="sl">${TRUNK.map(srow(d)).join('')}<li><i class="rg"></i><div><b>${t(`区域线 ${REGIONAL.length} 条`, `${REGIONAL.length} fernikveras R`)}</b><small>${hol(d) ? t('圣安卡洛斯日，没有火车', 'Al kana Ankalos. Ni un fernikvera.') : bad.length ? t(`${bad.length} 条受天气影响`, `${bad.length}: seiral`) : t('R 字头列车，停靠沿线每一座城镇', 'Al fernikveras R merka en al soma stasras.')}</small></div><span class="tg ${SW()[w][1]}">${hol(d) ? t('停运', 'Merka') : SW()[w][0]}</span></li></ul>${!hol(d) && bad.length ? `<details class="rgd"><summary>${t('受影响的区域线', 'Al fernikveras R kve avra seiral')}</summary><ul class="sl">${bad.map(srow(d)).join('')}</ul></details>` : ''}`; };

/* ---------- 行程 ---------- */
let pick = -1, cls = 0, who = store.get('anr-n') || '';
const CLS = () => [[t('普通席', 'Generik'), 1], [t('一等席', 'Primik'), 1.6], [t('特等席', 'Supra'), 2.6]];
let RS = null;
function plan() {
  const d = Math.min(11, Math.max(0, +Q.get('d') || 0)), h = Q.has('h') ? +Q.get('h') || 0 : Math.floor(now.hour), same = from0 === to0;
  store.set('anr-f', city(from0)[1]); store.set('anr-t', city(to0)[1]);
  RS ||= same ? [] : search(from0, to0, Math.max(d * 28 + h, now.hour));
  const row = (L, k) => { const a = L[0], z = L[L.length - 1], dd = Math.floor(z.ar / 28) - Math.floor(a.de / 28), m0 = late(a.r, a.d, a.i), m1 = late(z.r, z.d, z.j), chg = L.length - 1, on = pick === k; return `<li class="jn ${on ? 'on' : ''}"><button data-a="pick" data-v="${k}" aria-expanded="${on}"><span class="tm"><b>${hm(a.de)}</b>${m0 ? `<em>${hm(a.de + m0 / 60)}</em>` : ''}</span><span class="ln"><small>${dur(z.ar - a.de)}</small><i></i><small>${chg ? t(`换乘 ${chg} 次`, `${chg} kamba`) : t('直达', 'Sina kamba')}</small></span><span class="tm"><b>${hm(z.ar)}</b>${dd ? `<sup>+${dd}</sup>` : ''}${m1 ? `<em>${hm(z.ar + m1 / 60)}</em>` : ''}</span><span class="pr"><small>${Math.floor(a.de / 28) !== d ? dn(Math.floor(a.de / 28)) : t('起', 'de')}</small><b>${money(price(L))}</b></span></button>${on ? detail(L) : ''}</li>`; };
  return shell(`<section class="w sx pg"><div class="sd">${form(from0, to0, d, h)}</div><div><h1>${sn(from0)} ${t('到', '–')} ${sn(to0)}</h1><p class="mu">${dn(d)}${d < 2 ? `，${dt(d)}` : ''}。${t('全线使用叙拉古时间，一天 28 小时。', 'Al kara de Syrakuse.')}</p>${hol(d) ? `<p class="nb">${t('12 月 18 日是圣安卡洛斯日，没有火车。下面是之后的车次。', 'Al kana Ankalos: ni un fernikvera. Miri al fernikveras posta.')}</p>` : ''}${RS.length ? `<ul class="js">${RS.map(row).join('')}</ul>` : `<p class="nb">${same ? t('请选两个不同的车站。', 'Prena dov stasras ke ni esta egal, doru.') : t('这段时间没有车次。', 'En ta kara, ni un fernikvera trava.')}</p>`}</div></section>`);
}
function detail(L) {
  const p = price(L), v = Math.round(p * CLS()[cls][1] * 2) / 2;
  return `<div class="dt">${L.map((g, k) => { const lv = live(g.r, g.d), w = k ? g.de - L[k - 1].ar : 0; return `${k ? `<p class="cg">${t(`在${sn(g.a)}换乘，等 ${dur(w)}`, `Kamba en ${sn(g.a)}, ${dur(w)}`)}</p>` : ''}<div class="lg1" style="--c:${g.r.l.c}"><div><b>${hm(g.de)}</b> ${sn(g.a)}<small>${t(`${N.plat(g.r, g.a)} 站台`, `Planka ${N.plat(g.r, g.a)}`)}</small></div><p><a href="train.html?r=${g.r.id}&d=${g.d}">${g.r.no}</a> ${t(`开往${sn(g.r.st.at(-1).s)}`, `vi ${sn(g.r.st.at(-1).s)}`)}${lv.m ? `<br><span class="lt">${t(`晚点约 ${lv.m} 分，${lv.why}`, `Tardal ${lv.m} m, ${lv.why}`)}</span>` : ''}</p><div><b>${hm(g.ar)}</b> ${sn(g.b)}</div></div>`; }).join('')}
<div class="by"><div class="cl" role="group" aria-label="${t('席别', 'Sidal')}">${CLS().map(([n, f], i) => `<button data-a="cls" data-v="${i}" aria-pressed="${i === cls}">${n}<b>${money(Math.round(p * f * 2) / 2)}</b></button>`).join('')}</div><label>${t('旅客姓名', 'Namra')}<input id="who" maxlength="16" value="${esc(who)}" autocomplete="off"></label><button class="go" data-a="issue">${t('出票', 'Bileta')} ${money(v)}</button></div><div id="tk"></div></div>`;
}
function ticket(L) {
  const a = L[0], z = L.at(-1), x = E.dayToDate(now.day + Math.floor(a.de / 28)), g = E.rng(N.seed(a.r.id + who + cls) + now.day), no = `A${pad(x.y % 1000)} ${pad(x.m)}${pad(x.d)} ${String(Math.floor(g() * 10000)).padStart(4, '0')}`, f = (n, v) => `<div><small>${n}</small><b>${v}</b></div>`;
  let bar = '', q = 0; while (q < 150) { const w = 1 + Math.floor(g() * 4); bar += `<rect x="${q}" width="${w}" height="40"/>`; q += w + 1 + Math.floor(g() * 3); }
  return `<div class="tk"><div class="tt"><img src="logo.svg?v=tps0ln" alt=""><b>${t('阿特利尔国家铁路', 'Fernikvera de Ataliar')}</b><span>${t('单程', 'Un travla')}</span></div><div class="tc"><div class="ts"><span>${no}</span><span>${CLS()[cls][0]}</span></div><div class="to"><div><b>${sn(a.a)}</b>${at ? '' : `<small>${city(a.a)[1]}</small>`}</div><div class="ta"><small>${L.map((s) => s.r.no).join(' · ')}</small><i></i></div><div><b>${sn(z.b)}</b>${at ? '' : `<small>${city(z.b)[1]}</small>`}</div></div><div class="tf">${f(t('日期', 'KANA'), `${x.y}.${pad(x.m)}.${pad(x.d)}`)}${f(t('开车', 'KAORA'), hm(a.de))}${f(t('车厢', 'VAGRA'), pad(1 + Math.floor(g() * 12)))}${f(t('座位', 'SIDAL'), 1 + Math.floor(g() * 18) + 'ABCD'[Math.floor(g() * 4)])}${f(t('票价', 'PAGAL'), money(Math.round(price(L) * CLS()[cls][1] * 2) / 2))}</div><div class="tb1"><div><b>${esc(who || t('旅客', 'Travlor'))}</b><small>${t('愿安卡洛斯神祝福你的行程', 'Fara Ankalos dovo ena vorisa')}</small></div><svg viewBox="0 0 150 40" aria-hidden="true">${bar}</svg></div></div></div>`;
}

/* ---------- 实时到发 ---------- */
const ST = byAt(Q.get('s') || store.get('anr-s') || '') || '叙拉古', KIND = Q.get('k') === 'a' ? 'a' : 'd'; let CALL = byAt(Q.get('c') || '');
function board(s, kind, call, n) {
  const o = [], h = now.hour;
  for (let d = -1; d <= 1; d++) for (const r of N.T) { const i = r.st.findIndex((x) => x.s === s); if (i < 0 || (kind === 'd' ? i === r.st.length - 1 : i === 0)) continue; if (call && !(kind === 'd' ? r.st.slice(i + 1) : r.st.slice(0, i)).some((x) => x.s === call)) continue; const tm = d * 28 + (kind === 'd' ? r.st[i].de : r.st[i].ar), m = late(r, d, i), v = live(r, d); if (tm + m / 60 < h - .02 || (v.x && tm < h)) continue; o.push({ r, d, i, tm, m, v }); }
  return o.sort((a, b) => a.tm - b.tm).slice(0, n);
}
function dep() {
  store.set('anr-s', city(ST)[1]); const L = board(ST, KIND, CALL, 14), d = KIND === 'd';
  return shell(`<section class="w sx"><form class="df wide"><label>${t('车站', 'Stasra')}<select name="s">${sopt(ST)}</select></label><label>${d ? t('经停', 'Merka en') : t('来自', 'De')}<select name="c">${sopt(CALL, t('不限', 'Al soma'))}</select></label><div class="rd"><label><input type="radio" name="k" value="d"${d ? ' checked' : ''}>${t('出发', 'Trava')}</label><label><input type="radio" name="k" value="a"${d ? '' : ' checked'}>${t('到达', 'Venra')}</label></div></form>
<div class="bd"><div class="bh"><h1>${sn(ST)}</h1><span>${d ? t('出发', 'Trava') : t('到达', 'Venra')}</span><time id="bc">${hm(Math.floor(now.hour * 60) / 60)}</time></div>${L.length ? `<table><thead><tr><th>${t('时间', 'Kaora')}</th><th>${d ? t('开往', 'Vi') : t('来自', 'De')}</th><th>${t('站台', 'Planka')}</th><th>${t('状态', 'Kve')}</th></tr></thead><tbody>${L.map((x) => { const o = d ? x.r.st.at(-1).s : x.r.st[0].s, nx = d ? x.r.st.slice(x.i + 1, -1).map((q) => sn(q.s)) : []; return `<tr><td>${hm(x.tm)}</td><td><a href="train.html?r=${x.r.id}&d=${x.d}">${sn(o)}</a><small>${x.r.no}${Math.floor(x.tm / 28) > 0 ? ` · ${t('明天', 'Postkana')}` : ''}${nx.length ? ` · ${t('经停', 'merka en')} ${nx.slice(0, 5).join(t('、', ', '))}${nx.length > 5 ? t(` 等 ${nx.length} 站`, `, +${nx.length - 5}`) : ''}` : ''}</small>${x.v.x ? `<small class="x">${x.v.why}</small>` : x.m ? `<small class="l">${x.v.why}</small>` : ''}</td><td>${x.v.x ? '–' : N.plat(x.r, ST)}</td><td class="${x.v.x ? 'x' : x.m ? 'l' : ''}">${x.v.x ? t('取消', 'Merka') : x.m ? t(`预计 ${hm(x.tm + x.m / 60)}`, hm(x.tm + x.m / 60)) : t('正点', 'Klara')}</td></tr>`; }).join('')}</tbody></table>` : `<p class="bn">${hol(0) ? t('圣安卡洛斯日，没有火车。', 'Al kana Ankalos. Ni un fernikvera.') : t('接下来没有列车。', 'Posta ta, ni un fernikvera kiru venra.')}</p>`}<div class="bt">${t('如果您发现有什么不对的，请告诉工作人员或联邦交通警察，我们会处理。', 'Si ena miri un kve nordens, parlo al kordors. Vira kiru fara.')}</div></div></section>`);
}

/* ---------- 一趟列车 ---------- */
function train() {
  const r = find(Q.get('r')) || N.T[0], d = Math.max(-1, Math.min(12, +Q.get('d') || 0)), v = live(r, d), T = now.hour, z = r.st.at(-1), tm = (i, k) => d * 28 + r.st[i][k] + late(r, d, i) / 60;
  const past = r.st.filter((_, i) => tm(i, 'de') <= T && i < r.st.length - 1).length, done = tm(r.st.length - 1, 'ar') <= T, ni = done ? -1 : r.st.findIndex((_, i) => tm(i, 'ar') > T), atS = r.st.findIndex((_, i) => i && i < r.st.length - 1 && tm(i, 'ar') <= T && tm(i, 'de') > T);
  const say = v.x ? t(`取消，${v.why}`, `Merka, ${v.why}`) : done ? t('已到终点', 'Kasova venra') : atS > 0 ? t(`停在${sn(r.st[atS].s)}`, `En ${sn(r.st[atS].s)}`) : past ? t(`正开往${sn(r.st[ni].s)}，还有 ${dur(Math.max(1 / 60, tm(ni, 'ar') - T))}`, `Vi ${sn(r.st[ni].s)}, ${dur(Math.max(1 / 60, tm(ni, 'ar') - T))}`) : t('尚未发车', 'Ni kavo trava');
  return shell(`<section class="w sx tn"><div><p class="mu">${t(...r.l.n)}，${dn(d < 0 ? 0 : d)}</p><h1>${r.no} ${t(`开往${sn(z.s)}`, `vi ${sn(z.s)}`)}</h1><p class="sy ${v.x ? 'x' : v.m ? 'l' : ''}">${say}${!v.x && v.m && !done ? `<small>${t(`晚点约 ${v.m} 分，${v.why}`, `Tardal ${v.m} m, ${v.why}`)}</small>` : ''}</p><ol class="cp" style="--c:${r.l.c}">${r.st.map((s, i) => { const L = late(r, d, i), k = i ? 'ar' : 'de', gone = !v.x && tm(i, 'de') <= T; return `<li class="${gone ? 'gn' : ''} ${i === atS ? 'nw' : ''}"><b>${hm(s[k])}</b><a href="departures.html?s=${city(s.s)[1]}">${sn(s.s)}</a><span class="${v.x ? 'x' : L ? 'l' : ''}">${v.x ? t('取消', 'Merka') : L ? hm(s[k] + L / 60) : t('正点', 'Klara')}</span><small>${t(`${N.plat(r, s.s)} 站台`, `Planka ${N.plat(r, s.s)}`)}</small>${!v.x && i + 1 === ni && atS < 0 && past && i === past - 1 ? `<i style="top:${(50 + 100 * Math.min(1, Math.max(0, (T - tm(i, 'de')) / (tm(ni, 'ar') - tm(i, 'de'))))).toFixed()}%"></i>` : ''}</li>`; }).join('')}</ol></div>
<aside><h2>${t('车上的声音', 'Al parlal')}</h2><p>${t('发车前，车长会说明自己的姓名、车次、经停站和注意事项。每次播报前都有两声钟响，是从钟塔传下来的。', 'Ante al trava, al kapiton parlo sev namra ko al stasras. Ante un parlal, al turma klamo dov kara.')}</p><label>${t('到站', 'Stasra')}<select id="an">${r.st.slice(1).map((s) => `<option${s.s === (r.st[Math.max(1, ni)] || z).s ? ' selected' : ''} value="${s.s}">${sn(s.s)}</option>`).join('')}</select></label><button class="go b2" data-a="say">${t('听报站', 'Audi')}</button><p class="qt" id="qt"></p></aside></section>`);
}
let AC = null;
const chime = () => { AC ||= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); [[659.26, 0], [523.25, .62]].forEach(([f, w]) => [[1, .32], [2.01, .1], [2.99, .05], [4.2, .025]].forEach(([k, g]) => { const o = AC.createOscillator(), a = AC.createGain(), x = AC.currentTime + w; o.frequency.value = f * k; a.gain.setValueAtTime(0, x); a.gain.linearRampToValueAtTime(g, x + .012); a.gain.exponentialRampToValueAtTime(.0001, x + 2.2 / k ** .5); o.connect(a).connect(AC.destination); o.start(x); o.stop(x + 2.4); })); };
function announce(s) {
  const zh = `本次列车即将到达${s}${s === '叙拉古' || s === '米斯特' ? '中央' : ''}站，请需要下车的旅客做好准备，请检查好您所有的行李，请小心列车与站台之间的空隙。如果您在列车上发现有什么不对的，请告诉列车工作人员或者通知阿特利尔联邦交通警察，我们会处理。`, a = `Ta fernikvera kiru venra vi ${s === '叙拉古' || s === '米斯特' ? `Stasra Primik de ${city(s)[1]}` : city(s)[1]}. Al travlors ke kiru deskra, prepara ena, doru. Miri al soma kargras de travla, doru. Korda ena de al fendala intra al fernikvera ko al stasraplanka, doru. Si vena viski en al fernikvera kve ni esta komo olu sevu esta, parlo vi al servons de al fernikvera, o klamo al Kordors Federik de Transra de Ataliar. Vira kiru korda olu.`;
  $('#qt').innerHTML = at ? a : `${zh}<br><i>${a}</i>`;
  try { chime(); } catch { /* 没有声音 */ }
  if (!window.speechSynthesis) return; speechSynthesis.cancel();
  setTimeout(() => { for (const [x, l] of at ? [[a, 'it-IT']] : [[a, 'it-IT'], [zh, 'zh-CN']]) { const u = new SpeechSynthesisUtterance(x); u.lang = l; u.rate = .9; speechSynthesis.speak(u); } }, 2100);
}

/* ---------- 运行情况 ---------- */
let sd = 0;
const TS = new Set(TRUNK.flatMap((l) => l.st));
const X = (x) => ((x - 150) / 23.6).toFixed(2) + '%', Y = (y) => ((y + 50) / 13.72).toFixed(2) + '%', lw = (v) => `stroke-width:calc(${v}px / var(--z, 1))`;
function trains() {
  const o = [], T = now.hour;
  for (let d = -1; d <= 0; d++) for (const r of N.T) { const v = live(r, d); if (v.x) continue; for (let i = 0; i + 1 < r.st.length; i++) { const a = d * 28 + r.st[i].de + late(r, d, i) / 60, b = d * 28 + r.st[i + 1].ar + late(r, d, i + 1) / 60; if (T >= a && T < b) { const u = (T - a) / (b - a), p = city(r.st[i].s), q = city(r.st[i + 1].s); o.push({ r, d, x: p[4] + (q[4] - p[4]) * u, y: p[5] + (q[5] - p[5]) * u, m: late(r, d, i + 1) }); break; } } }
  return o;
}
function status() {
  const key = ['叙拉古', '埃尔登', '温尔斯特', '米斯特', '米尔凯恩斯', '图尔梅克', '伊斯克莫', '维尔米斯', '布伦霍尔特', '切尔'], tr = sd ? [] : trains();
  const svg = `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${t('铁路地图', 'Karta')}"><path d="${MP.nb}" fill="#DCE3EC"/><path d="${MP.land}" fill="#F6F8FB"/><path d="${MP.land}" fill="none" stroke="#B4C2D6" style="${lw(1)}" vector-effect="non-scaling-stroke"/>${[...REGIONAL, ...TRUNK].map((l) => { const p = l.st.map((s) => city(s)), off = lineSt(l, sd).l === 3; return `<path d="M${p.map((c) => c[4] + ' ' + c[5]).join('L')}" fill="none" stroke="${l.c}" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:${l.r ? 2.2 : l.commuter ? 3 : 5}px${l.r ? ';opacity:.8' : ''}${off ? ';stroke-dasharray:9 7;opacity:.6' : ''}"/>`; }).join('')}</svg>${N.S.map((s) => { const tk = TS.has(s); return `<div class="dot${tk ? '' : ' sm'}" style="left:${X(city(s)[4])};top:${Y(city(s)[5])}"></div><div class="cy ${key.includes(s) ? '' : tk ? 'l2' : 'l3'}" style="left:${X(city(s)[4])};top:${Y(city(s)[5])}">${sn(s)}</div>`; }).join('')}${tr.map((x) => `<a class="tp ${x.m ? 'l' : ''}${x.r.l.r ? ' rt' : ''}" href="train.html?r=${x.r.id}&d=${x.d}" title="${x.r.no}" aria-label="${x.r.no}" style="left:${X(x.x)};top:${Y(x.y)};background:${x.r.l.c}"></a>`).join('')}`;
  return shell(`<section class="w sx"><div class="rw"><h1>${t('运行情况', 'Al trelvas')}</h1><div class="tabs">${[0, 1, 2, 3].map((d) => `<button data-a="sd" data-v="${d}" aria-pressed="${sd === d}">${dn(d)}</button>`).join('')}</div></div><p class="mu">${sd ? t('根据天气预报估计，以当天公告为准。', 'Premiral de seiral.') : t(`现在有 ${tr.length} 趟列车在路上，${tr.filter((x) => x.m).length} 趟晚点。点一下圆点，看它开到哪里了。放大地图可以看到区域线的列车。`, `Takara ${tr.length} fernikveras kasta trava, ${tr.filter((x) => x.m).length} avra tardal.`)}</p>${mapbox('mz', svg)}${stlist(sd)}${!sd && red ? `<p class="nb">${fm ? `${t(`联邦主席已发布天灾令（联邦公报 ${fm.y} 年第 ${fm.no} 号）。因此停运的列车全额退款。`, `Al Presidon kavo dekra un torva grava (Folia Leksik ${fm.no}, ${fm.y}). Vira dovo al soma.`)} <a href="../gazette.html?n=${fm.y}-${fm.no}">${t('看公报', 'Lerda')}</a>` : t('气象厅已发红色预警，天灾令尚未发布。', 'Al Meteorofra kavo dovo preklamal ruda. Al Presidon ni kasova dekra.')}</p>` : ''}<p class="mu">${t('因天气停运，由国家气象厅和政府公告认定，列车怎样开以本公司公告为准。', 'Al Meteorofra parlo al seiral, vira parlo al fernikveras.')} <a href="tickets.html#delay">${t('停运了怎么办', 'Kve ena povu fara')}</a></p></section>`);
}

/* ---------- 车票与退款、乘车指南 ---------- */
const sec = (id, n, x) => `<section id="${id}"><h2>${n}</h2>${x}</section>`, li = (a) => `<ul class="bl">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
function tickets() {
  const ex = [['叙拉古', '特米尔'], ['叙拉古', '埃尔登'], ['叙拉古', '温尔斯特'], ['叙拉古', '米斯特']].map(([a, b]) => { const s = LINES[0].st; return [a, b, fare(N.kms(s.slice(s.indexOf(a), s.indexOf(b) + 1)))]; });
  return shell(`<div class="w sx tx"><h1>${t('车票与退款', 'Biletas')}</h1>${sec('fare', t('票价', 'Pagal'), `<p>${t('路程越长，每公里越便宜。什么时候买都是同一个价，节日也不涨。', 'Mora km ena trava, meno esta al pagal de un km. Al pagal esta egal kveka ena prena al bileta, ko ni monta en festa.')}</p><div class="sv"><table><thead><tr><th></th>${CLS().map((c) => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${ex.map(([a, b, p]) => `<tr><th>${sn(a)} – ${sn(b)}</th>${CLS().map((c) => `<td>${money(Math.round(p * c[1] * 2) / 2)}</td>`).join('')}</tr>`).join('')}<tr><th>${t('随行动物', 'Tev komra')}</th><td colspan="3">${money(12)}</td></tr></tbody></table></div>`)}
${sec('delay', t('晚点了', 'Tardal'), `<p>${t('按您到站的时间算，钱自动退回，不用申请。', 'Al pagal ke retrava ver dekra de al kara ke vena venra en al stasra. Olu retrava vi vena, ko vena ni devu prevalo.')}</p><div class="sv"><table><tbody>${[[t('晚 30 分钟', '30 m'), '25%'], [t('晚 1 小时', '1 kaora'), '50%'], [t('晚 1 个半小时', '1 kaora 30 m'), t('全额，照样送您到站', '100%')]].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>`)}
${sec('cancel', t('停运了', 'Merka'), `<div class="two"><div class="bx"><h3>${t('不走了', 'Ni trava')}</h3><p>${t('全额退现金。', 'Vira dovo al soma.')}</p></div><div class="bx"><h3>${t('还是要走', 'Trava anke')}</h3><p>${t('任何一条合理的路线都可以坐，不用补票，席别可以高一级。路上多花的时间照样算晚点。路线合不合理，我们事后再看。', 'Ena povu trava tra kve un vera rezik, sina pagal mora, ko en un sidal de un konte mora gorkik. Al kara mora ke ena pasa su al vera esta tardal anke. Si al vera esta rezik o ni, vira kiru miri posta.')}</p></div></div>`)}
${sec('hol', t('圣安卡洛斯日', 'Ankaloskana'), `<p>${t('12 月 18 日没有火车。司机、车长和乘务员也要回家点灯。', 'En 18 de Dedovkama ni un fernikvera trava. Al kapitons anke trava vi mela.')}</p>`)}
${sec('sy', t('叙拉古都会区', 'Ronda Syrakuse'), `<p>${t('叙拉古的交通卡可以坐都会区收费区以内的 C 字头列车，不能坐 M 字头的干线列车。出了收费区，请另外买票。其他城市的交通卡不通用。', 'Al torma de transra de Syrakuse servo en al fernikveras C en al kantra de pagal de al urba gorkik, mi ni en al fernikveras primik M. Si ena sorta de al kantra de pagal, prena un bileta altrik, doru. Al tormas de transra de altrik urbas ni servo.')}</p>`)}</div>`);
}
function guide() {
  return shell(`<div class="w sx tx"><h1>${t('乘车指南', 'En fernikvera')}</h1>
${sec('before', t('发车以前', 'Ante al trava'), li([t('凭车票和本人身份证件上车，车票只限票面的日期和车次。', 'Prena tev bileta ko tev namra.'), t('全线使用叙拉古时间，一天 28 小时。全国有五个时区，下车后请对表。', 'Al fernikvera avra al kara de Syrakuse.'), t('发车前，车长会报上自己的名字。有事可以直接找他。', 'Al kapiton parlo sev namra.')]))}
${sec('night', t('过夜的车', 'En nokra'), li([t('车厢灯 24 时调暗，黎明前一小时慢慢亮起。', 'Al lumvas esta lev en nokra.'), t('过温尔斯特以后海拔升高，耳朵发胀可以打哈欠、喝水。', 'Posta Wennerster, sova akva por tev audena.'), t('高原段夜里能看见极光和星河，靠北的窗更好。看到别人在睡，请不要叫。', 'En altara, miri al lumva de norka. Nova ulva.')]))}
${sec('animals', t('带动物', 'Tev komra'), li([t('随行动物票随主人的车票一起用，不单独卖。', 'Al bileta de tev komra trava ko tev bileta.'), t('系好牵引绳，不占座位，不让它独自进司机室。', 'Un kordal, ni un sidal, ko ni al kamra de kapiton.')]))}
${sec('assist', t('需要帮助', 'Korda'), li([t('行动不便、看不见或闻不到的旅客，告诉任何一位乘务员，从进站到下车都有人陪。', 'Parlo un servon. Olu kiru trava ko ena.'), t('带幼崽的家庭可以先上车。', 'Al nolkas trava primik.'), t('到了终点站，司机会下车目送大家离开。落了东西，可以直接跟他说。', 'En al fina, al kapiton kiru miri ena trava.')]))}
${sec('road', t('不通火车的城镇', 'Sina fernikvera'), `<p>${t(`铁路通到全国 ${N.S.length} 座城镇。干线之外，R 字头的区域列车停靠沿线每一座城镇。下面几处在路的尽头或海岛上，请换乘公路客车或渡轮：`, `Al fernikvera trava vi ${N.S.length} urbas ko vilkas en al soma de Ataliar. Posta al fernikveras primik, al fernikveras R de kantra merka en al soma urba su sev vera. Tas urbas esta en al fina de al vera o su taras en maro; kamba vi un motral de transra o un nava, doru:`)}</p>${li(ROAD_ONLY.map((x) => t(x, B.c[B.c.findIndex((c) => c[0] === x)][1])))}`)}
${sec('wrong', t('发现不对', 'Teme'), li([t('告诉列车工作人员，或者通知联邦交通警察，我们会处理。', 'Parlo al servons o al kordors. Vira kiru fara.'), t('见到鬼，也请通知乘务员。他们没有买票。', 'Si ena miri un sulma, parlo al servons. Olu ni avra bileta.')]))}</div>`);
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; document.body.classList.toggle('only-at', at); app.innerHTML = { home, plan, dep, train, status, tickets, board: guide }[page](); clock(); bindZoom(); scrollTo({ top: y, behavior: 'instant' }); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); run1.clear(); render(); }
  if (a === 'swap') { const f = b.closest('form'), x = f.from.value; f.from.value = f.to.value; f.to.value = x; }
  if (a === 'pick') { pick = pick === +v ? -1 : +v; render(); }
  if (a === 'cls') { cls = +v; render(); }
  if (a === 'sd') { sd = +v; render(); }
  if (a === 'say') announce($('#an').value);
  if (a === 'issue') { $('#tk').innerHTML = ticket(RS[pick]); $('#tk').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
});
app.addEventListener('input', (e) => { if (e.target.id === 'who') { who = e.target.value; store.set('anr-n', who); } });
app.addEventListener('change', (e) => { const f = e.target.closest('.df.wide'); if (f) f.submit(); });
render();
if (location.hash) $(location.hash)?.scrollIntoView();
setInterval(() => { clock(); const c = $('#bc'); if (c) c.textContent = hm(Math.floor(now.hour * 60) / 60); }, 5000);
setInterval(() => { if (['dep', 'status', 'train'].includes(page) && !document.hidden && !['SELECT', 'INPUT'].includes(document.activeElement?.tagName) && !window.speechSynthesis?.speaking) { const q = $('#qt')?.innerHTML, s = $('#an')?.value; render(); if (q && $('#qt')) { $('#qt').innerHTML = q; $('#an').value = s; } } }, 30000);
