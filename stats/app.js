// 国家统计办公室（Numerofra）子站：首页、主题、指标、发布日历、各省数据、关于我们。
// 独立机构，不用 GOV.AT 外观。所有数字来自 series.js（经济、劳动、人口）和 data/live.json（由气象厅存档与全国事件表每小时整理）。
// 发布日一到，新的数就出现；发布前谁也看不到，包括行政院。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import * as S from './series.js?v=st2';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, T = (p) => Array.isArray(p) ? t(p[0], p[1]) : p;
const now = E.volNow(Date.now()), T0 = now.day + now.hour / 28;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const num = (x) => Number(x).toLocaleString('en-US');
const sg = (x, d = 1) => (x > 0 ? '+' : x < 0 ? '−' : '±') + Math.abs(x).toFixed(d);
const dA = (a) => t(`AG ${a[0]} 年 ${a[1]} 月 ${a[2]} 日`, `${a[2]} de ${MON[a[1] - 1]} de ${a[0]}`);
const toA = (n) => { const x = E.dayToDate(Math.floor(n)); return [x.y, x.m, x.d]; };
const per = (p, f) => f === 'q' ? t(`AG ${p[0]} 年第 ${p[1]} 季度`, `Karima ${p[1]} de ${p[0]}`) : p.length === 1 ? t(`AG ${p[0]} 年`, `${p[0]}`) : t(`AG ${p[0]} 年 ${p[1]} 月`, `${MON[p[1] - 1]} de ${p[0]}`);
const perS = (p, f) => f === 'q' ? `${p[0]}Q${p[1]}` : p.length === 1 ? `${p[0]}` : t(`${p[1]}月`, MON[p[1] - 1].slice(0, 3));
const CEN = await fetch('data/census.json').then((r) => r.json());
const NORM = await fetch('data/normals.json').then((r) => r.json()).catch(() => ({}));
const LIVE = await fetch(`data/live.json?t=${Math.floor(Date.now() / 6e5)}`).then((r) => r.json()).catch(() => ({ climate: {}, energy: {}, warn: {} }));
const PROV = { 叙拉古特别行政区: 'Syrakuse', 叙拉古省: 'Syrakuse', 特米尔省: 'Temir', 博落格省: 'Bolokg', 埃尔登省: 'Elton', 格洛博省: 'Globo', 特雷尔汗省: 'Trelhan', 维尔米斯省: 'Velmirs', 科尔斯泰省: 'Korstead', 安瑟尔姆省: 'Anselm', 哈尔沃恩省: 'Halvorn', 诺尔克雷斯特省: 'Nolkrest', 法尔德里斯省: 'Faldris', 奥尔姆斯泰省: 'Olmstead', 温德拉斯省: 'Windrath', 吕斯科恩省: 'Lyskern', 温尔斯特省: 'Wennerster', 维尔斯克省: 'Vilsk', 赫尔弗恩省: 'Helvurn', 斯隆达克省: 'Throndak', 格里姆霍尔德省: 'Grimhold', 卡尔德伦省: 'Kaldren', 伊斯克莫省: 'Iskmor', 斯坦瓦尔德省: 'Stenvald', 杜恩菲尔省: 'Durnfel', 托尔斯克省: 'Torsk', 阿尔弗雷克省: 'Alvrek', 布伦霍尔特省: 'Brenholt', 弗罗斯特韦尔省: 'Frostvell', 赫恩凯斯省: 'Hernskeis', 安可米省: 'Ankomi', 切尔省: 'Chelm', 德拉斯科夫省: 'Draskov', 米尔凯恩斯省: 'Milcairns', 萨尔森省: 'Salthen', 沃克哈尔德省: 'Vorkhald', 雷德斯克省: 'Redsk', 安特洛姆省: 'Antrolm', 克雷沃斯特省: 'Krevost', 图尔梅克省: 'Tulmek', 奥斯特瓦恩省: 'Ostvarn', 穆恩斯科格省: 'Murnskog' };
const pv = (zh) => at ? (zh === '叙拉古特别行政区' ? 'Syrakuse' : zh === '叙拉古省' ? 'Kantra de Syrakuse' : PROV[zh] || zh) : zh;

/* ---------- 取数 ---------- */
const relAt = (a) => E.dateToDay(a[0], a[1], a[2]) + S.REL_HOUR / 28;
const key = (p) => `${p[0]}-${p[1]}`;
// 返回已发布的各期 [{ p, v, rel, first }]
function data(id) {
  const I = S.IND[id];
  if (id === 'climate' || id === 'energy') {
    const out = [];
    for (let k = I.t0; ; k++) { const r = relAt(S.RULE[I.rule](k)); if (r > T0) break; const p = S.tM(k), o = (id === 'climate' ? LIVE.climate : LIVE.energy)[key(p)]; if (id === 'climate' && !o) continue; out.push({ p, v: id === 'climate' ? o.a : (o || { out: 0, hrs: 0, wave: 0, quake: 0, qmax: 0, storm: 0 }), o, rel: r }); }
    return out;
  }
  return S.released(id, E, now);
}
// 本月至今的临时数据（气候、能源）
const prov = (id) => { const p = toA(now.day).slice(0, 2), o = (id === 'climate' ? LIVE.climate : LIVE.energy)[key(p)]; return o ? { p, o } : null; };
const unit = (id) => { const u = S.IND[id].u; return Array.isArray(u) ? T(u) : u; };
const val = (id, v) => id === 'quota' ? num(v) : id === 'gdp' ? sg(v) + '%' : id === 'climate' ? sg(v) + '°C' : id === 'earn' ? num(v) : id === 'pop' ? num(v) : id === 'seek' ? num(v) : id === 'energy' ? String(v.out + v.wave) : v.toFixed(1) + '%';
const valU = (id, v) => id === 'quota' ? `${num(v)} ${t('镑', 'pagals')}` : id === 'earn' ? `${num(v)} ${t('镑', 'pagals')}` : id === 'seek' ? `${num(v)} ${unit(id)}` : id === 'pop' ? `${num(v)} ${t('人', 'kinas')}` : val(id, v);
const nx = (id) => { const r = S.nextRelease(id === 'labour' ? 'emp' : id, E, now); return r ? `${t('下次发布', 'Publikal posta')}：${dA(r.d)}` : ''; };
const page2 = (id) => `series.html?s=${id}`;

