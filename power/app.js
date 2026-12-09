// 阿特利尔国家电力公司：停电查询、停电与检修、用电服务。
// 电网沿铁路走廊铺设：干线走廊是超导骨干网，区域线走廊是区域高压网，只通公路的城镇由配电线接入。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { TRUNK, REGIONAL, ROAD_ONLY, wx } from '../rail/net.js?v=tps0ln';
import { build, parse, sample } from '../gov/postcode.js?v=tps0ln';
import { mapbox, bindZoom } from '../transport/zoom.js?v=tps0ln';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
const [FC, B, MP, RD, script, PX] = await Promise.all([J('../weather/data/forecast.json', {}), J('../weather/data/base.json?v=tps0ln'), J('../weather/data/map.json?v=tps0ln'), J('../weather/data/roads.json?v=tps0ln'), J('../weather/data/script.json', []), J('../gov/data/postcodes.json', {})]);
E.prepare(B);
const P = build(B, PX);
let now = E.volNow(Date.now());
const moms = new Map(), mom = (x) => { const k = x.toFixed(3); if (!moms.has(k)) moms.set(k, E.moment(B, x, { issue: now.day, script })); return moms.get(k); };
const O = { M: (d, h) => mom(d + h / 28) };
const pad = (n) => String(n).padStart(2, '0'), hm = (h) => { const x = Math.round((((h % 28) + 28) % 28) * 60) % 1680; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
const dt = (d) => { const a = E.dayToDate(now.day + d); return t(`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`); }, dn = (d) => d === 0 ? t('今天', 'Takana') : d === 1 ? t('明天', 'Postkana') : dt(d);
const ix = new Map(B.c.map((c, i) => [c[0], i])), cn = (i) => at ? B.c[i][1] : B.c[i][0], prov = (i) => B.c[i][2];
const seed = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };

/* ---------- 电网与电站 ---------- */
const cap = (i) => B.c[i][2] === B.c[i][0] + '省';
// 每个投递区大约多少户
const HH = (i) => B.c[i][0] === '叙拉古' ? 9000 : E.KEYC.includes(B.c[i][0]) ? 5000 : cap(i) || B.c[i][7] ? 3000 : 900;
// 聚变电站在主要城市；高原各省省会有地热电站
// 核电站是旧电站，仍在运行；聚变电站在主要城市；高原各省省会有地热电站
const ST = [...E.KEYC.map((s) => ix.get(s)).filter((i) => B.c[i][3] !== 1).map((i) => ({ i, k: 'f' })), ...['维尔米斯', '纳尔凯斯', '敦洛克'].map((s) => ({ i: ix.get(s), k: 'n' })), ...B.c.map((c, i) => i).filter((i) => B.c[i][3] === 1 && cap(i)).map((i) => ({ i, k: 'g' }))];
const SK = { f: ['聚变电站', 'Fusmela'], n: ['核电站', 'Nuklemela'], g: ['地热电站', 'Taratermela'] };
// 电站轮流停机检修：每月按日期定，核电站顺带换料
const down = (s, d) => { const a = E.dayToDate(now.day + d), g = E.rng(seed(B.c[s.i][0]) + a.y * 31 + a.m * 7)(); return g < (s.k === 'n' ? .3 : .12) && a.d >= 4 && a.d <= 15; };
const SI = new Set(ST.map((s) => s.i));
const dist = (a, b) => Math.hypot(B.c[a][4] - B.c[b][4], B.c[a][5] - B.c[b][5]) * 8.3;
const feed = (i) => ST.reduce((p, s) => dist(i, s.i) < dist(i, p.i) ? s : p);
const nb = B.c.map(() => []); RD.e.forEach((e) => { nb[e[0]].push(e[1]); nb[e[1]].push(e[0]); });
// 只通公路的城镇由配电线接入；海岛由海底电缆接到最近的城镇
const DIST = ROAD_ONLY.map((s) => { const i = ix.get(s); return nb[i].length ? [i, nb[i][0], 0] : [i, B.c.map((c, j) => j).filter((j) => j !== i && nb[j].length).reduce((p, j) => dist(i, j) < dist(i, p) ? j : p), 1]; });
const heat = (i) => SI.has(i) ? (B.c[i][3] === 1 ? ['地热，由市公用事业经城市热网供应', 'Al termoservo venra de al tara. Al konsil de urba dovo olu tra al termotral de urba.'] : ['电站余热，由市公用事业经城市热网供应', 'Al termoservo venra de al elektromela. Al konsil de urba dovo olu tra al termotral de urba.'])
  : B.c[i][3] === 1 ? ['社区共用地热井或热泵', 'Un brona de tara ke al ronda kon-avra, o un termomek.'] : cap(i) || B.c[i][7] ? ['市公用事业的电锅炉与热泵集中供热', 'Al konsil de urba dovo termoservo de elektro tra al termotral de urba.'] : ['各户电锅炉或热泵，单独计量', 'Al soma domra avra sev termomek ko sev antamek.'];

