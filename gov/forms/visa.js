// 电子签证申请（外事与外交部）。规则与《签证》《旅游税》两份办事指南一致：
// 签证费 60 镑，一般 26 日内答复；旅行签证每次停留不超过 78 日；旅游税每日 20 镑，未满 13 岁 10 镑；
// 进入荒野须写明路线和通讯设备；拉尔斯公民暂停受理；安比米特公民的申请转内政与司法部做安全审查。
// 参考编号：EV + 十位数字 + 一位校验数字。十位数字装着：
//   ((((((交寄日 mod 64) × 4 + 种类) × 12 + 国籍) × 312 + 停留天数 − 1) × 3 + 荒野) × 2 + 儿童) × 256 + 入境日距提交日的天数
import { chk, hash } from '../formlib.js?v=hol3';

const NAT = [['拉尔斯', 'Lars'], ['安比米特', 'Abemit'], ['阿苏帕迪亚', 'Assurpadia'], ['阿维斯', 'Aves'], ['基呼利亚', 'Kihulia'], ['加洛', 'Galo'], ['莱尼亚', 'Lenia'], ['利亚瑟', 'Liaser'], ['罗斯拉夫利亚', 'Roslavlia'], ['米洛斯通', 'Milestone'], ['塞勒比亚', 'Cellebia'], ['瓦里多斯', 'Varidos']];
const LARS = 0, ABEMIT = 1;
const TYPE = [['travel', ['旅行签证', 'Entratorma de travla'], ['旅游、探亲，每次停留不超过 78 日', 'Por travla o por miri al dorva; ni mora pra 78 kanas']], ['work', ['工作签证', 'Entratorma de obra'], ['须有阿特利尔用人单位的书面聘用合同', 'Ena devu avra un kontorma skridit de un obrakorpa de Ataliar']], ['study', ['学习与研究签证', 'Entratorma de skolra ko reskal'], ['须有大学或研究机构的录取或邀请函', 'Ena devu avra al respal o al klamal de un universal o de un ofra de reskal']], ['transit', ['过境签证', 'Entratorma de travla posta'], ['在阿特利尔转机且需要离开机场', 'Si ena trava tra Ataliar vi un altrik tara, ko devu sorta de al aerodral']]];
const MAXD = { travel: 78, work: 312, study: 312, transit: 3 };
const COMM = [['sat', ['卫星电话', 'Distaparlo de esiramek']], ['radio', ['无线电台', 'Radio']], ['beacon', ['求救信标', 'Un klamek lev']], ['none', ['不携带', 'Ni un']]];
const FEE = 60, TAX = 20, TAXC = 10;
const TI = (k) => TYPE.findIndex((t) => t[0] === k);
// 旅游税只向旅客征收：持工作、学习与研究签证的人在阿特利尔有合法住所，不缴
const taxed = (type) => type === 'travel' || type === 'transit';
const TAXNO = ['持工作、学习与研究签证的人在阿特利尔有合法住所，不缴旅游税', 'Al kinas ko un entratorma de obra o de skolra ko reskal avra un mela verdik en Ataliar; olus ni paga al pagal de travla'];