/* ---------- 文字 ---------- */
// 每次发布的一句话摘要
function summary(id, p, x = {}) {
  if (id === 'cpi') { const k = S.mT(p[0], p[1]), v = S.cpi(k), pr = k > 0 ? S.cpi(k - 1) : null; return [`${per(p)}：消费物价同比上涨 ${v.toFixed(1)}%${pr !== null ? `，${v < pr ? '比上月的 ' + pr.toFixed(1) + '% 回落' : v > pr ? '比上月的 ' + pr.toFixed(1) + '% 回升' : '与上月持平'}` : ''}。`, `${per(p)}: al kostas de vivral kavo monta ${v.toFixed(1)}% en un kavora${pr !== null ? `; en al kama ante, ${pr.toFixed(1)}%` : ''}.`]; }
  if (id === 'labour' || id === 'emp' || id === 'seek' || id === 'earn') { const k = S.mT(p[0], p[1]), e = S.emp(k), d = k > 0 ? e - S.emp(k - 1) : 0, s = S.seek(k), w = S.earn(k), y = k >= 12 ? S.earnYoY(k) : null; return [`${per(p)}：就业率 ${e.toFixed(1)}%（${sg(d)} 个百分点）；登记求职 ${num(s)} 万人；平均月薪 ${num(w)} 镑${y !== null ? `，同比上涨 ${y.toFixed(1)}%` : ''}。`, `${per(p)}: al kinas ke obra ${e.toFixed(1)}% (${sg(d)}); al kinas ke viski obra ${num(s)} × 10 000; al pagal de obra egal ${num(w)} pagals${y !== null ? `, ${y.toFixed(1)}% mora pra en un kavora ante` : ''}.`]; }
  if (id === 'gdp') { const k = S.qK(p[0], p[1]), v = x.rev ? S.gdp(k) : S.gdpFirst(k); return [`${per(p, 'q')}国内生产总值环比${v >= 0 ? '增长' : '下降'} ${Math.abs(v).toFixed(1)}%（${x.rev ? '修订值' : '初步估计'}）。`, `En ${per(p, 'q')}, al pagal soma de al merkatal kavo ${v >= 0 ? 'monta' : 'deskra'} ${Math.abs(v).toFixed(1)}% (${x.rev ? 're-skridit' : 'premira'}).`]; }
  if (id === 'climate') { const o = LIVE.climate[key(p)]; return o ? [`${per(p)}全国平均气温 ${o.t.toFixed(1)}°C，比常年同月${o.a >= 0 ? '偏高' : '偏低'} ${Math.abs(o.a).toFixed(1)}°C。`, `En ${per(p)}, al termanta egal de Ataliar esta ${o.t.toFixed(1)}°C, ${Math.abs(o.a).toFixed(1)}°C ${o.a >= 0 ? 'mora' : 'meno'} pra al karimal.`] : [`${per(p)}气候月报。`, `Al seiral de ${per(p)}.`]; }
  if (id === 'energy') { const o = LIVE.energy[key(p)] || { out: 0, hrs: 0, wave: 0, quake: 0, qmax: 0, storm: 0 }; return [`${per(p)}：停电 ${o.out} 次，共 ${o.hrs} 小时；寒潮 ${o.wave} 次；地震 ${o.quake} 次${o.quake ? `（最大 ${o.qmax} 级）` : ''}；磁暴 ${o.storm} 次。`, `${per(p)}: elektromerkals ${o.out} (${o.hrs} kaoras); fromatorvas ${o.wave}; tremtaras ${o.quake}${o.quake ? ` (gral supra ${o.qmax})` : ''}; magtorvas ${o.storm}.`]; }
  if (id === 'quota') { const q = S.quota(p[0]), mx = Math.max(0, ...Object.values(NORM).flatMap((ts) => ts.map((x) => S.heat(q, x)))); return [`AG ${p[0]} 年基本生活保障配额${p[0] <= 2093 ? '（临时核定）' : ''}：食物每人每月 ${q.food} 镑（未行冠礼年龄者 ${q.child} 镑）${q.idx !== null ? `，按上年 11 月物价涨幅 ${q.idx.toFixed(1)}% 调整` : ''}；用电每户每月 ${q.elec} 千瓦时，每人另加 ${q.per} 千瓦时；供暖按当地气温核定，最冷的省份每月最多 ${num(mx)} 千瓦时；住所一人 ${q.room1} 平方米，每多一人加 ${q.roomN} 平方米。`, `Al porsas de al vivral de ${p[0]}${p[0] <= 2093 ? ' (por ta kara)' : ''}: gara, ${q.food} pagals por un kina en un kama (${q.child} pagals por un avika)${q.idx !== null ? `, komo al kostamonta de ${q.idx.toFixed(1)}% en Deunkama de al kavora ante` : ''}; elektro, ${q.elec} kWh por un dorva en un kama, ko ${q.per} kWh mora por al soma kina; termoservo komo al termanta de al kantra, ko ni mora pra ${num(mx)} kWh en un kama; mela, ${q.room1} m² por un kina, ko ${q.roomN} m² mora por al soma kina altrik.`]; }
  if (id === 'pop') { const v = S.pop(p[0]), d = (v / S.LANDE.pop[0][1] - 1) * 100; return p[0] === 2093 ? [`AG 2093 年普查第一批结果：全国常住人口 ${num(v)} 人，比 AG 2080 年普查减少 ${Math.abs(d).toFixed(1)}%。`, `Al kinanumral de 2093: Ataliar avra ${num(v)} melasidons, ${Math.abs(d).toFixed(1)}% meno pra en 2080.`] : [`AG ${p[0]} 年 6 月 1 日常住人口估计为 ${num(v)} 人。`, `En 1 de Sekkama de ${p[0]}, Ataliar avra preste ${num(v)} melasidons.`]; }
  return x.t || ['', ''];
}

