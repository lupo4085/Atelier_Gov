// GOV.AT 表单引擎：开始页 → 一页一问 → 检查您的回答 → 提交 → 参考编号 → 进度查询。
// 仿英国政府网站的表单写法。演示服务：回答只存在当前标签页（sessionStorage），提交后只在本机留下参考编号；
// 不发送、不保存到任何服务器。进度由参考编号本身推算，所有人查同一个编号看到的都一样，并按阿特利尔历往前走。
// 一张表单是一份数据（gov/forms/*.js）：问题、校验、能不能申请、参考编号的编码，以及进度的推算。
import VISA from './forms/visa.js?v=fm2';
import FIS from './forms/fis.js?v=fm2';
import SIV from './forms/siv.js?v=fm2';
import ENS from './forms/ens.js?v=fm2';

// 按部排列；网上办事首页按这个顺序分组
const DEPTS = [
  ['siv', ['内政与司法部', 'Sivilanordofra']], ['eks', ['外事与外交部', 'Eksalofra']], ['def', ['国防部', 'Defralofra']],
  ['fis', ['财政、劳动与经济部', 'Fiskobramerkatofra']], ['ens', ['教育与科学部', 'Enstrareskofra']], ['sal', ['卫生、农业与环境部', 'Salvagriktarelofra']],
];
VISA.dept = 'eks';
const FORMS = Object.fromEntries([VISA, ...SIV, ...FIS, ...ENS].map((f) => [f.id, f]));
// 值班台的个案：人工改动优先于自动进度（gov/data/cases.json）
let CASES = null;
const loadCases = (cb) => fetch(`gov/data/cases.json?t=${Date.now()}`).then((r) => r.ok ? r.json() : []).catch(() => []).then((d) => { CASES = Array.isArray(d) ? d : []; cb(); });
const caseOf = (ref) => (CASES || []).find((k) => k.r === ref);
export function applyCase(k, J, E) {
  if (!k) return J;
  const X = (a) => E.dateToDay(a[0], a[1], a[2]) + ((a[3] || 0) + (a[4] || 0) / 60) / 28;
  const man = (k.ev || []).map((e) => ({ x: X(e.at), zh: e.zh, a: e.a, s: e.s ?? 1, o: e.o || null, man: 1 }));
  const fin = man.filter((e) => e.s >= 3).sort((a, b) => a.x - b.x)[0], cut = k.cut ? X(k.cut) : fin ? fin.x : null;
  let ev = k.only ? J.ev.slice(0, 1) : J.ev;
  if (cut !== null) ev = ev.filter((e, i) => i === 0 || e.x < cut);
  const out = { ...J, ev: [...ev, ...man], held: cut !== null && !fin };
  if (fin) { out.dec = Math.floor(fin.x); out.ok = fin.s === 3; } else if (cut !== null) { out.dec = Infinity; out.ok = false; }
  if (!out.ok) out.doc = null; else if (fin && !J.ok) out.doc = J.doc || null;
  return out;
}
export { FORMS, DEPTS };
const byPrefix = (r) => Object.values(FORMS).find((f) => r.toUpperCase().replace(/[^A-Z0-9]/g, '').startsWith(f.prefix));
const ss = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* 无痕 */ } }, del: (k) => { try { sessionStorage.removeItem(k); } catch { /* 无痕 */ } } };
const ls = { get: (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 无痕 */ } } };
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

import { holiday, workdays, chk, hash } from './formlib.js?v=hol6';