/* ---------- 停电与检修 ---------- */
// 由天气和日期推算，所有人看到同样的结果。k：f 故障，p 计划检修
const W = new Map();
const wxOf = (i, d) => { const k = i + '|' + d; if (!W.has(k)) { const c = B.c[i]; W.set(k, wx(E.daySummary(B, E.site(B, c[4], c[5], c[8], c[9]), now.day + d, O, 4))); } return W.get(k); };
const WHY = { snow: ['积雪覆冰，线路故障', 'Nevora ko grima kavo brisa al elektral'], wind: ['大风刮断线路', 'Verna grava kavo brisa al elektral'], cold: ['严寒，设备故障', 'Froma grava kavo fara un brisamo'], '': ['设备故障', 'Un brisamo en al elektral'] };
const holy = (d) => { const a = E.dayToDate(now.day + d); return a.m === 12 && a.d >= 18 && a.d <= 21; };
const EV = new Map();
function events(i, d) {
  const key = i + '|' + d; if (EV.has(key)) return EV.get(key);
  const g = E.rng((now.day + d) * 977 + seed(B.c[i][0])), x = g(), s = g(), u = g(), p = g(), [l, why] = wxOf(i, d), o = [];
  if (x < [.004, .01, .12, .55][l]) { const a = 2 + s * 22, b = a + (l === 3 ? 3 + u * 8 : l === 2 ? 2 + u * 4 : 1 + u * 2.5); o.push({ k: 'f', a, b, why: WHY[l >= 2 ? why : ''], n: Math.round((cap(i) ? 9000 : 900) * (.2 + u)) }); }
  if (!holy(d) && l < 2 && p < .02) { const a = p < .01 ? 9 : 14; o.push({ k: 'p', a, b: a + 4, why: ['计划检修', 'Mekkorda pre-arktit'], n: Math.round((cap(i) ? 2400 : 300) * (.3 + s)) }); }
  // 值班台写进全国事件表的大停电与局部停电
  const D0 = now.day + d, at = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
  for (const m of script) {
    if (m.kind !== 'blackout' && m.kind !== 'outage') continue;
    const s0 = at(m.from2), z0 = at(m.to2); if (z0 <= D0 || s0 >= D0 + 1) continue;
    const ds = m.kind === 'outage' ? m.out.filter((c) => P.D.get(c)?.town === i) : !m.cities || m.cities.includes(B.c[i][0]) ? [...(P.T.get(i) || [])] : [];
    if (!ds.length) continue;
    o.push({ k: 'f', man: 1, a: Math.max(0, (s0 - D0) * 28), b: Math.min(28, (z0 - D0) * 28), why: m.why?.[0] ? m.why : [m.name, m.name], n: HH(i) * ds.length, ds, sec: 0, rb: (z0 - D0) * 28 });
  }
  // 受影响的投递区：故障按天气大小，检修只停一个投递区里的一个扇区
  const ds = P.T.get(i) || [];
  for (const e of o.filter((x) => !x.man)) { const k = e.k === 'f' && l === 3 ? Math.ceil(ds.length / 2) : 1, st = Math.floor(g() * ds.length); e.ds = ds.length ? Array.from({ length: k }, (_, j) => ds[(st + j) % ds.length]) : []; e.sec = e.k === 'p' ? 1 + Math.floor(g() * (P.D.get(e.ds[0])?.sectors || 1)) : 0; e.n = Math.round(HH(i) * Math.max(1, e.ds.length) * (e.k === 'p' ? .12 : .35 + g() * .5)); }
  EV.set(key, o); return o;
}
const NH = () => now.hour;
const live = (e, d) => d === 0 && e.a <= NH() && NH() < e.b, done = (e, d) => d === 0 && NH() >= e.b;
const ALL = (d) => B.c.flatMap((c, i) => events(i, d).map((e) => ({ ...e, i })));
const red = FC.day === now.day && (FC.w || []).some((w) => w.d === 0 && w.l === 4);

