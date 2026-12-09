// 阿特利尔邮政：查件追踪、查邮编与投递、邮资与寄件、投递动态。
// 读取的系统：全国邮编（gov/postcode.js + gov/data/postcodes.json）、气象厅预警（weather/data/forecast.json）、全国事件表（weather/data/script.json，大停电与局部停电）、节日停送日。
// 阿特利尔语逐句对应中文；省名用气象厅地图上的拉丁写法；不在阿特利尔语里留中文。
import * as E from '../weather/engine.js?v=tps0ln';
import { MON } from '../weather/i18n.js?v=tps0ln';
import { AREA, build, parse, sample, norm } from '../gov/postcode.js?v=tps0ln';
import { KINDS, WCLASS, KEEP, fmt as fmtN, hash, hourOf, encode, decode, letterFor, districts } from './mail.js?v=ps5';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), page = document.body.dataset.page, Q = new URLSearchParams(location.search);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let at = !['zh', 'both'].includes(store.get('met-lang'));
const t = (zh, a) => at ? a : zh, J = async (f, d) => { try { const r = await fetch(f, { cache: 'no-cache' }); return r.ok ? await r.json() : d; } catch { return d; } };
const [FC, B, script, PX, MAIL, DTAB] = await Promise.all([J('../weather/data/forecast.json', {}), J('../weather/data/base.json?v=tps0ln'), J('../weather/data/script.json', []), J('../gov/data/postcodes.json', {}), J('data/mail.json', []), J('data/districts.json', { d: [] })]);
E.prepare(B);
const P = build(B, PX);
let now = E.volNow(Date.now());
const pad = (n) => String(n).padStart(2, '0'), hm = (h) => pad(Math.floor(h)) + ':' + pad(Math.floor((h % 1) * 60));
// 邮件记录的钟点：按分钟四舍五入，避免 22:59 这样的浮点误差
const hmR = (x) => { const m = Math.round((x % 1) * 28 * 60); return pad(Math.floor(m / 60)) + ':' + pad(m % 60); };
const dA = (n) => { const a = E.dayToDate(n); return t(`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`); };
const dt = (d) => dA(now.day + d), dn = (d) => d === 0 ? t('今天', 'Takana') : d === 1 ? t('明天', 'Postkana') : dt(d);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// 省名的阿特利尔语写法（与气象厅地图一致）
const PROV = { 叙拉古特别行政区: 'Syrakuse', 叙拉古省: 'Syrakuse', 特米尔省: 'Temir', 博落格省: 'Bolokg', 埃尔登省: 'Elton', 格洛博省: 'Globo', 特雷尔汗省: 'Trelhan', 维尔米斯省: 'Velmirs', 科尔斯泰省: 'Korstead', 安瑟尔姆省: 'Anselm', 哈尔沃恩省: 'Halvorn', 诺尔克雷斯特省: 'Nolkrest', 法尔德里斯省: 'Faldris', 奥尔姆斯泰省: 'Olmstead', 温德拉斯省: 'Windrath', 吕斯科恩省: 'Lyskern', 温尔斯特省: 'Wennerster', 维尔斯克省: 'Vilsk', 赫尔弗恩省: 'Helvurn', 斯隆达克省: 'Throndak', 格里姆霍尔德省: 'Grimhold', 卡尔德伦省: 'Kaldren', 伊斯克莫省: 'Iskmor', 斯坦瓦尔德省: 'Stenvald', 杜恩菲尔省: 'Durnfel', 托尔斯克省: 'Torsk', 阿尔弗雷克省: 'Alvrek', 布伦霍尔特省: 'Brenholt', 弗罗斯特韦尔省: 'Frostvell', 赫恩凯斯省: 'Hernskeis', 安可米省: 'Ankomi', 切尔省: 'Chelm', 德拉斯科夫省: 'Draskov', 米尔凯恩斯省: 'Milcairns', 萨尔森省: 'Salthen', 沃克哈尔德省: 'Vorkhald', 雷德斯克省: 'Redsk', 安特洛姆省: 'Antrolm', 克雷沃斯特省: 'Krevost', 图尔梅克省: 'Tulmek', 奥斯特瓦恩省: 'Ostvarn', 穆恩斯科格省: 'Murnskog' };
const pv = (zh) => at ? PROV[zh] || zh : zh;
const cn = (i) => at ? B.c[i][1] : B.c[i][0], prov = (i) => B.c[i][2], cap = (i) => B.c[i][2] === B.c[i][0] + '省';
const area = (a) => `${a}, ${pv(AREA[a])}`;

/* ---------- 投递状态：由节日、预警和全国事件表推算，所有人看到同样的结果 ---------- */
// 停送日：建国纪念日、圣安卡洛斯日、新年
const STOPd = (n) => { const a = E.dayToDate(n); return a.m === 12 && a.d === 16 ? ['建国纪念日', 'Al kana de al fondra de Ataliar'] : a.m === 12 && a.d >= 18 && a.d <= 21 ? ['圣安卡洛斯日', 'Ankaloskana'] : a.m === 1 && a.d <= 3 ? ['新年', 'Primkana'] : null; };
const STOP = (d) => STOPd(now.day + d);
const warn = (d) => FC.day === undefined ? [] : (FC.w || []).filter((w) => w.d === now.day + d - FC.day);
const lvl = (p, d) => Math.max(0, ...warn(d).filter((w) => w.pr.includes(p)).map((w) => w.l));
const evAt = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
// 值班台写进全国事件表的停电：柜台停止营业，投递照常但可能延误
const dark = (i, d) => script.filter((m) => (m.kind === 'blackout' || m.kind === 'outage') && evAt(m.to2) > now.day + d && evAt(m.from2) < now.day + d + 1 && (m.kind === 'outage' ? m.out.some((c) => P.D.get(c)?.town === i) : !m.cities || m.cities.includes(B.c[i][0])));
const HOLD = ['邮件留在邮局。', 'Al skrimos perma en al servomela de Skrimos.'];
// 0 正常 1 可能延误 2 暂停
function state(i, d, wild) {
  const s = STOP(d), l = lvl(prov(i), d), k = dark(i, d);
  if (s) return { s: 2, why: t(`${s[0]}，全国停送。电报照常收发。`, `${s[1]}: en al soma Ataliar, vira ni dovo skrimos. Vira aksepa ko dovo al telegras komo en al kanas altrik.`) };
  if (l >= 4) return { s: 2, why: t(`${prov(i)}发布红色预警，投递暂停，${HOLD[0]}`, `Al Meteorofra kavo publiko un preklamal ruda por ${pv(prov(i))}. Vira merka al dovo, ko al skrimos perma en al servomela de Skrimos.`) };
  if (k.length) return { s: 1, why: t(`${k[0].name || '停电'}：邮局柜台暂停营业，投递照常，可能延误。`, 'Elektromerkal: al servomela de Skrimos esta klosa. Vira dovo al skrimos, mi al dovo porva avra tardal.') };
  if (l >= 3) return { s: 1, why: t(`${prov(i)}发布橙色预警，投递可能延误。`, `Al Meteorofra kavo publiko un preklamal orva por ${pv(prov(i))}. Al dovo porva avra tardal.`) };
  if (wild) return { s: 0, why: t('荒野投递区不投递到户，邮件留在最近的邮局待领。', 'En al vildra, vira ni dovo al skrimos vi al melas. Olu perma en al servomela de Skrimos supra proksim, ko al kina ke prena olu venra por prena olu.') };
  return { s: 0, why: t('正常投递。', 'Vira dovo al skrimos sina tardal.') };
}
const last = (i) => B.c[i][0] === '叙拉古' ? 19 : cap(i) || B.c[i][7] ? 18 : 17;
// 同一句话的中文和阿特利尔语
const both = (f) => { const a0 = at; at = false; const z = f(); at = true; const x = f(); at = a0; return [z, x]; };
const SN = [['正常', 'Sina tardal'], ['可能延误', 'Porva tardal'], ['暂停', 'Al dovo merka']], SC = ['ok', 'p', 'x'];

