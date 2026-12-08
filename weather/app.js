import * as E from './engine.js?v=tpqkig';
import * as K from './quake.js?v=tpqkig';
import { D, DIR, WX, COL, HZ, IMP, LIK, DO, DOS, SND, FX, MON, ST } from './i18n.js?v=tpqkig';

const $ = (q, r = document) => r.querySelector(q), page = document.body.dataset.page, app = $('#app');
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
const J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
let mode = ['zh', 'at', 'both'].includes(store.get('met-lang')) ? store.get('met-lang') : 'both';
const bi = (p) => !p[1] || p[0] === p[1] ? `<span>${p[0]}</span>` : `<span class="bi"><span class="zh">${p[0]}</span> <span class="at">${p[1]}</span></span>`;
const t = (k) => bi(D[k]), plain = (p) => mode === 'at' ? String(p[1] || p[0]) : String(p[0]);
const sep = () => mode === 'at' ? ', ' : '，';
const setMode = () => { document.body.className = mode === 'both' ? 'both' : 'only-' + mode; };
setMode();
app.innerHTML = `<p class="wrap sec">${t('load')}</p>`;

const [B, MP, script, fc0, WD] = await Promise.all([J('data/base.json?v=tpqkig'), J('data/map.json?v=tpqkig'), J('data/script.json', []), J('data/forecast.json', {}), J('data/world.json?v=tpqkig')]);
E.prepare(B);
const worker = new Worker('worker.js?v=tpqkig', { type: 'module' }), wait = new Map();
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
  rain: 'M6 13a4 4 0 0 1 1-8 6 6 0 0 1 11 0 4 4 0 0 1 1 8M9 16l-2 5M14 16l-2 5M19 16l-2 5', thunder: 'M13 2 5 13h6l-2 9 9-12h-6l1-8Z', dust: 'M2 8c4-4 8 4 12 0s6 0 8 0M2 14c4-4 8 4 12 0s6 0 8 0M5 20h.01M11 20h.01M17 20h.01', fog: 'M3 6h18M5 11h14M3 16h18M8 21h8',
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

