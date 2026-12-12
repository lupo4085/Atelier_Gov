// 财政、劳动与经济部的网上办事。规则与该部办事指南一致：
// 个人所得税：年收入 12000 镑以内不缴，12001–50000 镑 20%，50001–150000 镑 35%，超过 150000 镑 45%；
// 次年 4 月 5 日前申报，逾期每日加收应缴税款的千分之一；52 日内核定；对核定不服的 26 日内申请复核；
// 确有困难的，截止前申请延期，最长 52 日。企业登记 50 镑、5 日办结。劳动争议先书面向用人单位提出，13 日未答复可申请调解。
// 指南没有写到、在这里新定的数字（企业所得税税率与截止日、工资报告截止日、分期期数）列在 CHANGELOG 里等作者审定。
import { kit, Qk, pounds } from './kit.js?v=fm2';
import { AREA } from '../postcode.js?v=fm2';

const ORG = ['财政、劳动与经济部', 'Fiskobramerkatofra'];
const TAXO = ['所在省税务所', 'Al ofra de fiskal de tev kantra'];
const Y0 = 2093; // 共和国第一个完整的财政年度
const yNow = (c) => c.E.dayToDate(c.now.day).y;
const dl = (c, y, m, d) => c.E.dateToDay(y, m, d);
const GEN_START = ['开始审核。', 'Vira kasta reviza olu.'];
const money = (n) => [`${pounds(n)} 镑`, `${pounds(n)} pagals`];

// 个人所得税：分段计算
const BANDS = [[12000, 0], [50000, .2], [150000, .35], [Infinity, .45]];
export const incomeTax = (x) => { let t = 0, lo = 0; for (const [hi, r] of BANDS) { if (x > lo) t += (Math.min(x, hi) - lo) * r; lo = hi; } return Math.round(t); };
// 企业所得税（新定，待审）：利润前 50000 镑 15%，超出部分 25%
export const firmTax = (p) => Math.round(Math.min(p, 50000) * .15 + Math.max(0, p - 50000) * .25);

const yearQ = (late) => ({
  id: 'year', kind: 'radio', n: ['您申报哪一个财政年度？', 'Ena skrida al Fiskalkolval de kve kavora?'], short: ['财政年度', 'Kavora de fiskal'],
  hint: ['财政年度与历年一致。年度还没有结束的，可以先申报，年度结束后再核定。', 'Al kavora de fiskal esta egal ko al kavora. Si al kavora ni kavo fina, ena povu skrida primik; vira dekra posta al fina.'],
  opts: (a, c) => { const y = yNow(c), o = []; for (const k of [y, y - 1, y - 2]) if (k >= Y0) o.push([k, [`AG ${k} 年度${k === y ? '（年度未结束）' : ''}`, `Al kavora ${k}${k === y ? ' (ni kavo fina)' : ''}`]]); return o; },
  empty: ['请选择财政年度。', 'Dekra al kavora, len.'], valid: (v) => (Number(v) >= Y0 ? null : ['请选择财政年度。', 'Dekra al kavora, len.']), late,
});
const yearCode = { id: 'year', lab: ['财政年度', 'Kavora de fiskal'], max: 200, of: (a) => Number(a.year) - Y0, fmt: (k) => [`AG ${Y0 + k} 年度`, `Al kavora ${Y0 + k}`] };
const balCode = (f) => [
  { id: 'side', lab: ['申报结果', 'Al resulti'], opts: ['due', 'ref', 'nil'], labs: [['应补缴', 'Ena devu paga'], ['应退还', 'Vira re-dovo vi ena'], ['无须缴税', 'Ni un fiskal']], of: (a, c) => { const b = f(a, c).bal; return b > 0 ? 'due' : b < 0 ? 'ref' : 'nil'; } },
  { id: 'amt', lab: ['金额', 'Al pagal'], max: 3000000, of: (a, c) => Math.abs(f(a, c).bal), fmt: (k) => money(k) },
  { id: 'late', lab: ['逾期天数', 'Kanas posta al limta'], max: 312, of: (a, c) => f(a, c).late, show: false },
];

