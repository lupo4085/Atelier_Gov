// 值班台：GOV.AT 的统一后台。七栏：全国事件、联邦公报、邮政编码、邮件单号、个案、法院案件、议会法案。
// 写入要用仓库令牌（只存在本标签页的 sessionStorage，关闭即清除）。保存全国事件或公报后，
// 仓库里的自动程序会重新发布天气预报和联邦公报，网站约 2 到 4 分钟后更新。
import { AREA, build, parse, sample } from './postcode.js?v=tpugyn';
import { KINDS, WCLASS, encode, fmt, districts } from '../post/mail.js?v=tpugyn';
import { dateToDay } from '../weather/engine.js?v=tpugyn';
import * as WE from '../weather/engine.js?v=tpugyn';
import { FORMS, applyCase } from './form.js?v=fm2';
import { holiday, workdays, hash, chk } from './formlib.js?v=hol7';

const $ = (q, r = document) => r.querySelector(q), app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const dec = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
const enc = (s) => { let x = ''; for (const b of new TextEncoder().encode(s)) x += String.fromCharCode(b); return btoa(x); };
const token = () => window.getGitHubToken?.();
const B = await (await fetch('../weather/data/base.json')).json();
const DTAB = await fetch(`../post/data/districts.json?t=${Date.now()}`).then((r) => r.json()).catch(() => ({ d: [] }));
const GZ = await fetch(`data/gazette.json?t=${Date.now()}`).then((r) => r.json()).catch(() => []);
const printed = new Set(GZ.flatMap((g) => g.items.map((i) => i.key)));
const town = (s) => B.c.find((c) => c[0] === s), lonOf = (c) => c[4] * .06783361 - 164.18852782;

/* ---------- 三份文件 ---------- */
const F = {
  ev: { path: 'weather/data/script.json', n: '全国事件', data: [], sha: null, dirty: false },
  gz: { path: 'gov/data/manual.json', n: '联邦公报', data: [], sha: null, dirty: false },
  pc: { path: 'gov/data/postcodes.json', n: '邮政编码', data: { points: [] }, sha: null, dirty: false },
  ml: { path: 'post/data/mail.json', n: '邮件单号', data: [], sha: null, dirty: false },
  cs: { path: 'gov/data/cases.json', n: '个案', data: [], sha: null, dirty: false },
  ct: { path: 'courts/data/cases.json', n: '法院案件', data: [], sha: null, dirty: false },
  pl: { path: 'parliament/data/bills.json', n: '议会法案', data: [], sha: null, dirty: false },
};
let csForm = 'visa', csPrev = '';
let tab = location.hash.slice(1) in F ? location.hash.slice(1) : 'ev', msg = '', busy = false, edit = null, P, area = 'SY', kind = 'wave';
async function load(k) {
  const f = F[k];
  if (token()) { const r = await window.githubApiRequest(`/contents/${f.path}?ref=main`); f.sha = r.sha; f.data = JSON.parse(dec(r.content)); }
  else f.data = await (await fetch(`../${f.path}?t=${Date.now()}`)).json();
  f.dirty = false;
}
async function loadAll() { msg = ''; try { await Promise.all(Object.keys(F).map(load)); } catch (e) { msg = `读取失败：${esc(e.message)}`; } F.pc.data.points ||= []; P = build(B, F.pc.data); render(); }
async function save() {
  const f = F[tab]; busy = true; render();
  try {
    if (tab === 'pc') f.data.updated = new Date().toISOString().slice(0, 10);
    const body = JSON.stringify(f.data, null, tab === 'gz' ? 1 : 2) + '\n';
    const r = await window.githubApiRequest(`/contents/${f.path}`, 'PUT', { message: `值班台：更新${f.n}`, content: enc(body), branch: 'main', ...(f.sha ? { sha: f.sha } : {}) });
    f.sha = r.content.sha; f.dirty = false;
    msg = `${f.n}已发布。${tab === 'pc' || tab === 'ml' || tab === 'ct' || tab === 'cs' || tab === 'pl' ? '网站约 1 到 3 分钟后更新。' : '自动程序正在重新发布天气和公报，网站约 2 到 4 分钟后更新。'} <a href="${r.commit.html_url}" target="_blank" rel="noopener">查看提交</a>`;
  } catch (e) { msg = /sha|match/i.test(e.message) ? '发布失败：文件已被别处修改（多半是自动程序刚运行过）。请点「重新读取」后再改。' : `发布失败：${esc(e.message)}`; }
  busy = false; render();
}