/* ---------- 外框 ---------- */
function shell(body) {
  const nav = [['home', 'index.html', 'forecast'], ['warnings', 'warnings.html', 'warnings'], ['radar', 'radar.html', 'radar'], ['quakes', 'earthquakes.html', 'quakeN'], ['long', 'long-range.html', 'long'], ['history', 'history.html', 'history']], tw = top(0), n = new Set(act(0).map((w) => w.h)).size;
  return `<div class="top"><div class="wrap"><a href="../index.html">GOV.AT</a><span class="inl" id="clk"></span><div class="lang" role="group" aria-label="语言">${[['zh', '中文'], ['both', '对照'], ['at', 'Ataliar']].map(([k, x]) => `<button data-a="lang" data-v="${k}" aria-pressed="${mode === k}">${x}</button>`).join('')}</div></div></div>
<header><div class="wrap head"><a class="brand" href="index.html"><img src="logo.svg" alt=""><span><span class="en">ATALIAR <b>METEOROFA</b></span><span class="cn">阿特利尔国家气象厅</span></span></a><label class="find sm">${t('find')}<input id="find" list="cty" placeholder="${plain(D.city)}"></label><datalist id="cty">${B.c.map((c) => `<option value="${plain([c[0], c[1]])}">`).join('')}</datalist></div>
<nav aria-label="主导航"><div class="wrap">${nav.map(([k, h, x]) => `<a href="${h}"${page === k ? ' aria-current="page"' : ''}>${t(x)}</a>`).join('')}</div></nav></header>
<main>${tw && page !== 'warnings' ? `<a class="ban inl" href="warnings.html" style="background:${WC[tw.l][0]};color:${WC[tw.l][3]}"><span class="wrap"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M12 3 22 21H2ZM12 10v5M12 17.8v.2"/></svg>${bi([`${n} ${D.cnt[0]}${wn(tw)[0]}`, `${n} ${D.cnt[1]} ${wn(tw)[1]}`])}</span></a>` : ''}${quakeBan()}${body}</main>
<footer><div class="wrap"><div class="x"><img src="logo.svg" alt=""><div><b style="color:#fff;font-size:18px">${t('org')}</b><div style="font-size:14px;font-style:italic">Whir nol kron. Whir hald na kron.</div></div></div><div class="sm"><div>${t('law')}</div><div>${t('fic')}</div></div></div></footer>`;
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
  const saw = p < 3 || p >= 11 ? [`急流在西海岸上空，强度${s[0]}。西北洋面的气旋会继续向西部移动。`, `Al verna esta ${s[1]} su vespa.`] : p < 5 ? ['急流正在向北退去，气旋越来越少，天气慢慢放晴。', 'Al verna kesta trava vi norka.'] : p < 8.5 ? ['急流停在北方高纬，西海岸进入平静的季节。', 'Al verna drema en norka.'] : p < 9.7 ? ['高空的风开始转向，急流准备南下。', 'Al verna kesta kamba.'] : ['急流已经南下，西海岸风力增大，气温下降。冬天要来了。', 'Al verna kesta venra. Al karima de nivra kesta venra.'];
  const n = B.c.map((c, i) => i).filter((i) => B.c[i][6] > 58 && 'sp'.includes(FC.f[i][0][2])), dark = now.m < 4 || now.m > 9;
  const aur = dark && n.length ? [`今夜${n.slice(0, 3).map((i) => B.c[i][0]).join('、')}一带少云，没有城市灯光的地方有机会看到极光。`, `Ta nokra, porva ena miri lumva en ${n.slice(0, 3).map((i) => B.c[i][1]).join(', ')}.`] : dark ? ['今夜北方云多，不容易看到极光。', 'Ta nokra, nulga kovra al norka.'] : ['北方夜晚太亮，看不到极光。', 'Al nokra de norka esta klara.'];
  return [['saw', saw], ['aur', aur], ['quake', quakeText()], ['wild', ['出城之后没有路灯，也没有信号灯。出发前请查看沿途天气，遇险时找到求救桩，按下按钮，留在原地。', 'En pelga avra ni lumva. Miri al seiral ante trava.']]];
}
function waveStrip() {
  const w = E.waveStage(script, q0[st.c], now.t);
  if (!w || q0[st.c].lat < 30) return '';
  const mild = !w.e.tail && q0[st.c].lon < -133, steps = mild ? ST.map((x, i) => i === 1 ? [x[0], ['风转向西北，气温下降。', 'Al verna kamba vi norka.']] : i === 2 ? [['风雨', 'Lavratorva'], ['沿海以雨为主，山里和内陆是暴雪。', 'Lavra en maro, nivra en gorka.']] : i === 3 ? [['放晴', 'Seira klara'], ['雨停风小，夜里会结冰。', 'Al seira esta klara.']] : x) : ST;
  const big = w.e.tail, n = (x) => { const d = Math.floor(x), a = E.dayToDate(d), h = pad(Math.floor((x - d) * 28)); return bi([`${a.m} 月 ${a.d} 日 ${h} 时`, `${a.d} de ${MON[a.m - 1]}`]); };
  return `<section class="wrap sec col"><h2>${t('wave')}</h2><div class="mu inl">${bi([`${B.c[st.c][0]}，${w.e.name}`, B.c[st.c][1]])}</div><ol class="wv">${steps.map(([a, b], i) => `<li class="${i === w.stage ? 'on' : i < w.stage ? 'past' : ''}"${i === w.stage ? ' aria-current="step"' : ''}><b>${bi(a)}</b><small>${n(w.at[i])}</small>${i === w.stage ? `<p>${bi(i === 4 && big ? ['冷空气仍然盘踞，气温回升得很慢，还看不到往年的暖意。', 'Al froma perma.'] : b)}</p>` : ''}</li>`).join('')}</ol></section>`;
}
function home() {
  const c = B.c[st.c], F = FC.f[st.c], o = at(st.c, now.t), s = sun(c[6], 0), ws = cityW(st.c, 0), pm = Math.max(...c[9], 10);
  document.title = `${c[0]}天气 - 阿特利尔国家气象厅`;
  const hrs = [];
  for (let h = 0; h < 28; h += 2) { const z = at(st.c, now.day + st.d + h / 28); hrs.push({ h, z, b: tc(z.T), p: E.popOf(z, st.d + h / 28) }); }
  const tr = (k, f) => `<tr><th scope="row">${t(k)}</th>${hrs.map((x) => `<td>${f(x)}</td>`).join('')}</tr>`;
  return shell(`<section class="hero"><div class="wrap"><h1>${bi(cname(st.c))}</h1><div class="s inl">${bi(pname(c[2]))}${sep()}${bi(dshort(0))}</div><div class="t"><b>${m(Math.round(o.T))}°</b>${icon(o.ic, 88, isNight(c[6], 0, now.hour), true)}</div><div class="w inl"><div>${bi(WX[o.ic])}</div><div>${bi(wnd(o.dir, o.lv))}</div></div><div class="s inl">${s === 0 ? bi(['极夜，全天没有日出', 'Nokra perana']) : s === 1 ? bi(['极昼，全天没有日落', 'Ankana perana']) : `${t('rise')} ${hm(s[0])}${sep()}${t('set')} ${hm(s[1])}`}</div>${ws.map((w) => `<a class="tag inl" href="warnings.html#w${w.id}" style="background:${WC[w.l][0]};color:${WC[w.l][3]}">${bi([wn(w)[0] + '预警', wn(w)[1]])}</a>`).join('')}</div></section>
<section class="grey"><div class="wrap" style="padding-top:32px;padding-bottom:56px"><div class="scroll"><div class="days">${F.map((e, i) => `<button class="day" data-a="d" data-v="${i}" aria-pressed="${st.d === i}"><b class="sm">${bi(dn(i))}</b>${icon(e[2], 52)}<span class="hl">${m(e[0])}° <span>${m(e[1])}°</span></span><small class="sm">${bi(wnd(e[4], e[5]))}</small></button>`).join('')}</div></div>
<div class="scroll" tabindex="0"><table class="hrs"><tbody>${tr('time', (x) => `<b>${pad(x.h)}:00</b>`)}${tr('weather', (x) => icon(x.z.ic, 36, isNight(c[6], st.d, x.h)))}${tr('temp', (x) => `<span class="tc" style="background:${x.b[1]};color:${x.b[2]}">${m(Math.round(x.z.T))}°</span>`)}${tr('pop', (x) => x.p + '%')}${tr('wind', (x) => `<span class="wd"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="transform:rotate(${x.z.dir * 45 + 180}deg)"><path d="M8 1 13 14 8 11 3 14Z" fill="#0D2C45"/></svg>${x.z.lv}</span>`)}</tbody></table></div></div></section>
${waveStrip()}<section><div class="wrap sec col"><h2>${t('regions')}</h2><div class="bul">${['west', 'high', 'east'].map((k, r) => `<div><h3>${t(k)}</h3><dl>${[0, 1].map((d) => `<div><dt class="inl">${bi(dn(d))}</dt><dd>${bi(regionText(r, d))}</dd></div>`).join('')}</dl></div>`).join('')}</div></div></section>
<section class="grey"><div class="wrap sec"><h2>${bi([`${c[0]}的${D.climate[0]}`, `${D.climate[1]} de ${c[1]}`])}</h2><div class="mu inl">${t('clsub')}</div><div class="scroll"><div class="mon">${c[8].map((v, i) => `<div><b>${m(Math.round(v))}°</b><div class="br">${Math.round(c[9][i])}<i style="height:${Math.round(c[9][i] / pm * 120)}px;background:${i + 1 === now.m ? '#F28C38' : '#2B659B'}"></i></div><span class="sm">${bi([i + 1 + ' 月', MON[i]])}</span></div>`).join('')}</div></div></div></section>
<section class="wrap sec col"><h2>${t('bull')}</h2><div class="bul">${bulletins().map(([k, x]) => `<div><h3>${k === 'quake' ? `<a href="earthquakes.html">${t(k)}</a>` : t(k)}</h3><p>${bi(x)}</p></div>`).join('')}</div></section>`);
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
  const num = { cold: [`最低气温 ${m(w.lo)}°C。`, `Termanta ${m(w.lo)}°C.`], heat: [`最高气温 ${m(w.hi)}°C。`, `Termanta ${m(w.hi)}°C.`], wind: [`最大风力 ${w.lv} 级。`, `Verna ${w.lv} gral.`], rain: [`一天约 ${w.mm} 毫米。`, `Lavra ${w.mm} mm.`], snow: [`积雪约 ${w.cm} 厘米。`, `Nivra ${w.cm} cm.`] }[w.h] || ['', ''];
  return `<div><b>${bi(span)}</b><span>${bi([`${w.pr.join('、')}。城市有${ci}${w.nc > w.ci.length ? `等 ${w.nc} 座。` : '。'}`, w.ci.map((i) => B.c[i][1]).join(', ')])}</span><span>${bi([num[0] + FX[w.h][w.im], num[1]])}</span><span class="mu">${bi([`影响${IMP[w.im][0]}，可能性${LIK[w.lk][0]}`, `${D.imp[1]} ${IMP[w.im][1]}, porvanta ${LIK[w.lk][1]}`])}</span><div><b>${t('todo')}</b></div><span>${bi(DO[w.l])}</span></div>`;
}
const place = (w) => w.pr.length === 1 ? plain(pname(w.pr[0])) : w.pr.length === 2 ? w.pr.map((p) => plain(pname(p))).join(plain(['、', ', '])) : plain(D[['west', 'high', 'east'][w.r]]);
function warnings() {
  const day = act(st.wd), hs = E.HAZ.map((h) => ({ h, w: day.filter((w) => w.h === h).sort((a, b) => b.l - a.l || b.nc - a.nc) })).filter((g) => g.w.length).sort((a, b) => b.w[0].l - a.w[0].l || b.w[0].nc - a.w[0].nc);
  if (st.hz && !hs.some((g) => g.h === st.hz)) st.hz = '';
  const wa = st.hz ? day.filter((w) => w.h === st.hz) : day, sel = wa.find((w) => w.id === st.w) || hs.find((g) => !st.hz || g.h === st.hz)?.w[0], L4 = [1, 2, 3, 4];
  const main = new Set(hs.flatMap((g) => g.w.filter((w) => w.l === g.w[0].l).slice(0, st.hz ? 9 : 1)));
  const std = [[HZ.wind, '6 级', '7 级', '8 级', '10 级'], [['暴雪，每天', HZ.snow[1]], '4 厘米', '8 厘米', '15 厘米', '30 厘米'], [['暴雨，每天', HZ.rain[1]], '40 毫米', '70 毫米', '110 毫米', '160 毫米'], [HZ.heat, '27°', '30°', '34°', '38°'],
    ...[['5', '−4°', '−8°', '−14°', '−22°'], ['−5', '−14°', '−18°', '−23°', '−30°'], ['−15', '−24°', '−28°', '−32°', '−38°'], ['−25', '−33°', '−36°', '−40°', '−45°']].map(([a, ...v]) => [[`低温，1 月均温 ${a}°`, `${HZ.cold[1]}, Unkama ${a}°`], ...v])];
  return shell(`<section class="wrap sec col"><h2>${t('hw')}</h2>
<div class="scroll"><div class="wd7">${FC.f[0].map((_, i) => { const x = top(i), s = st.wd === i ? '#0D2C45' : '#DCE5EC'; return `<button data-a="wd" data-v="${i}" aria-pressed="${st.wd === i}" style="border-color:${x ? WC[x.l][0] : '#DCE5EC'} ${s} ${s}"><b class="sm">${bi(dn(i))}</b><small class="sm">${x ? bi([D.max[0] + COL[x.l][0], `${D.max[1]} ${COL[x.l][1]}`]) : t('noneT')}</small></button>`; }).join('')}</div></div>
<div class="btns inl">${hs.length ? [['', D.all, 0], ...hs.map((g) => [g.h, HZ[g.h], g.w[0].l])].map(([h, n, l]) => `<button class="btn chipb" data-a="hz" data-v="${h}" aria-pressed="${(st.hz || '') === h}">${h ? `<i style="background:${WC[l][0]}">${hi(h, WC[l][3])}</i>` : ''}${plain(n)}</button>`).join('') : ''}</div>
<div class="cols">${mapbox('mw', `${baseMap(`<g opacity=".66">${[...wa].sort((a, b) => a.l - b.l).map((w) => `<path data-a="w" data-v="${w.id}" d="${pd(w.p)}" fill="${WC[w.l][1]}" stroke="${WC[w.l][2]}" style="stroke-width:calc(3px / var(--z, 1));cursor:pointer" stroke-linejoin="round"/>`).join('')}</g>${sel ? `<path d="${pd(sel.p)}" fill="none" stroke="#0D2C45" style="stroke-width:calc(7px / var(--z, 1));pointer-events:none" stroke-linejoin="round"/>` : ''}`)}${cities()}${wa.map((w) => `<button class="pin ${main.has(w) || w === sel ? '' : 'l2'}" data-a="w" data-v="${w.id}" aria-label="${plain(wn(w))}" style="left:${X(w.pin[0])};top:${Yp(w.pin[1])};background:${WC[w.l][0]};border-color:${w === sel ? '#0D2C45' : '#fff'}">${hi(w.h, WC[w.l][3])}</button>`).join('')}`, 'stick')}
<div class="wl">${hs.filter((g) => !st.hz || g.h === st.hz).map((g) => { const x = g.w[0], on = sel?.h === g.h; return `<div class="wi" style="border-color:${on ? '#0D2C45' : WC[x.l][0]}"><button class="inl" data-a="w" data-v="${x.id}" aria-expanded="${on}" style="background:${WC[x.l][0]};color:${WC[x.l][3]}">${hi(g.h, WC[x.l][3])}<span>${bi(HZ[g.h])} <small>${plain([`最高${COL[x.l][0]}`, `${D.max[1]} ${COL[x.l][1]}`])}</small></span></button>${on ? `${g.w.length > 1 ? `<div class="wr">${g.w.map((w) => `<button data-a="w" data-v="${w.id}" aria-pressed="${w === sel}"><i style="background:${WC[w.l][0]};color:${WC[w.l][3]}">${plain(COL[w.l])}</i>${place(w)}</button>`).join('')}</div>` : ''}${wBody(sel)}` : ''}</div>`; }).join('') || `<div class="grey" style="padding:16px;font-size:18px">${t('none')}</div>`}</div></div></section>
<section class="grey"><div class="wrap sec col"><h2>${t('grade')}</h2><div class="cols" style="gap:32px 48px"><div style="flex:1 1 420px;min-width:0"><table class="mtx"><thead><tr><th style="width:74px;text-align:left" class="sm mu">${t('lik')}</th>${L4.map((i) => `<th scope="col" class="sm">${bi(IMP[i])}</th>`).join('')}</tr></thead><tbody>${[3, 2, 1, 0].map((l) => `<tr><th scope="row" class="sm">${bi(LIK[l])}</th>${L4.map((i) => { const v = E.MATRIX[i][l]; return `<td class="c sm" style="background:${v ? WC[v][0] : '#fff'};color:${WC[v][3]};${sel && sel.im === i && sel.lk === l ? 'border-color:#0D2C45' : ''}">${v ? bi(COL[v]) : t('no')}</td>`; }).join('')}</tr>`).join('')}</tbody><tfoot><tr><td></td><td colspan="4" class="mu sm">${t('imp')}</td></tr></tfoot></table>${sel ? `<div class="mu inl">${t('sel')}</div>` : ''}</div>
<div style="flex:1 1 480px;min-width:0"><table class="tb sm"><thead><tr><th></th><th>${t('act')}</th><th>${t('send')}</th></tr></thead><tbody>${L4.map((l) => `<tr><td style="width:84px"><span class="chip" style="background:${WC[l][0]};color:${WC[l][3]}">${bi(COL[l])}</span></td><td>${bi(DOS[l])}</td><td>${bi(SND[l])}</td></tr>`).join('')}</tbody></table></div></div>
<h3>${t('std')}</h3><div class="scroll"><table class="tb sm"><thead><tr><th></th>${L4.map((i) => `<th>${bi(IMP[i])}</th>`).join('')}</tr></thead><tbody>${std.map(([n, ...v]) => `<tr><th scope="row">${bi(n)}</th>${v.map((x) => `<td style="white-space:nowrap">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="mu">${t('coldnote')}</p></div></section>`);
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
  const a = bars[6].n > 0, e = bars.findIndex((b, j) => j > 6 && (b.n > 0) !== a), when = e < 0 ? null : rtime(FR[e]), cn = cname(st.c), w = bars[a || e < 0 ? 6 : e].sn ? ['雪', 'nivra'] : ['雨', 'lavra'];
  $('#rl').innerHTML = bi(a ? [`${cn[0]}：现在有${w[0]}，${when ? when[0] + ' 前后停' : '会一直下'}`, `${cn[1]}: ${w[1]} takara${when ? ', vi ' + when[1] : ''}`] : [`${cn[0]}：${when ? `${when[0]} 前后开始下${w[0]}` : '未来一天没有雨雪'}`, `${cn[1]}: ${when ? `${w[1]} en ${when[1]}` : 'ni lavra, ni nivra'}`]);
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
  const ti = o.t.indexOf(Math.max(...o.t)), pi = o.p.indexOf(Math.max(...o.p)), word = k === 2 ? '很可能' : k === 1 ? '可能' : '略倾向于', cold = o.snow > o.mm * .5, wz = cold ? '雪' : '雨', wa = cold ? 'Nivra' : 'Lavra', an = Math.abs(Math.round(o.an));
  const t1 = [`气温${word}${['低于往年', '接近往年', '高于往年'][ti]}${ti !== 1 && an >= 2 ? `约 ${an} 度` : ''}，最冷的地方约 ${m(o.lo)}°C。`, `Termanta ${['meno pra', 'komo', 'mora pra'][ti]} al karimal, ${m(o.lo)}°C.`], p1 = Math.max(...o.p) < .45 ? [`${wz}的多少还说不准。`, `${wa}: vira ni sable.`] : [`${wz}${['比往年少', '与往年差不多', '比往年多'][pi]}${o.snow > 6 ? `，累计约 ${Math.round(o.snow / 5) * 5} 厘米` : ''}。`, `${wa} ${['meno', 'egal', 'mora'][pi]}.`];
  const g = o.gale > .65 ? ['有 8 级以上大风。', 'Vernatorva.'] : o.gale > .3 ? ['可能有 8 级以上大风。', 'Porva vernatorva.'] : ['', ''];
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
const TSU = [['不会引发海啸。', 'Ni marotorva.'], ['当地可能有海啸，不会影响阿特利尔。', 'Porva marotorva en lo kantra. Ataliar esta kalmik.'], ['海啸即将到达，立刻离开海岸，前往高处，收到解除通知前不要返回。', 'Marotorva! Trava vi altara takara!']];
const ago = (q) => { const d = Math.floor(q.t) - now.day, f = (q.t - Math.floor(q.t)) * 28, h = `${pad(Math.floor(f))}:${pad(Math.floor(f * 60 % 60))}`; return d === 0 ? [`今天 ${h}`, `Takana ${h}`] : d === -1 ? [`昨天 ${h}`, `Antekana ${h}`] : [`${dshort(d)[0]} ${h}`, `${dshort(d)[1]} ${h}`]; };
function quakeBan() { // 地质预警没有蓝色和黄色
  const q = quakeList(1).find((z) => z.m >= 4.5 && info(z).al);
  if (!q) return '';
  const o = info(q), w = WC[o.al];
  return `<a class="ban inl" href="earthquakes.html#${q.id}" style="background:${w[0]};color:${w[3]}"><span class="wrap">${bi([`${COL[o.al][0]}${o.tsu === 2 ? '海啸' : '地震'}预警，${o.name[0]}发生 ${mag(q)} 级地震`, `${D.quakeN[1]} ${COL[o.al][1]}: ${o.name[1]}, ${mag(q)}`])}</span></a>`;
}
function quakeText() {
  const l = quakeList(1).filter((q) => info(q).home), x = l.reduce((a, q) => q.m > (a?.m || 0) ? q : a, null), ts = l.find((q) => info(q).tsu === 2);
  if (!x) return ['过去一天没有测到国内地震，没有海啸信息。', 'Al tara ko al maro esta kalmik.'];
  const o = info(x), f = o.ct.length ? `，${B.c[o.ct[0][0]][0]}${o.ct[0][1] >= 5.5 ? '震感强烈' : '可能有震感'}` : '';
  return [`过去一天，国内测到 ${l.length} 次地震，最大 ${mag(x)} 级，在${o.name[0]}${f}。${ts ? TSU[2][0] : '没有海啸信息。'}`, `${l.length} tremtaras. Al supra: ${mag(x)}, ${o.name[1]}. ${ts ? TSU[2][1] : 'Ni marotorva.'}`];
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

/* ---------- 运行 ---------- */
function render() {
  const y = scrollY;
  setMode();
  app.innerHTML = { home, warnings, radar, history, long, quakes }[page]();
  clock();
  if (page === 'radar') startRadar(); else bindZoom();
  if (page === 'quakes') fitQ();
  scrollTo({ top: y, behavior: 'instant' });
}
function pick(i) {
  if (i < 0) return;
  st.c = i;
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
  if (a === 'lang') { if (page === 'quakes') stopWave(); mode = v; store.set('met-lang', v); render(); }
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
});
app.addEventListener('input', (e) => {
  const x = e.target;
  if (x.id === 'rs') { R.k = +x.value; R.play = false; paint(); }
  if (x.id === 'find') { const i = nameIx(x.value); if (i >= 0) pick(i); }
});
app.addEventListener('change', (e) => { if (e.target.id === 'md') { st.md = +e.target.value; wmap(); bindZoom($('#wm')); $('#md').focus(); } });
app.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'hf') loadDay(+$('#hy').value, +$('#hm').value, +$('#hd').value); });
const hw = /^#w(\d+)$/.exec(location.hash);
if (hw && FC.w[+hw[1]]) { st.w = +hw[1]; st.wd = FC.w[st.w].d; }
if (page === 'history') { const p = (par.get('d') || '').split('-').map(Number), l = E.dayToDate(now.day - 1); await loadDay(...(p.length === 3 && p.every(Boolean) ? p : [l.y, l.m, l.d])); } else if (page === 'long') { st.rg = B.c[st.c][3]; loadLong(); } else render();
setInterval(clock, 5000);
if (page === 'quakes') { addEventListener('resize', fitQ); setInterval(freshQ, 5000); }
