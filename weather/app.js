import * as E from './engine.js?v=tpugyn';
import * as SK from './sky.js?v=tpugyn';
import * as FL from './fields.js?v=tpugyn';
import { GUIDE } from './guide.js?v=tpugyn';
import * as K from './quake.js?v=tpugyn';
import { D, DIR, WX, COL, HZ, IMP, LIK, DO, DOS, SND, FX, MON, ST } from './i18n.js?v=tpugyn';

const $ = (q, r = document) => r.querySelector(q), page = document.body.dataset.page, app = $('#app');
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
const J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
let mode = ['zh', 'at', 'both'].includes(store.get('met-lang')) ? store.get('met-lang') : 'at';
const bi = (p) => !p[1] || p[0] === p[1] ? `<span>${p[0]}</span>` : `<span class="bi"><span class="zh">${p[0]}</span> <span class="at">${p[1]}</span></span>`;
const t = (k) => bi(D[k]), plain = (p) => mode === 'at' ? String(p[1] || p[0]) : String(p[0]);
const sep = () => mode === 'at' ? ', ' : '，';
const setMode = () => { document.body.className = mode === 'both' ? 'both' : 'only-' + mode; };
setMode();
app.innerHTML = `<p class="wrap sec">${t('load')}</p>`;

const [B, MP, script, fc0, WD, RDJ, WL] = await Promise.all([J('data/base.json?v=tpugyn'), J('data/map.json?v=tpugyn'), J('data/script.json', []), J('data/forecast.json', {}), J('data/world.json?v=tpugyn'), page === 'roads' ? J('data/roads.json?v=tpugyn') : { e: [], r: [] }, page === 'warnings' ? J('data/warnings-log.json', []) : []]);
E.prepare(B);
const worker = new Worker('worker.js?v=tpugyn', { type: 'module' }), wait = new Map();
let wid = 0, onFrame = null;
worker.postMessage({ base: { W: B.W, H: B.H, x0: B.x0, y0: B.y0, st: B.st, S: B.S, T: B.T, P: B.P, L: B.L, A: B.A, c: B.c } });
worker.onmessage = ({ data: m }) => { if ('frame' in m) onFrame?.(m); else { wait.get(m.id)?.(m.r); wait.delete(m.id); } };
const ask = (o) => new Promise((ok) => { const id = ++wid; wait.set(id, ok); worker.postMessage({ ...o, id, script }); });

let now = E.volNow(Date.now());
// 服务器还没来得及发布时，用同一个引擎在本机算出今天的预报
const FC = fc0.day === now.day ? fc0 : await ask({ kind: 'issue', day: now.day });
const CN = B.c.map((c) => c[0]), par = new URLSearchParams(location.search);
const nameIx = (v) => { v = (v || '').trim().toLowerCase(); return B.c.findIndex((c) => c[0] === v || c[1].toLowerCase() === v); };
const st = { c: [nameIx(par.get('c')), nameIx(store.get('met-city')), CN.indexOf('叙拉古')].find((i) => i >= 0), d: 0, wd: 0, w: -1, lay: 0, md: 0, hz: '', rg: 0 };
const q0 = B.c.map((c) => E.site(B, c[4], c[5], c[8], c[9])), opt = { issue: FC.day, script };