/* ---------- 全国事件 ---------- */
// 寒潮、磁暴、地震由气象厅读取；大停电和局部停电由电力公司读取，大停电也让卫星夜景变暗
const KIND = {
  wave: ['寒潮', [['name', '名称', 'text', '寒潮'], ['front', '冷锋到达', 'dt'], ['amp', '降温幅度（°C）', 'num', 10], ['len', '持续（1 为长）', 'num', .6], ['wind', '风力', 'num', .7], ['snow', '降雪', 'num', .9], ['west', '向西推进', 'num', .45], ['coast', '影响沿海', 'num', .25], ['lock', '滞留', 'num', .4]]],
  storm: ['磁暴', [['name', '名称', 'text', '强磁暴'], ['at', '开始', 'dt'], ['kp', 'Kp 指数（0–9）', 'num', 8], ['dur', '持续（天）', 'num', 1]]],
  quake: ['地震', [['name', '名称', 'text', '地震'], ['at', '发震时刻', 'dt'], ['mag', '震级', 'num', 6.5], ['town', '震中附近的城镇', 'town', '叙拉古'], ['depth', '深度（公里）', 'num', 15]]],
  blackout: ['大停电', [['name', '名称', 'text', '大停电'], ['from2', '开始', 'dt'], ['to2', '恢复', 'dt'], ['cities', '城镇（用顿号分隔，空着就是全国）', 'text', ''], ['why', '原因', 'pair']]],
  outage: ['局部停电', [['name', '名称', 'text', '局部停电'], ['from2', '开始', 'dt'], ['to2', '恢复', 'dt'], ['out', '投递区（空格分隔，如 SY4 SY5）', 'text', ''], ['why', '原因', 'pair']]],
};
const when = (e) => e.front || e.at || e.from2 || [], dts = (a) => a?.length ? `AG ${a[0]}-${a[1]}-${a[2]} ${String(a[3] ?? 0).padStart(2, '0')}:${String(a[4] ?? 0).padStart(2, '0')}` : '';
const sortKey = (a) => a.length ? a[0] * 1e6 + a[1] * 1e4 + a[2] * 100 + (a[3] || 0) : 0;
const sumOf = (e) => ({ wave: () => `降温 ${e.amp}°C`, storm: () => `Kp ${e.kp}，${e.dur} 天`, quake: () => `${e.mag} 级${e.town ? `，${e.town}附近` : ''}`, blackout: () => `至 ${dts(e.to2)}，${e.cities?.length ? e.cities.join('、') : '全国'}`, outage: () => `至 ${dts(e.to2)}，${(e.out || []).join(' ')}` }[e.kind] || (() => ''))();
function evTab() {
  const L = F.ev.data.map((e, i) => [e, i]).sort((a, b) => sortKey(when(a[0])) - sortKey(when(b[0])));
  const e = edit != null ? F.ev.data[edit] : null, k = e?.kind || kind, [kn, fs] = KIND[k] || ['未知', []];
  const dt = (n, v = []) => `<span class="dt">${['年', '月', '日', '时', '分'].map((u, j) => `<input name="${n}${j}" inputmode="numeric" value="${v[j] ?? ['2093', '12', '', '0', '0'][j]}" aria-label="${u}"${j < 3 ? ' required' : ''}><small>${u}</small>`).join('')}</span>`;
  const val = (n, def) => e ? (Array.isArray(e[n]) ? e[n].join(n === 'out' ? ' ' : '、') : e[n] ?? '') : def;
  const field = ([n, lab, ty, def]) => `<label class="${['pair', 'dt'].includes(ty) || n === 'cities' || n === 'out' ? 'wide' : ''}">${lab}${ty === 'dt' ? dt(n, e?.[n]) : ty === 'town' ? `<select name="${n}">${B.c.map((c) => `<option${(e?.town || def) === c[0] ? ' selected' : ''}>${c[0]}</option>`).join('')}</select>` : ty === 'pair' ? `<input name="${n}0" placeholder="中文" value="${esc(e?.why?.[0])}"><input name="${n}1" placeholder="阿特利尔语" value="${esc(e?.why?.[1])}">` : `<input name="${n}" ${ty === 'num' ? 'inputmode="decimal" ' : ''}value="${esc(val(n, def))}">`}</label>`;
  return `<section class="card"><h2>全国事件</h2><p class="mu">寒潮、磁暴和地震由国家气象厅读取，预警、公报、铁路和交通局随之变化；大停电和局部停电由电力公司读取，大停电也会让卫星夜景变暗。过去的事件留作记录。</p>
<div class="tw"><table><thead><tr><th>时间</th><th>类别</th><th>名称</th><th>内容</th><th></th></tr></thead><tbody>${L.map(([x, i]) => `<tr${i === edit ? ' class="w"' : ''}><td class="nw">${dts(when(x))}</td><td>${KIND[x.kind]?.[0] || esc(x.kind)}</td><td>${esc(x.name)}</td><td>${esc(sumOf(x))}</td><td class="nw"><button class="sm" data-ed="${i}">修改</button> <button class="sm del" data-rm="${i}">删除</button></td></tr>`).join('') || '<tr><td colspan="5">还没有事件。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? `修改：${esc(e.name)}` : '新增事件'}</h2>${e ? '' : `<p><label>类别 <select id="kd">${Object.entries(KIND).map(([a, [b]]) => `<option value="${a}"${a === k ? ' selected' : ''}>${b}</option>`).join('')}</select></label></p>`}
<form id="evf" class="grid">${fs.map(field).join('')}<div class="wide row"><button>${e ? '保存修改（尚未发布）' : `加入${kn}（尚未发布）`}</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">历法：每月 26 天，每天 28 小时（0–27 时）。</p></section>`;
}
function readEv(f, k) {
  const g = (n) => f.get(n), num = (n) => +g(n);
  const D = (n) => { const a = [0, 1, 2, 3, 4].map((j) => g(n + j)).filter((x) => x !== null && x !== '').map(Number); if (a.length < 3 || a.some(isNaN) || a[2] < 1 || a[2] > 26 || a[1] < 1 || a[1] > 12 || (a[3] ?? 0) >= 28 || (a[4] ?? 0) >= 60) throw new Error('日期不对：每月 26 天，每天 0–27 时。'); return a; };
  const o = { kind: k, name: String(g('name') || '').trim() || KIND[k][0] };
  if (k === 'wave') Object.assign(o, { front: D('front'), len: num('len'), amp: num('amp'), west: num('west'), coast: num('coast'), wind: num('wind'), snow: num('snow'), lock: num('lock') });
  if (k === 'storm') Object.assign(o, { at: D('at'), kp: Math.min(9, num('kp')), dur: num('dur') });
  if (k === 'quake') { const c = town(g('town')), r = () => (Math.random() - .5) * .6; Object.assign(o, { at: D('at'), mag: num('mag'), town: c[0], lon: +(lonOf(c) + r()).toFixed(2), lat: +(c[6] + r()).toFixed(2), depth: num('depth') }); }
  if (k === 'blackout' || k === 'outage') {
    Object.assign(o, { from2: D('from2'), to2: D('to2'), why: [String(g('why0') || '').trim(), String(g('why1') || '').trim()] });
    if (sortKey(o.to2) <= sortKey(o.from2)) throw new Error('恢复时间要晚于开始时间。');
    if (k === 'blackout') { const cs = String(g('cities') || '').split(/[、,，\s]+/).filter(Boolean), bad = cs.filter((x) => !town(x)); if (bad.length) throw new Error(`没有这些城镇：${bad.join('、')}`); if (cs.length) o.cities = cs; }
    else { const os = String(g('out') || '').toUpperCase().split(/[\s,，、]+/).filter(Boolean), bad = os.filter((x) => !P.D.has(x)); if (!os.length || bad.length) throw new Error(bad.length ? `没有这些投递区：${bad.join(' ')}` : '请填投递区。'); o.out = os; }
  }
  if (Object.values(o).some((v) => typeof v === 'number' && isNaN(v))) throw new Error('有数字没填对。');
  return o;
}

