// 值班台：统一后台。现在有「邮政编码」一栏，以后的全国事件也放在这里。
// 只有持有仓库令牌的人能保存；令牌只存在本标签页（sessionStorage），关闭即清除。
import { AREA, build, parse, sample } from './postcode.js?v=tprxls';

const $ = (q, r = document) => r.querySelector(q), app = $('#app'), FILE = 'gov/data/postcodes.json';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const KIND = { ranger: '巡护站', station: '常设站点', weather: '气象站', beacon: '求救桩维护基地', border: '边境哨所', settlement: '传统聚落', other: '其他' };
const B = await (await fetch('../weather/data/base.json')).json();
let data = { points: [] }, sha = null, dirty = false, area = 'SY', msg = '', busy = false, P;

const dec = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), (c) => c.charCodeAt(0)));
const enc = (s) => { const u = new TextEncoder().encode(s); let x = ''; for (const b of u) x += String.fromCharCode(b); return btoa(x); };
const token = () => window.getGitHubToken?.();

async function load() {
  if (token()) {
    try { const r = await window.githubApiRequest(`/contents/${FILE}?ref=main`); sha = r.sha; data = JSON.parse(dec(r.content)); msg = ''; }
    catch (e) { msg = `读取失败：${e.message}`; }
  } else { try { data = await (await fetch(`data/postcodes.json?t=${Date.now()}`)).json(); } catch { /* 用空表 */ } }
  data.points ||= []; P = build(B, data); render();
}
async function save() {
  busy = true; render();
  try {
    data.updated = new Date().toISOString().slice(0, 10);
    const r = await window.githubApiRequest(`/contents/${FILE}`, 'PUT', { message: `值班台：更新邮政编码（${data.points.length} 个荒野投递点）`, content: enc(JSON.stringify(data, null, 2) + '\n'), branch: 'main', ...(sha ? { sha } : {}) });
    sha = r.content.sha; dirty = false; msg = `已保存。网站约 1 到 3 分钟后更新。<a href="${r.commit.html_url}" target="_blank" rel="noopener">查看提交</a>`;
  } catch (e) { msg = /sha|match/i.test(e.message) ? '保存失败：文件已被别处修改。请刷新后重做。' : `保存失败：${esc(e.message)}`; }
  busy = false; render();
}

function login() {
  return `<section class="card"><h2>登录</h2><p>值班台只给项目作者使用。输入 GitHub 访问令牌（需要本仓库的 Contents 写入权限）。令牌只保存在这个标签页，关闭即清除。</p><form id="lg"><input type="password" name="t" autocomplete="off" placeholder="github_pat_…" required><button>登录</button></form><p class="mu">不登录也可以浏览和试填，但不能保存。</p></section>`;
}
function areaView() {
  const ds = P.byArea[area] || [];
  return `<section class="card"><div class="row"><h2>${area} · ${AREA[area]}</h2><select id="ar">${Object.entries(AREA).map(([k, v]) => `<option value="${k}"${k === area ? ' selected' : ''}>${k} ${v}</option>`).join('')}</select></div>
<table><thead><tr><th>投递区</th><th>范围</th><th>扇区</th><th>示例</th><th>人工投递点</th></tr></thead><tbody>${ds.map((o) => { const d = P.D.get(o); return `<tr${d.wild ? ' class="w"' : ''}><td><b>${o}</b></td><td>${d.wild ? `荒野（靠近${B.c[d.town][0]}）` : B.c[d.town][0]}</td><td>1–${d.sectors}</td><td>${sample(d)}</td><td>${(d.points || []).map((p) => `<button class="pt" data-del="${esc(p.out + ' ' + p.in)}" title="删除">${esc(p.out)} ${esc(p.in)} ${esc(p.n[0])} ×</button>`).join(' ')}</td></tr>`; }).join('')}</tbody></table></section>`;
}
function addForm() {
  const wild = (P.byArea[area] || []).filter((o) => P.D.get(o).wild);
  return `<section class="card"><h2>新增荒野投递点</h2><p class="mu">只有长期聚集地才有邮编：巡护站、气象站、求救桩维护基地、边境哨所、高原传统聚落。临时营地不编码，邮件送到最近的邮局自取。</p><form id="ad" class="grid">
<label>投递区<select name="out">${wild.map((o) => `<option>${o}</option>`).join('')}</select></label>
<label>扇区<select name="sec">${[1, 2, 3].map((n) => `<option>${n}</option>`).join('')}</select></label>
<label>单元（留空自动分配）<input name="unit" maxlength="2" placeholder="AA"></label>
<label>类别<select name="k">${Object.entries(KIND).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
<label class="wide">中文名<input name="zh" required placeholder="例如：埃尔登白桦林巡护站"></label>
<label class="wide">阿特利尔语名<input name="at" required placeholder="例如：Sentralmela de silkas blava de Elton"></label>
<button class="wide">加入（尚未保存）</button></form></section>`;
}
function check() {
  return `<section class="card"><h2>查邮编</h2><form id="ck" class="row"><input name="q" placeholder="SY12 4KR"><button>查询</button></form><div id="ckr"></div></section>`;
}
function render() {
  app.innerHTML = `<header><b>值班台</b><span>GOV.AT 统一后台 · 邮政编码</span>${token() ? '<button id="lo">退出</button>' : ''}</header><main>${msg ? `<p class="msg">${msg}</p>` : ''}${token() ? '' : login()}
<section class="card bar"><span>${data.points.length} 个人工投递点 · 全国 ${P.D.size} 个投递区${data.updated ? ` · 上次保存 ${esc(data.updated)}` : ''}</span><button id="sv"${dirty && token() && !busy ? '' : ' disabled'}>${busy ? '保存中…' : dirty ? '保存到网站' : '没有改动'}</button></section>
${check()}${areaView()}${addForm()}</main>`;
}