/* ---------- 外壳 ---------- */
const NAV = () => [['home', 'index.html', t('首页', 'Mela')], ...Object.entries(S.TOPIC).map(([k, v]) => [k, `topic.html?t=${k}`, T(v[0])]), ['regions', 'regions.html', t('各省数据', 'Al kantras')], ['calendar', 'calendar.html', t('发布日历', 'Al kanas de publiko')], ['about', 'about.html', t('关于我们', 'Vira')]];
const cur = () => page === 'topic' ? Q.get('t') : page === 'series' ? S.IND[Q.get('s')]?.topic : page;
function shell(body, title) {
  document.title = (title ? title + ' - ' : '') + t('国家统计办公室', 'Numerofra');
  document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a>
<header><div class="w hd"><a class="br" href="index.html"><img src="../nationalicon/nationicon.png" alt="${t('阿特利尔国徽', 'Al signmo de Ataliar')}"><span><b>${t('国家统计办公室', 'Numerofra')}</b><i>${t('阿特利尔联邦共和国官方统计', 'Al numras de Ataliar Federik Republal')}</i></span></a>
<form class="sr" action="calendar.html" role="search"><label for="q">${t('搜索', 'Viski')}</label><input id="q" name="q" placeholder="${t('搜索指标与发布', 'Viski al numras')}" value="${esc(Q.get('q') || '')}"><button aria-label="${t('搜索', 'Viski')}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg></button></form>
<button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div>
<nav aria-label="${t('主菜单', 'Al partas')}"><div class="w">${NAV().map(([k, h, n]) => `<a href="${h}"${k === cur() ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</div></nav></header>
<main id="main">${body}</main>
<footer><div class="w ft"><div><div class="fb"><img src="../nationalicon/nationicon.png" alt=""><b>${t('国家统计办公室', 'Numerofra')}</b></div><p>${t('叙拉古经院巷 96 号，统计大楼', '96, Strada de al Skolra de Talona, Syrakuse')}<br>${t('总机 010 096 0000', 'Distaparlo 010 096 0000')}<br>info@numerofra.at</p></div>
<div><b>${t('主题', 'Al partas')}</b>${Object.entries(S.TOPIC).map(([k, v]) => `<a href="topic.html?t=${k}">${T(v[0])}</a>`).join('')}</div>
<div><b>${t('数据', 'Al numras')}</b><a href="calendar.html">${t('发布日历', 'Al kanas de publiko')}</a><a href="regions.html">${t('各省数据', 'Al kantras')}</a><a href="about.html#lande">${t('兰德政府时期的数据', 'Al numras de al nalgov')}</a></div>
<div><b>${t('关于我们', 'Vira')}</b><a href="about.html#law">${t('独立与问责', 'Librante ko kordante')}</a><a href="about.html#code">${t('统计行为准则', 'Al nordova de vira')}</a><a href="about.html#method">${t('方法与质量', 'Kvemo vira obra')}</a><a href="../index.html">GOV.AT</a></div></div>
<div class="w fl"><span>${t('本办公室依据《统计法》独立发布统计。阿特利尔与沃尔均为虚构。', 'Vira publiko al numras komo al Leksmo de Numras, librik de al Goverkorpa. Ataliar ko Vol esta narvas.')}</span><span><i>Whir nol kron. Whir hald na kron.</i></span></div></footer>`;
}
const spark = (vs) => { if (vs.length < 2) return ''; const lo = Math.min(...vs), hi = Math.max(...vs), r = hi - lo || 1; return `<svg viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#206095" stroke-width="2" points="${vs.map((v, i) => `${(i / (vs.length - 1) * 118 + 1).toFixed(1)},${(28 - (v - lo) / r * 26).toFixed(1)}`).join(' ')}"/></svg>`; };
function chart(rows, id) {
  const bar = id === 'gdp' || id === 'climate', W = 760, H = 260, L = 56, R = 10, Tp = 14, B2 = 34, vs = rows.map((r) => r.v);
  if (!vs.length) return '';
  let lo = Math.min(...vs, bar ? 0 : Infinity), hi = Math.max(...vs, bar ? 0 : -Infinity); if (hi === lo) { hi += 1; lo -= 1; } const pad = (hi - lo) * .1; lo -= pad; hi += pad; if (id === 'earn' || id === 'seek') { lo = Math.floor(lo); hi = Math.ceil(hi); }
  const x = (i) => L + (bar ? (i + 0.5) * (W - L - R) / rows.length : rows.length === 1 ? (W - L - R) / 2 : i * (W - L - R) / (rows.length - 1)), y = (v) => Tp + (hi - v) / (hi - lo) * (H - Tp - B2);
  const ticks = [lo + pad, (lo + hi) / 2, hi - pad].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e3e3e3"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${id === 'earn' || id === 'seek' || id === 'pop' ? num(Math.round(v)) : v.toFixed(1)}</text>`).join('');
  const bw = Math.max(4, Math.min(34, (W - L - R) / rows.length * .6));
  const marks = bar ? rows.map((r, i) => `<rect x="${x(i) - bw / 2}" y="${Math.min(y(r.v), y(0))}" width="${bw}" height="${Math.abs(y(r.v) - y(0))}" fill="${r.v < 0 ? '#b4301a' : '#206095'}"${r.first ? ' opacity=".55"' : ''}><title>${perS(r.p, S.IND[id].f)} ${val(id, r.v)}</title></rect>`).join('') + `<line x1="${L}" x2="${W - R}" y1="${y(0)}" y2="${y(0)}" stroke="#222"/>`
    : `<polyline fill="none" stroke="#206095" stroke-width="2.5" points="${rows.map((r, i) => `${x(i)},${y(r.v)}`).join(' ')}"/>` + rows.map((r, i) => `<circle cx="${x(i)}" cy="${y(r.v)}" r="3.5" fill="#206095"><title>${perS(r.p, S.IND[id].f)} ${val(id, r.v)}</title></circle>`).join('');
  const step = Math.ceil(rows.length / 12), xl = rows.map((r, i) => i % step ? '' : `<text x="${x(i)}" y="${H - 12}" text-anchor="middle">${perS(r.p, S.IND[id].f)}</text>`).join('');
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(T(S.IND[id].n))}">${ticks}${marks}${xl}</svg></div>`;
}
const csv = (id, rows) => 'data:text/csv;charset=utf-8,' + encodeURIComponent(['period,value,released' + (id === 'gdp' ? ',estimate' : ''), ...rows.map((r) => `${r.p.join('-')},${id === 'energy' ? r.v.out + ' outages; ' + r.v.hrs + ' h; ' + r.v.wave + ' cold waves' : r.v},${toA(r.rel).join('-')}${id === 'gdp' ? ',' + (r.first ? 'first' : 'revised') : ''}`)].join('\n'));

/* ---------- 卡片 ---------- */
function card(id) {
  const I = S.IND[id], rows = data(id), last = rows[rows.length - 1];
  if (!last) return `<a class="card" href="${page2(id)}"><span class="n">${T(I.n)}</span><span class="v">—</span><span class="p">${t('尚未发布', 'Ni publikit takana')}</span><span class="nx">${nx(id)}</span></a>`;
  const prev = rows[rows.length - 2];
  let ch = '';
  if (id === 'gdp') ch = last.first ? t('初步估计', 'Premira') : t('修订值', 'Re-skridit');
  else if (id === 'quota') ch = t(`每人每月食物配额；AG ${last.p[0]} 年`, `Al porsa de gara; ${last.p[0]}`);
  else if (id === 'pop') { const d = (last.v / S.LANDE.pop[0][1] - 1) * 100; ch = t(`比 AG 2080 年普查 ${sg(d)}%`, `${sg(d)}% de 2080`); }
  else if (id === 'climate') ch = last.v >= 0 ? t('比常年偏高', 'Mora pra al karimal') : t('比常年偏低', 'Meno pra al karimal');
  else if (id === 'earn') { const k = S.mT(...last.p); ch = k >= 12 ? t(`同比 ${sg(S.earnYoY(k))}%`, `${sg(S.earnYoY(k))}% en un kavora`) : prev ? t(`比上月 ${sg((last.v / prev.v - 1) * 100)}%`, `${sg((last.v / prev.v - 1) * 100)}% de al kama ante`) : ''; }
  else if (prev) { const d = last.v - prev.v; ch = `<span class="${d > 0 ? 'up' : d < 0 ? 'dn' : 'flat'}">${d > 0 ? '▲' : d < 0 ? '▼' : '■'}</span> ${t(`比上期 ${sg(d)}${id === 'seek' ? ' 万人' : ' 个百分点'}`, `${sg(d)} de al numra ante`)}`; }
  return `<a class="card" href="${page2(id)}"><span class="n">${T(I.n)}</span><span class="v">${val(id, last.v)}</span><span class="p">${per(last.p, I.f)}${id === 'earn' ? t('，镑', ', pagals') : id === 'seek' ? '，' + unit(id) : ''}</span><span class="c">${ch}</span>${spark(rows.slice(-12).map((r) => r.v))}<span class="nx">${nx(id)}</span></a>`;
}

/* ---------- 首页 ---------- */
// 配额：今年执行的，以及已经核定、明年 1 月 1 日起执行的
const yNow = () => E.dayToDate(now.day).y;
const qDone = (y) => relAt(S.RULE.quota(y)) <= T0;
function quotaBanner() {
  const y = yNow(), nx2 = qDone(y + 1);
  return `<div class="note"><p><b>${t('基本生活保障配额', 'Al porsas de al vivral')}</b>：${nx2 ? t(`AG ${y + 1} 年配额已于 ${dA(S.RULE.quota(y + 1))} 核定，1 月 1 日起执行，食物每人每月 ${S.quota(y + 1).food} 镑。`, `Vira kavo dekra al porsas de ${y + 1} en ${dA(S.RULE.quota(y + 1))}; olus valga de 1 de Unkama. Gara: ${S.quota(y + 1).food} pagals por un kina en un kama.`) : t(`AG ${y} 年执行中，食物每人每月 ${S.quota(y).food} 镑。AG ${y + 1} 年配额将于 ${dA(S.RULE.quota(y + 1))} 核定。`, `Al porsas de ${y} valga takana; gara: ${S.quota(y).food} pagals por un kina en un kama. Vira kiru dekra al porsas de ${y + 1} en ${dA(S.RULE.quota(y + 1))}.`)} <a href="${page2('quota')}">${t('查看配额表', 'Miri al tabra de al porsas')}</a></p></div>`;
}
function released(n = 6) { return S.calendar(E, now.day - 80, now.day).filter((c) => relAt(c.d) <= T0).reverse().slice(0, n); }
function upcoming(n = 6) { return S.calendar(E, now.day, now.day + 160).filter((c) => relAt(c.d) > T0).slice(0, n); }
const calN = (c) => c.t ? T(c.t) : `${T(S.CAL_N[c.id])}${c.p ? '：' + per(c.p, c.id === 'gdp' ? 'q' : '') : ''}${c.rev ? t('（修订值）', ' (re-skridit)') : ''}`;
const calH = (c) => c.id === 'quota' ? page2('quota') : c.id === 'labour' ? page2('emp') : S.IND[c.id] ? page2(c.id) : c.id === 'census2' ? 'regions.html' : 'about.html#fiscal';
function home() {
  return shell(`<section class="hero"><div class="w"><h1>${t('国家统计，国之根本', 'Al numras verdik esta al fondra de al tara')}</h1><p>${t('国家统计办公室独立编制和发布阿特利尔的人口、经济、劳动、能源与气候统计。每一项都有固定的发布日，发布前不给任何人看，包括行政院。', 'Al Numerofra fara ko publiko, librik, al numras de al melasidons, de al merkatal, de al obra, de al elektra ko de al seiral de Ataliar. Al soma numra avra sev kana de publiko; ante ta kana, ni un kina povu miri olu, anke ni al Goverkonsil.')}</p></div></section>
<div class="w"><section><h2>${t('主要指标', 'Al numras primik')}</h2><div class="kpi">${['cpi', 'gdp', 'emp', 'earn', 'pop', 'climate'].map(card).join('')}</div></section>
${quotaBanner()}<div class="two"><section><h2>${t('最新发布', 'Al publikals rezik')}</h2><ul class="list">${released().map((c) => `<li><a href="${calH(c)}">${calN(c)}</a><p>${T(summary(c.id, c.p, c))}</p><span class="meta">${t('发布于', 'Publikit en')} ${dA(c.d)} 09:30</span></li>`).join('') || `<li>${t('暂无。', 'Ni un.')}</li>`}</ul></section>
<aside class="side"><h2>${t('即将发布', 'Al publikals posta')}</h2><ul>${upcoming().map((c) => `<li><b>${dA(c.d)}</b>${calN(c)}</li>`).join('')}</ul><p><a href="calendar.html">${t('查看发布日历', 'Miri al kanas de publiko')}</a></p></aside></div>
<section><h2>${t('浏览主题', 'Al partas')}</h2><div class="topics">${Object.entries(S.TOPIC).map(([k, v]) => `<a href="topic.html?t=${k}">${T(v[0])}<span>${v[1].map((i) => T(S.IND[i].n)).join(t('、', ', '))}</span></a>`).join('')}<a href="regions.html">${t('各省数据', 'Al kantras')}<span>${t('按省的普查人口与气候', 'Al melasidons ko al seiral de al soma kantra')}</span></a></div></section>
<div class="note"><p>${T(S.LANDE.note)} <a href="about.html#lande">${t('了解更多', 'Lerda mora')}</a></p></div></div>`);
}

/* ---------- 主题 ---------- */
function topic() {
  const k = Q.get('t'), tp = S.TOPIC[k]; if (!tp) { location.replace('index.html'); return ''; }
  return shell(`<div class="w"><p class="crumb"><a href="index.html">${t('首页', 'Mela')}</a> › ${T(tp[0])}</p></div><section class="pg"><div class="w"><h1>${T(tp[0])}</h1></div></section>
<div class="w"><section><div class="kpi">${tp[1].map(card).join('')}</div></section>
<section><h2>${t('最近的发布', 'Al publikals rezik')}</h2><ul class="list">${released(40).filter((c) => tp[1].includes(c.id) || (c.id === 'labour' && k === 'work') || (c.id === 'census2' && k === 'people')).slice(0, 8).map((c) => `<li><a href="${calH(c)}">${calN(c)}</a><p>${T(summary(c.id, c.p, c))}</p><span class="meta">${dA(c.d)}</span></li>`).join('') || `<li>${t('暂无。', 'Ni un.')}</li>`}</ul></section>
${k === 'people' ? `<p><a class="dl" href="regions.html">${t('各省人口', 'Al melasidons de al kantras')}</a></p>` : ''}</div>`, T(tp[0]));
}

/* ---------- 指标 ---------- */
const METHOD = {
  cpi: ['AG 2093 年 1 月起重新编制，以 AG 2092 年 12 月为基期。一篮子商品移除了战时配给品，重新加入进口食品和民用电子产品。基本生活保障配额是免费发放的，不计入物价。', 'Vira kavo re-fara ta gral de Unkama de 2093. Vira ni miri al gara de al belgal mora, ko miri re al gara de lo taras. Al vivral esta sina kosta; vira ni miri olu.'],
  gdp: ['季度结束后约 52 日发布初步估计，三个月后发布修订值。图中颜色较浅的柱是初步估计。', 'Preste 52 kanas posta al fina de al karima, vira publiko un premira; dov kamas posta, vira publiko al numra re-skridit.'],
  emp: ['基本生活保障让每个居民都能维持生活，不必为生存而工作，所以本办公室不统计「失业率」，而统计就业率和登记求职人数。', 'Al vivral dovo al soma melasidon kve olu devu por vivra; dan vira ni miri kvera ni obra, mi kvera obra ko kvera viski obra.'],
  seek: ['登记求职人数来自各市议会，不含只领取基本生活保障、没有求职的人。', 'Al numra venra de al konsils de urba.'],
  earn: ['全职雇员的税前月薪，来自用人单位向税务所报送的工资记录。', 'Al numra venra de al tormas de pagal ke al obrakorpas dovo vi al ofras de fiskal.'],
  quota: ['依照《基本生活保障法》，配额的数量每年由本办公室核定，12 月 13 日公布，次年 1 月 1 日起执行，并刊登在联邦公报上。食物配额按上一年 11 月的消费物价涨幅调整；供暖配额按国家气象厅公布的各省常年月平均气温计算。配额不因工作收入减少，也不得以任何理由削减。', 'Komo al Leksmo de Vivralte, vira dekra al porsas en al soma kavora, en 13 de Dedovkama; olus valga de 1 de Unkama de al kavora posta, ko ver publiko en Folia Leksik. Al porsa de gara kamba komo al kostamonta de Deunkama; al porsa de termoservo venra de al termanta egal de al kantras, de al Meteorofra. Ni un kina povu prena al porsas por un kvelo.'],
  pop: ['AG 2093 年普查的标准时点是 6 月 1 日。各省年龄与家庭结构将于 AG 2094 年 3 月 13 日发布。', 'Al kana de al kinanumral de 2093 esta 1 de Sekkama.'],
  climate: ['由国家气象厅的每日观测汇总：各城镇日平均气温取最高与最低的平均，按省平均后再求全国平均。常年值为国家气象厅公布的同月平均。', 'Vira prena al numras de al Meteorofra de al soma kana, ko fara al termanta egal de al kantras ko de Ataliar.'],
  energy: ['停电来自全国事件记录（大停电与局部停电），时长按实际起止计算；寒潮、地震、磁暴同样取自全国事件记录。预警按「省·日」计数。', 'Vira prena al numras de al arkiva de al Goverkorpa de al elektromerkals, al fromatorvas, al tremtaras ko al magtorvas.'],
};
function series() {
  const id = Q.get('s'), I = S.IND[id]; if (!I) { location.replace('index.html'); return ''; }
  const rows = data(id), last = rows[rows.length - 1], tp = S.TOPIC[I.topic], r = S.nextRelease(id, E, now);
  const head = `<div class="w"><p class="crumb"><a href="index.html">${t('首页', 'Mela')}</a> › <a href="topic.html?t=${I.topic}">${T(tp[0])}</a> › ${T(I.n)}</p></div><section class="pg"><div class="w"><h1>${T(I.n)}</h1><p class="lead">${T(I.d)}</p><small>${t('发布机构：国家统计办公室', 'Numerofra')}${r ? ' · ' + nx(id) : ''}</small></div></section>`;
  let body = '';
  if (id === 'quota') {
    const y = yNow(), ys = [y, ...(qDone(y + 1) ? [y + 1] : [])], sel = Math.min(Math.max(+Q.get('y') || ys[ys.length - 1], 2093), ys[ys.length - 1]), q = S.quota(sel);
    const row = (a, b) => `<tr><th>${a}</th><td>${b}</td></tr>`;
    body = `<div class="tabs">${rows.slice().reverse().map((x) => `<a href="series.html?s=quota&y=${x.p[0]}"${x.p[0] === sel ? ' aria-current="page"' : ''}>AG ${x.p[0]}${x.p[0] === y ? t('（执行中）', ' (takana)') : x.p[0] > y ? t('（已核定）', ' (dekrit)') : ''}</a>`).join('')}</div>
<p>${T(summary('quota', [sel]))}</p><p class="meta">${t('核定于', 'Dekrit en')} ${dA(S.RULE.quota(sel))} · ${t(`执行期 AG ${sel} 年 1 月 1 日至 12 月 26 日`, `Valga de 1 de Unkama vi 26 de Dedovkama de ${sel}`)}</p>
<section><h2>${t('配额', 'Al porsas')}</h2><table><tbody>
${row(t('食物', 'Gara'), t(`每人每月 ${q.food} 镑；未行冠礼年龄者 ${q.child} 镑。可在任何食品店使用。`, `${q.food} pagals por un kina en un kama; ${q.child} pagals por un avika. Ena povu servo ko olu en al soma mela ke dovo gara.`))}
${row(t('用电', 'Elektro'), t(`每户每月 ${q.elec} 千瓦时，另按户内人数每人 ${q.per} 千瓦时。`, `${q.elec} kWh por un dorva en un kama, ko ${q.per} kWh mora por al soma kina en al dorva.`))}
${row(t('供暖', 'Termoservo'), t(`每户按 ${q.area} 平方米计；当月常年平均气温每低于 ${q.base}°C 一度，每平方米每日 ${q.k} 千瓦时。各省各月见下表。`, `Vira prena ${q.area} m² por un dorva. Por al soma grad ke al termanta egal de al kama esta meno pra ${q.base}°C, ${q.k} kWh por un m² en un kana.`))}
${row(t('住所', 'Mela'), t(`一人 ${q.room1} 平方米，每多一人加 ${q.roomN} 平方米，冬季室内不低于 ${q.temp}°C。没有住所的，由市议会安排。`, `${q.room1} m² por un kina, ko ${q.roomN} m² mora por al soma kina altrik; en al froma, ni meno pra ${q.temp}°C en al domra. Si ena ni avra un domra, al konsil de urba dovo un vi ena.`))}
</tbody></table></section>
<section><h2>${t('各省供暖配额（每户每月，千瓦时）', 'Al porsa de termoservo de al kantras (kWh por un dorva en un kama)')}</h2><div class="sc"><table><thead><tr><th>${t('省', 'Kantra')}</th>${MON.map((m, i) => `<th class="r">${t(`${i + 1}月`, m.slice(0, 3))}</th>`).join('')}<th class="r">${t('全年', 'Kavora')}</th></tr></thead><tbody>
${Object.entries(NORM).map(([p, ts]) => [p, ts.map((x) => S.heat(q, x))]).sort((a, b) => b[1].reduce((u, v) => u + v, 0) - a[1].reduce((u, v) => u + v, 0)).map(([p, hs]) => `<tr><td>${pv(p)}</td>${hs.map((h) => `<td class="r">${h ? num(h) : '—'}</td>`).join('')}<td class="r"><b>${num(hs.reduce((u, v) => u + v, 0))}</b></td></tr>`).join('')}</tbody></table></div></section>
<section><h2>${t('历年食物配额', 'Al porsa de gara de al kavoras')}</h2><table><thead><tr><th>${t('年份', 'Kavora')}</th><th class="r">${t('成人', 'Alkiv')}</th><th class="r">${t('未行冠礼', 'Avika')}</th><th class="r">${t('调整依据', 'Kvelo')}</th><th>${t('核定日期', 'Kana de dekral')}</th></tr></thead><tbody>${rows.slice().reverse().map((x) => { const qq = S.quota(x.p[0]); return `<tr><td>AG ${x.p[0]}</td><td class="r">${qq.food}</td><td class="r">${qq.child}</td><td class="r">${qq.idx === null ? t('临时核定', 'Por ta kara') : '+' + qq.idx.toFixed(1) + '%'}</td><td>${dA(S.RULE.quota(x.p[0]))}</td></tr>`; }).join('')}</tbody></table></section>`;
  } else if (id === 'energy') {
    const pr = prov('energy'), wl = LIVE.warn || {};
    body = `<section><h2>${t('各月', 'Al kamas')}</h2><div class="sc"><table><thead><tr><th>${t('月份', 'Kama')}</th><th class="r">${t('停电次数', 'Elektromerkals')}</th><th class="r">${t('停电时长（小时）', 'Kaoras')}</th><th class="r">${t('寒潮', 'Fromatorvas')}</th><th class="r">${t('地震', 'Tremtaras')}</th><th class="r">${t('磁暴', 'Magtorvas')}</th><th class="r">${t('红色预警（省·日）', 'Preklamals ruda')}</th><th class="r">${t('橙色预警（省·日）', 'Preklamals orva')}</th></tr></thead><tbody>
${[...rows.map((x) => ({ ...x, pv: 0 })), ...(pr && !rows.some((x) => key(x.p) === key(pr.p)) ? [{ p: pr.p, v: pr.o, pv: 1 }] : [])].reverse().map((x) => { const w = wl[key(x.p)]?.lv || []; return `<tr${x.pv ? ' class="prov"' : ''}><td>${per(x.p)}${x.pv ? t('（本月至今，临时）', ' (ta kama, ni fina)') : ''}</td><td class="r">${x.v.out}</td><td class="r">${x.v.hrs}</td><td class="r">${x.v.wave}</td><td class="r">${x.v.quake}${x.v.quake ? ` (${x.v.qmax})` : ''}</td><td class="r">${x.v.storm}</td><td class="r">${w[4] || 0}</td><td class="r">${w[3] || 0}</td></tr>`; }).join('')}</tbody></table></div></section>`;
  } else if (id === 'climate') {
    const pr = prov('climate'), show = last ? LIVE.climate[key(last.p)] : null;
    body = `${last ? `<div class="big"><span class="v">${val(id, last.v)}</span><span class="c">${per(last.p)}<br>${T(summary('climate', last.p))}</span></div>` : `<div class="note"><p>${t('第一期气候月报尚未发布。', 'Al seiral de al kama primik ni esta publikit takana.')} ${nx(id)}</p></div>`}
${pr && (!last || key(last.p) !== key(pr.p)) ? `<div class="note w2"><p>${t(`本月至今（${pr.o.days} 日，临时数据）：全国平均气温 ${pr.o.t.toFixed(1)}°C，比常年同月${pr.o.a >= 0 ? '偏高' : '偏低'} ${Math.abs(pr.o.a).toFixed(1)}°C。正式数字在下月 3 日发布。`, `Ta kama (${pr.o.days} kanas, ni fina): al termanta egal esta ${pr.o.t.toFixed(1)}°C, ${Math.abs(pr.o.a).toFixed(1)}°C ${pr.o.a >= 0 ? 'mora' : 'meno'} pra al karimal. Vira publiko al numra verdik en 3 de al kama posta.`)}</p></div>` : ''}
${rows.length ? chart(rows, id) : ''}
${(show || pr) ? `<section><h2>${t('各省', 'Al kantras')}${show ? '' : t('（本月至今，临时）', ' (ni fina)')}</h2><div class="sc"><table><thead><tr><th>${t('省', 'Kantra')}</th><th class="r">${t('平均气温', 'Termanta egal')}</th><th class="r">${t('距平', 'Ko al karimal')}</th></tr></thead><tbody>${Object.entries((show || pr.o).prov).sort((a, b) => b[1][1] - a[1][1]).map(([p, v]) => `<tr><td>${pv(p)}</td><td class="r">${v[0].toFixed(1)}°C</td><td class="r ${v[1] > 0 ? 'up' : v[1] < 0 ? 'dn' : ''}">${sg(v[1])}°C</td></tr>`).join('')}</tbody></table></div></section>` : ''}`;
  } else {
    const prev = rows[rows.length - 2];
    body = `${last ? `<div class="big"><span class="v">${val(id, last.v)}</span><span class="c">${per(last.p, I.f)}${id === 'gdp' ? `（${last.first ? t('初步估计', 'premira') : t('修订值', 're-skridit')}）` : ''}<br>${id === 'pop' ? T(summary('pop', last.p)) : prev ? `${t('上期', 'Al numra ante')}：${valU(id, prev.v)}` : ''}</span></div>` : `<div class="note"><p>${t('尚未发布。', 'Ni publikit takana.')} ${nx(id)}</p></div>`}
${id === 'pop' ? `<section><h2>${t('历次普查', 'Al kinanumrals')}</h2><table><thead><tr><th>${t('年份', 'Kavora')}</th><th class="r">${t('常住人口', 'Melasidons')}</th><th>${t('说明', 'Kvelo')}</th></tr></thead><tbody>${S.LANDE.pop.map(([y, v, n]) => `<tr><td>AG ${y}</td><td class="r">${num(v)}</td><td>${T(n)}</td></tr>`).join('')}<tr><td>AG 2083–2092</td><td class="r">—</td><td>${t('兰德政府时期，未经核实，不予发布', 'Al nalgov; vira ni kavo miri olu, ko ni publiko olu')}</td></tr>${rows.map((x) => `<tr><td>AG ${x.p[0]}</td><td class="r">${num(x.v)}</td><td>${x.p[0] === 2093 ? t('普查，第一批结果', 'Kinanumral') : t('年中估计', 'Premira')}</td></tr>`).join('')}</tbody></table></section>`
      : `${chart(rows, id)}<section><h2>${t('数据表', 'Al tabra')}</h2><div class="sc"><table><thead><tr><th>${t('期', 'Kara')}</th><th class="r">${T(I.n)}${I.u ? ` (${esc(unit(id))})` : ''}</th>${id === 'gdp' ? `<th>${t('估计', 'Premira')}</th>` : ''}<th>${t('发布日期', 'Kana de publiko')}</th></tr></thead><tbody>${rows.slice().reverse().map((x) => `<tr><td>${per(x.p, I.f)}</td><td class="r">${val(id, x.v)}</td>${id === 'gdp' ? `<td>${x.first ? t('初步估计', 'Premira') : t(`修订值（初步估计 ${sg(x.firstV)}%）`, `Re-skridit (premira ${sg(x.firstV)}%)`)}</td>` : ''}<td>${dA(toA(x.rel))}</td></tr>`).join('')}</tbody></table></div><p style="margin-top:14px"><a class="dl" href="${csv(id, rows)}" download="numerofra-${id}.csv">${t('下载数据（CSV）', 'Prena al tabra (CSV)')}</a></p></section>`}`;
  }
  const lande = ['cpi', 'gdp', 'emp', 'seek', 'earn', 'pop'].includes(id) ? `<div class="note"><p>${t('兰德政府时期（AG 2083–2092）的同类数字未经核实，不予发布。', 'Al numras de al nalgov de 2083 vi 2092 ni esta miri; vira ni publiko olus.')} <a href="about.html#lande">${t('为什么', 'Por kvelo')}</a></p></div>` : '';
  return shell(`${head}<div class="w">${body}<section><h2>${t('方法说明', 'Kvemo vira fara')}</h2><p>${T(METHOD[id])}</p>${lande}</section></div>`, T(I.n));
}

/* ---------- 发布日历 ---------- */
function calendar() {
  const q = (Q.get('q') || '').trim().toLowerCase(), view = Q.get('v') === 'past' ? 'past' : 'up';
  let l = view === 'past' ? S.calendar(E, now.day - 130, now.day).filter((c) => relAt(c.d) <= T0).reverse() : S.calendar(E, now.day, now.day + 200).filter((c) => relAt(c.d) > T0);
  if (q) l = [...S.calendar(E, now.day - 130, now.day + 200)].filter((c) => (calN(c) + ' ' + T(S.CAL_N[c.id] || c.t || '')).toLowerCase().includes(q));
  return shell(`<section class="pg"><div class="w"><h1>${t('发布日历', 'Al kanas de publiko')}</h1><p class="lead">${t('所有统计都在发布日 09:30 同时公开。发布前，本办公室不向任何人提供，包括行政院和各部。', 'Vira publiko al soma numra en sev kana, en al 09:30. Ante, vira ni dovo olu vi un kina, anke ni vi al Goverkonsil ko al ofras.')}</p></div></section>
<div class="w"><section>${q ? `<p>${t(`「${esc(q)}」的结果`, `Al resultis de "${esc(q)}"`)}</p>` : `<div class="tabs"><a href="calendar.html"${view === 'up' ? ' aria-current="page"' : ''}>${t('即将发布', 'Posta')}</a><a href="calendar.html?v=past"${view === 'past' ? ' aria-current="page"' : ''}>${t('已发布', 'Publikit')}</a></div>`}
<ul class="cal">${l.map((c) => { const done = relAt(c.d) <= T0; return `<li class="${done ? 'past' : ''}"><time>${dA(c.d)}</time><div><a href="${calH(c)}">${calN(c)}</a>${done ? `<span class="tag">${t('已发布', 'Publikit')}</span><br><span class="meta">${T(summary(c.id, c.p, c))}</span>` : ''}</div></li>`; }).join('') || `<li><span></span><span>${t('没有找到。', 'Vira ni viski un.')}</span></li>`}</ul></section></div>`, t('发布日历', 'Al kanas de publiko'));
}

/* ---------- 各省 ---------- */
function regions() {
  const cl = data('climate'), lc = cl.length ? LIVE.climate[key(cl[cl.length - 1].p)] : null;
  return shell(`<section class="pg"><div class="w"><h1>${t('各省数据', 'Al kantras')}</h1><p class="lead">${t('41 个联邦省和叙拉古特别行政区的普查人口与气候。', 'Al melasidons ko al seiral de al 41 kantras ko de Syrakuse.')}</p><small>${t('AG 2093 年普查第一批结果，标准时点 6 月 1 日。各省年龄与家庭结构将于 AG 2094 年 3 月 13 日发布。', 'Al kinanumral de 2093, 1 de Sekkama.')}</small></div></section>
<div class="w"><section><div class="sc"><table><thead><tr><th>${t('省', 'Kantra')}</th><th class="r">${t('常住人口', 'Melasidons')}</th><th class="r">${t('占全国', 'Parta')}</th><th class="r">${t('城镇', 'Urbas')}</th><th>${t('最大城镇', 'Al urba supra')}</th>${lc ? `<th class="r">${t('气温距平', 'Ko al karimal')} · ${per(cl[cl.length - 1].p)}</th>` : ''}</tr></thead><tbody>
${CEN.prov.map((p) => { const big = p.towns.slice().sort((a, b) => b[2] - a[2])[0], c = lc?.prov[p.zh]; return `<tr><td><details><summary>${pv(p.zh)}</summary><table><tbody>${p.towns.slice().sort((a, b) => b[2] - a[2]).map((x) => `<tr><td>${at ? x[1] : x[0]}</td><td class="r">${num(x[2])}</td></tr>`).join('')}<tr><td>${t('荒野与传统聚落', 'Al vildra ko al melas velkarik')}</td><td class="r">${num(p.rural)}</td></tr></tbody></table></details></td><td class="r">${num(p.pop)}</td><td class="r">${(p.pop / CEN.total * 100).toFixed(1)}%</td><td class="r">${p.towns.length}</td><td>${at ? big[1] : big[0]}</td>${lc ? `<td class="r">${c ? sg(c[1]) + '°C' : '—'}</td>` : ''}</tr>`; }).join('')}
<tr><th>${t('全国', 'Ataliar')}</th><th class="r">${num(CEN.total)}</th><th class="r">100%</th><th class="r">${CEN.prov.reduce((a, p) => a + p.towns.length, 0)}</th><th></th>${lc ? `<th class="r">${sg(lc.a)}°C</th>` : ''}</tr></tbody></table></div></section></div>`, t('各省数据', 'Al kantras'));
}

/* ---------- 关于我们 ---------- */
function about() {
  return shell(`<section class="pg"><div class="w"><h1>${t('关于我们', 'Vira')}</h1><p class="lead">${t('国家统计办公室是阿特利尔联邦共和国的官方统计机构，依法独立于行政院。', 'Al Numerofra esta al ofra de numras de Ataliar Federik Republal; olu esta librik de al Goverkonsil komo al leksmo.')}</p></div></section>
<div class="w"><section id="law"><h2>${t('独立与问责', 'Librante ko kordante')}</h2><p>${t('本办公室在 AG 2092 年 12 月 16 日联邦共和国成立当天，依据《统计法》设立。统计长由国家议会任命，任期七年，不得连任；本办公室向国家议会报告工作，不受行政院和各部指挥。统计的内容、方法和发布时间由本办公室自己决定。', 'Vira kavo naksa en 16 de Dedovkama de 2092, komo al Leksmo de Numras. Al Parlamkamra dekra al kina supra de vira por 7 kavoras. Vira parlo vi al Parlamkamra; al Goverkonsil ko al ofras ni nordaro vira. Vira dekra sola kve vira miri, kve vira fara, ko kven vira publiko.')}</p></section>
<section id="code"><h2>${t('统计行为准则', 'Al nordova de vira')}</h2><ol><li>${t('每一项统计都有提前公布的发布日，按时发布。', 'Al soma numra avra un kana de publiko; vira publiko olu en ta kana.')}</li><li>${t('发布前不向任何人提供，包括行政院、各部和议员。', 'Ante al kana, vira ni dovo olu vi un kina, anke ni vi al Goverkonsil, al ofras ko al Parlamkamra.')}</li><li>${t('所有人同时看到同样的数字。', 'Al soma kina miri al numras egal en al kara egal.')}</li><li>${t('修订公开说明，旧的数字保留可查。', 'Si vira re-skrida un numra, vira parlo olu, ko al numra ante perma.')}</li><li>${t('个人的回答只用于统计，不交给任何机关。', 'Kve un kina respo esta sola por al numras; vira ni dovo olu vi un ofra.')}</li></ol></section>
<section id="lande"><h2>${t('兰德政府时期的数据', 'Al numras de al nalgov')}</h2><p>${T(S.LANDE.note)}</p><p>${t('目前核实并发布的只有 AG 2080 年人口普查（共和国时期完成，原始表册保存完整）。其余年份的物价、增长、就业和人口数字，本办公室既不发布，也不估算。核实工作还在进行，核实一项发布一项。', 'Takana, vira kavo miri sola al kinanumral de 2080. Vira ni publiko al altrik numras de al nalgov, ko ni fara premiras. Vira kasta miri; ven vira miri un, vira publiko olu.')}</p></section>
<section id="method"><h2>${t('方法与质量', 'Kvemo vira obra')}</h2><p>${t('经济与劳动统计来自调查、税务所的工资记录和各市议会的登记；气候与能源统计直接取自国家气象厅的每日观测和全国事件记录，每小时更新，月报在次月固定日子发布。', 'Al numras de al merkatal ko de al obra venra de al kverido, de al tormas de pagal ko de al konsils de urba. Al numras de al seiral ko de al elektra venra de al Meteorofra ko de al arkiva de al Goverkorpa.')}</p><p>${Object.keys(S.IND).map((k) => `<a href="${page2(k)}">${T(S.IND[k].n)}</a>`).join(' · ')}</p></section>
<section id="fiscal"><h2>${t('财政收支透明度报告', 'Al pagal de fiskal de al Goverkorpa')}</h2><p>${t('依照《阿特利尔国家基本法》，本办公室每年公布《财政收支透明度报告》，列明各项税收的数额与去向。首份报告（AG 2093 财政年度）将于 AG 2094 年 6 月 13 日发布。', 'Komo al Leksmo de Fondra, vira publiko en al soma kavora al torma de al pagal de fiskal de al Goverkorpa. Al torma primik (al kavora 2093) kiru venra en 13 de Sekkama de 2094.')}</p></section>
<section id="contact"><h2>${t('联系我们', 'Parlo ko vira')}</h2><dl class="kv"><dt>${t('地址', 'Mela')}</dt><dd>${t('叙拉古经院巷 96 号，统计大楼', '96, Strada de al Skolra de Talona, Syrakuse')}</dd><dt>${t('总机', 'Distaparlo')}</dt><dd>010 096 0000</dd><dt>${t('数据咨询', 'Al numras')}</dt><dd>info@numerofra.at</dd><dt>${t('媒体', 'Al publikals')}</dt><dd>media@numerofra.at</dd></dl></section></div>`, t('关于我们', 'Vira'));
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; app.innerHTML = { home, topic, series, calendar, regions, about }[page](); scrollTo(0, y); }
app.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b?.dataset.a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); render(); } });
render();
if (location.hash) $(location.hash)?.scrollIntoView();