/* ---------- 外壳 ---------- */
const nav = () => [['track', 'track.html', t('查件追踪', 'Viski un skrimo')], ['send', 'send.html', t('寄件', 'Dovo un skrimo')], ['home', 'index.html', t('邮编与投递', 'Postkoda ko dovo')], ['rates', 'rates.html', t('邮资', 'Kosta')], ['status', 'status.html', t('投递动态', 'Al dovo takara')]];
const links = () => nav().map(([k, h, n]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${n}</a>`).join('');
const nationwide = () => { const s = STOP(0), r = [...new Set(warn(0).filter((w) => w.l >= 4).flatMap((w) => w.pr))]; return s ? t(`今天是${s[0]}，全国停送。电报照常收发。`, `Takana esta ${s[1]}: en al soma Ataliar, vira ni dovo skrimos. Vira aksepa ko dovo al telegras komo en al kanas altrik.`) : r.length ? t(`红色预警：${r.join('、')}暂停投递，${HOLD[0]}`, `Preklamal ruda: en ${r.map(pv).join(', ')}, vira merka al dovo. ${HOLD[1]}`) : ''; };
function shell(body) {
  const nw = nationwide();
  document.title = `${{ home: t('邮编与投递', 'Postkoda ko dovo') + ' - ', track: t('查件追踪', 'Viski un skrimo') + ' - ', send: t('寄件', 'Dovo un skrimo') + ' - ', rates: t('邮资', 'Kosta') + ' - ', status: t('投递动态', 'Al dovo takara') + ' - ' }[page] || ''}${t('阿特利尔邮政', 'Skrimos de Ataliar')}`; document.documentElement.lang = at ? 'art-x-ataliar' : 'zh-CN';
  return `<a class="skip" href="#main">${t('跳到正文', 'Vi al torma')}</a><header><div class="w hd"><a class="br" href="index.html"><img src="mark.svg?v=tps0ln" alt=""><b>skrimos<i>.</i></b><small>${t('阿特利尔邮政', 'Skrimos de Ataliar')}</small></a><nav class="mn" aria-label="${t('主菜单', 'Al partas')}">${links()}</nav><div class="hr"><span id="clk"></span><button class="lg" data-a="lang">${at ? '中文' : 'Ataliar'}</button></div></div><nav class="mn m" aria-label="${t('主菜单', 'Al partas')}">${links()}</nav></header>
${nw ? `<a class="al ${STOP(0) ? '' : 'r'}" href="status.html"><span class="w"><span>${nw}</span><b>${t('投递动态', 'Al dovo takara')}</b></span></a>` : ''}
<main id="main">${body}</main>
<footer><div class="w ft"><div><b>${t('阿特利尔邮政', 'Skrimos de Ataliar')}</b><p>${t('公营法定公司，由国家所有，归能源、工业与基础设施部监督。', 'Un merkorpa publikal de leksmo. Olu esta de Ataliar, ko al Forsafondralofra inspekta olu.')}</p></div>
<div><b>${t('服务', 'Servos')}</b><ul>${nav().map(([, h, n]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul></div>
<div><b>${t('联系', 'Parlo ko vira')}</b><ul><li>${t('客服电话 108，每日 08:00 至 20:00', 'Distaparlo 108, en al soma kana, de 08:00 vi 20:00')}</li><li><a href="../infrastructure.html?s=post">${t('邮政法与法定专递', 'Al leksmo de skrimos ko al leksskrimo')}</a></li><li><a href="../index.html">GOV.AT</a></li></ul></div>
</div><div class="w"><span class="big" aria-hidden="true">skrimos<i>.</i></span><p class="fi">${t('阿特利尔与沃尔均为虚构，这里不是真实的企业。', 'Ataliar ko Vol esta narvas; ta merkorpa ni esta verdik.')}</p></div></footer>`;
}
function clock() { const n = E.volNow(Date.now()); if (n.day !== now.day) { location.reload(); return; } now = n; const el = $('#clk'); if (el) el.textContent = `${dA(n.day)} ${hm(Math.floor(n.hour * 60) / 60)}`; }

/* ---------- 查件追踪 ---------- */
// 单号的格式与编码见 mail.js。值班台开的单号另外写在 data/mail.json。
const DSL = districts(P, DTAB), DT = DSL.filter((d) => d && !d.wild), DOK = DSL.filter(Boolean);
const tparse = (r) => decode(r);
const dayOf = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
const tidx = (zh) => { const k = B.c.findIndex((c) => c[0] === zh); return k < 0 ? null : k; };
const hub = (d) => P.D.get(P.byArea[d.a][0]).town; // 每个邮区里排在最前的城镇设邮件处理中心
// 由单号推算一件邮件的全程；值班台的记录 rec 可以改交寄时刻、加写记录
function journey(q, rec) {
  const n = q.n, kind = q.kind, h = hash(n);
  let O = DSL[q.o], D = kind === 'V' ? O : DSL[q.d], age = ((now.day - q.dmod) % 64 + 64) % 64, h0 = hourOf(n);
  if (age >= 60) age -= 64; // 交寄日还没到
  let day0 = now.day - age;
  if (rec) { O = parse(P, rec.from).d || O; D = kind === 'V' ? O : parse(P, rec.to).d || D; const x = dayOf(rec.at); day0 = Math.floor(x); h0 = (x - day0) * 28; age = now.day - day0; }
  const oi = O.town, di = D.town, oh = hub(O), dh = hub(D), wild = !!D.wild, ev = [];
  const add = (x, i, zh, a, s) => ev.push({ x, i, zh, a, s });
  add(day0 + h0 / 28, oi, `${B.c[oi][0]}邮局已受理。`, `Al servomela de Skrimos de ${B.c[oi][1]} kavo aksepa al skrimo.`, 0);
  add(day0 + (last(oi) + 2) / 28, oh, `到达${B.c[oh][0]}邮件处理中心。`, `Al skrimo kavo venra en al magra de Skrimos de ${B.c[oh][1]}.`, 1);
  const [x1, y1] = [B.c[oh][4], B.c[oh][5]], [x2, y2] = [B.c[dh][4], B.c[dh][5]], far = Math.hypot(x2 - x1, y2 - y1);
  const nd = oh === dh ? 1 : 1 + (far > 450) + (far > 1000), air = far > 1000;
  if (oh !== dh) {
    add(day0 + 23 / 28, oh, air ? `已发往${B.c[dh][0]}，航空运输。` : `已发往${B.c[dh][0]}，铁路运输。`, `Al skrimo kavo sorta vi ${B.c[dh][1]} ${air ? 'ko un aerava' : 'tra al fernikvera'}.`, 1);
    add(day0 + nd + 3 / 28, dh, `到达${B.c[dh][0]}邮件处理中心。`, `Al skrimo kavo venra en al magra de Skrimos de ${B.c[dh][1]}.`, 1);
  }
  let dd = day0 + nd, late = 0;
  for (let k = 0; k < 6; k++) {
    const s = state(di, dd - now.day, wild); if (s.s < 2) { late = s.s === 1; if (late && !wild) { const [z, x] = both(() => state(di, dd - now.day).why); add(dd + 7 / 28, di, z, x, 1); } break; }
    const st = STOPd(dd), r = st ? [`${st[0]}，全国停送，${HOLD[0]}`, `${st[1]}: vira ni dovo skrimos. ${HOLD[1]}`] : [`${prov(di)}发布红色预警，暂停投递，${HOLD[0]}`, `Preklamal ruda en ${PROV[prov(di)]}: vira merka al dovo. ${HOLD[1]}`];
    add(dd + 7 / 28, di, r[0], r[1], 1); dd++;
  }
  const D0 = B.c[di][0], D1 = B.c[di][1], m0 = ((h >>> 5) % 50) / 60;
  if (wild) {
    add(dd + 9 / 28, di, `已到达${D0}邮局。荒野投递区不投递到户，请收件人到邮局领取，保管 26 日。`, `Al skrimo kavo venra en al servomela de Skrimos de ${D1}. En al vildra, vira ni dovo al skrimos vi al melas; al kina ke prena olu devu venra por prena olu. Vira korda olu por 26 kanas.`, 2);
    if (h % 3) add(dd + 1 + (11 + h % 6) / 28 + m0 / 28, di, '收件人已在邮局领取。', 'Al kina ke prena olu kavo venra en al servomela por prena al skrimo.', 3);
  } else {
  const go = dd + (8 + late * 3) / 28, done = dd + (10 + h % 4 + late * 3) / 28 + m0 / 28;
  add(go, di, `${D0}邮局的投递员已出发派送。`, `Vira kasta dovo al skrimo en ${D1}.`, 2);
  if (kind === 'L' && h % 5 === 0) {
    add(done, di, `收件人不在。已留下通知单，邮件在${D0}邮局保管 13 日。`, `Al kina ke prena olu ni kavo esta en mela. Vira kavo dovo un klamal, ko al skrimo perma en al servomela de Skrimos de ${D1} por 13 kanas.`, 2);
    if (h % 2) add(dd + 1 + 15 / 28, di, '收件人已在邮局出示身份证件并签收。', 'Al kina ke prena olu kavo venra en al servomela, kavo dovo sev siviltorma por miri, ko kavo skrida sev signmo.', 3);
  } else if (kind === 'L') add(done, di, '收件人本人出示身份证件后签收。', 'Al kina ke prena olu kavo dovo sev siviltorma por miri, ko kavo skrida sev signmo.', 3);
  else if (kind === 'V') add(done, di, '已原样寄回寄件人。邮戳记下了出发和到达的时间。', 'Al skrimo kavo retrava vi al kina ke dovo olu, komo ante. Al signmo de kara skrida al kara kepa olu kavo sorta, ko al kara kepa olu kavo venra.', 3);
  else add(done, di, '已签收。收件人已签名。', 'Al kina ke prena olu kavo skrida sev signmo.', 3);
  }
  // 值班台加写的记录；only 为真时只留受理和加写的记录
  if (rec) { if (rec.only) ev.splice(1); for (const e of rec.ev || []) add(dayOf(e.at), tidx(e.town) ?? di, e.zh, e.a, e.st ?? 1); }
  return { ev, O, D, oi, di, dd, day0, age };
}
const STAGE = [['已受理', 'Aksepa'], ['运输中', 'En vera'], ['派送中', 'Dovo'], ['已送达', 'Dovit']];
const HEAD = [['已受理', 'Vira kavo aksepa al skrimo'], ['运输中', 'Al skrimo esta en vera'], ['派送中', 'Vira kasta dovo al skrimo'], ['已送达', 'Al skrimo kavo venra']];
const TWHY = { format: ['单号的格式是两个字母、九位数字和 AT，例如 CA 1234 5678 9 AT。', 'Al forma de al numer: dov skrimos, niv numras ko AT, komo CA 1234 5678 9 AT.'], kind: ['第一个字母只能是 C、R、L 或 V。', 'Al skrimo primik de al numer devu esta C, R, L o V.'], check: ['单号的最后一位数字对不上。请再核对一遍。', 'Al numra supra posta de al numer ni esta verdik. Miri re al numer, len.'], none: ['查不到这个单号。请核对一遍，或拨打客服电话 108。', 'Vira ni viski ta numer. Miri re al numer, o klamo 108, len.'] };
// 示例单号：每天换一组，分别是已送达、运输中和刚受理
function samples() {
  const T = now.hour, out = [];
  [['C', 5], ['R', 1], ['L', 0]].forEach(([kind, age], k) => {
    const h = hash('ps' + now.day + k), o = DSL.indexOf(DT[h % DT.length]), d = DSL.indexOf(DOK[(h >>> 9) % DOK.length]), w = kind === 'C' ? h % 3 : 0;
    const s0 = encode(kind, o, d, now.day - age, w).slice(2, 10);
    const ok = [...'ABCDEFGHJKLMNPQRSTUVWYZ'].map((b) => encode(kind, o, d, now.day - age, w, b)).filter((n) => age > 0 || hourOf(n) + 1 < T);
    if (ok.length && s0) out.push(ok[h % ok.length]);
  });
  return out;
}
const mine = () => { try { return JSON.parse(store.get('ps-mine') || '[]'); } catch { return []; } };
function track() {
  const raw = Q.get('n') ?? store.get('ps-n') ?? '', q = raw ? tparse(raw) : null, sm = samples(), my = mine();
  let res = '';
  const rec0 = q?.ok ? MAIL.find((r) => r.n === q.n) : null;
  if (q && q.ok && !rec0 && (!DSL[q.o] || !DSL[q.d])) res = `<p class="nb">${t(...TWHY.none)}</p>`;
  else if (q && !q.ok) res = `<p class="nb">${t(...TWHY[q.why])}</p>`;
  else if (q) {
    const rec = rec0, j = journey(q, rec), T = now.day + now.hour / 28, ev = j.ev.filter((e) => e.x <= T).sort((a, b) => b.x - a.x);
    if (!rec && j.age > KEEP) res = `<p class="nb">${t(`这个单号的记录已超过 ${KEEP} 天，不再在网上显示。请拨打客服电话 108 查询。`, `Al arkiva de ta numer esta mora velkarik pra ${KEEP} kanas; vira ni skrida olu su ta mela. Klamo 108, len.`)}</p>`;
    else if (!ev.length) res = `<p class="nb">${t('还没有这个单号的记录。邮件在邮局受理以后，记录就会出现。', 'Vira ni viski ta numer takana. Ven al servomela de Skrimos aksepa al skrimo, al arkiva kiru venra.')}${j.age <= 0 ? ` ${t('受理时间', 'Kara de aksepa')}：${dA(Math.floor(j.ev[0].x))} ${hmR(j.ev[0].x)}` : ''}</p>`;
    else {
      const top = ev[0], held = top.s === 2 && (j.D.wild || /保管/.test(top.zh)), st = top.s;
      const head = held ? t('在邮局待领', 'Al skrimo perma en al servomela') : t(...HEAD[st]);
      const rows = [[t('种类', 'Forma'), t(...KINDS[q.kind])], ...(q.kind === 'C' ? [[t('重量', 'Gravanta'), t(WCLASS[q.w][1], WCLASS[q.w][2])]] : []), [t('寄自', 'De'), `${cn(j.oi)} <small>${j.O.out}</small>`], [t('寄往', 'Vi'), `${cn(j.di)} <small>${j.D.out}</small>`], [t('交寄', 'Kara de dovo'), `${dA(Math.floor(j.ev[0].x))} ${hmR(j.ev[0].x)}`], ...(st < 3 && !held && !rec?.only ? [[t('预计送达', 'Premira: olu venra'), dA(j.dd)]] : [])];
      res = `<div class="res trk ${st === 3 ? 'ok' : held ? 'p' : 'go'}"><p class="pl">${fmtN(q.n)}</p><h2>${head}</h2><p>${t(top.zh, top.a)}</p>
<ol class="stp">${STAGE.map((x, k) => `<li class="${k < st || (k === st && st === 3) ? 'dn' : k === st ? 'on' : ''}"><span>${t(...x)}</span></li>`).join('')}</ol>
<dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>
<section class="evs"><h2>${t('邮件记录', 'Arkiva de al skrimo')}</h2><ol>${ev.map((e) => `<li><time>${dA(Math.floor(e.x))}<b>${hmR(e.x)}</b></time><div><p>${t(e.zh, e.a)}</p><small>${cn(e.i)}</small></div></li>`).join('')}</ol><p class="mu">${t('为保护收件人，寄往地只显示到邮区。', 'Por al korda de al kina ke prena olu, vira skrida sola al urba ko al kantra de skrimos.')}</p></section>`;
    }
  }
  return shell(`<section class="hero tk"><div class="w"><div class="hl"><h1>${t('查件追踪', 'Viski un skrimo')}</h1><p class="lead">${t('输入单号，看邮件现在到了哪里。单号印在回执上，由两个字母、九位数字和 AT 组成。', 'Skrida al numer de skrimo por miri kvepa al skrimo esta takana. Al numer esta su al torma ke vira kavo dovo vi ena: dov skrimos, niv numras ko AT.')}</p>
<form class="ask"><label for="n">${t('单号', 'Numer de skrimo')}</label><div class="fld"><input id="n" name="n" value="${esc(q?.ok ? fmtN(q.n) : raw)}" placeholder="CA 1234 5678 9 AT" autocomplete="off" spellcheck="false"><button>${t('查件', 'Viski')}</button></div><p class="hint">${t('例如', 'Komo')} ${sm.map((n) => `<a href="track.html?n=${n}">${fmtN(n)}</a>`).join(' ')}</p>
${my.length ? `<p class="hint">${t('我寄出的邮件', 'Al skrimos ke ena kavo dovo')}：${my.slice(0, 6).map((n) => `<a href="track.html?n=${n}">${fmtN(n)}</a>`).join(' ')}</p>` : ''}</form>
${res}</div></div></section>`);
}

/* ---------- 寄件 ---------- */
// 在网上开单号：单号里装着寄出、寄达投递区和交寄日，所以以后谁查都是同一条路线
let sent = null, sk = 'R', sv = {};
const cost = (k, w) => k === 'C' ? WCLASS[w][3] : k === 'V' ? 8 : 4.2;
function openAt(oi) {
  // 柜台 08:00 开门，最晚收寄比邮筒早半小时；停送日顺延
  let d = now.day, h = Math.max(9, Math.ceil(now.hour + .5));
  if (h > last(oi) - 1.5) { d++; h = 0; }
  while (STOPd(d)) { d++; h = 0; }
  return [d, h];
}
function mkSend(f) {
  const k = f.get('k'), A = parse(P, f.get('from')), Bq = k === 'V' ? A : parse(P, f.get('to')), w = k === 'C' ? +f.get('w') : 0;
  const bad = (q, who) => !q.ok ? t(`${who[0]}：${WHY[q.why][0]}`, `${who[1]}: ${WHY[q.why][1]}`) : !q.full ? t(`${who[0]}：请填写完整的邮编，例如 SY12 4KR。`, `${who[1]}: skrida al soma postkoda, komo SY12 4KR, len.`) : '';
  const e = bad(A, ['寄件人邮编', 'Postkoda de al kina ke dovo olu']) || (k !== 'V' && bad(Bq, ['收件人邮编', 'Postkoda de al kina ke prena olu']));
  if (e) return { err: e };
  const o = DSL.indexOf(A.d), d = DSL.indexOf(Bq.d), oi = A.d.town;
  if (o < 0 || d < 0) return { err: t('这个投递区还没有编号，暂时不能在网上寄件。请到邮局柜台办理。', 'Ta kantra de dovo ni avra un numer takana; vira ni povu aksepa al skrimo su ta mela. Venra en al servomela de Skrimos, len.') };
  let [day, h] = openAt(oi), s0 = encode(k, o, d, day, w).slice(2, 10), b = letterFor(k, s0, h);
  if (!b) { day++; while (STOPd(day)) day++; b = letterFor(k, encode(k, o, d, day, w).slice(2, 10), 0); }
  const n = encode(k, o, d, day, w, b);
  store.set('ps-mine', JSON.stringify([n, ...mine().filter((x) => x !== n)].slice(0, 12)));
  return { n, k, A, B: Bq, w, oi, at: day + hourOf(n) / 28 };
}
function send() {
  const r = sent?.n ? sent : null, K = ['R', 'C', 'V'];
  const rec = r ? `<div class="res ok"><p class="pl">${t('回执', 'Al torma de tev skrimo')}</p><h2 class="num">${fmtN(r.n)}</h2><dl>${[[t('种类', 'Forma'), t(...KINDS[r.k])], ...(r.k === 'C' ? [[t('重量', 'Gravanta'), t(WCLASS[r.w][1], WCLASS[r.w][2])]] : []), [t('寄自', 'De'), `${r.A.full} <small>${cn(r.A.d.town)}</small>`], ...(r.k === 'V' ? [] : [[t('寄往', 'Vi'), `${r.B.full} <small>${cn(r.B.d.town)}</small>`]]), [t('邮资', 'Kosta'), L(cost(r.k, r.w))], [t('受理时间', 'Kara de aksepa'), `${dA(Math.floor(r.at))} ${hmR(r.at)}`]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
<p class="mt2">${t(`请在受理时间以前，把邮件交到${B.c[r.oi][0]}邮局柜台并付邮资。单号已经保存在这台设备上，查件页可以找到。`, `Dovo al skrimo en al servomela de Skrimos de ${B.c[r.oi][1]} ante al kara de aksepa, ko paga al kosta, len. Vira kavo perma ta numer su ta mekana; ena povu viski olu su al torma de viski.`)}</p><p class="mt2"><a class="btn" href="track.html?n=${r.n}">${t('查件', 'Viski')}</a></p></div>` : sent?.err ? `<p class="nb">${sent.err}</p>` : '';
  return shell(`<section class="hero tk"><div class="w"><div class="hl"><h1>${t('寄件', 'Dovo un skrimo')}</h1><p class="lead">${t('在网上开好单号和回执，再把邮件交到邮局柜台。邮件按单号上的路线投递，随时可以查件。', 'Skrida tev skrimo su ta mela, ko vira dovo vi ena un numer ko un torma. Posti, dovo al skrimo en al servomela de Skrimos. Al skrimo trava komo al numer parlo, ko ena povu miri olu en al soma kara.')}</p>
<form class="sf" data-k="${sk}"><fieldset><legend>${t('种类', 'Forma')}</legend><div class="seg">${K.map((k) => `<label><input type="radio" name="k" value="${k}"${k === sk ? ' checked' : ''}><span>${t(...KINDS[k])}<small>${t('邮资', 'Kosta')} ${k === 'C' ? t('8 镑起', 'de 8 pagals') : L(cost(k, 0))}</small></span></label>`).join('')}</div></fieldset>
<label>${t('寄件人邮编', 'Postkoda de al kina ke dovo olu')}<input name="from" required placeholder="SY12 4KR" autocomplete="off" value="${esc(sv.from ?? store.get('ps-from') ?? '')}"></label>
<label class="to">${t('收件人邮编', 'Postkoda de al kina ke prena olu')}<input name="to" placeholder="EL3 2AB" autocomplete="off" value="${esc(sv.to ?? '')}"></label>
<label class="wt">${t('重量', 'Gravanta')}<select name="w">${WCLASS.map((x, k) => `<option value="${k}"${+sv.w === k ? ' selected' : ''}>${t(x[1], x[2])}，${L(x[3])}</option>`).join('')}</select></label>
<button>${t('开单号', 'Prena un numer')}</button><p class="hint">${t('法定专递由政府机关寄出，不在网上办理。', 'Al ofras de goverkorpa dovo al leksskrimos; vira ni aksepa olu su ta mela.')}</p></form>
${rec}</div></div></section>`);
}

/* ---------- 邮编与投递（首页） ---------- */
const town = (s) => { const x = String(s || '').trim().toLowerCase(); return x ? B.c.findIndex((c) => c[0] === s.trim() || c[1].toLowerCase() === x) : -1; };
const WHY = { format: ['邮编的格式是两个字母加数字，例如 SY12 4KR。', 'Al forma de al postkoda: dov skrimos ko numras, komo SY12 4KR.'], area: ['没有这个邮区。', 'Ta kantra de skrimos ni esta.'], district: ['这个邮区里没有这个投递区。', 'En ta kantra de skrimos, ni un kantra de dovo avra ta numer.'], sector: ['这个投递区里没有这个扇区号。', 'Ta kantra de dovo ni avra ta numer de parta.'], unit: ['没有这个邮编。请核对最后两个字母。', 'Ta postkoda ni esta. Miri re al dov skrimos supra posta, len.'] };
function result(q, i) {
  const d = q?.d, wild = d?.wild, s = state(i, 0, wild), up = [1, 2, 3, 4, 5].map((k) => [k, state(i, k, wild)]).filter(([, x]) => x.s);
  const rows = [
    ...(q?.ok ? [[t('邮编', 'Postkoda'), `<b>${q.full || q.out}</b>${q.full ? '' : ` <small>${t('只填了前半段，结果覆盖整个投递区。', 'Ena kavo skrida sola al parta primik; ta resulta esta por al soma kantra de dovo.')}</small>`}`]] : [[t('邮编', 'Postkoda'), `${t('例如', 'Komo')} <b>${sample(P.D.get(P.T.get(i)?.[0]) || DS[0])}</b>`]]),
    [t('邮区', 'Kantra de skrimos'), d ? area(d.a) : pv(prov(i))],
    [t('投递', 'Dovo'), wild ? t(`荒野投递区，邮件留在${B.c[i][0]}邮局待领。`, `Vildra: al skrimos perma en al servomela de Skrimos de ${B.c[i][1]}, ko al kina ke prena olu venra por prena olu.`) : t('每个工作日投递一次，中午以前送到。', 'Vira dovo una en al soma kana de obra; al skrimos venra ante 12:00.')],
    [t('最晚收寄', 'Kara supra posta por dovo'), wild ? '—' : t(`邮筒 ${last(i)}:00，邮局柜台 ${last(i) - 1}:30`, `Al skrimkofra: ${last(i)}:00. Al servomela de Skrimos: ${last(i) - 1}:30.`)],
    [t('最近的邮局', 'Al servomela de Skrimos supra proksim'), t(`${B.c[i][0]}邮局`, `Servomela de Skrimos de ${B.c[i][1]}`)],
    ...(q?.pt ? [[t('投递点', 'Mela de dovo'), t(...q.pt.n)]] : []),
    ...up.map(([k, x]) => [dn(k), `<em class="${SC[x.s]}">${t(...SN[x.s])}</em> ${x.why}`]),
  ];
  return `<div class="res ${SC[s.s]}"><p class="pl">${cn(i)}<span>${prov(i) === B.c[i][0] ? '' : pv(prov(i))}</span></p><h2>${t('今天', 'Takana')}：${t(...SN[s.s])}</h2><p>${s.why}</p><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`;
}
function home() {
  const raw = Q.get('q') ?? store.get('ps-q') ?? '';
  if (raw && tparse(raw).why !== 'format') { location.replace('track.html?n=' + encodeURIComponent(norm(raw))); return ''; }
  const pc = parse(P, raw), i = pc.ok ? pc.d.town : town(raw), bad = raw && i < 0;
  const all = B.c.map((c, k) => state(k, 0)), late = all.filter((x) => x.s === 1).length, stop = all.filter((x) => x.s === 2).length;
  const svc = [['track.html', t('查件追踪', 'Viski un skrimo'), t('输入回执上的单号，看邮件到了哪里', 'Skrida al numer su al torma ke vira kavo dovo vi ena, ko miri kvepa al skrimo esta'), ''], ['send.html', t('网上寄件', 'Dovo un skrimo su ta mela'), t('先开单号和回执，再把邮件交到邮局柜台', 'Prena un numer ko un torma, posti dovo al skrimo en al servomela de Skrimos'), ''], ['rates.html#letter', t('寄信', 'Dovo un skrimo'), t('全国统一邮资，不论远近', 'Al kosta esta egal en al soma Ataliar, anke kve dista ena dovo olu'), L(1.2)], ['rates.html#parcel', t('寄包裹', 'Dovo un skrimkargra'), t('按重量计费，全国统一', 'Al kosta esta komo al gravanta, ko egal en al soma Ataliar'), L(8)], ['rates.html#legal', t('法定专递', 'Leksskrimo'), t('政府公文、证件和司法文书只能由本公司投递', 'Sola vira povu dovo al tormas de goverkorpa, al siviltormas ko al skrimos de tribunal'), t('寄件机关付费', 'Al ofra ke dovo olu paga')], ['rates.html#return', t('回寄挂号', 'Skrimo ke retrava'), t('寄出后原样寄回，邮戳作为时间凭证', 'Ena dovo olu, ko olu retrava vi ena komo ante; al signmo de kara esta pruva de al kara'), L(8)]];
  return shell(`<section class="hero"><div class="w hg"><div class="hl"><h1>${t('您的邮件到哪了？', 'Kvepa esta tev skrimo?')}</h1><p class="lead">${t('输入单号查件。输入邮编或城镇名，看今天能不能送到、最晚几点寄。', 'Skrida al numer de skrimo por miri kvepa olu esta. Skrida un postkoda o un urba por sable si vira dovo takana, ko kveka ena devu dovo tev skrimo.')}</p><form class="ask"><label for="c">${t('单号、邮编或城镇', 'Numer de skrimo, postkoda o urba')}</label><div class="fld"><input id="c" name="q" value="${esc(raw)}" placeholder="${t('单号、邮编或城镇', 'Numer de skrimo, postkoda o urba')}" autocomplete="off" spellcheck="false"><button>${t('查询', 'Viski')}</button></div><p class="hint">${t('例如', 'Komo')} SY12 4KR ${t('或', 'o')} <a href="track.html">${t('一个单号', 'un numer de skrimo')}</a></p></form>
${bad ? `<p class="nb">${t(...(WHY[pc.why] || WHY.format))}</p>` : i >= 0 ? result(pc.ok ? pc : null, i) : ''}</div>
<svg class="route" viewBox="0 0 400 520" aria-hidden="true"><path class="ln" d="M330 60 H150 A95 95 0 0 0 150 250 H250 A95 95 0 0 1 250 440 H70"/><circle class="st0" cx="330" cy="60" r="34"/><circle class="st1" cx="70" cy="440" r="26"/></svg></div></section>
<section class="band"><div class="w sx"><div class="sh"><h2>${t('今天的全国投递', 'Al dovo en al soma Ataliar takana')}</h2><a href="status.html">${t('投递动态', 'Al dovo takara')}</a></div><div class="nums"><a href="status.html"><b>${B.c.length - late - stop}</b>${t('座城镇正常投递', 'urbas kepa vira dovo sina tardal')}</a><a class="${late ? 'p' : ''}" href="status.html"><b>${late}</b>${t('座城镇可能延误', 'urbas kepa al dovo porva avra tardal')}</a><a class="${stop ? 'x' : ''}" href="status.html"><b>${stop}</b>${t('座城镇暂停投递', 'urbas kepa al dovo merka')}</a></div></div></section>
<section class="w sx"><div class="sh"><h2>${t('常用服务', 'Servos generik')}</h2><a href="rates.html">${t('邮资', 'Kosta')}</a></div><div class="svc">${svc.map(([h, a, b, c]) => `<a href="${h}"><b>${a}</b><span>${b}</span><i>${c}</i></a>`).join('')}</div></section>`);
}

/* ---------- 邮资与寄件 ---------- */
const sec = (id, n, x) => `<section id="${id}"><h2>${n}</h2>${x}</section>`, ul = (a) => `<ul class="bl">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const tb = (h, r) => `<div class="sc"><table class="tb"><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map((x) => `<tr>${x.map((y, k) => k ? `<td>${y}</td>` : `<th scope="row">${y}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function L(n) { return t(`${n.toFixed(2)} 镑`, `${n.toFixed(2)} pagals`); }
const G = (n, u) => t(`${n} ${u === 'g' ? '克' : '千克'}以内`, `ni mora pra ${n} ${u}`);
function rates() {
  const ix = [['letter', t('信件', 'Skrimos')], ['parcel', t('包裹', 'Skrimkargras')], ['reg', t('挂号与保价', 'Registral ko korda de kosta')], ['legal', t('法定专递', 'Leksskrimo')], ['return', t('回寄挂号', 'Skrimo ke retrava')], ['intl', t('国际邮件', 'Skrimos vi al taras altrik')], ['tele', t('电报', 'Telegra')], ['no', t('不能寄的物品', 'Kve ena ni povu dovo')]], N = Object.fromEntries(ix);
  return shell(`<div class="w doc"><nav class="idx" aria-label="${t('邮资', 'Kosta')}">${ix.map(([k, n]) => `<a href="#${k}">${n}</a>`).join('')}</nav><div class="tx"><h1>${t('邮资', 'Kosta')}</h1><p class="lead">${t('国内邮件全国统一邮资，不论寄往哪里。所有住址都在本公司的投递范围内，这是法律规定的普遍服务义务。', 'Por al skrimos en Ataliar, al kosta esta egal, anke kvepa ena dovo olu. Vira dovo vi al soma melas de Ataliar: ta esta al deval de servo por al soma, ke al leksmo dovo vi vira.')}</p>
${sec('letter', N.letter, tb([t('种类', 'Forma'), t('重量', 'Gravanta'), t('邮资', 'Kosta')], [[t('标准信件', 'Skrimo de gral'), G(20, 'g'), L(1.2)], [t('标准信件', 'Skrimo de gral'), G(100, 'g'), L(2)], [t('大型信件', 'Skrimo de gral mora'), G(500, 'g'), L(3.5)], [t('文件袋', 'Skrimo de tormas'), G(1, 'kg'), L(5)], [t('贺卡', 'Skrimo de festa'), G(20, 'g'), L(1)]]) + `<p class="mu">${t('贺卡价在 12 月 1 日至 12 月 15 日寄出时适用。', 'Ta kosta valga por al skrimos de festa ke ena dovo de 1 vi 15 de Dedovkama.')}</p>`)}
${sec('parcel', N.parcel, tb([t('重量', 'Gravanta'), t('送达', 'Kveka olu venra'), t('邮资', 'Kosta')], [[G(2, 'kg'), t('2 至 3 个工作日', '2 vi 3 kanas de obra'), L(8)], [G(10, 'kg'), t('2 至 4 个工作日', '2 vi 4 kanas de obra'), L(15)], [G(20, 'kg'), t('3 至 5 个工作日', '3 vi 5 kanas de obra'), L(24)]]) + `<p class="mu">${t('寄往荒野投递区的包裹留在最近的邮局，收件人凭通知单领取，保管 26 日。', 'Si ena dovo un skrimkargra vi al vildra, olu perma en al servomela de Skrimos supra proksim. Al kina ke prena olu venra ko al klamal ke vira dovo, ko vira korda olu por 26 kanas.')}</p>`)}
${sec('reg', N.reg, ul([t('挂号：每件加收 3 镑。收件人签收，寄件人可凭回执查询。', 'Registral: ena paga 3 pagals mora por al soma skrimo. Al kina ke prena olu skrida sev signmo, ko al kina ke dovo olu povu kverido vira ko al torma ke vira dovo vi olu.'), t('保价：按申报价值的 1% 加收，最低 2 镑。丢失或损坏的，按申报价值赔偿。', 'Korda de kosta: ena paga 1% de al kosta ke ena skrida, ni meno pra 2 pagals. Si al skrimo esta perdit o brisit, vira paga al kosta ke ena skrida.')]))}
${sec('legal', N.legal, `<p>${t('政府公文、身份证件、护照、司法通知、支票、银行卡、汇款、国家考试试卷和存储介质，只能由阿特利尔邮政投递。以其他方式送达的，不发生法律效力。', 'Al tormas de goverkorpa, al siviltormas, al pasatormas, al klamals de tribunal, al pagaltormas, al tormas de trezora, al pagals ke ver dovo tra al Skrimos, al tormas de provanta de Ataliar ko al numrameks: sola al Skrimos de Ataliar povu dovo olu. Si olu venra tra un vera altrik, olu esta nalvalgiv.')}</p>` + ul([t('邮资由寄件的机关承担，收件人不付费。', 'Al ofra ke dovo olu paga al kosta; al kina ke prena olu ni paga.'), t('须本人签收，并出示身份证件。本人不在的，留下通知单，邮件在邮局保管 13 日。', 'Al kina ke prena olu devu esta al kina sola, ko devu dovo sev siviltorma por miri. Si olu ni esta en mela, vira dovo un klamal, ko al skrimo perma en al servomela de Skrimos por 13 kanas.'), t('信封上印有法定专递标记。没有这个标记的「政府来信」，请向本公司或警察核实。', 'Su al skrimo esta al signmo de leksskrimo. Si un "skrimo de goverkorpa" ni avra ta signmo, kverido vira o al kordors, len.')]))}
${sec('return', N.return, `<p>${t('把邮件挂号寄给自己。本公司在出发和到达时各盖一次邮戳，原样寄回，不拆封。邮资 8 镑。', 'Ena dovo un skrimo de registral vi ena sola. Vira skrida al signmo de kara ven olu sorta, ko re ven olu venra; posti, vira retrava olu vi ena komo ante, ko vira ni lerda olu. Al kosta esta 8 pagals.')}</p><div class="nb">${t('本公司不对邮戳在其他国家的法律效力作任何说明。', 'Vira ni parlo de kve al signmo de kara valga en al taras altrik.')}</div>`)}
${sec('intl', N.intl, tb([t('种类', 'Forma'), t('邻国', 'Al taras proksim'), t('其他国家', 'Al taras altrik')], [[t('信件，20 克以内', 'Skrimo, ni mora pra 20 g'), L(3), L(4.5)], [t('包裹，2 千克以内', 'Skrimkargra, ni mora pra 2 kg'), L(22), L(34)]]) + ul([t('国际邮件经阿特利尔国际邮件互换局寄出，只作安全扫描，不检查内容，也不接受任何外国政府的检查要求。', 'Al skrimos vi al taras altrik sorta tra al ofra de Skrimos por al taras altrik. Vira miri olu sola por al sekurte; vira ni lerda olu, ko vira ni aksepa al prevalal de reviza de ni un goverkorpa altrik.'), t('不受理寄往拉尔斯的邮件。', 'Vira ni aksepa al skrimos vi Lars.')]))}
${sec('tele', N.tele, `<p>${t('每字 0.10 镑，最低 2 镑。各邮局柜台和电报局受理；停送日照常收发。', 'Al kosta esta 0.10 pagals por al soma parlal, ni meno pra 2 pagals. Al servomelas de Skrimos ko al ofras de telegra aksepa olu; en al kanas kepa vira ni dovo skrimos, vira aksepa ko dovo al telegras komo en al kanas altrik.')}</p>`)}
${sec('no', N.no, ul([t('易燃、易爆物品，包括门廊灯用的灯油。', 'Kve povu krasa, al fulma, ko al sulfa de al lumvas de porta.'), t('活体动物。', 'Kve vivra.'), t('现金。寄钱请用汇款。', 'Al pagals. Por dovo pagals, prena al servo de pagal tra al Skrimos.'), t('战时弹药。发现请拨 999。', 'Al bomras de al belgal. Si ena viski un, klamo 999.')]))}
</div></div>`);
}

/* ---------- 投递动态 ---------- */
let sd = 0;
function status() {
  const rows = B.c.map((c, i) => ({ i, x: state(i, sd) })).filter((r) => r.x.s), by = (s) => rows.filter((r) => r.x.s === s).sort((a, b) => prov(a.i).localeCompare(prov(b.i)) || a.i - b.i);
  const list = (s) => by(s).length ? `<table class="tb"><thead><tr><th>${t('城镇', 'Urba')}</th><th>${t('邮区', 'Kantra de skrimos')}</th><th>${t('原因', 'Kvelo')}</th></tr></thead><tbody>${by(s).map((r) => { const o = P.T.get(r.i) || []; return `<tr><th scope="row">${cn(r.i)}<small>${pv(prov(r.i))}</small></th><td>${o.length ? o[0] + (o.length > 1 ? '–' + o[o.length - 1].replace(/^[A-Z]+/, '') : '') : '—'}</td><td>${r.x.why}</td></tr>`; }).join('')}</tbody></table>` : `<p class="none">${t('没有。', 'Ni un.')}</p>`;
  const stop = STOP(sd);
  return shell(`<section class="w sx stx"><div class="rw"><h1>${t('投递动态', 'Al dovo takara')}</h1><div class="tabs">${[0, 1, 2, 3].map((d) => `<button data-a="sd" data-v="${d}" aria-pressed="${sd === d}">${dn(d)}</button>`).join('')}</div></div>
<p class="mu">${t('根据国家气象厅的预警、全国停电事件和节日停送日每天更新。荒野投递区一律留局待领，不列在这里。', 'Vira re-skrida ta torma en al soma kana, komo al preklamals de al Meteorofra, al elektromerkals en Ataliar ko al festas kepa vira ni dovo. Al skrimos vi al vildra perma en al servomela; vira ni skrida olu ta.')}</p>
${stop ? `<div class="res x"><h2>${t('全国停送', 'Al dovo merka en al soma Ataliar')}</h2><p>${t(`${stop[0]}，全国停止投递。电报照常收发。`, `${stop[1]}: en al soma Ataliar, vira ni dovo skrimos. Vira aksepa ko dovo al telegras komo en al kanas altrik.`)}</p></div>` : `<h2>${t('暂停投递', 'Al dovo merka')}</h2>${list(2)}<h2>${t('可能延误', 'Porva tardal')}</h2>${list(1)}`}
<h2>${t('停送日', 'Al kanas kepa vira ni dovo')}</h2><ul class="bl"><li>${t('12 月 16 日，建国纪念日', '16 de Dedovkama, al kana de al fondra de Ataliar')}</li><li>${t('12 月 18 日至 21 日，圣安卡洛斯日', 'De 18 vi 21 de Dedovkama, Ankaloskana')}</li><li>${t('1 月 1 日至 3 日，新年', 'De 1 vi 3 de Unkama, Primkana')}</li></ul></section>`);
}

/* ---------- 运行 ---------- */
function render() { const y = scrollY; document.body.classList.toggle('only-at', at); app.innerHTML = { home, track, send, rates, status }[page](); clock(); scrollTo(0, y); }
app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return; const { a, v } = b.dataset;
  if (a === 'lang') { at = !at; store.set('met-lang', at ? 'at' : 'zh'); render(); }
  if (a === 'sd') { sd = +v; render(); }
});
app.addEventListener('change', (e) => { if (e.target.name === 'k') { sk = e.target.value; e.target.closest('.sf').dataset.k = sk; } });
app.addEventListener('submit', (e) => { if (e.target.closest('.sf')) { e.preventDefault(); const f = new FormData(e.target); sk = f.get('k'); sv = { from: f.get('from'), to: f.get('to'), w: f.get('w') }; sent = mkSend(f); if (sent.n) store.set('ps-from', sent.A.full); render(); $('.res, .nb', app)?.scrollIntoView({ block: 'center' }); return; } const f = e.target.closest('.ask'); if (!f) return; const i = f.querySelector('input'), v = i.value.trim(); if (v) store.set(i.name === 'n' ? 'ps-n' : 'ps-q', v); });
render();
if (location.hash) $(location.hash)?.scrollIntoView();
setInterval(clock, 5000);
setInterval(() => { if (!document.hidden && !['SELECT', 'INPUT'].includes(document.activeElement?.tagName)) render(); }, 60000);
