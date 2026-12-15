// 公共假期页（holidays.html），仿英国政府网站的 bank holidays 页：
// 按地区分页签；下一个公共假期；今年、明年的假期表；以往的假期；按省或邮编查鬼灵节；下载日历文件（.ics）和数据（.json）。
// 日期与依据全部来自 gov/holidays.js。
import * as H from './holidays.js?v=hol7';
import { MON } from '../weather/i18n.js?v=tpugyn';

const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* 无痕模式 */ } } };
let R = null, PICK = null, PCERR = null; // 当前页签；查询到的省（邮区字母）；邮编查询出错

const md = (a) => [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`];
function span(E, x) {
  const a = E.dayToDate(x.a), b = E.dayToDate(x.b);
  return x.a === x.b ? md(a) : [`${a.m} 月 ${a.d} 日至 ${b.d} 日`, `De ${a.d} vi ${b.d} de ${MON[a.m - 1]}`];
}
// 中文只写周日次，不夹阿特利尔语的日名；第 12 日是周末，第 13 日是安息日
const ZW = (p) => p === 12 ? '周第 12 日（周末）' : p === 13 ? '周第 13 日（安息日）' : `周第 ${p} 日`;
function wdays(E, x) {
  const a = E.dayToDate(x.a).d, b = E.dayToDate(x.b).d, p = H.wd(a), q = H.wd(b);
  return x.a === x.b ? [ZW(p), H.WEEK[p - 1]] : [`周第 ${p} 至 ${q} 日`, `${H.WEEK[p - 1]}–${H.WEEK[q - 1]}`];
}
const BASIS = { fixed: ['每年固定', 'Egal en al soma kavora'], decree: ['行政院规定', 'Al Goverkonsil dekra'], prov: ['各省规定', 'Al kantras federik dekra'] };

// 小旗或门廊灯，挂在「下一个公共假期」上面
const bunting = (id) => id === 'ank'
  ? `<svg class="hb" viewBox="0 0 640 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q320 26 640 4" fill="none" stroke="#6b5a3c" stroke-width="1.5"/>${Array.from({ length: 12 }, (_, i) => { const x = 26 + i * 53, y = 4 + 22 * (1 - ((x - 320) / 320) ** 2) * .5; return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 8}" stroke="#6b5a3c"/><circle cx="${x}" cy="${y + 15}" r="6" fill="#ffb648"/><circle cx="${x}" cy="${y + 15}" r="11" fill="#ffb64833"/>`; }).join('')}</svg>`
  : `<svg class="hb" viewBox="0 0 640 34" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q320 22 640 2" fill="none" stroke="#505a5f" stroke-width="1.5"/>${Array.from({ length: 20 }, (_, i) => { const x = 8 + i * 32.4, y = 2 + 20 * (1 - ((x + 8 - 320) / 320) ** 2) * .5; return `<path d="M${x} ${y}h16l-8 14z" fill="${['#6cb4e4', '#ffffff', '#123b7a'][i % 3]}" stroke="#123b7a33"/>`; }).join('')}</svg>`;

// 周日次与补休：每月 26 日 = 两个十三日周，日子每年落在同一个周日次上；落在周末或与另一个假日重叠的，补休一个工作日
function weekend(c) {
  const { bi, E, now } = c, y = E.dayToDate(now.day).y, S = H.year(E, y, 'ghost', Infinity).filter((x) => x.sub);
  const d = (n) => { const a = E.dayToDate(n); return [`${a.m} 月 ${a.d} 日`, `${a.d} de ${MON[a.m - 1]}`]; };
  return `<section><h2>${bi(['公共假期遇到周末', 'Si un festa publikal esta en Jorena o Ankira'])}</h2><p>${bi(['阿特利尔历每月 26 日，正好是两个十三日周，所以每个日子每年都落在同一个周日次上，公共假期的周日次也每年不变。', 'Al kama de Ataliar avra 26 kanas: dov semanas de 13 kanas. Por ta, al soma kana esta en al kana egal de al semana en al soma kavora; al festas publikal anke.'])}</p>
<p>${bi(['公共假期落在周末（周第 12 日）、安息日（周第 13 日），或者和另一个公共假期重叠的，在假期之后的第一个工作日补休一天。', 'Si un festa publikal esta en Jorena, en Ankira o en un festa altrik, al kinas reposa en al kana de obra primik posta al festa.'])}</p>${S.length ? `<ul class="dot">${S.map((x) => `<li>${bi([`${x.h.n[0]}（${d(x.sub.a)[0]}，${ZW(H.wd(E.dayToDate(x.sub.a).d)).replace('周第 ', '第 ')}）：${d(x.a)[0]}补休${x.h.areas ? '，只在规定了鬼灵节的省' : ''}。`, `${x.h.n[1]} (${d(x.sub.a)[1]}, ${H.WEEK[H.wd(E.dayToDate(x.sub.a).d) - 1]}): al kana de reposa esta ${d(x.a)[1]}${x.h.areas ? ', sola en al kantras ke avra al Festa de Sulmas' : ''}.`])}</li>`).join('')}</ul>` : ''}
<p>${bi(['在公共假期内工作的人，用人单位应当在假期结束后一个月内安排同等天数的补休。', 'Si un kina obra en un festa publikal, sev obrakorpa sevu dovo vi olu al soma numra de kanas de reposa, ante un kama posta al festa.'])}</p></section>`;
}

export function render(c) {
  const { shell, bi, plain, E, now, G } = c, D0 = now.day, Y0 = E.dayToDate(D0).y;
  R ??= ['national', 'ghost'].includes(c.Q.get('r')) ? c.Q.get('r') : ['national', 'ghost'].includes(store.get('hol-r')) ? store.get('hol-r') : 'national';
  const dec = (y) => G.flatMap((g) => g.items.map((i) => [g, i])).find(([, i]) => i.key === 'hol' + y);
  const basis = (x) => { if (x.sub) return plain(['补休', 'Kana de reposa']); const d = x.h.by === 'decree' && dec(x.dy); return d ? `<a href="gazette.html?n=${d[0].y}-${d[0].no}">${plain(BASIS.decree)}</a>` : plain(BASIS[x.h.by]); };
  const row = (x, past) => `<tr${x.a <= D0 && x.b >= D0 ? ' class="hn"' : ''}><td><b>${bi(span(E, x))}</b></td><td>${bi(wdays(E, x))}</td><td>${bi(H.nameOf(x))}${x.ok || past ? '' : ` <strong class="tg">${plain(['按惯例，待公布', 'Komo al kavoras ante'])}</strong>`}</td><td>${basis(x)}</td></tr>`;
  const table = (l, cap, past) => l.length ? `<div class="sc"><table class="ht"><caption>${bi(cap)}</caption><thead><tr><th>${plain(['日期', 'Kana'])}</th><th>${plain(['周日次', 'Kana de al semana'])}</th><th>${plain(['公共假期', 'Festa publikal'])}</th><th>${plain(['依据', 'Dekral'])}</th></tr></thead><tbody>${l.map((x) => row(x, past)).join('')}</tbody></table></div>` : '';
  const RN = H.REGION[R].n, nx = H.next(E, D0, R, D0), today = nx && nx.a <= D0;
  const up = (y) => H.year(E, y, R, D0).filter((x) => x.b >= D0), past = [];
  for (let y = Y0; y >= H.FOUNDED; y--) { const l = H.year(E, y, R, D0).filter((x) => x.b < D0).reverse(); if (l.length) past.push([y, l]); }
  const ML = [...H.year(E, Y0, 'national', D0, 'mem').filter((x) => x.b >= D0), ...H.year(E, Y0 + 1, 'national', D0, 'mem')].slice(0, 4);
  const mem = `<section id="mem"><h2>${bi(['纪念日', 'Al kanas de Ataliar ke ni esta festas publikal'])}</h2><p>${bi(['纪念日不放假，国家机构举行纪念活动，鼓励大家以自己的方式参加。', 'En ta kanas, al kinas ni reposa; al ofras de Ataliar fara un festa, ko al soma kina povu fara komo olu vola.'])}</p><div class="sc"><table class="ht"><thead><tr><th>${plain(['日期', 'Kana'])}</th><th>${plain(['周日次', 'Kana de al semana'])}</th><th colspan="2">${plain(['纪念日', 'Kana'])}</th></tr></thead><tbody>${ML.map((x) => `<tr><td><b>${bi([`AG ${x.y} 年 ${span(E, x)[0]}`, `${span(E, x)[1]}, ${x.y}`])}</b></td><td>${bi(wdays(E, x))}</td><td colspan="2">${bi(x.h.n)}<small class="mu">${bi(x.h.x)}</small></td></tr>`).join('')}</tbody></table></div></section>`;
  const ghostP = H.GHOST.map((k) => H.provinces().find((p) => p.k === k));

  // 下一个公共假期
  const left = nx ? nx.a - D0 : 0;
  const box = !nx ? '' : `<div class="hnx${nx.h.id === 'ank' ? ' ank' : ''}">${left <= 13 ? bunting(nx.h.id) : ''}<p>${today ? bi([`今天是${RN[0] === '全国' ? '' : RN[0] + '的'}公共假期`, `Takana esta un festa publikal en ${RN[1].replace(/^Al /, 'al ')}`]) : bi([`${RN[0]}的下一个公共假期是`, `Al festa publikal posta en ${RN[1].replace(/^Al /, 'al ')}:`])}</p><strong>${bi(H.nameOf(nx))}</strong><span>${bi([`AG ${nx.y} 年 ${span(E, nx)[0]}，${wdays(E, nx)[0]}`, `${span(E, nx)[1]}, ${nx.y} · ${wdays(E, nx)[1]}`])}</span>${today ? (nx.b > D0 ? `<em>${bi([`放到 ${E.dayToDate(nx.b).d} 日，还有 ${nx.b - D0} 天`, `Al festa trava vi ${E.dayToDate(nx.b).d}; posta ${nx.b - D0} kanas olu kiru fina.`])}</em>` : `<em>${bi(['今天是最后一天', 'Takana al festa fina.'])}</em>`) : `<em>${bi([left === 1 ? '明天' : `还有 ${left} 天`, left === 1 ? 'Postkana' : `Posta ${left} kanas`])}</em>`}</div>`;

  // 查省
  const pick = PICK ? H.provinces().find((p) => p.k === PICK) : null;
  const finder = `<section class="hf" id="find"><h2>${bi(['我所在的省有没有鬼灵节', 'Esta al Festa de Sulmas en miv kantra?'])}</h2><p>${bi(['鬼灵节是地区性公共假期，只在规定了它的省放假。输入邮编，或者直接选省。', 'Al Festa de Sulmas esta un festa publikal sola en al kantras ke dekra olu. Skrida tev postkoda, o prena tev kantra.'])}</p>
<form class="hq" data-hq><label for="hpc">${plain(['邮编', 'Postkoda'])}</label><div><input id="hpc" name="pc" autocomplete="postal-code" spellcheck="false" placeholder="SY12 4KR"><button>${plain(['查询', 'Viski'])}</button></div></form>
<label for="hpv">${plain(['或者选省', 'O prena un kantra'])}</label><select id="hpv" data-hpv><option value="">${plain(['请选择', 'Prena'])}</option>${H.provinces().map((p) => `<option value="${p.k}"${p.k === PICK ? ' selected' : ''}>${plain([p.zh, p.k === 'SY' ? 'Syrakuse (urba)' : p.at])}</option>`).join('')}</select>
${PCERR ? `<p class="er" role="alert">${bi(PCERR)}</p>` : pick ? `<div class="hr" role="status"><b>${bi([pick.zh, pick.at])}</b><p>${pick.r === 'ghost' ? bi(['有。9 月 9 日鬼灵节是本省的公共假期。', 'Esta. 9 de Nivkama, al Festa de Sulmas, esta un festa publikal en ta kantra.']) : bi(['没有。本省只有全国公共假期。', 'Ni esta. En ta kantra esta sola al festas publikal de al soma Ataliar.'])}</p>${pick.r !== R ? `<button data-hr="${pick.r}">${plain(pick.r === 'ghost' ? ['查看这些省的公共假期', 'Miri al festas de ta kantras'] : ['查看全国的公共假期', 'Miri al festas de al soma Ataliar'])}</button>` : ''}</div>` : ''}</section>`;

  const svc = [
    [['联邦机关', 'Al ofras federik'], ['公共假期不对外办公，保留值班。网上办事的办理期限遇公共假期顺延。', 'En un festa publikal, al ofras ni servo al kinas; al viglors perma. Si un festa publikal esta en al kara de un servo su ta mela, al kara trava posta.'], 'departments.html'],
    [['紧急与基本服务', 'Al servos urgent ko primik'], ['消防、医疗、供电、供暖、铁路和联邦交通警察照常运行。', 'Al kordors de fogra, al medikal, al elektro, al termoservo, al fernikvera ko al Kordors Federik de Transra servo komo en al kanas altrik.'], null],
    [['火车', 'Fernikvera'], ['12 月 18 日全国没有火车；其余公共假期照常开行，节前几天最挤。', 'En 18 de Dedovkama, ni un fernikvera trava. En al festas altrik, al fernikveras trava; en al kanas ante al festa, olus esta supra pleniv.'], 'rail/index.html'],
    [['邮件', 'Skrimos'], ['公共假期停止投递，信件顺延到下一个投递日。', 'En al festas publikal, vira ni dovo skrimos; vira dovo olus en al kana de obra posta.'], 'post/index.html'],
    [['电力', 'Elektro'], ['12 月 18 日至 21 日不安排计划检修。', 'De 18 vi 21 de Dedovkama, vira ni arkta un mekkorda.'], 'power/index.html'],
    [['议会与法院', 'Parlamkamra ko tribunals'], ['民议院 12 月 16 日起休会；法院在公共假期不开庭。', 'Al Vokalkamra reposa de 16 de Dedovkama. Al tribunals ni obra en al festas publikal.'], 'parliament/index.html'],
  ];

  const body = `<div class="w mn hol"><h1>${bi(['公共假期', 'Al festas publikal'])}</h1><p class="lead">${bi(['公共假期这天，联邦机关不对外办公，大多数人放假。全国的公共假期由法律和行政院每年的规定确定；鬼灵节由各省自己规定。', 'En un festa publikal, al ofras federik ni servo al kinas, ko al mora kinas reposa. Al leksmo ko al dekral de al Goverkonsil de al soma kavora dekra al festas publikal de al soma Ataliar; al kantras federik dekra al Festa de Sulmas.'])}</p>
<div class="grid gd"><div>
<div class="tabs" role="tablist">${Object.entries(H.REGION).map(([k, r]) => `<button role="tab" data-ht="${k}" aria-selected="${k === R}">${bi(r.n)}</button>`).join('')}</div>
<div class="tp" role="tabpanel">${R === 'ghost' ? `<p class="hg">${bi([`包括：${ghostP.map((p) => p.zh).join('、')}。`, `Al kantras: ${ghostP.map((p) => p.k === 'SY' ? 'Syrakuse (urba)' : p.at).join(', ')}.`])} <a href="#find">${plain(['查我所在的省', 'Miri miv kantra'])}</a></p>` : ''}
${box}
<p class="dl">${bi(['把这些公共假期加进您的日历：', 'Prena al festas publikal en tev kanatabra:'])} <button data-dl="ics">${plain([`${RN[0]}公共假期（ICS）`, `${RN[1]} (ICS)`])}</button> <button data-dl="json">${plain(['全部数据（JSON）', 'Al soma numras (JSON)'])}</button></p>
<p class="mu sm">${bi(['日历文件按沃尔时间写好每一天的起止。一个沃尔日有 28 小时，所以在地球参考时间（UTC）里，假期不会从午夜开始。', 'Al kanatabra skrida al kara de sorta ko de fina de al soma kana, komo al kara de Vol. Un kana de Vol avra 28 kaoras; en UTC, al festa ni sorta en 0:00.'])} <a href="time-service.html">${plain(['国家标准时', 'Kara de Ataliar'])}</a></p>
${table(up(Y0), [`AG ${Y0} 年即将到来的公共假期`, `Al festas publikal posta, ${Y0}`])}
${table(up(Y0 + 1), [`AG ${Y0 + 1} 年的公共假期`, `Al festas publikal de ${Y0 + 1}`])}
${past.length ? `<details class="hp"><summary>${bi(['以往的公共假期', 'Al festas publikal ante'])}</summary>${past.map(([y, l]) => table(l, [`AG ${y} 年`, `${y}`], 1)).join('')}<p class="mu sm">${bi(['联邦共和国成立以前的假期不在这里列出。', 'Al festas ante al fondra de Ataliar Federik Republal ni esta en ta tabra.'])}</p></details>` : ''}
</div>
${finder}
${mem}
${weekend(c)}
<section><h2>${bi(['假期里的公共服务', 'Al servos en al festas'])}</h2><dl class="kv hs">${svc.map(([n, x, h]) => `<dt>${h ? `<a href="${h}">${bi(n)}</a>` : bi(n)}</dt><dd>${bi(x)}</dd>`).join('')}</dl></section>
</div>
<aside class="rel"><h2>${bi(['相关内容', 'Kve anke'])}</h2><ul class="ls">${[dec(Y0) && [[`AG ${Y0} 年公共假期的规定`, `Leksal por al festas publikal, ${Y0}`], `gazette.html?n=${dec(Y0)[0].y}-${dec(Y0)[0].no}`], [['劳动法', 'Leksmo de Obra'], 'laws.html?l=work'], [['国家标准时', 'Kara de Ataliar'], 'time-service.html'], [['圣安卡洛斯日出行', 'Travla en al kana Ankalos'], 'transport/index.html'], [['议会的会期', 'Al parlamkara'], 'parliament/index.html']].filter(Boolean).map(([n, h]) => `<li><a href="${h}">${bi(n)}</a></li>`).join('')}</ul></aside></div></div>`;
  return shell(body, plain(['公共假期', 'Al festas publikal']));
}

function save(name, text, type) {
  const u = URL.createObjectURL(new Blob([text], { type })), a = document.createElement('a');
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}

export function click(e, c) {
  const t = e.target.closest('[data-ht],[data-hr],[data-dl]'); if (!t) return;
  const { E, now, plain, mode } = c, Y0 = E.dayToDate(now.day).y;
  if (t.dataset.ht || t.dataset.hr) { R = t.dataset.ht || t.dataset.hr; store.set('hol-r', R); c.rerender(); if (t.dataset.hr) document.querySelector('.tabs')?.scrollIntoView(); return; }
  const ys = []; for (let y = H.FOUNDED; y <= Y0 + 2; y++) ys.push(y);
  if (t.dataset.dl === 'ics') {
    const items = ys.filter((y) => y >= Y0 - 1).flatMap((y) => H.year(E, y, R, now.day));
    save(`ataliar-festas-${R}.ics`, H.ics(E, items, plain([`阿特利尔公共假期 · ${H.REGION[R].n[0]}`, `Festas publikal de Ataliar · ${H.REGION[R].n[1]}`]), mode === 'at' ? 'at' : 'zh'), 'text/calendar;charset=utf-8');
  } else save('ataliar-festas.json', JSON.stringify(H.json(E, ys, now.day), null, 2), 'application/json');
}

export function submit(e, c) {
  if (!e.target.closest('[data-hq]')) return; e.preventDefault();
  const v = String(e.target.pc.value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), m = v.match(/^([A-Z]{2})\d/);
  const k = m && H.provinces().find((p) => p.k === m[1]);
  PCERR = !v ? ['请填写邮编。', 'Skrida tev postkoda, doru.'] : !k ? ['没有这个邮区。邮编的格式是两个字母加数字，例如 SY12 4KR。', 'Ta kantra ni esta. Al forma de al postkoda: dov skrimos ko numras, komo SY12 4KR.'] : null;
  PICK = k ? k.k : PICK; c.rerender(); document.getElementById('find')?.scrollIntoView();
}

export function change(e, c) {
  if (!e.target.matches('[data-hpv]')) return;
  PICK = e.target.value || null; PCERR = null; c.rerender(); document.getElementById('find')?.scrollIntoView();
}