/* ---------- 个人所得税网上申报 ---------- */
const it = (a, c) => {
  const inc = ['wage', 'self', 'rent', 'intr', 'oth'].reduce((s, k) => s + (Number(a[k]) || 0), 0), tax = incomeTax(inc), paid = Number(a.paid) || 0;
  const late = Math.max(0, Math.min(311, c.now.day - dl(c, Number(a.year) + 1, 4, 5)));
  return { inc, tax, paid, bal: tax - paid, late, pen: Math.round(Math.max(0, tax - paid) * late / 1000) };
};
const IT = kit({
  id: 'income-tax', dept: 'fis', prefix: 'IT', org: ORG, at: TAXO,
  n: ['个人所得税网上申报', 'Skrida tev Fiskalkolval de obra su ta mela'], x: ['代替寄回纸质申报表；自动计算税额', 'Por ena ni devu re-dovo al tabra; vira dekra al fiskal ke ena devu paga'],
  start: {
    p: [['年度内有应税收入的居民，要在次年 4 月 5 日前申报个人所得税。在网上申报和寄回税务所预填的申报表效力相同，二者只需做一样。', 'Al melasidons ke avra pagal de obra en al kavora devu skrida sev Fiskalkolval ante 5 de Keskama de al kavora posta. Si ena skrida su ta mela, olu esta egal ko si ena re-dovo al tabra; ena devu fara sola un.'],
      ['填写过程中会按分段税率算出您的税额。提交后税务所在 52 日内寄出核定通知。', 'Ven ena skrida, vira dekra tev fiskal ko al gral de al partas. Posta ena dovo olu, al ofra de fiskal dovo al dekral ante 52 kanas.']],
    kv: [[['需要准备', 'Ena devu avra'], ['社会保险账号、收入凭证、已缴税款的收据', 'Tev kordnumra, al tormas de tev pagal, ko al tormas de al fiskal ke ena kavo paga']], [['截止', 'Limta'], ['次年 4 月 5 日', '5 de Keskama de al kavora posta']], [['费用', 'Kosta'], ['免费', 'Sina kosta']], [['需要时间', 'Kara'], ['约 15 分钟', 'Preste 15 kaminras']]],
    warn: ['只领取基本生活保障的，无须申报。基本生活保障配额不是收入，不要填进来。', 'Si ena prena sola al vivral, ena ni devu skrida. Al vivral ni esta pagal de obra; ni skrida olu.'],
  },
  declare: ['提交即表示您确认以上数字真实、完整。故意少报收入的，依照《税收法》追究责任。', 'Si ena dovo ta tabra, ena parlo ke al numras esta verdik ko soma. Si un kina skrida mora lev pra sev pagal ko konvole, vira punital olu ko al Leksmo de Fiskal.'],
  q: [
    yearQ(),
    Qk.name(), Qk.sin(), Qk.post(),
    Qk.yn('corr', ['这是对已提交申报的更正吗？', 'Ena re-skrida un tabra ke ena kavo dovo?'], ['更正申报', 'Re-skrida'], { hint: ['收到核定通知以前，可以再提交一份更正。核定以更正后的为准。', 'Ante ena prena al dekral, ena povu dovo un tabra re-skridit. Vira dekra ko al tabra posta.'] }),
    Qk.money('wage', ['工资与薪金', 'Al pagal de obra ke al obrakorpa dovo'], ['工资与薪金', 'Pagal de obra'], { hint: ['用人单位一年内付给您的全部工资、奖金和补贴，按税前数填写。没有就填 0。', 'Al soma pagal ke tev obrakorpa kavo dovo en al kavora, ante al fiskal. Si ni un, skrida 0.'] }),
    Qk.money('self', ['自己经营的所得', 'Al pagal de tev merkatal'], ['经营所得', 'Pagal de merkatal'], { hint: ['经营收入减去必要的支出。亏损的填 0。', 'Al pagal ke ena prena, subtra al kostas ke ena devu paga. Si ena perda, skrida 0.'] }),
    Qk.money('rent', ['出租房屋的所得', 'Al pagal de al domras ke ena dovo por perma'], ['出租所得', 'Pagal de domras'], { hint: ['租金减去维修费用。自住的房屋不算。', 'Al pagal de al kinas ke perma, subtra al kosta de al mekkorda. Tev domra ni esta en ta.'] }),
    Qk.money('intr', ['利息与分红', 'Al pagal de al trezora ko de al merkorpas'], ['利息与分红', 'Pagal de trezora'], { hint: ['存款利息和企业分给您的红利。', 'Al pagal ke al trezora o un merkorpa dovo vi ena.'] }),
    Qk.money('oth', ['其他应税收入', 'Altrik pagal'], ['其他收入', 'Altrik pagal'], { hint: ['以上都不包括的收入。基本生活保障配额和赔偿金不算收入。', 'Al pagal ke ni esta supra. Al vivral ko al re-pagal ni esta pagal de obra.'] }),
    Qk.money('paid', ['本年度已经缴纳的个人所得税', 'Al Fiskalkolval de obra ke ena kavo paga en ta kavora'], ['已缴税款', 'Fiskal ke ena kavo paga'], { hint: ['提前缴给税务所的税款。没有就填 0。', 'Al fiskal ke ena kavo paga ante al dekral. Si ni un, skrida 0.'] }),
    { id: 'back', kind: 'radio', n: ['如果有应退税款，您希望怎样领取？', 'Si vira devu re-dovo pagal vi ena, kve ena volenu prena olu?'], short: ['退税方式', 'Re-pagal'], when: (a, c) => it(a, c).bal < 0, opts: [['bank', ['转入我在银行营业所的账户', 'Vi tev numer en al trezora']], ['post', ['邮政汇款到我的地址', 'Tra al Skrimos vi tev mela']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.ok(),
  ],
  notes: (a, c) => {
    const r = it(a, c), o = [];
    o.push([`收入合计 ${pounds(r.inc)} 镑，按分段税率计算的个人所得税为 ${pounds(r.tax)} 镑${r.paid ? `，已缴 ${pounds(r.paid)} 镑` : ''}。${r.bal > 0 ? `应补缴 ${pounds(r.bal)} 镑。` : r.bal < 0 ? `应退还 ${pounds(-r.bal)} 镑。` : '无须缴税。'}`, `Tev pagal de obra esta ${pounds(r.inc)} pagals; al Fiskalkolval de obra esta ${pounds(r.tax)} pagals${r.paid ? `; ena kavo paga ${pounds(r.paid)} pagals` : ''}. ${r.bal > 0 ? `Ena devu paga ${pounds(r.bal)} pagals mora.` : r.bal < 0 ? `Vira re-dovo ${pounds(-r.bal)} pagals vi ena.` : 'Ena ni devu paga un fiskal.'}`]);
    const parts = []; let lo = 0; for (const [hi, rt] of BANDS) { if (r.inc > lo && rt) parts.push([Math.min(r.inc, hi) - lo, rt]); lo = hi; }
    if (parts.length) o.push([`计算：${parts.map(([v, rt]) => `${pounds(v)} 镑 × ${Math.round(rt * 100)}%`).join(' + ')}。前 12000 镑不缴税。`, `Al kalkulal: ${parts.map(([v, rt]) => `${pounds(v)} pagals × ${Math.round(rt * 100)}%`).join(' + ')}. Al 12000 pagals primik ni avra fiskal.`]);
    if (r.late) o.push([`已经超过申报截止日期 ${r.late} 日。逾期每日加收应缴税款的千分之一，现在约 ${pounds(r.pen)} 镑。`, `Ena skrida ${r.late} kanas posta al limta. En al soma kana, ena paga mora un de mil partas de al fiskal; takana esta preste ${pounds(r.pen)} pagals.`]);
    if (Number(a.year) === yNow(c)) o.push(['这个财政年度还没有结束。年度结束后税务所才会核定；年底以前收入有变化的，请提交更正。', 'Ta kavora de fiskal ni kavo fina. Al ofra de fiskal dekra sola posta al fina; si tev pagal kamba ante al fina, dovo un tabra re-skridit.']);
    return o;
  },
  code: [yearCode, ...balCode(it), { id: 'corr', lab: ['更正申报', 'Re-skrida'] }],
  local: ['name', 'sin'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['核对中', 'Vira kasta miri olu'], ['已核定', 'Vira kavo dekra al fiskal']],
  done: ['已核定', 'Vira kavo dekra al fiskal'],
  flow: (q, H, c) => {
    const y = Y0 + q.v.year, end = dl(c, y + 1, 1, 1), amt = q.v.amt;
    H.accept(q.v.corr === 'yes' ? ['已受理您的更正申报。核定以更正后的为准。', 'Vira kavo aksepa tev tabra re-skridit; vira dekra ko olu.'] : ['税务所已受理您的个人所得税申报。', 'Al ofra de fiskal kavo aksepa tev tabra de Fiskalkolval de obra.']);
    let d = H.d0;
    if (d < end) { d = H.W(end - 1, 1); H.step(d, ['财政年度已经结束，开始核对。', 'Al kavora de fiskal kavo fina; vira kasta miri tev tabra.']); }
    else d = H.step(H.W(d, 2), ['开始核对：与用人单位的年度工资报告逐项比对。', 'Vira kasta miri tev tabra ko al tormas de pagal ke al obrakorpas kavo dovo.']);
    let len = 8 + H.r(5, 30);
    if (H.r(3, 9) === 0) { const k = H.ask(H.W(d, 4), ['需要补充材料：请在 13 日内补交经营收支或出租收支的记录。', 'Vira devu mora tormas: ante 13 kanas, dovo al tormas de al pagal ko al kostas de tev merkatal o de tev domras.']); H.got(H.W(k, 3 + H.r(7, 6))); len += 8; }
    const adj = q.v.side !== 'ref' && H.r(11, 13) === 0 ? 10 * (1 + H.r(13, 40)) : 0;
    const dec = H.W(d, Math.min(len, 50)), pay = H.W(dec, 26);
    const due = q.v.side === 'due' || adj;
    if (q.v.side === 'ref') {
      H.done(dec, [`核定通知已寄出：应退还您 ${pounds(amt)} 镑，13 日内退回。`, `Vira kavo dovo al dekral: vira re-dovo ${pounds(amt)} pagals vi ena ante 13 kanas.`]);
      H.step(H.W(dec, 5 + H.r(9, 8)), [`${pounds(amt)} 镑已退回。`, `Vira kavo re-dovo ${pounds(amt)} pagals.`], 11);
    } else if (due) {
      const tot = (q.v.side === 'due' ? amt : 0) + adj;
      H.done(dec, [`核定通知已寄出：应补缴 ${pounds(tot)} 镑${adj ? `（比您申报的多 ${pounds(adj)} 镑，原因见核定通知）` : ''}，请在 26 日内缴纳。对核定不服的，可以在 26 日内申请复核。`, `Vira kavo dovo al dekral: ena devu paga ${pounds(tot)} pagals${adj ? ` (${pounds(adj)} pagals mora pra kve ena kavo skrida; al kvelo esta en al dekral)` : ''} ante 26 kanas. Si ena ni aksepa al dekral, ena povu prevalo un re-reviza ante 26 kanas.`]);
      return { pay, tot, adj };
    } else H.done(dec, ['核定通知已寄出：本年度无须缴税。', 'Vira kavo dovo al dekral: ena ni devu paga un fiskal en ta kavora.']);
    return { pay, tot: 0, adj };
  },
  facts: (q, J, c, mine) => {
    const o = [], r = mine?.a ? it(mine.a, { ...c, now: { day: q.day0 } }) : null;
    if (r) o.push([['收入合计', 'Al pagal soma'], c.bi(money(r.inc))], [['计算的税额', 'Al fiskal'], c.bi(money(r.tax))]);
    if (q.v.late && q.v.side === 'due') o.push([['逾期加收', 'Pagal posta al limta'], c.bi(money(Math.round(q.v.amt * q.v.late / 1000)))]);
    if (J.tot && isFinite(J.dec) && J.dec <= c.now.day) o.push([['缴纳期限', 'Limta de paga'], c.bi(c.T(J.pay))], [['缴款编号', 'Numer de paga'], `<b>${q.ref}</b>`]);
    return o;
  },
  certBtn: ['打印核定通知', 'Fara un torma de al dekral'],
  cert: (q, J, c, mine) => ({
    title: ['个人所得税核定通知', 'Dekral de Fiskalkolval de obra'], no: q.ref,
    rows: [[['纳税人', 'Kina'], mine?.name ? c.esc(mine.name) : `<span class="mu">${c.bi(['（姓名只在申报人自己的设备上显示）', '(Al namra esta sola su al mekana de al kina)'])}</span>`], [['财政年度', 'Kavora de fiskal'], c.bi([`AG ${Y0 + q.v.year} 年度`, `Al kavora ${Y0 + q.v.year}`])],
      [['核定结果', 'Al dekral'], c.bi(q.v.side === 'ref' ? [`应退还 ${pounds(q.v.amt)} 镑`, `Vira re-dovo ${pounds(q.v.amt)} pagals`] : J.tot ? [`应补缴 ${pounds(J.tot)} 镑`, `Ena devu paga ${pounds(J.tot)} pagals`] : ['无须缴税', 'Ni un fiskal'])],
      ...(J.tot ? [[['缴纳期限', 'Limta de paga'], c.bi(c.T(J.pay))], [['缴纳方式', 'Kve ena paga'], c.bi(['在任何银行营业所或邮局缴纳，注明缴款编号', 'En al soma trezora o al Skrimos; skrida al numer de paga'])]] : [])],
    foot: ['对核定不服的，可以在收到本通知后 26 日内申请复核。', 'Si ena ni aksepa ta dekral, ena povu prevalo un re-reviza ante 26 kanas posta ena prena olu.'],
  }),
});

/* ---------- 申请社会保险账号 ---------- */
const AR = Object.keys(AREA);
const KN = kit({
  id: 'insurance-number', dept: 'fis', prefix: 'KN', org: ORG, at: ['财政、劳动与经济部社会保险处', 'Al ofra de kordnumras, Fiskobramerkatofra'],
  n: ['申请社会保险账号', 'Prevalo un kordnumra'], x: ['领取基本生活保障、纳税、看病都要用', 'Por al vivral, al fiskal ko al medikal'],
  start: {
    p: [['社会保险账号是两个字母加六位数字，终身不变。领取基本生活保障、申报纳税、在国民保健署看病都要用它。', 'Al kordnumra esta dov skrimos ko seka numras; olu ni kamba en tev soma vivra. Ena devu avra olu por al vivral, al fiskal ko al medikal.'],
      ['在阿特利尔出生的公民，登记出生时已经自动分配。以下几种情况需要申请：持工作或学习签证来阿特利尔居住的外国人；在国外出生、从未有过账号的公民；账号记录在战争中遗失的人；找不到自己账号的人。', 'Al sivilons ke kavo naksa en Ataliar prena olu ven vira registra sev naksal. Ena devu prevalo si: ena esta un kina de lo tara ko un entratorma de obra o de skolra; ena esta sivilon ke kavo naksa en lo tara ko ni kavo avra un; tev registral kavo perda en al belgal; o ena kavo perda tev numer.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['办理时间', 'Kara'], ['一般 13 日', 'Preste 13 kanas']], [['结果', 'Resulti'], ['账号通知书按法定专递寄出', 'Al numer trava vi ena tra al Skrimos']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'why', kind: 'radio', n: ['您为什么需要申请？', 'Por kvelo ena prevalo?'], short: ['申请原因', 'Kvelo'], opts: [['visa', ['我持工作或学习签证来阿特利尔居住', 'Ena perma en Ataliar ko un entratorma de obra o de skolra']], ['abroad', ['我是在国外出生的公民，从未有过账号', 'Ena esta sivilon ke kavo naksa en lo tara, ko ni kavo avra un numer']], ['lost', ['我的账号记录在战争中遗失', 'Tev registral kavo perda en al belgal']], ['forgot', ['我有账号，但找不到了', 'Ena avra un numer, mi ena kavo perda olu']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'visa', kind: 'text', n: ['您的电子签证号', 'Al numer de tev entratorma'], short: ['电子签证号', 'Numer de entratorma'], when: (a) => a.why === 'visa', hint: ['ATV 加七位数字，写在电子签证上。', 'ATV ko norva numras, su tev entratorma.'], empty: ['请填写电子签证号。', 'Skrida al numer, len.'], valid: (v) => /^ATV\s*\d{7}$/i.test(v) ? null : ['电子签证号是 ATV 加七位数字。', 'Al numer esta ATV ko 7 numras.'] },
    Qk.name(), { id: 'born', kind: 'number', n: ['您是哪一年出生的？', 'En kve kavora ena kavo naksa?'], short: ['出生年份', 'Kavora de naksal'], empty: ['请填写出生年份。', 'Skrida al kavora, len.'], valid: (v, a, c) => { const y = yNow(c); return v < y - 130 || v > y ? [`出生年份应在 ${y - 130} 到 ${y} 之间。`, `Al kavora devu esta de ${y - 130} vi ${y}.`] : null; } },
    Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'why' }, { id: 'area', lab: ['邮区', 'Postkoda'], opts: AR, labs: AR.map((k) => [`${k} ${AREA[k]}`, k]), of: (a) => String(a.post).trim().slice(0, 2).toUpperCase() }],
  local: ['name', 'born'],
  done: ['账号已分配', 'Vira kavo dovo al kordnumra'],
  flow: (q, H) => {
    H.accept();
    let d = H.step(H.W(H.d0, 1), q.v.why === 'visa' ? ['正在向外事与外交部核对签证。', 'Vira miri al entratorma ko al Eksalofra.'] : ['正在向市议会登记处核对身份。', 'Vira miri tev registral ko al registralofra de al konsil de urba.']);
    let n = 5 + H.r(4, 8);
    if (q.v.why === 'lost' && H.r(6, 5) === 0) { const k = H.ask(H.W(d, 3), ['需要补充材料：登记处没有找到您的记录。请在 26 日内寄来两名证人的书面证明，或者任何能证明身份的旧证件。', 'Vira devu mora tormas: al registralofra ni kavo viski tev registral. Ante 26 kanas, dovo al pruvas skridit de dov kinas, o un velkarik torma ke parlo kve ena esta.']); H.got(H.W(k, 6 + H.r(9, 10))); n += 14; }
    const dec = H.W(d, n);
    H.done(dec, q.v.why === 'forgot' ? ['已找到您的账号。账号通知书已按法定专递寄出。', 'Vira kavo viski tev kordnumra. Al torma trava vi ena tra al Skrimos.'] : ['账号已分配，账号通知书已按法定专递寄出。', 'Vira kavo dovo tev kordnumra. Al torma trava vi ena tra al Skrimos.']);
    return { kn: `${q.v.area} ${String(H.h % 1000).padStart(3, '0')} ${String((H.h >>> 10) % 1000).padStart(3, '0')}` };
  },
  facts: (q, J, c, mine) => (isFinite(J.dec) && J.dec <= c.now.day && mine ? [[['社会保险账号', 'Kordnumra'], `<b>${J.kn}</b>`]] : []),
});

/* ---------- 申请延期申报 ---------- */
const TX = kit({
  id: 'tax-extension', dept: 'fis', prefix: 'TX', org: ORG, at: TAXO,
  n: ['申请延期申报个人所得税', 'Prevalo mora kara por skrida tev Fiskalkolval'], x: ['确有困难的，最长延期 52 日', 'Si ena avra un kvelo verdik; ni mora pra 52 kanas'],
  start: {
    p: [['确有困难、不能在 4 月 5 日前申报的，可以在截止日期以前申请延期，最长 52 日。获准延期的，延期内申报不加收滞纳金。', 'Si ena avra un kvelo verdik ke ena ni povu skrida ante 5 de Keskama, ena povu prevalo mora kara ante al limta, ni mora pra 52 kanas. Si vira aproba olu, ena ni paga mora en ta kara.'],
      ['截止日期以后不能再申请延期。', 'Posta al limta, ena ni povu prevalo mora kara.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['答复', 'Respo'], ['5 个办公日内', 'Ante 5 kanas de obra']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { ...yearQ(), opts: (a, c) => { const y = yNow(c), o = []; for (const k of [y, y - 1]) if (k >= Y0 && c.now.day <= dl(c, k + 1, 4, 5)) o.push([k, [`AG ${k} 年度（截止 AG ${k + 1} 年 4 月 5 日）`, `Al kavora ${k} (limta: 5 de Keskama, ${k + 1})`]]); return o.length ? o : [[0, ['没有可以申请延期的年度', 'Ni un kavora']]]; }, valid: (v) => Number(v) >= Y0 ? null : ['截止日期已过，不能再申请延期。', 'Al limta kavo pasa; ena ni povu prevalo mora kara.'] },
    Qk.name(), Qk.sin(),
    { id: 'why', kind: 'radio', n: ['您不能按期申报的原因', 'Por kvelo ena ni povu skrida ante al limta?'], short: ['原因', 'Kvelo'], opts: [['ill', ['本人或家人患重病、住院', 'Ena o tev dorva avra un malte grava']], ['disaster', ['红色预警、暴风雪或停电', 'Un preklamal ruda, un nevoratorva o un elektromerkal']], ['records', ['收入凭证遗失或用人单位迟迟未给', 'Al tormas de tev pagal kavo perda, o al obrakorpa ni kavo dovo olus']], ['away', ['在荒野或国外，无法联系', 'Ena esta en vildra o en lo tara']], ['other', ['其他原因', 'Altrik kvelo']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'days', kind: 'number', n: ['您需要延期多少天？', 'Ena volenu mora kve numra de kanas?'], short: ['延期天数', 'Kanas'], unit: ['日', 'kanas'], hint: ['最长 52 日。', 'Ni mora pra 52 kanas.'], empty: ['请填写天数。', 'Skrida al kanas, len.'], valid: (v) => v < 1 || v > 52 ? ['延期天数在 1 到 52 日之间。', 'De 1 vi 52 kanas.'] : null },
    { id: 'more', kind: 'textarea', n: ['请简单说明情况', 'Skrida kve kavo fara'], short: ['说明', 'Kve kavo fara'], optional: true, hint: ['可以不填。', 'Ena povu ni skrida.'] },
    Qk.ok(),
  ],
  code: [yearCode, { id: 'why' }, { id: 'days', lab: ['延期天数', 'Kanas'], max: 53, fmt: (k) => [`${k} 日`, `${k} kanas`] }],
  local: ['name', 'more'],
  done: ['延期已批准', 'Vira kavo aproba al kara mora'], no: ['延期未获批准', 'Vira ni kavo aproba al kara mora'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核中', 'Vira kasta reviza olu'], ['已决定', 'Vira kavo dekra']],
  flow: (q, H, c) => {
    H.accept(); const d = H.step(H.W(H.d0, 1), GEN_START), y = Y0 + q.v.year, nd = dl(c, y + 1, 4, 5) + q.v.days;
    const dec = H.W(d, 1 + H.r(4, 4));
    if (q.v.why === 'other' && H.r(7, 4) === 0) H.no(dec, ['延期未获批准：说明的情况不足以认定确有困难。请在原截止日期前申报。', 'Vira ni aproba al kara mora: kve ena kavo skrida ni parlo ke ena avra un kvelo verdik. Skrida tev Fiskalkolval ante al limta.']);
    else H.done(dec, [`延期已批准。新的截止日期是 ${c.T(nd)[0]}。`, `Vira kavo aproba al kara mora. Al limta rezik esta ${c.T(nd)[1]}.`]);
    return { nd };
  },
  facts: (q, J, c) => (J.ok && isFinite(J.dec) && J.dec <= c.now.day ? [[['新的截止日期', 'Limta rezik'], c.bi(c.T(J.nd))]] : []),
});

/* ---------- 申请分期缴纳税款 ---------- */
const PLAN = ['2', '3', '6', '12'];
const TP = kit({
  id: 'tax-instalments', dept: 'fis', prefix: 'TP', org: ORG, at: TAXO,
  n: ['申请分期缴纳税款', 'Prevalo ke ena paga al fiskal en partas'], x: ['一次缴清有困难的', 'Si ena ni povu paga al soma fiskal en un kara'],
  start: {
    p: [['收到核定通知后一次缴清有困难的，可以在缴纳期限以前申请分 2、3、6 或 12 个月缴纳。获准分期的，按计划缴纳不加收滞纳金。', 'Si ena ni povu paga al soma fiskal ante al limta de al dekral, ena povu prevalo ke ena paga olu en 2, 3, 6 o 12 kamas. Si vira aproba olu, ko ena paga ko al plana, ena ni paga mora.'],
      ['每期在当月 26 日以前缴纳。错过一期的，税务所会书面提醒；连续错过两期的，分期计划终止，余额须一次缴清。', 'Ena paga al soma parta ante 26 de al kama. Si ena ni paga un parta, al ofra de fiskal skrida vi ena; si ena ni paga dov partas, al plana fina, ko ena devu paga al soma pagal fina.']],
    kv: [[['需要准备', 'Ena devu avra'], ['核定通知上的缴款编号、每月收支情况', 'Al numer de paga de al dekral, ko tev pagal ko tev kostas en al kama']], [['费用', 'Kosta'], ['免费', 'Sina kosta']], [['答复', 'Respo'], ['13 日内', 'Ante 13 kanas']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'ref', kind: 'text', n: ['核定通知上的缴款编号', 'Al numer de paga en al dekral'], short: ['缴款编号', 'Numer de paga'], hint: ['个人所得税以 IT 开头，企业所得税以 CT 开头。', 'Al numer de al Fiskalkolval de obra esta IT ko numras; al numer de al fiskal de merkorpas esta CT ko numras.'], empty: ['请填写缴款编号。', 'Skrida al numer, len.'], valid: (v) => /^(IT|CT)\s*[\d\s]{8,}$/i.test(v.trim()) ? null : ['缴款编号以 IT 或 CT 开头，后面是数字。', 'Al numer esta IT o CT ko numras.'] },
    Qk.name(),
    Qk.money('owed', ['应缴的税款', 'Al fiskal ke ena devu paga'], ['应缴税款', 'Fiskal'], { valid: (v) => v < 200 ? ['200 镑以下的税款请一次缴清。', 'Si al fiskal esta lev pra 200 pagals, paga olu en un kara.'] : v > 999990 ? ['金额太大，请联系税务所。', 'Parlo ko al ofra de fiskal, len.'] : null }),
    { id: 'months', kind: 'radio', n: ['您希望分几个月缴纳？', 'En kve numra de kamas?'], short: ['分期', 'Partas'], opts: PLAN.map((k) => [k, [`${k} 个月`, `${k} kamas`]]), empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'why', kind: 'radio', n: ['一次缴清有什么困难？', 'Por kvelo ena ni povu paga en un kara?'], short: ['原因', 'Kvelo'], opts: [['income', ['收入减少或失去工作', 'Tev pagal kavo devra lev, o ena kavo perda tev obra']], ['firm', ['经营困难', 'Tev merkatal avra un kvelo grava']], ['ill', ['重病或家庭变故', 'Un malte grava o un kvelo en tev dorva']], ['disaster', ['暴风雪或停电造成损失', 'Un nevoratorva o un elektromerkal kavo brisa tev materlas']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.ok(),
  ],
  code: [{ id: 'amt', lab: ['应缴税款', 'Fiskal'], max: 100000, of: (a) => Math.round(a.owed / 10), fmt: (k) => money(k * 10) }, { id: 'months' }, { id: 'why' }],
  local: ['ref', 'name'],
  done: ['分期计划已批准', 'Vira kavo aproba al plana'], no: ['分期未获批准', 'Vira ni kavo aproba al plana'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核中', 'Vira kasta reviza olu'], ['已决定', 'Vira kavo dekra']],
  flow: (q, H) => {
    H.accept(); const d = H.step(H.W(H.d0, 1), GEN_START), dec = H.W(d, 3 + H.r(4, 7)), m = +q.v.months;
    if (m === 12 && q.v.amt * 10 < 3000 && H.r(6, 2) === 0) H.no(dec, ['12 个月的分期只适用于 3000 镑以上的税款。税务所建议分 6 个月，您可以重新申请。', 'Al plana de 12 kamas esta sola por al fiskal supra 3000 pagals. Prevalo re ko 6 kamas, len.']);
    else H.done(dec, [`分期计划已批准：分 ${m} 个月，每月 ${pounds(Math.ceil(q.v.amt * 10 / m))} 镑，每月 26 日以前缴纳。`, `Vira kavo aproba al plana: ${m} kamas, ${pounds(Math.ceil(q.v.amt * 10 / m))} pagals en al soma kama, ante 26 de al kama.`]);
  },
  certBtn: ['打印分期计划', 'Fara un torma de al plana'],
  cert: (q, J, c) => {
    const m = +q.v.months, per = Math.ceil(q.v.amt * 10 / m), d = c.E.dayToDate(J.dec), rows = [];
    for (let k = 1; k <= m; k++) { const mm = (d.m + k - 1) % 12 + 1, yy = d.y + Math.floor((d.m + k - 1) / 12); rows.push([[`第 ${k} 期`, `Parta ${k}`], c.bi([`AG ${yy} 年 ${mm} 月 26 日前 · ${pounds(k === m ? q.v.amt * 10 - per * (m - 1) : per)} 镑`, `Ante 26/${mm}/${yy}: ${pounds(k === m ? q.v.amt * 10 - per * (m - 1) : per)} pagals`])]); }
    return { title: ['税款分期缴纳计划', 'Plana de paga al fiskal en partas'], no: q.ref, rows: [[['应缴税款', 'Fiskal'], c.bi(money(q.v.amt * 10))], ...rows], foot: ['连续错过两期的，分期计划终止，余额须一次缴清。', 'Si ena ni paga dov partas, al plana fina, ko ena devu paga al soma pagal fina.'] };
  },
});

/* ---------- 申请复核税款核定 ---------- */
const TR = kit({
  id: 'tax-review', dept: 'fis', prefix: 'TR', org: ORG, at: ['联邦税务署复核处', 'Al ofra de re-reviza, Ofra de fiskal'],
  n: ['申请复核税款核定', 'Prevalo un re-reviza de tev fiskal'], x: ['对核定通知不服的，26 日内申请', 'Si ena ni aksepa al dekral; ante 26 kanas'],
  start: {
    p: [['对税务所的核定不服的，可以在收到核定通知后 26 日内申请复核。复核由联邦税务署另一组人员办理，不由原来核定的人员办理。', 'Si ena ni aksepa al dekral de al ofra de fiskal, ena povu prevalo un re-reviza ante 26 kanas posta ena prena olu. Altrik kinas de al Ofra de fiskal fara al re-reviza, ni al kinas ke kavo dekra.'],
      ['复核期间，有争议的那部分税款可以暂缓缴纳；没有争议的部分照常缴纳。对复核结果仍然不服的，可以向法院起诉。', 'Ven vira kasta re-reviza, ena povu paga al parta ke ena ni aksepa posta; paga al altrik parta ante al limta. Si ena ni aksepa al resulti, ena povu dovo al kvelo vi al tribunal.']],
    kv: [[['期限', 'Limta'], ['收到核定通知后 26 日内', 'Ante 26 kanas posta ena prena al dekral']], [['费用', 'Kosta'], ['免费', 'Sina kosta']], [['答复', 'Respo'], ['一般 26 个办公日', 'Preste 26 kanas de obra']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'what', kind: 'radio', n: ['您要复核哪一项？', 'Kve ena volenu ke vira re-miri?'], short: ['复核事项', 'Kve'], opts: [['it', ['个人所得税核定', 'Al dekral de Fiskalkolval de obra']], ['ct', ['企业所得税核定', 'Al dekral de al fiskal de merkorpas']], ['pen', ['逾期加收的金额', 'Al pagal posta al limta']], ['plan', ['分期缴纳申请被拒', 'Vira ni kavo aproba al plana de partas']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'ref', kind: 'text', n: ['核定通知上的编号', 'Al numer en al dekral'], short: ['原编号', 'Numer'], empty: ['请填写编号。', 'Skrida al numer, len.'], valid: (v) => /^(IT|CT|TP)\s*[\d\s]{8,}$/i.test(v.trim()) ? null : ['编号以 IT、CT 或 TP 开头，后面是数字。', 'Al numer de al dekral o de al plana esta skridit su olu.'] },
    { id: 'got', kind: 'date', n: ['您哪一天收到核定通知？', 'En kve kana ena kavo prena al dekral?'], short: ['收到日期', 'Kana'], valid: (v, a, c) => { const d = c.now.day - c.E.dateToDay(v[0], v[1], v[2]); return d < 0 ? ['日期不能晚于今天。', 'Al kana ni povu esta posta takana.'] : d > 26 ? ['收到核定通知已经超过 26 日，不能再申请复核。您可以向法院起诉。', 'Ena kavo prena al dekral mora pra 26 kanas ante; ena ni povu prevalo un re-reviza. Ena povu dovo al kvelo vi al tribunal.'] : null; } },
    Qk.money('disp', ['有争议的金额', 'Al pagal ke ena ni aksepa'], ['争议金额', 'Pagal'], { hint: ['您认为多算了的部分。', 'Al parta ke ena parlo ke esta ni verdik.'] }),
    { id: 'why', kind: 'textarea', n: ['您为什么认为核定不对？', 'Por kvelo ena parlo ke al dekral ni esta verdik?'], short: ['理由', 'Kvelo'], hint: ['写清哪一项算错了，应该是多少，有什么凭证。凭证请按法定专递寄给复核处，信封上写本申请的参考编号。', 'Skrida kve ni esta verdik, kve olu devu esta, ko kve tormas ena avra. Dovo al tormas vi al ofra de re-reviza tra al Skrimos, ko skrida al numer de ta prevalal su al skrimo.'], empty: ['请写明理由。', 'Skrida al kvelo, len.'], valid: (v) => v.length < 10 ? ['请写得具体一些。', 'Skrida mora, len.'] : null },
    Qk.name(), Qk.ok(),
  ],
  code: [{ id: 'what' }, { id: 'amt', lab: ['争议金额', 'Pagal'], max: 100000, of: (a) => Math.round(a.disp / 10), fmt: (k) => money(k * 10) }],
  local: ['ref', 'why', 'name'],
  done: ['已变更核定', 'Vira kavo kamba al dekral'], no: ['维持原核定', 'Al dekral ni kamba'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['复核中', 'Vira kasta re-miri olu'], ['已决定', 'Vira kavo dekra']],
  flow: (q, H) => {
    H.accept(['复核处已受理您的复核申请。有争议的税款在复核期间暂缓缴纳。', 'Al ofra de re-reviza kavo aksepa tev prevalal. Ena paga al pagal ke ena ni aksepa posta al re-reviza.']);
    let d = H.step(H.W(H.d0, 2), ['已调取原核定的全部材料，开始复核。', 'Vira kavo prena al soma tormas de al dekral; vira kasta re-miri olu.']);
    if (H.r(5, 4) === 0) { const k = H.ask(H.W(d, 6), ['需要补充材料：请在 13 日内寄来您在申请中提到的凭证。', 'Vira devu mora tormas: ante 13 kanas, dovo al tormas ke ena kavo skrida en tev prevalal.']); d = H.got(H.W(k, 5 + H.r(8, 7))); }
    const dec = H.W(d, 14 + H.r(9, 12)), r = H.r(12, 10), a = q.v.amt * 10;
    if (r < 4) H.no(dec, ['复核结果：维持原核定。理由见复核决定书。您可以在 52 日内向法院起诉。', 'Al resulti: al dekral ni kamba. Al kvelo esta en al torma de al resulti. Ante 52 kanas, ena povu dovo al kvelo vi al tribunal.']);
    else if (r < 8) H.done(dec, [`复核结果：部分变更，核减 ${pounds(Math.round(a * (.3 + H.r(16, 5) / 10) / 10) * 10)} 镑。新的核定通知随复核决定书寄出。`, `Al resulti: vira kamba un parta; al fiskal devra lev ko ${pounds(Math.round(a * (.3 + H.r(16, 5) / 10) / 10) * 10)} pagals. Al dekral rezik trava vi ena ko al torma de al resulti.`]);
    else H.done(dec, [`复核结果：撤销原核定中有争议的 ${pounds(a)} 镑。`, `Al resulti: vira desvalga al ${pounds(a)} pagals de al dekral ke ena ni kavo aksepa.`]);
  },
});

/* ---------- 企业所得税申报 ---------- */
const ct = (a, c) => {
  const p = Math.max(0, (Number(a.rev) || 0) - (Number(a.cost) || 0) - (Number(a.loss) || 0)), tax = firmTax(p), paid = Number(a.paid) || 0;
  const late = Math.max(0, Math.min(311, c.now.day - dl(c, Number(a.year) + 1, 6, 26)));
  return { p, tax, paid, bal: tax - paid, late };
};
const CT = kit({
  id: 'company-tax', dept: 'fis', prefix: 'CT', org: ORG, at: TAXO,
  n: ['企业所得税申报', 'Skrida al fiskal de tev merkorpa'], x: ['登记过的企业，次年 6 月 26 日前申报', 'Por al merkorpas en al registral; ante 26 de Sekkama'],
  start: {
    p: [['在企业登记处登记过的企业，在每个财政年度结束后申报企业所得税，截止日期是次年 6 月 26 日。个人经营者的经营所得不在这里申报，填在个人所得税申报表里。', 'Al merkorpas ke esta en al registral de merkorpas skrida al fiskal de sev merkorpa posta al fina de al kavora de fiskal, ante 26 de Sekkama de al kavora posta. Si ena fara un merkatal sola, skrida tev pagal en tev tabra de Fiskalkolval de obra.'],
      ['企业所得税按年度利润分段计算：前 50000 镑 15%，超出的部分 25%。利润是营业收入减去可扣除的成本，以前年度的亏损可以结转扣除。', 'Vira dekra al fiskal de merkorpas ko al pagal pleniv de al kavora: al 50000 pagals primik 15%, ko al pagal fina 25%. Al pagal pleniv esta al pagal de al merkatal subtra al kostas; al perda de al kavoras ante povu ver minus.']],
    kv: [[['需要准备', 'Ena devu avra'], ['企业登记号、年度收支账目', 'Al numer de tev merkorpa, ko al tormas de al pagal ko al kostas']], [['截止', 'Limta'], ['次年 6 月 26 日', '26 de Sekkama de al kavora posta']], [['逾期', 'Posta al limta'], ['每日加收应缴税款的千分之一', 'Un de mil partas de al fiskal en al soma kana']]],
  },
  declare: ['提交即表示企业负责人确认以上数字真实、完整。', 'Si ena dovo ta tabra, al kina responsiv de al merkorpa parlo ke al numras esta verdik ko soma.'],
  q: [
    yearQ(),
    { id: 'firm', kind: 'text', n: ['企业名称', 'Al namra de al merkorpa'], short: ['企业名称', 'Merkorpa'], empty: ['请填写企业名称。', 'Skrida al namra, len.'] },
    { id: 'reg', kind: 'text', n: ['企业登记号', 'Al numer de al merkorpa'], short: ['企业登记号', 'Numer'], hint: ['写在企业登记证上，例如 MK-SY-204817。', 'Su al torma de registral, komo MK-SY-204817.'], empty: ['请填写企业登记号。', 'Skrida al numer, len.'], valid: (v) => /^MK-?[A-Z]{2}-?\d{6}$/i.test(v.trim()) ? null : ['企业登记号的格式是 MK-两个字母-六位数字。', 'Al forma esta MK, dov skrimos, ko seka numras.'] },
    Qk.money('rev', ['年度营业收入', 'Al pagal de al merkatal en al kavora'], ['营业收入', 'Pagal']),
    Qk.money('cost', ['可扣除的成本', 'Al kostas'], ['成本', 'Kostas'], { hint: ['工资、原料、租金、能源、折旧等经营必需的支出。', 'Al pagal de obra, al materlas, al domras, al elektra, al termoservo ko al altrik kostas ke al merkatal devu avra.'] }),
    Qk.money('loss', ['以前年度结转的亏损', 'Al perda de al kavoras ante'], ['结转亏损', 'Perda'], { hint: ['没有就填 0。', 'Si ni un, skrida 0.'] }),
    Qk.money('paid', ['本年度已预缴的企业所得税', 'Al fiskal ke al merkorpa kavo paga'], ['已缴税款', 'Fiskal ke ena kavo paga']),
    Qk.ok(),
  ],
  notes: (a, c) => {
    const r = ct(a, c), o = [[`利润 ${pounds(r.p)} 镑，企业所得税 ${pounds(r.tax)} 镑${r.paid ? `，已预缴 ${pounds(r.paid)} 镑` : ''}。${r.bal > 0 ? `应补缴 ${pounds(r.bal)} 镑。` : r.bal < 0 ? `应退还 ${pounds(-r.bal)} 镑。` : '无须缴税。'}`, `Al pagal pleniv esta ${pounds(r.p)} pagals; al fiskal esta ${pounds(r.tax)} pagals${r.paid ? `; al merkorpa kavo paga ${pounds(r.paid)} pagals` : ''}. ${r.bal > 0 ? `Al merkorpa devu paga ${pounds(r.bal)} pagals mora.` : r.bal < 0 ? `Vira re-dovo ${pounds(-r.bal)} pagals.` : 'Ni un fiskal.'}`]];
    if (Number(a.cost) + Number(a.loss) > Number(a.rev)) o.push(['成本和结转亏损超过了收入。本年度的亏损可以在以后年度结转扣除。', 'Al kostas ko al perda esta mora pra al pagal. Al perda de ta kavora povu ver subtra en al kavoras posta.']);
    if (r.late) o.push([`已经超过申报截止日期 ${r.late} 日，逾期每日加收应缴税款的千分之一。`, `Ena skrida ${r.late} kanas posta al limta; en al soma kana, al merkorpa paga mora un de mil partas de al fiskal.`]);
    return o;
  },
  code: [yearCode, ...balCode(ct)],
  local: ['firm', 'reg'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['核对中', 'Vira kasta miri olu'], ['已核定', 'Vira kavo dekra al fiskal']],
  done: ['已核定', 'Vira kavo dekra al fiskal'],
  flow: (q, H, c) => {
    const y = Y0 + q.v.year, end = dl(c, y + 1, 1, 1), amt = q.v.amt;
    H.accept(['税务所已受理企业所得税申报。', 'Al ofra de fiskal kavo aksepa al tabra de al merkorpa.']);
    let d = H.d0 < end ? H.step(H.W(end - 1, 1), ['财政年度已经结束，开始核对。', 'Al kavora de fiskal kavo fina; vira kasta miri al tabra.']) : H.step(H.W(H.d0, 2), ['开始核对账目。', 'Vira kasta miri al tormas de al merkorpa.']);
    if (H.r(4, 6) === 0) { const k = H.ask(H.W(d, 5), ['需要补充材料：请在 26 日内寄来成本明细和主要发票。', 'Vira devu mora tormas: ante 26 kanas, dovo al tormas de al kostas.']); d = H.got(H.W(k, 8 + H.r(9, 10))); }
    const dec = H.W(d, 15 + H.r(6, 30)), pay = H.W(dec, 26);
    if (q.v.side === 'due') { H.done(dec, [`核定通知已寄出：应补缴 ${pounds(amt)} 镑，请在 26 日内缴纳。`, `Vira kavo dovo al dekral: al merkorpa devu paga ${pounds(amt)} pagals ante 26 kanas.`]); return { pay, tot: amt }; }
    if (q.v.side === 'ref') { H.done(dec, [`核定通知已寄出：应退还 ${pounds(amt)} 镑，将转入企业账户。`, `Vira kavo dovo al dekral: vira re-dovo ${pounds(amt)} pagals vi al merkorpa.`]); return { tot: 0 }; }
    H.done(dec, ['核定通知已寄出：本年度无须缴税。', 'Vira kavo dovo al dekral: ni un fiskal en ta kavora.']); return { tot: 0 };
  },
  facts: (q, J, c) => (J.tot && isFinite(J.dec) && J.dec <= c.now.day ? [[['缴纳期限', 'Limta de paga'], c.bi(c.T(J.pay))], [['缴款编号', 'Numer de paga'], `<b>${q.ref}</b>`]] : []),
});

/* ---------- 用人单位年度工资报告 ---------- */
const PR = kit({
  id: 'payroll-report', dept: 'fis', prefix: 'PR', org: ORG, at: TAXO,
  n: ['用人单位年度工资报告', 'Al tormas de pagal de al obrakorpa'], x: ['雇人的单位，次年 1 月 13 日前报告', 'Por al obrakorpas; ante 13 de Unkama'],
  start: {
    p: [['雇用员工的单位，要在次年 1 月 13 日前向税务所报告上一年度付给每名员工的工资。税务所据此预填员工的个人所得税申报表，1 月寄给员工。', 'Al obrakorpas devu dovo vi al ofra de fiskal, ante 13 de Unkama, al pagal de obra ke olus kavo dovo vi al soma kina ke obra en al kavora ante. Ko ta, al ofra de fiskal skrida pre al tabras de al kinas ke obra, ko dovo olus en Unkama.'],
      ['这里报告合计数。逐人的明细表请按法定专递寄给税务所，信封上写本报告的参考编号。', 'Su ta mela, skrida al numras soma. Dovo al tabra de al soma kina ke obra vi al ofra de fiskal tra al Skrimos, ko skrida al numer de ta tabra su al skrimo.']],
    kv: [[['截止', 'Limta'], ['次年 1 月 13 日', '13 de Unkama de al kavora posta']], [['费用', 'Kosta'], ['免费', 'Sina kosta']]],
  },
  declare: ['提交即表示单位负责人确认以上数字真实、完整。', 'Si ena dovo ta tabra, al kina responsiv parlo ke al numras esta verdik ko soma.'],
  q: [
    yearQ(),
    { id: 'firm', kind: 'text', n: ['单位名称', 'Al namra de al obrakorpa'], short: ['单位名称', 'Obrakorpa'], empty: ['请填写单位名称。', 'Skrida al namra, len.'] },
    { id: 'staff', kind: 'number', n: ['本年度雇用过多少名员工？', 'Kve numra de kinas kavo obra en al obrakorpa?'], short: ['员工人数', 'Kinas ke obra'], unit: ['人', 'kinas'], empty: ['请填写人数。', 'Skrida al numra, len.'], valid: (v) => v < 1 || v > 99999 ? ['人数在 1 到 99999 之间。', 'De 1 vi 99999.'] : null },
    Qk.money('total', ['付出的工资总额', 'Al pagal de obra soma'], ['工资总额', 'Pagal soma'], { hint: ['税前，包括奖金和补贴。', 'Ante al fiskal, ko al pagals mora.'] }),
    Qk.ok(),
  ],
  code: [yearCode, { id: 'staff', lab: ['员工人数', 'Kinas ke obra'], max: 100000, fmt: (k) => [`${k} 人`, `${k} kinas`] }, { id: 'total', lab: ['工资总额（千镑）', 'Pagal soma'], max: 1000000, of: (a) => Math.round(a.total / 1000), fmt: (k) => money(k * 1000) }],
  local: ['firm'],
  done: ['已录入', 'Vira kavo registra olu'],
  flow: (q, H) => {
    H.accept(['税务所已收到年度工资报告。', 'Al ofra de fiskal kavo prena al tormas de pagal.']);
    const d = H.W(H.d0, 2 + H.r(4, 3));
    if (H.r(7, 8) === 0) { const k = H.ask(d, ['需要补充材料：还没有收到逐人明细表，请在 13 日内寄出。', 'Vira devu mora tormas: vira ni kavo prena al tabra de al soma kina ke obra. Dovo olu ante 13 kanas.']); H.got(H.W(k, 4 + H.r(9, 6))); H.done(H.W(k, 8 + H.r(9, 6)), ['已录入。税务所将据此预填员工的申报表。', 'Vira kavo registra al tormas; al ofra de fiskal skrida pre al tabras de al kinas ke obra.']); }
    else H.done(d, ['已录入。税务所将据此预填员工的申报表。', 'Vira kavo registra al tormas; al ofra de fiskal skrida pre al tabras de al kinas ke obra.']);
  },
});

/* ---------- 企业登记 ---------- */
const KIND = [['sole', ['个人经营', 'Merkatal de un kina']], ['part', ['合伙企业', 'Merkorpa de komras']], ['ltd', ['有限公司', 'Merkorpa de partas']], ['coop', ['合作社', 'Merkorpa de al kinas ke obra']]];
const BR = kit({
  id: 'business-register', dept: 'fis', prefix: 'BR', org: ORG, at: ['所在省企业登记处', 'Al ofra de merkorpas de tev kantra'],
  n: ['企业登记：设立、变更与注销', 'Registra tev merkorpa: forga, kamba o fina'], x: ['设立 50 镑，5 日办结', 'Forga: 50 pagals, 5 kanas'],
  start: {
    p: [['在阿特利尔从事经营活动，先在所在省的企业登记处登记。登记完成后，登记处会把信息转给税务所，不需要另外办理税务登记。', 'Si ena volenu fara un merkatal en Ataliar, registra olu primik en al ofra de merkorpas de tev kantra. Posta, al ofra dovo al tormas vi al ofra de fiskal; ena ni devu registra re.'],
      ['名称、负责人或营业场所变更的，应当在 26 日内办理变更登记。停止经营的，办理注销登记；注销前须结清税款。', 'Si al namra, al kina responsiv o al mela kamba, registra al kamba ante 26 kanas. Si ena fina al merkatal, registra al fina; ena devu paga al soma fiskal ante.']],
    kv: [[['费用', 'Kosta'], ['设立 50 镑；变更、注销免费', 'Forga: 50 pagals; kamba o fina: sina kosta']], [['办理时间', 'Kara'], ['5 日', '5 kanas']], [['需要准备', 'Ena devu avra'], ['章程、负责人身份证件、营业场所证明', 'Al leksmo de al merkorpa, al siviltorma de al kina responsiv, ko al pruva de al mela']]],
  },
  declare: ['提交即表示负责人确认以上回答真实。', 'Si ena dovo ta prevalal, al kina responsiv parlo ke al respos esta verdik.'],
  q: [
    { id: 'act', kind: 'radio', n: ['您要办理哪一项？', 'Kve ena volenu registra?'], short: ['办理事项', 'Kve'], opts: [['new', ['设立登记', 'Forga un merkorpa']], ['chg', ['变更登记', 'Kamba al registral']], ['end', ['注销登记', 'Fina al merkorpa']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'kind', kind: 'radio', n: ['企业类型', 'Kve forma de merkorpa?'], short: ['企业类型', 'Forma'], opts: KIND, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'firm', kind: 'text', n: ['企业名称', 'Al namra de al merkorpa'], short: ['企业名称', 'Merkorpa'], empty: ['请填写企业名称。', 'Skrida al namra, len.'] },
    { id: 'reg', kind: 'text', n: ['企业登记号', 'Al numer de al merkorpa'], short: ['企业登记号', 'Numer'], when: (a) => a.act !== 'new', empty: ['请填写企业登记号。', 'Skrida al numer, len.'], valid: (v) => /^MK-?[A-Z]{2}-?\d{6}$/i.test(v.trim()) ? null : ['企业登记号的格式是 MK-两个字母-六位数字。', 'Al forma esta MK, dov skrimos, ko seka numras.'] },
    { id: 'chg', kind: 'radio', n: ['变更什么？', 'Kve kamba?'], short: ['变更事项', 'Kamba'], when: (a) => a.act === 'chg', opts: [['name', ['名称', 'Al namra']], ['head', ['负责人', 'Al kina responsiv']], ['place', ['营业场所', 'Al mela']], ['trade', ['经营范围', 'Kve al merkorpa fara']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'trade', kind: 'radio', n: ['主要经营什么？', 'Kve al merkorpa fara?'], short: ['经营范围', 'Merkatal'], when: (a) => a.act === 'new', opts: [['food', ['食品生产、餐饮或销售', 'Al gara: fara olu o dovo olu']], ['shop', ['零售与批发', 'Dovo al materlas']], ['make', ['制造与建筑', 'Fara al materlas o al domras']], ['serv', ['服务与咨询', 'Servos']], ['move', ['运输与仓储', 'Trava ko perma al materlas']], ['wild', ['荒野向导、狩猎与采集', 'Al vera en vildra, al voltra, ko al prena en vildra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.post(), Qk.name(['负责人的姓名。只留在您的设备上。', 'Al namra de al kina responsiv. Olu perma sola su tev mekana.']), Qk.ok(),
  ],
  notes: (a) => {
    const o = [];
    if (a.act === 'new') o.push(['设立登记费 50 镑，登记证寄出时附缴费单，在任何银行营业所或邮局缴纳。', 'Al registral kosta 50 pagals. Al torma de paga trava vi ena ko al torma de registral; paga en al soma trezora o al Skrimos.']);
    if (a.trade === 'food') o.push(['经营食品的，开业后随时接受不预先通知的检查。规则见卫生、农业与环境部。', 'Si al merkorpa fara al gara, al Salvagriktarelofra povu miri olu en al soma kara, sina parlo ante.']);
    if (a.trade === 'wild') o.push(['在荒野带队、狩猎或采集，还需要内政与司法部的狩猎许可或卫生、农业与环境部的荒野登记。', 'Por al vera en vildra, al voltra o al prena en vildra, ena devu avra mora: al permital de voltra de al Sivilanordofra, o al registral de vildra de al Salvagriktarelofra.']);
    if (a.act === 'end') o.push(['注销前须结清所有税款。登记处会通知税务所做清算申报。', 'Ante ena fina al merkorpa, ena devu paga al soma fiskal. Al ofra de merkorpas parlo ko al ofra de fiskal.']);
    return o;
  },
  code: [{ id: 'act' }, { id: 'kind' }, { id: 'area', lab: ['邮区', 'Postkoda'], opts: AR, labs: AR.map((k) => [`${k} ${AREA[k]}`, k]), of: (a) => String(a.post).trim().slice(0, 2).toUpperCase() }, { id: 'food', lab: ['食品经营', 'Gara'], opts: ['no', 'yes'], labs: [['否', 'Ni'], ['是', 'Si']], of: (a) => a.trade === 'food' ? 'yes' : 'no', show: false }],
  local: ['firm', 'reg', 'name'],
  done: ['登记已办结', 'Vira kavo registra olu'], no: ['登记未获准', 'Vira ni kavo registra olu'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核中', 'Vira kasta reviza olu'], ['已办结', 'Vira kavo fina olu']],
  flow: (q, H) => {
    H.accept(); let d = H.step(H.W(H.d0, 1), GEN_START);
    if (q.v.act === 'new' && H.r(5, 12) === 0) { const k = H.ask(H.W(d, 1), ['需要补充材料：拟用的企业名称与已登记的企业重名，请在 13 日内另报一个名称。', 'Vira devu mora tormas: al namra esta egal ko al namra de un altrik merkorpa. Ante 13 kanas, dovo un altrik namra.']); d = H.got(H.W(k, 2 + H.r(8, 5))); }
    if (q.v.act === 'end') { d = H.step(H.W(d, 1), ['已通知税务所做清算申报。', 'Vira kavo parlo ko al ofra de fiskal.']); d = H.W(d, 13 + H.r(6, 13)); H.done(d, ['注销登记已办结，企业已从登记簿中删除。', 'Vira kavo registra al fina; al merkorpa ni esta en al registral mora.']); return {}; }
    const dec = H.W(d, 3 + H.r(7, 2));
    H.done(dec, q.v.act === 'new' ? ['设立登记已办结，企业登记证已按法定专递寄出。信息已转给税务所。', 'Vira kavo registra al merkorpa. Al torma de registral trava vi ena tra al Skrimos; al ofra de fiskal kavo prena al tormas.'] : ['变更登记已办结。', 'Vira kavo registra al kamba.']);
    if (q.v.act === 'new' && q.v.food === 'yes') H.step(H.W(dec, 1), ['已通知卫生、农业与环境部：本企业经营食品。', 'Vira kavo parlo ko al Salvagriktarelofra: ta merkorpa fara al gara.'], 14, ['卫生、农业与环境部', 'Salvagriktarelofra']);
    return { mk: `MK-${q.v.area}-${String(H.h % 1000000).padStart(6, '0')}` };
  },
  facts: (q, J, c) => (q.v.act === 'new' && J.ok && isFinite(J.dec) && J.dec <= c.now.day ? [[['企业登记号', 'Numer de al merkorpa'], `<b>${J.mk}</b>`], [['登记费', 'Kosta'], c.bi(money(50))]] : []),
  certBtn: ['打印企业登记证', 'Fara un torma de registral'],
  cert: (q, J, c, mine) => q.v.act !== 'new' ? { title: ['企业登记回执', 'Torma de registral'], no: q.ref, rows: [[['企业', 'Merkorpa'], mine?.a?.firm ? c.esc(mine.a.firm) : '—'], [['事项', 'Kve'], c.bi(q.v.act === 'chg' ? ['变更登记', 'Kamba'] : ['注销登记', 'Fina'])]] } : {
    title: ['企业登记证', 'Torma de registral de merkorpa'], no: J.mk,
    rows: [[['企业名称', 'Merkorpa'], mine?.a?.firm ? c.esc(mine.a.firm) : `<span class="mu">${c.bi(['（只在申请人自己的设备上显示）', '(Sola su al mekana de al kina)'])}</span>`], [['企业类型', 'Forma'], c.bi(KIND.find((k) => k[0] === q.v.kind)[1])], [['登记地', 'Mela'], c.bi([`${q.v.area} ${AREA[q.v.area] || ''}`, q.v.area])], [['企业登记号', 'Numer'], `<b>${J.mk}</b>`]],
    foot: ['名称、负责人或营业场所变更的，应当在 26 日内办理变更登记。', 'Si al namra, al kina responsiv o al mela kamba, registra al kamba ante 26 kanas.'],
  },
});

/* ---------- 申请劳动争议调解 ---------- */
const LD = kit({
  id: 'labour-mediation', dept: 'fis', prefix: 'LD', org: ORG, at: ['劳动争议处', 'Ofra de obra'],
  n: ['申请劳动争议调解', 'Prevalo ke al Ofra de obra parlo intra ena ko al obrakorpa'], x: ['工资、加班、解雇等争议，调解免费', 'Pagal, obra mora, perda de obra; sina kosta'],
  start: {
    p: [['和用人单位发生争议的，先书面向用人单位提出。13 日内没有得到答复，或者对答复不满意的，可以申请劳动争议处调解。调解免费。', 'Si ena avra un kvelo ko tev obrakorpa, skrida vi olu primik. Si olu ni respo ante 13 kanas, o ena ni aksepa al respo, ena povu prevalo ke al Ofra de obra parlo intra ena ko olu. Ta esta sina kosta.'],
      ['也可以不经调解，直接起诉。因为加入工会、怀孕、请病假或者在红色预警时不去上班而被解雇的，解雇无效。', 'Ena povu anke dovo al kvelo vi al tribunal sina ta. Si al obrakorpa kavo fina tev obra por ke ena entra en un ligal de obrors, esta gravida, avra un malte, o ni kavo venra en un preklamal ruda, al fina ni valgiv.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['一般需要', 'Kara'], ['26 日左右安排调解会', 'Preste 26 kanas']]],
  },
  declare: ['提交即表示您确认以上回答真实。劳动争议处会把申请内容告诉用人单位。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik. Al Ofra de obra parlo kve ena skrida vi al obrakorpa.'],
  stopAfter: ['wrote', 'wait'],
  stop: (a) => a.wrote === 'no' ? [['请先书面向用人单位提出', 'Skrida vi tev obrakorpa primik'], ['申请调解以前，要先把问题写成书面材料交给用人单位，并留下副本或邮政回执。', 'Ante ena prevalo, skrida al kvelo vi tev obrakorpa, ko perma un torma o al signmo de al Skrimos.'], ['13 日内没有答复的，再来申请。也可以直接起诉。', 'Si olu ni respo ante 13 kanas, venra re. Ena povu anke dovo al kvelo vi al tribunal.']] : a.wait === 'no' ? [['请先等用人单位答复', 'Al obrakorpa devu respo primik'], ['用人单位有 13 日答复。13 日内没有答复，或者答复不能解决问题的，再来申请。', 'Al obrakorpa avra 13 kanas por respo. Si olu ni respo, o al respo ni fina al kvelo, venra re.']] : null,
  q: [
    { id: 'issue', kind: 'radio', n: ['争议是关于什么的？', 'Kve esta al kvelo?'], short: ['争议事项', 'Kvelo'], opts: [['pay', ['工资没有按时足额支付', 'Al obrakorpa ni kavo paga al soma pagal']], ['over', ['加班或公共假期工资', 'Al obra mora o al obra en al kanas de festa']], ['fire', ['被解雇', 'Al obrakorpa kavo fina tev obra']], ['red', ['红色预警期间不去上班被扣工资', 'Al obrakorpa kavo prena tev pagal por ke ena ni kavo venra en un preklamal ruda']], ['leave', ['年假或病假', 'Al kanas de reposa o de malte']], ['safe', ['户外岗位的防护', 'Al korda en al obra en al vildra o al gorkas']], ['deal', ['没有书面合同', 'Ni un kontorma skridit']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('wrote', ['您已经书面向用人单位提出了吗？', 'Ena kavo skrida vi tev obrakorpa?'], ['已书面提出', 'Skridit']),
    { id: 'wait', kind: 'radio', n: ['用人单位答复了吗？', 'Tev obrakorpa kavo respo?'], short: ['用人单位答复', 'Respo'], when: (a) => a.wrote === 'yes', opts: [['none', ['超过 13 日没有答复', 'Ni kavo respo ante 13 kanas']], ['bad', ['答复了，但没有解决问题', 'Olu kavo respo, mi al kvelo perma']], ['no', ['还没到 13 日', 'Ni kavo pasa 13 kanas']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'firm', kind: 'text', n: ['用人单位名称', 'Al namra de tev obrakorpa'], short: ['用人单位', 'Obrakorpa'], empty: ['请填写名称。', 'Skrida al namra, len.'] },
    { id: 'what', kind: 'textarea', n: ['请说明发生了什么', 'Skrida kve kavo fara'], short: ['情况说明', 'Kve kavo fara'], hint: ['写清时间、金额和您希望的解决办法。', 'Skrida al kanas, al pagal, ko kve ena volenu.'], empty: ['请说明情况。', 'Skrida kve kavo fara, len.'] },
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'issue' }],
  local: ['firm', 'what', 'name'],
  done: ['调解达成协议', 'Ena ko al obrakorpa kavo aksepa un fina'], no: ['调解未达成协议', 'Ni un fina'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['调解中', 'Vira kasta parlo intra ena ko olu'], ['已结束', 'Vira kavo fina olu']],
  flow: (q, H, c) => {
    H.accept(['劳动争议处已受理您的调解申请。', 'Al Ofra de obra kavo aksepa tev prevalal.']);
    const d = H.step(H.W(H.d0, 2), ['已书面通知用人单位，并请其在 13 日内答复是否参加调解。', 'Vira kavo skrida vi al obrakorpa; olu devu respo ante 13 kanas si olu kiru venra.']);
    const r = H.r(5, 10);
    if (r === 0) { H.no(H.W(d, 13), ['用人单位拒绝参加调解，调解终止。您可以向法院起诉；劳动争议处可以提供本案的书面记录。', 'Al obrakorpa ni volenu venra; vira fina al parlal. Ena povu dovo al kvelo vi al tribunal; al Ofra de obra povu dovo al tormas de ta kvelo.']); return {}; }
    const m = H.W(d, 10 + H.r(7, 8));
    H.step(H.W(d, 6), [`调解会定在 ${c.T(m)[0]} ${10 + H.r(9, 6)} 时，地点是所在省劳动争议处。`, `Al parlal esta en ${c.T(m)[1]}, en al ${10 + H.r(9, 6)} kaora, en al Ofra de obra de tev kantra.`]);
    H.step(m, ['调解会已举行。', 'Al parlal kavo fara.'], 10 + H.r(9, 6) + 2);
    if (r < 7) H.done(H.W(m, 1 + H.r(11, 3)), q.v.issue === 'fire' ? ['双方达成协议：用人单位撤回解雇，或者按协议支付补偿。协议书已寄给双方。', 'Ena ko al obrakorpa kavo aksepa un fina. Al torma trava vi ena tra al Skrimos.'] : ['双方达成协议，用人单位同意在 13 日内补足款项。协议书已寄给双方。', 'Ena ko al obrakorpa kavo aksepa un fina: olu kiru paga ante 13 kanas. Al torma trava vi ena tra al Skrimos.']);
    else H.no(H.W(m, 1 + H.r(11, 3)), ['双方未达成协议，调解结束。您可以向法院起诉。', 'Ni un fina. Ena povu dovo al kvelo vi al tribunal.']);
    return { m };
  },
});

/* ---------- 基本生活保障：对发放提出异议 ---------- */
const BS = kit({
  id: 'support-objection', dept: 'fis', prefix: 'BS', org: ['市议会（基本生活保障）', 'Al konsil de urba (vivral)'],
  n: ['对基本生活保障的发放提出异议', 'Si al vivral ni esta verdik'], x: ['没收到、数量不对、搬家后没调整', 'Ni kavo prena olu, al numra ni esta verdik, o ni kamba posta ena kamba mela'],
  start: {
    p: [['基本生活保障每月第一日自动发放，不用申请。没有收到、数量不对，或者搬家、结婚、孩子出生后没有调整的，可以在这里提出异议，由所在地市议会处理。', 'Vira dovo al vivral en al kana primik de al soma kama; ena ni devu prevalo olu. Si ena ni kavo prena olu, si al numra ni esta verdik, o si olu ni kavo kamba posta ena kamba mela, mevra o avra un avika, skrida su ta mela; al konsil de urba fara olu.'],
      ['基本生活保障不得以任何政治、信仰或行为理由削减。有人以这类理由削减您的配额的，这是犯罪，选择最后一项，申请会同时转给国家监察委员会。', 'Ni un kina povu prena al vivral por sev parlal, sev anoda o sev fara. Si un kina fara ta, ta esta un nalnordal: dekra al respo posta, ko vira dovo tev prevalal anke vi al Konsil de Miral.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['处理', 'Kara'], ['一般 5 个办公日', 'Preste 5 kanas de obra']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'what', kind: 'radio', n: ['出了什么问题？', 'Kve esta al kvelo?'], short: ['问题', 'Kvelo'], opts: [['none', ['这个月没有收到', 'Ena ni kavo prena olu en ta kama']], ['less', ['数量比应得的少', 'Al numra esta lev pra kve ena devu prena']], ['move', ['搬家、结婚或孩子出生后没有调整', 'Olu ni kavo kamba posta ena kamba mela, mevra o avra un avika']], ['home', ['没有住所', 'Ena ni avra un domra']], ['cut', ['有人以政治、信仰或行为为由削减', 'Un kina kavo prena olu por tev parlal, tev anoda o tev fara']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'kind', kind: 'radio', n: ['涉及哪一项配额？', 'Kve parta de al vivral?'], short: ['配额', 'Parta'], when: (a) => a.what !== 'home', opts: [['all', ['全部', 'Al soma']], ['energy', ['能源', 'Al elektra ko al termoservo']], ['food', ['食物', 'Al gara']], ['house', ['住所', 'Al domra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.sin(), Qk.post(),
    { id: 'more', kind: 'textarea', n: ['请说明情况', 'Skrida kve kavo fara'], short: ['说明', 'Kve kavo fara'], optional: true, hint: (a) => a.what === 'cut' ? ['写清是谁、什么时候、以什么理由削减的。您的个人信息保密。', 'Skrida kvera, en kve kana, ko por kve kvelo. Vira korda tev namra.'] : ['可以不填。', 'Ena povu ni skrida.'] },
    Qk.ok(),
  ],
  code: [{ id: 'what' }, { id: 'kind', opts: ['all', 'energy', 'food', 'house'], labs: [['全部', 'Al soma'], ['能源', 'Al elektra ko al termoservo'], ['食物', 'Al gara'], ['住所', 'Al domra']], lab: ['配额', 'Parta'], of: (a) => a.kind || 'house' }],
  local: ['more'],
  done: ['已处理', 'Vira kavo fina olu'],
  flow: (q, H) => {
    H.accept(['市议会已受理您的异议。', 'Al konsil de urba kavo aksepa tev prevalal.']);
    if (q.v.what === 'home') { H.step(H.d0, ['已转给市议会住房处，当天联系您。今晚可以去最近的公共避寒点。', 'Al ofra de domras kiru parlo ko ena takana. Ta nokra, ena povu ira vi al mela publikal kontra al froma.'], 26); H.done(H.W(H.d0, 2 + H.r(4, 4)), ['已为您安排一处有供暖的住所，地址按法定专递寄出。', 'Vira kavo dovo vi ena un domra ko termoservo. Al mela trava vi ena tra al Skrimos.']); return; }
    if (q.v.what === 'cut') { H.step(H.W(H.d0, 1), ['已依法转给国家监察委员会。削减的配额由市议会先行补发。', 'Vira kavo dovo tev prevalal vi al Konsil de Miral. Al konsil de urba re-dovo al vivral primik.'], 10, ['国家监察委员会', 'Konsil de Miral']); }
    const d = H.W(H.d0, 2 + H.r(4, 4));
    H.done(d, q.v.what === 'move' ? ['配额已按新的家庭情况调整，差额已补发。', 'Vira kavo kamba al vivral ko tev dorva rezik, ko re-dovo kve ena ni kavo prena.'] : ['已核实，少发的配额已补发。', 'Vira kavo miri olu, ko re-dovo kve ena ni kavo prena.']);
  },
});

export default [IT, CT, PR, TX, TP, TR, KN, BR, LD, BS];