/* ---------- 联邦公报 ---------- */
const ORG = { pres: '联邦主席', gover: '行政院', siv: '内政与司法部', eks: '外事与外交部', def: '国防部', fis: '财政、劳动与经济部', for: '能源、工业与基础设施部', ens: '教育与科学部', sal: '卫生、农业与环境部' };
const GK = { notice: '通告', decree: '决定或规定', urgent: '天灾临时命令（联邦主席签发，次日行政院追认）' };
function gzTab() {
  const e = edit != null ? F.gz.data[edit] : null, lines = (j) => (e?.b || []).map((p) => p[0] === 'c' ? '# ' + p[1][j] : p[j]).join('\n');
  return `<section class="card"><h2>人工公文</h2><p class="mu">写在这里的公文，到了刊登日期由自动程序编入当天的联邦公报，文号自动排。已经刊出的不能再改，只能另发更正。</p>
<div class="tw"><table><thead><tr><th>刊登日期</th><th>类别</th><th>发文机关</th><th>标题</th><th>状态</th><th></th></tr></thead><tbody>${F.gz.data.map((x, i) => { const done = printed.has(x.key); return `<tr${i === edit ? ' class="w"' : ''}><td class="nw">AG ${x.y}-${x.m}-${x.d}</td><td>${GK[x.kind]?.split('（')[0] || x.kind}</td><td>${ORG[x.org] || x.org}</td><td>${esc(x.t[0])}</td><td>${done ? '已刊出' : '待刊'}</td><td class="nw">${done ? '' : `<button class="sm" data-ed="${i}">修改</button> <button class="sm del" data-rm="${i}">删除</button>`}</td></tr>`; }).join('') || '<tr><td colspan="6">还没有人工公文。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? '修改公文' : '新发公文'}</h2><form id="gzf" class="grid">
<label class="wide">刊登日期<span class="dt">${['年', '月', '日'].map((u, j) => `<input name="d${j}" inputmode="numeric" required value="${e ? [e.y, e.m, e.d][j] : ['2093', '12', ''][j]}"><small>${u}</small>`).join('')}</span></label>
<label>类别<select name="kind">${Object.entries(GK).map(([a, b]) => `<option value="${a}"${e?.kind === a ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
<label>发文机关<select name="org">${Object.entries(ORG).map(([a, b]) => `<option value="${a}"${e?.org === a ? ' selected' : ''}>${b}</option>`).join('')}</select></label>
<label class="wide">标题（中文）<input name="t0" required value="${esc(e?.t[0])}"></label><label class="wide">标题（阿特利尔语）<input name="t1" required value="${esc(e?.t[1])}"></label>
<label class="wide">主送（中文，可空）<input name="to0" value="${esc(e?.to?.[0])}"></label><label class="wide">主送（阿特利尔语）<input name="to1" value="${esc(e?.to?.[1])}"></label>
<label class="wide">导语（中文，可空）<input name="pre0" value="${esc(e?.pre?.[0])}" placeholder="如：依照《阿特利尔行政法》，现将有关事项通告如下："></label><label class="wide">导语（阿特利尔语）<input name="pre1" value="${esc(e?.pre?.[1])}"></label>
<label class="wide">正文（中文）<textarea name="b0" rows="9" required placeholder="一行一段。以 # 开头的行是章节标题，如：# 一、供暖期与标准">${esc(lines(0))}</textarea></label>
<label class="wide">正文（阿特利尔语）<textarea name="b1" rows="9" required placeholder="与中文逐行对应">${esc(lines(1))}</textarea></label>
<label class="wide">结语（中文，可空）<input name="end0" value="${esc(e?.end?.[0])}" placeholder="通告一般写：特此通告。"></label><label class="wide">结语（阿特利尔语）<input name="end1" value="${esc(e?.end?.[1])}" placeholder="Vira publiko ta."></label>
<label class="wide">附注（中文，可空，印在落款之后）<input name="note0" value="${esc(e?.note?.[0])}" placeholder="如：联系单位：内阁办公厅值班室，电话 01 2092 0000"></label><label class="wide">附注（阿特利尔语）<input name="note1" value="${esc(e?.note?.[1])}"></label>
<label class="wide">抄送（中文，可空）<input name="cc0" value="${esc(e?.cc?.[0])}"></label><label class="wide">抄送（阿特利尔语）<input name="cc1" value="${esc(e?.cc?.[1])}"></label>
<div class="wide row"><button>${e ? '保存修改（尚未发布）' : '加入（尚未发布）'}</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">天灾临时命令由联邦主席签发，发文机关会自动改为联邦主席。</p></section>`;
}
function readGz(f, old) {
  const d = [0, 1, 2].map((j) => +f.get('d' + j)); if (d.some(isNaN) || d[2] < 1 || d[2] > 26 || d[1] < 1 || d[1] > 12) throw new Error('日期不对：每月 26 天。');
  const a = String(f.get('b0')).split('\n').map((s) => s.trim()).filter(Boolean), z = String(f.get('b1')).split('\n').map((s) => s.trim()).filter(Boolean);
  if (a.length !== z.length) throw new Error(`中文 ${a.length} 段，阿特利尔语 ${z.length} 段，要逐行对应。`);
  const o = { key: old?.key || `man${d.join('-')}-${Date.now().toString(36)}`, y: d[0], m: d[1], d: d[2], kind: f.get('kind'), org: f.get('org'), t: [f.get('t0').trim(), f.get('t1').trim()], b: a.map((s, j) => s.startsWith('#') ? ['c', [s.replace(/^#\s*/, ''), z[j].replace(/^#\s*/, '')]] : [s, z[j]]) };
  for (const k of ['to', 'pre', 'end', 'note', 'cc']) { const a0 = String(f.get(k + '0') || '').trim(), a1 = String(f.get(k + '1') || '').trim(); if (a0 && !a1) throw new Error('写了中文的栏目，阿特利尔语也要写。'); if (a0) o[k] = [a0, a1]; }
  if (o.kind === 'urgent') o.org = 'pres';
  return o;
}

/* ---------- 邮政编码 ---------- */
const PK = { ranger: '巡护站', station: '常设站点', weather: '气象站', beacon: '求救桩维护基地', border: '边境哨所', settlement: '传统聚落', other: '其他' };
function pcTab() {
  const ds = P.byArea[area] || [], wild = ds.filter((o) => P.D.get(o).wild);
  return `<section class="card"><h2>查邮编</h2><form id="ck" class="row"><input name="q" placeholder="SY12 4KR"><button>查询</button></form><div id="ckr"></div></section>
<section class="card"><div class="row"><h2>${area} · ${AREA[area]}</h2><select id="ar">${Object.entries(AREA).map(([k, v]) => `<option value="${k}"${k === area ? ' selected' : ''}>${k} ${v}</option>`).join('')}</select></div>
<div class="tw"><table><thead><tr><th>投递区</th><th>范围</th><th>扇区</th><th>示例</th><th>人工投递点</th></tr></thead><tbody>${ds.map((o) => { const d = P.D.get(o); return `<tr${d.wild ? ' class="w"' : ''}><td><b>${o}</b></td><td>${d.wild ? `荒野（靠近${B.c[d.town][0]}）` : B.c[d.town][0]}</td><td>1–${d.sectors}</td><td class="nw">${sample(d)}</td><td>${(d.points || []).map((p) => `<button class="pt" data-pdel="${esc(p.out + ' ' + p.in)}" title="删除">${esc(p.out)} ${esc(p.in)} ${esc(p.n[0])} ×</button>`).join(' ')}</td></tr>`; }).join('')}</tbody></table></div></section>
<section class="card"><h2>新增荒野投递点</h2><p class="mu">只有长期聚集地才有邮编：巡护站、气象站、求救桩维护基地、边境哨所、高原传统聚落。临时营地不编码，邮件送到最近的邮局自取。</p><form id="pcf" class="grid">
<label>投递区<select name="out">${wild.map((o) => `<option>${o}</option>`).join('')}</select></label><label>扇区<select name="sec">${[1, 2, 3].map((n) => `<option>${n}</option>`).join('')}</select></label>
<label>单元（空着自动分配）<input name="unit" maxlength="2" placeholder="AA"></label><label>类别<select name="k">${Object.entries(PK).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="wide">中文名<input name="zh" required placeholder="埃尔登白桦林巡护站"></label><label class="wide">阿特利尔语名<input name="at" required></label>
<div class="wide"><button>加入（尚未发布）</button></div></form></section>`;
}

/* ---------- 邮件单号 ---------- */
// 给故事里的邮件开单号。单号由路线和交寄日算出（第二个字母为 X），邮政子站查件时读这份记录：
// 交寄时刻按这里填的算，加写的记录排进自动记录；勾选「只显示加写的记录」时，自动记录只留受理一条。
const dtIn = (n, v = []) => `<span class="dt">${['年', '月', '日', '时', '分'].map((u, j) => `<input name="${n}${j}" inputmode="numeric" value="${v[j] ?? ['2093', '12', '', '9', '0'][j]}" aria-label="${u}"${j < 3 ? ' required' : ''}><small>${u}</small>`).join('')}</span>`;
const evLine = (e) => `${e.at[0]}-${e.at[1]}-${e.at[2]} ${e.at[3] ?? 0}:${String(e.at[4] ?? 0).padStart(2, '0')} | ${e.town} | ${e.zh} | ${e.a}${e.st !== undefined ? ` | ${e.st}` : ''}`;
function mlTab() {
  const e = edit != null ? F.ml.data[edit] : null;
  return `<section class="card"><h2>邮件单号</h2><p class="mu">给故事里的邮件开单号。邮政子站的查件页会按这里的交寄时刻推算全程，并把加写的记录排进去。网上寄件页开的单号不在这里。</p>
<div class="tw"><table><thead><tr><th>单号</th><th>种类</th><th>路线</th><th>交寄</th><th>加写</th><th></th></tr></thead><tbody>${F.ml.data.map((x, i) => `<tr${i === edit ? ' class="w"' : ''}><td class="nw"><b>${fmt(x.n)}</b></td><td>${KINDS[x.kind][0]}</td><td>${esc(x.from)} → ${esc(x.to)}</td><td class="nw">${dts(x.at)}</td><td>${(x.ev || []).length} 条${x.only ? '（只显示加写）' : ''}</td><td class="nw"><a href="../post/track.html?n=${x.n}" target="_blank" rel="noopener">查件</a> <button class="sm" data-ed="${i}">修改</button> <button class="sm del" data-rm="${i}">删除</button></td></tr>`).join('') || '<tr><td colspan="6">还没有单号。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? `修改：${fmt(e.n)}` : '开单号'}</h2><form id="mlf" class="grid">
<label>种类<select name="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${(e?.kind || 'R') === k ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>
<label>寄件人邮编<input name="from" required placeholder="SY12 4KR" value="${esc(e?.from)}"></label><label>收件人邮编（回寄挂号可空）<input name="to" placeholder="EL3 2AB" value="${esc(e?.to)}"></label>
<label>重量（只对包裹）<select name="w">${WCLASS.map((x, k) => `<option value="${k}"${(e?.w || 0) === k ? ' selected' : ''}>${x[1]}</option>`).join('')}</select></label>
<label class="wide">交寄时刻${dtIn('at', e?.at)}</label><label class="wide"><span><input type="checkbox" name="only" style="width:auto;min-height:0"${e?.only ? ' checked' : ''}> 只显示加写的记录（不自动推算运输和派送）</span></label>
<label class="wide" style="grid-column:1/-1">加写的记录（每行一条：年-月-日 时:分 | 城镇 | 中文 | 阿特利尔语 | 阶段 0–3，可空，默认 1 运输中）<textarea name="ev" rows="5" placeholder="2093-12-10 14:30 | 叙拉古 | 邮件在叙拉古邮件处理中心等待海关查验。 | Al skrimo perma en al magra de Skrimos de Syrakuse.">${esc((e?.ev || []).map(evLine).join('\n'))}</textarea></label>
<div class="wide row"><button>${e ? '保存修改（尚未发布）' : '开单号（尚未发布）'}</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">阶段：0 已受理，1 运输中，2 派送中或在邮局待领，3 已送达。历法：每月 26 天，每天 28 小时（0–27 时）。</p></section>`;
}
function readMl(f, old) {
  const g = (n) => String(f.get(n) || '').trim(), kind = g('kind'), w = kind === 'C' ? +g('w') : 0;
  const pc = (v, who) => { const q = parse(P, v); if (!q.ok || !q.full) throw new Error(`${who}不对：要填完整的邮编，例如 SY12 4KR。`); return q; };
  const A = pc(g('from'), '寄件人邮编'), Bq = kind === 'V' && !g('to') ? A : pc(g('to'), '收件人邮编');
  const at = [0, 1, 2, 3, 4].map((j) => +g('at' + j)), bad = (a) => a.some(isNaN) || a[1] < 1 || a[1] > 12 || a[2] < 1 || a[2] > 26 || a[3] >= 28 || a[4] >= 60;
  if (bad(at)) throw new Error('交寄时刻不对：每月 26 天，每天 0–27 时。');
  const ev = g('ev').split('\n').map((l) => l.trim()).filter(Boolean).map((l, k) => {
    const p = l.split('|').map((x) => x.trim()), m = (p[0] || '').match(/^(\d+)-(\d+)-(\d+)\s+(\d+):(\d+)$/);
    if (!m || p.length < 4) throw new Error(`第 ${k + 1} 行格式不对：年-月-日 时:分 | 城镇 | 中文 | 阿特利尔语 | 阶段`);
    const a = m.slice(1).map(Number); if (bad(a)) throw new Error(`第 ${k + 1} 行的时间不对。`);
    if (!town(p[1])) throw new Error(`第 ${k + 1} 行：没有「${p[1]}」这个城镇。`);
    if (!p[2] || !p[3]) throw new Error(`第 ${k + 1} 行：中文和阿特利尔语都要写。`);
    const o = { at: a, town: p[1], zh: p[2], a: p[3] }; if (p[4] !== undefined && p[4] !== '') { o.st = Math.max(0, Math.min(3, +p[4] | 0)); } return o;
  });
  const DSL = districts(P, DTAB), o = DSL.indexOf(A.d), d = DSL.indexOf(Bq.d);
  if (o < 0 || d < 0) throw new Error('这个投递区还不在编号表里。请在仓库里运行 node post/tools/districts.mjs 补上。');
  const n = encode(kind, o, d, dateToDay(at[0], at[1], at[2]), w, 'X');
  if (F.ml.data.some((x) => x.n === n && x !== old)) throw new Error('同一天、同一路线、同一种类已经有一个单号了。请改一下交寄日或邮编。');
  return { n, kind, from: A.full, to: Bq.full, at, ...(kind === 'C' ? { w } : {}), ...(f.get('only') ? { only: 1 } : {}), ev };
}

/* ---------- 个案 ---------- */
// 网上办事的申请进度是按参考编号自动推算的。个案可以改动它：加写记录、在某一刻截停自动进度、只显示加写的记录，
// 也可以给故事人物新开一份申请（按选项和提交日生成真的参考编号）。网上办事查询页读这份记录，人工优先。
// 注意：这份文件是公开的，写在这里的姓名和说明任何人都能在仓库里看到。
const fctx = () => { const t = WE.volNow(Date.now()), T = (n) => { const a = WE.dayToDate(Math.floor(n)); return [`AG ${a.y} 年 ${a.m} 月 ${a.d} 日`, `${a.d}/${a.m}/${a.y}`]; }; return { E: WE, now: { day: t.day, hour: t.hour }, T, bi: (p) => p[0], plain: (p) => p[0], esc, holiday: (d) => holiday(WE, d), workdays: (d, n) => workdays(WE, d, n), hash, chk }; };
const csLine = (e) => `${e.at[0]}-${e.at[1]}-${e.at[2]} ${e.at[3] ?? 0}:${String(e.at[4] ?? 0).padStart(2, '0')} | ${e.zh} | ${e.a}${e.s !== undefined ? ` | ${e.s}` : ''}`;
const fName = (id) => FORMS[id] ? FORMS[id].n[0] : id;
function csTab() {
  const e = edit != null ? F.cs.data[edit] : null, fid = e?.f || csForm, G = FORMS[fid], code = G?.code || [];
  const cur = e ? (() => { const q = G.decode(e.r, fctx()); return q.ok ? (q.idx ? code.map((f) => q.idx[f.id] ?? q.v[f.id]) : null) : null; })() : null;
  return `<section class="card"><h2>个案</h2><p class="mu">网上办事的进度按参考编号自动推算。这里可以改动某一份申请：加写记录（人工优先）、在某一刻截停自动进度、只显示加写的记录；也可以给故事人物新开一份申请。<b>这份文件是公开的</b>，写在这里的姓名和说明任何人都能在仓库里看到，还没发生的剧情先不要写。</p>
<div class="tw"><table><thead><tr><th>参考编号</th><th>表单</th><th>提交日</th><th>加写</th><th>姓名</th><th></th></tr></thead><tbody>${F.cs.data.map((x, i) => `<tr${i === edit ? ' class="w"' : ''}><td class="nw"><b>${FORMS[x.f] ? FORMS[x.f].fmt(x.r) : x.r}</b></td><td>${esc(fName(x.f))}</td><td class="nw">${dts(x.at)}</td><td>${(x.ev || []).length} 条${x.only ? '（只显示加写）' : ''}${x.cut ? `，截停于 ${dts(x.cut)}` : ''}</td><td>${esc(x.name || '')}</td><td class="nw"><a href="../apply.html?r=${x.r}" target="_blank" rel="noopener">查看</a> <button class="sm sec" data-ed="${i}">改</button> <button class="sm del" data-rm="${i}">删</button></td></tr>`).join('') || '<tr><td colspan="6" class="mu">还没有个案。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? `修改个案：${G.fmt(e.r)}` : '新建或接管一份申请'}</h2><form id="csf" class="grid">
<label class="wide">表单<select name="f" id="csform"${e ? ' disabled' : ''}>${Object.values(FORMS).map((x) => `<option value="${x.id}"${x.id === fid ? ' selected' : ''}>${esc(x.n[0])}</option>`).join('')}</select></label>
<label class="wide">已有的参考编号（接管网上提交的申请时填；新开的空着）<input name="r" value="${esc(e?.r || '')}"${e ? ' readonly' : ''} placeholder="${G ? G.prefix : ''}…"></label>
${e ? '' : code.map((f, k) => f.max ? `<label>${esc((f.lab || [f.id])[0])}<input name="c${k}" inputmode="numeric" value="${f.base || 0}"></label>` : `<label>${esc((f.lab || [f.id])[0])}<select name="c${k}">${f.labs.map((l, j) => `<option value="${j}"${cur && cur[k] === j ? ' selected' : ''}>${esc(l[0])}</option>`).join('')}</select></label>`).join('')}
<label class="wide">提交时刻（决定自动进度从哪天算起；可以早于 60 日）${dtIn('at', e?.at)}</label>
<label class="wide">申请人姓名（公开，可空）<input name="name" value="${esc(e?.name || '')}"></label>
<label class="wide"><span><input type="checkbox" name="only" style="width:auto;min-height:0"${e?.only ? ' checked' : ''}> 只显示加写的记录（自动记录只留受理一条）</span></label>
<label class="wide"><span><input type="checkbox" name="cuton" style="width:auto;min-height:0"${e?.cut ? ' checked' : ''}> 在这一刻截停自动进度：</span>${dtIn('cut', e?.cut).replace(/ required/g, '')}</label>
<label class="wide" style="grid-column:1/-1">加写的记录（每行一条：年-月-日 时:分 | 中文 | 阿特利尔语 | 状态 0–4，可空，默认 1）<textarea name="ev" rows="6" placeholder="2093-12-14 11:00 | 申请已转国防部会签。 | Vira kavo dovo al prevalal vi al Defralofra. | 1">${esc((e?.ev || []).map(csLine).join('\n'))}</textarea></label>
<div class="wide row"><button>${e ? '保存修改（尚未发布）' : '加入个案（尚未发布）'}</button><button type="button" class="sec" id="csprev">预览进度</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">状态：0 已受理，1 办理中，2 需要补件，3 批准或办结，4 不予批准。写了 3 或 4 的记录，自动进度在那一刻之后的记录都不再显示。历法：每月 26 天，每天 0–27 时。</p>${csPrev}</section>`;
}
function readCs(f, old) {
  const g = (n) => String(f.get(n) ?? '').trim(), fid = old ? old.f : g('f'), G = FORMS[fid];
  if (!G) throw new Error('请选择表单。');
  const dt = (n, req) => { const a = [0, 1, 2, 3, 4].map((j) => +g(n + j)); if (a.some(isNaN) || a[1] < 1 || a[1] > 12 || a[2] < 1 || a[2] > 26 || a[3] >= 28 || a[4] >= 60) { if (req) throw new Error('时刻不对：每月 26 天，每天 0–27 时。'); return null; } return a; };
  const at = dt('at', 1), d0 = dateToDay(at[0], at[1], at[2]);
  let r = (old ? old.r : g('r')).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!r) { const v = G.code.map((c, k) => { const n = Math.round(+g('c' + k)); if (isNaN(n) || n < 0 || (c.max && n >= c.max + (c.base || 0))) throw new Error(`「${(c.lab || [c.id])[0]}」的数值不对。`); return n; }); r = G.mk(v, d0); }
  else { const q = G.decode(r, fctx()); if (!q.ok) throw new Error(`参考编号不对：${q.why[0]}`); }
  if (F.cs.data.some((x) => x.r === r && x !== old)) throw new Error('这个参考编号已经是个案了，请在表里点「改」。');
  const ev = g('ev').split('\n').map((l) => l.trim()).filter(Boolean).map((l, k) => {
    const p = l.split('|').map((x) => x.trim()), m = (p[0] || '').match(/^(\d+)-(\d+)-(\d+)\s+(\d+):(\d+)$/);
    if (!m || p.length < 3 || !p[1] || !p[2]) throw new Error(`第 ${k + 1} 行格式不对：年-月-日 时:分 | 中文 | 阿特利尔语 | 状态`);
    const a = m.slice(1).map(Number); if (a[1] < 1 || a[1] > 12 || a[2] < 1 || a[2] > 26 || a[3] >= 28 || a[4] >= 60) throw new Error(`第 ${k + 1} 行的时间不对。`);
    const o = { at: a, zh: p[1], a: p[2] }; if (p[3] !== undefined && p[3] !== '') o.s = Math.max(0, Math.min(4, +p[3] | 0)); return o;
  });
  const cut = f.get('cuton') ? dt('cut', 1) : null;
  return { r, f: fid, at, ...(g('name') ? { name: g('name') } : {}), ...(f.get('only') ? { only: 1 } : {}), ...(cut ? { cut } : {}), ev };
}
function preview(k) {
  const G = FORMS[k.f], c = fctx(), q = G.decode(k.r, c); if (!q.ok) return `<p class="bad">${esc(q.why[0])}</p>`;
  q.day0 = dateToDay(k.at[0], k.at[1], k.at[2]);
  const J = applyCase(k, G.timeline(q, c), WE), T0 = c.now.day + c.now.hour / 28;
  return `<h3>预览：${G.fmt(k.r)}</h3><div class="tw"><table><tbody>${J.ev.slice().sort((a, b) => a.x - b.x).map((e) => `<tr${e.x > T0 ? ' class="mu"' : ''}><td class="nw">${c.T(e.x)[0]} ${String(Math.floor((e.x % 1) * 28)).padStart(2, '0')} 时${e.x > T0 ? '（未到）' : ''}</td><td>${['受理', '办理', '补件', '办结', '不批准'][e.s] || e.s}${e.man ? '（加写）' : ''}</td><td>${esc(e.zh)}</td></tr>`).join('')}</tbody></table></div>`;
}

/* ---------- 法院案件 ---------- */
// 最高法院与宪法法庭的案件。立案日到了才出现在法院网站上；审理日之前列入审理安排；裁判日一到，裁判状全文公布。
// 宪法法庭的临时命令备案由联邦公报自动生成，不用写在这里。这份文件同样公开。
const CTN = { sup: ['最高法院', 'ST'], con: ['宪法法庭', 'KT'] }, CTK = { dek: '判决', ord: '裁定' };
const pair = (a) => (a || []).map((p) => `${p[0]} | ${p[1]}`).join('\n');
const ymd = (a) => a ? `${a[0]}-${a[1]}-${a[2]}${a.length > 3 ? ` ${a[3]}:${String(a[4] ?? 0).padStart(2, '0')}` : ''}` : '';
function ctNext(c) { const y = WE.volNow(Date.now()), a = WE.dayToDate(y.day), pre = `${CTN[c][1]} ${a.y}/`, n = Math.max(0, ...F.ct.data.filter((x) => x.id.startsWith(pre)).map((x) => +x.id.slice(pre.length) || 0)) + 1; return pre + String(n).padStart(4, '0'); }
let ctCourt = 'sup';
function ctTab() {
  const e = edit != null ? F.ct.data[edit] : null, c = e?.c || ctCourt, two = (n, v) => `<label>${n}（中文）<input name="${n}0" value="${esc(v?.[0] || '')}"></label><label>${n}（阿特利尔语）<input name="${n}1" value="${esc(v?.[1] || '')}"></label>`;
  return `<section class="card"><h2>法院案件</h2><p class="mu">最高法院与宪法法庭的案件。立案日一到出现在法院网站上；审理日之前列入「审理安排」；裁判日一到，裁判状全文公布。宪法法庭的临时命令备案由联邦公报自动生成，不用写在这里。<b>这份文件是公开的</b>，还没发生的剧情先不要写。阿特利尔语只能用词库里的词。</p>
<div class="tw"><table><thead><tr><th>案号</th><th>法院</th><th>案由</th><th>立案</th><th>审理</th><th>裁判</th><th></th></tr></thead><tbody>${F.ct.data.map((x, i) => `<tr${i === edit ? ' class="w"' : ''}><td class="nw"><b>${esc(x.id)}</b></td><td>${CTN[x.c]?.[0] || x.c}</td><td>${esc(x.t?.[0] || '')}</td><td class="nw">${ymd(x.filed)}</td><td class="nw">${ymd(x.hear)}</td><td class="nw">${ymd(x.dec)}</td><td class="nw"><a href="../${x.c === 'con' ? 'const' : 'supreme'}/case.html?n=${x.id.replace(/\s+/g, '-').replace(/\//g, '-')}" target="_blank" rel="noopener">查看</a> <button class="sm sec" data-ed="${i}">改</button> <button class="sm del" data-rm="${i}">删</button></td></tr>`).join('') || '<tr><td colspan="7" class="mu">还没有法院案件。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? `修改案件：${esc(e.id)}` : '新立案件'}</h2><form id="ctf" class="grid">
<label>法院<select name="c" id="ctc"${e ? ' disabled' : ''}>${Object.entries(CTN).map(([k, v]) => `<option value="${k}"${k === c ? ' selected' : ''}>${v[0]}</option>`).join('')}</select></label>
<label>案号<input name="no" value="${esc(e?.id || ctNext(c))}"${e ? ' readonly' : ''}></label>
<label>文书<select name="k">${Object.entries(CTK).map(([k, v]) => `<option value="${k}"${(e?.k || 'dek') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label><span></span>
${two('案由', e?.t)}${two('当事人', e?.p)}
<label class="wide">立案日（年-月-日，必填）<input name="filed" value="${esc(ymd(e?.filed))}" placeholder="2093-12-14" required></label>
<label class="wide">公开审理（年-月-日 时:分，可空）<input name="hear" value="${esc(ymd(e?.hear))}" placeholder="2093-12-22 10:00"></label>
<label class="wide">裁判日（年-月-日，可空；到这一天 09:30 公布）<input name="dec" value="${esc(ymd(e?.dec))}" placeholder="2094-1-15"></label><span class="wide"></span>
${two('摘要', e?.sum)}${two('合议庭', e?.bench)}
<label class="wide" style="grid-column:1/-1">主文（每行一项：中文 | 阿特利尔语）<textarea name="main" rows="4">${esc(pair(e?.main))}</textarea></label>
<label class="wide" style="grid-column:1/-1">理由（每行一段，网站上自动加边码：中文 | 阿特利尔语）<textarea name="r" rows="8">${esc(pair(e?.r))}</textarea></label>
<div class="wide row"><button>${e ? '保存修改（尚未发布）' : '加入案件（尚未发布）'}</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">历法：每月 26 天，每天 0–27 时。案号格式：最高法院 ST 年/编号，宪法法庭 KT 年/编号（临时命令备案用 KT 年/N 编号，由程序生成）。</p></section>`;
}
function readCt(f, old) {
  const g = (n) => String(f.get(n) ?? '').trim(), c = old ? old.c : g('c'), id = (old ? old.id : g('no')).replace(/\s+/g, ' ');
  if (!CTN[c]) throw new Error('请选择法院。');
  if (!/^(ST|KT) \d{4}\/\d+$/.test(id)) throw new Error('案号格式：ST 2093/0001 或 KT 2093/0001。');
  if (F.ct.data.some((x) => x.id === id && x !== old)) throw new Error('这个案号已经有了。');
  const d = (n, req, time) => { const v = g(n); if (!v) { if (req) throw new Error('立案日必填。'); return null; } const m = v.match(time ? /^(\d+)-(\d+)-(\d+)(?:\s+(\d+):(\d+))?$/ : /^(\d+)-(\d+)-(\d+)$/); if (!m) throw new Error(`日期格式不对：${v}`); const a = m.slice(1).filter((x) => x !== undefined).map(Number); if (a[1] < 1 || a[1] > 12 || a[2] < 1 || a[2] > 26 || (a[3] ?? 0) >= 28 || (a[4] ?? 0) >= 60) throw new Error(`日期不对：${v}（每月 26 天，每天 0–27 时）`); return a; };
  const two = (n) => g(n + '0') || g(n + '1') ? [g(n + '0'), g(n + '1')] : null;
  const lines = (n) => g(n).split('\n').map((l) => l.trim()).filter(Boolean).map((l, k) => { const p = l.split('|').map((x) => x.trim()); if (p.length < 2 || !p[0] || !p[1]) throw new Error(`「${n === 'r' ? '理由' : '主文'}」第 ${k + 1} 行要写成：中文 | 阿特利尔语`); return [p[0], p.slice(1).join(' | ')]; });
  const t = two('案由'); if (!t || !t[0] || !t[1]) throw new Error('案由的中文和阿特利尔语都要写。');
  const o = { c, id, k: g('k') || 'dek', t, filed: d('filed', 1) };
  const p = two('当事人'), hear = d('hear', 0, 1), dec = d('dec'), sum = two('摘要'), bench = two('合议庭'), main = lines('main'), r = lines('r');
  if (p) o.p = p; if (hear) o.hear = hear; if (dec) o.dec = dec; if (sum) o.sum = sum; if (bench) o.bench = bench; if (main.length) o.main = main; if (r.length) o.r = r;
  return o;
}

/* ---------- 议会法案 ---------- */
// 国家议会网站的法案。每个阶段写一行，日期一到才在网站上出现；年度预算法由程序自动生成，不用写在这里。
const PLT = { fis: '财政立法（只经民议院）', ord: '普通立法', fed: '联邦立法（两院都须同意）', con: '修宪' };
const PLS = { intro: '提出', v1: '民议院一读', cm: '民议院委员会审查', v2: '民议院二读', v3: '民议院三读并表决', k: '参议院审议', km: '参议院提出修正', back: '民议院书面说明理由', k2: '参议院再次审议', cool: '冷却期', over: '民议院以三分之二多数通过', pass: '两院通过', ref: '全民公决', pub: '联邦主席签署公布', fail: '未获通过' };
const plLine = (x) => `${x.d.join('-')} | ${x.s}${x.n ? ` | ${x.n[0]} | ${x.n[1]}` : ''}`;
function plNext() { const a = WE.dayToDate(WE.volNow(Date.now()).day), pre = `PB ${a.y}/`, n = Math.max(0, ...F.pl.data.filter((x) => x.id.startsWith(pre)).map((x) => +x.id.slice(pre.length) || 0)) + 1; return pre + n; }
function plTab() {
  const e = edit != null ? F.pl.data[edit] : null, two = (n, v) => `<label>${n}（中文）<input name="${n}0" value="${esc(v?.[0] || '')}"></label><label>${n}（阿特利尔语）<input name="${n}1" value="${esc(v?.[1] || '')}"></label>`;
  return `<section class="card"><h2>议会法案</h2><p class="mu">国家议会网站的法案。每个阶段写一行，日期一到才在网站上出现，所以可以先把后面的阶段排好。年度预算法由程序自动生成，不用写在这里。<b>这份文件是公开的</b>，还没发生的剧情先不要写。</p>
<div class="tw"><table><thead><tr><th>编号</th><th>类别</th><th>法案</th><th>阶段</th><th></th></tr></thead><tbody>${F.pl.data.map((x, i) => `<tr${i === edit ? ' class="w"' : ''}><td class="nw"><b>${esc(x.id)}</b></td><td>${PLT[x.tier] || x.tier}</td><td>${esc(x.t?.[0] || '')}</td><td>${(x.st || []).map((y) => PLS[y.s] || y.s).join(' → ')}</td><td class="nw"><a href="../parliament/bill.html?n=${x.id.replace(/\s+/g, '-').replace(/\//g, '-')}" target="_blank" rel="noopener">查看</a> <button class="sm sec" data-ed="${i}">改</button> <button class="sm del" data-rm="${i}">删</button></td></tr>`).join('') || '<tr><td colspan="5" class="mu">还没有法案。</td></tr>'}</tbody></table></div></section>
<section class="card" id="form"><h2>${e ? `修改法案：${esc(e.id)}` : '新法案'}</h2><form id="plf" class="grid">
<label>编号<input name="no" value="${esc(e?.id || plNext())}"${e ? ' readonly' : ''}></label>
<label>类别<select name="tier">${Object.entries(PLT).map(([k, v]) => `<option value="${k}"${(e?.tier || 'ord') === k ? ' selected' : ''}>${v}</option>`).join('')}</select></label><span class="wide"></span>
${two('标题', e?.t)}${two('提出者', e?.by)}${two('摘要', e?.sum)}
<label class="wide" style="grid-column:1/-1">阶段（每行一个：年-月-日 | 代码 | 中文说明 | 阿特利尔语说明，说明可空）<textarea name="st" rows="8" placeholder="2093-12-14 | intro | 行政院提出。 | Al Goverkonsil dovo al plana.">${esc((e?.st || []).map(plLine).join('\n'))}</textarea></label>
<div class="wide row"><button>${e ? '保存修改（尚未发布）' : '加入法案（尚未发布）'}</button>${e ? '<button type="button" class="sec" id="cx">取消</button>' : ''}</div></form>
<p class="mu">代码：${Object.entries(PLS).map(([k, v]) => `<b>${k}</b> ${v}`).join('，')}。网站按类别显示还没走到的阶段。历法：每月 26 天。</p></section>`;
}
function readPl(f, old) {
  const g = (n) => String(f.get(n) ?? '').trim(), id = (old ? old.id : g('no')).replace(/\s+/g, ' ');
  if (!/^PB \d{4}\/\d+$/.test(id)) throw new Error('编号格式：PB 2093/1。');
  if (F.pl.data.some((x) => x.id === id && x !== old)) throw new Error('这个编号已经有了。');
  const two = (n) => g(n + '0') || g(n + '1') ? [g(n + '0'), g(n + '1')] : null, t = two('标题');
  if (!t || !t[0] || !t[1]) throw new Error('标题的中文和阿特利尔语都要写。');
  const st = g('st').split('\n').map((l) => l.trim()).filter(Boolean).map((l, k) => {
    const p = l.split('|').map((x) => x.trim()), m = (p[0] || '').match(/^(\d+)-(\d+)-(\d+)$/);
    if (!m || !PLS[p[1]]) throw new Error(`阶段第 ${k + 1} 行要写成：年-月-日 | 代码 | 中文 | 阿特利尔语（代码见表下）`);
    const d = m.slice(1).map(Number); if (d[1] < 1 || d[1] > 12 || d[2] < 1 || d[2] > 26) throw new Error(`阶段第 ${k + 1} 行的日期不对（每月 26 天）。`);
    const o = { s: p[1], d }; if (p[2] || p[3]) { if (!p[2] || !p[3]) throw new Error(`阶段第 ${k + 1} 行的说明要中文和阿特利尔语都写，或都不写。`); o.n = [p[2], p[3]]; } return o;
  });
  if (!st.length) throw new Error('至少写一个阶段（提出）。');
  const o = { id, tier: g('tier'), t, st }, by = two('提出者'), sum = two('摘要'); if (by) o.by = by; if (sum) o.sum = sum;
  return o;
}

/* ---------- 外壳 ---------- */
function render() {
  const f = F[tab], other = Object.values(F).filter((x) => x.dirty && x !== f);
  app.innerHTML = `<header><b>值班台</b><span>GOV.AT 统一后台</span>${token() ? '<button id="lo">退出</button>' : ''}</header>
<nav>${Object.entries(F).map(([k, x]) => `<a href="#${k}"${k === tab ? ' aria-current="page"' : ''}>${x.n}${x.dirty ? ' ●' : ''}</a>`).join('')}</nav><main>
${msg ? `<p class="msg">${msg}</p>` : ''}${token() ? '' : `<section class="card"><h2>登录</h2><p>值班台只给项目作者使用。输入 GitHub 访问令牌（需要本仓库的 Contents 写入权限）。令牌只保存在这个标签页，关闭即清除。不登录可以浏览和试填，但不能发布。</p><form id="lg" class="row"><input type="password" name="t" autocomplete="off" placeholder="github_pat_…" required><button>登录</button></form></section>`}
<section class="card bar"><span>${f.n}：${f.dirty ? '有未发布的改动' : '与网站一致'}${other.length ? `（${other.map((x) => x.n).join('、')}也有未发布的改动）` : ''}</span><span class="row"><button class="sec" id="rl">重新读取</button><button id="sv"${f.dirty && token() && !busy ? '' : ' disabled'}>${busy ? '发布中…' : '发布'}</button></span></section>
${{ ev: evTab, gz: gzTab, pc: pcTab, ml: mlTab, cs: csTab, ct: ctTab, pl: plTab }[tab]()}</main>`;
}

addEventListener('hashchange', () => { tab = location.hash.slice(1) in F ? location.hash.slice(1) : 'ev'; edit = null; msg = ''; render(); });
app.addEventListener('submit', (e) => {
  e.preventDefault(); const f = new FormData(e.target), id = e.target.id;
  try {
    if (id === 'lg') { window.setGitHubToken(f.get('t').trim()); loadAll(); return; }
    if (id === 'ck') { const r = parse(P, f.get('q')); $('#ckr').innerHTML = r.ok ? `<p><b>${r.full || r.out}</b> 有效：${AREA[r.d.a]}，${r.d.wild ? `荒野投递区（靠近${B.c[r.d.town][0]}）` : B.c[r.d.town][0]}${r.pt ? `，${esc(r.pt.n[0])}` : ''}${r.partial ? '（只有外码）' : ''}</p>` : `<p class="bad">无效：${{ format: '格式不对', area: '没有这个邮区', district: '没有这个投递区', sector: '没有这个扇区', unit: '没有这个单元' }[r.why]}</p>`; return; }
    if (id === 'evf') { const o = readEv(f, edit != null ? F.ev.data[edit].kind : kind); if (edit != null) F.ev.data[edit] = o; else F.ev.data.push(o); F.ev.dirty = true; msg = `已${edit != null ? '修改' : '加入'}「${esc(o.name)}」，点「发布」才会生效。`; edit = null; }
    if (id === 'gzf') { const o = readGz(f, edit != null ? F.gz.data[edit] : null); if (edit != null) F.gz.data[edit] = o; else F.gz.data.push(o); F.gz.dirty = true; msg = `已${edit != null ? '修改' : '加入'}「${esc(o.t[0])}」，点「发布」才会生效。`; edit = null; }
    if (id === 'csf') { const o = readCs(f, edit != null ? F.cs.data[edit] : null); if (edit != null) F.cs.data[edit] = o; else F.cs.data.push(o); F.cs.dirty = true; csPrev = preview(o); msg = `已${edit != null ? '修改' : '加入'}个案 ${FORMS[o.f].fmt(o.r)}，点「发布」才会生效。`; edit = null; }
    if (id === 'ctf') { const o = readCt(f, edit != null ? F.ct.data[edit] : null); if (edit != null) F.ct.data[edit] = o; else F.ct.data.push(o); F.ct.dirty = true; msg = `已${edit != null ? '修改' : '加入'}案件 ${esc(o.id)}，点「发布」才会生效。`; edit = null; }
    if (id === 'plf') { const o = readPl(f, edit != null ? F.pl.data[edit] : null); if (edit != null) F.pl.data[edit] = o; else F.pl.data.push(o); F.pl.dirty = true; msg = `已${edit != null ? '修改' : '加入'}法案 ${esc(o.id)}，点「发布」才会生效。`; edit = null; }
    if (id === 'mlf') { const o = readMl(f, edit != null ? F.ml.data[edit] : null); if (edit != null) F.ml.data[edit] = o; else F.ml.data.push(o); F.ml.dirty = true; msg = `已${edit != null ? '修改' : '开出'}单号 ${fmt(o.n)}，点「发布」才会生效。`; edit = null; }
    if (id === 'pcf') {
      const out = f.get('out'), sec = +f.get('sec'), d = P.D.get(out), used = new Set((d.points || []).map((p) => p.in)), L = 'ABDEFGHJKLNPQRSTUWXYZ';
      let unit = String(f.get('unit') || '').toUpperCase().replace(/[^A-Z]/g, '');
      if (!unit) outer: for (const a of L) for (const b of L) if (!used.has(sec + a + b)) { unit = a + b; break outer; }
      if (!/^[A-Z]{2}$/.test(unit) || used.has(sec + unit)) throw new Error(`单元 ${sec}${unit} 已被占用或格式不对。`);
      F.pc.data.points.push({ out, in: sec + unit, n: [f.get('zh').trim(), f.get('at').trim()], k: f.get('k') }); P = build(B, F.pc.data); F.pc.dirty = true; msg = `已加入 ${out} ${sec}${unit}，点「发布」才会生效。`;
    }
  } catch (x) { msg = `<span class="bad">${esc(x.message)}</span>`; }
  render(); scrollTo(0, 0);
});
app.addEventListener('click', (e) => {
  const t = e.target;
  if (t.id === 'sv') save();
  if (t.id === 'rl' && (!F[tab].dirty || confirm('放弃未发布的改动，重新读取？'))) { edit = null; load(tab).then(() => { if (tab === 'pc') P = build(B, F.pc.data); msg = '已重新读取。'; render(); }).catch((x) => { msg = esc(x.message); render(); }); }
  if (t.id === 'lo') { window.clearGitHubToken(); Object.values(F).forEach((f) => { f.sha = null; }); loadAll(); }
  if (t.id === 'cx') { edit = null; csPrev = ''; render(); }
  if (t.id === 'csprev') { try { csPrev = preview(readCs(new FormData($('#csf')), edit != null ? F.cs.data[edit] : null)); } catch (x) { csPrev = `<p class="bad">${esc(x.message)}</p>`; } render(); $('#form')?.scrollIntoView(); }
  if (t.dataset.ed) { edit = +t.dataset.ed; render(); $('#form')?.scrollIntoView(); }
  if (t.dataset.rm && confirm('删除这一条？')) { F[tab].data.splice(+t.dataset.rm, 1); F[tab].dirty = true; edit = null; render(); }
  if (t.dataset.pdel && confirm(`删除投递点 ${t.dataset.pdel}？`)) { F.pc.data.points = F.pc.data.points.filter((p) => p.out + ' ' + p.in !== t.dataset.pdel); P = build(B, F.pc.data); F.pc.dirty = true; render(); }
});
app.addEventListener('change', (e) => { if (e.target.id === 'ctc') { ctCourt = e.target.value; render(); $('#form')?.scrollIntoView(); } if (e.target.id === 'csform') { csForm = e.target.value; csPrev = ''; render(); $('#form')?.scrollIntoView(); } if (e.target.id === 'ar') { area = e.target.value; render(); } if (e.target.id === 'kd') { kind = e.target.value; render(); } });
addEventListener('beforeunload', (e) => { if (Object.values(F).some((f) => f.dirty)) e.preventDefault(); });
loadAll();