export function render(c) {
  const { shell, bi, plain, Q, E, now, full } = c;
  const L = (p) => bi(p), P = (p) => plain(p);
  const T = (n) => { const a = E.dayToDate(Math.floor(n)); return full(a); };
  const hmx = (x) => { const m = Math.round((x % 1) * 28 * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
  const crumb = (x) => `<a href="apply.html">${P(['网上办事', 'Servos su ta mela'])}</a>${x ? ` › ${x}` : ''}`;
  const demo = `<div class="fdemo">${L(['演示服务：您填写的内容只留在这个浏览器标签页里，不会发送或保存。请不要填写真实的个人信息。', 'Ta servo esta un modra. Kve ena skrida perma sola en ta mela de tev navra; vira ni prena o perma olu. Ni skrida tev namra verdik o tev numras verdik.'])}</div>`;
  const ctx = { E, now, bi, plain, T, hmx, esc, holiday: (d) => holiday(E, d), workdays: (d, n) => workdays(E, d, n), hash, chk };

  /* ---- 查询进度 ---- */
  const r = Q.get('r');
  if (r !== null && !r.trim()) return shell(`<div class="w fw"><h1 class="fh">${L(['查询进度', 'Miri al prevalal'])}</h1>${lookup('')}</div>`, crumb(P(['查询进度', 'Miri al prevalal'])));
  if (r !== null) {
    const F = byPrefix(r);
    const q = F ? F.decode(r, ctx) : { ok: 0, why: ['参考编号的格式不对。', 'Al forma de al numer ni esta verdik.'] };
    if (!q.ok) return shell(`<div class="w fw">${lookup(r)}<p class="ferr">${L(q.why)}</p></div>`, crumb(P(['查询进度', 'Miri al prevalal'])));
    if (CASES === null) { loadCases(c.rerender); return shell(`<div class="w fw"><p class="mu">${L(['正在查询…', 'Vira kasta viski…'])}</p></div>`, crumb(P(['查询进度', 'Miri al prevalal']))); }
    const K = caseOf(q.ref); if (K?.at) q.day0 = E.dateToDay(K.at[0], K.at[1], K.at[2]);
    const mine = (ls.get('fm-mine') || []).find((x) => x.r === q.ref) || (K?.name ? { name: K.name, a: { name: K.name } } : undefined), J = applyCase(K, F.timeline(q, ctx), E), T0 = now.day + now.hour / 28;
    const ev = J.ev.filter((e) => e.x <= T0).sort((a, b) => b.x - a.x), last = ev[0], top = ev.find((e) => e.s >= 3) || last;
    if (Q.get('print') !== null && J.doc && top?.s === 3) return shell(`<div class="w fw">${F.print(q, J, ctx, mine)}<p class="np"><button class="fbtn" onclick="print()">${L(['打印', 'Fara un torma'])}</button> <a href="apply.html?r=${q.ref}">${L(['返回', 'Retrava'])}</a></p></div>`, crumb(P(F.n)));
    const st = top ? top.s : -1, STG = F.stages, sg = top ? (F.stageOf ? F.stageOf(st) : st) : -1;
    const head = !top ? ['还没有受理', 'Vira ni kavo aksepa olu takana'] : (F.head && F.head(top)) || (J.head && J.head(top)) || STG[Math.min(sg, STG.length - 1)];
    const fresh = Q.get('new') !== null ? `<div class="fok"><h1>${L(['申请已提交', 'Ena kavo dovo al prevalal'])}</h1><p>${L(['您的参考编号', 'Al numer de tev prevalal'])}</p><b>${F.fmt(q.ref)}</b><p class="mu">${L(['参考编号已经保存在这台设备上。用它随时查询进度。', 'Vira kavo perma al numer su ta mekana. Prena olu por miri al prevalal en al soma kara.'])}</p></div>` : '';
    return shell(`<div class="w fw">${fresh}<p class="fcap">${L(F.n)}</p><h1 class="fh">${L(head)}</h1>${top ? `<p class="flead">${L([last.zh, last.a])}</p>` : `<p class="flead">${L(['受理时间', 'Kara de aksepa'])}：${L(T(J.ev[0].x))} ${hmx(J.ev[0].x)}</p>`}
<ol class="fstp">${STG.map((x, k) => `<li class="${k < sg || (k === sg && k === STG.length - 1) ? (st === 4 && k === sg ? 'dn bad' : 'dn') : k === sg ? 'on' : ''}">${L(x)}</li>`).join('')}</ol>
<dl class="fsum">${F.facts(q, J, ctx, mine).map(([a, b]) => `<div><dt>${L(a)}</dt><dd>${b}</dd></div>`).join('')}</dl>
${J.doc && st === 3 ? `<p><a class="fbtn" href="apply.html?r=${q.ref}&print">${L(J.doc)}</a></p>` : ''}
<h2>${L(['办理记录', 'Arkiva de al prevalal'])}</h2><ol class="ftl">${ev.map((e) => `<li class="${e.s === 4 ? 'bad' : e.s === 2 ? 'warn' : ''}"><time>${L(T(e.x))}<b>${hmx(e.x)}</b></time><div><p>${L([e.zh, e.a])}</p>${e.o ? `<small>${L(e.o)}</small>` : ''}</div></li>`).join('') || `<li><div><p>${L(['还没有记录。', 'Ni un arkiva takana.'])}</p></div></li>`}</ol>
<p class="mu">${L(['为保护申请人，查询页不显示姓名。', 'Por al korda de al kina ke prevalo, vira ni skrida sev namra su ta mela.'])}</p>${lookup('')}</div>`, crumb(P(['查询进度', 'Miri al prevalal'])));
  }

  const f = Q.get('f'), F = FORMS[f];
  /* ---- 服务列表 ---- */
  if (!F) {
    const my = ls.get('fm-mine') || [];
    return shell(`<div class="w fw"><h1 class="fh">${L(['网上办事', 'Servos su ta mela'])}</h1><p class="flead">${L(['在网上提交申请，然后用参考编号查询进度。', 'Dovo tev prevalal su ta mela; posti, miri sev vera ko al numer de prevalal.'])}</p>
${DEPTS.map(([d, dn]) => { const l = Object.values(FORMS).filter((x) => x.dept === d && !x.hide); return l.length ? `<h2 class="fdep">${L(dn)}</h2><ul class="flist">${l.map((x) => `<li><a href="apply.html?f=${x.id}">${L(x.n)}</a><span>${L(x.x)}</span></li>`).join('')}</ul>` : ''; }).join('')}
${my.length ? `<h2>${L(['我提交的申请', 'Al prevalals ke ena kavo dovo'])}</h2><ul class="flist">${my.slice(0, 8).map((m) => { const G = byPrefix(m.r); return `<li><a href="apply.html?r=${m.r}">${G ? G.fmt(m.r) : m.r}</a><span>${G ? L(G.n) : ''}</span></li>`; }).join('')}</ul>` : ''}${lookup('')}</div>`, crumb(''));
  }

  /* ---- 一张表单 ---- */
  const KEY = 'fm:' + f, S = ss.get(KEY) || { a: {} }, A = S.a;
  const vis = F.q.filter((x) => !x.when || x.when(A, ctx));
  const p = Q.get('p'), back = Q.get('back');
  const url = (x) => `apply.html?f=${f}${x ? '&p=' + x : ''}`;
  const nextOf = (id) => { const i = vis.findIndex((x) => x.id === id); return back === 'check' ? 'check' : (vis[i + 1]?.id || 'check'); };
  const prevOf = (id) => { if (back === 'check') return url('check'); const i = vis.findIndex((x) => x.id === id); return i > 0 ? url(vis[i - 1].id) : url(''); };

  if (!p) { // 开始页
    const s = F.start;
    return shell(`<div class="w fw"><h1 class="fh">${L(F.n)}</h1>${demo}${s.p.map((x) => `<p>${L(x)}</p>`).join('')}
<dl class="fsum">${s.kv.map(([a, b]) => `<div><dt>${L(a)}</dt><dd>${L(b)}</dd></div>`).join('')}</dl>
${s.warn ? `<div class="fwarn">${L(s.warn)}</div>` : ''}<a class="fbtn go" href="${url(vis[0].id)}">${L(['开始', 'Komensa'])}<svg viewBox="0 0 33 40" aria-hidden="true"><path d="M0 0h13l20 20-20 20H0l20-20z"/></svg></a>
<p class="mu">${L(['已经提交过？', 'Ena kavo dovo un prevalal?'])} <a href="apply.html?r=">${L(['查询进度', 'Miri al prevalal'])}</a></p></div>`, crumb(P(F.n)));
  }

  if (p === 'stop') { // 不能申请
    const why = F.stop && F.stop(A, ctx);
    return shell(`<div class="w fw"><h1 class="fh">${L(why ? why[0] : ['不能继续', 'Ena ni povu prevalo'])}</h1>${why ? why.slice(1).map((x) => `<p>${L(x)}</p>`).join('') : ''}<p><a href="${url(F.q[0].id)}&back=check">${L(['修改回答', 'Kamba tev respo'])}</a></p></div>`, crumb(P(F.n)));
  }

  if (p === 'check') { // 检查您的回答
    if (vis.some((x) => A[x.id] === undefined && !x.optional)) { const miss = vis.find((x) => A[x.id] === undefined && !x.optional); location.replace(url(miss.id)); return ''; }
    const notes = F.notes ? F.notes(A, ctx) : [];
    return shell(`<div class="w fw"><a class="fback" href="${url(vis[vis.length - 1].id)}">${L(['返回', 'Retrava'])}</a><h1 class="fh">${L(['检查您的回答', 'Miri tev respos'])}</h1>
<dl class="fchk">${vis.filter((x) => x.kind !== 'confirm').map((x) => `<div><dt>${L(x.short || x.n)}</dt><dd>${show(x, A[x.id])}</dd><dd class="ch"><a href="${url(x.id)}&back=check">${L(['修改', 'Kamba'])}<span class="vh"> ${P(x.short || x.n)}</span></a></dd></div>`).join('')}</dl>
${notes.map((x) => `<div class="fwarn">${L(x)}</div>`).join('')}
<h2>${L(['提交申请', 'Dovo al prevalal'])}</h2><p>${L(F.declare)}</p>
<form class="fq" data-act="submit"><button class="fbtn">${L(['同意并提交', 'Aksepa ko dovo'])}</button></form></div>`, crumb(P(F.n)));
  }

  const X = F.q.find((x) => x.id === p);
  if (!X) { location.replace(url('')); return ''; }
  const err = S.err && S.err.id === p ? S.err : null, v = err ? err.v : A[p];
  const lab = `<h1 class="fh"><label for="i-${p}">${L(X.n)}</label></h1>`;
  const hint = X.hint ? `<p class="fhint" id="h-${p}">${L(typeof X.hint === 'function' ? X.hint(A, ctx) : X.hint)}</p>` : '';
  const em = err ? `<p class="ferr" id="e-${p}"><span class="vh">${P(['错误：', 'Ta ni esta verdik: '])}</span>${L(err.m)}</p>` : '';
  const desc = `aria-describedby="${X.hint ? 'h-' + p : ''} ${err ? 'e-' + p : ''}"`;
  let field = '';
  const opts = X.opts ? (typeof X.opts === 'function' ? X.opts(A, ctx) : X.opts) : [];
  if (X.kind === 'radio') field = `<fieldset ${desc}><legend class="vh">${P(X.n)}</legend>${opts.map(([k, n, h], i) => `<label class="frad"><input type="radio" name="v" value="${k}"${String(v) === String(k) ? ' checked' : ''}${i === 0 ? ` id="i-${p}"` : ''}><span>${L(n)}${h ? `<small>${L(h)}</small>` : ''}</span></label>`).join('')}</fieldset>`;
  else if (X.kind === 'select') field = `<select name="v" id="i-${p}" ${desc}><option value="">${P(['请选择', 'Dekra un'])}</option>${opts.map(([k, n]) => `<option value="${k}"${String(v) === String(k) ? ' selected' : ''}>${P(n)}</option>`).join('')}</select>`;
  else if (X.kind === 'date') { const d = v || []; field = `<fieldset class="fdate" ${desc}><legend class="vh">${P(X.n)}</legend>${[['年', 'Kavora', 'y', 4], ['月', 'Kama', 'm', 2], ['日', 'Kana', 'd', 2]].map(([z, a, k, w], i) => `<label><span>${L([z, a])}</span><input name="${k}" inputmode="numeric" maxlength="${w}" class="w${w}" value="${esc(d[i] ?? '')}"${i === 0 ? ` id="i-${p}"` : ''}></label>`).join('')}</fieldset>`; }
  else if (X.kind === 'textarea') field = `<textarea name="v" id="i-${p}" rows="5" ${desc}>${esc(v)}</textarea>`;
  else if (X.kind === 'confirm') field = `<label class="frad box"><input type="checkbox" name="v" value="1" id="i-${p}"${v ? ' checked' : ''}><span>${L(X.label)}</span></label>`;
  else field = `<input name="v" id="i-${p}" class="${X.kind === 'number' ? 'w5' : 'wl'}" ${X.kind === 'number' ? 'inputmode="numeric"' : ''} value="${esc(v)}" ${desc}>${X.unit ? ` <span class="funit">${L(X.unit)}</span>` : ''}`;
  const sumbox = err ? `<div class="fes" role="alert" tabindex="-1"><h2>${L(['有问题需要修改', 'Ena devu kamba un respo'])}</h2><a href="#i-${p}">${L(err.m)}</a></div>` : '';
  return shell(`<div class="w fw"><a class="fback" href="${prevOf(p)}">${L(['返回', 'Retrava'])}</a>${sumbox}<form class="fq${err ? ' bad' : ''}" data-act="q" data-id="${p}"><p class="fcap">${L(F.n)}</p>${lab}${hint}${em}${field}<button class="fbtn">${L(['继续', 'Posti'])}</button></form></div>`, crumb(P(F.n)));

  function show(x, val) {
    if (val === undefined || val === '') return `<span class="mu">${P(['未填', 'Ni un'])}</span>`;
    const o = x.opts ? (typeof x.opts === 'function' ? x.opts(A, ctx) : x.opts) : null;
    if (o) { const m = o.find(([k]) => String(k) === String(val)); return m ? L(m[1]) : esc(val); }
    if (x.kind === 'date') return L(full({ y: val[0], m: val[1], d: val[2] }));
    return esc(val) + (x.unit ? ' ' + L(x.unit) : '');
  }
  function lookup(val) { return `<form class="flook" action="apply.html"><label for="r">${L(['用参考编号查询进度', 'Miri al prevalal ko sev numer'])}</label><div><input id="r" name="r" value="${esc(val)}" autocomplete="off" spellcheck="false"><button class="fbtn">${L(['查询', 'Viski'])}</button></div></form>`; }
}

// 提交处理：校验、存答案、跳下一页；全部答完后生成参考编号
export function onSubmit(e, c) {
  const fm = e.target.closest('.fq'); if (!fm) return false;
  e.preventDefault();
  const { Q, E, now } = c, f = Q.get('f'), F = FORMS[f]; if (!F) return true;
  const KEY = 'fm:' + f, S = ss.get(KEY) || { a: {} }, A = S.a, back = Q.get('back');
  const ctx = { E, now, bi: c.bi, plain: c.plain, esc, holiday: (d) => holiday(E, d), workdays: (d, n) => workdays(E, d, n), hash, chk };
  const go = (x) => { location.href = `apply.html?f=${f}${x ? '&p=' + x : ''}`; };
  if (fm.dataset.act === 'submit') {
    const vis = F.q.filter((x) => !x.when || x.when(A, ctx));
    if (F.stop && F.stop(A, ctx)) { go('stop'); return true; }
    if (vis.some((x) => A[x.id] === undefined && !x.optional)) { go('check'); return true; }
    const ref = F.encode(A, ctx), mine = ls.get('fm-mine') || [];
    ls.set('fm-mine', [{ r: ref, name: F.keepName ? A[F.keepName] : undefined, a: A }, ...mine.filter((m) => m.r !== ref)].slice(0, 24));
    ss.del(KEY);
    location.href = `apply.html?r=${ref}&new`;
    return true;
  }
  const id = fm.dataset.id, X = F.q.find((x) => x.id === id), fd = new FormData(fm);
  let v = X.kind === 'date' ? ['y', 'm', 'd'].map((k) => String(fd.get(k) || '').trim()) : X.kind === 'confirm' ? (fd.get('v') ? 1 : '') : String(fd.get('v') ?? '').trim();
  let m = null;
  if (X.kind === 'date') { if (v.some((z) => !/^\d+$/.test(z))) m = X.empty || ['请填写完整的日期。', 'Skrida al soma kana, len.']; else { v = v.map(Number); if (v[1] < 1 || v[1] > 12 || v[2] < 1 || v[2] > 26) m = ['日期不存在。每年 12 个月，每月 26 日。', 'Ta kana ni esta. Un kavora avra 12 kamas, ko un kama 26 kanas.']; } }
  else if (v === '' && !X.optional) m = X.empty || ['请回答这个问题。', 'Respo vi ta kverido, len.'];
  else if (X.kind === 'number' && v !== '') { if (!/^\d+$/.test(v)) m = ['请只填数字。', 'Skrida sola numras, len.']; else v = Number(v); }
  if (!m && X.valid) m = X.valid(v, A, ctx);
  if (m) { S.err = { id, m, v }; ss.set(KEY, S); location.reload(); return true; }
  A[id] = v; delete S.err; ss.set(KEY, S);
  if (F.stop && F.stop(A, ctx) && F.stopAfter?.includes(id)) { go('stop'); return true; }
  const vis = F.q.filter((x) => !x.when || x.when(A, ctx)), i = vis.findIndex((x) => x.id === id);
  // 从「检查」页回来时，如果这次回答让新的问题出现，就先去回答它
  const missing = vis.find((x) => A[x.id] === undefined && !x.optional);
  go(back === 'check' ? (missing ? missing.id + '&back=check' : 'check') : (vis[i + 1]?.id || 'check'));
  return true;
}