export default {
  id: 'visa', prefix: 'EV', keepName: 'name',
  n: ['申请电子签证', 'Prevalo un entratorma'],
  x: ['外国公民来阿特利尔旅行、工作、学习或过境', 'Por al kinas de lo taras ke volenu travla, obra, skolra o trava tra Ataliar'],
  org: ['外事与外交部', 'Eksalofra'],
  start: {
    p: [['外国公民进入阿特利尔需要签证。在网上申请电子签证，一般 26 日内答复。批准后打印电子签证，入境时连同护照一起出示。', 'Al kinas de lo taras devu avra un entratorma por entra en Ataliar. Prevalo un entratorma su ta mela; vira respo ante 26 kanas. Ven vira aproba olu, fara un torma de al entratorma, ko dovo olu ko tev pasatorma por miri ven ena entra.'],
      ['申请大约需要 10 分钟。您需要知道计划入境的日期、停留天数，以及是否进入荒野。', 'Ta prevalal devu preste 10 kaminras. Ena devu sable al kana kepa ena volenu entra, al kanas ke ena kiru perma, ko si ena kiru entra en vildra.']],
    kv: [[['签证费', 'Kosta'], ['60 镑', '60 pagals']], [['旅游税', 'Pagal de travla'], ['旅行和过境签证每日 20 镑，未满 13 岁的儿童每日 10 镑，入境时缴纳；工作、学习与研究签证不缴', 'Por al entratormas de travla ko de travla posta: 20 pagals en un kana, ko por al avikas meno pra 13 kavoras, 10 pagals; ena paga ven ena entra. Por al entratormas de obra ko de skolra ko reskal, ena ni paga.']], [['答复时间', 'Kara'], ['一般 26 日内；工作、学习与研究签证可能更久', 'Ante 26 kanas; por al entratormas de obra, de skolra ko de reskal, porva mora']], [['主管', 'Ofra'], ['外事与外交部', 'Eksalofra']]],
    warn: ['拉尔斯公民的申请暂停受理。', 'Al prevalals de al sivilons de Lars ni ver aksepa en ta kara.'],
  },
  declare: ['提交即表示您确认以上回答真实。签证不保证入境，入境检查时边境警察可以拒绝不符合条件的人入境。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik. Un entratorma ni parlo ke ena kiru povu entra; al kordors de limra povu dekra ke un kina ni entra.'],
  stopAfter: ['nat'],
  stop: (a) => Number(a.nat) === LARS ? [['拉尔斯公民的申请暂停受理', 'Al prevalals de al sivilons de Lars ni ver aksepa'], ['阿特利尔与拉尔斯自 AG 2093 年 4 月起没有外交关系，边境与领空关闭。在此期间不受理拉尔斯公民的签证申请。', 'De Keskama de 2093, ni un keltal esta intra Ataliar ko Lars, ko al limra ko al seira esta klosa. En ta kara, vira ni aksepa al prevalals de entratorma de al sivilons de Lars.'], ['如果您持有其他国家的护照，可以用那本护照申请。', 'Si ena avra un pasatorma de un altrik tara, ena povu prevalo ko olu.']] : null,
  q: [
    { id: 'type', kind: 'radio', n: ['您申请哪一种签证？', 'Kve entratorma ena prevalo?'], short: ['签证种类', 'Entratorma'], opts: TYPE.map(([k, n, h]) => [k, n, h]), empty: ['请选择签证种类。', 'Dekra un entratorma, len.'] },
    { id: 'nat', kind: 'select', n: ['您是哪个国家的公民？', 'Ena esta sivilon de kve tara?'], short: ['国籍', 'Tara'], hint: ['按您申请时使用的护照填写。', 'Komo al pasatorma ke ena prena por ta prevalal.'], opts: NAT.map((n, i) => [i, n]), empty: ['请选择国籍。', 'Dekra tev tara, len.'] },
    { id: 'name', kind: 'text', n: ['您的姓名', 'Tev namra'], short: ['姓名', 'Namra'], hint: ['和护照上一致。姓名只留在您的设备上，用于打印电子签证。', 'Komo su tev pasatorma. Tev namra perma sola su tev mekana, por al torma de al entratorma.'], empty: ['请填写姓名。', 'Skrida tev namra, len.'], valid: (v) => v.length > 60 ? ['姓名太长，请填写 60 个字以内。', 'Tev namra esta mora pra 60 skrimos.'] : null },
    { id: 'born', kind: 'number', n: ['您是哪一年出生的？', 'En kve kavora ena kavo naksa?'], short: ['出生年份', 'Kavora de naksal'], hint: ['按阿特利尔纪年填写，例如 2061。', 'Komo al kavoras de Ataliar, komo 2061.'], unit: ['年', ''], empty: ['请填写出生年份。', 'Skrida al kavora de tev naksal, len.'], valid: (v, a, c) => { const y = c.E.dayToDate(c.now.day).y; return v < y - 130 || v > y ? [`出生年份应在 ${y - 130} 到 ${y} 之间。`, `Al kavora devu esta de ${y - 130} vi ${y}.`] : null; } },
    { id: 'arrive', kind: 'date', n: ['您计划哪一天入境？', 'En kve kana ena volenu entra?'], short: ['计划入境', 'Kana de entra'], hint: ['按阿特利尔历填写。最早明天，最晚 255 日以后。', 'Komo al kanas de Ataliar: de postkana, ko ante 255 kanas.'], valid: (v, a, c) => { const d = c.E.dateToDay(v[0], v[1], v[2]) - c.now.day; return d < 1 ? ['入境日期须在今天以后。', 'Al kana de entra devu esta posta takana.'] : d > 255 ? ['入境日期不能晚于 255 日以后。', 'Al kana de entra ni povu esta posta 255 kanas.'] : null; } },
    { id: 'days', kind: 'number', n: ['您打算停留多少天？', 'Ena kiru perma por kve numra de kanas?'], short: ['停留天数', 'Kanas'], unit: ['日', 'kanas'], hint: (a) => a.type === 'travel' ? ['旅行签证每次最多 78 日。', 'Ni mora pra 78 kanas.'] : a.type === 'transit' ? ['过境签证最多 3 日。', 'Ni mora pra 3 kanas.'] : ['一次最多 312 日（一年），期满可以续签。', 'Ni mora pra 312 kanas (un kavora); posti, ena povu prevalo re.'], empty: ['请填写停留天数。', 'Skrida al kanas, len.'], valid: (v, a) => v < 1 ? ['停留天数至少 1 日。', 'Ena devu perma un kana o mora.'] : v > MAXD[a.type] ? [`这种签证最多停留 ${MAXD[a.type]} 日。`, `Ta entratorma: ni mora pra ${MAXD[a.type]} kanas.`] : null },
    { id: 'port', kind: 'radio', n: ['您从哪里入境？', 'Kvepa ena kiru entra?'], short: ['入境口岸', 'Kvepa'], opts: [['syr', ['叙拉古国际机场', 'Al aerodral de Syrakuse']], ['air', ['其他国际机场', 'Un altrik aerodral']], ['sea', ['港口', 'Un portra']], ['land', ['陆路边境口岸', 'Al limra su al tara']]], empty: ['请选择入境口岸。', 'Dekra un, len.'] },
    { id: 'host', kind: 'text', n: ['聘用或录取您的单位叫什么名字？', 'Kve esta al namra de al obrakorpa o de al universal?'], hint: ['写阿特利尔用人单位、大学或研究机构的全称。', 'Skrida al namra soma de al obrakorpa, de al universal o de al ofra de reskal en Ataliar.'], when: (a) => a.type === 'work' || a.type === 'study', short: ['用人单位或院校', 'Obrakorpa o universal'], empty: ['请填写名称。', 'Skrida al namra, len.'] },
    { id: 'wild', kind: 'radio', n: ['您会进入荒野吗？', 'Ena kiru entra en vildra?'], short: ['进入荒野', 'Vildra'], when: (a) => a.type !== 'transit', hint: ['阿特利尔城镇之间可能相隔三百公里以上的无人荒野。在城镇之间乘火车或走公路不算进入荒野。', 'Al urbas de Ataliar porva esta dista 300 km o mora, ko vildra sina kinas intra olus. Si ena trava ko al fernikvera o su al veras, ena ni entra en vildra.'], opts: [['no', ['不会', 'Ni']], ['yes', ['会', 'Si']]], empty: ['请回答是否进入荒野。', 'Respo, len.'] },
    { id: 'route', kind: 'textarea', n: ['请写明您在荒野里的路线和日期', 'Skrida tev rutra en vildra ko al kanas'], short: ['荒野路线', 'Rutra'], when: (a) => a.type !== 'transit' && a.wild === 'yes', hint: ['例如：AG 2094 年 3 月 4 日从温尔斯特出发，沿高原步道走到乌利尔苏边缘，3 月 18 日返回。', 'Komo: en 4 de Trelkama de 2094, de Wennerster su al vera de al gorkas, vi al limra de Wulirsu; retrava en 18 de Trelkama.'], empty: ['请写明路线和日期。', 'Skrida al rutra ko al kanas, len.'], valid: (v) => v.length < 10 ? ['请写得具体一些：从哪里出发、到哪里、哪几天。', 'Skrida mora: de kvepa, vi kvepa, ko en kve kanas.'] : null },
    { id: 'comm', kind: 'radio', n: ['您会携带哪种通讯设备？', 'Kve parlomek ena kiru prena?'], short: ['通讯设备', 'Parlomek'], when: (a) => a.type !== 'transit' && a.wild === 'yes', hint: ['荒野里没有手机信号。求救桩之间可能相隔几十公里。', 'En vildra, al distaparlos ni obra. Al klameks porva esta forte dista un de un altrik.'], opts: COMM, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'ok', kind: 'confirm', n: ['确认', 'Aksepa'], label: ['我确认以上回答真实、完整。', 'Ena parlo ke tev respos esta verdik ko soma.'], empty: ['请勾选确认。', 'Aksepa, len.'] },
  ],
  notes: (a, c) => {
    const out = [], d = c.E.dateToDay(...a.arrive) - c.now.day, y = c.E.dayToDate(c.now.day).y;
    if (d < 26) out.push(['您计划在 26 日内入境。签证一般需要 26 日答复，可能来不及。', 'Ena volenu entra ante 26 kanas. Vira respo ante 26 kanas; al respo porva venra posta al kana kepa ena volenu entra.']);
    if (Number(a.nat) === ABEMIT) out.push(['安比米特公民的申请会转内政与司法部做安全审查，答复时间可能超过 26 日。', 'Al prevalals de al sivilons de Abemit trava vi al Sivilanordofra por un reviza de sekurte; vira porva respo posta 26 kanas.']);
    if (a.comm === 'none') out.push(['进入荒野必须携带通讯设备。不携带的，申请可能需要补件或不获批准。', 'En vildra, ena devu prena un parlomek. Si ena ni prena un, vira porva prevalo mora tormas o ni aproba.']);
    const child = y - a.born < 13, tax = a.days * (child ? TAXC : TAX);
    out.push(taxed(a.type) ? [`签证费 ${FEE} 镑。如获批准，入境时须缴旅游税 ${tax} 镑（${a.days} 日 × ${child ? TAXC : TAX} 镑）。`, `Al entratorma kosta ${FEE} pagals. Si vira aproba olu, ena paga ${tax} pagals de travla ven ena entra (${a.days} kanas × ${child ? TAXC : TAX} pagals).`] : [`签证费 ${FEE} 镑。${TAXNO[0]}。`, `Al entratorma kosta ${FEE} pagals. ${TAXNO[1]}.`]);
    return out;
  },
  encode: (a, c) => {
    const t = TI(a.type), nat = Number(a.nat), days = Math.min(a.days, 312), wild = a.wild !== 'yes' ? 0 : a.comm === 'none' ? 2 : 1;
    const child = c.E.dayToDate(c.now.day).y - a.born < 13 ? 1 : 0, off = Math.max(0, Math.min(255, c.E.dateToDay(...a.arrive) - c.now.day));
    const n = ((((((c.now.day % 64) * 4 + t) * 12 + nat) * 312 + days - 1) * 3 + wild) * 2 + child) * 256 + off;
    const s = String(n).padStart(10, '0');
    return 'EV' + s + chk(s);
  },
  // 值班台新建个案用：按这几项直接生成编号
  code: [{ id: 'type', lab: ['签证种类', 'Entratorma'], labs: TYPE.map((t) => t[1]) }, { id: 'nat', lab: ['国籍', 'Tara'], labs: NAT }, { id: 'days', lab: ['停留天数', 'Kanas'], max: 312, base: 1 }, { id: 'wild', lab: ['进入荒野', 'Vildra'], labs: [['不进入', 'Ni'], ['进入，带通讯设备', 'Si, ko un parlomek'], ['进入，不带通讯设备', 'Si, sina parlomek']] }, { id: 'child', lab: ['未满 13 岁', 'Avika'], labs: [['否', 'Ni'], ['是', 'Si']] }, { id: 'off', lab: ['入境日距提交日', 'Kanas vi al entra'], max: 256 }],
  mk: (v, day) => { const n = (((((((day % 64) + 64) % 64 * 4 + v[0]) * 12 + v[1]) * 312 + Math.max(0, v[2] - 1)) * 3 + v[3]) * 2 + v[4]) * 256 + v[5]; const s = String(n).padStart(10, '0'); return 'EV' + s + chk(s); },
  fmt: (r) => `${r.slice(0, 2)} ${r.slice(2, 6)} ${r.slice(6, 9)} ${r.slice(9, 12)} ${r.slice(12)}`,
  decode: (raw, c) => {
    const x = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, ''), m = x.match(/^EV(\d{10})(\d)$/);
    if (!m) return { ok: 0, why: ['参考编号是 EV 加 11 位数字，例如 EV 0123 456 789 0。', 'Al numer esta EV ko 11 numras, komo EV 0123 456 789 0.'] };
    if (chk(m[1]) !== +m[2]) return { ok: 0, why: ['参考编号的最后一位数字对不上，请核对一遍。', 'Al numra supra posta ni esta verdik. Miri re al numer, len.'] };
    let v = +m[1]; const off = v % 256; v = (v - off) / 256; const child = v % 2; v = (v - child) / 2; const wild = v % 3; v = (v - wild) / 3;
    const days = v % 312 + 1; v = (v - days + 1) / 312; const nat = v % 12; v = (v - nat) / 12; const t = v % 4, dmod = (v - t) / 4;
    if (dmod > 63) return { ok: 0, why: ['查不到这个参考编号。', 'Vira ni viski ta numer.'] };
    let age = ((c.now.day - dmod) % 64 + 64) % 64; if (age >= 60) age -= 64;
    if (nat === LARS) return { ok: 0, why: ['查不到这个参考编号。', 'Vira ni viski ta numer.'] };
    return { ok: 1, ref: x, type: TYPE[t][0], t, nat, days, wild, child, off, day0: c.now.day - age };
  },
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核中', 'Vira kasta reviza olu'], ['已决定', 'Vira kavo dekra']],
  stageOf: (s) => s >= 3 ? 2 : s === 2 ? 1 : s,
  head: (e) => e.s === 3 ? ['签证已批准', 'Vira kavo aproba al entratorma'] : e.s === 4 ? ['申请未获批准', 'Vira ni kavo aproba al prevalal'] : e.s === 2 ? ['需要补充材料', 'Vira devu mora tormas'] : null,
  timeline: (q, c) => {
    const h = hash(q.ref), d0 = q.day0, h0 = 9 + h % 8, ev = [], W = c.workdays, add = (d, hr, zh, a, s, o) => ev.push({ x: d + hr / 28, zh, a, s, o });
    const at = (k) => ['外事与外交部签证处', 'Al ofra de entratormas, Eksalofra'];
    add(d0, h0 + (h >>> 4) % 60 / 60, '外事与外交部已受理您的签证申请。', 'Al Eksalofra kavo aksepa tev prevalal de entratorma.', 0, at());
    let d = W(d0, 1); add(d, 10, '开始审核材料。', 'Vira kasta reviza al tormas.', 1, at());
    if (q.nat === ABEMIT) { add(W(d0, 3), 11, '申请已转内政与司法部做安全审查。', 'Al prevalal trava vi al Sivilanordofra por un reviza de sekurte.', 1, ['内政与司法部', 'Sivilanordofra']); }
    if (q.type === 'work') add(W(d0, 3), 14, '正在向用人单位核实聘用合同。', 'Vira miri al kontorma ko al obrakorpa.', 1, at());
    if (q.type === 'study') add(W(d0, 3), 14, '正在向院校核实录取或邀请。', 'Vira miri al respal o al klamal ko al universal.', 1, at());
    let len = q.type === 'transit' ? 3 + h % 3 : q.type === 'travel' ? 6 + h % 7 : 16 + h % 9;
    if (q.nat === ABEMIT) len += 8;
    let refuse = null;
    if (q.wild === 2) {
      const r1 = W(d0, 2); add(r1, 15, '需要补充材料：进入荒野必须携带通讯设备，请在 13 日内说明您将携带的设备。', 'Vira devu mora tormas: en vildra, ena devu prena un parlomek. Ante 13 kanas, skrida kve parlomek ena kiru prena.', 2, at());
      if (h % 3) { add(W(r1, 4), 11, '已收到补充材料。', 'Vira kavo prena al tormas mora.', 1, at()); len += 6; }
      else { refuse = [W(r1, 13) , ['13 日内没有收到补充材料，申请终止。您可以重新申请。', 'Ante 13 kanas, vira ni kavo prena al tormas mora; al prevalal fina. Ena povu prevalo re.']]; }
    } else if (h % 7 === 0) {
      const r1 = W(d0, 2); add(r1, 15, '需要补充材料：请补交回程或续程的票。', 'Vira devu mora tormas: dovo tev bileta de retrava o de travla posta.', 2, at());
      add(W(r1, 3), 10, '已收到补充材料。', 'Vira kavo prena al tormas mora.', 1, at()); len += 3;
    }
    if (!refuse && q.nat === ABEMIT && h % 4 === 0) refuse = [W(d0, len), ['安全审查未通过，签证不予批准。您可以在 26 日内向外事与外交部申请复议。', 'Al reviza de sekurte ni kavo aproba olu; vira ni dovo al entratorma. Ante 26 kanas, ena povu prevalo ke al Eksalofra re-miri olu.']];
    const dec = refuse ? refuse[0] : W(d0, len), hd = 10 + (h >>> 8) % 6;
    if (refuse) add(dec, hd, refuse[1][0], refuse[1][1], 4, at());
    else add(dec, hd, '签证已批准，电子签证已签发。请打印电子签证，入境时连同护照一起出示。', 'Vira kavo aproba al entratorma. Fara un torma de al entratorma, ko dovo olu ko tev pasatorma por miri ven ena entra.', 3, at());
    const arr = d0 + q.off, from = Math.max(arr, dec + 1);
    return { ev, dec, ok: !refuse, arr, from, until: from + 26 + q.days, vn: 'ATV' + String(h % 10000000).padStart(7, '0'), doc: refuse ? null : ['打印电子签证', 'Fara un torma de al entratorma'] };
  },
  facts: (q, J, c) => {
    const tax = q.days * (q.child ? TAXC : TAX), decided = J.dec + 0.4 <= c.now.day + c.now.hour / 28;
    return [
      [['参考编号', 'Numer de prevalal'], `<b>${q.ref.replace(/^(..)(....)(...)(...)(.)$/, '$1 $2 $3 $4 $5')}</b>`],
      [['签证种类', 'Entratorma'], c.bi(TYPE[q.t][1])],
      [['国籍', 'Tara'], c.bi(NAT[q.nat])],
      [['计划入境', 'Kana de entra'], c.bi(c.T(J.arr))],
      [['停留天数', 'Kanas'], c.bi([`${q.days} 日`, `${q.days} kanas`])],
      [['进入荒野', 'Vildra'], c.bi(q.wild ? ['会', 'Si'] : ['不会', 'Ni'])],
      [['签证费', 'Kosta'], c.bi([`${FEE} 镑`, `${FEE} pagals`])],
      [['旅游税', 'Pagal de travla'], c.bi(taxed(q.type) ? [`${tax} 镑，入境时缴纳`, `${tax} pagals; ena paga ven ena entra`] : ['不缴', 'Ni paga'])],
      ...(!isFinite(J.dec) ? [[['预计决定', 'Premira: vira dekra'], c.bi(['暂时无法估计', 'Vira ni povu parlo takana'])]] : decided ? (J.ok ? [[['电子签证号', 'Numer de entratorma'], `<b>${J.vn}</b>`], [['入境有效期', 'Ena povu entra'], c.bi([`${c.T(J.from)[0]} 至 ${c.T(J.from + 26)[0]}`, `De ${c.T(J.from)[1]} vi ${c.T(J.from + 26)[1]}`])]] : []) : [[['预计决定', 'Premira: vira dekra'], c.bi([`${c.T(J.dec)[0]} 前后`, `Preste ${c.T(J.dec)[1]}`])]]),
    ];
  },
  print: (q, J, c, mine) => {
    const tax = q.days * (q.child ? TAXC : TAX), row = (a, b) => `<div><dt>${c.bi(a)}</dt><dd>${b}</dd></div>`;
    return `<article class="evisa"><header><img src="gov/emblem.png" alt=""><div><b>${c.bi(['阿特利尔联邦共和国', 'Ataliar Federik Republal'])}</b><span>${c.bi(['电子签证', 'Entratorma'])}</span></div><i>${J.vn}</i></header>
<dl>${row(['姓名', 'Namra'], mine?.name ? c.bi([mine.name, mine.name]) : `<span class="mu">${c.bi(['（姓名只在申请人自己的设备上显示）', '(Al namra esta sola su al mekana de al kina ke prevalo)'])}</span>`)}${row(['国籍', 'Tara'], c.bi(NAT[q.nat]))}${row(['种类', 'Entratorma'], c.bi(TYPE[q.t][1]))}${row(['入境有效期', 'Ena povu entra'], c.bi([`${c.T(J.from)[0]} 至 ${c.T(J.from + 26)[0]}`, `De ${c.T(J.from)[1]} vi ${c.T(J.from + 26)[1]}`]))}${row(['每次停留', 'Ena povu perma'], c.bi([`${q.days} 日`, `${q.days} kanas`]))}${row(['旅游税', 'Pagal de travla'], c.bi(taxed(q.type) ? [`${tax} 镑，入境时缴纳`, `${tax} pagals; ena paga ven ena entra`] : ['不缴', 'Ni paga']))}${row(['签发', 'Dovit de'], c.bi([`外事与外交部，${c.T(J.dec)[0]}`, `Eksalofra, ${c.T(J.dec)[1]}`]))}${row(['参考编号', 'Numer de prevalal'], q.ref)}</dl>
<footer>${c.bi(['签证不保证入境。入境时请连同护照一起出示本页。', 'Un entratorma ni parlo ke ena kiru povu entra. Dovo ta torma ko tev pasatorma por miri ven ena entra.'])}<i>Whir nol kron. Whir hald na kron.</i></footer></article>`;
  },
};