/* ---------- 小工具 ---------- */
const m = (n) => String(n).replace('-', '−'), pad = (n) => String(n).padStart(2, '0');
const dshort = (n) => { const a = E.dayToDate(now.day + n); return [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`]; };
const dn = (n) => n === 0 ? D.today : n === 1 ? D.tomorrow : dshort(n);
const dfull = (a) => [`AG ${a.y} 年 ${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}, ${a.y}`];
const cname = (i) => [B.c[i][0], B.c[i][1]], LATP = {};
MP.p.forEach((p) => { LATP[p[0]] = p[1]; });
const pname = (n) => [n, LATP[n] || LATP[n + '省'] || n];
const wnd = (dir, lv) => [`${DIR[dir][0]}风 ${lv} 级`, `Verna ${DIR[dir][1]}, ${lv} gral`];
const WC = [['#F0F3F6', '#fff', '#C9D6E1', '#4A6073'], ['#79B8F0', '#4C9BE8', '#1F5FA3', '#10202E'], ['#F5CB45', '#FFD91A', '#A88400', '#14202B'], ['#F28C38', '#FF8A1F', '#B4560B', '#14202B'], ['#D2333A', '#E0252E', '#8E1219', '#FFFFFF']];
const HI = {
  wind: 'M2 9h12a3 3 0 1 0-3-3M2 14h17a3 3 0 1 1-3 3M2 19h8', snow: 'M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M9 3.5l3 3 3-3M9 20.5l3-3 3 3', cold: 'M10 14V5a2 2 0 1 1 4 0v9a5 5 0 1 1-4 0ZM18 4v6M18 10l-2-2M18 10l2-2', heat: 'M10 14V5a2 2 0 1 1 4 0v9a5 5 0 1 1-4 0ZM18 10V4M18 4l-2 2M18 4l2 2',
  rain: 'M6 13a4 4 0 0 1 1-8 6 6 0 0 1 11 0 4 4 0 0 1 1 8M9 16l-2 5M14 16l-2 5M19 16l-2 5', thunder: 'M13 2 5 13h6l-2 9 9-12h-6l1-8Z', dust: 'M2 8c4-4 8 4 12 0s6 0 8 0M2 14c4-4 8 4 12 0s6 0 8 0M5 20h.01M11 20h.01M17 20h.01', fog: 'M3 6h18M5 11h14M3 16h18M8 21h8', ice: 'M7 4c0 3 4 3 4 6s-4 3-4 6 4 3 4 5M14 4c0 3 4 3 4 6s-4 3-4 6 4 3 4 5',
};
const hi = (h, c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HI[h]}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const wn = (w) => [COL[w.l][0] + HZ[w.h][0], `${HZ[w.h][1]} ${COL[w.l][1]}`];
FC.w.forEach((w, id) => { w.id = id; });
const act = (d) => FC.w.filter((w) => w.d === d), top = (d) => act(d).reduce((a, w) => w.l > (a?.l || 0) ? w : a, null);
const cityW = (i, d) => { const o = {}; for (const w of act(d)) if (E.inside(w.p, B.c[i][4], B.c[i][5]) && (!o[w.h] || o[w.h].l < w.l)) o[w.h] = w; return Object.values(o).sort((a, b) => b.l - a.l); };
const CL = 'M14 34a9 9 0 0 1 0-18 12 12 0 0 1 23-1 9.5 9.5 0 0 1-1 19Z', CS = 'M16 40a8 8 0 0 1 0-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1-1 17Z', CU = 'M14 28a8 8 0 0 1 0-16 11 11 0 0 1 21-1 8.5 8.5 0 0 1 0 17Z';
function icon(w, size, night, dark) {
  const g = dark ? '#E6EEF5' : '#7F97AC', b = dark ? '#A3C2DE' : '#2F76A8', mo = dark ? '#E6EEF5' : '#5C72A0', Y = '#F2B632';
  const f = (d, c) => `<path d="${d}" fill="${c}"/>`, s = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`, fl = (x) => s(`M${x} 34v8M${x - 4} 38h8`, b);
  const k = {
    s: () => night ? f('M31 8a17 17 0 1 0 9 25A15 15 0 0 1 31 8Z', mo) : f('M24 14a10 10 0 1 0 .01 0Z', Y) + s('M24 4v4M24 40v4M4 24h4M40 24h4M10 10l3 3M35 35l3 3M38 10l-3 3M13 35l-3 3', Y),
    p: () => f('M17 8a9 9 0 1 0 .01 0Z', night ? mo : Y) + f(CS, g), c: () => f(CL, g), d: () => f(CU, g) + s('M20 34l-2 5M30 34l-2 5', b), r: () => f(CU, g) + s('M16 33l-3 9M25 33l-3 9M34 33l-3 9', b), h: () => f(CU, g) + s('M26 31l-6 7h7l-4 7', Y),
    t: () => f(CU, g) + s('M17 33l-3 9', b) + fl(31), l: () => f(CU, g) + fl(24), n: () => f(CU, g) + fl(13) + fl(25) + fl(37), f: () => s('M8 14h32M12 22h24M8 30h32M16 38h16', g), u: () => s('M6 16c8-8 14 8 22 0s10 0 14 0M6 28c8-8 14 8 22 0s10 0 14 0M12 39h.01M24 39h.01M36 39h.01', '#B98A45'),
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="${plain(WX[w])}">${k[w]()}</svg>`;
}
const TB = [[-30, '#3A3F8C', '#fff'], [-20, '#3F5FA8', '#fff'], [-10, '#6C9CCB', '#0D2C45'], [0, '#B4D5E8', '#0D2C45'], [10, '#EEE7B8', '#0D2C45'], [20, '#F4C46A', '#0D2C45'], [30, '#E58A45', '#0D2C45'], [99, '#B93A2E', '#fff']], tc = (v) => TB.find((b) => v < b[0]);
const RB = [[10, '#fff', '<10%'], [30, '#C6DEEE', '10–30%'], [60, '#7DB2D6', '30–60%'], [101, '#2B659B', '>60%']], VB = [[3, '#fff', '0–2'], [5, '#B9DAD8', '3–4'], [7, '#5FAEAB', '5–6'], [99, '#E5B93E', '7+']];
function sun(la, n) { // 轴倾角 25°，一天 28 小时。0 是极夜，1 是极昼
  const r = Math.PI / 180, dec = -25 * Math.cos(2 * Math.PI * (E.phase(now.day + n + .5) + .027)) * r, c = (Math.sin(-.0145) - Math.sin(la * r) * Math.sin(dec)) / (Math.cos(la * r) * Math.cos(dec));
  if (c >= 1) return 0;
  if (c <= -1) return 1;
  const h = Math.acos(c) / Math.PI * 14;
  return [14 - h, 14 + h];
}
const hm = (h) => { const x = Math.round(h * 60); return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
const isNight = (la, n, h) => { const s = sun(la, n); return s === 0 || (s !== 1 && (h < s[0] || h > s[1])); };
const at = (i, tm) => E.now(E.moment(B, tm, opt), q0[i]);
const X = (x) => ((x - 150) / 23.6).toFixed(2) + '%', Yp = (y) => ((y + 50) / 13.72).toFixed(2) + '%';
const cities = (col) => B.c.map((c) => `<div class="cy ${E.KEYC.includes(c[0]) ? '' : c[7] || c[2] === c[0] + '省' ? 'l2' : 'l3'}" style="left:${X(c[4])};top:${Yp(c[5])}${col ? ';color:' + col : ''}">${plain([c[0], c[1]])}</div>`).join('');

const TITLE0 = document.title;
const wy = (x) => ({ 积雪: 'nevora', 横风: 'vernatorva', 沙尘: 'dunatorva', 大雾: 'nebra', 严寒: 'froma', 暴雨: 'lavra', 结冰: 'grima', 吹雪: 'nevoratorva', 清雪: 'nevora' })[x] || '';
/* ---------- 外框 ---------- */
function shell(body) {
  const nav = [['forecast', [['home', 'index.html', 'forecast']]], ['warnings', [['warnings', 'warnings.html', 'warnings']]], ['gmap', [['radar', 'radar.html', 'radar'], ['satellite', 'satellite.html', 'satN'], ['chart', 'pressure.html', 'chartN']]], ['gobs', [['observations', 'observations.html', 'obsN'], ['history', 'history.html', 'history']]], ['gtrip', [['roads', 'roads.html', 'roadN'], ['marine', 'marine.html', 'seaN'], ['mountain', 'mountain.html', 'hillN']]], ['gearth', [['quakes', 'earthquakes.html', 'quakeN'], ['aurora', 'aurora.html', 'auN'], ['tides', 'tides.html', 'tiN']]], ['long', [['long', 'long-range.html', 'long']]]], grp = nav.find((g) => g[1].some((z) => z[0] === page)), tw = top(0), n = new Set(act(0).map((w) => w.h)).size;
  if (page !== 'home') document.title = mode === 'at' ? `${D[grp[1].find((z) => z[0] === page)[2]][1]} - Meteorofra de Ataliar` : TITLE0;
  return `<div class="top"><div class="wrap"><a href="../index.html">GOV.AT</a><span class="inl" id="clk"></span><div class="lang" role="group" aria-label="${plain(['语言', 'Parlal'])}">${[['zh', '中文'], ['both', plain(['对照', 'Dov'])], ['at', 'Ataliar']].map(([k, x]) => `<button data-a="lang" data-v="${k}" aria-pressed="${mode === k}">${x}</button>`).join('')}</div></div></div>
<header><div class="wrap head"><a class="brand" href="index.html"><img src="logo.svg" alt=""><span><span class="en">ATALIAR <b>METEOROFRA</b></span>${mode === 'at' ? '' : '<span class="cn">阿特利尔国家气象厅</span>'}</span></a><label class="find sm">${t('find')}<input id="find" list="cty" placeholder="${plain(D.city)}"></label><datalist id="cty">${B.c.map((c) => `<option value="${plain([c[0], c[1]])}">`).join('')}</datalist></div>
<nav aria-label="${plain(['主导航', 'Al veras'])}"><div class="wrap">${nav.map((g) => `<a href="${g[1][0][1]}"${g === grp ? ' aria-current="true"' : ''}>${t(g[0])}</a>`).join('')}</div></nav>${grp && grp[1].length > 1 ? `<div class="sub"><div class="wrap">${grp[1].map(([k, h, x]) => `<a class="inl" href="${h}"${page === k ? ' aria-current="page"' : ''}>${t(x)}</a>`).join('')}</div></div>` : ''}</header>
<main>${tw && page !== 'warnings' ? `<a class="ban inl" href="warnings.html" style="background:${WC[tw.l][0]};color:${WC[tw.l][3]}"><span class="wrap"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3 22 21H2ZM12 10v5M12 17.8v.2"/></svg>${bi([`${n} ${D.cnt[0]}${wn(tw)[0]}`, `${n} ${D.cnt[1]} ${wn(tw)[1]}`])}</span></a>` : ''}${quakeBan()}${stormBan()}${body}</main>
<footer><div class="wrap"><div class="x"><img src="logo.svg" alt=""><div><b style="color:#fff;font-size:18px">${t('org')}</b><div style="font-size:14px;font-style:italic">Whir nol kron. Whir hald na kron.</div></div></div><div class="sm"><div><a href="text/${mode === 'zh' ? 'zh' : 'index'}.html" style="color:#fff">${t('textv')}</a></div><div>${t('law')}</div><div>${t('fic')}</div></div></div></footer>`;
}
function clock() {
  const n = E.volNow(Date.now()), el = $('#clk');
  if (n.day !== now.day) { location.reload(); return; }
  now = n;
  if (el) { const h = `${pad(Math.floor(n.hour))}:${pad(Math.floor(n.hour * 60 % 60))}`; el.innerHTML = bi([`${dfull(n)[0]} ${h}`, dfull(n)[1] + (mode === 'at' ? ' ' + h : '')]); }
}

/* ---------- 首页 ---------- */
function regionText(r, d) {
  const ix = B.c.map((c, i) => i).filter((i) => B.c[i][3] === r), F = ix.map((i) => FC.f[i][d]), tally = {};
  F.forEach((e) => { tally[e[2]] = (tally[e[2]] || 0) + 1; });
  const k = Object.entries(tally).sort((a, b) => b[1] - a[1]), a = k[0][0], wetK = k.find((z) => 'drhtln'.includes(z[0]) && z[0] !== a && z[1] > ix.length * .12)?.[0];
  const his = F.map((e) => e[0]).sort((x, y) => x - y), p = (z) => m(his[Math.floor((his.length - 1) * z)]);
  const w = ix.reduce((x, y) => FC.f[y][d][5] > FC.f[x][d][5] ? y : x), cold = ix.reduce((x, y) => FC.f[y][d][1] < FC.f[x][d][1] ? y : x), we = FC.f[w][d], lo = m(FC.f[cold][d][1]);
  return [`大部${WX[a][0]}${wetK ? `，部分地方有${WX[wetK][0].replace('中雨', '雨')}` : ''}。白天最高 ${p(.1)} 至 ${p(.9)}°C，夜间最低 ${lo}°C，在${B.c[cold][0]}。${we[5] >= 5 ? `${B.c[w][0]}一带吹${DIR[we[4]][0]}风，${we[5]} 级。` : '风不大。'}`,
    `${WX[a][1]}${wetK ? ', ko ' + WX[wetK][1].toLowerCase() : ''}. Termanta de ankana ${p(.1)} vi ${p(.9)}°C, de nokra ${lo}°C en ${B.c[cold][1]}. Verna ${DIR[we[4]][1]} ${we[5]} gral en ${B.c[w][1]}.`];
}
function bulletins() {
  const p = now.m + now.d / 26, y = E.jetYear(now.m < 4 ? now.y - 1 : now.y), s = y > 1.05 ? ['偏强', 'forte'] : y < .95 ? ['偏弱', 'lev'] : ['正常', 'egal'];
  const saw = p < 3 || p >= 11 ? [`急流在西海岸上空，强度${s[0]}。西北洋面的气旋会继续向西部移动。`, `Al verna roka esta su al maro de vespa, ko sev forsa esta ${s[1]}. Al torvas en al maro de norkvespa kiru trava mora vi al kantras de vespa.`] : p < 5 ? ['急流正在向北退去，气旋越来越少，天气慢慢放晴。', 'Al verna roka kasta retra vi norka; al torvas devra mora meno, ko al seira devra klara lev.'] : p < 8.5 ? ['急流停在北方高纬，西海岸进入平静的季节。', 'Al verna roka merka en al norka dista, ko al maro de vespa entra en un karima kalmik.'] : p < 9.7 ? ['高空的风开始转向，急流准备南下。', 'Al verna de al seira supra kasta kamba sev rumba, ko al verna roka prepara por deskra vi suda.'] : ['急流已经南下，西海岸风力增大，气温下降。冬天要来了。', 'Al verna roka kasova deskra vi suda; al verna de al maro de vespa devra mora forte, ko al termanta falda. Al froma kasta venra.'];
  return [['saw', saw], ['aur', auroraText()], ['tide', tideText()], ['quake', quakeText()], ['wild', ['出城之后没有路灯，也没有信号灯。出发前请查看沿途天气，遇险时找到求救桩，按下按钮，留在原地。', 'Posta ena sorta de al urba, ni un luminal ko ni un lumva de vera esta. Ante ena trava, miri al seiral su al soma vera, doru; si ena avra un trumbal, viski un klamek, palmi al palmal, ko perma kepa ena esta.']]];
}
function waveStrip() {
  const w = E.waveStage(script, q0[st.c], now.t);
  if (!w || q0[st.c].lat < 30) return '';
  const mild = !w.e.tail && q0[st.c].lon < -133, steps = mild ? ST.map((x, i) => i === 1 ? [x[0], ['风转向西北，气温下降。', 'Al verna kamba vi norkvespa, ko al termanta falda.']] : i === 2 ? [['风雨', 'Lavratorva'], ['沿海以雨为主，山里和内陆是暴雪。', 'Kepa al maro esta, al lavra esta supra; en al gorkas ko en al tara dista de maro, nevoratorva.']] : i === 3 ? [['放晴', 'Seira klara'], ['雨停风小，夜里会结冰。', 'Al lavra merka ko al verna devra lev; en nokra, al akva kiru devra grima.']] : x) : ST;
  const big = w.e.tail, n = (x) => { const d = Math.floor(x), a = E.dayToDate(d), h = pad(Math.floor((x - d) * 28)); return bi([`${a.m} 月 ${a.d} 日 ${h} 时`, `${a.d} de ${MON[a.m - 1]}`]); };
  return `<section class="wrap sec col"><h2>${t('wave')}</h2><div class="mu inl">${bi([`${B.c[st.c][0]}，${w.e.name}`, B.c[st.c][1]])}</div><ol class="wv">${steps.map(([a, b], i) => `<li class="${i === w.stage ? 'on' : i < w.stage ? 'past' : ''}"${i === w.stage ? ' aria-current="step"' : ''}><b>${bi(a)}</b><small>${n(w.at[i])}</small>${i === w.stage ? `<p>${bi(i === 4 && big ? ['冷空气仍然盘踞，气温回升得很慢，还看不到往年的暖意。', 'Al froma perma.'] : b)}</p>` : ''}</li>`).join('')}</ol></section>`;
}
function home() {
  const c = B.c[st.c], F = FC.f[st.c], o = at(st.c, now.t), s = sun(c[6], 0), ws = cityW(st.c, 0), pm = Math.max(...c[9], 10);
  document.title = plain([`${c[0]}天气 - 阿特利尔国家气象厅`, `Seiral de ${c[1]} - Meteorofra de Ataliar`]);
  const hrs = [];
  for (let h = 0; h < 28; h += 2) { const z = at(st.c, now.day + st.d + h / 28); hrs.push({ h, z, b: tc(z.T), p: E.popOf(z, st.d + h / 28) }); }
  const tr = (k, f) => `<tr><th scope="row">${t(k)}</th>${hrs.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`;
  return shell(`<section class="hero"><div class="wrap"><h1>${bi(cname(st.c))}</h1><div class="s inl">${bi(pname(c[2]))}${sep()}${bi(dshort(0))}</div><div class="t"><b>${m(Math.round(o.T))}°</b>${icon(o.ic, 88, isNight(c[6], 0, now.hour), true)}</div><div class="w inl"><div>${bi(WX[o.ic])}</div><div>${bi(wnd(o.dir, o.lv))}</div></div><div class="s inl">${s === 0 ? bi(['极夜，全天没有日出', 'Nokra perana']) : s === 1 ? bi(['极昼，全天没有日落', 'Ankana perana']) : `${t('rise')} ${hm(s[0])}${sep()}${t('set')} ${hm(s[1])}`}</div>${ws.map((w) => `<a class="tag inl" href="warnings.html#w${w.id}" style="background:${WC[w.l][0]};color:${WC[w.l][3]}">${bi([wn(w)[0] + '预警', wn(w)[1]])}</a>`).join('')}</div></section>
<section class="grey"><div class="wrap" style="padding-top:32px;padding-bottom:56px"><div class="scroll"><div class="days">${F.map((e, i) => `<button class="day" data-a="d" data-v="${i}" aria-pressed="${st.d === i}"><b class="sm">${bi(dn(i))}</b>${icon(e[2], 52)}<span class="hl">${m(e[0])}° <span>${m(e[1])}°</span></span><small class="sm">${bi(wnd(e[4], e[5]))}</small></button>`).join('')}</div></div>
<div class="scroll" tabindex="0"><table class="hrs"><tbody>${tr('time', (x) => `<b>${pad(x.h)}:00</b>`)}${tr('weather', (x) => icon(x.z.ic, 36, isNight(c[6], st.d, x.h)))}${tr('temp', (x) => `<span class="tc" style="background:${x.b[1]};color:${x.b[2]}">${m(Math.round(x.z.T))}°</span>`)}${tr('pop', (x) => x.p + '%')}${tr('wind', (x) => `<span class="wd"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="transform:rotate(${x.z.dir * 45 + 180}deg)"><path d="M8 1 13 14 8 11 3 14Z" fill="#0D2C45"/></svg>${x.z.lv}</span>`)}</tbody></table></div></div></section>
${waveStrip()}<section><div class="wrap sec col"><h2>${t('regions')}</h2><div class="bul">${['west', 'high', 'east'].map((k, r) => `<div><h3>${t(k)}</h3><dl>${[0, 1].map((d) => `<div><dt class="inl">${bi(dn(d))}</dt><dd>${bi(regionText(r, d))}</dd></div>`).join('')}</dl></div>`).join('')}</div></div></section>
<section class="grey"><div class="wrap sec"><h2>${bi([`${c[0]}的${D.climate[0]}`, `${D.climate[1]} de ${c[1]}`])}</h2><div class="mu inl">${t('clsub')}</div><div class="scroll"><div class="mon">${c[8].map((v, i) => `<div><b>${m(Math.round(v))}°</b><div class="br">${Math.round(c[9][i])}<i style="height:${Math.round(c[9][i] / pm * 120)}px;background:${i + 1 === now.m ? '#F28C38' : '#2B659B'}"></i></div><span class="sm">${bi([i + 1 + ' 月', MON[i]])}</span></div>`).join('')}</div></div></div></section>
<section class="wrap sec col"><h2>${t('bull')}</h2><div class="bul">${bulletins().map(([k, x]) => `<div><h3>${{ quake: 1, aur: 1, tide: 1 }[k] ? `<a href="${{ quake: 'earthquakes', aur: 'aurora', tide: 'tides' }[k]}.html">${t(k)}</a>` : t(k)}</h3><p>${bi(x)}</p></div>`).join('')}</div></section>`);
}

/* ---------- 地图缩放 ---------- */
const Z = {}, zbtn = () => `<div class="zb">${[['in', 'zin', 'M12 5v14M5 12h14'], ['out', 'zout', 'M5 12h14'], ['re', 'zre', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5']].map(([k, n, p]) => `<button data-z="${k}" aria-label="${plain(D[n])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('')}</div>`;
const mapbox = (id, inner, cls = '', style = '') => `<div class="mapbox ${cls}" id="${id}" style="${style}"><div class="zl">${inner}</div>${zbtn()}</div>`;
let dragged = false;
function zoomable(box) {
  const s = Z[box.id] ||= { z: 1, x: 0, y: 0 }, layer = $('.zl', box), pts = new Map(), mx = box.id === 'mq' ? 30 : 10;
  let start = null, armed = false;
  const apply = () => {
    s.z = Math.min(mx, Math.max(1, s.z)); const f = layer.offsetWidth / box.clientWidth || 1; s.x = Math.min(0, Math.max(1 - s.z * f, s.x)); s.y = Math.min(0, Math.max(1 - s.z, s.y));
    layer.style.transform = `translate(${s.x * 100 / f}%, ${s.y * 100}%) scale(${s.z})`;
    box.style.setProperty('--z', s.z); box.style.touchAction = s.z > 1 ? 'none' : 'pan-y'; box.classList.toggle('z2', s.z >= 1.7); box.classList.toggle('z3', s.z >= 3.2); box.classList.toggle('z4', s.z >= 7); box.classList.toggle('zoomed', s.z > 1);
  };
  const at = (e) => { const b = box.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; };
  const zoom = (f, p = [.5, .5]) => { const z = Math.min(mx, Math.max(1, s.z * f)), k = z / s.z; s.x = p[0] - (p[0] - s.x) * k; s.y = p[1] - (p[1] - s.y) * k; s.z = z; apply(); };
  box.addEventListener('click', (e) => { const k = e.target.closest('[data-z]')?.dataset.z; if (!k) return; if (k === 're') { s.z = 1; s.x = s.y = 0; apply(); } else zoom(k === 'in' ? 1.7 : 1 / 1.7); });
  box.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) zoom(2, at(e)); });
  box.addEventListener('wheel', (e) => { if (!armed && !e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), at(e)); }, { passive: false });
  box.addEventListener('pointerleave', () => { if (!pts.size) armed = false; });
  box.addEventListener('pointerdown', (e) => { if (e.target.closest('.zb')) return; armed = true; dragged = false; pts.set(e.pointerId, at(e)); start = null; });
  box.addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = at(e), o = pts.get(e.pointerId);
    if (pts.size === 1) {
      start ||= o;
      if (!dragged && (s.z > 1 || layer.offsetWidth > box.clientWidth + 2) && Math.hypot(p[0] - start[0], p[1] - start[1]) * box.clientWidth > 6) { dragged = true; box.setPointerCapture(e.pointerId); }
      if (dragged) { s.x += p[0] - o[0]; s.y += p[1] - o[1]; apply(); }
      if (dragged || s.z === 1) pts.set(e.pointerId, p);
    } else if (pts.size === 2) {
      const q = [...pts].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(o[0] - q[0], o[1] - q[1]), d1 = Math.hypot(p[0] - q[0], p[1] - q[1]);
      dragged = true; pts.set(e.pointerId, p);
      if (d0 > .01) zoom(d1 / d0, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
    }
  });
  for (const n of ['pointerup', 'pointercancel']) box.addEventListener(n, (e) => { pts.delete(e.pointerId); start = null; });
  box.addEventListener('click', (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
  apply();
}
const bindZoom = (root = document) => root.querySelectorAll('.mapbox').forEach(zoomable);

/* ---------- 预警 ---------- */
const baseMap = (inner) => `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${plain(D.hw)}"><path d="${MP.nb}" fill="#E2E6E6"/><path d="${MP.land}" fill="#F7F6F0"/><path d="${MP.border}" fill="none" stroke="#C6C8C0" stroke-width="1.5"/><path d="${MP.river}" fill="#B9D3E4"/><path d="${MP.trunk}" fill="none" stroke="#C9B98F" stroke-width="4"/><path d="${MP.land}" fill="none" stroke="#8C9BA6" stroke-width="2"/>${inner}</svg>`;
const pd = (r) => 'M' + r.map((z) => z.join(',')).join(' ') + 'Z';
function wBody(w) {
  const a = dshort(w.sp[0]), z = dshort(w.sp[1]), span = w.sp[0] === w.sp[1] ? [a[0] + '全天', a[1]] : [`${a[0]}至 ${z[0]}`, `${a[1]} vi ${z[1]}`], ci = w.ci.map((i) => B.c[i][0]).join('、');
  const num = { cold: [`最低气温 ${m(w.lo)}°C。`, `Termanta ${m(w.lo)}°C.`], heat: [`最高气温 ${m(w.hi)}°C。`, `Termanta ${m(w.hi)}°C.`], wind: [`最大风力 ${w.lv} 级。`, `Verna ${w.lv} gral.`], rain: [`一天约 ${w.mm} 毫米。`, `Lavra ${w.mm} mm.`], snow: [`积雪约 ${w.cm} 厘米。`, `Nevora ${w.cm} cm.`] }[w.h] || ['', ''];
  return `<div><b>${bi(span)}</b><span>${bi([`${w.pr.join('、')}。城市有${ci}${w.nc > w.ci.length ? `等 ${w.nc} 座。` : '。'}`, w.ci.map((i) => B.c[i][1]).join(', ')])}</span><span>${bi([num[0] + FX[w.h][w.im], num[1]])}</span><span class="mu">${bi([`影响${IMP[w.im][0]}，可能性${LIK[w.lk][0]}`, `${D.imp[1]} ${IMP[w.im][1]}, porvanta ${LIK[w.lk][1]}`])}</span><div><b>${t('todo')}</b></div><span>${bi(DO[w.l])}</span></div>`;
}
const place = (w) => w.pr.length === 1 ? plain(pname(w.pr[0])) : w.pr.length === 2 ? w.pr.map((p) => plain(pname(p))).join(plain(['、', ', '])) : plain(D[['west', 'high', 'east'][w.r]]);
function warnings() {
  const day = act(st.wd), hs = E.HAZ.map((h) => ({ h, w: day.filter((w) => w.h === h).sort((a, b) => b.l - a.l || b.nc - a.nc) })).filter((g) => g.w.length).sort((a, b) => b.w[0].l - a.w[0].l || b.w[0].nc - a.w[0].nc);
  if (st.hz && !hs.some((g) => g.h === st.hz)) st.hz = '';
  const wa = st.hz ? day.filter((w) => w.h === st.hz) : day, sel = wa.find((w) => w.id === st.w) || hs.find((g) => !st.hz || g.h === st.hz)?.w[0], L4 = [1, 2, 3, 4];
  const main = new Set(hs.flatMap((g) => g.w.filter((w) => w.l === g.w[0].l).slice(0, st.hz ? 9 : 1)));
  const std = [[HZ.wind, plain(['6 级', '6 gral']), plain(['7 级', '7 gral']), plain(['8 级', '8 gral']), plain(['10 级', '10 gral'])], [['暴雪，每天', HZ.snow[1]], plain(['4 厘米', '4 cm']), plain(['8 厘米', '8 cm']), plain(['15 厘米', '15 cm']), plain(['30 厘米', '30 cm'])], [['暴雨，每天', HZ.rain[1]], plain(['40 毫米', '40 mm']), plain(['70 毫米', '70 mm']), plain(['110 毫米', '110 mm']), plain(['160 毫米', '160 mm'])], [HZ.heat, '27°', '30°', '34°', '38°'],
    ...[['5', '−4°', '−8°', '−14°', '−22°'], ['−5', '−14°', '−18°', '−23°', '−30°'], ['−15', '−24°', '−28°', '−32°', '−38°'], ['−25', '−33°', '−36°', '−40°', '−45°']].map(([a, ...v]) => [[`低温，1 月均温 ${a}°`, `${HZ.cold[1]}, Unkama ${a}°`], ...v])];
  return shell(`<section class="wrap sec col"><h2>${t('hw')}</h2>
<div class="scroll"><div class="wd7">${FC.f[0].map((_, i) => { const x = top(i), s = st.wd === i ? '#0D2C45' : '#DCE5EC'; return `<button data-a="wd" data-v="${i}" aria-pressed="${st.wd === i}" style="border-color:${x ? WC[x.l][0] : '#DCE5EC'} ${s} ${s}"><b class="sm">${bi(dn(i))}</b><small class="sm">${x ? bi([D.max[0] + COL[x.l][0], `${D.max[1]} ${COL[x.l][1]}`]) : t('noneT')}</small></button>`; }).join('')}</div></div>
<div class="btns inl">${hs.length ? [['', D.all, 0], ...hs.map((g) => [g.h, HZ[g.h], g.w[0].l])].map(([h, n, l]) => `<button class="btn chipb" data-a="hz" data-v="${h}" aria-pressed="${(st.hz || '') === h}">${h ? `<i style="background:${WC[l][0]}">${hi(h, WC[l][3])}</i>` : ''}${plain(n)}</button>`).join('') : ''}</div>
<div class="cols">${mapbox('mw', `${baseMap(`<g opacity=".66">${[...wa].sort((a, b) => a.l - b.l).map((w) => `<path data-a="w" data-v="${w.id}" d="${pd(w.p)}" fill="${WC[w.l][1]}" stroke="${WC[w.l][2]}" style="stroke-width:calc(3px / var(--z, 1));cursor:pointer" stroke-linejoin="round"/>`).join('')}</g>${sel ? `<path d="${pd(sel.p)}" fill="none" stroke="#0D2C45" style="stroke-width:calc(7px / var(--z, 1));pointer-events:none" stroke-linejoin="round"/>` : ''}`)}${cities()}${wa.map((w) => `<button class="pin ${main.has(w) || w === sel ? '' : 'l2'}" data-a="w" data-v="${w.id}" aria-label="${plain(wn(w))}" style="left:${X(w.pin[0])};top:${Yp(w.pin[1])};background:${WC[w.l][0]};border-color:${w === sel ? '#0D2C45' : '#fff'}">${hi(w.h, WC[w.l][3])}</button>`).join('')}`, 'stick')}
<div class="wl">${st.wd === 0 ? otherWarn() : ''}${hs.filter((g) => !st.hz || g.h === st.hz).map((g) => { const x = g.w[0], on = sel?.h === g.h; return `<div class="wi" style="border-color:${on ? '#0D2C45' : WC[x.l][0]}"><button class="inl" data-a="w" data-v="${x.id}" aria-expanded="${on}" style="background:${WC[x.l][0]};color:${WC[x.l][3]}">${hi(g.h, WC[x.l][3])}<span>${bi(HZ[g.h])} <small>${plain([`最高${COL[x.l][0]}`, `${D.max[1]} ${COL[x.l][1]}`])}</small></span></button>${on ? `${g.w.length > 1 ? `<div class="wr">${g.w.map((w) => `<button data-a="w" data-v="${w.id}" aria-pressed="${w === sel}"><i style="background:${WC[w.l][0]};color:${WC[w.l][3]}">${plain(COL[w.l])}</i>${place(w)}</button>`).join('')}</div>` : ''}${wBody(sel)}` : ''}</div>`; }).join('') || `<div class="grey" style="padding:16px;font-size:18px">${t('none')}</div>`}</div></div></section>
${guideSec(sel?.h)}<section class="grey"><div class="wrap sec col"><h2>${t('grade')}</h2><div class="cols" style="gap:32px 48px"><div style="flex:1 1 420px;min-width:0"><table class="mtx"><thead><tr><th style="width:74px;text-align:left" class="sm mu">${t('lik')}</th>${L4.map((i) => `<th scope="col" class="sm">${bi(IMP[i])}</th>`).join('')}</tr></thead><tbody>${[3, 2, 1, 0].map((l) => `<tr><th scope="row" class="sm">${bi(LIK[l])}</th>${L4.map((i) => { const v = E.MATRIX[i][l]; return `<td class="c sm" style="background:${v ? WC[v][0] : '#fff'};color:${WC[v][3]};${sel && sel.im === i && sel.lk === l ? 'border-color:#0D2C45' : ''}">${v ? bi(COL[v]) : t('no')}</td>`; }).join('')}</tr>`).join('')}</tbody><tfoot><tr><td></td><td colspan="4" class="mu sm">${t('imp')}</td></tr></tfoot></table>${sel ? `<div class="mu inl">${t('sel')}</div>` : ''}</div>
<div style="flex:1 1 480px;min-width:0"><table class="tb sm"><thead><tr><th></th><th>${t('act')}</th><th>${t('send')}</th></tr></thead><tbody>${L4.map((l) => `<tr><td style="width:84px"><span class="chip" style="background:${WC[l][0]};color:${WC[l][3]}">${bi(COL[l])}</span></td><td>${bi(DOS[l])}</td><td>${bi(SND[l])}</td></tr>`).join('')}</tbody></table></div></div>
<h3>${t('std')}</h3><div class="scroll"><table class="tb sm"><thead><tr><th></th>${L4.map((i) => `<th>${bi(IMP[i])}</th>`).join('')}</tr></thead><tbody>${std.map(([n, ...v]) => `<tr><th scope="row">${bi(n)}</th>${v.map((x) => `<td style="white-space:nowrap">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mu">${t('coldnote')}</p></div></section>${logSec()}`);
}

/* ---------- 雷达与天气图 ---------- */
const FR = Array.from({ length: 37 }, (_, i) => i - 6), R = { k: 0, play: !matchMedia('(prefers-reduced-motion: reduce)').matches, f: new Map(), t0: 0, hold: 0, gen: 0, iv: 0 };
const RC = [[120, 170, 215], [79, 139, 208], [46, 108, 190], [52, 160, 110], [240, 205, 70], [240, 140, 50], [215, 60, 60]], SC = [[150, 160, 185], [180, 188, 208], [206, 212, 226], [228, 231, 240], [246, 246, 252], [255, 255, 255], [255, 255, 255]];
const TH = [.3, .6, 1.2, 2.5, 4.2, 6.5, 9].map((v) => Math.log(v / .22) / 3.5), band = (f) => { let i = 0; while (i < 7 && f >= TH[i]) i++; return i; };
const rgb = (c) => `rgb(${c})`, ramp = (cols) => `linear-gradient(90deg,${cols.map((c, i) => `${rgb(c)} ${i / 7 * 100}% ${(i + 1) / 7 * 100}%`).join(',')})`;
function radar() {
  return shell(`<section class="dark"><div class="wrap sec col" style="gap:20px"><div class="row"><div><h2>${t('hr')}</h2><div id="rl" class="inl" style="color:#C9DCEC"></div></div><div><div class="rc" id="rc"></div><div class="rk inl" id="rk"></div></div></div>
${mapbox('mr', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.nb}" fill="#1B3B57"/><path d="${MP.land}" fill="#274B6B"/><path d="${MP.border}" fill="none" stroke="#3C6384" stroke-width="1.5"/><path d="${MP.land}" fill="none" stroke="#86A6C2" stroke-width="2"/></svg><canvas id="rv" width="944" height="549" role="img" aria-label="${plain(D.hr)}"></canvas>${cities('#fff')}`, 'full')}
<div class="bars" id="rb" aria-hidden="true"></div><div class="ctl"><button class="btn inl" id="rp" data-a="play"></button><input id="rs" type="range" min="-6" max="30" value="0" aria-label="${plain(D.time)}"></div>
<div class="row inl" style="justify-content:flex-start;gap:12px;font-size:15px">${t('rain')}<span style="width:180px;height:14px;background:${ramp(RC)}"></span><span style="width:12px"></span>${t('snow')}<span style="width:120px;height:14px;background:${ramp(SC)}"></span></div></div></section>
<section class="grey"><div class="wrap sec col" id="wm"></div></section>`);
}
function wmap() {
  const el = $('#wm');
  if (!el) return;
  const L = st.lay, val = (e) => L === 0 ? e[0] : L === 1 ? e[3] : e[5], S = [TB, RB, VB][L], col = (v) => S.find((b) => v < b[0])[1];
  const avg = MP.p.map((p) => { const ix = B.c.map((c, i) => i).filter((i) => B.c[i][2] === p[0]); return ix.reduce((s, i) => s + val(FC.f[i][st.md]), 0) / (ix.length || 1); });
  const keys = ['叙拉古', '温尔斯特', '米斯特', '图尔梅克', '伊斯克莫'];
  el.innerHTML = `<div class="row"><h2>${t('map')}</h2><div class="btns sm">${['temp', 'rainT', 'windT'].map((k, i) => `<button class="btn" data-a="lay" data-v="${i}" aria-pressed="${L === i}">${t(k)}</button>`).join('')}</div></div>
${mapbox('mm', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.nb}" fill="#E3E9EE"/>${MP.p.map((p, i) => `<path d="${p[3]}" fill="${col(avg[i])}" stroke="#fff" stroke-width="1.5"/>`).join('')}<path d="${MP.land}" fill="none" stroke="#0D2C45" stroke-width="2.5"/></svg>${B.c.map((c, i) => [c, i]).map(([c, i]) => { const v = val(FC.f[i][st.md]); return `<button class="pk ${i === st.c ? 'on' : keys.includes(c[0]) ? '' : c[7] ? 'po' : c[2] === c[0] + '省' ? 'l2' : 'l3'}" data-a="city" data-v="${i}" style="left:${X(c[4])};top:${Yp(c[5])}"><b>${L === 0 ? m(v) + '°' : L === 1 ? v + '%' : v}</b><span>${plain([c[0], c[1]])}</span></button>`; }).join('')}`, 'full', 'background:#D6E4EE')}
<div class="row"><label style="flex:1 1 320px;display:flex;gap:16px;align-items:center;font-weight:700;white-space:nowrap"><span class="inl" id="mdl">${bi(dn(st.md))}</span><input type="range" id="md" min="0" max="6" value="${st.md}" style="flex:1;min-width:0;height:44px;accent-color:#0D2C45"></label><div class="leg">${S.map((b, i) => `<div><i style="background:${b[1]}"></i>${L ? b[2] : i === 0 ? `&lt;${m(b[0])}°` : i === S.length - 1 ? `&gt;${m(S[i - 1][0])}°` : `${m(S[i - 1][0])} – ${m(b[0])}°`}</div>`).join('')}</div></div>`;
}
const CW = 472, CH = 274;
function frameCanvas(k) {
  const g = R.f.get(k);
  if (!g || g.cv) return g?.cv;
  const c = document.createElement('canvas'), W = 236, H = 138;
  c.width = CW; c.height = CH;
  const x = c.getContext('2d'), im = x.createImageData(CW, CH);
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const gx = Math.min(W - 1.001, Math.max(0, (i + .5) / 2 - .5)), gy = Math.min(H - 1.001, Math.max(0, (j + .5) / CH * 137.2 - .5)), a = gx | 0, b = gy | 0, u = gx - a, v = gy - b, p = b * W + a;
    const f = (A) => (A[p] * (1 - u) + A[p + 1] * u) * (1 - v) + (A[p + W] * (1 - u) + A[p + W + 1] * u) * v, n = band(f(g.mm));
    if (!n) continue;
    const col = (f(g.sn) < .8 ? SC : RC)[n - 1], o = (j * CW + i) * 4;
    im.data[o] = col[0]; im.data[o + 1] = col[1]; im.data[o + 2] = col[2]; im.data[o + 3] = 225;
  }
  x.putImageData(im, 0, 0);
  g.cv = c;
  return c;
}
const rtime = (k) => { const tt = R.t0 + k / 28 + 1e-6, d = Math.floor(tt) - now.day, h = Math.floor((tt - Math.floor(tt)) * 28), s = pad(h) + ':00'; return [(d === 0 ? '' : d === 1 ? '明天 ' : d === -1 ? '昨天 ' : dshort(d)[0] + ' ') + s, (d === 0 ? '' : d === 1 ? 'Postkana ' : d === -1 ? 'Antekana ' : dshort(d)[1] + ' ') + s]; };
let bars = [];
function paint() {
  const cv = $('#rv');
  if (!cv) return;
  const x = cv.getContext('2d'), f = frameCanvas(R.k);
  x.clearRect(0, 0, cv.width, cv.height);
  if (f) x.drawImage(f, 0, 0, cv.width, cv.height);
  $('#rc').textContent = plain(rtime(R.k));
  $('#rk').innerHTML = f ? t(R.k < 0 ? 'past' : R.k === 0 ? 'now' : 'pred') : t('load');
  $('#rs').value = R.k;
  $('#rp').innerHTML = t(R.play ? 'stop' : 'play');
  $('#rb').innerHTML = bars.map((b, i) => `<i style="height:${4 + b.n * 9}px;background:${b.n ? rgb((b.sn ? SC : RC)[b.n - 1]) : '#35536B'};opacity:${FR[i] === R.k ? 1 : .6}"></i>`).join('');
}
function nowcast() {
  bars = FR.map((k) => { const o = E.now(E.moment(B, R.t0 + k / 28, { issue: R.t0, script }), q0[st.c]); return { n: band(o.f), sn: o.T < .8 }; });
  const a = bars[6].n > 0, e = bars.findIndex((b, j) => j > 6 && (b.n > 0) !== a), when = e < 0 ? null : rtime(FR[e]), cn = cname(st.c), w = bars[a || e < 0 ? 6 : e].sn ? ['雪', 'nevora'] : ['雨', 'lavra'];
  $('#rl').innerHTML = bi(a ? [`${cn[0]}：现在有${w[0]}，${when ? when[0] + ' 前后停' : '会一直下'}`, `${cn[1]}: ${w[1]} kasta falda takara${when ? ', ko kiru merka proksim ' + when[1] : ', ko kiru perma'}`] : [`${cn[0]}：${when ? `${when[0]} 前后开始下${w[0]}` : '未来一天没有雨雪'}`, `${cn[1]}: ${when ? `${w[1]} kiru falda proksim ${when[1]}` : 'en al kana posta, ni lavra ko ni nevora kiru falda'}`]);
}
function startRadar() {
  if (!R.gen) {
    R.gen = 1; R.t0 = Math.floor(now.t * 28) / 28;
    onFrame = (g) => { R.f.set(g.frame, g); if (g.frame === R.k) paint(); };
    worker.postMessage({ kind: 'radar', t: R.t0, script, gen: R.gen, frames: [0, ...FR.filter((k) => k > 0), ...FR.filter((k) => k < 0)] });
    R.iv = setInterval(() => { if (!R.play) return; if (R.k >= 30) { if (R.hold++ > 5 && R.f.has(-6)) { R.k = -6; R.hold = 0; } else return; } else if (R.f.has(R.k + 1)) R.k++; else return; paint(); }, 230);
  }
  nowcast(); paint(); wmap(); bindZoom();
}

/* ---------- 长期预报 ---------- */
let LR = null;
const CF = [['低', 'meno', '#C9D6E1', '#12283B'], ['中', 'egal', '#7DB2D6', '#0D2C45'], ['高', 'mora', '#0D2C45', '#fff']], confOf = (o) => { const a = (Math.max(...o.t) * 1.4 + Math.max(...o.p)) / 2.4; return a >= .72 ? 2 : a >= .54 ? 1 : 0; };
const cbadge = (k) => `<span class="cf inl" style="background:${CF[k][2]};color:${CF[k][3]}">${bi([`信心${CF[k][0]}`, `${D.conf[1]} ${CF[k][1]}`])}</span>`;
function longText(o, r, k) {
  const ti = o.t.indexOf(Math.max(...o.t)), pi = o.p.indexOf(Math.max(...o.p)), word = k === 2 ? '很可能' : k === 1 ? '可能' : '略倾向于', cold = o.snow > o.mm * .5, wz = cold ? '雪' : '雨', wa = cold ? 'Nevora' : 'Lavra', an = Math.abs(Math.round(o.an));
  const t1 = [`气温${word}${['低于往年', '接近往年', '高于往年'][ti]}${ti !== 1 && an >= 2 ? `约 ${an} 度` : ''}，最冷的地方约 ${m(o.lo)}°C。`, `Termanta ${['meno pra', 'komo', 'mora pra'][ti]} al karimal, ${m(o.lo)}°C.`], p1 = Math.max(...o.p) < .45 ? [`${wz}的多少还说不准。`, `Vira ni povu parlo verdik kve mora o meno ${wa} kiru venra.`] : [`${wz}${['比往年少', '与往年差不多', '比往年多'][pi]}${o.snow > 6 ? `，累计约 ${Math.round(o.snow / 5) * 5} 厘米` : ''}。`, `${wa} ${['meno', 'egal', 'mora'][pi]}.`];
  const g = o.gale > .65 ? ['有 8 级以上大风。', 'Al verna esta 8 o mora: vernatorva.'] : o.gale > .3 ? ['可能有 8 级以上大风。', 'Porva al verna esta 8 o mora: vernatorva.'] : ['', ''];
  const alt = o.t.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0])[1], al = k < 2 && alt[0] >= .25 ? [`也有 ${Math.round(alt[0] * 100)}% 的可能${['偏冷', '接近往年', '偏暖'][alt[1]]}。`, `Porva ${Math.round(alt[0] * 100)}%: ${['froma', 'egal', 'krasal'][alt[1]]}.`] : ['', ''];
  return [t1, p1, g, al].reduce((x, y) => [x[0] + y[0], `${x[1]} ${y[1]}`.trim()]);
}
function plume() {
  const F = FC.f[st.c], P = F.map((e, d) => { const s = .5 + .3 * d; return { d, q: [-1.28, -.67, 0, .67, 1.28].map((z) => e[0] + z * s), n: LR.norm[d] }; }).concat(LR.plume), W = 1100, H = 360, l = 52, b = 44;
  const all = P.flatMap((p) => [...p.q, p.n]), y0 = Math.floor((Math.min(...all) - 1) / 5) * 5, y1 = Math.ceil((Math.max(...all) + 1) / 5) * 5, x = (d) => l + d / 25 * (W - l - 12), y = (v) => 12 + (y1 - v) / (y1 - y0) * (H - b - 12), st5 = y1 - y0 > 40 ? 10 : 5;
  const area = (a, z) => 'M' + P.map((p) => `${x(p.d).toFixed(1)},${y(p.q[a]).toFixed(1)}`).join(' ') + ' ' + [...P].reverse().map((p) => `${x(p.d).toFixed(1)},${y(p.q[z]).toFixed(1)}`).join(' ') + 'Z', line = (f) => 'M' + P.map((p) => `${x(p.d).toFixed(1)},${y(f(p)).toFixed(1)}`).join(' ');
  const gr = []; for (let v = y0; v <= y1; v += st5) gr.push(v);
  return `<div class="scroll" tabindex="0"><svg class="pl" viewBox="0 0 ${W} ${H}" role="img" aria-label="${plain(D.plume)}">${gr.map((v) => `<path d="M${l} ${y(v)}H${W - 12}" stroke="${v === 0 ? '#8FA6B8' : '#DCE5EC'}" stroke-width="1"/><text x="${l - 10}" y="${y(v) + 5}" text-anchor="end">${m(v)}°</text>`).join('')}<path d="M${x(6.5)} 12V${H - b}" stroke="#8FA6B8" stroke-dasharray="4 4"/><path d="${area(0, 4)}" fill="#CFE1F0"/><path d="${area(1, 3)}" fill="#8DBBDD"/><path d="${line((p) => p.n)}" fill="none" stroke="#B4560B" stroke-width="2" stroke-dasharray="7 5"/><path d="${line((p) => p.q[2])}" fill="none" stroke="#0D2C45" stroke-width="3" stroke-linejoin="round"/>${P.filter((p) => p.d % 4 === 0).map((p) => { const a = E.dayToDate(now.day + p.d); return `<text x="${x(p.d)}" y="${H - 14}" text-anchor="${p.d ? 'middle' : 'start'}">${a.m}/${a.d}</text>`; }).join('')}${P.map((p) => { const a = dshort(p.d)[0]; return `<rect x="${x(p.d) - 20}" y="0" width="40" height="${H - b}" fill="transparent"><title>${a}：最可能 ${m(Math.round(p.q[2]))}°，${m(Math.round(p.q[0]))}° 至 ${m(Math.round(p.q[4]))}°，往年 ${m(Math.round(p.n))}°</title></rect>`; }).join('')}</svg></div>
<div class="lk inl"><span><i style="height:3px;background:#0D2C45"></i>${t('mid')}</span><span><i style="background:#8DBBDD"></i>${t('r50')}</span><span><i style="background:#CFE1F0"></i>${t('r80')}</span><span><i style="height:0;border-top:2px dashed #B4560B"></i>${t('avgT')}</span></div>`;
}
function long() {
  if (!LR) return shell(`<section class="wrap sec col"><h2>${t('long')}</h2><p>${t('load')}</p></section>`);
  const bar = (v, n, cols) => `<div class="tri">${v.map((z, i) => z > 0 ? `<i style="flex:${z};background:${cols[i]}" title="${plain(n[i])} ${Math.round(z * 100)}%"></i>` : '').join('')}</div><div class="trl inl">${v.map((z, i) => `<span><i style="background:${cols[i]}"></i>${plain(n[i])} ${Math.round(z * 100)}%</span>`).join('')}</div>`;
  return shell(`<section class="wrap sec col"><div class="row"><h2>${t('long')}</h2><div class="btns inl">${['west', 'high', 'east'].map((k, i) => `<button class="btn" data-a="rg" data-v="${i}" aria-pressed="${st.rg === i}">${plain(D[k])}</button>`).join('')}</div></div>
${E.LONG.map(([a, z], i) => { const o = LR.reg[st.rg][i], k = confOf(o); return `<article class="lr"><div><h3>${bi([`${dshort(a)[0]}至 ${dshort(z)[0]}`, `${dshort(a)[1]} vi ${dshort(z)[1]}`])}</h3>${cbadge(k)}<p>${bi(longText(o, st.rg, k))}</p></div><div><b class="inl">${t('temp')}</b>${bar(o.t, [D.cold3, D.near3, D.warm3], ['#3F7FC0', '#D5DDE4', '#E58A45'])}<b class="inl">${t('rs')}</b>${bar(o.p, [D.dry3, D.near3, D.wet3], ['#D9B36A', '#D5DDE4', '#2E8C8A'])}</div></article>`; }).join('')}<p class="mu">${t('lnote')}</p></section>
<section class="grey"><div class="wrap sec col"><h2>${bi([B.c[st.c][0] + D.plume[0], `${D.plume[1]}, ${B.c[st.c][1]}`])}</h2>${plume()}</div></section>`);
}
async function loadLong() { LR = null; render(); const c = st.c, r = await ask({ kind: 'long', day: FC.day, city: c }); if (c === st.c) { LR = r; render(); } }

/* ---------- 历史天气 ---------- */
const H = { y: 0, mo: 0, d: 0, rows: null, kept: false };
function history() {
  const sel = (id, n, v, f) => `<select id="${id}" class="btn" style="height:48px">${Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${i + 1 === v ? ' selected' : ''}>${f(i + 1)}</option>`).join('')}</select>`;
  const ord = B.c.map((c, i) => i).sort((a, b) => (b === st.c) - (a === st.c) || B.c[b][7] - B.c[a][7] || B.c[a][3] - B.c[b][3]);
  return shell(`<section class="wrap sec col"><h2>${t('history')}</h2><p class="inl">${t('hdate')}</p><form id="hf" class="btns"><label>AG <input id="hy" class="btn" type="number" value="${H.y}" min="1700" max="${now.y}" style="width:120px;height:48px"></label>${sel('hm', 12, H.mo, (x) => plain([x + ' 月', MON[x - 1]]))}${sel('hd', E.monthLen(H.y, H.mo), H.d, (x) => plain([x + ' 日', x]))}<button class="btn on inl" style="height:48px">${t('show')}</button></form>
${H.rows ? `<h3>${bi(dfull({ y: H.y, m: H.mo, d: H.d }))}</h3><p class="mu inl">${t(H.kept ? 'kept' : 'calc')}</p><div class="scroll"><table class="tb sm"><thead><tr><th>${t('hcity')}</th><th>${t('weather')}</th><th>${t('hl')}</th><th>${t('rainT')}</th><th>${t('wind')}</th></tr></thead><tbody>${ord.map((i) => { const e = H.rows[i]; return `<tr${i === st.c ? ' class="grey" style="font-weight:700"' : ''}><td>${bi(cname(i))}</td><td><span class="wd">${icon(e[2], 32)} ${bi(WX[e[2]])}</span></td><td style="white-space:nowrap">${m(e[0])}° / ${m(e[1])}°</td><td style="white-space:nowrap">${e[4] ? `${plain(D.snow)} ${e[4]} cm` : e[3] ? e[3] + ' mm' : '—'}</td><td>${bi(wnd(e[5], e[6]))}</td></tr>`; }).join('')}</tbody></table></div>` : `<p>${t('load')}</p>`}</section>`);
}
async function loadDay(y, mo, d) {
  const last = E.dayToDate(now.day - 1);
  y = Math.max(1700, y || last.y); d = Math.min(d, E.monthLen(y, mo));
  if (E.dateToDay(y, mo, d) >= now.day) { y = last.y; mo = last.m; d = last.d; }
  Object.assign(H, { y, mo, d, rows: null });
  render();
  const a = y >= 2093 ? await J(`data/archive/${y}/${pad(mo)}-${pad(d)}.json`, null) : null;
  H.kept = !!a;
  H.rows = a ? a.c : await ask({ kind: 'arch', day: E.dateToDay(y, mo, d) });
  window.history.replaceState(null, '', `?d=${y}-${mo}-${d}`);
  render();
}

/* ---------- 地震 ---------- */
// 世界地图和全国地图用同一套坐标：经度 -180 到 180，北纬 82 度到南纬 74 度
const WX0 = -233, WW = 5307, WH = 2310, LL = ([x, y]) => [(x + 164.18852782) / .06783361, (82.12638632 - y) / .06784792], QX = (x) => ((x - WX0) / WW * 100).toFixed(3) + '%', QY = (y) => (y / WH * 100).toFixed(3) + '%';
const LLC = B.c.map((c) => [c[4] * .06783361 - 164.18852782, c[6]]);
const NET = K.network(E, LLC, script.filter((e) => e.kind === 'quake'));
const QS = { d: 7, m: 0, v: 0, belt: false, stn: false, id: location.hash.slice(1) }, MIN60 = 60 / E.DAY, qmemo = new Map();
let qseen = 0, qraf = 0;
const QC = [[1, '#B93A2E', 'qd1'], [7, '#E58A45', 'qd7'], [99, '#F4C46A', 'qd26']], qcol = (q) => QC.find((c) => now.t - q.t <= c[0])[1];
const quakeList = (d) => NET.list(now.t - d, now.t - MIN60);
// 震后一分钟出自动测定，三分钟后换成正式测定
const prelim = (q) => now.t - q.t < 3 * MIN60, mag = (q) => Math.max(2, prelim(q) ? q.m + q.js * .6 : q.m).toFixed(1);
function info(q) {
  if (qmemo.has(q.id)) return qmemo.get(q.id);
  const p = LL([q.x, q.y]), land = WD.at.some((r) => E.inside(r, p[0], p[1])), c = WD.c.find((z) => z.r.some((r) => E.inside(r, p[0], p[1])));
  let ci = 0, cd = 1e9; LLC.forEach((z, i) => { const d = K.km(q.x, q.y, z[0], z[1]); if (d < cd) { cd = d; ci = i; } });
  const o = { home: land || (!c && cd < 900), sea: !land && !c, cd, ci };
  if (o.home) {
    const dir = DIR[K.bearing(LLC[ci][0], LLC[ci][1], q.x, q.y)], r = cd < 100 ? Math.max(1, Math.round(cd)) : Math.round(cd / 10) * 10;
    o.name = cd < 12 ? [B.c[ci][0], B.c[ci][1]] : [`${B.c[ci][0]}${dir[0]}${o.sea ? '海上' : ''} ${r} 公里`, `${r} km ${dir[1]} de ${B.c[ci][1]}`];
  } else if (c) o.name = c.n;
  else {
    let bd = 1e9, bc = null; for (const z of WD.c) for (const r of z.r) for (const v of r) { const d = Math.hypot((v[0] - p[0]) * Math.cos(q.y * Math.PI / 180), v[1] - p[1]) * 8.3; if (d < bd) { bd = d; bc = z; } }
    o.name = bd < 1000 ? [bc.n[0] + '近海', `Maro de ${bc.n[1]}`] : K.BELTS[q.b].sea || ['沃尔大洋', 'Maro Vol'];
  }
  o.ct = LLC.map((z, i) => [i, K.intensity(q, K.km(q.x, q.y, z[0], z[1]))]).filter((z) => z[1] >= 2.5).sort((a, b) => b[1] - a[1]);
  const top = o.ct[0]?.[1] || 0, shallow = o.sea && q.z < 70;
  o.tsu = shallow && q.m >= 7 ? (o.home || q.m >= 8.3 ? 2 : 1) : 0;
  o.al = o.tsu === 2 || top >= 7.5 ? 4 : top >= 5.5 ? 3 : 0;
  qmemo.set(q.id, o);
  return o;
}
const TSU = [['不会引发海啸。', 'Olu ni kiru fara un marotorva.'], ['当地可能有海啸，不会影响阿特利尔。', 'Porva marotorva en lo kantra. Ataliar esta kalmik.'], ['海啸即将到达，立刻离开海岸，前往高处，收到解除通知前不要返回。', 'Un marotorva kasta venra! Sorta de al maro en ta kara, ira vi al tara supra, ko nova retrava ante al klamal ke al preklamal fina.']];
const ago = (q) => { const d = Math.floor(q.t) - now.day, f = (q.t - Math.floor(q.t)) * 28, h = `${pad(Math.floor(f))}:${pad(Math.floor(f * 60 % 60))}`; return d === 0 ? [`今天 ${h}`, `Takana ${h}`] : d === -1 ? [`昨天 ${h}`, `Antekana ${h}`] : [`${dshort(d)[0]} ${h}`, `${dshort(d)[1]} ${h}`]; };
function quakeBan() { // 地质预警没有蓝色和黄色
  const q = quakeList(1).find((z) => z.m >= 4.5 && info(z).al);
  if (!q) return '';
  const o = info(q), w = WC[o.al];
  return `<a class="ban inl" href="earthquakes.html#${q.id}" style="background:${w[0]};color:${w[3]}"><span class="wrap">${bi([`${COL[o.al][0]}${o.tsu === 2 ? '海啸' : '地震'}预警，${o.name[0]}发生 ${mag(q)} 级地震`, `${D.quakeN[1]} ${COL[o.al][1]}: ${o.name[1]}, ${mag(q)}`])}</span></a>`;
}
function quakeText() {
  const l = quakeList(1).filter((q) => info(q).home), x = l.reduce((a, q) => q.m > (a?.m || 0) ? q : a, null), ts = l.find((q) => info(q).tsu === 2);
  if (!x) return ['过去一天没有测到国内地震，没有海啸信息。', 'En al kana ante, vira ni kavo viski un tremtara en Ataliar, ko ni un parlal de marotorva esta.'];
  const o = info(x), f = o.ct.length ? `，${B.c[o.ct[0][0]][0]}${o.ct[0][1] >= 5.5 ? '震感强烈' : '可能有震感'}` : '';
  return [`过去一天，国内测到 ${l.length} 次地震，最大 ${mag(x)} 级，在${o.name[0]}${f}。${ts ? TSU[2][0] : '没有海啸信息。'}`, `En al kana ante, vira kavo viski ${l.length} tremtaras en Ataliar; al supra esta ${mag(x)}, en ${o.name[1]}. ${ts ? TSU[2][1] : 'Ni un parlal de marotorva esta.'}`];
}
function viewQ() { const s = Z.mq ||= { z: 1, x: 0, y: 0 }; if (!QS.v) { s.z = 1; s.x = s.y = 0; return; } s.z = wideQ() > 1 ? 1.25 : 2.15; const fx = (1180 - WX0) / WW, fy = 640 / WH; s.x = .5 - s.z * fx * wideQ(); s.y = .5 - s.z * fy; }
const wideQ = () => { const b = $('#mq'); return b ? $('.zl', b).offsetWidth / b.clientWidth : 1; }, fitQ = () => { const b = $('#mq'); if (b) b.style.setProperty('--u', WW / $('.zl', b).offsetWidth * (b.clientWidth < 600 ? .75 : 1)); };
const lw = (w) => `style="stroke-width:calc(${w}px * var(--u, 4) / var(--z, 1))"`;
function smooth(pts) {
  const a = pts.map(LL); let s = `M${a[0].map(Math.round)}`;
  for (let i = 0; i < a.length - 1; i++) { const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(a.length - 1, i + 2)], r = Math.round; s += `C${r(p1[0] + (p2[0] - p0[0]) / 6)},${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)},${r(p2[1] - (p3[1] - p1[1]) / 6)} ${r(p2[0])},${r(p2[1])}`; }
  return s;
}
function quakeMap(L, sel) {
  const svg = `<svg viewBox="${WX0} 0 ${WW} ${WH}" preserveAspectRatio="none" role="img" aria-label="${plain(D.qh)}"><g fill="#ECEDE8" stroke="#A3B0B9" stroke-linejoin="round" ${lw(.8)}><path d="${WD.ice}"/>${WD.c.map((c) => `<path d="${c.d}"/>`).join('')}</g><path d="${MP.land}" fill="#F7F6F0"/><path d="${MP.border}" fill="none" stroke="#C6C8C0" ${lw(.5)}/><path d="${MP.river}" fill="#B9D3E4"/><path d="${MP.trunk}" fill="none" stroke="#C9B98F" ${lw(1)}/><path d="${MP.land}" fill="none" stroke="#8C9BA6" ${lw(1)}/><path d="${WD.lake}" fill="#DDE5EA"/>
${QS.belt ? `<g fill="none" stroke="#B4560B" ${lw(1.8)}>${K.BELTS.map((b) => `<path d="${smooth(b.pts)}" style="stroke-dasharray:calc(7px * var(--u, 4) / var(--z, 1)) calc(5px * var(--u, 4) / var(--z, 1))"/>`).join('')}</g>` : ''}
<g class="qs" id="qs"${QS.stn ? '' : ' style="display:none"'}>${NET.ST.map((s, i) => { const p = LL(s), k = i < NET.land; return `<path data-i="${i}" class="${k ? (E.KEYC.includes(CN[i]) ? '' : 'l2') : 's'}" style="--x:${p[0].toFixed(0)}px;--y:${p[1].toFixed(0)}px" d="M0-5 5 4H-5Z"/>`; }).join('')}</g>
<g class="ql">${[...L].sort((a, b) => b.m - a.m).map((q) => { const p = LL([q.x, q.y]); return `<circle data-a="q" data-v="${q.id}" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" fill="${qcol(q)}" class="${now.t - q.t < 10 * MIN60 ? 'new' : ''}" style="--p:${(1.6 * 1.55 ** (q.m - 2)).toFixed(1)}"><title>${mag(q)} ${plain(info(q).name)}</title></circle>`; }).join('')}</g>${sel ? (() => { const p = LL([sel.x, sel.y]); return `<circle cx="${p[0]}" cy="${p[1]}" fill="none" stroke="#0D2C45" style="pointer-events:none;r:calc(${(6 + 1.6 * 1.55 ** (sel.m - 2)).toFixed(1)}px * var(--u, 4) / var(--z, 1));stroke-width:calc(3px * var(--u, 4) / var(--z, 1))"/>`; })() : ''}
<g id="qw" fill="none" style="pointer-events:none"><ellipse stroke="#2B659B" ${lw(3)}/><ellipse stroke="#B93A2E" ${lw(3)}/></g></svg>`;
  const at = (p) => `left:${QX(p[0])};top:${QY(p[1])}`;
  return mapbox('mq', svg + WD.c.map((c) => `<div class="cy pl1" style="${at(c.p)}">${plain(c.n)}</div>`).join('') + `<div class="cy pl1 at0" style="${at([1330, 620])};color:#0D2C45;font-weight:700">${plain(['阿特利尔', 'Ataliar'])}</div>` + B.c.map((c) => `<div class="cy ${c[0] === '叙拉古' ? '' : E.KEYC.includes(c[0]) ? 'l2' : c[7] || c[2] === c[0] + '省' ? 'l3' : 'l4'}" style="${at([c[4], c[5]])}">${plain([c[0], c[1]])}</div>`).join('') + (QS.belt ? K.BELTS.map((b) => `<div class="cy bl" style="${at(LL(b.lab))}">${plain(b.since ? [`${b.n[0]}，${now.y - b.since} 年没有地震`, b.n[1]] : b.n)}</div>`).join('') : '') + (sel ? `<div class="pk on qk" style="${at(LL([sel.x, sel.y]))}"><b>${mag(sel)}</b></div>` : ''), QS.stn ? 'full stn' : 'full');
}
function quakes() {
  const all = quakeList(26); qseen = all[0]?.t || 0;
  const L = all.filter((q) => now.t - q.t <= QS.d && q.m >= QS.m), LV = L.filter((q) => !QS.v || info(q).home), sel = all.find((q) => q.id === QS.id) || null, o = sel && info(sel), pill = (a, v, on, k) => `<button class="btn" data-a="${a}" data-v="${v}" aria-pressed="${on}">${plain(D[k] || k)}</button>`;
  const det = sel ? `<div class="qx"><b>${mag(sel)}</b><div><h3>${bi(o.name)}</h3><span class="inl">${bi(ago(sel))}${sep()}${plain(D.qz)} ${sel.z} km${sep()}${t(prelim(sel) ? 'qauto' : 'qfinal')}${sel.of ? sep() + plain(D.qafter) : ''}</span><span class="mu">${Math.abs(sel.y).toFixed(2)}°${sel.y >= 0 ? 'N' : 'S'}, ${Math.abs(sel.x).toFixed(2)}°${sel.x >= 0 ? 'E' : 'W'}</span>${o.ct.length ? `<span><b>${plain(D.qint)}</b>${mode === 'at' ? ': ' : '：'}${o.ct.slice(0, 8).map(([i, v]) => `${plain(cname(i))} ${Math.round(v)}${plain([' 度', ''])}`).join(plain(['、', ', ']))}</span>` : ''}<span>${bi(TSU[o.tsu])}</span><button class="btn inl" data-a="qw">${t('qplay')}</button></div></div>` : '';
  return shell(`<section class="wrap sec col"><div class="row"><h2>${t('qh')}</h2><div class="btns">${pill('qv', 0, !QS.v, 'qworld')}${pill('qv', 1, !!QS.v, 'qat')}</div></div>
<div class="row"><div class="btns">${[[1, 'qd1'], [7, 'qd7'], [26, 'qd26']].map(([v, k]) => pill('qd', v, QS.d === v, k)).join('')}</div><div class="btns">${[[0, 'qall'], [3, 'q3'], [4.5, 'q45'], [6, 'q6']].map(([v, k]) => pill('qm', v, QS.m === v, k)).join('')}</div><div class="btns">${pill('qt', 'belt', QS.belt, 'qbelt')}${pill('qt', 'stn', QS.stn, 'qst')}</div></div>
${quakeMap(L, sel)}
<div class="lk inl sm">${QC.map((c) => `<span><i class="rd" style="background:${c[1]}"></i>${t(c[2])}</span>`).join('')}<span>${t('qsize')}</span>${QS.stn ? `<span><svg width="14" height="12" viewBox="-6 -6 12 11"><path d="M0-5 5 4H-5Z" fill="#0D2C45"/></svg> ${t('qland')}</span><span><svg width="14" height="12" viewBox="-6 -6 12 11"><path d="M0-5 5 4H-5Z" fill="#2B659B"/></svg> ${t('qsea')}</span>` : ''}<span id="qwl" hidden><i style="height:3px;background:#2B659B"></i>${t('qp')} &nbsp; <i style="height:3px;background:#B93A2E"></i>${t('qs')}</span></div>${det}</section>
<section class="grey"><div class="wrap sec col"><h2>${t('qlist')}</h2>${LV.length ? `<div class="scroll"><table class="tb sm qr"><thead><tr><th>${t('time')}</th><th>${t('qmag')}</th><th>${t('qplace')}</th><th class="qh4">${t('qz')}</th></tr></thead><tbody>${LV.slice(0, 40).map((q) => `<tr class="${q === sel ? 'on' : ''}"><td><button data-a="q" data-v="${q.id}">${plain(ago(q))}</button></td><td class="qmag">${mag(q)}</td><td>${bi(info(q).name)}${q.of ? ` <span class="mu">${plain(D.qafter)}</span>` : ''}</td><td class="qh4">${q.z} km</td></tr>`).join('')}</tbody></table></div>` : `<p>${t('qnone')}</p>`}</div></section>`);
}
function freshQ() { if (!qraf && (quakeList(1)[0]?.t || 0) > qseen) render(); }
function stopWave() { cancelAnimationFrame(qraf); qraf = 0; }
// 震波向外传播，到达哪座台站，哪座就亮起来
function playWave() {
  stopWave();
  const q = quakeList(26).find((z) => z.id === QS.id);
  if (!q) return;
  const p = LL([q.x, q.y]), f = [(p[0] - WX0) / WW, p[1] / WH], s = Z.mq, far = !info(q).home;
  s.z = far ? 1 : 5; s.x = far ? .5 - f[0] * wideQ() : .5 - s.z * f[0] * wideQ(); s.y = far ? 0 : .5 - s.z * f[1];
  render(); $('#mq').scrollIntoView({ block: 'center' });
  $('#qs').style.display = ''; $('#mq').classList.add('stn'); $('#qwl').hidden = false;
  const el = [...$('#qs').children], ds = NET.ST.map((z) => K.km(q.x, q.y, z[0], z[1])), max = far ? Math.min(...ds) + 4000 : 1800, [P, S] = $('#qw').children, t0 = performance.now(), cs = Math.cos(q.y * Math.PI / 180);
  const step = (tm) => {
    const u = Math.min(1, (tm - t0) / 10000), rp = u * max;
    [[P, rp], [S, rp * .57]].forEach(([e, r]) => { e.setAttribute('cx', p[0]); e.setAttribute('cy', p[1]); e.setAttribute('rx', r / 8.3 / cs); e.setAttribute('ry', r / 8.3); });
    el.forEach((e, i) => e.classList.toggle('on', ds[i] <= rp));
    if (u < 1) qraf = requestAnimationFrame(step); else { qraf = 0; P.setAttribute('rx', 0); S.setAttribute('rx', 0); }
  };
  qraf = requestAnimationFrame(step);
}

/* ---------- 极光 ---------- */
const SKY = SK.star(E, script.filter((e) => e.kind === 'storm')), ML = LLC.map((p) => SK.magLat(p[0], p[1])), moms = new Map();
const momAt = (tm) => { const k = tm.toFixed(3); if (!moms.has(k)) moms.set(k, E.moment(B, tm, opt)); return moms.get(k); };
function sunAlt(la, tm) { const r = Math.PI / 180, dec = -25 * Math.cos(2 * Math.PI * (E.phase(Math.floor(tm) + .5) + .027)) * r; return Math.asin(Math.sin(la * r) * Math.sin(dec) + Math.cos(la * r) * Math.cos(dec) * Math.cos(2 * Math.PI * (tm - .5))) / r; }
const KL = [[3, ['平静', 'Kalmik'], '#7DB2D6'], [5, ['活跃', 'Aktiva'], '#5FAEAB'], [6.4, ['小磁暴', 'Magtorva lev'], '#F5CB45'], [7.4, ['中等磁暴', 'Magtorva'], '#F5CB45'], [8.6, ['强磁暴', 'Magtorva forte'], '#F28C38'], [99, ['特强磁暴', 'Magtorva grava'], '#D2333A']], klv = (v) => KL.find((z) => v < z[0]);
const hour = (x) => { const d = Math.floor(x + 1e-6) - now.day, h = pad(Math.floor((x + 1e-6 - Math.floor(x + 1e-6)) * 28)); return d === 0 ? [`今天 ${h} 时`, `Takana ${h}:00`] : d === 1 ? [`明天 ${h} 时`, `Postkana ${h}:00`] : [`${dshort(d)[0]} ${h} 时`, `${dshort(d)[1]} ${h}:00`]; };
// 一座城市某一夜看见极光的可能。夜晚从当天 14 时算到次日 14 时
function night(i, n) {
  let best = { p: 0, t: 0 }, dark = 0, s0 = 0;
  for (let h = 15; h < 42; h++) {
    const tt = now.day + n + h / 28; if (tt < now.t - .04 || sunAlt(LLC[i][1], tt) > -9) continue;
    dark = 1;
    const kp = SKY.kp(tt, now.t), s = SK.view(kp, ML[i]); s0 = Math.max(s0, s);
    if (s < .04) continue;
    const o = E.now(momAt(tt), q0[i]), p = 100 * Math.pow(s, .8) * Math.min(1, .55 + .07 * kp) * Math.pow(1 - o.cloud, .7) * (SK.moonUp(tt) ? 1 - .3 * SK.moonLit(tt) : 1);
    if (p > best.p) best = { p, t: tt };
  }
  return { p: Math.round(best.p / 5) * 5, t: best.t, why: best.p >= 10 ? 0 : !dark ? 1 : s0 < .1 ? (ML[i] > 66 ? 4 : 2) : 3 };
}
const WHY = [null, ['夜里不够黑', 'Al nokra esta klara'], ['极光到不了这里', 'Al lumva de norka ni venra vi ta kantra'], ['云太多', 'Nulgos'], ['极光在更南边', 'Al lumva de norka esta mora vi suda']], kw = (v) => (v < 5 ? '磁场' : '') + klv(v)[1][0];
const pw = (p) => p >= 60 ? ['很可能看到极光', 'Forte porva ena kiru miri al lumva de norka'] : p >= 30 ? ['有机会看到极光', 'Porva ena kiru miri al lumva de norka'] : ['看到极光的机会不大', 'Al porvanta ke ena miri al lumva de norka esta lev'];
const stormL = (s) => ({ 2: 2, 3: 3, 4: 4 })[s.l] || 0, WS = SKY.storm(now.t);
const SFX = { 2: ['高纬度的短波通信会受干扰，极光会比平时更靠南。', 'En al norka dista, al radio ke parlo dista porva ni audi lev, ko al lumva de norka venra mora vi suda pra al kanas egal.'], 3: ['短波通信可能中断，导航会偏移，北方电网要防备电流异常。', 'Al radio ke parlo dista porva merka, al rutras de al aeravas ko al navas porva ni esta verdik, ko al elektral de norka devu korda ena de un elektra ke ni esta egal.'], 4: ['短波通信中断，卫星导航失准，电网可能局部停电。请准备照明和收音机。高原到西海岸都有机会看到极光。', 'Al radio ke parlo dista merka, al rutras de al esiramek ni esta verdik, ko al elektral porva merka en uns kantras. Prepara lumvas ko un radio, doru. De altara vi al maro de vespa, ena porva miri al lumva de norka.'] };
function stormBan() {
  const l = stormL(WS);
  if (!l) return '';
  const on = WS.a <= now.t + 1 / 28;
  return `<a class="ban inl" href="aurora.html" style="background:${WC[l][0]};color:${WC[l][3]}"><span class="wrap">${bi([`${COL[l][0]}磁暴预警，${on ? '正在发生' : hour(WS.a)[0] + '前后开始'}`, `Magtorva ${COL[l][1]}, ${on ? 'takara' : hour(WS.a)[1]}`])}</span></a>`;
}
function auroraText() {
  const l = B.c.map((c, i) => [i, ML[i] > 38 ? night(i, 0) : { p: 0 }]).filter((z) => z[1].p >= 20).sort((a, b) => b[1].p - a[1].p).slice(0, 3), k = kw(SKY.kp(now.t));
  return l.length ? [`${k}。今夜${l.map((z) => B.c[z[0]][0]).join('、')}${pw(l[0][1].p)[0]}，${hour(l[0][1].t)[0]}前后最好。`, `Ta nokra, en ${l.map((z) => B.c[z[0]][1]).join(', ')}, ${pw(l[0][1].p)[1].toLowerCase()}; al kara supra esta proksim ${hour(l[0][1].t)[1]}.`] : [`${k}。今夜不容易看到极光。`, 'Ta nokra, ena ni kiru miri al lumva de norka lev.'];
}
const AU = { k: 0, play: !matchMedia('(prefers-reduced-motion: reduce)').matches, f: new Map(), q: null, iv: 0, N: 72 };
function auroraFrame(k) {
  if (AU.f.has(k)) return AU.f.get(k);
  const W = 236, H = 138, CW2 = 59, CH2 = 35, tm = Math.floor(now.t * 28) / 28 + k / 28, kp = SKY.kp(tm, now.t), o = SK.oval(kp), M = momAt(tm);
  AU.q ||= Array.from({ length: CW2 * CH2 }, (_, i) => E.site(B, 170 + i % CW2 * 40, -30 + Math.floor(i / CW2) * 40));
  AU.ml ||= Float32Array.from({ length: W * H }, (_, i) => SK.magLat((155 + i % W * 10) * .06783361 - 164.18852782, 82.126 - (-45 + Math.floor(i / W) * 10) * .0678479));
  const cl = AU.q.map((q) => E.now(M, q).cloud), c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), im = x.createImageData(W, H), sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
  for (let j = 0; j < H; j++) {
    const la = 82.126 - (-45 + j * 10) * .0678479, dk = 1 - sm(-12, -3, sunAlt(la, tm)), gy = Math.min(CH2 - 1.001, Math.max(0, (j - 2) / 4)), b = gy | 0, v = gy - b;
    for (let i = 0; i < W; i++) {
      const gx = Math.min(CW2 - 1.001, Math.max(0, (i - 1.5) / 4)), a = gx | 0, u = gx - a, p = b * CW2 + a, cc = (cl[p] * (1 - u) + cl[p + 1] * u) * (1 - v) + (cl[p + CW2] * (1 - u) + cl[p + CW2 + 1] * u) * v;
      const ml = AU.ml[j * W + i], ray = .72 + .28 * Math.sin(i * .21 + k * .5 + 3 * Math.sin(i * .05 - k * .17)), g = sm(o.lo - 1.6, o.lo + 1.2, ml) * (1 - sm(o.hi - 3, o.hi + 4, ml)) * ray * dk * (.45 + .06 * kp), red = kp > 5 ? sm(o.lo - 4, o.lo - .5, ml) * (1 - sm(o.lo - .5, o.lo + 1.5, ml)) * dk * .12 * (kp - 4) : 0;
      const day = (1 - dk) * .4, cw = cc * .62, z = (j * W + i) * 4;
      let A = 1 - (1 - g) * (1 - red), r = A ? (90 * g + 225 * red) / (g + red || 1) : 0, G = A ? (232 * g + 70 * red) / (g + red || 1) : 0, bb = A ? (150 * g + 110 * red) / (g + red || 1) : 0;
      const over = (R2, G2, B2, al) => { const n = al + A * (1 - al); if (!n) return; r = (R2 * al + r * A * (1 - al)) / n; G = (G2 * al + G * A * (1 - al)) / n; bb = (B2 * al + bb * A * (1 - al)) / n; A = n; };
      over(88, 108, 128, cw); if (day) over(190, 214, 232, day);
      im.data[z] = r; im.data[z + 1] = G; im.data[z + 2] = bb; im.data[z + 3] = A * 255;
    }
  }
  x.putImageData(im, 0, 0);
  // 能望见极光的南界
  const line = []; for (let i = 0; i < W; i += 3) { for (let j = 1; j < H; j++) if (AU.ml[j * W + i] < o.see) { line.push([i * 10 + 155, j * 10 - 45]); break; } }
  const f = { c, kp, line }; AU.f.set(k, f); return f;
}
function paintA() {
  const cv = $('#av'); if (!cv) return;
  const f = auroraFrame(AU.k), x = cv.getContext('2d'), tm = Math.floor(now.t * 28) / 28 + AU.k / 28;
  x.clearRect(0, 0, 944, 549); x.imageSmoothingQuality = 'high'; x.drawImage(f.c, 0, 0, 944, 549);
  $('#al2').setAttribute('d', f.line.length > 1 ? 'M' + f.line.map((p) => p.join(',')).join(' ') : '');
  $('#ac').textContent = plain(hour(tm)); $('#ak').textContent = `${plain(D.kp)} ${Math.round(f.kp)}${sep()}${plain(klv(f.kp)[1])}`;
  $('#as').value = AU.k; $('#ap').innerHTML = t(AU.play ? 'stop' : 'play');
  document.querySelectorAll('#ab i').forEach((e, i) => { e.style.opacity = i === AU.k ? 1 : .6; });
}
function aurora() {
  const c = st.c, ns = [0, 1, 2].map((n) => night(c, n)), l = stormL(WS), y = SKY.cycle(now.t), dy = SKY.cycle(now.t + 60) - y, keys = [...new Set([c, ...['伊斯克莫', '叙拉古', '埃尔登', '温尔斯特', '切尔', '米斯特'].map((n) => CN.indexOf(n)).filter((i) => i >= 0), ...B.c.map((_, i) => i).sort((a, b) => Math.abs(ML[a] - 61) - Math.abs(ML[b] - 61)).slice(0, 4)])];
  const t0 = Math.floor(now.t * 28) / 28, cell = (r) => r.p >= 10 ? `<b>${r.p}%</b> <span class="mu">${plain(hour(r.t))}</span>` : `<span class="mu">${plain(WHY[r.why || 3])}</span>`;
  return shell(`<section class="dark"><div class="wrap sec col" style="gap:20px"><div class="row"><div><h2>${t('auN')}</h2><div class="inl" style="color:#C9DCEC">${bi([`${B.c[c][0]}：今夜${ns[0].p >= 10 ? `${pw(ns[0].p)[0]}，${hour(ns[0].t)[0]}前后最好` : `看不到极光，${WHY[ns[0].why][0]}`}`, `${B.c[c][1]}: ${ns[0].p >= 10 ? pw(ns[0].p)[1] + ', ' + hour(ns[0].t)[1] : 'ni lumva'}`])}</div></div><div><div class="rc" id="ac"></div><div class="rk" id="ak"></div></div></div>
${mapbox('ma', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.nb}" fill="#12283D"/><path d="${MP.land}" fill="#1B3752"/><path d="${MP.border}" fill="none" stroke="#2C4D6B" stroke-width="1.5"/></svg><canvas id="av" width="944" height="549" role="img" aria-label="${plain(D.auN)}"></canvas><svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.land}" fill="none" stroke="#86A6C2" stroke-width="2"/><path id="al2" fill="none" stroke="#F0CD46" style="stroke-width:calc(4px / var(--z, 1));stroke-dasharray:calc(14px / var(--z, 1)) calc(10px / var(--z, 1))"/></svg>${cities('#fff')}`, 'full', 'background:#0A1C2E')}
<div class="bars" id="ab" aria-hidden="true">${Array.from({ length: AU.N + 1 }, (_, k) => { const v = SKY.kp(t0 + k / 28, now.t); return `<i style="height:${Math.round(6 + v * 7)}px;background:${klv(v)[2]}"></i>`; }).join('')}</div><div class="ctl"><button class="btn inl" id="ap" data-a="aplay"></button><input id="as" type="range" min="0" max="${AU.N}" value="0" aria-label="${plain(D.time)}"></div>
<div class="row inl" style="justify-content:flex-start;gap:8px 28px;font-size:15px"><span><i class="sw" style="background:#5AE896"></i>${t('auN')}</span><span><i class="sw" style="background:#586C80"></i>${t('cloudN')}</span><span><i class="sw" style="background:#BED6E8"></i>${t('dayN')}</span><span><i class="sw" style="height:0;border-top:3px dashed #F0CD46"></i>${t('auline')}</span></div></div></section>
${l ? `<section class="wrap sec col"><h2>${bi([`${COL[l][0]}磁暴预警`, `Magtorva ${COL[l][1]}`])}</h2><div class="qx" style="border-color:${WC[l][0]}"><b>${Math.round(WS.peak)}</b><div><h3>${bi(WS.a <= now.t + 1 / 28 ? [`正在发生，${hour(WS.z)[0]}前后结束`, `Kasta esta takara; olu fina proksim ${hour(WS.z)[1]}`] : [`${hour(WS.a)[0]}前后开始，${hour(WS.z)[0]}前后结束`, `Olu venra proksim ${hour(WS.a)[1]}, ko fina proksim ${hour(WS.z)[1]}`])}</h3><span>${bi(SFX[l])}</span></div></div></section>` : ''}
<section class="grey"><div class="wrap sec col"><h2>${t('au3')}</h2><div class="scroll"><table class="tb sm"><thead><tr><th>${t('hcity')}</th>${[0, 1, 2].map((n) => `<th>${bi(n ? [dn(n)[0] + '夜里', dn(n)[1]] : D.tonight)}</th>`).join('')}</tr></thead><tbody>${keys.map((i) => `<tr${i === c ? ' style="font-weight:700"' : ''}><th scope="row">${bi(cname(i))}</th>${(i === c ? ns : [0, 1, 2].map((n) => night(i, n))).map((r) => `<td>${cell(r)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mu">${t('autip')}</p></div></section>
<section class="wrap sec"><div class="bul"><div><h3>${t('starN')}</h3><p>${bi([`恒星活动以 11.2 年为一周期。现在${dy > 0 ? '正在增强' : '正在减弱'}，达到极大时的 ${Math.round(y * 100)}%。`, `Ankira: ${Math.round(y * 100)}%.`])}</p></div><div><h3>${t('moonN')}</h3><p style="display:flex;gap:16px;align-items:center">${moonIcon(now.t, 56)}<span>${bi(moonName(now.t))}</span></p></div><div><h3>${t('kp')}</h3><p>${bi([`现在是 ${Math.round(SKY.kp(now.t))}，${kw(SKY.kp(now.t))}。指数从 0 到 9，到 5 就算磁暴。`, `${Math.round(SKY.kp(now.t))}, ${klv(SKY.kp(now.t))[1][1].toLowerCase()}.`])}</p></div></div></section>`);
}
function startAurora() {
  paintA(); bindZoom();
  AU.iv ||= setInterval(() => { if (!AU.play || document.hidden) return; AU.k = AU.k >= AU.N ? 0 : AU.k + 1; paintA(); }, 260);
}

/* ---------- 月亮与潮汐 ---------- */
const MN = [['新月', 'Jorena rezik'], ['蛾眉月', 'Jorena'], ['上弦月', 'Jorena'], ['盈凸月', 'Jorena'], ['满月', 'Jorena plena'], ['亏凸月', 'Jorena'], ['下弦月', 'Jorena'], ['残月', 'Jorena']];
const moonName = (tm) => MN[Math.round(SK.moonAge(tm) / 26 * 8) % 8];
function moonIcon(tm, s) {
  const a = SK.moonAge(tm), wax = a <= 13, rx = Math.abs(Math.cos(a / 26 * 2 * Math.PI)) * 20, gib = a > 6.5 && a < 19.5;
  return `<svg width="${s}" height="${s}" viewBox="-22 -22 44 44" role="img" aria-label="${plain(moonName(tm))}" style="flex:none"><circle r="21" fill="#0D2C45"/><path d="M0-20A20 20 0 0 1 0 20A${rx.toFixed(2)} 20 0 0 ${gib ? 1 : 0} 0-20Z" fill="#F4E9C4"${wax ? '' : ' transform="scale(-1 1)"'}/></svg>`;
}
const PT = SK.PORTS.map((p) => { const i = CN.indexOf(p[0]); return { i, p, o: SK.port(p, B.c[i][5]) }; });
const nearPort = () => PT.reduce((a, x) => { const d = K.km(...LLC[st.c], ...LLC[x.i]); return d < a[0] ? [d, x] : a; }, [1e9, null]);
const hmT = (x) => hm((x - Math.floor(x)) * 28), surgeAt = (pt, tm) => { const o = E.now(momAt(tm), q0[pt.i]); return SK.surge(pt.o, o.sp, o.dir); };
function tideText() {
  const x = nearPort()[1], l = x.o.turns(now.day, now.day + 1), f = (k, n) => l.filter((z) => z.hi === k).map((z) => `${hmT(z.t)}${n ? `，${z.h.toFixed(1)} 米` : ` (${z.h.toFixed(1)} m)`}`);
  return [`${B.c[x.i][0]}今天高潮在 ${f(1, 1).join('；')}。低潮在 ${f(0, 1).join('；')}。`, `${B.c[x.i][1]}: al tidra supra de takana esta en ${f(1).join(', ')}; al tidra infra esta en ${f(0).join(', ')}.`];
}
let TP = -1;
function tides() {
  const pt = PT[TP < 0 ? PT.indexOf(nearPort()[1]) : TP], nx = (x) => x.o.turns(now.t, now.t + 1.2).find((z) => z.hi);
  const W = 1100, HH = 300, l = 52, b = 40, days = 3, top = Math.ceil(pt.o.spring + .3), x = (tm) => l + (tm - now.day) / days * (W - l - 12), y = (v) => 14 + (top - v) / top * (HH - b - 14), pts = Array.from({ length: days * 84 + 1 }, (_, k) => now.day + k / 84), path = pts.map((tm) => `${x(tm).toFixed(1)},${y(pt.o.at(tm)).toFixed(1)}`).join(' ');
  const row = (d) => { const a = pt.o.turns(now.day + d, now.day + d + 1), cell = (k) => a.filter((z) => z.hi === k).map((z) => { const s = k ? surgeAt(pt, z.t) : 0; return `<div style="white-space:nowrap"><b>${hmT(z.t)}</b> ${z.h.toFixed(1)} m${s >= .2 ? ` <span style="color:#B4560B">+${s.toFixed(1)}${z.h + s > pt.o.spring + .6 ? '，' + plain(['可能漫堤', 'al maro porva venra']) : ''}</span>` : ''}</div>`; }).join(''); return `<tr><th scope="row">${bi(dn(d))}</th><td>${cell(1)}</td><td>${cell(0)}</td><td>${moonIcon(now.day + d + .5, 30)}</td></tr>`; };
  const ph = [0, 6.5, 13, 19.5].map((a) => { const n = now.day + ((a - SK.moonAge(now.day)) + 26) % 26; return [n, a]; }).sort((p, q) => p[0] - q[0]);
  return shell(`<section class="wrap sec col"><div class="row"><h2>${t('tiN')}</h2><label class="sm" style="display:flex;gap:12px;align-items:center;font-weight:600">${t('tiport')}<select id="tp" class="btn" style="height:48px">${PT.map((z, i) => `<option value="${i}"${z === pt ? ' selected' : ''}>${plain(cname(z.i))}</option>`).join('')}</select></label></div>
<h3>${bi(cname(pt.i))}</h3><div class="scroll" tabindex="0"><svg class="pl" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${plain(D.tiN)}">${Array.from({ length: top + 1 }, (_, v) => `<path d="M${l} ${y(v)}H${W - 12}" stroke="#DCE5EC"/><text x="${l - 10}" y="${y(v) + 5}" text-anchor="end">${v} m</text>`).join('')}${[1, 2].map((d) => `<path d="M${x(now.day + d)} 14V${HH - b}" stroke="#8FA6B8" stroke-dasharray="4 4"/>`).join('')}<path d="M${path} ${x(now.day + days)},${y(0)} ${l},${y(0)}Z" fill="#CFE1F0"/><path d="M${path}" fill="none" stroke="#2B659B" stroke-width="3"/>${pt.o.turns(now.day, now.day + days).map((z) => `<text x="${x(z.t)}" y="${z.hi ? y(z.h) - 8 : y(z.h) + 20}" text-anchor="middle" style="font-weight:600;fill:#0D2C45">${hmT(z.t)}</text>`).join('')}<path d="M${x(now.t)} 14V${HH - b}" stroke="#B93A2E" stroke-width="2"/><circle cx="${x(now.t)}" cy="${y(pt.o.at(now.t))}" r="6" fill="#B93A2E" stroke="#fff" stroke-width="2"/>${[0, 1, 2].map((d) => `<text x="${x(now.day + d + .5)}" y="${HH - 12}" text-anchor="middle">${plain(dn(d))}</text>`).join('')}</svg></div>
<div class="scroll"><table class="tb"><thead><tr><th></th><th>${t('tihi')}</th><th>${t('tilo')}</th><th>${t('moonN')}</th></tr></thead><tbody>${[0, 1, 2, 3, 4, 5, 6].map(row).join('')}</tbody></table></div><p class="mu">${t('tinote')}</p></section>
<section class="grey"><div class="wrap sec col"><h2>${t('tinext')}</h2>${mapbox('mt', `${baseMap('')}${PT.map((z, i) => { const n = nx(z), w = z !== pt && !['叙拉古', '科尔斯泰', '西尔哈尔德', '奥斯特瓦恩', '凯什达尔', '纳尔凯斯', '沃尔克达尔', '德拉斯洛克'].includes(z.p[0]); return `<button class="pk ${z === pt ? 'on' : w ? 'l2' : i % 2 ? 'po' : ''}" data-a="tp" data-v="${i}" style="left:${X(B.c[z.i][4])};top:${Yp(B.c[z.i][5])}"><b>${hmT(n.t)}</b><span>${plain(cname(z.i))} ${n.h.toFixed(1)} m</span></button>`; }).join('')}`, 'full')}</div></section>
<section class="wrap sec col"><h2>${t('moonN')}</h2><div class="bul">${ph.map(([n, a]) => `<div><h3 style="display:flex;gap:16px;align-items:center">${moonIcon(a, 56)}<span>${bi(MN[Math.round(a / 26 * 8) % 8])}</span></h3><p>${bi(dn(Math.floor(n) - now.day))}</p><p class="mu">${bi(a % 13 ? D.neap : D.spring)}</p></div>`).join('')}</div></section>`);
}

/* ---------- 气压形势图 ---------- */
const SEASON = FL.season(E, now.t), stormOf = (id) => SEASON.find((s) => s.k === 'ex' && s.id === id), tmoms = new Map();
const trueMom = (tm) => { const k = tm.toFixed(3); if (!tmoms.has(k)) tmoms.set(k, E.moment(B, tm, { script })); return tmoms.get(k); };
const CT = { k: 0, N: 28, play: false, f: new Map(), iv: 0, q: null }, CGW = 122, CGH = 73, cx = (i) => 130 + i * 20, cy = (j) => -70 + j * 20;
const ctime = (k) => Math.floor(now.t * 28) / 28 + k / 7;
function symbols(p, k) { // 冷锋三角、暖锋半圆，画在逆时针一侧
  let o = '', acc = 22;
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1], p[i]], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); acc += l;
    if (acc < 46) continue;
    acc = 0;
    const ux = dx / l, uy = dy / l, nx = uy, ny = -ux, f = ([u, v]) => `${(b[0] + ux * u + nx * v).toFixed(0)},${(b[1] + uy * u + ny * v).toFixed(0)}`;
    o += k === 'c' ? `M${f([-11, 0])} ${f([0, 19])} ${f([11, 0])}Z` : `M${f([-12, 0])}A12 12 0 0 1 ${f([12, 0])}Z`;
  }
  return o;
}
const curve = (p) => { let s = `M${p[0][0].toFixed(0)},${p[0][1].toFixed(0)}`; for (let i = 1; i < p.length - 1; i++) s += `Q${p[i][0].toFixed(0)},${p[i][1].toFixed(0)} ${((p[i][0] + p[i + 1][0]) / 2).toFixed(0)},${((p[i][1] + p[i + 1][1]) / 2).toFixed(0)}`; const e = p[p.length - 1]; return s + `L${e[0].toFixed(0)},${e[1].toFixed(0)}`; };
function chartFrame(k) {
  if (CT.f.has(k)) return CT.f.get(k);
  const M = momAt(ctime(k));
  CT.q ||= Array.from({ length: CGW * CGH }, (_, i) => { const x = cx(i % CGW), y = cy(Math.floor(i / CGW)); return { x, y, lon: x * B.S[0][0] + y * B.S[1][0] + B.S[2][0], lat: x * B.S[0][1] + y * B.S[1][1] + B.S[2][1] + 18, L: .6 }; });
  const g = Float32Array.from(CT.q, (q) => FL.pressure(E, M, q));
  let lo = 1e9, hi2 = 0; for (const v of g) { if (v < lo) lo = v; if (v > hi2) hi2 = v; }
  let svg = '', lab = '';
  for (let v = Math.ceil(lo / 4) * 4; v <= hi2; v += 4) for (const r of FL.contour(g, CGW, CGH, v)) {
    const p = r.map(([x, y]) => [cx(x), cy(y)]);
    svg += `<path d="${curve(p)}" fill="none" stroke="${v % 20 ? '#5B7286' : '#0D2C45'}" style="stroke-width:calc(${v % 20 ? 1.8 : 3}px / var(--z, 1))"/>`;
    if (p.length > 16 && v % 8 === 0) { const c = p[Math.floor(p.length * .4)]; if (c[0] > 190 && c[0] < 2470 && c[1] > -20 && c[1] < 1290) lab += `<div class="cy iso" style="left:${X(c[0])};top:${Yp(c[1])}">${v}</div>`; }
  }
  const ext = [];
  for (let j = 4; j < CGH - 4; j++) for (let i = 4; i < CGW - 4; i++) {
    const v = g[j * CGW + i]; let mx = true, mn = true;
    for (let b = -4; b <= 4 && (mx || mn); b++) for (let a = -4; a <= 4; a++) { if (!a && !b) continue; const w = g[(j + b) * CGW + i + a]; if (w >= v) mx = false; if (w <= v) mn = false; }
    if ((mx && v > 1012) || (mn && v < 1012)) ext.push([cx(i), cy(j), v, mx]);
  }
  ext.sort((a, b) => Math.abs(b[2] - 1012) - Math.abs(a[2] - 1012)); for (let i = ext.length - 1; i > 0; i--) if (ext.slice(0, i).some((e) => e[3] === ext[i][3] && Math.hypot(e[0] - ext[i][0], e[1] - ext[i][1]) < 260)) ext.splice(i, 1);
  for (const s of M.list) for (const f of FL.fronts(s)) if (f.p.length > 4) { const c = f.k === 'c' ? '#2B659B' : '#B93A2E'; svg += `<path d="${curve(f.p)}" fill="none" stroke="${c}" stroke-width="5"/><path d="${symbols(f.p, f.k)}" fill="${c}"/>`; }
  for (const e of M.wv) { const c0 = 687 + 900 * (M.t - E.waveStart(e)), p = []; for (let x = 150; x <= 2510; x += 30) { const y = (c0 - x * .45) / .89 + 22 * Math.sin(x / 190 + e.amp); if (y > 60 && y < 830) p.unshift([x, y]); } if (p.length > 8) svg += `<path d="${curve(p)}" fill="none" stroke="#2B659B" stroke-width="5"/><path d="${symbols(p, 'c')}" fill="#2B659B"/>`; }
  const near = (x, y) => { const s = M.list.filter((z) => z.k === 'ex' && !z.lee).map((z) => [Math.hypot(z.px - x, z.py - y), z]).sort((a, b) => a[0] - b[0])[0]; return s && s[0] < 150 ? stormOf(s[1].id) : null; };
  lab += ext.map(([x, y, v, h]) => { const s = h ? null : near(x, y); return `<div class="hl0" style="left:${X(x)};top:${Yp(y)};color:${h ? '#B93A2E' : '#2B659B'}"><b>${plain(h ? D.ph : D.pl)}</b><span>${Math.round(v)}</span>${s ? `<em>${plain(s.n)}</em>` : ''}</div>`; }).join('');
  const f = { svg, lab, ext }; CT.f.set(k, f); return f;
}
function paintC() {
  const f = chartFrame(CT.k);
  $('#cs').innerHTML = f.svg; $('#cl').innerHTML = f.lab;
  $('#cc').textContent = plain(hour(ctime(CT.k))); $('#ck').innerHTML = t(CT.k ? 'pred' : 'now'); $('#ci').value = CT.k; $('#cp').innerHTML = t(CT.play ? 'stop' : 'play');
}
function chart() {
  return shell(`<section class="wrap sec col"><div class="row"><div><h2>${t('chartN')}</h2><p class="inl mu">${t('chartsub')}</p></div><div><div class="rc" id="cc"></div><div class="rk inl" id="ck" style="color:#B4560B"></div></div></div>
${mapbox('mc', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${plain(D.chartN)}"><path d="${MP.nb}" fill="#E2E6E6"/><path d="${MP.land}" fill="#F7F6F0"/><path d="${MP.land}" fill="none" stroke="#A9B4BC" stroke-width="2"/><g id="cs"></g></svg>${cities('#4A6073')}<div id="cl"></div>`, 'full')}
<div class="ctl lt"><button class="btn inl" id="cp" data-a="cplay"></button><input id="ci" type="range" min="0" max="${CT.N}" value="0" aria-label="${plain(D.time)}"></div>
<div class="lk inl sm"><span><svg width="54" height="20" viewBox="0 0 54 20"><path d="M2 16H52M10 16l8-12 8 12M30 16l8-12 8 12" stroke="#2B659B" stroke-width="3" fill="#2B659B"/></svg> ${t('cfr')}</span><span><svg width="54" height="20" viewBox="0 0 54 20"><path d="M2 16H52" stroke="#B93A2E" stroke-width="3"/><path d="M10 16a8 8 0 0 1 16 0ZM30 16a8 8 0 0 1 16 0Z" fill="#B93A2E"/></svg> ${t('wfr')}</span><span><i style="height:0;border-top:3px solid #5B7286"></i>${t('isob')}</span></div></section>
<section class="grey"><div class="wrap sec col"><h2>${t('chread')}</h2><p style="max-width:800px;font-size:18px">${bi(chartText())}</p></div></section>
${stormList()}`);
}
function chartText() {
  const f = chartFrame(0), loc = (x, y) => { let b = 1e9, k = 0; B.c.forEach((c, i) => { const d = Math.hypot(c[4] - x, c[5] - y); if (d < b) { b = d; k = i; } }); return b > 110 ? [`${B.c[k][0]}${DIR[(Math.round(Math.atan2(x - B.c[k][4], -(y - B.c[k][5])) / (Math.PI / 4)) + 8) % 8][0]}方${B.c[k][3] === 1 ? '' : '海上'}`, B.c[k][1]] : [B.c[k][0] + '附近', B.c[k][1]]; };
  const lows = f.ext.filter((e) => !e[3]).sort((a, b) => a[2] - b[2]), highs = f.ext.filter((e) => e[3]).sort((a, b) => b[2] - a[2]), L0 = lows[0], H0 = highs[0], zh = [], a2 = [];
  if (L0) { const p = loc(L0[0], L0[1]); zh.push(`最深的低压在${p[0]}，中心 ${Math.round(L0[2])} 百帕，风绕着它逆时针吹。`); a2.push(`Barra infra: ${Math.round(L0[2])}, ${p[1]}.`); }
  if (H0) { const p = loc(H0[0], H0[1]); zh.push(`高压在${p[0]}，中心 ${Math.round(H0[2])} 百帕，那里天气平稳。`); a2.push(`Barra supra: ${Math.round(H0[2])}, ${p[1]}.`); }
  const w = E.waveStage(script, q0[st.c], now.t);
  if (w && w.stage >= -1 && w.stage < 3) { zh.push(`${w.e.name}的冷锋${w.stage < 1 ? '正从北方压下来' : '已经越过北方'}。`); a2.push('Al froma kasta venra.'); }
  zh.push('等压线越密的地方，风越大。'); return [zh.join(''), a2.join(' ')];
}
function stormList() {
  const l = SEASON.filter((s) => s.t < now.t + 5);
  return `<section class="wrap sec col"><h2>${t('storms')}</h2><p class="mu">${t('stormsub')}</p>${l.length ? `<div class="nm">${l.map((s, i) => { const d = E.dayToDate(Math.floor(s.t)), on = s.t > now.t - 2; return `<div class="${on ? 'on' : ''}"><b>${bi(s.n)}</b><span>${bi([`${d.m} 月 ${d.d} 日`, `${d.d} de ${MON[d.m - 1]}`])}</span></div>`; }).join('')}<div class="nx"><b>${bi(FL.NAMES[l.length % FL.NAMES.length])}</b><span>${t('nextname')}</span></div></div>` : ''}</section>`;
}
function startChart() { paintC(); bindZoom(); CT.iv ||= setInterval(() => { if (!CT.play || document.hidden) return; CT.k = CT.k >= CT.N ? 0 : CT.k + 1; paintC(); }, 420); }

/* ---------- 卫星云图 ---------- */
const SA = { k: 0, play: !matchMedia('(prefers-reduced-motion: reduce)').matches, f: new Map(), gen: 0, iv: 0, hold: 0 }, dark0 = script.filter((e) => e.kind === 'blackout');
const blacked = (tm, i) => dark0.some((e) => { const f = (a) => E.dateToDay(a[0], a[1], a[2]) + (a[3] || 0) / 28; return tm >= f(e.from2) && tm < f(e.to2) && (!e.cities || e.cities.includes(CN[i])); });
function satCanvas(k) {
  const g = SA.f.get(k); if (!g || g.cv) return g?.cv;
  const W = 236, H = 138, CW3 = 944, CH3 = 549, c = document.createElement('canvas'); c.width = CW3; c.height = CH3;
  const x = c.getContext('2d'), tm = R.t0 + k / 28, s = document.createElement('canvas'); s.width = W; s.height = H;
  const sx = s.getContext('2d'), im = sx.createImageData(W, H), sm = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  for (let j = 0; j < H; j++) { const la = 82.126 - (-45 + j * 10) * .0678479, dl = .5 + .5 * Math.min(1, Math.max(-1, sunAlt(la, tm) / 8)); for (let i = 0; i < W; i++) { const o = j * W + i, a = g.c[o] / 255, h = g.h[o] / 255, z = o * 4, v = 120 + 70 * dl + 65 * h; im.data[z] = v; im.data[z + 1] = v + 2; im.data[z + 2] = v + 6; im.data[z + 3] = 255 * Math.min(1, a * (.8 + .2 * dl)); } }
  sx.putImageData(im, 0, 0);
  const gr = x.createLinearGradient(0, 0, 0, CH3); for (let j = 0; j <= 10; j++) { const la = 82.126 - (-50 + j * 137.2) * .0678479, dl = sm(.5 + sunAlt(la, tm) / 16); gr.addColorStop(j / 10, `rgba(3,9,18,${(.72 * (1 - dl)).toFixed(2)})`); }
  x.fillStyle = gr; x.fillRect(0, 0, CW3, CH3);
  B.c.forEach((ct, i) => { const al = sunAlt(LLC[i][1], tm); if (al > -4 || blacked(tm, i)) return; const px = (ct[4] - 150) * .4, py = (ct[5] + 50) * .4, r = ct[7] || E.KEYC.includes(ct[0]) ? 8 : 4.5, rg = x.createRadialGradient(px, py, 0, px, py, r); rg.addColorStop(0, 'rgba(255,226,150,1)'); rg.addColorStop(.35, 'rgba(255,196,90,.6)'); rg.addColorStop(1, 'rgba(255,180,70,0)'); x.fillStyle = rg; x.fillRect(px - r, py - r, r * 2, r * 2); });
  x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, CW3, CH3);
  g.cv = c; return c;
}
function paintS() {
  const cv = $('#sv'); if (!cv) return;
  const x = cv.getContext('2d'), f = satCanvas(SA.k); x.clearRect(0, 0, 944, 549); if (f) x.drawImage(f, 0, 0);
  $('#sc2').textContent = plain(rtime(SA.k)); $('#sk').innerHTML = f ? t(SA.k ? 'past' : 'now') : t('load'); $('#si').value = SA.k; $('#sp2').innerHTML = t(SA.play ? 'stop' : 'play');
}
function satellite() {
  return shell(`<section class="dark"><div class="wrap sec col" style="gap:20px"><div class="row"><div><h2>${t('satN')}</h2><div class="inl" style="color:#C9DCEC">${t('satsub')}</div></div><div><div class="rc" id="sc2"></div><div class="rk inl" id="sk"></div></div></div>
${mapbox('ms', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.nb}" fill="#3D4A46"/><path d="${MP.land}" fill="#46574C"/><path d="${MP.river}" fill="#1D3A55"/></svg><canvas id="sv" width="944" height="549" role="img" aria-label="${plain(D.satN)}"></canvas><svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" aria-hidden="true"><path d="${MP.land}" fill="none" stroke="#F0CD46" stroke-opacity=".75" stroke-width="2"/></svg>${cities('#fff')}`, 'full', 'background:#10263C')}
<div class="ctl"><button class="btn inl" id="sp2" data-a="splay"></button><input id="si" type="range" min="-27" max="0" value="0" aria-label="${plain(D.time)}"></div></div></section>`);
}
function startSat() {
  if (!SA.gen) {
    SA.gen = 1; R.t0 = Math.floor(now.t * 28) / 28;
    onFrame = (g) => { SA.f.set(g.frame, g); if (g.frame === SA.k) paintS(); };
    worker.postMessage({ kind: 'sat', t: R.t0, script, frames: Array.from({ length: 28 }, (_, i) => -i) });
    SA.iv = setInterval(() => { if (!SA.play || document.hidden) return; if (SA.k >= 0) { if (SA.hold++ > 5 && SA.f.has(-27)) { SA.k = -27; SA.hold = 0; } else return; } else if (SA.f.has(SA.k + 1)) SA.k++; else return; paintS(); }, 200);
  }
  paintS(); bindZoom();
}

/* ---------- 实况 ---------- */
const OB = { lay: 0, rows: null, acc: null }, obsT = () => Math.floor(now.t * 28) / 28, obs = (i, tm) => E.now(trueMom(tm), q0[i]);
function obsRows() {
  const t0 = obsT(); if (OB.rows && OB.t === t0) return OB.rows;
  OB.t = t0; OB.acc = null;
  return OB.rows = B.c.map((c, i) => { const o = obs(i, t0); let mm = 0, hi2 = -99, lo = 99; for (let h = 0; h < 28; h += 2) { const z = obs(i, t0 - h / 28); mm += z.mm * 2; hi2 = Math.max(hi2, z.T); lo = Math.min(lo, z.T); } return { i, ...o, r24: mm, hi2, lo, p: FL.pressure(E, trueMom(t0), q0[i]), dp: FL.pressure(E, trueMom(t0), q0[i]) - FL.pressure(E, trueMom(t0 - 3 / 28), q0[i]) }; });
}
function accuracy() { // 过去 7 天，提前 1、3、5 天报的最高气温，误差在一度以内的比例
  if (OB.acc) return OB.acc;
  const ix = B.c.map((_, i) => i).filter((i) => i % 4 === 0), mk = (o) => { const c = new Map(); return { M: (d, h) => { const k = d * 100 + h; if (!c.has(k)) c.set(k, E.moment(B, d + h / 28, o)); return c.get(k); } }; };
  const tr = mk({ script }), real = new Map(), R1 = (i, d) => { const k = d * 1000 + i; if (!real.has(k)) real.set(k, E.daySummary(B, q0[i], d, tr, 2)); return real.get(k); };
  return OB.acc = [1, 3, 5].map((ld) => { let ok = 0, n = 0, e = 0, rr = 0; for (let d = now.day - 7; d < now.day; d++) { const o = mk({ issue: d - ld, script }); for (const i of ix) { const f = E.daySummary(B, q0[i], d, o, 2), r = R1(i, d); n++; e += Math.abs(f.hi - r.hi); if (Math.abs(f.hi - r.hi) <= 1) ok++; if ((f.mm > 1) === (r.mm > 1)) rr++; } } return { ld, ok: Math.round(ok / n * 100), e: (e / n).toFixed(1), rr: Math.round(rr / n * 100) }; });
}
function observations() {
  const rows = obsRows(), me = rows[st.c], t0 = OB.t, L = OB.lay, best = (f) => rows.reduce((a, b) => f(b) > f(a) ? b : a), keys = ['叙拉古', '温尔斯特', '米斯特', '图尔梅克', '伊斯克莫', '埃尔登', '切尔'];
  const val = (r) => [`${m(Math.round(r.T))}°`, `${r.lv}`, r.r24 >= .5 ? `${Math.round(r.r24)}` : '0', `${Math.round(r.p)}`][L];
  const pts = Array.from({ length: 29 }, (_, k) => { const tm = t0 + (k - 28) / 28; return { k, o: obs(st.c, tm).T, f: E.now(E.moment(B, tm, { issue: now.day - 1, script }), q0[st.c]).T }; }), W = 1100, HH = 280, l = 52, b = 36, all = pts.flatMap((p) => [p.o, p.f]), y0 = Math.floor(Math.min(...all) - 1), y1 = Math.ceil(Math.max(...all) + 1), x = (k) => l + k / 28 * (W - l - 12), y = (v) => 12 + (y1 - v) / (y1 - y0) * (HH - b - 12), ln = (f) => 'M' + pts.map((p) => `${x(p.k).toFixed(1)},${y(f(p)).toFixed(1)}`).join(' '), stp = y1 - y0 > 12 ? 5 : 2, gr = []; for (let v = Math.ceil(y0 / stp) * stp; v <= y1; v += stp) gr.push(v);
  const ext = [[D.obhot, best((r) => r.T), (r) => `${m(Math.round(r.T))}°`], [D.obcold, best((r) => -r.T), (r) => `${m(Math.round(r.T))}°`], [D.obwind, best((r) => r.sp), (r) => plain([`${r.lv} 级`, `${r.lv} gral`])], [D.obwet, best((r) => r.r24), (r) => `${Math.round(r.r24)} mm`]];
  const tr = (r) => `<tr${r.i === st.c ? ' style="font-weight:700"' : ''}><td>${bi(cname(r.i))}</td><td><span class="wd">${icon(r.ic, 30, sunAlt(LLC[r.i][1], t0) < -1)} ${plain(WX[r.ic])}</span></td><td>${m(r.T.toFixed(1))}°</td><td style="white-space:nowrap">${plain(wnd(r.dir, r.lv))}</td><td>${r.r24 >= .1 ? r.r24.toFixed(1) : '0'}</td><td style="white-space:nowrap">${Math.round(r.p)} ${r.dp > .4 ? '↑' : r.dp < -.4 ? '↓' : ''}</td></tr>`, ord = [...rows].sort((a, z) => (z.i === st.c) - (a.i === st.c) || keys.includes(CN[z.i]) - keys.includes(CN[a.i]) || B.c[z.i][7] - B.c[a.i][7] || a.i - z.i), head = `<thead><tr><th>${t('hcity')}</th><th>${t('weather')}</th><th>${t('temp')}</th><th>${t('wind')}</th><th>${t('ob24')}</th><th>${t('obp')}</th></tr></thead>`, ac = accuracy();
  return shell(`<section class="wrap sec col"><div class="row"><div><h2>${t('obsN')}</h2><p class="inl mu">${bi([`${hour(t0)[0]}观测，188 座气象站，每小时更新`, `${hour(t0)[1]}, 188 meteoromek`])}</p></div><div class="btns sm">${['temp', 'windT', 'rainT', 'obp0'].map((k, i) => `<button class="btn" data-a="ob" data-v="${i}" aria-pressed="${L === i}">${plain(D[k])}</button>`).join('')}</div></div>
${mapbox('mo', `${baseMap('')}${rows.map((r) => { const c = B.c[r.i], q = L ? null : tc(r.T); return `<button class="pk ${r.i === st.c ? 'on' : keys.includes(c[0]) ? '' : c[7] ? 'po' : c[2] === c[0] + '省' ? 'l2' : 'l3'}" data-a="city" data-v="${r.i}" style="left:${X(c[4])};top:${Yp(c[5])}${q && r.i !== st.c ? `;background:${q[1]};color:${q[2]}` : ''}"><b>${val(r)}</b><span>${plain(cname(r.i))}</span></button>`; }).join('')}`, 'full')}
<div class="bul">${ext.map(([n, r, f]) => `<div><h3>${bi(n)}</h3><p style="font-size:30px;font-weight:700;line-height:1.2">${f(r)}</p><p>${bi(cname(r.i))}</p></div>`).join('')}</div></section>
<section class="grey"><div class="wrap sec col"><h2>${bi([`${CN[st.c]}过去一天的气温`, `Termanta de ${B.c[st.c][1]}`])}</h2><div class="scroll" tabindex="0"><svg class="pl" viewBox="0 0 ${W} ${HH}" role="img" aria-label="${plain(D.temp)}">${gr.map((v) => `<path d="M${l} ${y(v)}H${W - 12}" stroke="${v ? '#DCE5EC' : '#8FA6B8'}"/><text x="${l - 10}" y="${y(v) + 5}" text-anchor="end">${m(v)}°</text>`).join('')}<path d="${ln((p) => p.f)}" fill="none" stroke="#B4560B" stroke-width="2" stroke-dasharray="7 5"/><path d="${ln((p) => p.o)}" fill="none" stroke="#0D2C45" stroke-width="3" stroke-linejoin="round"/>${pts.filter((p) => p.k % 4 === 0).map((p) => `<text x="${x(p.k)}" y="${HH - 10}" text-anchor="${p.k === 28 ? 'end' : 'middle'}">${pad(Math.floor(((t0 + (p.k - 28) / 28 + 1e-6) % 1) * 28))}:00</text>`).join('')}</svg></div><div class="lk inl"><span><i style="height:3px;background:#0D2C45"></i>${t('oblab')}</span><span><i style="height:0;border-top:2px dashed #B4560B"></i>${t('fclab')}</span></div></div></section>
<section class="wrap sec col"><h2>${t('accN')}</h2><p class="mu">${t('accsub')}</p><div class="bul">${ac.map((a) => `<div><h3>${bi([`提前 ${a.ld} 天`, `${a.ld} kana ante`])}</h3><p style="font-size:30px;font-weight:700;line-height:1.2">${a.ok}%</p><p>${bi([`平均差 ${a.e} 度，有没有雨雪报对 ${a.rr}%`, `Al premiral kavo esta dista ${a.e}° de al verdik en egal; si lavra o nevora kiru venra, al premiral kavo esta verdik en ${a.rr}%`])}</p></div>`).join('')}</div></section>
<section class="grey"><div class="wrap sec col"><h2>${t('obtab')}</h2><div class="scroll"><table class="tb sm">${head}<tbody>${ord.slice(0, 14).map(tr).join('')}</tbody></table></div><details><summary class="btn" style="display:inline-flex;align-items:center">${t('oball')}</summary><div class="scroll"><table class="tb sm">${head}<tbody>${ord.slice(14).map(tr).join('')}</tbody></table></div></details></div></section>`);
}

/* ---------- 城际道路 ---------- */
const ROADS = RDJ.e, RN = RDJ.r, shield = (n) => `<span class="sh ${n[0] === 'M' ? 'm' : n.length === 3 ? 'p' : ''}">${n}</span>`, RD = { a: -1, b: -1, d: 0, n: '', st: true, lv: new Map() }, RL = [[D.rd0, '#7F97AC', '#fff'], [D.rd1, '#F5CB45', '#14202B'], [D.rd2, '#F28C38', '#14202B'], [D.rd3, '#D2333A', '#fff']];
const WHYR = { 积雪: 'Nevora', 横风: 'Vernatorva', 沙尘: 'Dunatorva', 大雾: 'Nebra', 严寒: 'Froma', 暴雨: 'Lavra', 结冰: 'Geljara', 吹雪: 'Nevoratorva', 清雪: 'Nevora' };
// 最坏的天气封路。小路没有人手清雪，坏一级就封；雪封的路，第二天只要还有雪就继续封
function roadDay(d) {
  if (RD.lv.has(d)) return RD.lv.get(d);
  const prev = d >= 0 ? roadDay(d - 1) : null, r = roadRaw(d).map((z, k) => { const minor = rkind(RN[ROADS[k][5]].n) === 'o', was = prev?.[k].l === 3 && /雪/.test(prev[k].why); return z.l >= (minor ? 2 : 3) || (was && z.l >= 2) ? { l: 3, why: was && !/雪/.test(z.why) ? '清雪' : z.why } : z; });
  RD.lv.set(d, r); return r;
}
const reopen = (k, d) => { for (let e = d + 1; e <= 6; e++) if (roadDay(e)[k].l < 3) return e; return -1; };
function roadRaw(d) {
  const c = new Map(), O = { M: (dd, h) => { if (!c.has(h)) c.set(h, E.moment(B, dd + h / 28, opt)); return c.get(h); } };
  RD.q ||= ROADS.map((e) => [.2, .5, .8].map((u) => { const p = B.c[e[0]], q = B.c[e[1]], f = (a, m2, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m2 + u * u * b; return E.site(B, f(p[4], e[2], q[4]), f(p[5], e[3], q[5])); }));
  const r = RD.q.map((qs) => qs.map((q) => FL.roadLevel(E.daySummary(B, q, now.day + d, O, 4))).reduce((a, b) => b.l > a.l ? b : a));
  return r;
}
function route(a, b, shut) {
  const D0 = B.c.map(() => 1e9), pv = [], done = new Set(); D0[a] = 0;
  RD.adj ||= B.c.map((_, i) => ROADS.map((e, k) => [e, k]).filter(([e]) => e[0] === i || e[1] === i).map(([e, k]) => [e[0] === i ? e[1] : e[0], e[4], k]));
  for (;;) { let u = -1; D0.forEach((v, i) => { if (!done.has(i) && v < 1e9 && (u < 0 || v < D0[u])) u = i; }); if (u < 0 || u === b) break; done.add(u); for (const [v, w0, k] of RD.adj[u]) { const w = w0 + (shut && shut[k].l === 3 ? 1400 * (reopen(k, RD.d) < 0 ? 4 : reopen(k, RD.d) - RD.d) : 0); if (D0[u] + w < D0[v]) { D0[v] = D0[u] + w; pv[v] = [u, k]; } } }
  if (D0[b] >= 1e9) return null;
  const o = []; for (let v = b; v !== a;) { const [u, k] = pv[v]; o.unshift({ a: u, b: v, k, km: ROADS[k][4] }); v = u; } return o;
}
function plan(legs, d0) { // 早上 8 时出发，每天最多开 12 小时，入夜前投宿
  let d = d0, h = 8, drove = 0;
  for (const g of legs) {
    for (let n = 0; n < 3; n++) { const r = d <= 6 ? roadDay(d)[g.k] : null, hrs = g.km / (100 * [1, .85, .6, .4][r ? r.l : 0]); if (drove && drove + hrs > 12) { d++; h = 8; drove = 0; continue; } if (r?.l === 3) { g.wait = (g.wait || 0) + 1; d++; h = 8; drove = 0; n = -1; continue; } Object.assign(g, { d, h, hrs, r, t2: h + hrs }); h += hrs; drove += hrs; break; }
  }
  return legs;
}
function roads() {
  if (RD.a < 0) { RD.a = st.c; RD.b = CN.indexOf(CN[st.c] === '埃尔登' ? '叙拉古' : '埃尔登'); }
  const lv = roadDay(RD.d), r0 = route(RD.a, RD.b), r1 = r0 && route(RD.a, RD.b, lv), r = r1 && !r1.some((g) => lv[g.k].l === 3) ? r1 : r0, away = r0 && r0.map((g) => g.k).join() !== r.map((g) => g.k).join() ? r0.filter((g) => lv[g.k].l === 3) : [], legs = r && plan(r, RD.d), set = new Set((legs || []).map((g) => g.k)), worst = legs?.length ? legs.reduce((x, y) => (y.r?.l || 0) > (x.r?.l || 0) ? y : x) : null, via = legs ? legs.map((g) => RN[ROADS[g.k][5]].n).filter((n, i, l) => n !== l[i - 1]) : [], waits = (legs || []).filter((g) => g.wait), stuck = waits.some((g) => g.d > 6), vl = stuck || waits[0] === legs?.[0] && waits.length ? 3 : waits.length ? 2 : worst?.r?.l || 0, tot = legs ? legs.reduce((s, g) => s + g.km, 0) : 0, last = legs?.[legs.length - 1], cnt = [0, 1, 2, 3].map((l) => lv.filter((z) => z.l === l).length);
  const opts = (v) => ['west', 'high', 'east'].map((k, g) => `<optgroup label="${plain(D[k])}">${B.c.map((c, i) => c[3] === g ? `<option value="${i}"${i === v ? ' selected' : ''}>${plain(cname(i))}</option>` : '').join('')}</optgroup>`).join(''), path = (e) => `M${B.c[e[0]][4]},${B.c[e[0]][5]}Q${e[2]},${e[3]} ${B.c[e[1]][4]},${B.c[e[1]][5]}`;
  const say = !legs ? D.rdnone : !legs.length ? D.rdsame : [D.rdg0, D.rdg1, D.rdg2, D.rdg3][vl];
  return shell(`<section class="wrap sec col"><h2>${t('roadN')}</h2><div class="btns"><label class="fld">${t('rdfrom')}<select id="ra" class="btn">${opts(RD.a)}</select></label><label class="fld">${t('rdto')}<select id="rbb" class="btn">${opts(RD.b)}</select></label><label class="fld">${t('rdday')}<select id="rdd" class="btn">${[0, 1, 2, 3, 4, 5, 6].map((d) => `<option value="${d}"${d === RD.d ? ' selected' : ''}>${plain(dn(d))}</option>`).join('')}</select></label></div>
<div class="qx" style="border-color:${RL[vl][1]}"><b class="vd">${legs?.length ? plain(RL[vl][0]) : '—'}</b><div><h3>${bi(say)}</h3>${legs?.length ? `<span>${bi([`全程约 ${tot} 公里，${last.d === RD.d ? `${hm(last.t2)} 前后到达` : `${dn(last.d)[0]} ${hm(last.t2 % 28)} 前后到达，路上住 ${last.d - RD.d} 夜`}${waits.length ? `。${waits.map((g) => `${CN[g.a]}到${CN[g.b]}封路，要等 ${g.wait} 天`).join('；')}` : worst.r?.l ? `。最难走的是${CN[worst.a]}到${CN[worst.b]}，${worst.r.why}` : ''}。`, `${tot} km, ${dn(last.d)[1]} ${hm(last.t2 % 28)}.`])}</span>` : ''}${away.length ? `<span class="inl"><b>${bi([`已为你绕开 ${[...new Set(away.map((g) => RN[ROADS[g.k][5]].n))].join('、')}，那里封路。`, `Vira kavo fara ena trava dista de ${[...new Set(away.map((g) => RN[ROADS[g.k][5]].n))].join(', ')}; lo veras esta klosa.`])}</b></span>` : ''}${via.length ? `<span class="btns" style="gap:6px">${via.map(shield).join('')}</span>` : ''}<span class="mu">${t('rdsafe')}</span></div></div>
${mapbox('mrd', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${plain(D.roadN)}"><path d="${MP.nb}" fill="#E2E6E6"/><path d="${MP.land}" fill="#F7F6F0"/><path d="${MP.border}" fill="none" stroke="#DCDDD6" stroke-width="1.5"/><path d="${MP.river}" fill="#B9D3E4"/><path d="${MP.land}" fill="none" stroke="#8C9BA6" stroke-width="2"/>${roadLines(lv, set, path)}</svg>${cities()}${RD.st ? roadPins(lv) + shutPins(lv) : ''}${legs?.length ? `<div class="rp0" style="left:${X(B.c[RD.a][4])};top:${Yp(B.c[RD.a][5])}">${plain(D.rdA)}</div><div class="rp0" style="left:${X(B.c[RD.b][4])};top:${Yp(B.c[RD.b][5])}">${plain(D.rdB)}</div>` : ''}${RN.map((r) => { const M0 = r.n[0] === 'M', k = M0 && r.n.length === 2, e = ROADS[r.k[Math.floor(r.k.length * .36)]], p = B.c[e[0]], q = B.c[e[1]]; return `<button class="shp ${k ? '' : M0 ? 'l2' : r.n.length === 3 ? 'l3' : 'l4'}" data-a="rn" data-v="${r.n}" style="left:${X((p[4] + 2 * e[2] + q[4]) / 4)};top:${Yp((p[5] + 2 * e[3] + q[5]) / 4)}">${shield(r.n)}</button>`; }).join('')}`, 'full')}
<div class="row"><div class="lk inl sm"><b>${t('rdcls')}</b>${[['m1', 'rdk1'], ['m2', 'rdk2'], ['p', 'rdk3'], ['o', 'rdk4']].map(([c, k]) => `<span><svg width="44" height="16" viewBox="0 0 44 16" aria-hidden="true">${RK[c].map((z) => `<path d="M2 8H42" stroke="${z[0]}" stroke-width="${z[1] * .85}" ${z[2] || ''}/>`).join('')}</svg> ${t(k)}</span>`).join('')}</div><button class="btn inl" data-a="rst" aria-pressed="${RD.st}">${t('rdshow')}</button></div>
${RD.st ? `<div class="lk inl sm"><b>${t('rdst')}</b>${[1, 2].map((l) => `<span><i style="height:14px;background:${RL[l][1]}"></i>${bi(RL[l][0])} ${cnt[l]}</span>`).join('')}<a href="#shut" style="display:flex;gap:6px;align-items:center"><span class="ngi s">${NOGO}</span><svg width="44" height="14" aria-hidden="true"><path d="M0 7H44" stroke="#C8202A" stroke-width="12"/><path d="M0 7H44" stroke="#fff" stroke-width="8" stroke-dasharray="8 8"/></svg> ${bi(RL[3][0])} ${cnt[3]}</a><span class="mu">${t('rdrest')}</span></div>` : ''}</div></section>
${legs?.length ? `<section class="grey"><div class="wrap sec col"><h2>${t('rdlegs')}</h2><div class="scroll"><table class="tb sm"><thead><tr><th>${t('rdno')}</th><th>${t('rdleg')}</th><th>${t('rdkm')}</th><th>${t('rdwhen')}</th><th>${t('rdst')}</th><th>${t('rdend')}</th></tr></thead><tbody>${legs.map((g) => { const z = g.d <= 6 ? at(g.b, now.day + g.d + Math.min(27.9, g.t2) / 28) : null, l = g.r?.l || 0; return `<tr><td>${shield(RN[ROADS[g.k][5]].n)}</td><td><b>${bi([`${CN[g.a]} → ${CN[g.b]}`, `${B.c[g.a][1]} → ${B.c[g.b][1]}`])}</b></td><td style="white-space:nowrap">${g.km} km</td><td style="white-space:nowrap">${plain(dn(g.d))} ${hm(g.h)}–${hm(Math.min(27.98, g.t2))}${isNight(B.c[g.b][6], g.d, g.t2) ? ` <span class="mu">${plain(D.rddark)}</span>` : ''}</td><td>${g.r ? `<span class="chip" style="background:${RL[l][1]};color:${RL[l][2]}">${plain(RL[l][0])}</span> ${g.r.why ? plain([g.r.why, WHYR[g.r.why]]) : ''}` : plain(D.rdfar)}</td><td>${z ? `<span class="wd">${icon(z.ic, 30, isNight(B.c[g.b][6], g.d, g.t2))} ${m(Math.round(z.T))}°</span>` : ''}</td></tr>`; }).join('')}</tbody></table></div><p class="mu">${t('rdnote')}</p></div></section>` : ''}${shutList(lv)}${roadTable(lv)}`);
}

// 等级看线的画法，路况看线外的色带和图标
const RK = { m1: [['#1F5FA3', 9], ['#fff', 2]], m2: [['#1F5FA3', 5]], p: [['#14805C', 4, 'stroke-dasharray="none"']], o: [['#8795A1', 2, 'stroke-dasharray="6 4"']] }, rkind = (n) => n[0] === 'M' ? (n.length === 2 ? 'm1' : 'm2') : n.length === 3 ? 'p' : 'o';
function roadLines(lv, set, path) {
  const w = (v) => `calc(${v * 2}px / var(--z, 1))`, ly = (es, col, v, x = '') => es.length ? `<path d="${es.map(path).join('')}" fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:${w(v)}${x}"/>` : '', of = (k) => ROADS.filter((e) => rkind(RN[e[5]].n) === k), rt = ROADS.filter((_, k) => set.has(k)), pick = ROADS.filter((e) => RN[e[5]].n === RD.n);
  return ly(pick, '#7DB2D6', 13, ';stroke-opacity:.7') + ly(rt, '#0D2C45', 14) + ly(rt, '#fff', 11.5) + (RD.st ? [1, 2].map((l) => ly(ROADS.filter((_, k) => lv[k].l === l), RL[l][1], 10)).join('') : '') + ['o', 'p', 'm2', 'm1'].map((k) => RK[k].map((z) => ly(of(k), z[0], z[1] * .62, k === 'o' ? `;stroke-dasharray:${w(4)} ${w(3)};stroke-linecap:butt` : '')).join('')).join('') + (RD.st ? ly(ROADS.filter((_, k) => lv[k].l === 3), '#fff', 9) + ly(ROADS.filter((_, k) => lv[k].l === 3), '#C8202A', 7) + ly(ROADS.filter((_, k) => lv[k].l === 3), '#fff', 5, `;stroke-dasharray:${w(6)} ${w(6)};stroke-linecap:butt`) : '') + `<g fill="none" stroke="transparent" style="stroke-width:${w(8)}">${ROADS.map((e, k) => `<path d="${path(e)}"><title>${RN[e[5]].n} ${CN[e[0]]}–${CN[e[1]]} ${e[4]} km ${lv[k].why || plain(RL[0][0])}</title></path>`).join('')}</g>`;
}
const NOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C8202A" stroke="#fff" stroke-width="2"/><path d="M6 12H18" stroke="#fff" stroke-width="4"/></svg>';
const onRoad = (k, u) => { const e = ROADS[k], f = (a, m2, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m2 + u * u * b; return [f(B.c[e[0]][4], e[2], B.c[e[1]][4]), f(B.c[e[0]][5], e[3], B.c[e[1]][5])]; };
function shutPins(lv) { // 封路：中间一块牌，放大后两头各一块
  const seen = [];
  return ROADS.map((e, k) => { if (lv[k].l < 3) return ''; const c = onRoad(k, .5), near = seen.some((d) => Math.hypot(d[0] - c[0], d[1] - c[1]) < 85); if (!near) seen.push(c); return [...(near ? [] : [[.5, 'shm']]), [.1, 'she'], [.9, 'she']].map(([u, c]) => { const p = onRoad(k, u); return `<div class="ng ${c}" title="${RN[e[5]].n} ${plain([`${CN[e[0]]}–${CN[e[1]]} ${lv[k].why}`, `${B.c[e[0]][1]} – ${B.c[e[1]][1]}, ${wy(lv[k].why)}`])}" style="left:${X(p[0])};top:${Yp(p[1])}">${NOGO}</div>`; }).join(''); }).join('');
}
function shutList(lv) {
  const l = []; let n = 0; // 同一条路上相连、同时恢复的路段并成一行
  RN.forEach((r) => { let cur = null; r.k.forEach((k, i) => { if (lv[k].l < 3) { cur = null; return; } n++; const o = reopen(k, RD.d); if (cur && cur.o === o) { cur.b = r.o[i + 1]; cur.m++; cur.why.add(lv[k].why); } else l.push(cur = { r, a: r.o[i], b: r.o[i + 1], o, m: 1, why: new Set([lv[k].why]) }); }); });
  const rank = (z) => (z.r.n[0] === 'M' ? 0 : 1000) + (z.r.n.length * 100) + z.r.n.charCodeAt(1); l.sort((x, y) => rank(x) - rank(y));
  const row = (z) => `<tr><td>${shield(z.r.n)}</td><td><b>${bi([`${CN[z.a]} – ${CN[z.b]}${z.m === z.r.k.length && z.m > 1 ? '，全线' : ''}`, `${B.c[z.a][1]} – ${B.c[z.b][1]}`])}</b></td><td>${[...z.why].map((w) => plain([w, WHYR[w]])).join(plain(['、', ', ']))}</td><td>${z.o < 0 ? t('rdnever') : bi([`预计${z.o > 1 ? ' ' : ''}${dn(z.o)[0]}`, dn(z.o)[1]])}</td></tr>`, tab = (x) => `<div class="scroll"><table class="tb sm"><thead><tr><th>${t('rdno')}</th><th>${t('rdleg')}</th><th>${t('rdwhy')}</th><th>${t('rdopen')}</th></tr></thead><tbody>${x.map(row).join('')}</tbody></table></div>`;
  return `<section class="wrap sec col" id="shut"><h2 style="display:flex;gap:14px;align-items:center"><span class="ngi">${NOGO}</span>${t('rdshut')}</h2>${l.length ? `<p>${bi([`${dn(RD.d)[0]}全国有 ${n} 段路封闭。看到封路牌和放下的栏杆，请不要绕过去，救援车也进不来。`, `${dn(RD.d)[1]}, ${n} veras esta klosa en al soma Ataliar. Si ena miri un torma de vera klosa o un klosmo, nova trava eks olu, doru: anke al motrals de salvakorda ni povu entra.`])}</p>${tab(l.slice(0, 10))}${l.length > 10 ? `<details><summary class="btn inl" style="display:inline-flex;align-items:center">${t('rdmore')}</summary>${tab(l.slice(10))}</details>` : ''}` : `<p>${bi([`${dn(RD.d)[0]}没有封路。`, 'Ni vera klosa.'])}</p>`}</section>`;
}
function roadPins(lv) { // 每条路每种原因只放一个图标
  const ic = { 积雪: 'snow', 吹雪: 'snow', 结冰: 'ice', 横风: 'wind', 沙尘: 'dust', 大雾: 'fog', 严寒: 'cold', 暴雨: 'rain' }, o = [];
  RN.forEach((r) => { const by = {}; r.k.forEach((k) => { if (lv[k].l && lv[k].l < 3) (by[lv[k].why] ||= []).push(k); }); for (const [w, ks] of Object.entries(by)) { const k = ks.reduce((a, b) => lv[b].l > lv[a].l ? b : a, ks[ks.length >> 1]); o.push({ k, w, l: lv[k].l }); } });
  const at0 = (k) => { const e = ROADS[k], u = .72, f = (a, m2, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m2 + u * u * b; return [f(B.c[e[0]][4], e[2], B.c[e[1]][4]), f(B.c[e[0]][5], e[3], B.c[e[1]][5])]; }, done = [];
  return o.sort((a, b) => b.l - a.l).map((z) => { const p = at0(z.k), hid = done.some((d) => Math.hypot(d[0] - p[0], d[1] - p[1]) < 75); if (!hid) done.push(p); return `<div class="pin rpn ${hid ? 'l2' : ''}" title="${plain([z.w, wy(z.w)])}" style="left:${X(p[0])};top:${Yp(p[1])};background:${RL[z.l][1]}">${hi(ic[z.w], RL[z.l][2])}</div>`; }).join('');
}
function roadTable(lv) {
  const row = (r) => { const w = r.k.reduce((a, k) => lv[k].l > lv[a].l ? k : a, r.k[0]), z = lv[w], a = r.o[0], b = r.o[r.o.length - 1], mid = r.o.slice(1, -1).filter((i) => E.KEYC.includes(CN[i]) || B.c[i][7]), e = ROADS[w]; return `<tr class="${RD.n === r.n ? 'on' : ''}"><td><button class="shb" data-a="rn" data-v="${r.n}">${shield(r.n)}</button></td><td>${bi([[a, ...mid, b].map((i) => CN[i]).join(' – '), [a, ...mid, b].map((i) => B.c[i][1]).join(' – ')])}</td><td style="white-space:nowrap">${r.km} km</td><td><span class="chip" style="background:${RL[z.l][1]};color:${RL[z.l][2]}">${plain(RL[z.l][0])}</span> ${z.l ? plain([`${CN[e[0]]}到${CN[e[1]]}，${z.why}`, `${B.c[e[0]][1]} – ${B.c[e[1]][1]}, ${WHYR[z.why]}`]) : ''}</td></tr>`; };
  const head = `<thead><tr><th>${t('rdno')}</th><th>${t('rdends')}</th><th>${t('rdkm')}</th><th>${bi([dn(RD.d)[0] + '路况', dn(RD.d)[1]])}</th></tr></thead>`, g = (f) => RN.filter(f).sort((a, b) => Number(a.n.slice(1)) - Number(b.n.slice(1))), box = (h, l) => `<details><summary class="btn inl" style="display:inline-flex;align-items:center">${t(h)}</summary><div class="scroll"><table class="tb sm">${head}<tbody>${l.map(row).join('')}</tbody></table></div></details>`;
  return `<section class="wrap sec col"><h2>${t('rdall')}</h2><p style="max-width:860px">${t('rdrule')}</p><div class="scroll"><table class="tb sm qr2">${head}<tbody>${g((r) => r.n[0] === 'M' && r.n.length === 2).map(row).join('')}</tbody></table></div>${box('rdm2', g((r) => r.n[0] === 'M' && r.n.length > 2))}${box('rda', g((r) => r.n[0] === 'A'))}</section>`;
}

/* ---------- 海区 ---------- */
let SEAD = 0;
const seaQ = FL.SEAS.map((s) => E.site(B, s[2][0], s[2][1]));
function seaNow(k, d) { // 一天分前后两半
  const s = FL.SEAS[k], half = [0, 1].map((p) => { const o = [0, 4, 8, 12].map((h) => E.now(momAt(now.day + d + (p * 14 + h) / 28), seaQ[k])), lv = o.map((z) => z.lv), sp = Math.max(...o.map((z) => z.sp)); return { lo: Math.min(...lv), hi: Math.max(...lv), sp, dir: o[1].dir, T: o[1].T, ic: o.reduce((a, b) => b.mm > a.mm ? b : a).ic, mm: Math.max(...o.map((z) => z.mm)), fog: Math.max(...o.map((z) => z.fog)) }; });
  const hi2 = Math.max(half[0].hi, half[1].hi), hs = Math.max(...half.map((z) => FL.seaHeight(z.sp, s[4]))), v = half.some((z) => z.fog > .72 || z.mm > 2) ? D.vis0 : half.some((z) => z.mm > .3) ? D.vis1 : D.vis2, ice = seaQ[k].lat > 60 && half[0].T < -14;
  const w = wetWord(half), wind = (z) => [`${DIR[z.dir][0]}风 ${z.lo === z.hi ? z.lo : `${z.lo} 到 ${z.hi}`} 级`, `${DIR[z.dir][1]} ${z.lo === z.hi ? z.lo : z.lo + '-' + z.hi}`], a = wind(half[0]), b = wind(half[1]), ch = half[0].dir !== half[1].dir || Math.abs(half[0].hi - half[1].hi) > 1;
  return { s, hi: hi2, hs, v, l: hi2 >= 12 ? 4 : hi2 >= 10 ? 3 : hi2 >= 8 ? 2 : 0, dir: half[0].dir, text: [`${a[0]}${ch ? `，后转${b[0]}` : ''}。${w[0]}。${v[0]}。浪高 ${hs.toFixed(hs < 2 ? 1 : 0)} 米。${ice ? '有海冰，船身会结冰。' : ''}`, `${a[1]}${ch ? ', post ' + b[1] : ''}. ${w[1]}. ${v[1]}. ${hs.toFixed(hs < 2 ? 1 : 0)} m.${ice ? ' Geljara.' : ''}`] };
}
const wetWord = (h) => { const a = WX[h[0].ic], b = WX[h[1].ic]; return a[0] === b[0] ? a : [`${a[0]}，后${b[0]}`, `${a[1]}, post ${b[1].toLowerCase()}`]; };
function marine() {
  const l = FL.SEAS.map((_, k) => seaNow(k, SEAD)), g = l.filter((z) => z.l).sort((a, b) => b.l - a.l), nm = { 2: D.gale, 3: D.storm, 4: D.hurr };
  return shell(`<section class="wrap sec col"><div class="row"><h2>${t('seaN')}</h2><div class="btns sm">${[0, 1, 2].map((d) => `<button class="btn" data-a="sea" data-v="${d}" aria-pressed="${SEAD === d}">${plain(dn(d))}</button>`).join('')}</div></div>
${g.length ? `<div class="btns">${[4, 3, 2].map((k) => { const x = g.filter((z) => z.l === k); return x.length ? `<div class="tag inl" style="background:${WC[k][0]};color:${WC[k][3]};margin:0">${bi(nm[k])}${mode === 'at' ? ': ' : '：'}${x.map((z) => plain(z.s)).join(plain(['、', ', ']))}</div>` : ''; }).join('')}</div>` : `<p>${t('nogale')}</p>`}
${mapbox('msea', `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${plain(D.seaN)}">${l.map((z) => `<path d="${pd(z.s[3])}" fill="${z.l ? WC[z.l][0] : '#CFE1F0'}" fill-opacity="${z.l ? .6 : 1}" stroke="#fff" stroke-width="4"/>`).join('')}<path d="${MP.nb}" fill="#E2E6E6"/><path d="${MP.land}" fill="#F7F6F0" stroke="#8C9BA6" stroke-width="2"/></svg>${cities().replaceAll('class="cy "', 'class="cy l2"')}${l.map((z) => `<div class="pk sea" style="left:${X(Math.max(225, z.s[2][0]))};top:${Yp(z.s[2][1])}"><b>${plain(z.s)}</b><span><svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true" style="transform:rotate(${z.dir * 45 + 180}deg)"><path d="M8 1 13 14 8 11 3 14Z" fill="#0D2C45"/></svg> ${z.hi}${plain([' 级', ' gral'])}</span></div>`).join('')}`, 'full')}</section>
<section class="grey"><div class="wrap sec col"><h2>${t('seacast')}</h2><div class="cast"><p>${bi([`阿特利尔国家气象厅，${dfull(E.dayToDate(now.day + SEAD))[0]}海区播报。${g.length ? `${[4, 3, 2].map((k) => { const x = g.filter((z) => z.l === k); return x.length ? `${nm[k][0]}，${x.map((z) => z.s[0]).join('，')}。` : ''; }).join('')}` : '没有大风警报。'}`, `Meteorofra de Ataliar, ${dfull(E.dayToDate(now.day + SEAD))[1]}.`])}</p>${l.map((z) => `<p><b>${bi([z.s[0], z.s[1]])}</b>${bi(z.text)}</p>`).join('')}<p>${bi(['播报完毕。愿安卡洛斯神祝福你的航程。', 'Fara Ankalos dovo ena vorisa.'])}</p></div><p><a href="text/${mode === 'zh' ? 'marine-zh' : 'marine'}.html">${t('textsea')}</a></p></div></section>`);
}

/* ---------- 山地与雪崩 ---------- */
let HL = 0, HLD = 0;
const hillQ = FL.HILLS.map((h) => E.site(B, h[2], h[3])), AV = [null, ['低', 'Lev', '#7DB2D6', '#0D2C45'], ['中', 'Meno', '#F5CB45', '#14202B'], ['较大', 'Mora', '#F28C38', '#14202B'], ['大', 'Grava', '#D2333A', '#fff'], ['极大', 'Supra', '#6B1016', '#fff']], AVT = [null, D.av1, D.av2, D.av3, D.av4, D.av5], hmemo = new Map();
function hillDay(k, d) { const key = k * 100 + d; if (!hmemo.has(key)) hmemo.set(key, E.daySummary(B, hillQ[k], now.day + d, { M: (dd, h) => (dd < now.day ? trueMom : momAt)(dd + h / 28) }, 4)); return hmemo.get(key); }
function hillAv(k, d) {
  let n72 = 0, pack = 0; for (let j = d - 12; j <= d; j++) { const o = hillDay(k, j), c = o.cm * 1.6; pack += c * (o.hi > 1 ? .3 : 1); if (j > d - 3) n72 += c; }
  const base = hillQ[k].T[now.m - 1] < -2 ? 40 : 0, o = hillDay(k, d);
  return { l: FL.avalanche(n72, pack + base, o), n72, lee: (o.dir + 4) % 8, o };
}
function mountain() {
  const av = FL.HILLS.map((_, k) => hillAv(k, HLD)), h = FL.HILLS[HL], q = hillQ[HL], a = av[HL], S = [4, 10, 16, 22].map((hr) => ({ hr, z: E.now(momAt(now.day + HLD + hr / 28), q) }));
  const row = (alt) => `<tr><th scope="row" style="white-space:nowrap">${alt === 9438 ? bi([`山顶 ${alt} 米`, `Supra ${alt} m`]) : bi([`${alt} 米`, `${alt} m`])}</th>${S.map(({ z }) => { const T = FL.lapse(z.T, h[4], alt), sp = z.sp * Math.min(2.2, Math.max(.6, 1 + (alt - h[4]) / 2600)) + Math.max(0, alt - 3000) / 1000 * 1.8, f = FL.chill(T, sp), b = tc(T); return `<td><span class="tc" style="background:${b[1]};color:${b[2]}">${m(Math.round(T))}°</span> <span class="mu">${plain([`体感 ${m(Math.round(f))}°，风 ${E.level(sp)} 级`, `${m(Math.round(f))}°, ${E.level(sp)} gral`])}</span></td>`; }).join('')}</tr>`;
  const z0 = S[1].z, frz = Math.round((h[4] + z0.T / 6.5 * 1000) / 100) * 100, T0 = FL.lapse(z0.T, h[4], h[5][h[5].length - 1]), worst = Math.max(...S.map((s) => s.z.lv)), snow = Math.round(a.o.cm * 1.6);
  const adv = a.l >= 4 || worst >= 10 ? D.hl3 : a.l === 3 || worst >= 8 || T0 < -45 ? D.hl2 : a.l === 2 || worst >= 6 ? D.hl1 : D.hl0;
  return shell(`<section class="wrap sec col"><div class="row"><h2>${t('hillN')}</h2><div class="btns sm">${[0, 1, 2].map((d) => `<button class="btn" data-a="hd" data-v="${d}" aria-pressed="${HLD === d}">${plain(dn(d))}</button>`).join('')}</div></div>
${mapbox('mh', `${baseMap('')}${cities().replaceAll('class="cy "', 'class="cy l2"')}${FL.HILLS.map((z, k) => `<button class="pk av ${k === HL ? 'on' : ''}" data-a="hl" data-v="${k}" style="left:${X((z[6] || z)[z[6] ? 0 : 2])};top:${Yp((z[6] || z)[z[6] ? 1 : 3])}"><b style="background:${AV[av[k].l][2]};color:${AV[av[k].l][3]}">${plain(AV[av[k].l])}</b><span>${plain([z[0], z[1]])}</span></button>`).join('')}`, 'full')}
<div class="lk inl sm"><b>${t('avN')}</b>${[1, 2, 3, 4, 5].map((l) => `<span><i style="background:${AV[l][2]}"></i>${bi(AV[l])}</span>`).join('')}</div></section>
<section class="grey"><div class="wrap sec col"><h2>${bi([h[0], h[1]])}</h2><h3>${bi(adv)}</h3><div class="scroll"><table class="tb sm"><thead><tr><th>${t('alt')}</th>${S.map((s) => `<th>${pad(s.hr)}:00 ${icon(s.z.ic, 30, isNight(q.lat, HLD, s.hr))}</th>`).join('')}</tr></thead><tbody>${[...h[5]].reverse().map(row).join('')}</tbody></table></div>
<div class="bul"><div><h3>${t('frz')}</h3><p>${bi(frz <= 0 ? ['全部在零度以下', 'Geljara en al volta'] : frz > h[5][h[5].length - 1] ? ['高过山顶，各处都在融化', 'Supra al gorka'] : [`约 ${frz} 米`, `${frz} m`])}</p></div><div><h3>${t('newsnow')}</h3><p>${bi([`当天约 ${snow} 厘米，三天合计约 ${Math.round(a.n72)} 厘米`, `${snow} cm, ${Math.round(a.n72)} cm en 3 kanas`])}</p></div><div><h3>${t('seeN')}</h3><p>${bi(S.some((s) => s.z.mm > .4) ? ['云会罩住山头，看不清路', 'Nulga su al gorka'] : S.some((s) => s.z.cloud > .7) ? ['云时有时无，看清退路再上', 'Nulga ko klara'] : ['能看得很远', 'Klara'])}</p></div></div></div></section>
<section class="wrap sec col"><h2>${t('avN')}</h2><div class="qx" style="border-color:${AV[a.l][2]}"><b>${a.l}</b><div><h3>${bi([`${h[0]}，危险程度${AV[a.l][0]}`, `${h[1]}, ${AV[a.l][1]}`])}</h3><span>${bi(AVT[a.l])}</span>${a.l > 1 ? `<span>${bi([`风把雪搬到${DIR[a.lee][0]}坡，那里最危险，坡度超过 30 度就要绕开。`, `Al verna prena al nevora vi al gorka de ${DIR[a.lee][1]}; lo esta al supra grava. Si al gorka esta mora forte pra 30°, distara de olu.`])}</span>` : ''}</div></div>
<div class="scroll"><table class="tb sm"><thead><tr><th></th>${[0, 1, 2].map((d) => `<th>${bi(dn(d))}</th>`).join('')}</tr></thead><tbody>${FL.HILLS.map((z, k) => `<tr><th scope="row">${bi([z[0], z[1]])}</th>${[0, 1, 2].map((d) => { const x = hillAv(k, d); return `<td><span class="chip" style="background:${AV[x.l][2]};color:${AV[x.l][3]}">${plain(AV[x.l])}</span></td>`; }).join('')}</tr>`).join('')}</tbody></table></div></section>`);
}

/* ---------- 预警的后半段 ---------- */
let GH = '';
function guideSec(h0) {
  const ks = [...E.HAZ, 'quake', 'mag'], h = GH || h0 || 'cold', g = GUIDE[h], n = (k) => k === 'quake' ? D.quake : k === 'mag' ? D.magN : HZ[k];
  return `<section class="wrap sec col" id="guide"><h2>${t('guideN')}</h2><div class="btns sm">${ks.map((k) => `<button class="btn" data-a="gh" data-v="${k}" aria-pressed="${k === h}">${plain(n(k))}</button>`).join('')}</div><div class="bul">${['gb', 'gd', 'ga'].map((k, i) => `<div><h3>${t(k)}</h3><p style="font-size:18px">${bi([g[0][i], g[1][i]])}</p></div>`).join('')}</div></section>`;
}
function logSec() {
  return WL.length ? `<section class="wrap sec col"><h2>${t('logN')}</h2><div class="scroll"><table class="tb sm"><tbody>${[...WL].filter((x) => x.d < now.day).reverse().slice(0, 13).map((x) => { const a = E.dayToDate(x.d); return `<tr><th scope="row" style="white-space:nowrap">${bi([`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`])}</th><td><div class="btns">${x.w.map(([h, l, pr, nc]) => `<span class="chip" style="background:${WC[l][0]};color:${WC[l][3]}" title="${mode === 'at' ? pr.map((x) => B.c.find((c) => x.startsWith(c[0]))?.[1]).filter(Boolean).join(', ') : pr.join('、')}">${plain([COL[l][0] + HZ[h][0], `${HZ[h][1]} ${COL[l][1]}`])}</span>`).join('') || `<span class="mu">${plain(D.noneT)}</span>`}</div></td></tr>`; }).join('')}</tbody></table></div></section>` : '';
}
function otherWarn() { // 地震与磁暴
  const o = [], q = quakeList(1).find((z) => z.m >= 4.5 && info(z).al), l = stormL(WS);
  if (q) o.push([info(q).al, D.quake, info(q).name, 'earthquakes.html#' + q.id]);
  if (l) o.push([l, D.magN, WS.a <= now.t + 1 / 28 ? ['正在发生', 'Takara'] : [hour(WS.a)[0] + '前后开始', hour(WS.a)[1]], 'aurora.html']);
  return o.map(([k, n, x, u]) => `<a class="wi ow" href="${u}" style="border-color:${WC[k][0]};background:${WC[k][0]};color:${WC[k][3]}"><b>${plain(n)}</b> <small>${plain(COL[k])}${sep()}${plain(x)}</small></a>`).join('');
}

/* ---------- 运行 ---------- */
function render() {
  const y = scrollY;
  setMode();
  app.innerHTML = { home, warnings, radar, history, long, quakes, aurora, tides, chart, satellite, observations, roads, marine, mountain }[page]();
  clock();
  if (page === 'radar') startRadar(); else if (page === 'aurora') startAurora(); else if (page === 'chart') startChart(); else if (page === 'satellite') startSat(); else bindZoom();
  if (page === 'quakes') fitQ();
  scrollTo({ top: y, behavior: 'instant' });
}
function pick(i) {
  if (i < 0) return;
  st.c = i; TP = -1; RD.a = -1;
  store.set('met-city', CN[i]);
  if (page === 'warnings' || page === 'quakes') { location.href = 'index.html?c=' + encodeURIComponent(CN[i]); return; }
  if (page === 'long') { loadLong(); return; }
  if (page === 'home') window.history.replaceState(null, '', '?c=' + encodeURIComponent(CN[i]));
  render();
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const { a, v } = b.dataset;
  if (a === 'lang') { if (page === 'quakes') stopWave(); mode = v; store.set('met-lang', v); CT.f.clear(); render(); }
  if (a === 'd') { st.d = +v; render(); }
  if (a === 'wd') { st.wd = +v; st.w = -1; render(); }
  if (a === 'w') { st.w = +v; if (st.hz && FC.w[st.w].h !== st.hz) st.hz = ''; render(); }
  if (a === 'hz') { st.hz = v; st.w = -1; render(); }
  if (a === 'rg') { st.rg = +v; render(); }
  if (a === 'play') { R.play = !R.play; if (R.play && R.k >= 30) R.k = -6; R.hold = 0; paint(); }
  if (a === 'lay') { st.lay = +v; wmap(); bindZoom($('#wm')); }
  if (a === 'city') pick(+v);
  if (a === 'qd') { QS.d = +v; stopWave(); render(); }
  if (a === 'qm') { QS.m = +v; stopWave(); render(); }
  if (a === 'qv') { QS.v = +v; stopWave(); viewQ(); render(); }
  if (a === 'qt') { QS[v] = !QS[v]; render(); }
  if (a === 'q') { stopWave(); QS.id = v; render(); if (b.closest('table') || b.closest('.ql')) $('#mq').scrollIntoView({ block: 'center' }); }
  if (a === 'qw') playWave();
  if (a === 'cplay') { CT.play = !CT.play; paintC(); }
  if (a === 'splay') { SA.play = !SA.play; paintS(); }
  if (a === 'ob') { OB.lay = +v; render(); }
  if (a === 'sea') { SEAD = +v; render(); }
  if (a === 'hd') { HLD = +v; render(); }
  if (a === 'hl') { HL = +v; render(); }
  if (a === 'gh') { GH = v; render(); }
  if (a === 'rst') { RD.st = !RD.st; render(); }
  if (a === 'rn') { const open = b.closest('details'); RD.n = RD.n === v && !open ? '' : v; render(); $('#mrd').scrollIntoView({ block: 'center' }); }
  if (a === 'aplay') { AU.play = !AU.play; paintA(); }
  if (a === 'tp') { TP = +v; render(); scrollTo({ top: 0 }); }
});
app.addEventListener('input', (e) => {
  const x = e.target;
  if (x.id === 'as') { AU.k = +x.value; AU.play = false; paintA(); }
  if (x.id === 'ci') { CT.k = +x.value; CT.play = false; paintC(); }
  if (x.id === 'si') { SA.k = +x.value; SA.play = false; paintS(); }
  if (x.id === 'rs') { R.k = +x.value; R.play = false; paint(); }
  if (x.id === 'find') { const i = nameIx(x.value); if (i >= 0) pick(i); }
});
app.addEventListener('change', (e) => { const rk = { ra: 'a', rbb: 'b', rdd: 'd' }[e.target.id]; if (rk) { RD[rk] = +e.target.value; render(); $('#' + e.target.id)?.focus(); } if (e.target.id === 'tp') { TP = +e.target.value; render(); } if (e.target.id === 'md') { st.md = +e.target.value; wmap(); bindZoom($('#wm')); $('#md').focus(); } });
app.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'hf') loadDay(+$('#hy').value, +$('#hm').value, +$('#hd').value); });
const hw = /^#w(\d+)$/.exec(location.hash);
if (hw && FC.w[+hw[1]]) { st.w = +hw[1]; st.wd = FC.w[st.w].d; }
if (page === 'history') { const p = (par.get('d') || '').split('-').map(Number), l = E.dayToDate(now.day - 1); await loadDay(...(p.length === 3 && p.every(Boolean) ? p : [l.y, l.m, l.d])); } else if (page === 'long') { st.rg = B.c[st.c][3]; loadLong(); } else render();
setInterval(clock, 5000);
if (page === 'quakes') { addEventListener('resize', fitQ); setInterval(freshQ, 5000); }
