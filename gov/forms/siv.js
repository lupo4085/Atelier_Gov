// 内政与司法部（含国家监察委员会受理的投诉）、外事与外交部、国防部的网上办事。
// 规则取自各部办事指南：护照 40 镑（未行冠礼年龄 20 镑），普通 26 日、加急 5 日，只由阿特利尔邮政投递；
// 狩猎许可每季 30 镑、13 日；证明副本每份 2 镑；投诉警察由国家监察委员会 5 日内受理、52 日内答复；
// 文书认证每份 15 镑，当面 5 日、邮寄 13 日；训练损失 26 日内申请、26 日内核实；寻人没有截止日期，26 日内回信。
// 新定、待审：护照加急另收 30 镑；狩猎季按三个月一季；施工前探测提前 13 日申请。
import { kit, Qk, pounds } from './kit.js?v=fm2';
import { AREA } from '../postcode.js?v=fm2';

const AR = Object.keys(AREA);
const money = (n) => [`${pounds(n)} 镑`, `${pounds(n)} pagals`];
const yNow = (c) => c.E.dayToDate(c.now.day).y;
const START = ['开始审核。', 'Vira kasta reviza olu.'];
const CIVIL = ['各市议会登记处', 'Al Registralofra de al konsil de urba'];
const SIV = ['内政与司法部', 'Sivilanordofra'];
const dateAfter = (n1, n2) => (v, a, c) => { const d = c.E.dateToDay(v[0], v[1], v[2]) - c.now.day; return d < n1 ? [`日期须在 ${n1} 日以后。`, `Al kana devu esta posta ${n1} kanas.`] : d > n2 ? [`日期不能晚于 ${n2} 日以后。`, `Al kana ni povu esta posta ${n2} kanas.`] : null; };
const dateBefore = (n) => (v, a, c) => { const d = c.now.day - c.E.dateToDay(v[0], v[1], v[2]); return d < 0 ? ['日期不能晚于今天。', 'Al kana ni povu esta posta takana.'] : d > n ? [`已经超过 ${n} 日。`, `Ta esta mora pra ${n} kanas ante.`] : null; };

