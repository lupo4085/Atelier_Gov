import * as E from '../weather/engine.js?v=tpugyn';
import * as FL from '../weather/fields.js?v=tpugyn';
import * as SK from '../weather/sky.js?v=tpugyn';
import { roadnet, rkind } from '../weather/roadnet.js?v=tpugyn';
import { DIR, WX, COL, HZ, MON } from '../weather/i18n.js?v=tpugyn';
import { TRUNK, REGIONAL } from '../rail/net.js?v=tpugyn';
import * as LV from './live.js?v=tpugyn';
import { Z, mapbox, bindZoom } from './zoom.js?v=tpugyn';

const $ = (q, r = document) => r.querySelector(q), page = document.body.dataset.page, app = $('#app');
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
const J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
let mode = ['zh', 'at', 'both'].includes(store.get('met-lang')) ? store.get('met-lang') : 'at';
const bi = (p) => !p[1] || p[0] === p[1] ? `<span>${p[0]}</span>` : `<span class="bi"><span class="zh">${p[0]}</span> <span class="at">${p[1]}</span></span>`, plain = (p) => mode === 'at' ? String(p[1] || p[0]) : String(p[0]), sep = () => mode === 'at' ? ', ' : '，';
app.innerHTML = '<p class="wrap sec">正在更新路况</p>';
const [B, MP, script, FC, RDJ] = await Promise.all([J('../weather/data/base.json?v=tpugyn'), J('../weather/data/map.json?v=tpugyn'), J('../weather/data/script.json', []), J('../weather/data/forecast.json', {}), J('../weather/data/roads.json?v=tpugyn')]);
E.prepare(B);
let now = E.volNow(Date.now());
const moms = new Map(), opt = { issue: now.day, script }, mom = (t) => { const k = t.toFixed(3); if (!moms.has(k)) moms.set(k, E.moment(B, t, opt)); return moms.get(k); };
const N = roadnet(E, FL, B, RDJ, now.day, mom), q0 = B.c.map((c) => E.site(B, c[4], c[5], c[8], c[9])), CN = B.c.map((c) => c[0]), SKY = SK.star(E, script.filter((e) => e.kind === 'storm'));
const ix = (n) => CN.indexOf(n), cn = (i) => [B.c[i][0], B.c[i][1]], m = (n) => String(n).replace('-', '−'), pad = (n) => String(n).padStart(2, '0'), hm = (h) => { const x = Math.round(h * 60); return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
const dshort = (n) => { const a = E.dayToDate(now.day + n); return [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`]; }, dn = (n) => n === 0 ? ['今天', 'Takana'] : n === 1 ? ['明天', 'Postkana'] : dshort(n), clk = (t) => hm((t - Math.floor(t)) * 28);
const X = (x) => ((x - 150) / 23.6).toFixed(2) + '%', Y = (y) => ((y + 50) / 13.72).toFixed(2) + '%';
const sunAlt = (la, t) => { const r = Math.PI / 180, dec = -25 * Math.cos(2 * Math.PI * (E.phase(Math.floor(t) + .5) + .027)) * r; return Math.asin(Math.sin(la * r) * Math.sin(dec) + Math.cos(la * r) * Math.cos(dec) * Math.cos(2 * Math.PI * (t - .5))) / r; };
const shield = (n) => `<span class="sh ${n[0] === 'M' ? 'm' : n.length === 3 ? 'p' : ''}">${n}</span>`, SV = [['通行正常', 'Klara', '#14805C', '#fff'], ['小心', 'Miri', '#F5CB45', '#14202B'], ['受阻', 'Lev', '#F28C38', '#14202B'], ['封闭', 'Klosa', '#C8202A', '#fff']], chip = (l, w) => `<span class="chip" style="background:${SV[l][2]};color:${SV[l][3]}">${plain(w || SV[l])}</span>`;
const WHY = { 积雪: 'nevora', 横风: 'vernatorva', 沙尘: 'dunatorva', 大雾: 'nebra', 严寒: 'froma', 暴雨: 'lavra', 结冰: 'grima', 吹雪: 'nevoratorva', 清雪: 'nevora' };
const st = { a: ix(store.get('tr-a') || '叙拉古'), b: ix(store.get('tr-b') || '埃尔登'), d: 0, sel: '', f: '', pd: 0, on: new Set((store.get('tr-l') || 'shut,cond,inc,work,relay').split(',')) };
if (st.a < 0) st.a = ix('叙拉古'); if (st.b < 0) st.b = ix('埃尔登');

/* ---------- 图标 ---------- */
const IC = { inc: 'M12 3 22 21H2ZM12 10v5M12 17.8v.2', work: 'M4 21l5-9 4 3 3 6M14 5a2 2 0 1 0 .1 0M9 12l4-3 4 4', plough: 'M3 17h2M9 17h5M3 13h11V8h4l3 5v4h-1M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM1 10v8', bridge: 'M2 17h20M6 17V6M18 17V6M6 6c3 8 9 8 12 0M2 12c2 0 3-2 4-6M22 12c-2 0-3-2-4-6', sign: 'M3 5h18v9H3ZM7 14v6M17 14v6M6 8h12M6 11h8', relay: 'M12 2c1 4 5 5 5 10a5 5 0 0 1-10 0c0-3 2-4 2-6 2 1 3 2 3 4M12 17v5', cond: 'M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17', warn: 'M12 3 22 21H2ZM12 10v5M12 17.8v.2' };
const svg = (k, c = 'currentColor') => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const NOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#C8202A" stroke="#fff" stroke-width="2"/><path d="M6 12H18" stroke="#fff" stroke-width="4"/></svg>';
const PC = { inc: ['#F28C38', '#14202B'], work: ['#F5CB45', '#14202B'], plough: ['#1F5FA3', '#fff'], bridge: ['#12343B', '#fff'], sign: ['#1B1B1B', '#FFB52E'], relay: ['#FFF3D6', '#C2570C'] };

/* ---------- 此刻的情况 ---------- */
let S = null;
function snapshot() {
  const t = now.t, lv = N.levels(0), kp = SKY.kp(t), o = { lv, t };
  o.inc = LV.incidents(E, N, B, t, lv, kp, SK.magLat, (la) => sunAlt(la, t) < -8);
  o.work = LV.works(E, N, B, now.day); o.relay = LV.relay(E, N, B, t); o.plough = LV.ploughs(E, N, B, t, lv);
  // 同一条路上相连、同时恢复的封闭路段并成一条
  o.shut = []; N.RN.forEach((r) => { let cur = null; r.k.forEach((k, i) => { if (lv[k].l < 3) { cur = null; return; } const op = N.reopen(k, 0); if (cur && cur.op === op) { cur.b = r.o[i + 1]; cur.ks.push(k); } else { const p = N.at(k, .5); o.shut.push(cur = { id: 's' + k, type: 'shut', k, ks: [k], a: r.o[i], b: r.o[i + 1], op, l: 3, x: p[0], y: p[1], why: lv[k].why }); } }); });
  o.bridge = LV.BRIDGES.map((b, i) => { const c = B.c[ix(b[2])], q = { ...E.site(B, c[4] + b[3], c[5] + b[4]), L: .15 }, a = E.now(mom(t), q), mx = Math.max(...[4, 8, 12].map((h) => E.now(mom(t + h / 28), q).lv)), f = (v) => v >= 10 ? 3 : v >= 8 ? 2 : v >= 7 ? 1 : 0; return { id: 'b' + i, type: 'bridge', x: c[4] + b[3], y: c[5] + b[4], n: [b[0], b[1]], lv: a.lv, dir: a.dir, l: f(a.lv), nl: f(mx), mx }; });
  const key = B.c.map((c, i) => i).filter((i) => E.KEYC.includes(CN[i]) || B.c[i][7]);
  // 公路屏：两个方向的里程与行车时间，有事先报事，末行是气温、风和天黑的时间
  o.sign = key.map((i) => {
    const on = new Map(); for (const z of [...o.inc, ...o.relay]) if (!on.has(z.k)) on.set(z.k, z);
    const rank = (k) => lv[k].l * 10 + (on.has(k) ? 5 : 0) + (N.n(k)[0] === 'M' ? 4 : 0) - N.n(k).length, ks = N.adjOf(i).sort((a, b) => rank(b) - rank(a)).slice(0, 2);
    const msg = ks.map((k) => { const e = N.ED[k], to = plain(cn(e[0] === i ? e[1] : e[0])), z = on.get(k), min = Math.round(e[4] / [1, .85, .6, .4][lv[k].l] * .6 / 5) * 5, tm = mode === 'at' ? `${Math.floor(min / 60)}:${pad(min % 60)}` : `${Math.floor(min / 60)}时${pad(min % 60)}分`; return lv[k].l === 3 ? [N.n(k), to, plain(['封闭', 'KLOSA']), plain([lv[k].why, WHY[lv[k].why] || '']), 1] : [N.n(k), to, e[4] + ' km', z ? plain(z.type === 'relay' ? ['圣火队伍', 'fogra'] : ['有事故', 'trumbal']) : lv[k].l ? plain([lv[k].why + ' ' + tm, WHY[lv[k].why] + ' ' + tm]) : tm]; });
    const c = B.c[i], a = E.now(mom(t), q0[i]); let dk = -1; for (let h = Math.floor((t % 1) * 28 * 6) / 6; h < 28; h += 1 / 6) { const x = now.day + h / 28; if (sunAlt(c[6], x) > -6 && sunAlt(c[6], x + 1 / 168) <= -6) { dk = h + 1 / 6; break; } }
    return { id: 'v' + i, type: 'sign', i, x: c[4] + 8, y: c[5] - 14, l: Math.max(0, ...ks.map((k) => lv[k].l)), msg, foot: `${m(Math.round(a.T))}°　${mode === 'at' ? `verna ${DIR[a.dir][1]} ${a.lv} gral` : `${DIR[a.dir][0]}风 ${a.lv} 级`}${dk > 0 && dk < 28 ? `　${plain(['天黑', 'nokra'])} ${hm(dk)}` : ''}` };
  });
  o.by = {}; for (const k of ['shut', 'inc', 'work', 'relay', 'bridge', 'sign', 'plough']) for (const z of o[k]) o.by[z.id] = z;
  return o;
}
const place = (z) => [`${N.n(z.k)} ${CN[N.ED[z.k][0]]}到${CN[N.ED[z.k][1]]}`, `${N.n(z.k)} ${B.c[N.ED[z.k][0]][1]} – ${B.c[N.ED[z.k][1]][1]}`];
const left = (t1) => { const h = (t1 - now.t) * 28; return h < 1 ? ['预计一小时内恢复', 'Vira premira ke al vera kiru re-klara ante un kaora'] : [`预计 ${clk(t1)} 前后恢复`, `Vira premira ke al vera kiru re-klara proksim ${clk(t1)}`]; };
const TN = { shut: ['封路', 'Vera klosa'], inc: ['事故', 'Trumbal'], work: ['施工', 'Reforgal'], relay: ['圣火传递', 'Fogra Ankora'], bridge: ['大桥', 'Ponta'], sign: ['公路屏', 'Miramek'], plough: ['除雪车', 'Nevoramek'], cond: ['路面天气', 'Seiral de vera'], warn: ['天气预警', 'Preklamal'] };
function describe(z) { // [标题, 正文, 时间, 等级]
  if (z.type === 'shut') return [[`${CN[z.a]} – ${CN[z.b]}`, `${B.c[z.a][1]} – ${B.c[z.b][1]}`], [`因${z.why}封闭，请不要绕过栏杆`, `Klosa de ${WHY[z.why]}. Nova trava tra al klosmo.`], z.op < 0 ? ['一周内不会恢复', 'Olu ni kiru re-klara ante un semana'] : [`预计${z.op > 1 ? ' ' : ''}${dn(z.op)[0]}恢复`, `Klara: ${dn(z.op)[1]}`], 3];
  if (z.type === 'inc') return [place(z).map((s) => s.replace(/^\S+ /, '')), z.text, left(z.t1), z.l - (z.l === 3 ? 1 : 0)];
  if (z.type === 'work') return [place(z).map((s) => s.replace(/^\S+ /, '')), [z.text[0] + (now.m === 12 || now.m < 3 ? '，冬季停工，单车道通行' : '，单车道通行'), z.text[1] + '. Un sola vera.'], [`到 ${dshort(z.d1 - now.day)[0]}`, `vi ${dshort(z.d1 - now.day)[1]}`], 1];
  if (z.type === 'relay') return [[`${CN[z.a]}往${CN[z.b]}`, `${B.c[z.a][1]} – ${B.c[z.b][1]}`], z.text, ['12 月 17 日前送达', 'Ante 17 de Dedovkama'], 1];
  if (z.type === 'bridge') return [z.n, z.l === 3 ? ['风太大，大桥封闭', 'Verna forte. Al ponta esta klosa.'] : z.l === 2 ? ['高车和摩托车禁行', 'Nova trava en motral gorkik.'] : z.l === 1 ? ['限速 60 公里', 'Nova roka mora pra 60 km/h.'] : ['正常通行', 'Klara'], [`${DIR[z.dir][0]}风 ${z.lv} 级${z.nl > z.l ? `，稍后会到 ${z.mx} 级，可能${z.nl === 3 ? '封闭' : '限行'}` : ''}`, `Verna ${DIR[z.dir][1]}, ${z.lv} gral${z.nl > z.l ? `. Posta, porva ${z.mx} gral` : ''}`], z.l];
  if (z.type === 'plough') return [z.n, z.idle ? [`在${CN[z.base]}待命`, `Norma en ${B.c[z.base][1]}`] : [`在 ${N.n(z.k)} 上，从${CN[z.from]}开往${CN[z.to]}`, `Su ${N.n(z.k)}, de ${B.c[z.from][1]} vi ${B.c[z.to][1]}`], z.idle ? ['', ''] : [`今天清了 ${z.km} 公里`, `Takana olu kavo lustra ${z.km} km de vera`], 0];
  return [[`${CN[z.i]}出城屏`, `Miramek de ${B.c[z.i][1]}`], ['', ''], ['', ''], z.l];
}
const led = (z) => `<div class="led">${z.msg.map((r) => `<div class="${r[4] ? 'no' : ''}">${r.slice(0, 4).map((x) => `<span>${x}</span>`).join('')}</div>`).join('')}<p>${z.foot}</p></div>`;

/* ---------- 外框 ---------- */
function shell(body) {
  const nav = [['home', 'index.html', ['实时路况', 'Al veras takara']], ['winter', 'winter.html', ['冬季道路', 'Al veras en nevora']], ['public', 'public-transport.html', ['铁路、渡轮与航空', 'Fernikvera, nava ko aerava']], ['help', 'emergency.html', ['遇到危险', 'Ven ena avra un trumbal']]], n = S.shut.reduce((s, z) => s + z.ks.length, 0), big = [...new Set(S.shut.filter((z) => N.n(z.k)[0] === 'M').map((z) => N.n(z.k)))];
  return `<div class="top"><div class="wrap"><a href="../index.html">GOV.AT</a><span id="clk"></span><div class="lang" role="group" aria-label="${plain(['语言', 'Parlal'])}">${[['zh', '中文'], ['both', plain(['对照', 'Dov'])], ['at', 'Ataliar']].map(([k, x]) => `<button data-a="lang" data-v="${k}" aria-pressed="${mode === k}">${x}</button>`).join('')}</div></div></div>
<header class="th"><div class="wrap"><a class="tb0" href="index.html"><img src="logo.svg?v=tpugyn" alt=""><span>${mode === 'at' ? '<b>Travofra de Ataliar</b>' : `<b>阿特利尔联邦交通局</b>${mode === 'both' ? '<i>Travofra de Ataliar</i>' : ''}`}</span></a><nav aria-label="${plain(['主导航', 'Al veras'])}">${nav.map(([k, h, x]) => `<a href="${h}"${page === k ? ' aria-current="page"' : ''}>${bi(x)}</a>`).join('')}</nav></div></header>
<main>${n ? `<a class="ban inl" href="index.html#news" style="background:#C8202A;color:#fff"><span class="wrap">${bi([`全国有 ${n} 段路封闭${big.length ? `，包括 ${big.slice(0, 5).join('、')}` : ''}。没有急事，请不要出城。`, `${n} veras esta klosa${big.length ? `: ${big.slice(0, 5).join(', ')}` : ''}. Nova trava de al urba.`])}</span></a>` : ''}${body}</main>
<footer><div class="wrap"><div class="x"><img src="logo.svg?v=tpugyn" alt="" style="padding:0;width:56px"><div><b style="color:#fff;font-size:18px">${bi(['阿特利尔联邦交通局', 'Travofra de Ataliar'])}</b><div>${bi(['能源、工业与基础设施部', 'Forsafondralofra'])}</div></div></div><div class="sm"><div>${bi(['天气与路面资料来自', 'Al seiral de'])} <a style="color:#fff" href="../weather/index.html">${bi(['国家气象厅', 'Meteorofra de Ataliar'])}</a></div><div>${bi(['阿特利尔与沃尔均为虚构，这里的路况不是现实路况', 'Ataliar ko Vol esta un narva. Ta veras ni esta verdik.'])}</div></div></div></footer>`;
}
function clock() {
  const n = E.volNow(Date.now());
  if (n.day !== now.day) { location.reload(); return; }
  now = n; const el = $('#clk'); if (el) el.textContent = mode === 'at' ? `${n.d} de ${MON[n.m - 1]}, AG ${n.y}, ${hm(n.hour)}` : `AG ${n.y} 年 ${n.m} 月 ${n.d} 日 ${hm(n.hour)}`;
}

/* ---------- 地图 ---------- */
const pathE = (e) => `M${B.c[e[0]][4]},${B.c[e[0]][5]}Q${e[2]},${e[3]} ${B.c[e[1]][4]},${B.c[e[1]][5]}`, w = (v) => `calc(${v * 2}px / var(--z, 1))`;
const line = (ks, col, v, x = '') => ks.length ? `<path d="${ks.map((k) => pathE(N.ED[k])).join('')}" fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:${w(v)}${x}"/>` : '';
const RK = { m1: [['#1F5FA3', 9], ['#fff', 2]], m2: [['#1F5FA3', 5]], p: [['#14805C', 4]], o: [['#8795A1', 2]] };
const cities = () => B.c.map((c) => `<div class="cy ${E.KEYC.includes(c[0]) ? '' : c[7] || c[2] === c[0] + '省' ? 'l2' : 'l3'}" style="left:${X(c[4])};top:${Y(c[5])}">${plain([c[0], c[1]])}</div>`).join('');
const base = (inner) => `<svg viewBox="150 -50 2360 1372" preserveAspectRatio="none" role="img" aria-label="${plain(['路况地图', 'Karta de veras'])}"><path d="${MP.nb}" fill="#E2E6E6"/><path d="${MP.land}" fill="#F7F6F0"/><path d="${MP.river}" fill="#B9D3E4"/><path d="${MP.land}" fill="none" stroke="#8C9BA6" stroke-width="2"/>${inner}</svg>`;
function roads(legs) {
  const lv = S.lv, all = N.ED.map((_, k) => k), on = st.on, rt = legs ? legs.map((g) => g.k) : [], of = (c) => all.filter((k) => rkind(N.n(k)) === c), shut = all.filter((k) => lv[k].l === 3), WC = ['', '#79B8F0', '#F5CB45', '#F28C38', '#D2333A'];
  return (on.has('warn') && FC.w && FC.day === now.day ? `<g opacity=".4">${FC.w.filter((z) => z.d === 0).sort((a, b) => a.l - b.l).map((z) => `<path d="M${z.p.map((q) => q.join(',')).join(' ')}Z" fill="${WC[z.l]}"><title>${plain([COL[z.l][0] + HZ[z.h][0], `${HZ[z.h][1]} ${COL[z.l][1]}`])}</title></path>`).join('')}</g>` : '') + line(rt, '#12343B', 14) + line(rt, '#fff', 11.5) + (on.has('cond') ? [1, 2].map((l) => line(all.filter((k) => lv[k].l === l), SV[l][2], 10)).join('') : '') + ['o', 'p', 'm2', 'm1'].map((c) => RK[c].map((z) => line(of(c), z[0], z[1] * .62, c === 'o' ? `;stroke-dasharray:${w(4)} ${w(3)};stroke-linecap:butt` : '')).join('')).join('') + (on.has('shut') ? line(shut, '#fff', 9) + line(shut, '#C8202A', 7) + line(shut, '#fff', 5, `;stroke-dasharray:${w(6)} ${w(6)};stroke-linecap:butt`) : '');
}
function pins() {
  const out = [], seen = [], put = (z, inner, c, st2 = '') => { const near = seen.some((d) => Math.hypot(d[0] - z.x, d[1] - z.y) < 55); if (!near) seen.push([z.x, z.y]); out.push(`<button class="${c} ${near && z.id !== st.sel ? 'l2' : ''} ${z.id === st.sel ? 'sel' : ''}" data-a="pin" data-v="${z.id}" aria-label="${plain(describe(z)[0])}" style="left:${X(z.x)};top:${Y(z.y)};${st2}">${inner}</button>`); };
  if (st.on.has('inc')) S.inc.forEach((z) => put(z, svg('inc'), 'pin tp', `background:${z.l === 3 ? '#D2333A' : PC.inc[0]};color:${z.l === 3 ? '#fff' : PC.inc[1]}`));
  if (st.on.has('relay')) S.relay.forEach((z) => put(z, svg('relay'), 'pin tp rnd', `background:${PC.relay[0]};color:${PC.relay[1]};border-color:${PC.relay[1]}`));
  if (st.on.has('shut')) S.shut.forEach((z) => z.ks.forEach((k) => { const p = N.at(k, .5); put({ ...z, x: p[0], y: p[1] }, NOGO, 'ng tp0'); }));
  for (const k of ['work', 'bridge', 'plough', 'sign']) if (st.on.has(k)) S[k].forEach((z) => { if (z.type === 'plough' && z.idle && page !== 'winter') return; const c = k === 'bridge' && z.l ? [SV[z.l][2], SV[z.l][3]] : PC[k]; put(z, svg(k), `pin tp ${k === 'plough' ? 'rnd' : ''}`, `background:${c[0]};color:${c[1]}${z.idle ? ';opacity:.55' : ''}`); });
  return out.join('');
}
function card() {
  const z = S.by[st.sel]; if (!z) return '';
  const d = describe(z);
  return `<div class="pop" style="border-color:${z.type === 'shut' ? SV[3][2] : SV[d[3]]?.[2] || '#12343B'}"><button class="px" data-a="pin" data-v="" aria-label="${plain(['关闭', 'Klosa'])}">×</button><div class="mu">${bi(TN[z.type])}</div><h3>${z.k != null && z.type !== 'plough' ? shield(N.n(z.k)) + ' ' : ''}${bi(d[0])}</h3>${z.type === 'sign' ? led(z) : `<p>${bi(d[1])}</p>`}${d[2][0] ? `<p class="mu">${bi(d[2])}</p>` : ''}</div>`;
}
function journey() {
  const r0 = st.a === st.b ? [] : N.route(st.a, st.b, st.d); if (!r0) return null;
  const r1 = r0.length ? N.route(st.a, st.b, st.d, true) : [], L = N.levels(st.d), r = r1.some((g) => L[g.k].l === 3) ? r0 : r1, away = r === r1 && r0.map((g) => g.k).join() !== r1.map((g) => g.k).join();
  return { legs: N.plan(r, st.d), away };
}
const opts = (v) => [[['西部', 'Vespa'], 0], [['高原', 'Altara'], 1], [['东部', 'Orta'], 2]].map(([n, g]) => `<optgroup label="${plain(n)}">${B.c.map((c, i) => c[3] === g ? `<option value="${i}"${i === v ? ' selected' : ''}>${plain(cn(i))}</option>` : '').join('')}</optgroup>`).join('');
function jpanel(j) {
  let out = `<p>${bi(['两地之间没有陆路，请看渡轮和航班', 'Ni un vera trava vi lo urba. Miri al navas ko al aeravas.'])}</p>`;
  if (j && !j.legs.length) out = `<p>${bi(['请选两个不同的城市', 'Prena dov urbas.'])}</p>`;
  if (j?.legs.length) {
    const g = j.legs, last = g[g.length - 1], wait = g.reduce((s, z) => s + (z.wait || 0), 0), worst = g.reduce((a, z) => (z.r?.l || 0) > (a.r?.l || 0) ? z : a), l = g[0].wait ? 3 : wait ? 2 : worst.r?.l || 0, via = g.map((z) => N.n(z.k)).filter((n, i, a) => n !== a[i - 1]), inc = S.inc.filter((z) => g.some((q) => q.k === z.k)).length;
    out = `<div class="jr" style="border-color:${SV[l][2]}"><div class="row" style="gap:8px">${chip(l, l === 3 ? ['别出城', 'Nova trava'] : l === 2 ? ['不建议', 'Sevu ni'] : null)}<b>${g.reduce((s, z) => s + z.km, 0)} km</b></div><div class="btns" style="gap:5px">${via.map(shield).join('')}</div><p>${bi([`${dn(last.d)[0]} ${hm(Math.min(27.98, last.t2))} 前后到达${last.d > st.d ? `，路上住 ${last.d - st.d} 夜` : ''}。`, `Ena kiru venra ${dn(last.d)[1]}, ${hm(Math.min(27.98, last.t2))}${last.d > st.d ? `, posta ${last.d - st.d} nokra${last.d - st.d > 1 ? 's' : ''}` : ''}.`])}</p>${wait ? `<p>${bi([g.filter((z) => z.wait).map((z) => `${CN[z.a]}到${CN[z.b]}封路，要等 ${z.wait} 天`).join('；') + '。', g.filter((z) => z.wait).map((z) => `${B.c[z.a][1]} – ${B.c[z.b][1]} esta klosa, perma ${z.wait} kana${z.wait > 1 ? 's' : ''}`).join('; ') + '.'])}</p>` : worst.r?.l ? `<p>${bi([`最难走的是${CN[worst.a]}到${CN[worst.b]}，${worst.r.why}。`, `Al supra grava: ${B.c[worst.a][1]} – ${B.c[worst.b][1]}, ${WHY[worst.r.why]}.`])}</p>` : ''}${j.away ? `<p>${bi(['已经绕开封路。', 'Ta vera ni trava tra al veras klosa.'])}</p>` : ''}${inc && !st.d ? `<p>${bi([`沿途现在有 ${inc} 起事故。`, `Takara ${inc} trumbal${inc > 1 ? 's' : ''} su ta vera.`])}</p>` : ''}<a href="../weather/roads.html">${bi(['逐段天气', 'Seiral de vera'])}</a></div>`;
  }
  return `<h2>${bi(['计划行程', 'Tev travla'])}</h2><label class="jf">${bi(['从', 'De'])}<select id="ja" class="btn">${opts(st.a)}</select></label><label class="jf">${bi(['到', 'Vi'])}<select id="jb" class="btn">${opts(st.b)}</select></label><label class="jf">${bi(['出发', 'Kana'])}<select id="jd" class="btn">${[0, 1, 2, 3, 4, 5, 6].map((d) => `<option value="${d}"${d === st.d ? ' selected' : ''}>${plain(dn(d))}</option>`).join('')}</select></label>${out}`;
}
const LY = [['shut', () => S.shut.reduce((s, z) => s + z.ks.length, 0)], ['cond', () => S.lv.filter((z) => z.l === 1 || z.l === 2).length], ['inc', () => S.inc.length], ['work', () => S.work.length], ['relay', () => S.relay.length], ['bridge', () => S.bridge.length], ['plough', () => S.plough.filter((z) => !z.idle).length], ['sign', () => S.sign.length], ['warn', () => '']];
const lsw = (k) => k === 'shut' ? `<i>${NOGO}</i>` : k === 'cond' ? `<i style="background:linear-gradient(90deg,#F5CB45 50%,#F28C38 50%)"></i>` : k === 'warn' ? `<i style="background:#F28C38;opacity:.5"></i>` : `<i style="background:${PC[k][0]};color:${PC[k][1]}">${svg(k)}</i>`;
const tmap = (legs, h = '') => `<div class="mw">${mapbox('mt', base(roads(legs)) + cities() + N.RN.filter((r) => r.n[0] === 'M').map((r) => { const p = N.at(r.k[Math.floor(r.k.length * .36)], .5); return `<div class="shp ${r.n.length === 2 ? '' : 'l2'}" style="left:${X(p[0])};top:${Y(p[1])}">${shield(r.n)}</div>`; }).join('') + pins() + (legs?.length ? [[st.a, ['起', 'A']], [st.b, ['终', 'B']]].map(([i, t]) => `<div class="rp0" style="left:${X(B.c[i][4])};top:${Y(B.c[i][5])}">${plain(t)}</div>`).join('') : ''), 'full')}${card()}${h}</div>`;

/* ---------- 首页 ---------- */
function rows() {
  const o = [...S.shut, ...S.inc, ...S.relay, ...S.bridge.filter((z) => z.l), ...S.work].filter((z) => !st.f || z.type === st.f);
  return o.map((z) => { const d = describe(z); return `<tr class="${z.id === st.sel ? 'on' : ''}"><td>${z.k != null ? shield(N.n(z.k)) : ''}</td><td><button class="lnk" data-a="pin" data-v="${z.id}">${bi(d[0])}</button></td><td>${bi(d[1])}</td><td>${bi(d[2])}</td></tr>`; });
}
function home() {
  const j = journey(), r = rows(), bad = (l) => l.filter((z) => z.l).length, pt = transit(0), word = (l, n) => l.some((z) => z.l === 3) ? ['部分停运', 'Merka lev'] : l.some((z) => z.l) ? ['部分延误', 'Tardal lev'] : ['正常', 'Klara'], lvl = (l) => Math.max(0, ...l.map((z) => z.l)), tile = (n, h, l, t) => `<a class="tile" href="${h}" style="border-color:${SV[l][2]}"><b>${bi(n)}</b><span style="color:${l === 1 ? '#8A6A00' : l === 2 ? '#B4560B' : SV[l][2]}">${plain(t)}</span></a>`, sh = S.shut.length;
  const cards = [['winter.html', ['冬季道路', 'Al veras en nevora'], [`${S.plough.filter((z) => !z.idle).length} 台除雪车正在路上。看看今晚是谁在清你家门口的路。`, `${S.plough.filter((z) => !z.idle).length} nevorameks kasta trava. Miri kvera kasta korda tev vera en ta nokra.`]], ['emergency.html', ['遇到危险', 'Ven ena avra un trumbal'], ['困在雪里、车坏在荒野、看不见路的时候，该怎么做。', 'Kve ena devu fara en nevora, en vildra o ven al motral esta brisit.']], now.m === 12 && now.d < 22 ? ['public-transport.html', ['圣安卡洛斯日出行', 'Travla en al kana Ankalos'], ['12 月 18 日至 21 日放假。节前几天火车最挤，路上还有圣火队伍，请提早动身。', 'Al festa esta de 18 vi 21 de Dedovkama. En al kanas ante al festa, al fernikveras esta supra pleniv, ko al kinas ke trava ko al fogra ankora esta anke su al veras; sorta mora ante, doru.']] : ['public-transport.html', ['坐火车去', 'Trava en fernikvera'], ['城市之间，火车比开车快得多，也不怕天黑。', 'Al fernikvera roka forte mora pra un motral, ko olu ni teme nokra.']]];
  return shell(`<section class="tw"><div class="pn"><div class="jp">${jpanel(j)}</div><details class="lp"${innerWidth > 900 ? ' open' : ''}><summary><h2>${bi(['地图图层', 'Karta'])}</h2></summary>${LY.map(([k, n]) => `<label class="ly"><input type="checkbox" data-l="${k}"${st.on.has(k) ? ' checked' : ''}>${lsw(k)}<span>${bi(TN[k])}</span><b>${n()}</b></label>`).join('')}</details></div><div class="rt">${tmap(j?.legs)}<div class="tiles">${tile(['公路', 'Vera'], '#news', sh ? 3 : S.inc.length ? 1 : 0, sh ? ['部分封闭', 'Klosa lev'] : S.inc.length ? [`${S.inc.length} 起事故`, `${S.inc.length} trumbal${S.inc.length > 1 ? 's' : ''}`] : ['正常', 'Klara'])}${tile(['铁路', 'Fernikvera'], 'public-transport.html', lvl(pt.rail), word(pt.rail))}${tile(['渡轮', 'Nava'], 'public-transport.html', lvl(pt.ferry), word(pt.ferry))}${tile(['航空', 'Aerava'], 'public-transport.html', lvl(pt.air), word(pt.air))}${tile(['大桥', 'Ponta'], '#news', lvl(S.bridge), bad(S.bridge) ? [`${bad(S.bridge)} 座限行`, `${bad(S.bridge)} lev`] : ['全部开放', 'Al soma klara'])}</div></div></section>
<section class="wrap sec col" id="news"><div class="row"><h2>${bi(['出行通告', 'Klamals de travla'])}</h2><div class="btns sm">${[['', ['全部', 'Al soma']], ...['shut', 'inc', 'relay', 'bridge', 'work'].map((k) => [k, TN[k]])].map(([k, n]) => `<button class="btn" data-a="f" data-v="${k}" aria-pressed="${st.f === k}">${plain(n)}</button>`).join('')}</div></div>${r.length ? `<div class="scroll"><table class="tb sm nw"><thead><tr><th>${bi(['公路', 'Vera'])}</th><th>${bi(['地点', 'Kvepa'])}</th><th>${bi(['情况', 'Kve'])}</th><th>${bi(['时间', 'Kveka'])}</th></tr></thead><tbody>${r.slice(0, 16).join('')}</tbody></table></div>${r.length > 16 ? `<details><summary class="btn" style="display:inline-flex;align-items:center">${plain(['其余通告', 'Al soma'])}</summary><div class="scroll"><table class="tb sm nw"><tbody>${r.slice(16).join('')}</tbody></table></div></details>` : ''}` : `<p>${bi(['现在没有这类通告', 'Takara, ni un publikal de ta forma esta'])}</p>`}</section>
<section class="grey"><div class="wrap sec"><div class="prm">${cards.map(([h, n, x]) => `<a href="${h}"><h3>${bi(n)}</h3><p>${bi(x)}</p></a>`).join('')}</div></div></section>`);
}

/* ---------- 铁路、渡轮与航空 ---------- */
const ptm = new Map();
function transit(d) {
  if (ptm.has(d)) return ptm.get(d);
  const O = { M: (dd, h) => mom(dd + h / 28) }, sum = (i) => E.daySummary(B, q0[i], now.day + d, O, 2), a = E.dayToDate(now.day + d), hol = a.m === 12 && a.d === 18;
  const one = ([n, c]) => { if (hol) return { n, c, l: 3, t: ['圣安卡洛斯日，全线停运', 'Al kana Ankalos. Al fernikvera merka.'] }; const w = c.map((x) => { const o = sum(ix(x)); return { x, ...(o.cm >= 34 || o.lv >= 11 ? { l: 3, t: [`${x}一带风雪太大，停运`, `Nevoratorva en ${B.c[ix(x)][1]}. Al fernikvera merka.`] } : o.cm >= 15 || o.lv >= 9 ? { l: 2, t: [`${x}一带有${o.cm >= 15 ? '大雪' : '大风'}，减速运行`, `${o.cm >= 15 ? 'Nevora' : 'Verna'} forte en ${B.c[ix(x)][1]}. Al fernikvera trava lev.`] } : o.lo <= -40 ? { l: 1, t: [`${x}一带严寒，可能晚点`, `Froma en ${B.c[ix(x)][1]}. Porva tardal.`] } : { l: 0, t: ['正常运行', 'Al fernikvera trava klara.'] }) }; }).reduce((p, q) => q.l > p.l ? q : p); return { n, c, l: w.l, t: w.t }; };
  const rg = REGIONAL.map((l) => one([l.n, l.st])), rb = rg.filter((z) => z.l), rw = Math.max(0, ...rg.map((z) => z.l));
  const rail = [...TRUNK.map((l) => one([l.n, l.st])), { n: [`区域线 ${rg.length} 条`, `${rg.length} fernikveras R`], c: [], l: rw, t: hol ? ['圣安卡洛斯日，全线停运', 'Al kana Ankalos. Al fernikvera merka.'] : rb.length ? [`受影响：${rb.map((z) => z.n[0]).join('、')}`, rb.map((z) => z.n[1]).join(', ')] : ['全部正常运行', 'Al fernikvera trava klara.'] }];
  const ferry = LV.FERRY.map(([n, k]) => { const s = FL.SEAS[k], q = E.site(B, s[2][0], s[2][1]), sp = Math.max(...[2, 8, 14, 20, 26].map((h) => E.now(mom(now.day + d + h / 28), q).sp)), hs = FL.seaHeight(sp, s[4]), l = hs >= 4 ? 3 : hs >= 2.6 ? 2 : hs >= 1.8 ? 1 : 0; return { n, l, t: [['正常开航', 'Al nava trava klara.'], ['风浪稍大，按时开航', 'Maro forte, mi al nava trava klara.'], ['可能延误或取消', 'Porva avra tardal o ver merka'], ['停航', 'Al nava merka.']][l], x: [`${s[0]}，浪高约 ${hs.toFixed(1)} 米`, `${s[1]}, ${hs.toFixed(1)} m`] }; });
  const air = LV.AIR.map((x) => { const i = ix(x), o = sum(i), l = o.lv >= 11 || o.cm >= 30 ? 3 : o.lv >= 9 || o.cm >= 10 || o.fog > .8 ? 2 : o.cm >= 3 || o.fog > .55 || o.lo < -38 ? 1 : 0; return { n: [x === '叙拉古' ? '叙拉古国际机场' : x + '机场', `Aerodral${x === '叙拉古' ? ' voltik' : ''} ${B.c[i][1]}`], l, t: [['正常', 'Klara'], ['可能延误', 'Porva tardal'], ['大面积延误', 'Tardal grava'], ['关闭', 'Klosa']][l], x: l ? [o.cm >= 3 ? `雪，约 ${Math.round(o.cm)} 厘米` : o.fog > .55 ? '有雾' : o.lv >= 9 ? `风 ${o.lv} 级` : '飞机除冰', o.cm >= 3 ? `Nevora, ${Math.round(o.cm)} cm` : o.fog > .55 ? 'Nebra' : o.lv >= 9 ? `Verna ${o.lv} gral` : 'Grima su al aeravas'] : ['', ''] }; });
  const r = { rail, ferry, air }; ptm.set(d, r); return r;
}
function publicT() {
  const p = transit(st.pd), list = (a, f) => a.map((z) => `<div class="sv" style="border-color:${SV[z.l][2]}"><div><b>${bi(z.n)}</b>${f ? `<small class="mu">${f(z)}</small>` : ''}</div><span>${chip(z.l, z.l === 0 ? ['正常', 'Klara'] : z.l === 3 ? ['停运', 'Merka'] : null)}</span><p>${bi(z.t)}${z.x?.[0] ? ` <span class="mu">${plain(z.x)}</span>` : ''}</p></div>`).join('');
  return shell(`<section class="wrap sec col"><div class="row"><h2>${bi(['铁路、渡轮与航空', 'Fernikvera, nava ko aerava'])}</h2><div class="btns sm">${[0, 1, 2, 3].map((d) => `<button class="btn" data-a="pd" data-v="${d}" aria-pressed="${st.pd === d}">${plain(dn(d))}</button>`).join('')}</div></div><h3>${bi(['国家铁路', 'Fernikvera de Ataliar'])}</h3><div class="svs">${list(p.rail, (z) => !z.c.length ? '' : (z.c.length > 6 ? [z.c[0], z.c[Math.floor(z.c.length / 2)], z.c.at(-1)] : z.c).map((x) => plain(cn(ix(x)))).join(' – '))}</div><p class="mu">${bi(['因天气停运或取消，车票全额退款；继续旅行的，可以免费改走其他合理的路线。12 月 18 日圣安卡洛斯日没有火车。', 'Si al fernikvera merka de seiral, al travlor kiru prena al soma de sev pagal, o povu trava tra un vera rezik sina pagal. Al fernikvera merka en 18 de Dedovkama, al kana Ankalos.'])} <a href="../rail/index.html">${bi(['国家铁路官网', 'Fernikvera de Ataliar'])}</a></p></section>
<section class="grey"><div class="wrap sec col"><h3>${bi(['渡轮', 'Nava'])}</h3><div class="svs">${list(p.ferry)}</div><h3>${bi(['机场', 'Aerodral'])}</h3><div class="svs">${list(p.air)}</div></div></section>
<section class="wrap sec col"><h3>${bi(['城市里的交通', 'Transra en urba'])}</h3><p style="max-width:820px">${bi(['地铁、电车和公共汽车由各地自己的公司运营，车票互不通用。叙拉古的交通卡可以在都会区内乘坐国家铁路的通勤列车，出了收费区要另外买票。在叙拉古核心城，准时的只有铁路、自行车和走路。', 'Un urba avra sev transra ko sev karta. Al karta de Syrakuse servo en al fernikvera de ronda; posta al ronda, al travlor devu prena un karta rezik. En al korda de Syrakuse, al fernikvera, al roda ko al grifas sola ni avra tardal.'])}</p></section>`);
}

/* ---------- 冬季 ---------- */
function winter() {
  const act = S.plough.filter((z) => !z.idle), snow = N.ED.map((_, k) => k).filter((k) => S.lv[k].l && /雪|冰/.test(S.lv[k].why)), gates = S.shut.filter((z) => /雪/.test(z.why)).length;
  st.on = new Set(['shut', 'cond', 'plough']);
  return shell(`<section class="wrap sec col"><h2>${bi(['除雪车在哪里', 'Kvepa esta al nevoramek'])}</h2><p style="max-width:820px">${bi([`联邦有 ${LV.PLOUGH.length} 台干线除雪车，名字由全国的小学生投票选出。现在 ${act.length} 台在路上，${LV.PLOUGH.length - act.length} 台待命。${snow.length ? `有 ${snow.length} 段路有积雪或结冰。` : '各条路都没有积雪。'}`, `Ataliar avra ${LV.PLOUGH.length} nevorameks, ko al avikas de al skolras kavo vokro sev namras. Takara ${act.length} kasta trava, ko ${LV.PLOUGH.length - act.length} kasta norma. ${snow.length ? `${snow.length} veras avra nevora o grima.` : 'Ni un vera avra nevora.'}`])}</p>${tmap(null)}</section>
<section class="grey"><div class="wrap sec col"><h3>${bi(['今天的班组', 'Al nevorameks de takana'])}</h3><div class="pls">${[...S.plough].sort((a, b) => (a.idle || 0) - (b.idle || 0)).map((z) => { const d = describe(z); return `<button data-a="pin" data-v="${z.id}" class="${z.id === st.sel ? 'on' : ''} ${z.idle ? 'id' : ''}"><i style="background:${PC.plough[0]};color:#fff">${svg('plough')}</i><span><b>${bi(z.n)}</b><small>${plain(d[1])}</small></span></button>`; }).join('')}</div></div></section>
<section class="wrap sec"><div class="bul"><div><h3>${bi(['先清哪条路', 'Al vera primik'])}</h3><p>${bi(['先清九条主高速，再清其余高速和主干道。小路没有除雪车，雪大就封。', 'Primik M1 vi M9, posta al veras M ko A. Al sendas avra ni nevoramek: en nevoratorva, olu esta klosa.'])}</p></div><div><h3>${bi(['封路的栏杆', 'Al klosmo'])}</h3><p>${bi([`山口和荒野入口设有栏杆，大雪时由联邦交通警察放下。${gates ? `现在有 ${gates} 处因雪封闭。` : '现在没有因雪封闭的路。'}`, `Al pasras ko al vildra avra un klosmo. En nevora grava, al kordors de vera klosa olu. Takara ${gates ? `${gates} esta klosa` : 'ni un esta klosa'}.`])}</p></div><div><h3>${bi(['遇到除雪车', 'Ven ena miri un nevoramek'])}</h3><p>${bi(['保持五十米以上的距离，不要超车，它后面才是最安全的地方。', 'Perma 50 m posta olu. Nova trava ante. Al vera posta al nevoramek esta al supra klara.'])}</p></div><div><h3>${bi(['车里带什么', 'En al motral'])}</h3><p>${bi(['毯子、铲子、灯、收音机、两天的食物和水。毛巾也要带，毛湿了比没有毛更冷。', 'Teksla, lumva, radio, zuko ko akva por dov kanas. Un pelva ko akva esta mora froma pra ni un pelva.'])}</p></div></div></section>`);
}

/* ---------- 遇到危险 ---------- */
const HELP = [[['困在雪里', 'En nevora'], [['留在车里。车比你好找。', 'Perma en al motral. Un motral ver viski mora klara pra un kina.'], ['每小时开一会儿暖风，省着用电，窗户留一道缝。', 'En un kara, fara krasal lev. Korda al elektro, ko nova klosa al fenra pleniv.'], ['把一块亮色的布系在车顶，夜里开一盏小灯。', 'Prena un teksla golda su al tekra. En nokra, fara un lumva lev krasa.'], ['几个人靠在一起，轮流睡，把脚垫收进毛里。', 'Jurma, norma un posta un, ko korda al grifas en pelva.']]], [['车坏在荒野', 'Motral brisit'], [['把车推到路肩，打开双闪。', 'Prena al motral de al vera ko fara al lumvas krasa.'], ['没有路灯，后车看不见你，人要站到护栏外面。', 'Ni un luminal esta en vildra, ko al motrals ni povu miri ena. Nova stara su al vera.'], ['用公路编号和最近的城市报告位置，比如"M5，格里姆霍尔德往北两百公里"。', 'Parlo kvepa ena esta ko al numra de al vera ko al urba supra proksim, komo "M5, 200 km norka de Grimhold".'], ['没有信号，就去找求救桩。', 'Si ena ni povu klamo, viski un klamek.']]], [['看到求救桩', 'Klamek'], [['按下大按钮，等灯变绿。', 'Palmi al klamek. Al lumva kiru devra verda.'], ['留在原地，救援队会按桩的编号找到你。', 'Perma en ta mela. Al kordors kiru viski ena de al numra de klamek.'], ['封路时救援会慢，但不会不来。', 'Si al vera esta klosa, al kordors kiru trava lev, mi olu kiru venra.'], ['从国外来的人也可以按，按下按钮不会影响您的庇护申请权利。', 'Al kinas de lo taras povu klamo anke. Al klamek ni kamba sev nordal por asilkorda.']]], [['雪大到闻不到路', 'Ven al flereda nolve'], [['风雪会盖住气味，不要相信鼻子，也不要离开同伴。', 'Nevora kovra al fleral. Nova kruve al flereda, ko nova trava sina tev komras.'], ['用绳子把人连在一起。', 'Prena un kordal ko trava en un.'], ['听不见彼此，就用灯：长亮是"在这里"，连闪是"需要帮助"。', 'Si ena ni povu audi, fara lumva: un lumva longra esta “vira esta ta”, lumvas roka esta “korda vira”.'], ['走散了，留在最后分开的地方。', 'Si ena perda tev komras, perma en al mela ke ena kavo miri olu.']]], [['撞到动物', 'Kervos su al vera'], [['停车，开双闪，先看人有没有受伤。', 'Merka, fara al lumvas krasa, ko miri si un kina avra vunda.'], ['不要靠近受伤的动物，通知自然保护署。', 'Nova palmi un kervo ke avra vunda. Klamo Naturofra.'], ['黄昏和黎明最容易遇到鹿群，看见一只，后面还有一群。', 'Al kervos trava en darva ko kremba. Si ena miri un, mora kiru venra.']]], [['前面封路', 'Vera klosa'], [['不要绕过栏杆，救援车也进不去。', 'Nova trava tra al klosmo. Al kordors ni povu trava anke.'], ['回到上一座城市，市议会会开放过夜的地方。', 'Trava vi al urba posta ena. Al konsil kiru dovo ena dormra.'], ['封路的原因和恢复时间，收音机每小时播报一次。', 'En al soma kaora, al radio parlo kvelo al vera esta klosa ko kveka olu kiru re-klara.']]]];
function help() {
  return shell(`<section class="hp"><div class="wrap"><h1>${bi(['有生命危险，拨 999', 'Klamo 999'])}</h1><p>${bi(['打不通就按求救桩，或者打开收音机等广播。留在原地，保持体温。', 'Si 999 ni respo, palmi un klamek o audi al radio. Perma en ta mela ko korda tev krasal.'])}</p></div></section><section class="wrap sec"><div class="hps">${HELP.map(([n, l]) => `<div><h3>${bi(n)}</h3><ol>${l.map((x) => `<li>${bi(x)}</li>`).join('')}</ol></div>`).join('')}</div></section><section class="grey"><div class="wrap sec col"><h2>${bi(['出城以前', 'Ante ena trava'])}</h2><p style="max-width:820px;font-size:18px">${bi(['过了城市边界的牌子，就没有路灯，没有信号灯，也没有市议会的服务。告诉家人你走哪条路、几时到，到了报一声平安。风景很好，请看路。', 'Posta al urba, ena kiru viski ni luminal ko ni konsil. Parlo tev dorva kve vera ko kveka. Al tara esta floros, mi miri al vera.'])}</p><div class="plate">${bi(['愿安卡洛斯神祝福你的行程', 'Fara Ankalos dovo ena vorisa.'])}</div></div></section>`);
}

/* ---------- 运行 ---------- */
function render() {
  const y = scrollY; document.body.className = mode === 'both' ? 'both' : 'only-' + mode;
  S = snapshot(); document.documentElement.lang = mode === 'at' ? 'art-x-ataliar' : 'zh-CN';
  document.title = plain({ home: ['实时路况 - 阿特利尔联邦交通局', 'Al veras takara - Travofra de Ataliar'], winter: ['冬季道路 - 阿特利尔联邦交通局', 'Al veras en nevora - Travofra de Ataliar'], public: ['铁路、渡轮与航空 - 阿特利尔联邦交通局', 'Fernikvera, nava ko aerava - Travofra de Ataliar'], help: ['遇到危险 - 阿特利尔联邦交通局', 'Ven ena avra un trumbal - Travofra de Ataliar'] }[page]);
  app.innerHTML = { home, winter, public: publicT, help }[page]();
  clock(); bindZoom(); scrollTo({ top: y, behavior: 'instant' });
}
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const { a, v } = b.dataset;
  if (a === 'lang') { mode = v; store.set('met-lang', v); ptm.clear(); render(); }
  if (a === 'pin') { st.sel = st.sel === v ? '' : v; const z = S.by[v]; if (z && page === 'home') st.on.add(z.type); render(); if (z && !b.closest('.mapbox')) $('.mw').scrollIntoView({ block: 'center' }); }
  if (a === 'f') { st.f = v; render(); }
  if (a === 'pd') { st.pd = +v; render(); }
});
app.addEventListener('change', (e) => {
  const x = e.target, k = { ja: 'a', jb: 'b', jd: 'd' }[x.id];
  if (k) { st[k] = +x.value; if (k !== 'd') store.set('tr-' + k, CN[st[k]]); render(); $('#' + x.id)?.focus(); }
  if (x.dataset.l) { const l = x.dataset.l; st.on[x.checked ? 'add' : 'delete'](l); store.set('tr-l', [...st.on].join(',')); const op = $('.lp').open; render(); $('.lp').open = op; $(`[data-l=${l}]`)?.focus(); }
});
render();
setInterval(clock, 5000);
// 除雪车和事故每分钟更新一次；正在操作时不打断
setInterval(() => { if (!document.hidden && !['SELECT', 'INPUT'].includes(document.activeElement?.tagName) && !document.querySelector('.mapbox:active')) { const op = $('.lp')?.open; render(); if ($('.lp')) $('.lp').open = op; } }, 60000);