app.addEventListener('submit', (e) => {
  e.preventDefault(); const f = new FormData(e.target);
  if (e.target.id === 'lg') { window.setGitHubToken(f.get('t').trim()); load(); }
  if (e.target.id === 'ck') { const r = parse(P, f.get('q')); $('#ckr').innerHTML = r.ok ? `<p><b>${r.full || r.out}</b> 有效：${AREA[r.d.a]}，${r.d.wild ? `荒野投递区（靠近${B.c[r.d.town][0]}）` : B.c[r.d.town][0]}${r.pt ? `，${esc(r.pt.n[0])}` : ''}${r.partial ? '（只有外码）' : ''}</p>` : `<p class="bad">无效：${{ format: '格式不对', area: '没有这个邮区', district: '没有这个投递区', sector: '没有这个扇区', unit: '没有这个单元' }[r.why]}</p>`; }
  if (e.target.id === 'ad') {
    const out = f.get('out'), sec = +f.get('sec'), d = P.D.get(out), used = new Set((d.points || []).map((p) => p.in));
    let unit = String(f.get('unit') || '').toUpperCase().replace(/[^A-Z]/g, '');
    if (!unit) { const L = 'ABDEFGHJKLNPQRSTUWXYZ'; outer: for (const a of L) for (const b of L) if (!used.has(sec + a + b)) { unit = a + b; break outer; } }
    if (!/^[A-Z]{2}$/.test(unit) || used.has(sec + unit)) { msg = `单元 ${esc(sec + unit)} 已被占用或格式不对。`; render(); return; }
    data.points.push({ out, in: sec + unit, n: [f.get('zh').trim(), f.get('at').trim()], k: f.get('k') });
    P = build(B, data); dirty = true; msg = `已加入 ${out} ${sec}${unit}，记得保存。`; render();
  }
});
app.addEventListener('click', (e) => {
  if (e.target.id === 'sv') save();
  if (e.target.id === 'lo') { window.clearGitHubToken(); sha = null; msg = ''; load(); }
  const del = e.target.closest('[data-del]')?.dataset.del;
  if (del && confirm(`删除投递点 ${del}？`)) { data.points = data.points.filter((p) => p.out + ' ' + p.in !== del); P = build(B, data); dirty = true; render(); }
});
app.addEventListener('change', (e) => { if (e.target.id === 'ar') { area = e.target.value; render(); } });
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
load();
