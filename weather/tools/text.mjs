// 文字版：极简天气页（灾难与低带宽时用）和海区预报（给船用）。
// 由 GitHub Actions 每小时运行一次；沃尔时间每 7 小时一个发布时次（00、07、14、21 时），时次变了才重新生成。
// 输出到 weather/text/：静态 HTML（不加载字体、图片和脚本）和同样内容的 .txt。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../engine.js';
import * as FL from '../fields.js';
import * as SK from '../sky.js';
import * as K from '../quake.js';
import { GUIDE } from '../guide.js';
import { D, DIR, WX, COL, HZ, IMP, LIK, DO, MON, ST } from '../i18n.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'text');
const rd = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(root, 'data', f))); } catch { return d; } };
const now = E.volNow(Date.now()), slot = Math.floor(now.hour / 7), t0 = now.day + slot * 7 / 28, T1 = t0 + 1;
const stamp = path.join(out, 'issue.json'), old = (() => { try { return JSON.parse(fs.readFileSync(stamp)); } catch { return {}; } })();
const B = E.prepare(rd('base.json')), MP = rd('map.json'), script = rd('script.json', []), key = JSON.stringify(script);
if (old.t0 === t0 && old.script === key && !process.argv.includes('--force')) { console.log('文字版：这个时次已经发布过'); process.exit(0); }

