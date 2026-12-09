// 值班台：GOV.AT 的统一后台。三栏：全国事件、联邦公报、邮政编码。
// 写入要用仓库令牌（只存在本标签页的 sessionStorage，关闭即清除）。保存全国事件或公报后，
// 仓库里的自动程序会重新发布天气预报和联邦公报，网站约 2 到 4 分钟后更新。
import { AREA, build, parse, sample } from './postcode.js?v=tps0ln';

const $ = (q, r = document) => r.querySelector(q), app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const dec = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
const enc = (s) => { let x = ''; for (const b of new TextEncoder().encode(s)) x += String.fromCharCode(b); return btoa(x); };
const token = () => window.getGitHubToken?.();
const B = await (await fetch('../weather/data/base.json')).json();
const GZ = await fetch(`data/gazette.json?t=${Date.now()}`).then((r) => r.json()).catch(() => []);
const printed = new Set(GZ.flatMap((g) => g.items.map((i) => i.key)));
const town = (s) => B.c.find((c) => c[0] === s), lonOf = (c) => c[4] * .06783361 - 164.18852782;

/* ---------- 三份文件 ---------- */
const F = {
  ev: { path: 'weather/data/script.json', n: '全国事件', data: [], sha: null, dirty: false },
  gz: { path: 'gov/data/manual.json', n: '联邦公报', data: [], sha: null, dirty: false },
  pc: { path: 'gov/data/postcodes.json', n: '邮政编码', data: { points: [] }, sha: null, dirty: false },
};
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
    msg = `${f.n}已发布。${tab === 'pc' ? '网站约 1 到 3 分钟后更新。' : '自动程序正在重新发布天气和公报，网站约 2 到 4 分钟后更新。'} <a href="${r.commit.html_url}" target="_blank" rel="noopener">查看提交</a>`;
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

/* ---------- 外壳 ---------- */
function render() {
  const f = F[tab], other = Object.values(F).filter((x) => x.dirty && x !== f);
  app.innerHTML = `<header><b>值班台</b><span>GOV.AT 统一后台</span>${token() ? '<button id="lo">退出</button>' : ''}</header>
<nav>${Object.entries(F).map(([k, x]) => `<a href="#${k}"${k === tab ? ' aria-current="page"' : ''}>${x.n}${x.dirty ? ' ●' : ''}</a>`).join('')}</nav><main>
${msg ? `<p class="msg">${msg}</p>` : ''}${token() ? '' : `<section class="card"><h2>登录</h2><p>值班台只给项目作者使用。输入 GitHub 访问令牌（需要本仓库的 Contents 写入权限）。令牌只保存在这个标签页，关闭即清除。不登录可以浏览和试填，但不能发布。</p><form id="lg" class="row"><input type="password" name="t" autocomplete="off" placeholder="github_pat_…" required><button>登录</button></form></section>`}
<section class="card bar"><span>${f.n}：${f.dirty ? '有未发布的改动' : '与网站一致'}${other.length ? `（${other.map((x) => x.n).join('、')}也有未发布的改动）` : ''}</span><span class="row"><button class="sec" id="rl">重新读取</button><button id="sv"${f.dirty && token() && !busy ? '' : ' disabled'}>${busy ? '发布中…' : '发布'}</button></span></section>
${{ ev: evTab, gz: gzTab, pc: pcTab }[tab]()}</main>`;
}

addEventListener('hashchange', () => { tab = location.hash.slice(1) in F ? location.hash.slice(1) : 'ev'; edit = null; msg = ''; render(); });
app.addEventListener('submit', (e) => {
  e.preventDefault(); const f = new FormData(e.target), id = e.target.id;
  try {
    if (id === 'lg') { window.setGitHubToken(f.get('t').trim()); loadAll(); return; }
    if (id === 'ck') { const r = parse(P, f.get('q')); $('#ckr').innerHTML = r.ok ? `<p><b>${r.full || r.out}</b> 有效：${AREA[r.d.a]}，${r.d.wild ? `荒野投递区（靠近${B.c[r.d.town][0]}）` : B.c[r.d.town][0]}${r.pt ? `，${esc(r.pt.n[0])}` : ''}${r.partial ? '（只有外码）' : ''}</p>` : `<p class="bad">无效：${{ format: '格式不对', area: '没有这个邮区', district: '没有这个投递区', sector: '没有这个扇区', unit: '没有这个单元' }[r.why]}</p>`; return; }
    if (id === 'evf') { const o = readEv(f, edit != null ? F.ev.data[edit].kind : kind); if (edit != null) F.ev.data[edit] = o; else F.ev.data.push(o); F.ev.dirty = true; msg = `已${edit != null ? '修改' : '加入'}「${esc(o.name)}」，点「发布」才会生效。`; edit = null; }
    if (id === 'gzf') { const o = readGz(f, edit != null ? F.gz.data[edit] : null); if (edit != null) F.gz.data[edit] = o; else F.gz.data.push(o); F.gz.dirty = true; msg = `已${edit != null ? '修改' : '加入'}「${esc(o.t[0])}」，点「发布」才会生效。`; edit = null; }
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
  if (t.id === 'cx') { edit = null; render(); }
  if (t.dataset.ed) { edit = +t.dataset.ed; render(); $('#form')?.scrollIntoView(); }
  if (t.dataset.rm && confirm('删除这一条？')) { F[tab].data.splice(+t.dataset.rm, 1); F[tab].dirty = true; edit = null; render(); }
  if (t.dataset.pdel && confirm(`删除投递点 ${t.dataset.pdel}？`)) { F.pc.data.points = F.pc.data.points.filter((p) => p.out + ' ' + p.in !== t.dataset.pdel); P = build(B, F.pc.data); F.pc.dirty = true; render(); }
});
app.addEventListener('change', (e) => { if (e.target.id === 'ar') { area = e.target.value; render(); } if (e.target.id === 'kd') { kind = e.target.value; render(); } });
addEventListener('beforeunload', (e) => { if (Object.values(F).some((f) => f.dirty)) e.preventDefault(); });
loadAll();