/* ---------- 护照 ---------- */
const PA = kit({
  id: 'passport', dept: 'siv', prefix: 'PA', org: SIV, at: CIVIL,
  n: ['申请或换发护照', 'Prevalo un pasatorma'], x: ['普通 26 日，加急 5 日', '26 kanas, o 5 kanas si esta urgent'],
  start: {
    p: [['阿特利尔公民可以在网上申请护照，也可以换发即将到期或已经遗失的护照。照片和旧护照用法定专递寄给登记处，信封上写本申请的参考编号。', 'Al sivilons de Ataliar povu prevalo un pasatorma su ta mela, o prevalo un rezik si al velkarik kiru fina o kavo perda. Dovo al lumpikras ko al pasatorma velkarik vi al Registralofra tra al Skrimos, ko skrida al numer de ta prevalal su al skrimo.'],
      ['护照只由阿特利尔邮政投递。以其他方式送达的护照无效。', 'Sola al Skrimos de Ataliar dovo al pasatormas. Si un pasatorma venra en un altrik vera, olu ni esta valgiv.']],
    kv: [[['费用', 'Kosta'], ['40 镑；未行冠礼年龄者 20 镑；加急另加 30 镑', '40 pagals; 20 pagals por al avikas; 30 pagals mora si esta urgent']], [['办理时间', 'Kara'], ['普通 26 日，加急 5 日', '26 kanas, o 5 kanas']], [['有效期', 'Valgiv'], ['成人 13 年，未行冠礼年龄者 5 年', '13 kavoras; 5 kavoras por al avikas']]],
    warn: ['申报遗失后，原护照即行作废，即使找回也不能再用。', 'Si ena parlo ke tev pasatorma kavo perda, olu ni esta valgiv mora, anke si ena viski olu re.'],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'act', kind: 'radio', n: ['您要办理哪一项？', 'Kve ena volenu?'], short: ['办理事项', 'Kve'], opts: [['new', ['第一次申请护照', 'Tev pasatorma primik']], ['renew', ['换发：旧护照即将到期或已经用满', 'Un rezik: al velkarik kiru fina']], ['lost', ['补发：护照遗失或被盗', 'Un rezik: al velkarik kavo perda o ver prena']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'lostwhere', kind: 'radio', n: ['护照是在哪里遗失的？', 'Kvepa tev pasatorma kavo perda?'], short: ['遗失地点', 'Kvepa'], when: (a) => a.act === 'lost', opts: [['home', ['在阿特利尔境内', 'En Ataliar']], ['abroad', ['在国外', 'En lo tara']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('adult', ['您已经行过冠礼了吗？', 'Ena kavo pasa al festa de alkiv?'], ['已行冠礼', 'Alkiv'], { hint: ['未行冠礼年龄者的护照 20 镑，有效期 5 年。', 'Por al avikas, al pasatorma kosta 20 pagals ko esta valgiv por 5 kavoras.'] }),
    { id: 'speed', kind: 'radio', n: ['普通办理还是加急？', 'En 26 kanas o urgent?'], short: ['办理方式', 'Vera'], opts: [['norm', ['普通，26 日', 'En 26 kanas']], ['fast', ['加急，5 日，另加 30 镑', 'Urgent: 5 kanas, ko 30 pagals mora']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.name(['和身份证件上一致。只留在您的设备上。', 'Komo su tev siviltorma. Olu perma sola su tev mekana.']), Qk.post(), Qk.ok(),
  ],
  notes: (a) => {
    const fee = (a.adult === 'yes' ? 40 : 20) + (a.speed === 'fast' ? 30 : 0), o = [[`费用 ${fee} 镑。缴费单随受理通知寄出。`, `Al kosta esta ${fee} pagals. Al torma de paga trava vi ena ko al respo.`]];
    o.push(['请把两张近 6 个月内拍摄的白底正面照片用法定专递寄给登记处，信封上写参考编号。宗教原因需要佩戴头饰的，可以戴，但面部须完整可见。', 'Dovo dov lumpikras rezik de ena, ante 6 kamas, su blava, vi al Registralofra tra al Skrimos; skrida al numer su al skrimo.']);
    if (a.act === 'renew') o.push(['换发须交回旧护照，和照片一起寄出。', 'Dovo tev pasatorma velkarik ko al lumpikras.']);
    if (a.lostwhere === 'abroad') o.push(['在国外遗失的，还要向最近的阿特利尔使领馆申报，并申请临时旅行证件。', 'Si olu kavo perda en lo tara, parlo anke vi al ofra de Ataliar proksim, ko prevalo un torma de travla por ta kara.']);
    return o;
  },
  code: [{ id: 'act' }, { id: 'adult' }, { id: 'speed' }],
  local: ['name'],
  done: ['护照已寄出', 'Al pasatorma trava vi ena'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核与制作', 'Vira kasta fara olu'], ['已寄出', 'Al pasatorma trava vi ena']],
  flow: (q, H) => {
    H.accept(); if (q.v.act === 'lost') H.step(H.d0, ['原护照已登记作废。', 'Al pasatorma velkarik ni esta valgiv mora.'], 26);
    const k = H.ask(H.W(H.d0, 1), ['等待收到照片' + (q.v.act === 'renew' ? '和旧护照' : '') + '。请用法定专递寄出，信封上写参考编号。', 'Vira devu prena al lumpikras' + (q.v.act === 'renew' ? ' ko al pasatorma velkarik' : '') + '. Dovo olus tra al Skrimos, ko skrida al numer su al skrimo.']);
    let d = H.got(H.W(k, 2 + H.r(4, 4)));
    const fast = q.v.speed === 'fast', len = fast ? 3 : 18 + H.r(6, 6);
    if (!fast && H.r(9, 10) === 0) { const k2 = H.ask(H.W(d, 3), ['照片不符合要求（背景或光线），请重新寄两张。', 'Al lumpikras ni esta komo vira devu; dovo dov lumpikras rezik.']); d = H.got(H.W(k2, 4)); }
    H.step(H.W(d, Math.floor(len / 2)), ['护照正在制作。', 'Vira kasta fara tev pasatorma.']);
    H.done(H.W(d, len), ['护照已交阿特利尔邮政，按法定专递投递，需要本人签收。', 'Tev pasatorma kavo trava vi al Skrimos de Ataliar; ena devu skrida tev namro ven ena prena olu.']);
  },
  facts: (q, J, c) => [[['费用', 'Kosta'], c.bi(money((q.v.adult === 'yes' ? 40 : 20) + (q.v.speed === 'fast' ? 30 : 0)))], [['有效期', 'Valgiv'], c.bi(q.v.adult === 'yes' ? ['13 年', '13 kavoras'] : ['5 年', '5 kavoras'])]],
});

/* ---------- 狩猎许可 ---------- */
const SEASON = [['1', ['1 至 3 月', 'Unkama vi Trelkama']], ['4', ['4 至 6 月', 'Keskama vi Sekkama']], ['7', ['7 至 9 月', 'Norkama vi Nivkama']], ['10', ['10 至 12 月', 'Dekkama vi Dedovkama']]];
const GAME = [['big', ['大型猎物', 'Al volkas gorka']], ['small', ['小型猎物', 'Al volkas lev']], ['bird', ['禽鸟', 'Al avras']]];
const HL = kit({
  id: 'hunting-permit', dept: 'siv', prefix: 'HL', org: SIV, at: ['猎区所在市议会', 'Al konsil de urba de al kantra de voltra'],
  n: ['申请狩猎许可', 'Prevalo un permital de voltra'], x: ['每季 30 镑；须先通过狩猎考核', '30 pagals por un karima; ena devu pasa al provanta primik'],
  start: {
    p: [['通过狩猎考核的成年公民，可以向猎区所在市议会申请狩猎许可，每季 30 镑。许可证载明猎区、种类和数量，不得超出。', 'Al sivilons alkiv ke kavo pasa al provanta de voltra povu prevalo un permital vi al konsil de urba de al kantra de voltra; olu kosta 30 pagals por un karima. Al permital skrida al kantra de voltra, kve volkas ko kve numra; nova voltra mora pra ta.'],
      ['猎区所在市议会的同意书请用法定专递寄出，信封上写参考编号。', 'Dovo al torma de aksepa de al konsil de urba tra al Skrimos, ko skrida al numer de ta prevalal su al skrimo.']],
    kv: [[['费用', 'Kosta'], ['每季 30 镑', '30 pagals por un karima']], [['办理时间', 'Kara'], ['13 日', '13 kanas']]],
    warn: ['不得猎取幼兽和哺乳期母兽；不得在实弹训练时段进入训练区；猎获物只能自用，不得出售。', 'Nova voltra al volkas avika ko al manas ko avikas lev. Nova entra al kantras de enstral en al karas de enstral. Ena povu prena al volkas por ena, mi nova dovo olus por pagal.'],
  },
  declare: ['提交即表示您确认以上回答真实，并遵守狩猎规定。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik, ko ena kiru korda al nordova de voltra.'],
  stopAfter: ['exam'],
  stop: (a) => a.exam === 'no' ? [['请先通过狩猎考核', 'Pasa al provanta de voltra primik'], ['考核分为笔试和实地两部分，由猎区所在市议会安排。考核费 20 镑，通过后终身有效。', 'Al provanta avra un parta skridit ko un parta en vildra; al konsil de urba de al kantra de voltra fara olu. Olu kosta 20 pagals; posta ena pasa olu, olu esta valgiv por al soma kara.']] : null,
  q: [
    Qk.yn('exam', ['您通过狩猎考核了吗？', 'Ena kavo pasa al provanta de voltra?'], ['狩猎考核', 'Provanta']),
    { id: 'season', kind: 'radio', n: ['申请哪一季？', 'Por kve karima?'], short: ['季度', 'Karima'], opts: SEASON, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'game', kind: 'radio', n: ['猎取哪一类？', 'Kve volkas?'], short: ['种类', 'Volkas'], opts: GAME, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'num', kind: 'number', n: ['本季打算猎取多少只？', 'Kve numra en ta karima?'], short: ['数量', 'Numra'], hint: ['按自用估计。市议会可能核减。', 'Komo ena devu por ena. Al konsil de urba porva dekra un numra lev.'], empty: ['请填写数量。', 'Skrida al numra, len.'], valid: (v) => v < 1 || v > 60 ? ['数量在 1 到 60 之间。', 'De 1 vi 60.'] : null },
    { id: 'zone', kind: 'text', n: ['猎区名称', 'Al namra de al kantra de voltra'], short: ['猎区', 'Kantra'], hint: ['写市议会同意书上的猎区名称。', 'Komo su al torma de al konsil de urba.'], empty: ['请填写猎区名称。', 'Skrida al namra, len.'] },
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'season' }, { id: 'game' }, { id: 'num', lab: ['数量', 'Numra'], max: 61 }, { id: 'area', lab: ['邮区', 'Postkoda'], opts: AR, labs: AR.map((k) => [`${k} ${AREA[k]}`, k]), of: (a) => String(a.post).trim().slice(0, 2).toUpperCase(), show: false }],
  local: ['zone', 'name'],
  done: ['许可已签发', 'Vira kavo dovo al permital'], no: ['许可未获批准', 'Vira ni kavo dovo al permital'],
  flow: (q, H) => {
    H.accept(); const k = H.ask(H.W(H.d0, 1), ['等待收到猎区所在市议会的同意书。', 'Vira devu prena al torma de aksepa de al konsil de urba.']);
    const d = H.got(H.W(k, 2 + H.r(4, 5))), dec = H.W(d, 6 + H.r(6, 4));
    H.step(H.W(d, 2), ['正在向猎区管理员核对本季的猎取限额。', 'Vira miri al numra de ta karima ko al kordor de al kantra de voltra.']);
    if (q.v.game === 'big' && q.v.num > 6 && H.r(8, 3) === 0) { H.done(dec, ['许可已签发，数量核减为 6 只。许可证按法定专递寄出。', 'Vira kavo dovo al permital, mi al numra esta 6. Al torma trava vi ena tra al Skrimos.']); return { n: 6 }; }
    H.done(dec, ['许可已签发，许可证按法定专递寄出。', 'Vira kavo dovo al permital. Al torma trava vi ena tra al Skrimos.']); return { n: q.v.num };
  },
  certBtn: ['打印狩猎许可', 'Fara un torma de al permital'],
  cert: (q, J, c, mine) => ({ title: ['狩猎许可证', 'Permital de voltra'], no: 'HL-' + String(J.ev[0] ? Math.floor(J.ev[0].x * 7) % 1000000 : 0).padStart(6, '0'),
    rows: [[['持有人', 'Kina'], mine?.name ? c.esc(mine.name) : '—'], [['猎区', 'Kantra'], mine?.a?.zone ? c.esc(mine.a.zone) : '—'], [['季度', 'Karima'], c.bi(SEASON.find((s) => s[0] === q.v.season)[1])], [['种类与数量', 'Volkas ko numra'], c.bi([`${GAME.find((g) => g[0] === q.v.game)[1][0]}，${J.n} 只`, `${GAME.find((g) => g[0] === q.v.game)[1][1]}: ${J.n}`])], [['费用', 'Kosta'], c.bi(money(30))]],
    foot: ['不得猎取幼兽和哺乳期母兽；猎获物不得出售。违反规定的，吊销许可，五年内不得再申请。', 'Nova voltra al volkas avika ko al manas ko avikas lev; nova dovo al volkas por pagal. Si ena brisa ta, vira prena al permital, ko ena ni povu prevalo re ante 5 kavoras.'] }),
});

/* ---------- 证明副本 ---------- */
const CC = kit({
  id: 'certificate-copy', dept: 'siv', prefix: 'CC', org: SIV, at: CIVIL,
  n: ['申领出生、死亡或婚姻证明副本', 'Prevalo un torma re-skridit de naksal, morkal o mevra'], x: ['每份 2 镑，法定专递寄出', '2 pagals por un torma'],
  start: {
    p: [['登记本身要到住所地市议会登记处办理。已经登记过的，可以在网上申领证明副本，每份 2 镑，由阿特利尔邮政寄达。', 'Ena devu registra en al Registralofra de al konsil de urba kepa ena vivra. Si al registral esta, ena povu prevalo un torma re-skridit su ta mela; olu kosta 2 pagals, ko venra tra al Skrimos de Ataliar.'],
      ['可以申领本人、配偶、父母和子女的证明。其他人的证明须有本人或家属的书面同意。', 'Ena povu prevalo al tormas de ena, de tev komra, de tev para ko de tev avikas. Por al altrik kinas, ena devu avra al konvole skridit de olu o de sev dorva.']],
    kv: [[['费用', 'Kosta'], ['每份 2 镑', '2 pagals por un torma']], [['办理时间', 'Kara'], ['一般 5 日', 'Preste 5 kanas']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'kind', kind: 'radio', n: ['申领哪一种证明？', 'Kve torma?'], short: ['证明种类', 'Torma'], opts: [['birth', ['出生证明', 'Naksatorma']], ['death', ['死亡证明', 'Torma de morkal']], ['marry', ['婚姻证明', 'Torma de mevra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'whose', kind: 'radio', n: ['这是谁的证明？', 'Al torma de kvera?'], short: ['证明是谁的', 'Kvera'], opts: [['self', ['我本人', 'Ena']], ['family', ['我的配偶、父母或子女', 'Tev komra, tev para o tev avikas']], ['other', ['其他人（已有书面同意）', 'Un altrik kina (ko al konvole skridit)']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'who', kind: 'text', n: ['证明上的姓名', 'Al namra su al torma'], short: ['证明上的姓名', 'Namra'], hint: ['婚姻证明写双方姓名。只留在您的设备上。', 'Por al mevra, skrida al dov namras. Olu perma sola su tev mekana.'], empty: ['请填写姓名。', 'Skrida al namra, len.'] },
    { id: 'year', kind: 'number', n: ['在哪一年登记的？', 'En kve kavora vira kavo registra olu?'], short: ['登记年份', 'Kavora'], empty: ['请填写年份。', 'Skrida al kavora, len.'], valid: (v, a, c) => v < 1900 || v > yNow(c) ? [`年份应在 1900 到 ${yNow(c)} 之间。`, `De 1900 vi ${yNow(c)}.`] : null },
    { id: 'copies', kind: 'number', n: ['需要几份？', 'Kve numra de tormas?'], short: ['份数', 'Numra'], unit: ['份', ''], empty: ['请填写份数。', 'Skrida al numra, len.'], valid: (v) => v < 1 || v > 9 ? ['每次 1 到 9 份。', 'De 1 vi 9.'] : null },
    Qk.post(), Qk.ok(),
  ],
  notes: (a) => [[`费用 ${2 * a.copies} 镑（${a.copies} 份 × 2 镑）。`, `Al kosta esta ${2 * a.copies} pagals (${a.copies} × 2 pagals).`], ...(a.year < 2093 ? [['AG 2093 年以前的登记由兰德政府时期的档案转来，部分记录在战争中损毁，查找可能需要更长时间。', 'Al registrals ante 2093 venra de al arkivas de al nalgov; uns kavo perda en al belgal, ko vira porva devu mora kara.']] : [])],
  code: [{ id: 'kind' }, { id: 'whose', show: false }, { id: 'copies', lab: ['份数', 'Numra'], max: 10 }, { id: 'old', lab: ['旧档案', 'Arkiva velkarik'], opts: ['no', 'yes'], labs: [['否', 'Ni'], ['是', 'Si']], of: (a) => a.year < 2093 ? 'yes' : 'no', show: false }],
  local: ['who', 'year'],
  done: ['副本已寄出', 'Al tormas trava vi ena'], no: ['没有找到记录', 'Vira ni kavo viski al registral'],
  flow: (q, H) => {
    H.accept(); let d = H.step(H.W(H.d0, 1), ['正在查找登记记录。', 'Vira kasta viski al registral.']);
    if (q.v.old === 'yes') { d = H.step(H.W(d, 4 + H.r(4, 6)), ['正在调阅兰德政府时期的档案。', 'Vira kasta lerda al arkivas de al nalgov.']); if (H.r(6, 6) === 0) { H.no(H.W(d, 13), ['原始记录在战争中损毁，无法出具副本。您可以到市议会登记处补办登记，需要两名证人。费用已退还。', 'Al registral kavo perda en al belgal; vira ni povu dovo un torma. Ena povu registra re en al Registralofra ko dov kinas ke parlo. Vira re-dovo al pagal.']); return; } }
    H.done(H.W(d, 2 + H.r(8, 3)), [`${q.v.copies} 份副本已按法定专递寄出。`, `${q.v.copies} tormas trava vi ena tra al Skrimos.`]);
  },
  facts: (q, J, c) => [[['费用', 'Kosta'], c.bi(money(2 * q.v.copies))]],
});

/* ---------- 投诉警察 ---------- */
const PC = kit({
  id: 'police-complaint', dept: 'siv', prefix: 'PC', org: ['国家监察委员会', 'Inspektkonsil'],
  n: ['投诉警察', 'Parlo su un kordor'], x: ['由国家监察委员会受理，不由警察机关调查', 'Inspektkonsil aksepa olu; al ofras de kordors ni reviza sola olu'],
  start: {
    p: [['认为警察违法或失职，可以向国家监察委员会投诉。投诉不由警察机关自行调查，5 日内受理，52 日内书面答复。', 'Si ena pense ke un kordor kavo brisa al leksmo o ni kavo fara sev obra, parlo vi Inspektkonsil. Al ofras de kordors ni reviza sola olu; vira aksepa olu ante 5 kanas, ko respo en torma ante 52 kanas.'],
      ['警察不得因为您投诉而对您采取任何不利行动。您可以要求对警察机关保密身份。', 'Al kordors ni povu fara un kve kontra ena por ke ena kavo parlo. Ena povu prevalo ke vira ni parlo tev namra vi al ofra de kordors.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['答复', 'Respo'], ['52 日内书面答复', 'Ante 52 kanas, en torma']]],
    warn: ['正在发生危险的，请先拨 999。', 'Si un kvelo grava kasta esta takana, klamo 999 primik.'],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'what', kind: 'radio', n: ['发生了什么？', 'Kve kavo fara?'], short: ['投诉事项', 'Kve'], opts: [['force', ['使用暴力或过度武力', 'Un kordor kavo ataka o kavo servo ko forsa grava']], ['arrest', ['无理拘留或搜查', 'Un kordor kavo prena o miri ena sina kvelo']], ['rude', ['侮辱、歧视', 'Un kordor kavo parlo kontra ena']], ['fail', ['报警后不处理', 'Ena kavo klamo al kordors, mi olus ni kavo fara']], ['other', ['其他', 'Altrik']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'when', kind: 'date', n: ['什么时候发生的？', 'En kve kana?'], short: ['日期', 'Kana'], valid: dateBefore(312) },
    { id: 'where', kind: 'text', n: ['在哪里发生的？', 'Kvepa?'], short: ['地点', 'Kvepa'], hint: ['门牌、路口或最近的车站。', 'Al numra de al domra, al strada o al stasra proksim.'], empty: ['请填写地点。', 'Skrida kvepa, len.'] },
    { id: 'badge', kind: 'text', n: ['警号（如果知道）', 'Al numra de al kordor'], short: ['警号', 'Numra'], optional: true, hint: ['不知道可以不填。', 'Si ena ni sable, ena povu ni skrida.'] },
    { id: 'story', kind: 'textarea', n: ['请写明经过', 'Skrida kve kavo fara'], short: ['经过', 'Kve kavo fara'], hint: ['按时间顺序写。有证人的写明。', 'Skrida komo olu kavo fara. Si un kina kavo miri olu, skrida anke.'], empty: ['请写明经过。', 'Skrida kve kavo fara, len.'], valid: (v) => v.length < 10 ? ['请写得具体一些。', 'Skrida mora, len.'] : null },
    Qk.yn('secret', ['要对警察机关保密您的身份吗？', 'Ena volenu ke vira ni parlo tev namra vi al kordors?'], ['身份保密', 'Namra'], { hint: ['保密时，调查人员仍会知道您是谁，但不告诉被投诉的警察机关。', 'Al kinas ke reviza kiru sable tev namra, mi olus ni parlo olu vi al ofra de kordors.'] }),
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'what' }, { id: 'secret' }],
  local: ['where', 'badge', 'story', 'name'],
  done: ['调查已结束', 'Al reviza kavo fina'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['调查中', 'Vira kasta reviza olu'], ['已答复', 'Vira kavo respo']],
  flow: (q, H, c) => {
    const acc = H.W(H.d0, 2 + H.r(4, 3));
    H.accept(['国家监察委员会已收到您的投诉。', 'Inspektkonsil kavo prena tev parlal.']);
    H.step(acc, [`已立案，案件编号 IK-${String(H.h % 100000).padStart(5, '0')}，负责人会写信与您联系。`, `Vira kavo aksepa tev parlal; al numer esta IK-${String(H.h % 100000).padStart(5, '0')}. Al kina responsiv kiru skrida vi ena.`]);
    let d = acc;
    if (H.r(5, 3) !== 0) { const m = H.W(acc, 6 + H.r(7, 6)); H.step(H.W(acc, 3), [`请您 ${c.T(m)[0]} 来面谈；时间不合适的，回信改期。`, `Vira klamo ena por parlo en ${c.T(m)[1]}; si ena ni povu venra en ta kara, skrida vi vira.`]); d = H.step(m, ['已面谈，正在调取现场记录、证人陈述和执勤记录。', 'Vira kavo parlo ko ena; vira kasta prena al arkivas, al parlals de al kinas ke kavo miri, ko al arkiva de al kordor.']); }
    let end = H.W(acc, 36 + H.r(9, 14));
    if (H.r(12, 5) === 0) { H.step(H.W(acc, 50), ['案情复杂，调查延长一次，最多 52 日。延长的理由已书面告知。', 'Ta kvelo esta grava; vira devu mora kara, ni mora pra 52 kanas. Vira kavo skrida al kvelo vi ena.']); end = H.W(acc, 80 + H.r(14, 20)); }
    const r = H.r(16, 10);
    H.done(end, r < 4 ? ['调查结束：投诉属实。涉事警察已受处分，处理决定书已寄给您。对结果不服的，可以向法院起诉。', 'Al reviza kavo fina: kve ena kavo parlo esta verdik. Vira kavo punital al kordor; al torma de al dekral trava vi ena. Si ena ni aksepa olu, ena povu dovo al kvelo vi al tribunal.'] : r < 7 ? ['调查结束：投诉部分属实。处理决定书已寄给您。对结果不服的，可以向法院起诉。', 'Al reviza kavo fina: un parta de kve ena kavo parlo esta verdik. Al torma de al dekral trava vi ena. Si ena ni aksepa olu, ena povu dovo al kvelo vi al tribunal.'] : ['调查结束：没有找到足够的证据证明警察违法或失职。理由已书面告知。对结果不服的，可以向法院起诉。', 'Al reviza kavo fina: vira ni kavo viski al pruvas ke al kordor kavo brisa al leksmo. Vira kavo skrida al kvelo vi ena. Si ena ni aksepa olu, ena povu dovo al kvelo vi al tribunal.']);
  },
});

/* ---------- 文书认证（外事与外交部） ---------- */
const DOCS = [['birth', ['出生证明', 'Naksatorma']], ['school', ['学历证书', 'Verdatorma de skolra']], ['court', ['法院判决书', 'Dekral de tribunal']], ['marry', ['婚姻证明', 'Torma de mevra']], ['firm', ['企业登记证', 'Torma de registral de merkorpa']], ['other', ['其他阿特利尔文书', 'Altrik torma de Ataliar']]];
const DA = kit({
  id: 'document-legalisation', dept: 'eks', prefix: 'DA', org: ['外事与外交部', 'Eksalofra'], at: ['外事与外交部认证处', 'Al ofra de verdamo, Eksalofra'],
  n: ['申请文书认证', 'Prevalo un verdamo de torma'], x: ['供在国外使用；每份 15 镑', 'Por lo taras; 15 pagals por un torma'],
  start: {
    p: [['阿特利尔文书拿到国外使用时，常常需要先经本部认证。认证证明的是文书上的印章和签名是真的，不证明文书内容。', 'Si ena devu servo ko un torma de Ataliar en lo tara, ena porva devu prena al verdamo de ta ofra primik. Al verdamo parlo ke al stempla ko al signmo su al torma esta verdik; olu ni parlo ke kve al torma parlo esta verdik.'],
      ['先确认对方国家是否要求认证，有些国家不要求。本部只认证阿特利尔文书，不认证译文。', 'Primik, kverido si al tara volenu un verdamo; uns taras ni volenu olu. Ta ofra verda sola al tormas de Ataliar, ni al tormas de al transparlor.']],
    kv: [[['费用', 'Kosta'], ['每份 15 镑', '15 pagals por un torma']], [['办理时间', 'Kara'], ['当面领取 5 日；邮寄 13 日', '5 kanas si ena prena olu en al ofra; 13 kanas tra al Skrimos']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'doc', kind: 'radio', n: ['要认证哪一种文书？', 'Kve torma?'], short: ['文书', 'Torma'], opts: DOCS, empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('lande', ['这份文书是兰德政府时期签发的吗？', 'Al nalgov kavo dovo ta torma?'], ['兰德政府时期签发', 'Nalgov'], { hint: ['已被宣布无效的兰德政府文书不能认证。', 'Vira ni povu verda al tormas de al nalgov ke ni esta valgiv.'] }),
    { id: 'copies', kind: 'number', n: ['几份？', 'Kve numra de tormas?'], short: ['份数', 'Numra'], empty: ['请填写份数。', 'Skrida al numra, len.'], valid: (v) => v < 1 || v > 20 ? ['每次 1 到 20 份。', 'De 1 vi 20.'] : null },
    { id: 'how', kind: 'radio', n: ['怎样交件和领取？', 'Kve ena dovo ko prena al tormas?'], short: ['交件方式', 'Vera'], opts: [['desk', ['到认证处当面交件和领取（叙拉古枫叶路）', 'En al ofra de verdamo, Strada de al Folia en Syrakuse']], ['post', ['用法定专递寄来，办好后寄回', 'Tra al Skrimos; vira re-dovo olu tra al Skrimos']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.name(), Qk.ok(),
  ],
  notes: (a) => [[`费用 ${15 * a.copies} 镑（${a.copies} 份 × 15 镑）。`, `Al kosta esta ${15 * a.copies} pagals (${a.copies} × 15 pagals).`], a.how === 'post' ? ['请把文书原件和身份证件复印件用法定专递寄到认证处，信封上写参考编号。', 'Dovo al tormas ko un torma re-skridit de tev siviltorma vi al ofra de verdamo tra al Skrimos; skrida al numer su al skrimo.'] : ['请带文书原件和身份证件到认证处交件。', 'Prena al tormas ko tev siviltorma vi al ofra de verdamo.']],
  code: [{ id: 'doc' }, { id: 'lande', show: false }, { id: 'copies', lab: ['份数', 'Numra'], max: 21 }, { id: 'how' }],
  local: ['name'],
  done: ['认证已办好', 'Vira kavo verda al tormas'], no: ['不能认证', 'Vira ni povu verda al torma'],
  flow: (q, H) => {
    H.accept(); const post = q.v.how === 'post';
    const k = H.ask(H.W(H.d0, 1), post ? ['等待收到文书原件。', 'Vira devu prena al tormas.'] : ['请到认证处交件。', 'Prena al tormas vi al ofra de verdamo.']);
    const d = H.got(H.W(k, post ? 3 + H.r(4, 4) : 1 + H.r(4, 3)));
    if (q.v.lande === 'yes' && H.r(7, 2) === 0) { H.no(H.W(d, 3), ['这份兰德政府时期的文书已被宣布无效，不能认证。原件和费用已退还。您可以向市议会登记处申请重新出具。', 'Ta torma de al nalgov ni esta valgiv; vira ni povu verda olu. Vira re-dovo al torma ko al pagal. Ena povu prevalo un torma rezik en al Registralofra.']); return; }
    if (H.r(9, 12) === 0) H.step(H.W(d, 2), ['正在向签发机关核实签名。', 'Vira miri al signmo ko al ofra ke kavo dovo al torma.']);
    H.done(H.W(d, post ? 8 + H.r(11, 3) : 3 + H.r(11, 2)), post ? ['认证已办好，文书已按法定专递寄回。', 'Vira kavo verda al tormas; olus trava vi ena tra al Skrimos.'] : ['认证已办好，请凭身份证件到认证处领取。', 'Vira kavo verda al tormas. Prena olus en al ofra de verdamo ko tev siviltorma.']);
  },
  facts: (q, J, c) => [[['费用', 'Kosta'], c.bi(money(15 * q.v.copies))]],
});

/* ---------- 国防部 ---------- */
const DEF = ['国防部', 'Defralofra'];
const RANGE = [['tor', ['托尔斯克训练场（托尔斯克省）', 'Torsk']], ['sten', ['斯滕达尔训练场（格里姆霍尔德省）', 'Stendal']], ['volk', ['沃尔克瓦恩训练场（萨尔森省）', 'Vorkvarn']], ['ost', ['奥斯特沃恩近海（叙拉古）', 'Maro de Ostvorn']]];
const DC = kit({
  id: 'training-damage', dept: 'def', prefix: 'DC', org: DEF,
  n: ['实弹训练损失赔偿', 'Re-pagal si al enstral kavo brisa tev materlas'], x: ['26 日内申请；26 日内派人核实', 'Ante 26 kanas'],
  start: {
    p: [['实弹训练造成财产损失的，可以在 26 日内向国防部提出赔偿申请。本部在 26 日内派人核实，并书面告知结果。', 'Si al enstral kavo brisa tev domra o tev materlas, ena povu prevalo un re-pagal vi Defralofra ante 26 kanas. Vira kiru miri olu ante 26 kanas, ko skrida al resulti vi ena.'],
      ['请保留损坏的物品和现场，拍照留底。核实人员到场前不要清理。', 'Perma al materlas brisit ko al mela komo olus esta; fara lumpikras. Nova lustra olus ante al kinas de vira venra.']],
    kv: [[['期限', 'Limta'], ['损失发生后 26 日内', 'Ante 26 kanas']], [['费用', 'Kosta'], ['免费', 'Sina kosta']]],
  },
  declare: ['提交即表示您确认以上回答真实。虚报损失的，依法追究责任。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik. Si un kina skrida un perda ke ni esta, vira punital olu.'],
  q: [
    { id: 'range', kind: 'radio', n: ['靠近哪一个训练场？', 'Proksim kve kantra de enstral?'], short: ['训练场', 'Kantra'], opts: RANGE, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'when', kind: 'date', n: ['损失是哪一天发生的？', 'En kve kana?'], short: ['发生日期', 'Kana'], valid: (v, a, c) => { const d = c.now.day - c.E.dateToDay(v[0], v[1], v[2]); return d < 0 ? ['日期不能晚于今天。', 'Al kana ni povu esta posta takana.'] : d > 26 ? ['已经超过 26 日，不能再网上申请。请写信给国防部说明逾期的原因。', 'Ta esta mora pra 26 kanas ante. Skrida vi Defralofra por ke ena parlo por kvelo.'] : null; } },
    { id: 'loss', kind: 'radio', n: ['损失了什么？', 'Kve kavo brisa?'], short: ['损失', 'Perda'], opts: [['house', ['房屋、围栏或其他建筑', 'Un domra o un altrik forga']], ['herd', ['牲畜', 'Al melavivantas']], ['car', ['车辆或船只', 'Un mekana de travla o un nava']], ['other', ['其他财物', 'Altrik materlas']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.money('amt', ['您估计的损失金额', 'Kve pagal ena pense ke ena kavo perda?'], ['估计金额', 'Pagal'], { valid: (v) => v < 1 ? ['请填写金额。', 'Skrida al pagal, len.'] : v > 999990 ? ['金额太大，请写信给国防部。', 'Skrida vi Defralofra, len.'] : null }),
    { id: 'story', kind: 'textarea', n: ['请写明时间、地点和经过', 'Skrida al kara, al mela ko kve kavo fara'], short: ['经过', 'Kve kavo fara'], empty: ['请写明经过。', 'Skrida kve kavo fara, len.'] },
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'range' }, { id: 'loss' }, { id: 'amt', lab: ['申请金额', 'Pagal'], max: 100000, of: (a) => Math.round(a.amt / 10), fmt: (k) => money(k * 10) }],
  local: ['story', 'name'],
  done: ['赔偿已决定', 'Vira kavo dekra al re-pagal'], no: ['不予赔偿', 'Vira ni re-paga'],
  flow: (q, H, c) => {
    H.accept(['国防部已收到您的赔偿申请。', 'Defralofra kavo prena tev prevalal.']);
    const v = H.W(H.d0, 5 + H.r(4, 12));
    H.step(H.W(H.d0, 2), [`核实人员将于 ${c.T(v)[0]} 到场，请保留现场。`, `Al kinas de vira kiru venra en ${c.T(v)[1]}; perma al mela komo olu esta.`]);
    H.step(v, ['已到场核实，并与当天的训练记录比对。', 'Vira kavo miri al mela, ko al arkiva de al enstral de ta kana.'], 14);
    const dec = H.W(v, 4 + H.r(7, 6)), a = q.v.amt * 10, r = H.r(10, 10);
    if (r < 2) { H.no(dec, ['核实结果：损失不是实弹训练造成的，或当天该训练场没有训练。理由已书面告知。您可以在 26 日内申请复议。', 'Al resulti: al enstral ni kavo brisa ta, o ni un enstral kavo esta en ta kana. Vira kavo skrida al kvelo vi ena. Ante 26 kanas, ena povu prevalo ke vira re-miri olu.']); return {}; }
    const pay = r < 6 ? a : Math.round(a * (.5 + H.r(13, 4) / 10) / 10) * 10;
    H.done(dec, [`核实结果：同意赔偿 ${pounds(pay)} 镑${pay < a ? '（按核实的损失计算）' : ''}，13 日内汇出。`, `Al resulti: vira re-paga ${pounds(pay)} pagals${pay < a ? ' (komo al perda ke vira kavo miri)' : ''} ante 13 kanas.`]);
    H.step(H.W(dec, 6 + H.r(15, 6)), [`${pounds(pay)} 镑已汇出。`, `Vira kavo dovo ${pounds(pay)} pagals.`], 11);
    return { pay };
  },
});

const MS = kit({
  id: 'missing-soldier', dept: 'def', prefix: 'MS', org: DEF, at: ['国防部档案处', 'Al ofra de arkivas, Defralofra'],
  n: ['寻找失踪的军人', 'Viski al soldiks perdit'], x: ['AG 2083 至 2092 年间失去联系的人', 'Al kinas perdit de 2083 vi 2092'],
  start: {
    p: [['兰德政府没有如实记录伤亡。国防部档案处正在重新核对每一个名字。家人和朋友可以写信，告诉我们失踪者的情况。无论结果如何，我们都会回信。', 'Al nalgov ni kavo skrida verdik al morkit ko al kinas ke kavo avra vunda. Al ofra de arkivas de Defralofra kasta re-lerda al soma namra. Al dorvas ko al amikas povu skrida vi vira kve olu sable de al kina perdit. Anke kve vira viski, vira kiru respo.'],
      ['适用于 AG 2083 年至 AG 2092 年 12 月 16 日期间，在兰德政府的军队、立宪联盟的部队或者城市突击队中服役，此后失去联系的人。我们不问失踪者当时在哪一边。', 'Por al kinas ke kavo servo en al armada de al nalgov, en al legionas de al Konstitkeltal o en al stormkorp, de 2083 vi 16 de Dedovkama 2092, ko posta kavo perda. Vira ni kverido en kve parta olu kavo esta.'],
      ['这份网上申请会留下书面记录，效力和写信相同。照片、信件和旧证件请用法定专递寄来，登记完毕即寄回。', 'Ta prevalal esta un torma skridit, egal ko un skrimo. Dovo al lumpikras, al skrimos ko al tormas velkarik tra al Skrimos; vira re-dovo olus posta vira registra olus.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['截止', 'Limta'], ['没有截止日期', 'Ni un limta']], [['回信', 'Respo'], ['26 日内确认，此后每有消息即写信', 'Ante 26 kanas; posta, ven vira avra un parlal rezik']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'unit', kind: 'radio', n: ['失踪者当时在哪支部队？', 'En kve armada al kina perdit kavo servo?'], short: ['部队', 'Armada'], opts: [['lande', ['兰德政府的军队', 'Al armada de al nalgov']], ['league', ['立宪联盟的部队', 'Al legionas de al Konstitkeltal']], ['city', ['城市突击队', 'Al stormkorp']], ['unknown', ['不清楚', 'Ena ni sable']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'last', kind: 'number', n: ['最后一次联系是在哪一年？', 'En kve kavora ena kavo parlo ko olu fina?'], short: ['最后联系', 'Kavora'], empty: ['请填写年份。', 'Skrida al kavora, len.'], valid: (v) => v < 2083 || v > 2092 ? ['年份应在 2083 到 2092 之间。', 'De 2083 vi 2092.'] : null },
    { id: 'rel', kind: 'radio', n: ['您和失踪者是什么关系？', 'Kvera esta al kina perdit por ena?'], short: ['关系', 'Kvera'], opts: [['parent', ['父母', 'Para o mana']], ['child', ['子女', 'Avika']], ['sib', ['兄弟姐妹', 'Frelna']], ['mate', ['配偶或伴侣', 'Komra']], ['friend', ['朋友或战友', 'Amika']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('dna', ['您愿意提供基因样本，与无名遗骸比对吗？', 'Ena volenu dovo un parta de tev sangra por al genoverdamo?'], ['基因比对', 'Genoverdamo'], { when: (a) => ['parent', 'child', 'sib'].includes(a.rel), hint: ['只限父母、子女和兄弟姐妹。比对免费，样本只用于比对，完成后即行销毁。', 'Sola por al para, al avikas ko al frelnas. Olu esta sina kosta; vira servo ko olu sola por ta, ko posta vira brisa olu.'] }),
    { id: 'who', kind: 'text', n: ['失踪者的名字、家族和出生地', 'Al namra, al dorva ko al mela de naksal de al kina perdit'], short: ['失踪者', 'Kina perdit'], hint: ['只留在您的设备上，档案处会另行写信核对。', 'Olu perma sola su tev mekana.'], empty: ['请填写名字。', 'Skrida al namra, len.'] },
    { id: 'more', kind: 'textarea', n: ['毛色、旧伤、所在部队、最后一次联系的地点', 'Al kolra, al vundas, al armada ko al mela fina'], short: ['其他情况', 'Mora'], optional: true },
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'unit' }, { id: 'last', lab: ['最后联系', 'Kavora'], max: 10, of: (a) => a.last - 2083, fmt: (k) => [`AG ${2083 + k} 年`, `${2083 + k}`] }, { id: 'rel', show: false }, { id: 'dna', opts: ['no', 'yes'], labs: [['否', 'Ni'], ['是', 'Si']], lab: ['基因比对', 'Genoverdamo'], of: (a) => a.dna || 'no' }],
  local: ['who', 'more', 'name'],
  stages: [['已收到', 'Vira kavo prena olu'], ['正在查找', 'Vira kasta viski'], ['已有消息', 'Vira avra un parlal rezik']],
  done: ['已有消息', 'Vira avra un parlal rezik'],
  flow: (q, H, c) => {
    H.accept(['档案处已收到您的来信。', 'Al ofra de arkivas kavo prena tev skrimo.']);
    const k = H.W(H.d0, 8 + H.r(4, 14));
    H.step(k, [`已回信确认，案件编号 DF-${String(H.h % 100000).padStart(5, '0')}。核对一个名字可能需要很长时间，每有新的消息我们都会写信。`, `Vira kavo respo; al numer esta DF-${String(H.h % 100000).padStart(5, '0')}. Ta porva devu forte kara; vira kiru skrida vi ena ven vira avra un parlal rezik.`]);
    if (q.v.dna === 'yes') H.step(H.W(k, 5), ['采样包已寄出。请按说明取样后寄回。', 'Vira kavo dovo al materlas por al genoverdamo; dovo olu re komo al torma parlo.']);
    const r = H.r(8, 10), end = r < 4 ? H.W(k, 40 + H.r(11, 120)) : Infinity;
    for (let t = H.W(k, 78), i = 0; t < Math.min(end, c.now.day + 400) && i < 8; t = H.W(t, 78), i++) H.step(t, ['暂时没有新的消息。我们仍在查找，包括其他国家的档案和战俘名单。', 'Vira ni avra un parlal rezik takana. Vira kasta viski, anke en al arkivas de lo taras ko en al tormas de al soldiks ke lo taras kavo prena.']);
    if (isFinite(end)) H.done(end, ['档案处找到了与失踪者有关的记录。详情已写信寄出；您可以来信预约，到档案处面谈。', 'Al ofra de arkivas kavo viski al arkivas de al kina perdit. Vira kavo skrida vi ena; ena povu skrida vi vira, ko venra por parlo.']);
  },
});

const UX = kit({
  id: 'ordnance-survey', dept: 'def', prefix: 'UX', org: DEF, at: ['宪兵排爆队', 'Al stormkorp'],
  n: ['施工前申请宪兵探测未爆弹药', 'Prevalo ke al stormkorp miri al mela ante al obra'], x: ['巷战街区开挖前；免费', 'Ante al forgons trega; sina kosta'],
  start: {
    p: [['在八月革命的巷战街区开挖前，施工单位可以申请宪兵先行探测，不收费。请在开工前至少 13 日申请。', 'Ante al forgons trega en al stradas kepa al belgal kavo esta, al obrakorpa povu prevalo ke al stormkorp miri al mela primik; olu esta sina kosta. Prevalo 13 kanas ante al obra o mora.'],
      ['已经挖出可疑物体的，不要用这张表：不要碰它，退开至少 200 米，拨 999。', 'Si ena kavo viski un materla ke porva esta un bomra, ni servo ko ta tabra: nova palmi olu, retra 200 m o mora, ko klamo 999.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['提前', 'Kara'], ['开工前至少 13 日', '13 kanas ante al obra']]],
    warn: ['已经挖出可疑物体的，请立即拨 999。', 'Si ena kavo viski un bomra, klamo 999 takana.'],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'site', kind: 'radio', n: ['在哪里开挖？', 'Kvepa ena kiru trega?'], short: ['开挖类型', 'Kvepa'], opts: [['build', ['建筑工地', 'Un mela de forga']], ['road', ['道路或管线沟槽', 'Un strada o al vera de un termotral']], ['cellar', ['老建筑的地下室或防空洞', 'Un domra velkarik, sub al strada']], ['river', ['河床或港口', 'Un riva o un portra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'start', kind: 'date', n: ['计划哪一天开工？', 'En kve kana al obra naksa?'], short: ['开工日期', 'Kana'], valid: dateAfter(13, 255) },
    { id: 'size', kind: 'radio', n: ['开挖范围多大？', 'Kve gorka?'], short: ['范围', 'Gorka'], opts: [['s', ['一栋楼或一段街道以内', 'Un domra o un parta de strada']], ['m', ['一个街区', 'Un kantra de stradas']], ['l', ['几个街区或更大', 'Mora pra un kantra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.post(), { id: 'firm', kind: 'text', n: ['施工单位名称', 'Al namra de al obrakorpa'], short: ['施工单位', 'Obrakorpa'], empty: ['请填写名称。', 'Skrida al namra, len.'] }, Qk.ok(),
  ],
  code: [{ id: 'site' }, { id: 'size' }, { id: 'lead', lab: ['距开工', 'Kanas'], max: 256, of: (a, c) => c.E.dateToDay(...a.start) - c.now.day, fmt: (k) => [`${k} 日`, `${k} kanas`], show: false }],
  local: ['firm'],
  done: ['探测已完成', 'Al miral kavo fina'],
  flow: (q, H, c) => {
    H.accept(['宪兵排爆队已受理探测申请。', 'Al stormkorp kavo aksepa tev prevalal.']);
    const st = H.d0 + q.v.lead, days = { s: 1, m: 2, l: 4 }[q.v.size], go = Math.max(H.W(H.d0, 2), st - 3 - days);
    H.step(H.W(H.d0, 1), [`探测定在 ${c.T(go)[0]}，约 ${days} 日。请在当天清空现场。`, `Al miral esta en ${c.T(go)[1]}, por ${days} kanas. Lustra al mela por ta kana.`]);
    H.step(go, ['探测开始，现场周围 200 米内暂停通行。', 'Al miral naksa. Nova entra 200 m proksim al mela.'], 9);
    const end = H.W(go, days), r = H.r(9, q.v.site === 'cellar' || q.v.site === 'river' ? 3 : 6);
    if (r === 0) { H.step(end, ['发现未爆弹药，已就地处理并运走。', 'Al stormkorp kavo viski un bomra; olu kavo prena olu.'], 13); H.done(H.W(end, 1), ['探测完成：发现的弹药已全部移除，可以按计划开工。探测报告已寄出。', 'Al miral kavo fina: al stormkorp kavo prena al soma bomras. Al obra povu naksa. Al torma trava vi ena.']); }
    else H.done(end, ['探测完成：没有发现弹药，可以按计划开工。开挖中如仍发现可疑物体，请立即停工并拨 999。', 'Al miral kavo fina: ni un bomra. Al obra povu naksa. Si ena viski un materla ke porva esta un bomra, fina al obra ko klamo 999.'], 16);
  },
});

export default [PA, CC, HL, PC, DA, DC, MS, UX];