/* ---------- 外壳 ---------- */
const nav = () => [['home', 'index.html', t('查询停电', 'Elektromerkal en al urba')], ['out', 'outages.html', t('停电与检修', 'Elektromerkal ko mekkorda')], ['help', 'help.html', t('用电服务', 'Servo de elektro')]];
function shell(body) {
  const off = ALL(0).filter((e) => e.k === 'f' && live(e, 0));
  document.title = `${{ home: '', out: t('停电与检修', 'Elektromerkal ko mekkorda') + ' - ', help: t('用电服务', 'Servo de elektro') + ' - ' }[page]}${t('阿特利尔国家电力公司', 'Elektral de Ataliar')}`; document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a><header><div class="w hd"><a class="br" href="index.html"><img src="logo.svg?v=tps0ln" alt=""><span><b>${t('阿特利尔国家电力公司', 'Elektral de Ataliar')}</b>${at ? '' : '<i>Elektral de Ataliar</i>'}</span></a><div class="hr"><span id="clk"></span><button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div></div><nav aria-label="${t('主导航', 'Al veras')}"><div class="w">${nav().map(([k, h, n]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav></header>
${red ? `<a class="al r" href="outages.html"><span class="w">${t('国家气象厅发布红色预警，全国电网进入应急值守。请准备照明和收音机。', 'Al Meteorofra kavo dovo preklamal ruda. Al elektral de Ataliar kasta perma en korda urgent. Ena sevu prena un lumva ko un radio.')}<b>${t('查看', 'Miri')}</b></span></a>` : off.length >= 6 && page !== 'out' ? `<a class="al" href="outages.html"><span class="w">${t(`全国有 ${off.length} 处正在停电`, `Takara ${off.length} urbas ni avra elektro`)}<b>${t('查看', 'Miri')}</b></span></a>` : ''}
<main id="main">${body}</main>
<footer><div class="w ft"><div><img src="logo-white.svg?v=tps0ln" alt=""><p>${t('阿特利尔国家电力公司', 'Elektral de Ataliar')}<br>${t('公营法定公司，归能源、工业与基础设施部监督', 'Un merkorpa publikal de leksmo. Al Forsafondralofra inspekta vira.')}</p></div><ul>${nav().map(([, h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul><ul><li><a href="../infrastructure.html">${t('能源、工业与基础设施部', 'Forsafondralofra')}</a></li><li><a href="../weather/index.html">${t('国家气象厅', 'Meteorofra de Ataliar')}</a></li><li><a href="../rail/index.html">${t('阿特利尔国家铁路', 'Fernikvera de Ataliar')}</a></li></ul><p class="fi">${t('阿特利尔与沃尔均为虚构。停电专线 105，生命危险请拨打 999。', 'Ataliar ko Vol esta un narva. Por elektromerkal, klamo 105. Si un kina porva morka, klamo 999.')}</p></div></footer>`;
}
function clock() { const n = E.volNow(Date.now()); if (n.day !== now.day) { location.reload(); return; } now = n; const el = $('#clk'); if (el) el.textContent = t(`${n.m} 月 ${n.d} 日 ${hm(Math.floor(n.hour * 60) / 60)}`, `${n.d} de ${MON[n.m - 1]}, ${hm(Math.floor(n.hour * 60) / 60)}`); }

/* ---------- 查询停电 ---------- */
const copt = () => [...B.c.keys()].sort((a, b) => B.c[a][1].localeCompare(B.c[b][1])).map((i) => `<option value="${cn(i)}">${at ? B.c[i][0] : B.c[i][1]}</option>`).join('');
const till = (e) => e.rb >= 28 ? `${dn(Math.floor(e.rb / 28))} ${hm(e.rb % 28)}` : hm(e.b);
const hit = (e, q) => !q || !q.out || (e.ds.includes(q.out) && (!e.sec || !q.sector || q.sector === e.sec));
const where = (e) => e.ds.join('、') + (e.sec ? ` ${t(`第 ${e.sec} 扇区`, `sektra ${e.sec}`)}` : '');
function card(i, q) {
  if (q?.d?.wild) return wild(q);
  const all = events(i, 0), ev = all.filter((e) => hit(e, q)), other = all.filter((e) => !hit(e, q) && live(e, 0)), nx = [1, 2, 3, 4, 5].flatMap((d) => events(i, d).filter((e) => e.k === 'p').map((e) => ({ ...e, d })));
  const cur = ev.find((e) => live(e, 0)), past = ev.filter((e) => done(e, 0)), soon = ev.filter((e) => e.a > NH()), f = feed(i), w = wxOf(i, 0)[0], road = DIST.find((x) => x[0] === i);
  const head = cur ? [cur.k === 'f' ? 'x' : 'p', cur.k === 'f' ? t('正在停电', 'Elektromerkal') : t('计划检修，暂停供电', 'Mekkorda pre-arktit. Al elektro kasta merka.'), t(`${hm(cur.a)} 起，${cur.why[0]}。预计 ${till(cur)} 恢复，约 ${cur.n} 户受影响。`, `De ${hm(cur.a)}. ${cur.why[1]}. Vira premira ke al elektro kiru re-venra en ${till(cur)}. Preste ${cur.n} domons ni avra elektro.`) + (q?.out ? '' : `<br><small>${t(`受影响：${where(cur)}`, `En ${where(cur)}`)}</small>`)]
    : ['ok', t('正常供电', 'Al elektro esta klara'), past.length ? t(`今天 ${hm(past[0].a)} 至 ${hm(past[0].b)} 曾经停电（${past[0].why[0]}），已经恢复。`, `Takana de ${hm(past[0].a)} vi ${hm(past[0].b)}, un elektromerkal kavo esta (${past[0].why[1]}). Al elektro kasova re-venra.`) : w >= 2 ? t('今天天气恶劣，线路可能出故障。请准备照明和收音机。', 'Al seiral de takana esta grava. Al elektral porva brisa. Ena sevu prena un lumva ko un radio.') : other.length ? t(`您这里有电。同城 ${other.map(where).join('、')} 正在停电。`, `Ena avra elektro. En ${other.map(where).join(', ')}, al elektro kasta merka.`) : t('目前没有停电。', 'Takara ni un elektromerkal esta.')];
  const rows = [
    ...(q?.out ? [[t('邮编', 'Postkoda'), `<b>${q.full || q.out}</b> ${q.full ? '' : t('（只填了前半段，结果覆盖整个投递区）', '')}`]] : []),
    [t('供电', 'Elektrokantra'), road ? (road[2] ? t(`海底电缆，接自${cn(road[1])}`, `Un maretral ke venra de ${cn(road[1])}`) : t(`配电线，接自${cn(road[1])}`, `Un dovotral de ${cn(road[1])}`)) : t(`${prov(i)}供电区，${B.c[i][0]}${q?.out ? ` ${q.out} ` : ''}变电站`, `Elektrokantra de ${B.c[ix.get(prov(i).replace(/省$/, ''))]?.[1] || B.c[i][1]}, kambamela ${q?.out || ''} de ${B.c[i][1]}`)],
    [t('供暖', 'Termoservo'), t(...heat(i))],
    ...soon.map((e) => [t('今天稍后', 'Posta takara'), t(`${hm(e.a)} 至 ${hm(e.b)}，${e.why[0]}`, `De ${hm(e.a)} vi ${hm(e.b)}: ${e.why[1]}`)]),
    ...nx.map((e) => [dn(e.d), t(`${hm(e.a)} 至 ${hm(e.b)}，计划检修，已书面通知受影响的住户`, `De ${hm(e.a)} vi ${hm(e.b)}: mekkorda pre-arktit. Vira kavo dovo un skrimo vi al domons.`)]),
  ];
  return `<div class="res ${head[0]}"><p class="pl">${cn(i)}<span>${prov(i) === B.c[i][0] ? '' : t(prov(i), '')}</span></p><h2>${head[1]}</h2><p>${head[2]}</p><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
}
function wild(q) {
  const i = q.d.town, pt = q.pt;
  return `<div class="res ok"><p class="pl">${pt ? t(...pt.n) : t(`${prov(i)}荒野投递区`, `Vildra de ${B.c[i][1]}`)}<span>${q.full || q.out}</span></p><h2>${t('独立供电', 'Elektro sina elektral')}</h2><p>${t('荒野投递区不接电网。站点由太阳能板和储能电池供电，本公司每季度巡检一次；设备故障时由所在省的维护队前往处理。', 'Al vildra ni avra elektral. Al melas prena elektro de al ankira ko de pilas. Vira miri olu en al soma karima. Si un brisamo esta, al skadra de korda de al kantra trava vi olu.')}</p><dl><div><dt>${t('邮编', 'Postkoda')}</dt><dd><b>${q.full || q.out}</b></dd></div><div><dt>${t('最近的城镇', 'Al urba mora proksim')}</dt><dd>${cn(i)}</dd></div></dl></div>`;
}
const town = (s) => { const x = String(s || '').trim().toLowerCase(); return x ? B.c.findIndex((c) => c[0] === s.trim() || c[1].toLowerCase() === x) : -1; };
function home() {
  const raw = Q.get('q') ?? Q.get('c') ?? store.get('pw-q') ?? '', pc = parse(P, raw), i = pc.ok ? pc.d.town : town(raw), bad = raw && i < 0, all = ALL(0), off = all.filter((e) => e.k === 'f' && live(e, 0)), pl = all.filter((e) => e.k === 'p');
  return shell(`<section class="top"><div class="w"><h1>${t('您那里有电吗？', 'Ena avra elektro vo?')}</h1><form class="ask"><label for="c">${t('邮编或城镇', 'Postkoda o urba')}</label><div><input id="c" name="q" value="${String(raw).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)}" list="tw" autocomplete="postal-code" placeholder="${sample(P.D.get('SY12'))}" spellcheck="false"><button>${t('查询', 'Miri')}</button></div><datalist id="tw">${copt(-1)}</datalist><p class="hint">${t(`填邮编最准，例如 ${sample(P.D.get('EL3'))}。只知道城镇，也可以填城镇名。`, `Al postkoda esta mora verdik. Ena povu skrida un urba ankaso.`)}</p></form>${bad ? `<p class="err">${t({ format: '邮编的格式不对。阿特利尔的邮编像 SY12 4KR：两个字母、投递区号，空一格，再一位数字和两个字母。', area: '没有这个邮区。邮编开头的两个字母是省份代码。', district: '这个邮区里没有这个投递区号。', sector: '这个投递区没有这个扇区。', unit: '找不到这个邮编。请核对信封或账单上的邮编。' }[pc.why] || '找不到这个城镇或邮编。', 'Vira ni viski ta postkoda o urba.')}</p>` : ''}${i >= 0 ? card(i, pc.ok ? pc : null) : ''}</div></section>
<section class="w sx"><h2>${t('全国电网', 'Al elektral de Ataliar')}</h2><div class="nums"><a href="outages.html"><b>${off.length}</b>${t('处正在停电', 'urbas ni avra elektro takara')}</a><a href="outages.html#plan"><b>${pl.length}</b>${t('处今天计划检修', 'mekkordas pre-arktit takana')}</a><a href="outages.html#st"><b>${ST.filter((s) => !down(s, 0)).length}</b>${t(`座电站运行，${ST.filter((s) => down(s, 0)).length} 座停机检修`, `elektromelas esta klara, ${ST.filter((s) => down(s, 0)).length} merka por mekkorda`)}</a></div>
<h2 class="mt">${t('用电服务', 'Servo de elektro')}</h2><div class="tiles">${[['out', t('报告停电', 'Parlo un elektromerkal'), t('停电专线 105，昼夜有人接听', 'Klamo 105. Un viglor respo en ankana ko en nokra.')], ['life', t('优先供电登记', 'Registra de elektro primik'), t('家里有制氧机、透析机等设备', 'Si ena avra un medikmek en al domra')], ['bill', t('电价与配额', 'Pagal ko vivral'), t('配额以内免费', 'En al vivral, al elektro esta sina kosta')], ['move', t('开户、过户与搬家', 'Domkamba ko registra'), t('提前五天告诉我们', 'Parlo vi vira pim kanas ante')]].map(([h, a, b]) => `<a href="help.html#${h}"><b>${a}</b><span>${b}</span></a>`).join('')}</div></section>`);
}

/* ---------- 停电与检修 ---------- */
let sd = 0;
const X = (x) => ((x - 150) / 23.6).toFixed(2) + '%', Y = (y) => ((y + 50) / 13.72).toFixed(2) + '%';
const path = (l) => `M${l.st.map((s) => { const c = B.c[ix.get(s)]; return c[4] + ' ' + c[5]; }).join('L')}`;
function out() {
  const all = ALL(sd).sort((a, b) => a.a - b.a), f = all.filter((e) => e.k === 'f'), p = all.filter((e) => e.k === 'p'), cur = (e) => sd === 0 && live(e, 0);
  const svg = `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${t('电网地图', 'Karta de al elektral')}"><path d="${MP.nb}" fill="#E3E1DA"/><path d="${MP.land}" fill="#FAF8F2"/><path d="${MP.land}" fill="none" stroke="#C9C2B0" stroke-width="1" vector-effect="non-scaling-stroke"/>${DIST.map(([a, b, sea]) => `<path d="M${B.c[a][4]} ${B.c[a][5]}L${B.c[b][4]} ${B.c[b][5]}" stroke="#8C877A" fill="none" vector-effect="non-scaling-stroke" style="stroke-width:1.5px${sea ? ';stroke-dasharray:5 4' : ''}"/>`).join('')}${REGIONAL.map((l) => `<path d="${path(l)}" fill="none" stroke="#8C877A" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:1.8px"/>`).join('')}${TRUNK.map((l) => `<path d="${path(l)}" fill="none" stroke="#022F5E" stroke-linejoin="round" vector-effect="non-scaling-stroke" style="stroke-width:4px"/>`).join('')}</svg>${ST.map((s) => `<div class="stn ${s.k}" style="left:${X(B.c[s.i][4])};top:${Y(B.c[s.i][5])}" title="${cn(s.i)}"></div>`).join('')}${[...new Map(all.map((e) => [e.i, e])).values()].map((e) => { const x = all.filter((z) => z.i === e.i), k = x.some((z) => z.k === 'f' && (cur(z) || sd)) ? 'x' : x.some(cur) ? 'p' : x.some((z) => z.k === 'p') ? 'p' : 'h'; return `<a class="pin ${k}" href="index.html?q=${B.c[e.i][1]}" title="${cn(e.i)}" style="left:${X(B.c[e.i][4])};top:${Y(B.c[e.i][5])}"></a>`; }).join('')}`;
  const tb = (a, cap0) => a.length ? `<table class="tb"><thead><tr><th>${t('城镇', 'Urba')}</th><th>${t('时间', 'Kara')}</th><th>${t('原因', 'Kvelo')}</th><th>${t('住户', 'Domons')}</th></tr></thead><tbody>${a.map((e) => `<tr class="${cur(e) ? 'on' : sd === 0 && done(e, 0) ? 'dn' : ''}"><td><a href="index.html?q=${B.c[e.i][1]}">${cn(e.i)}</a><small>${t(prov(e.i), '')}${e.ds?.length ? ` · ${where(e)}` : ''}</small></td><td>${hm(e.a)}–${till(e)}${cur(e) ? `<em>${e.k === 'p' ? t('正在检修', 'Kasta mekkorda') : t('正在停电', 'Kasta merka')}</em>` : sd === 0 && done(e, 0) ? `<em>${t('已恢复', 'Kasova re-venra')}</em>` : ''}</td><td>${t(...e.why)}</td><td>${e.n.toLocaleString()}</td></tr>`).join('')}</tbody></table>` : `<p class="none">${cap0}</p>`;
  const dn0 = (s) => down(s, sd), sts = ST.map((s) => { const lo = wxOf(s.i, sd), lot = E.daySummary(B, E.site(B, B.c[s.i][4], B.c[s.i][5], B.c[s.i][8], B.c[s.i][9]), now.day + sd, O, 4).lo; return [s, s.k === 'g' ? 0 : lot <= -38 ? 2 : lot <= -25 ? 1 : 0, lot, lo]; });
  return shell(`<section class="w sx"><div class="rw"><h1>${t('停电与检修', 'Elektromerkal ko mekkorda')}</h1><div class="tabs">${[0, 1, 2, 3].map((d) => `<button data-a="sd" data-v="${d}" aria-pressed="${sd === d}">${dn(d)}</button>`).join('')}</div></div><p class="mu">${sd ? t('故障停电根据天气预报估计；计划检修提前五天确定，并书面通知受影响的住户。', 'Vira premira al brisamos de al seiral. Vira arkta al mekkordas pim kanas ante, ko dovo un skrimo vi al soma domon.') : t('点一下地图上的城镇，查看那里的情况。粗线是超导骨干网，细线是区域高压网，虚线是海底电缆。', 'Palmi un urba su al karta por miri olu. Su al karta esta al suprakondral, al elektral de kantra ko al maretral.')}</p>${mapbox('pz', svg)}<p class="lgd"><span class="pin x"></span>${t('故障停电', 'Brisamo')}<span class="pin p"></span>${t('计划检修', 'Mekkorda pre-arktit')}<span class="stn f"></span>${t(...SK.f)}<span class="stn n"></span>${t(...SK.n)}<span class="stn g"></span>${t(...SK.g)}</p>
<h2 id="fault">${t('故障停电', 'Elektromerkal de brisamo')}</h2>${tb(f, t('没有故障停电。', 'Ni un brisamo esta.'))}
<h2 id="plan">${t('计划检修', 'Mekkorda pre-arktit')}</h2>${tb(p, t('没有计划检修。', 'Ni un mekkorda esta.'))}
<h2 id="st">${t('电站与供热', 'Al elektromelas ko al termoservo')}</h2><p class="mu">${t('聚变电站的冷却水同时供给城市热网。冬季严寒时，电站对冷却系统进行防冻值守。高原的地热不受地面气温影响。', 'Al fusmelas ko al nuklemelas dovo sev termoservo vi al urbas. En al karima froma, vira defra al termotral de olu de al grima. En altara, al termoservo venra de al tara, ko al froma de al seira ni kamba olu.')}</p><table class="tb"><thead><tr><th>${t('电站', 'Elektromela')}</th><th>${t('发电', 'Elektro')}</th><th>${t('向城市供热', 'Termoservo vi al urba')}</th></tr></thead><tbody>${sts.map(([s, h, lo]) => `<tr><td>${cn(s.i)}<small>${t(...SK[s.k])}</small></td><td>${dn0(s) ? `<em class="o">${s.k === 'n' ? t('停机换料', 'Merka por mekkorda ko re-kargre') : t('停机检修', 'Merka por mekkorda')}</em>` : t('正常', 'Klara')}</td><td>${dn0(s) ? t('由备用电锅炉供热', 'Al termomeks urgent dovo olu') : s.k === 'g' ? t('地热供热', 'Termoservo de al tara') : [t('余热供热', 'Termoservo de al elektromela'), t(`余热供热，最低 ${Math.round(lo)}°C`, `Termoservo klara. Al termanta kiru falda vi ${Math.round(lo)}°C`), `<em>${t(`防冻值守，最低 ${Math.round(lo)}°C`, `Grimadefral. Al termanta kiru falda vi ${Math.round(lo)}°C`)}</em>`][h]}</td></tr>`).join('')}</tbody></table><p class="mu">${t('城市热网与暖气费由各市公用事业负责，暖气不热请联系所在城市。', 'Al konsil de urba korda al termotral ko al pagal de termoservo. Si al termoservo ni esta krasant, parlo vi al konsil de ena urba.')}</p></section>`);
}

/* ---------- 用电服务 ---------- */
const sec = (id, n, x) => `<section id="${id}"><h2>${n}</h2>${x}</section>`, ol = (a) => `<ol class="st">${a.map((x) => `<li>${x}</li>`).join('')}</ol>`, ul = (a) => `<ul class="bl">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
function help() {
  return shell(`<div class="w sx tx"><h1>${t('用电服务', 'Servo de elektro')}</h1><p class="lead">${t('本公司负责全国的发电、输电和配电。暖气由各市公用事业负责。', 'Vira fara, trava ko dovo al elektro de al soma Ataliar. Al konsil de urba dovo al termoservo.')}</p>
${sec('out', t('停电了怎么办', 'Kvemo, si al elektro merka'), ol([t('先看自己家的总开关有没有跳闸。', 'Miri prim al klosmek de ena domra. Porva olu kasova falda.'), t('看邻居是否也停电。只有自己家停电的，请找电工。', 'Miri si al ronda avra elektro. Si sola ena domra ni avra elektro, klamo un elektron.'), t(`<a href="index.html">查询所在城镇</a>。已经列出的停电，我们已经知道，正在抢修，不必再报。`, '<a href="index.html">Miri ena urba.</a> Si al elektromerkal esta su ta karta, vira kasova sable olu ko kasta re-forga olu. Ena ni devu parlo olu.'), t('没有列出的，拨打停电专线 105 报告。电线落地、冒火花的，离开十米以上，立即拨打 105。', 'Si olu ni esta su ta karta, klamo 105. Si un elektrotral kavo falda su al tara o krasa, trava dek metras de olu, ko klamo 105 takara. Nova palmi olu!'), t('停电期间关闭电炉、熨斗等电器，只留一盏灯，以免来电时出危险。', 'Ven al elektro merka, klosa al soma elektromek de krasa. Perma sola un lumva. Dan al elektro ni kiru fara un dangral ven olu re-venra.')]))}
${sec('life', t('优先供电登记', 'Registra de elektro primik'), `<p>${t('家里有人依靠用电的医疗设备维持生命或健康，例如制氧机、家用透析机、呼吸机、电动吸痰器，可以登记为优先供电住户。登记免费。', 'Si un kina en tev domra vivra o korda sev salve tra un medikmek ke prena elektro, komo un medikmek ke dovo spiral, un medikmek ke lustra al sangra en mela, un medikmek ke spira por al kina o un medikmek ke lustra al pulmas, ena povu registra tev domra komo un mela de elektro primik. Al registral esta sina kosta.')}</p>${ul([t('**登记**：由国民保健署的医生在设备处方上签字，连同电表编号寄到本公司，或在当地电力营业厅办理。', '**Registra.** Un medikor de al Medikalofra sevu signmo al torma de al medikmek. Dovo olu ko al numer de ena antamek vi vira en skrimo, o en un servomela.'), t('**计划检修**：提前五天书面通知，必要时上门送发电机。', '**Mekkorda pre-arktit.** Vira dovo un skrimo pim kanas ante. Si ena devu, vira dovo un elektromek vi ena domra.'), t('**故障停电**：优先抢修，并打电话确认情况；八小时内不能恢复的，免费送发电机或协助转到医院。', '**Brisamo.** Vira re-forga ena elektral prim, ko klamo ena. Si al elektro ni re-venra en old karas, vira dovo un elektromek sina kosta, o trava ko ena vi al medikmela.'), t('设备不再使用、搬家或住户去世的，请在三十天内告诉我们。', 'Si ena ni avra al medikmek posta, o ena domkamba, o al kina kavo morka, parlo vi vira en trel dek kanas.')].map((x) => x.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')))}<p class="nb">${t('优先供电不能保证不停电。设备应当配有备用电池，生命危险请拨打 999。', 'Al elektro primik ni esta un nakova ke al elektro ni kiru merka. Al medikmek devu avra un pila de urgent. Si un kina porva morka, klamo 999.')}</p>`)}
${sec('bill', t('电价与配额', 'Pagal ko vivral'), `<p>${t('基本生活保障配额以内的用电免费，超出部分按户计收。配额按住户人数和所在地区核定，冬季上调，数额印在每张账单上。', 'En al vivral, al elektro esta sina kosta. Ena pagal sola al elektro posta al vivral. Al vivral kamba de al numer de kinas en al domra ko de al mela; en al karima froma olu devra mora. Al numer esta su al soma pagalto.')}</p>${ul([t('超出部分的电价由国家能源监管委员会核定，全国统一，城市和荒野边的小镇同价。', 'Al Forsa-Inspektkonsil leksa al pagal de elektro. Olu esta egal en al soma Ataliar: en al urba korda ko en al vilka de vildra.'), t('电和热分别计量、分别计费。暖气费由所在城市的公用事业收取。', 'Elektro ko termoservo avra dov antameks ko dov pagaltos. Al konsil de urba prena al pagal de termoservo.'), t('账单每月一张，邮寄到户。对读数有疑问的，可以申请免费复核电表。', 'Vira dovo un pagalto en al soma kama, en skrimo vi ena domra. Si ena dubre al numer de antamek, vira re-mira al antamek sina kosta.'), t('基本生活保障配额不得以任何理由削减，欠费也不会切断配额以内的供电。', 'Ni un kina povu prena al vivral. Anke ena ni kavo pagal, vira ni kiru merka al elektro en al vivral.')])}`)}
${sec('move', t('开户、过户与搬家', 'Domkamba ko registra'), ol([t('搬入或搬出前五天，告诉我们地址、日期和当天的电表读数。可以在营业厅办理，也可以邮寄。', 'Pim kanas ante ena domkamba, parlo vi vira al mela, al kana ko al numer de antamek. Ena povu trava vi un servomela, o dovo un skrimo.'), t('新住户以自己的名字开户，配额从入住当天起算。', 'Al domon rezik registra en sev namro. Al vivral de olu kasta de al kana ke olu trava vi al domra.'), t('旧住户的最后一张账单寄到新地址。', 'Al pagalto ultima de al domon kavo trava vi al mela rezik de olu.'), t('新建房屋接电，由建房人申请，本公司负责接到房屋外墙的电表为止。', 'Por un domra rezik, al forgon prevalo un konelektral. Vira forga al elektral vi al antamek su al murga de al domra.')]))}
${sec('notice', t('计划检修怎样通知', 'Kvemo vira parlo al mekkorda'), `<p>${t('计划检修至少提前五天，以书面通知寄给每一户受影响的住户，同时在本网站和当地电台公布。12 月 18 日至 21 日圣安卡洛斯日期间不安排计划检修。气象厅发布橙色以上预警的地区，计划检修顺延。', 'Vira dovo un skrimo vi al soma domon pim kanas ante al mekkorda, ko parlo olu su ta mela ko en al radio de urba. Ante al kana Ankalos, de 18 vi 21 de Dedovkama, vira ni arkta un mekkorda. Si al Meteorofra dovo un preklamal orva o ruda, al mekkorda kiru trava posta.')}</p>`)}
${sec('about', t('关于本公司', 'Vira'), `<p>${t('阿特利尔国家电力公司是公营法定公司，由国家所有，归能源、工业与基础设施部监督，电价由国家能源监管委员会核定。本公司负有普遍服务义务：全国每一处常住地点都必须通电，不论成本。', 'Elektral de Ataliar esta un merkorpa publikal de leksmo. Al publiko avra vira, al Forsafondralofra inspekta vira, ko al Forsa-Inspektkonsil leksa al pagal. Vira devu dovo elektro vi al soma mela ke kinas vivra en olu, sina pense al kosta.')}</p><p>${t('电网沿铁路走廊铺设，不在荒野里另开通道。干线走廊上是超导骨干网，区域线走廊上是区域高压网，路尽头的小镇由配电线接入，海岛由海底电缆接入。', 'Al elektral trava ko al fernikvera; olu ni trega un vera rezik en al vildra. Al suprakondral esta ko al fernikveras korda, al elektral de kantra ko al fernikveras R. Al dovotral trava vi al urbas ke al vera merka en olu, ko al maretral trava tra al maro vi al ilas.')}</p>`)}</div>`);
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; document.body.classList.toggle('only-at', at); app.innerHTML = { home, out, help }[page](); clock(); bindZoom(); scrollTo(0, y); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); render(); }
  if (a === 'sd') { sd = +v; render(); }
});
app.addEventListener('submit', (e) => { if (e.target.closest('.ask')) { const v = $('#c').value.trim(); if (v) store.set('pw-q', v); } });
render();
if (location.hash) $(location.hash)?.scrollIntoView();
setInterval(clock, 5000);
setInterval(() => { if (!document.hidden && !['SELECT', 'INPUT'].includes(document.activeElement?.tagName)) render(); }, 60000);