/* ---------- 小工具 ---------- */
const pad = (n) => String(n).padStart(2, '0'), A = now.y, doy = E.dayToDate(now.day).doy;
const NO = doy * 4 + slot + 1; // 每年从 1 号排起
const hm = (x) => { const h = (x - Math.floor(x + 1e-7)) * 28, m = Math.round(h * 60); return `${pad(Math.floor(m / 60) % 28)}:${pad(m % 60)}`; };
const dt = (x) => { const a = E.dayToDate(Math.floor(x + 1e-7)); return [`${a.m} 月 ${a.d} 日 ${hm(x)}`, `${a.d} de ${MON[a.m - 1]}, ${hm(x)}`]; };
const dfull = (x) => { const a = E.dayToDate(Math.floor(x + 1e-7)); return [`AG ${a.y} 年 ${a.m} 月 ${a.d} 日 ${hm(x)}`, `${a.d} de ${MON[a.m - 1]}, ${a.y}, ${hm(x)}`]; };
const day = (n) => n === 0 ? D.today : n === 1 ? D.tomorrow : (() => { const a = E.dayToDate(now.day + n); return [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`]; })();
const cn = (i) => [B.c[i][0], B.c[i][1]], CN = B.c.map((c) => c[0]);
const LATP = {}; MP.p.forEach((p) => { LATP[p[0]] = p[1]; });
const pn = (n) => [n, n.endsWith('省') ? `Kantra de ${LATP[n] || n}` : LATP[n] || n];
const join = (l, k) => k ? l.join(', ') : l.join('、');
const LLC = B.c.map((c) => [c[4] * .06783361 - 164.18852782, c[6]]);
// 蒲福风级对应的节
const KN = [[0, 0], [1, 3], [4, 6], [7, 10], [11, 16], [17, 21], [22, 27], [28, 33], [34, 40], [41, 47], [48, 55], [56, 63], [64, 99]];
const kn = (a, b) => { const lo = KN[a][0], hi = KN[b][1]; return b >= 12 ? `${lo}+` : `${lo}–${hi}`; };

/* ---------- 今天的预报 ---------- */
const fc0 = rd('forecast.json', {}), FC = fc0.day === now.day ? fc0 : E.issue(B, now.day, script);
const opt = { issue: t0, script }, moms = new Map(), mom = (t) => { const k = t.toFixed(4); if (!moms.has(k)) moms.set(k, E.moment(B, t, opt)); return moms.get(k); };

/* ============ 极简文字页 ============ */
function lite() {
  const P = []; // [zh, at] 段落；第三个元素是标题级别
  const h = (z, a) => P.push([z, a, 2]), p = (z, a) => P.push([z, a, 0]), li = (z, a) => P.push([z, a, 1]);
  // 预警
  h('现行预警', 'Al preklamals ke valga');
  let any = 0; const haz = new Set(), lvs = new Set();
  for (const d of [0, 1]) {
    const g = new Map();
    for (const w of FC.w.filter((x) => x.d === d)) { const k = w.l * 10 + E.HAZ.indexOf(w.h); if (!g.has(k)) g.set(k, { w, pr: new Set(), more: false }); const o = g.get(k); w.pr.forEach((x) => o.pr.add(x)); if (w.nc > w.pr.length) o.more = true; }
    const l = [...g.entries()].sort((x, y) => y[0] - x[0]).map((x) => x[1]); if (!l.length) continue;
    P.push([day(d)[0], day(d)[1], 3]);
    for (const { w, pr, more } of l) {
      any++; lvs.add(w.l); if (d === 0) haz.add(w.h);
      const n = [...pr].map(pn);
      li(`${COL[w.l][0]}${HZ[w.h][0]}预警：${join(n.map((x) => x[0]))}${more ? '等地' : ''}。`, `${HZ[w.h][1]} ${COL[w.l][1]}: ${join(n.map((x) => x[1]), 1)}${more ? ', ko altrik kantras' : ''}.`);
    }
  }
  if (any) { P.push(['各级预警该怎么做', 'Kve ena devu fara', 3]); for (const l of [4, 3, 2, 1]) if (lvs.has(l)) li(`${COL[l][0]}：${DO[l][0]}`, `${COL[l][1][0].toUpperCase() + COL[l][1].slice(1)}: ${DO[l][1]}`); }
  if (!any) p('今天和明天没有天气预警。', 'Ni preklamal de seiral en takana ko postkana.');
  // 全国事件表
  h('正在发生的事件', 'Takara');
  const ev = [], f2 = (a) => E.dateToDay(a[0], a[1], a[2]) + (a[3] || 0) / 28;
  for (const e of script.filter((x) => x.kind === 'blackout')) {
    const a = f2(e.from2), z = f2(e.to2); if (z < now.t || a > now.t + 1) continue;
    const who = e.cities ? e.cities.map((c) => [c, B.c[CN.indexOf(c)]?.[1] || c]) : [['全国', 'Al soma Ataliar']];
    ev.push([`停电：${join(who.map((x) => x[0]))}，${dt(a)[0]} 起，预计 ${dt(z)[0]} 恢复。${a <= now.t ? '现在正在停电。' : ''}`,
      `Elektromerkal: ${join(who.map((x) => x[1]), 1)}, de ${dt(a)[1]} vi ${dt(z)[1]}.${a <= now.t ? ' Al elektromerkal esta takara.' : ''}`]);
    haz.add('cold');
  }
  const sy = E.site(B, B.c[CN.indexOf('叙拉古')][4], B.c[CN.indexOf('叙拉古')][5]);
  for (const e of script.filter((x) => x.kind === 'wave')) {
    const w = E.waveStage([e], sy, now.t); if (!w || w.stage < 0) continue;
    ev.push([`寒潮：${e.name}，叙拉古现在处在「${ST[w.stage][0][0]}」阶段。${ST[w.stage][1][0]}`, `Fromatorva: Syrakuse esta en «${ST[w.stage][0][1]}». ${ST[w.stage][1][1]}`]);
  }
  const NET = K.network(E, LLC, script.filter((e) => e.kind === 'quake'));
  for (const q of NET.list(now.t - 1, now.t).filter((z) => z.m >= 4)) {
    let ci = 0, cd = 1e9; LLC.forEach((z, i) => { const d = K.km(q.x, q.y, z[0], z[1]); if (d < cd) { cd = d; ci = i; } });
    if (cd > 400 || ev.filter((x) => x.q).length >= 5) continue;
    const dir = DIR[K.bearing(LLC[ci][0], LLC[ci][1], q.x, q.y)], r = Math.round(cd / 10) * 10;
    ev.push(Object.assign([`地震：${dt(q.t)[0]}，${cd < 15 ? B.c[ci][0] + '附近' : `${B.c[ci][0]}以${dir[0]} ${r} 公里`}，${q.m.toFixed(1)} 级，深 ${q.z} 公里。`,
      `Tremtara: ${dt(q.t)[1]}, ${cd < 15 ? B.c[ci][1] : `${r} km ${dir[1]} de ${B.c[ci][1]}`}, gral ${q.m.toFixed(1)}, funda ${q.z} km.`], { q: 1 }));
    haz.add('quake');
  }
  const ms = SK.star(E, script.filter((e) => e.kind === 'storm')).storm(now.t);
  if (ms.l >= 2) { ev.push([`磁暴：预计 ${dt(ms.pt)[0]} 前后最强，磁情指数 ${ms.peak.toFixed(0)}。导航和短波可能失灵。`, `Magtorva: al supra en ${dt(ms.pt)[1]}, gral de magta ${ms.peak.toFixed(0)}. Al karta de motral ko al radio porva merka.`]); haz.add('mag'); }
  if (ev.length) ev.forEach((x) => li(...x)); else p('目前没有重大事件。', 'Ni takara grava.');
  // 该做什么
  h('你该做什么', 'Kve ena devu fara');
  li('收听全国应急广播（Urgentradio），它会打断所有节目。', 'Audi al Urgentradio tarel, ke merka al soma narvas de al radio ko de al pikramek.');
  for (const k of ['cold', 'heat', 'wind', 'rain', 'snow', 'thunder', 'dust', 'fog', 'quake', 'mag']) if (haz.has(k) && GUIDE[k]) li(GUIDE[k][0][1], GUIDE[k][1][1]);
  li('出城前记住最近的求救桩（klamek）。在荒野里迷路时，留在原地，按下求救桩的按钮。', 'Ante ena sorta de al urba, rembe kvepa al klamek supra proksim esta. Si ena esta perdit en vildra, perma en ta mela, ko palmi al palmal de al klamek.');
  // 各省天气
  h('各省天气', 'Seiral de al kantras');
  p('每行依次是今天和明天的天气、最高和最低气温、最大的风。', 'En al soma linia: al seiral de takana ko de postkana, al termanta supra ko infra, ko al verna supra.');
  const rep = []; const got = new Set();
  B.c.forEach((c, i) => { if ((c[2] === c[0] + '省' || c[2].endsWith('特别行政区')) && !got.has(c[2])) { got.add(c[2]); rep.push(i); } });
  B.c.forEach((c, i) => { if (!got.has(c[2])) { got.add(c[2]); rep.push(i); } });
  rep.sort((x, y) => (B.c[y][2].endsWith('特别行政区') ? 1 : 0) - (B.c[x][2].endsWith('特别行政区') ? 1 : 0));
  for (const [r, nm] of [[0, D.west], [1, D.high], [2, D.east]]) {
    const l = rep.filter((i) => B.c[i][3] === r); if (!l.length) continue;
    P.push([nm[0], nm[1], 3]);
    for (const i of l) {
      const f = (d) => { const z = FC.f[i][d]; return [`${day(d)[0]}${WX[z[2]][0]}，${z[0]}°/${z[1]}°，${DIR[z[4]][0]}风 ${z[5]} 级`, `${day(d)[1]}: ${WX[z[2]][1].toLowerCase()}, ${z[0]}°/${z[1]}°, verna de ${DIR[z[4]][1]} ${z[5]} gral`]; };
      li(`${B.c[i][0]}：${f(0)[0]}；${f(1)[0]}。`, `${B.c[i][1]}: ${f(0)[1]}; ${f(1)[1]}.`);
    }
  }
  return P;
}

/* ============ 海区预报 ============ */
const SEA = [[.5, ['微浪', 'Maro kalmik']], [1.25, ['小浪', 'Maro lev']], [2.5, ['中浪', 'Maro egal']], [4, ['大浪', 'Maro forte']], [6, ['巨浪', 'Maro grava']], [9, ['狂浪', 'Maro torva']], [14, ['狂涛', 'Maro torva grava']], [99, ['怒涛', 'Maro torva supra']]];
const seaW = (m) => SEA.find((s) => m < s[0])[1];
const VIS = [['很差', 'meno forte'], ['差', 'meno'], ['中等', 'egal'], ['好', 'klara']];
const ICE = [null, ['轻度', 'lev'], ['中度', 'egal'], ['严重', 'grava']];
const seaQ = FL.SEAS.map((s) => E.site(B, s[2][0], s[2][1]));
function area(k) {
  const s = FL.SEAS[k], q = seaQ[k], hr = Array.from({ length: 29 }, (_, i) => ({ i, ...E.now(mom(t0 + i / 28), q) }));
  const half = [hr.slice(0, 14), hr.slice(14)].map((o) => {
    const lv = o.map((z) => z.lv).sort((x, y) => x - y), sp = Math.max(...o.map((z) => z.sp)), mid = o[Math.floor(o.length / 2)], fog = Math.max(...o.map((z) => z.fog)), mm = Math.max(...o.map((z) => z.mm));
    const T = Math.min(...o.map((z) => z.T)), lv0 = Math.max(...lv), v = fog > .9 || (mm > 1.1 && T < 0) ? 0 : fog > .72 || mm > 2 ? 1 : mm > .3 || fog > .5 ? 2 : 3, vmin = o.some((z) => z.fog > .5 || z.mm > .3);
    const ice = T < -12 && lv0 >= 8 ? 3 : T < -7 && lv0 >= 6 ? 2 : T < -2 && lv0 >= 5 ? 1 : 0;
    return { lo: lv[Math.floor(lv.length * .2)], hi: lv[Math.floor(lv.length * .8)], mx: lv0, dir: mid.dir, ic: o.reduce((a, b) => b.mm > a.mm ? b : a).ic, hs: FL.seaHeight(sp, s[4]), v, occ: v === 3 && vmin ? 2 : v === 2 && fog > .6 ? 1 : -1, ice, T };
  });
  const [a, b] = half, hi = Math.max(a.mx, b.mx), oc = (z) => z.mx > z.hi ? [`，偶尔 ${z.mx} 级`, `, porva ${z.mx}`] : ['', ''], wd = (z) => [`${DIR[z.dir][0]}风 ${z.lo === z.hi ? z.lo : `${z.lo} 到 ${z.hi}`} 级（${kn(z.lo, z.hi)} 节）${oc(z)[0]}`, `de ${DIR[z.dir][1]} ${z.lo === z.hi ? z.lo : `${z.lo}–${z.hi}`} (${kn(z.lo, z.hi)} navrokas)${oc(z)[1]}`];
  const ch = a.dir !== b.dir || Math.abs(a.hi - b.hi) > 1, rise = b.hi > a.hi + 1 ? ['增强为', 'devra'] : b.hi < a.hi - 1 ? ['减弱为', 'devra'] : ['转', 'kamba vi'];
  const wind = [`${wd(a)[0]}${ch ? `，稍后${rise[0]}${wd(b)[0]}` : ''}。`, `Verna ${wd(a)[1]}${ch ? `; posta, ${rise[1]} verna ${wd(b)[1]}` : ''}.`];
  const sa = seaW(a.hs), sb = seaW(b.hs), sea = [`${sa[0]}${sa !== sb ? `，稍后${sb[0]}` : ''}。`, `${sa[1]}${sa !== sb ? `; posta, ${sb[1].toLowerCase()}` : ''}.`];
  const wa = WX[a.ic], wb = WX[b.ic], wx = [`${wa[0]}${wa !== wb ? `，后${wb[0]}` : ''}。`, `${wa[1]}${wa !== wb ? `; posta, ${wb[1].toLowerCase()}` : ''}.`];
  const vv = Math.min(a.v, b.v), occ = Math.max(a.occ, b.occ), vis = [`${VIS[Math.max(a.v, b.v)][0]}${a.v !== b.v ? `，有时${VIS[vv][0]}` : occ >= 0 ? `，偶尔${VIS[occ][0]}` : ''}。`, `Miri ${VIS[Math.max(a.v, b.v)][1]}${a.v !== b.v ? `; porva ${VIS[vv][1]}` : occ >= 0 ? `; porva ${VIS[occ][1]}` : ''}.`];
  const ic = Math.max(a.ice, b.ice), sic = q.lat > 60 && a.T < -14;
  // 大风：第一次达到 8 级的时刻
  const g = hr.find((z) => z.lv >= 8), gl = hi >= 12 ? 4 : hi >= 10 ? 3 : hi >= 8 ? 2 : 0;
  const when = !g ? null : g.i < 6 ? ['即将（6 小时内）', 'En 6 kaoras'] : g.i < 12 ? ['不久（6 到 12 小时）', 'Intra 6 ko 12 kaoras'] : ['稍后（12 小时以后）', 'Posta 12 kaoras'];
  const gm = hr.reduce((x, z) => z.lv > x.lv ? z : x, hr[0]);
  return { s, wind, sea, wx, vis, ic, sic, gl, when, gale: g ? [`${DIR[gm.dir][0]}风 ${g.lv} 级${gm.lv > g.lv ? `，最大 ${gm.lv} 级` : ''}（最大 ${kn(gm.lv, gm.lv)} 节），${when[0]}。`, `Verna de ${DIR[gm.dir][1]} ${g.lv}${gm.lv > g.lv ? `, al supra ${gm.lv}` : ''} (${kn(gm.lv, gm.lv)} navrokas). ${when[1]}.`] : null };
}
// 天气形势：主要的低压和高压，以及 28 小时后的位置
function where(x, y) {
  const k = FL.SEAS.findIndex((s) => E.inside(s[3], x, y));
  if (k >= 0) return [FL.SEAS[k][0], `en ${FL.SEAS[k][1]}`];
  let b = 1e9, i = 0; B.c.forEach((c, j) => { const d = Math.hypot(c[4] - x, c[5] - y); if (d < b) { b = d; i = j; } });
  if (b < 110) return [`${B.c[i][0]}附近`, `proksim de ${B.c[i][1]}`];
  const dir = DIR[(Math.round(Math.atan2(x - B.c[i][4], -(y - B.c[i][5])) / (Math.PI / 4)) + 8) % 8];
  return [`${B.c[i][0]}以${dir[0]}`, `${dir[1]} de ${B.c[i][1]}`];
}
const SPD = [[15, ['缓慢', 'lev']], [25, ['平稳', 'egal']], [35, ['较快', 'roka lev']], [45, ['迅速', 'roka']], [999, ['很快', 'roka forte']]];
function synopsis() {
  const M0 = mom(t0), M1 = mom(T1), pr = (M, s) => FL.pressure(E, M, { lat: s.lat, lon: s.lon, x: s.px, y: s.py });
  const vis = (s) => s.px > -200 && s.px < 2860 && s.py > -400 && s.py < 1700;
  const sys = M0.list.filter((s) => vis(s) && s.A > 4).map((s) => ({ s, p: pr(M0, s), lo: s.k === 'ex' || s.k === 'tc' }));
  const lows = sys.filter((z) => z.lo && z.p < 1006).sort((a, b) => a.p - b.p).slice(0, 2), highs = sys.filter((z) => !z.lo && z.p > 1018).sort((a, b) => b.p - a.p).slice(0, 1), o = [];
  for (const z of [...lows, ...highs]) {
    const s = z.s, w0 = where(s.px, s.py), nx = M1.list.find((y) => y.id === s.id && y.k === s.k), nm = z.lo ? ['低压', 'barra infra'] : ['高压', 'barra supra'];
    let zh = `${w0[0]}有一个 ${Math.round(z.p)} 百帕的${nm[0]}`, at = `Un ${nm[1]} de ${Math.round(z.p)} hPa esta ${w0[1]}`;
    if (nx && vis(nx)) {
      const kmv = K.km(s.lon, s.lat, nx.lon, nx.lat), v = kmv / 1.852 / 28, dir = DIR[K.bearing(s.lon, s.lat, nx.lon, nx.lat)], sp = SPD.find((x) => v < x[0])[1], p1 = Math.round(pr(M1, nx)), w1 = where(nx.px, nx.py);
      const dp = p1 - Math.round(z.p), up = z.lo ? dp <= -4 : dp >= 4, dn2 = z.lo ? dp >= 4 : dp <= -4;
      const tr = [up ? (z.lo ? '加深到' : '增强到') : dn2 ? '减弱为' : '维持在', dp <= -4 ? 'falda vi' : dp >= 4 ? 'monta vi' : 'perma en'];
      if (kmv < 150) { zh += `，少动，${dt(T1)[0]}${tr[0]} ${p1} 百帕。`; at += `, ko trava preste ni. En ${dt(T1)[1]}, al barra kiru ${tr[1]} ${p1} hPa.`; }
      else {
        const same = w1[0] === w0[0];
        zh += `，向${dir[0]}移动，速度${sp[0]}（约 ${Math.round(v)} 节），预计 ${dt(T1)[0]} ${same ? '仍在' + w1[0].replace(/附近$/, '') : '到达' + w1[0]}，${tr[0]} ${p1} 百帕。`;
        at += `, ko trava vi ${dir[1]} ${sp[1]} (${Math.round(v)} navrokas). En ${dt(T1)[1]}, olu kiru esta ${same ? 'anke ' : ''}${w1[1]}, ko al barra kiru ${tr[1]} ${p1} hPa.`;
      }
    } else { zh += '，将逐渐消失。'; at += ', ko kiru devra lev ko merka.'; }
    o.push([zh, at]);
  }
  for (const e of M0.wv) { const w = E.waveStage([e], E.site(B, 431, 554), t0); if (w && w.stage >= 0 && w.stage <= 2) o.push(['一道冷锋正从西北向东南推进，锋后转北风，气温骤降，海上有雪。', 'Un linia de froma trava de norkvespa vi sudorta. Posta olu, al verna kamba vi norka, al termanta falda forte, ko nevora falda su al maro.']); }
  if (!o.length) o.push(['气压场比较均匀，各海区风力不大。', 'Al barra esta egal su al soma maros, ko al verna esta lev.']);
  return o;
}
function marine() {
  const P = [], h = (z, a) => P.push([z, a, 2]), p = (z, a) => P.push([z, a, 0]), li = (z, a) => P.push([z, a, 1]), b = (z, a, zz, aa) => P.push([z, a, 4, zz, aa]);
  const L = FL.SEAS.map((_, k) => area(k)), G = L.filter((z) => z.gl).sort((x, y) => y.gl - x.gl), nm = { 2: D.gale, 3: D.storm, 4: D.hurr };
  p(G.length ? `以下海区有警报：${[4, 3, 2].map((k) => { const x = G.filter((z) => z.gl === k); return x.length ? `${nm[k][0]}，${join(x.map((z) => z.s[0]))}` : ''; }).filter(Boolean).join('；')}。` : '各海区没有大风警报。',
    G.length ? `Al preklamals: ${[4, 3, 2].map((k) => { const x = G.filter((z) => z.gl === k); return x.length ? `${nm[k][1]}: ${join(x.map((z) => z.s[1]), 1)}` : ''; }).filter(Boolean).join('; ')}.` : D.nogale[1] + '.');
  h(`${hm(t0)} 的天气形势`, `Al forma de al seiral en ${hm(t0)}`);
  for (const x of synopsis()) p(...x);
  h('各海区未来 28 小时的预报', 'Al premiral de al soma maro en al 28 kaoras posta');
  for (const z of L) {
    const f = [['风', 'Verna', z.wind], ['海况', 'Maro', z.sea], ['天气', 'Seiral', z.wx], ['能见度', 'Miri', z.vis]];
    if (z.ic) f.push(['船体积冰', 'Grima su al kaska', [`${ICE[z.ic][0]}。`, `${ICE[z.ic][1]}.`]]);
    if (z.sic) f.push(['海冰', 'Grima su al maro', ['有海冰，注意浮冰。', 'Avra grima su al maro; miri al grima ke flota.']]);
    P.push([z.s[0], z.s[1], 3]);
    for (const [a, c, t] of f) b(a, c, t[0], c === 'Verna' ? t[1].replace(/^Verna /, '') : c === 'Miri' ? t[1].replace(/^Miri /, '') : c === 'Maro' ? t[1].replace(/^Maro /, '') : t[1]);
  }
  h('大风警报', 'Al preklamals de vernatorva');
  if (G.length) for (const z of G) li(`${z.s[0]}，${nm[z.gl][0]}，${hm(t0)} 发布：${z.gale[0]}`, `${z.s[1]}: ${nm[z.gl][1]}, publikit en ${hm(t0)}. ${z.gale[1]}`); else p('现在没有生效的大风警报。', 'Ni un preklamal de vernatorva valga takara.');
  h('港口潮汐', 'Al tidra en al portras');
  p('从发布时起 28 小时内的高潮与低潮。潮高从当地最低水位算起。', 'Al tidra supra ko infra en al 28 kaoras posta al publiko. Al tidra ver miri de al akva supra lev de ta kantra.');
  for (const pt of SK.PORTS) {
    const i = CN.indexOf(pt[0]); if (i < 0) continue;
    const l = SK.port(pt, B.c[i][5]).turns(t0, T1), f = (k, a) => l.filter((z) => z.hi === k).map((z) => `${Math.floor(z.t + 1e-7) > now.day ? (a ? 'Postkana ' : '明天 ') : ''}${hm(z.t)} ${z.h.toFixed(1)} ${a ? 'm' : '米'}`).join(a ? ', ' : '，');
    li(`${B.c[i][0]}：高潮 ${f(1)}；低潮 ${f(0)}。`, `${B.c[i][1]}: al tidra supra ${f(1, 1)}; al tidra infra ${f(0, 1)}.`);
  }
  h('用语说明', 'Kvemo lerda al premiral');
  li('风力：蒲福风级 0 到 12 级，括号内是对应的风速（节）。8 级以上发大风警报，10 级以上发风暴警报，12 级发飓风警报。', 'Verna: al gral de 0 vi 12; al numra en () esta al verna en navrokas. Si al verna esta 8 o mora, vira publiko un preklamal de vernatorva; 10 o mora, un preklamal de torva grava; 12, un preklamal de torva supra.');
  li('海况（浪高）：微浪 0.5 米以下，小浪 0.5 到 1.25 米，中浪 1.25 到 2.5 米，大浪 2.5 到 4 米，巨浪 4 到 6 米，狂浪 6 到 9 米，狂涛 9 到 14 米，怒涛 14 米以上。', 'Maro: kalmik, infra 0.5 m; lev, 0.5–1.25 m; egal, 1.25–2.5 m; forte, 2.5–4 m; grava, 4–6 m; torva, 6–9 m; torva grava, 9–14 m; torva supra, supra 14 m.');
  li('能见度：好，5 海里以上；中等，2 到 5 海里；差，1000 米到 2 海里；很差，1000 米以下。', 'Miri: klara, supra 5 marodistas; egal, 2–5 marodistas; meno, 1000 m vi 2 marodistas; meno forte, infra 1000 m.');
  li('时间：即将，发布后 6 小时内；不久，6 到 12 小时；稍后，12 小时以后。预报里的「稍后」指有效期的后 14 小时。', 'Kara: «en 6 kaoras» esta ante 6 kaoras posta al publiko; «intra 6 ko 12 kaoras»; «posta 12 kaoras». En al premiral, «posta» esta al 14 kaoras finala.');
  li('气压系统移动：缓慢，15 节以下；平稳，15 到 25 节；较快，25 到 35 节；迅速，35 到 45 节；很快，45 节以上。', 'Al barra trava: lev, infra 15 navrokas; egal, 15–25; roka lev, 25–35; roka, 35–45; roka forte, supra 45 navrokas.');
  return P;
}

/* ============ 输出 ============ */
const CSS = 'body{font:16px/1.5 sans-serif;max-width:44em;margin:0 auto;padding:8px 10px;color:#000;background:#fff}h1{font-size:1.3em;margin:.3em 0}h2{font-size:1.1em;border-top:3px solid #000;padding-top:.4em;margin:1.2em 0 .4em}h3{font-size:1em;margin:1em 0 .2em}p,li{margin:.3em 0}ul{padding-left:1.2em}nav a{margin-right:.8em}small{color:#333}';
const SITE = 'https://lupo4085.github.io/Atelier_Gov/weather/';
function page(file, lang, title, intro, P, nav) {
  const L = lang === 'zh' ? 0 : 1, esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  let html = '', txt = `${title[L]}\n${'='.repeat(20)}\n${intro.map((x) => x[L]).join('\n')}\n`, ul = false;
  const close = () => { if (ul) { html += '</ul>'; ul = false; } };
  for (const x of P) {
    if (x[2] === 1) { if (!ul) { html += '<ul>'; ul = true; } html += `<li>${esc(x[L])}</li>`; txt += `- ${x[L]}\n`; continue; }
    close();
    if (x[2] === 2) { html += `<h2>${esc(x[L])}</h2>`; txt += `\n${x[L]}\n${'-'.repeat(12)}\n`; }
    else if (x[2] === 3) { html += `<h3>${esc(x[L])}</h3>`; txt += `\n[${x[L]}]\n`; }
    else if (x[2] === 4) { html += `<p><b>${esc(x[L])}</b>${L ? ': ' : '：'}${esc(x[3 + L])}</p>`; txt += `${x[L]}${L ? ': ' : '：'}${x[3 + L]}\n`; }
    else { html += `<p>${esc(x[L])}</p>`; txt += `${x[L]}\n`; }
  }
  close();
  const foot = [D.law[L], D.fic[L]], end = file.startsWith('marine') ? ['播报完毕。愿安卡洛斯神祝福你的航程。', 'Fara Ankalos dovo ena vorisa.'][L] : '';
  txt += `${end ? '\n' + end + '\n' : ''}\n${foot.join('\n')}\nWhir nol kron. Whir hald na kron.\n`;
  const doc = `<!DOCTYPE html>\n<html lang="${L ? 'art-x-ataliar' : 'zh-CN'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title[L])}</title><style>${CSS}</style></head><body>\n<p><b>${esc(D.org[L])}</b></p><h1>${esc(title[L])}</h1>${intro.map((x) => `<p>${esc(x[L])}</p>`).join('')}<nav>${nav.map(([h2, t]) => `<a href="${h2}">${esc(t)}</a>`).join('')}</nav>\n${html}\n${end ? `<p><b>${esc(end)}</b></p>` : ''}<hr><p><small>${foot.map(esc).join('<br>')}<br><i>Whir nol kron. Whir hald na kron.</i></small></p></body></html>\n`;
  fs.writeFileSync(path.join(out, file + '.html'), doc); fs.writeFileSync(path.join(out, file + '.txt'), txt);
  return doc.length;
}
fs.mkdirSync(out, { recursive: true });
const iss = (L) => [`发布：${dfull(t0)[0]}（沃尔时间），第 ${NO} 号。下次更新：${hm(t0 + 7 / 28)}。`, `Publikit: ${dfull(t0)[1]} (kara de Vol). Numer ${NO}. Postkara: ${hm(t0 + 7 / 28)}.`][L];
const both = (z, a) => [z, a];
const LP = lite(), MPg = marine();
const sizes = [];
for (const [L, sfx] of [[1, ''], [0, '-zh']]) {
  const navL = [[L ? 'zh.html' : 'index.html', L ? '中文' : 'Ataliar'], [`marine${sfx}.html`, L ? D.seaN[1] : '海区预报'], [`${sfx ? 'zh' : 'index'}.txt`, L ? 'TXT' : '纯文本'], ['../index.html', L ? D.org[1] : '完整网站']];
  sizes.push(page(sfx ? 'zh' : 'index', L ? 'at' : 'zh', both('文字版天气', 'Al premiral en skrimo sola'), [both('本页只有文字，供网络很差时使用。每 7 小时更新一次。', 'Ta folia avra sola skrimo, por ven al Komputtral esta lev. Olu ver kamba en al soma 7 kaoras.'), both(iss(0), iss(1))], LP, navL));
  const navM = [[L ? 'marine-zh.html' : 'marine.html', L ? '中文' : 'Ataliar'], [L ? 'index.html' : 'zh.html', L ? 'Al premiral en skrimo sola' : '文字版天气'], [`marine${sfx}.txt`, L ? 'TXT' : '纯文本'], ['../marine.html', L ? D.seaN[1] : '海区地图']];
  sizes.push(page(`marine${sfx}`, L ? 'at' : 'zh', both('海区预报与大风警报', 'Premiral de al maros ko al preklamals de vernatorva'), [both('阿特利尔国家气象厅发布，供船舶使用。每天 4 次，每 7 小时一次。', 'Meteorofra de Ataliar publiko ta premiral por al navas, kes karas en al soma kana: en al soma 7 kaoras.'), both(`${iss(0)}有效期至 ${dfull(T1)[0]}。`, `${iss(1)} Valga vi ${dfull(T1)[1]}.`), both('风力用蒲福风级，括号内是节；能见度用海里。', 'Al verna esta en gral, ko al numra en () esta en navrokas; al miri esta en marodistas.')], MPg, navM));
}
fs.writeFileSync(stamp, JSON.stringify({ t0, slot, no: NO, script: key }));
console.log(`文字版：AG ${A} 年第 ${NO} 号，${hm(t0)} 时次；页面大小 ${sizes.map((s) => (s / 1024).toFixed(1) + ' KB').join('、')}`);
