// 教育与科学部、卫生农业与环境部（含国民保健署、市议会食品检查处、国家监察委员会受理的事项）的网上办事。
// 依据：科研伦理审查先由大学伦理委员会初审、本部复核，52 日；强制性神经改造和生物武器研究永久禁止，不受理；
// 对学术的干预由国家监察委员会 5 日内受理；食品举报一日内到场；被改造的人申请国民保健署免费治疗不需要说明经过。
// 大气层外科研许可（新指南）：由教育与科学部受理，高度 100 公里以上；许可 12 个月；涉及军事敏感轨道的须国防部会签；
// 约 30 个办公日，不设加急，申请免费（新定，待审）。
import { kit, Qk } from './kit.js?v=fm2';

const ENS = ['教育与科学部', 'Enstrareskofra'], SAL = ['卫生、农业与环境部', 'Salvagriktarelofra'], IK = ['国家监察委员会', 'Inspektkonsil'];
const START = ['开始审核。', 'Vira kasta reviza olu.'];

/* ---------- 大气层外科研许可 ---------- */
const KIND = [['astro', ['天文观测', 'Miri al astromela']], ['air', ['高层大气物理', 'Al reskal de al seiral supra']], ['space', ['空间天气监测', 'Al miral de al seiral de al astromela']], ['sat', ['卫星实验', 'Un reskal ko un esiramek']], ['rocket', ['探空火箭发射', 'Dovo un astromek de reskal en al astromela']]];
const SP = kit({
  id: 'space-research', dept: 'ens', prefix: 'SP', org: ENS,
  n: ['申请大气层外科研许可', 'Prevalo un permital de reskal en al astromela'], x: ['高度 100 公里以上的研究；许可 12 个月', 'Supra 100 km; al permital esta valgiv por 12 kamas'],
  start: {
    p: [['研究活动的最高高度超过 100 公里（大气层外）的，开始以前须取得教育与科学部的科研许可。在联邦登记的科研机构、大学，或者持有科研资质的个人可以申请。', 'Si un reskal ira supra 100 km, en al astromela, ena devu prena un permital de al Enstrareskofra ante olu naksa. Al ofras de reskal ko al universals de Ataliar, ko al reskrors ke avra un verdatorma de reskal, povu prevalo.'],
      ['审批约 30 个办公日：先审资质，再由专家委员会评估方案。涉及军事敏感轨道区域的，还要国防部会签。许可有效期 12 个月，期满可以申请续期。', 'Al reviza esta preste 30 kanas de obra: primik al verdatorma, posta un konsil de reskrors miri al plana. Si al reskal ira en al rutras de al esirameks de al armada, al Defralofra devu aksepa olu anke. Al permital esta valgiv por 12 kamas; posta, ena povu prevalo re.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['审批', 'Kara'], ['约 30 个办公日', 'Preste 30 kanas de obra']], [['有效期', 'Valgiv'], ['12 个月', '12 kamas']]],
  },
  declare: ['提交即表示您确认以上回答真实，并遵守许可的条件。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik, ko ena kiru korda al nordova de al permital.'],
  stopAfter: ['height'],
  stop: (a) => a.height !== undefined && a.height <= 100 ? [['不需要本许可', 'Ena ni devu avra ta permital'], ['最高高度不超过 100 公里的高层大气研究，不需要大气层外科研许可。涉及人体或个人数据的，仍须伦理审查；放飞气球或火箭的，请遵守联邦交通局的空域规定。', 'Si al reskal ni ira supra 100 km, ena ni devu avra ta permital. Si olu esta su al korpo o al numras de kinas, olu devu prena al reviza de nordal; ko korda al nordova de al Travofra por al aira.']] : null,
  q: [
    { id: 'who', kind: 'radio', n: ['谁来申请？', 'Kvera prevalo?'], short: ['申请人', 'Kvera'], opts: [['inst', ['在联邦登记的科研机构或大学', 'Un ofra de reskal o un universal de Ataliar']], ['person', ['持有科研资质的个人', 'Un reskror ko un verdatorma de reskal']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'kind', kind: 'radio', n: ['研究类型', 'Kve reskal?'], short: ['研究类型', 'Reskal'], opts: KIND, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'height', kind: 'number', n: ['研究活动的最高高度', 'Kve km supra ira al reskal?'], short: ['最高高度', 'Km'], unit: ['公里', 'km'], hint: ['地面观测的，填所观测对象的高度。', 'Si ena miri de al mela, skrida al km de kve ena miri.'], empty: ['请填写高度。', 'Skrida al km, len.'], valid: (v) => v < 1 || v > 999999 ? ['请填写 1 到 999999 之间的数字。', 'De 1 vi 999999.'] : null },
    { id: 'start', kind: 'date', n: ['计划哪一天开始？', 'En kve kana al reskal naksa?'], short: ['开始日期', 'Kana'], hint: ['最早 30 个办公日以后。', 'Preste 30 kanas de obra posta takana, o mora.'], valid: (v, a, c) => { const d = c.E.dateToDay(v[0], v[1], v[2]) - c.now.day; return d < 1 ? ['开始日期须在今天以后。', 'Al kana devu esta posta takana.'] : d > 312 ? ['开始日期不能晚于一年以后。', 'Ni posta un kavora.'] : null; } },
    { id: 'months', kind: 'number', n: ['研究持续几个月？', 'Por kve numra de kamas?'], short: ['持续月数', 'Kamas'], unit: ['个月', 'kamas'], empty: ['请填写月数。', 'Skrida al kamas, len.'], valid: (v) => v < 1 || v > 12 ? ['一份许可最长 12 个月。', 'Ni mora pra 12 kamas.'] : null },
    Qk.yn('mil', ['会进入军事敏感轨道区域吗？', 'Al reskal ira en al rutras de al esirameks de al armada?'], ['军事敏感轨道', 'Armada'], { hint: ['不清楚的选「是」，由国防部判断。', 'Si ena ni sable, dekra "Si"; al Defralofra kiru parlo.'] }),
    Qk.yn('haz', ['会使用放射性材料或火箭推进剂吗？', 'Ena kiru servo ko materlas grava por al korpo, komo al fogra de astromek?'], ['危险材料', 'Materlas']),
    { id: 'org', kind: 'text', n: ['机构名称或申请人姓名', 'Al namra de al ofra o de al reskror'], short: ['申请人名称', 'Namra'], empty: ['请填写名称。', 'Skrida al namra, len.'] },
    { id: 'plan', kind: 'textarea', n: ['研究目标、方法和设备', 'Kve al reskal volenu sable, kve ena kiru fara, ko al materlas'], short: ['研究方案', 'Plana'], hint: ['列出主要设备的功率和频率。完整方案请用法定专递寄来。', 'Skrida al forsa de al mekanas. Dovo al plana soma tra al Skrimos.'], empty: ['请写明研究方案。', 'Skrida al plana, len.'], valid: (v) => v.length < 20 ? ['请写得具体一些。', 'Skrida mora, len.'] : null },
    Qk.ok(),
  ],
  notes: (a, c) => { const o = [], d = c.E.dateToDay(...a.start) - c.now.day; if (d < 40) o.push(['离开始日期不到 30 个办公日，许可可能来不及签发。', 'Al kana esta ante 30 kanas de obra; al permital porva venra posta.']); if (a.mil === 'yes') o.push(['申请会转国防部会签，可能多需要 13 日。', 'Vira kiru dovo al prevalal vi al Defralofra; olu porva devu 13 kanas mora.']); return o; },
  code: [{ id: 'who' }, { id: 'kind' }, { id: 'months', lab: ['持续月数', 'Kamas'], max: 13, fmt: (k) => [`${k} 个月`, `${k} kamas`] }, { id: 'mil' }, { id: 'haz' }, { id: 'lead', lab: ['距开始', 'Kanas'], max: 313, of: (a, c) => c.E.dateToDay(...a.start) - c.now.day, show: false }],
  local: ['org', 'plan'],
  done: ['许可已签发', 'Vira kavo dovo al permital'], no: ['许可未获批准', 'Vira ni kavo dovo al permital'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['资质审核', 'Al verdatorma'], ['专家评估', 'Al konsil de reskrors'], ['已决定', 'Vira kavo dekra']],
  flow: (q, H) => {
    H.accept();
    let d = H.step(H.W(H.d0, 2), ['资质审核：正在核对机构登记或个人科研资质。', 'Vira kasta miri al registral de al ofra o al verdatorma de al reskror.']);
    if (q.v.who === 'person' && H.r(4, 4) === 0) { const k = H.ask(H.W(d, 3), ['需要补充材料：请在 26 日内寄来科研资质证书的认证副本。', 'Vira devu mora tormas: ante 26 kanas, dovo un torma re-skridit de tev verdatorma de reskal.']); d = H.got(H.W(k, 6 + H.r(6, 8))); }
    d = H.step(H.W(d, 6 + H.r(8, 4)), ['资质审核通过，方案已提交专家委员会评估。', 'Al verdatorma esta verdik; al konsil de reskrors kasta miri al plana.']);
    if (q.v.haz === 'yes') d = H.step(H.W(d, 5), ['专家委员会要求补充安全评估：推进剂或放射性材料的储存、运输和回收办法。', 'Al konsil volenu sable kve ena perma, trava ko re-prena al materlas grava.']);
    if (q.v.mil === 'yes') d = H.step(H.W(d, 4), ['已转国防部会签。', 'Vira kavo dovo al prevalal vi al Defralofra.'], 11, ['国防部', 'Defralofra']);
    const dec = H.W(d, 10 + H.r(10, 6) + (q.v.mil === 'yes' ? 8 : 0)), r = H.r(13, 12);
    if (q.v.mil === 'yes' && r === 0) { H.no(dec, ['国防部不同意：研究活动与军事轨道冲突。您可以修改轨道或高度后重新申请。', 'Al Defralofra ni aksepa olu: al reskal ira en al rutras de al armada. Kamba al rutra o al km, ko prevalo re.']); return; }
    if (q.v.kind === 'rocket' && r === 1) { H.no(dec, ['专家委员会认为发射场的安全距离不足，不予批准。理由已书面告知。', 'Al konsil pense ke al mela kvepa al astromek ira esta proksim al kinas; vira ni aproba olu. Vira kavo skrida al kvelo vi ena.']); return; }
    H.done(dec, ['许可已签发，许可证按法定专递寄出。研究结束后 26 日内请提交结题报告。', 'Vira kavo dovo al permital; al torma trava vi ena tra al Skrimos. Ante 26 kanas posta al reskal fina, dovo un torma de al resulti.']);
  },
  certBtn: ['打印科研许可', 'Fara un torma de al permital'],
  cert: (q, J, c, mine) => { const s = Math.max(J.dec + 1, q.day0 + q.v.lead); return {
    title: ['大气层外科研许可证', 'Permital de reskal en al astromela'], no: 'SP-' + q.ref.slice(-6),
    rows: [[['持证人', 'Kina'], mine?.a?.org ? c.esc(mine.a.org) : '—'], [['研究类型', 'Reskal'], c.bi(KIND.find((k) => k[0] === q.v.kind)[1])], [['有效期', 'Valgiv'], c.bi([`${c.T(s)[0]} 至 ${c.T(s + q.v.months * 26)[0]}`, `De ${c.T(s)[1]} vi ${c.T(s + q.v.months * 26)[1]}`])], [['国防部会签', 'Defralofra'], c.bi(q.v.mil === 'yes' ? ['已会签', 'Si'] : ['不需要', 'Ni'])]],
    foot: ['研究结束后 26 日内提交结题报告。许可不得转让。', 'Ante 26 kanas posta al reskal fina, dovo un torma de al resulti. Ena ni povu dovo ta permital vi un altrik kina.'] }; },
});

/* ---------- 科研伦理审查 ---------- */
const ET = kit({
  id: 'ethics-review', dept: 'ens', prefix: 'ET', org: ENS,
  n: ['申请科研伦理复核', 'Prevalo al re-reviza de nordal de reskal'], x: ['涉及人体、人体组织或个人数据的研究', 'Su al korpo, al partas de korpo o al numras de kinas'],
  start: {
    p: [['涉及人体、人体组织或个人数据的研究，开始之前必须通过伦理审查。先由所在大学的伦理委员会初审，通过后由本部复核。这张表用于申请本部复核。', 'Si un reskal esta su al korpo de kinas, su partas de korpo o su al numras de un kina, olu devu prena un reviza ante olu naksa. Al Konsil de nordal de al universal reviza primik; posta, ta ofra re-reviza. Ta tabra esta por al re-reviza.'],
      ['强制性神经改造和生物武器研究永久禁止，不接受申请。旧政权颁发的研究许可全部作废，继续使用其数据的，须重新审查。', 'Al remolda de nerva ko forsa, ko al reskal de bioarmikas, esta proibit por al soma kara; vira ni aksepa al prevalals. Al permitals de al nalgov ni esta valgiv; si un reskror volenu servo ko sev numras, olu devu prena un reviza rezik.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['审批', 'Kara'], ['52 日', '52 kanas']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  stopAfter: ['first', 'ban'],
  stop: (a) => a.first === 'no' ? [['请先通过大学伦理委员会初审', 'Al Konsil de nordal de al universal reviza primik'], ['向所在大学的伦理委员会提交研究方案和受试者知情同意书。初审通过后再来申请复核。', 'Dovo al plana ko al tormas de konvole vi al Konsil de nordal de tev universal. Posta olu aproba, venra re.']] : a.ban === 'yes' ? [['不受理', 'Vira ni aksepa ta prevalal'], ['强制性神经改造和生物武器研究永久禁止。违反本规定开展研究的，依法追究刑事责任，研究数据一律销毁。', 'Al remolda de nerva ko forsa, ko al reskal de bioarmikas, esta proibit por al soma kara. Si un kina fara ta reskal, vira punital olu, ko vira brisa al soma numras.']] : null,
  q: [
    Qk.yn('first', ['所在大学的伦理委员会已经初审通过了吗？', 'Al Konsil de nordal de tev universal kavo aproba al plana?'], ['大学初审', 'Universal']),
    Qk.yn('ban', ['研究是否涉及强制性神经改造或生物武器？', 'Al reskal esta su al remolda de nerva ko forsa o su bioarmikas?'], ['禁止的研究', 'Proibit']),
    { id: 'subj', kind: 'radio', n: ['研究对象', 'Su kve esta al reskal?'], short: ['研究对象', 'Su kve'], opts: [['body', ['活体受试者', 'Al kinas ke kiru esta en al reskal']], ['tissue', ['人体组织或样本', 'Al partas de korpo']], ['data', ['个人数据', 'Al numras de kinas']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('vuln', ['受试者中有未行冠礼年龄者、病人或被拘禁的人吗？', 'En al kinas, esta al avikas, al kinas ko malte o al kinas ke vira kavo prena?'], ['特殊受试者', 'Kinas ke devu mora korda']),
    Qk.yn('old', ['会使用兰德政府时期取得的数据吗？', 'Ena kiru servo ko al numras de al nalgov?'], ['旧政权数据', 'Nalgov']),
    { id: 'title', kind: 'text', n: ['研究题目', 'Al namra de al reskal'], short: ['题目', 'Namra'], empty: ['请填写题目。', 'Skrida al namra, len.'] },
    { id: 'uni', kind: 'text', n: ['大学伦理委员会的初审编号', 'Al numer de al Konsil de nordal de al universal'], short: ['初审编号', 'Numer'], empty: ['请填写初审编号。', 'Skrida al numer, len.'] },
    Qk.ok(),
  ],
  code: [{ id: 'subj' }, { id: 'vuln' }, { id: 'old' }],
  local: ['title', 'uni'],
  done: ['复核通过', 'Vira kavo aproba al reskal'], no: ['复核未通过', 'Vira ni kavo aproba al reskal'],
  flow: (q, H) => {
    H.accept(); let d = H.step(H.W(H.d0, 3), ['已向大学伦理委员会调取初审材料，开始复核。', 'Vira kavo prena al tormas de al Konsil de nordal de al universal; vira kasta re-reviza.']);
    if (q.v.vuln === 'yes') d = H.step(H.W(d, 8), ['涉及特殊受试者，已请两名外部委员加入复核。', 'Al reskal esta su kinas ke devu mora korda; dov kinas de lo ofras re-reviza anke.']);
    if (q.v.old === 'yes') d = H.step(H.W(d, 6), ['正在核查兰德政府时期数据的来源。以强迫或欺骗方式取得的数据不得使用。', 'Vira kasta miri kvepa al numras de al nalgov venra. Si al nalgov kavo prena olus ko forsa o sina al konvole, ena ni povu servo ko olus.']);
    if (H.r(5, 3) === 0) { const k = H.ask(H.W(d, 6), ['需要修改：请在 26 日内修改受试者知情同意书，写明受试者可以随时退出、要求删除数据。', 'Vira devu un kamba: ante 26 kanas, kamba al torma de konvole: al kinas povu sorta en al soma kara, ko povu prevalo ke vira desvalga sev numras.']); d = H.got(H.W(k, 6 + H.r(7, 10))); }
    const dec = H.W(d, 14 + H.r(9, 10));
    if (q.v.old === 'yes' && H.r(11, 3) === 0) H.no(dec, ['复核未通过：所用的兰德政府时期数据无法证明是在受试者同意下取得的。理由已书面告知。', 'Vira ni aproba al reskal: vira ni povu parlo ke al nalgov kavo prena al numras ko al konvole de al kinas. Vira kavo skrida al kvelo vi ena.']);
    else H.done(dec, ['复核通过。研究期间方案有重大修改的，须重新申请。', 'Vira kavo aproba al reskal. Si ena kamba al plana ko grava, prevalo re.']);
  },
});

/* ---------- 报告对学术的干预 ---------- */
const AI = kit({
  id: 'academic-interference', dept: 'ens', prefix: 'AI', org: IK,
  n: ['报告对学术的干预', 'Parlo de un kina ke nordaro al reskal'], x: ['由国家监察委员会独立受理', 'Inspektkonsil aksepa olu'],
  start: {
    p: [['如果有人要求您修改数据、压制发表，或者您因为研究受到报复，可以向国家监察委员会报告。涉及教育与科学部官员的，同样由国家监察委员会受理。', 'Si un kina nordaro ke ena kamba al numras o merka un publikal, o si ena ver ataka por tev reskal, ena povu parlo vi Inspektkonsil. Si al servons de al Enstrareskofra esta en al parlal, Inspektkonsil aksepa olu anke.'],
      ['调查期间，您的身份对被举报的一方保密。因为举报而受到降职、解聘或者其他报复的，同样可以报告，委员会会一并调查。', 'En al reviza, al kinas ke vira reviza ni sable tev namra. Si ena ver ataka por ke ena kavo parlo, parlo anke; vira kiru reviza ta ko al kvelo primik.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['受理', 'Kara'], ['5 日内', 'Ante 5 kanas']]],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'what', kind: 'radio', n: ['发生了什么？', 'Kve kavo fara?'], short: ['事项', 'Kve'], opts: [['data', ['被要求修改数据', 'Un kina kavo nordaro ke ena kamba al numras']], ['pub', ['发表被压制', 'Un kina kavo merka un publikal']], ['rev', ['因为研究受到报复', 'Ena kavo ver ataka por tev reskal']], ['fund', ['以经费要挟', 'Un kina kavo parlo ke ena kiru perda al pagal de reskal']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'by', kind: 'radio', n: ['干预来自哪里？', 'Kvera kavo fara olu?'], short: ['来自', 'Kvera'], opts: [['uni', ['所在大学或研究机构内部', 'En tev universal o tev ofra de reskal']], ['ens', ['教育与科学部的官员', 'Un servon de al Enstrareskofra']], ['gov', ['其他政府部门', 'Un altrik ofra de al Goverkorpa']], ['firm', ['企业或资助方', 'Un merkorpa o kvera dovo al pagal']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('proof', ['有书面证据吗？', 'Ena avra al pruvas skridit?'], ['书面证据', 'Pruvas'], { hint: ['有的话，立案后用法定专递寄来，信封上写案件编号。', 'Si ena avra olus, dovo olus tra al Skrimos posta vira aksepa al parlal.'] }),
    { id: 'story', kind: 'textarea', n: ['请写明经过', 'Skrida kve kavo fara'], short: ['经过', 'Kve kavo fara'], empty: ['请写明经过。', 'Skrida kve kavo fara, len.'] },
    Qk.name(), Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'what' }, { id: 'by' }, { id: 'proof' }],
  local: ['story', 'name'],
  done: ['调查已结束', 'Al reviza kavo fina'],
  stages: [['已收到', 'Vira kavo prena olu'], ['调查中', 'Vira kasta reviza olu'], ['已答复', 'Vira kavo respo']],
  flow: (q, H) => {
    H.accept(['国家监察委员会已收到您的报告。', 'Inspektkonsil kavo prena tev parlal.']);
    const acc = H.W(H.d0, 2 + H.r(4, 3));
    H.step(acc, [`已立案，案件编号 IK-${String(H.h % 100000).padStart(5, '0')}。您的身份对被举报的一方保密。`, `Vira kavo aksepa tev parlal; al numer esta IK-${String(H.h % 100000).padStart(5, '0')}. Al kinas ke vira reviza ni sable tev namra.`]);
    const end = H.W(acc, 30 + H.r(7, 26));
    H.done(end, H.r(11, 2) === 0 ? ['调查结束：干预属实。委员会已要求所在单位纠正，并移送有关机关处理。结果已书面告知。', 'Al reviza kavo fina: kve ena kavo parlo esta verdik. Inspektkonsil kavo nordaro ke al ofra kamba olu, ko kavo dovo al kvelo vi al ofras responsiv. Vira kavo skrida vi ena.'] : ['调查结束：结果已书面告知。对结果不服的，可以向法院起诉。', 'Al reviza kavo fina; vira kavo skrida al resulti vi ena. Si ena ni aksepa olu, ena povu dovo al kvelo vi al tribunal.']);
  },
});

/* ---------- 进入荒野登记 ---------- */
const COMM = [['sat', ['卫星电话', 'Distaparlo de esiramek']], ['radio', ['无线电台', 'Radio']], ['beacon', ['求救信标', 'Un klamek lev']], ['none', ['不携带', 'Ni un']]];
const WR = kit({
  id: 'wilderness-trip', dept: 'sal', prefix: 'WR', org: SAL, at: ['自然保护署', 'Al ofra de korda de al vildra'],
  n: ['登记进入荒野的路线', 'Registra tev rutra en vildra'], x: ['采集、露营、狩猎、远行；免费', 'Por kolva, norma, voltra o travla; sina kosta'],
  start: {
    p: [['进入荒野采集、露营、狩猎或者远行的，可以在出发前登记路线和返回日期。登记后，自然保护署会把路线告诉沿途最近的巡护站；过了返回日期还没有回来的，巡护站会按您登记的路线寻找。', 'Si ena entra en vildra por kolva, por norma, por voltra o por travla, ena povu registra tev rutra ko al kana de retrava ante ena ira. Al ofra de korda de al vildra parlo tev rutra vi al melas de korda proksim; si ena ni retrava ante al kana, olus kiru viski ena su tev rutra.'],
      ['回来以后请在这里或任何巡护站报到，免得巡护站白白出动。', 'Posta ena retrava, parlo vi vira su ta mela o en un mela de korda, por ke olus ni viski ena sina kvelo.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['需要准备', 'Ena devu avra'], ['路线、返回日期、通讯设备', 'Tev rutra, al kana de retrava, tev parlomek']]],
    warn: ['开发恢复区内不得驾车、生火或过夜。狩猎须有狩猎许可。出发前查看实弹训练时间和天气预警。', 'En al kantra de re-vivral, nova krasa ko nova norma. Por voltra, ena devu avra un permital. Ante ena ira, miri al kara de enstral ko al preklamals.'],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'why', kind: 'radio', n: ['进入荒野做什么？', 'Por kve ena entra en vildra?'], short: ['目的', 'Por kve'], opts: [['pick', ['采集菌类或植物', 'Por kolva']], ['camp', ['露营', 'Por norma']], ['hunt', ['狩猎', 'Por voltra']], ['walk', ['远行或穿越', 'Por travla']], ['sci', ['科研或测量', 'Por reskal']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'go', kind: 'date', n: ['哪一天出发？', 'En kve kana ena ira?'], short: ['出发日期', 'Kana'], valid: (v, a, c) => { const d = c.E.dateToDay(v[0], v[1], v[2]) - c.now.day; return d < 0 ? ['出发日期不能早于今天。', 'Al kana ni povu esta ante takana.'] : d > 156 ? ['只能登记半年以内出发的路线。', 'Sola ante 156 kanas.'] : null; } },
    { id: 'days', kind: 'number', n: ['在荒野里待几天？', 'Por kve numra de kanas?'], short: ['天数', 'Kanas'], unit: ['日', 'kanas'], empty: ['请填写天数。', 'Skrida al kanas, len.'], valid: (v) => v < 1 || v > 78 ? ['一次登记 1 到 78 日。', 'De 1 vi 78 kanas.'] : null },
    { id: 'ppl', kind: 'number', n: ['一共几个人？', 'Kve numra de kinas?'], short: ['人数', 'Kinas'], unit: ['人', 'kinas'], empty: ['请填写人数。', 'Skrida al numra, len.'], valid: (v) => v < 1 || v > 40 ? ['人数在 1 到 40 之间。', 'De 1 vi 40.'] : null },
    { id: 'comm', kind: 'radio', n: ['携带哪种通讯设备？', 'Kve parlomek ena kiru prena?'], short: ['通讯设备', 'Parlomek'], hint: ['荒野里没有手机信号。求救桩之间可能相隔几十公里。', 'En vildra, al distaparlos ni obra. Al klameks porva esta forte dista un de un altrik.'], opts: COMM, empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'route', kind: 'textarea', n: ['路线', 'Tev rutra'], short: ['路线', 'Rutra'], hint: ['写清从哪里出发、经过哪里、在哪里过夜、从哪里出来。', 'Skrida de kvepa, tra kvepa, kvepa ena kiru norma, ko kvepa ena sorta.'], empty: ['请写明路线。', 'Skrida tev rutra, len.'], valid: (v) => v.length < 10 ? ['请写得具体一些。', 'Skrida mora, len.'] : null },
    Qk.post(), Qk.ok(),
  ],
  notes: (a) => { const o = []; if (a.comm === 'none') o.push(['不携带通讯设备，遇险时只能走到求救桩。建议至少带一只求救信标。', 'Sina parlomek, ena devu ira vi un klamek si ena avra un kvelo grava. Prena un klamek lev, len.']); if (a.why === 'hunt') o.push(['狩猎须有内政与司法部的狩猎许可，登记路线不能代替许可。', 'Por voltra, ena devu avra un permital de al Sivilanordofra; ta registral ni esta un permital.']); if (a.ppl === 1 && a.days > 6) o.push(['一个人在荒野里待一周以上，风险很高。请考虑结伴。', 'Si ena esta sola en vildra por mora pra 6 kanas, ta esta grava. Ira ko altrik kinas, len.']); return o; },
  code: [{ id: 'why' }, { id: 'comm' }, { id: 'days', lab: ['天数', 'Kanas'], max: 79, fmt: (k) => [`${k} 日`, `${k} kanas`] }, { id: 'ppl', lab: ['人数', 'Kinas'], max: 41, fmt: (k) => [`${k} 人`, `${k} kinas`] }, { id: 'lead', lab: ['距出发', 'Kanas'], max: 157, of: (a, c) => c.E.dateToDay(...a.go) - c.now.day, show: false }],
  local: ['route'],
  done: ['路线已登记', 'Vira kavo registra tev rutra'],
  stages: [['已提交', 'Ena kavo dovo olu'], ['已登记', 'Vira kavo registra olu']],
  flow: (q, H, c) => {
    const go = H.d0 + q.v.lead, back = go + q.v.days;
    H.accept(['自然保护署已收到您的路线。', 'Al ofra de korda de al vildra kavo prena tev rutra.']);
    H.done(H.d0, [`路线已登记，并已告知沿途巡护站。预计 ${c.T(back)[0]} 返回；过了这一天的 20 时还没有报到的，巡护站会按路线寻找。`, `Vira kavo registra tev rutra ko kavo parlo olu vi al melas de korda. Ena kiru retrava en ${c.T(back)[1]}; si ena ni parlo vi vira ante al 20 kaora de ta kana, olus kiru viski ena.`], 9 + H.r(4, 8) + 0.5);
    return { back };
  },
  facts: (q, J, c) => [[['出发', 'Ena ira'], c.bi(c.T(q.day0 + q.v.lead))], [['预计返回', 'Ena retrava'], c.bi(c.T(J.back))]],
});

/* ---------- 被改造的人：国民保健署免费治疗与维护 ---------- */
const MT = kit({
  id: 'modified-care', dept: 'sal', prefix: 'MT', org: ['国民保健署', 'Medikalofra'],
  n: ['被改造的人申请免费治疗与维护', 'Si al nalgov kavo remolda tev korpo: al medikal sina kosta'], x: ['不需要说明经过；个人信息保密', 'Ena ni devu parlo kve kavo fara'],
  start: {
    p: [['在兰德政府时期未经同意被改造的人，可以申请国民保健署的免费治疗和维护。申请不需要说明当时的经过，个人信息保密。', 'Si al nalgov kavo remolda tev korpo sina tev konvole, ena povu prevalo al medikal ko al mekkorda de al Medikalofra, sina kosta. Ena ni devu parlo kve kavo fara; vira korda tev namra.'],
      ['您只需要告诉我们需要哪一类帮助，以及怎样联系您。', 'Ena devu sola parlo kve salvakorda ena volenu, ko kve vira povu parlo ko ena.']],
    kv: [[['费用', 'Kosta'], ['免费，不计入琥珀线', 'Sina kosta']], [['联系', 'Kara'], ['5 个办公日内', 'Ante 5 kanas de obra']]],
    warn: ['有生命危险的，请立即拨 999。', 'Si tev vivra esta en un kvelo grava, klamo 999 takana.'],
  },
  declare: ['提交即表示您同意国民保健署为安排治疗联系您。', 'Si ena dovo ta prevalal, ena aksepa ke al Medikalofra parlo ko ena por al medikal.'],
  q: [
    { id: 'need', kind: 'radio', n: ['您需要哪一类帮助？', 'Kve salvakorda ena volenu?'], short: ['需要', 'Kve'], opts: [['care', ['定期检查与维护', 'Un miral ko mekkorda en al soma kara']], ['fix', ['部件故障或疼痛', 'Un parta ni obra, o ena avra dormav']], ['remove', ['取出或更换部件', 'Prena o kamba un parta']], ['mind', ['心理支持', 'Parlo ko un medikor de sulmal']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.yn('urgent', ['现在影响日常生活吗？', 'Ta kvelo brisa tev vivral takana?'], ['影响日常生活', 'Urgent']),
    { id: 'place', kind: 'text', n: ['您希望在哪里就诊？', 'Kvepa ena volenu venra?'], short: ['就诊地点', 'Kvepa'], hint: ['写城镇或医院名称。可以不填，由我们安排最近的。', 'Skrida al urba o al medikmela. Ena povu ni skrida; vira dekra al proksim.'], optional: true },
    { id: 'how', kind: 'radio', n: ['怎样联系您？', 'Kve vira parlo ko ena?'], short: ['联系方式', 'Vera'], opts: [['post', ['写信到我的地址', 'Skrida vi tev mela']], ['call', ['打电话', 'Distaparlo']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'need' }, { id: 'urgent' }, { id: 'how', show: false }],
  local: ['place'],
  done: ['已安排就诊', 'Vira kavo dekra al kara de medikal'],
  stages: [['已收到', 'Vira kavo prena olu'], ['安排中', 'Vira kasta dekra al kara'], ['已安排', 'Vira kavo dekra al kara']],
  flow: (q, H, c) => {
    H.accept(['国民保健署已收到您的申请。您的信息只有负责的医师能看到。', 'Al Medikalofra kavo prena tev prevalal. Sola al medikor responsiv povu lerda olu.']);
    const k = H.W(H.d0, q.v.urgent === 'yes' ? 1 : 3 + H.r(4, 2));
    H.step(k, q.v.how === 'call' ? ['负责的医师已经打电话和您联系。', 'Al medikor responsiv kavo parlo ko ena tra al distaparlo.'] : ['负责的医师已经写信给您。', 'Al medikor responsiv kavo skrida vi ena.']);
    const ap = H.W(k, q.v.urgent === 'yes' ? 2 : 6 + H.r(7, 8));
    H.done(H.W(k, 1), [`已安排就诊：${c.T(ap)[0]}。时间不合适可以改。所有费用由国民保健署承担，不计入琥珀线。`, `Al kara de medikal esta ${c.T(ap)[1]}. Si ena ni povu venra en ta kara, ena povu kamba olu. Al Medikalofra paga al soma kosta.`]);
    return { ap };
  },
  facts: (q, J, c) => (isFinite(J.dec) && J.dec <= c.now.day ? [[['就诊日期', 'Kara de medikal'], c.bi(c.T(J.ap))]] : []),
});

/* ---------- 举报食品问题 ---------- */
const FR = kit({
  id: 'food-report', dept: 'sal', prefix: 'FR', org: ['市议会食品检查处', 'Al Ofra de Inspekta de Gara'],
  n: ['举报食品问题', 'Parlo de un gara brisit'], x: ['一日内派检查员到场；举报人身份保密', 'Al inspektors venra ante 1 kana'],
  start: {
    p: [['吃了以后不舒服，或者发现食品变质、掺假，可以向市议会食品检查处举报，检查员一日内到场。检查员以便装检查，不预先通知经营者。', 'Si ena kavo gara ko posta avra malte, o si ena viski gara brisit, parlo vi al Ofra de Inspekta de Gara de al konsil de urba; al inspektors venra ante 1 kana. Olus venra sina klamal ko ni en al teksla de ofra.'],
      ['举报人的身份不会告诉经营者。检查结果在当地市议会公示，包括没有问题的结果。', 'Vira ni parlo tev namra vi al kina ke dovo al gara. Al konsil de urba publiko al resulti, anke si ni un kvelo esta.']],
    kv: [[['费用', 'Kosta'], ['免费', 'Sina kosta']], [['到场', 'Kara'], ['1 日内', 'Ante 1 kana']]],
    warn: ['病情严重的，先就医或者拨打 999，再举报。', 'Si tev malte esta grava, ira vi un medikor o klamo 999 primik.'],
  },
  declare: ['提交即表示您确认以上回答真实。', 'Si ena dovo ta prevalal, ena parlo ke tev respos esta verdik.'],
  q: [
    { id: 'what', kind: 'radio', n: ['出了什么问题？', 'Kve esta al kvelo?'], short: ['问题', 'Kvelo'], opts: [['sick', ['吃了以后不舒服', 'Ena kavo gara ko posta avra malte']], ['bad', ['食品变质', 'Al gara esta brisit']], ['fake', ['掺假或标签不实', 'Al gara ni esta kve al skrida parlo']], ['dirty', ['店里卫生很差', 'Al mela ni esta lustra']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'shop', kind: 'radio', n: ['在哪一类地方买的？', 'Kvepa ena kavo prena al gara?'], short: ['购买地点', 'Kvepa'], opts: [['market', ['超市或商店', 'Un mela ke dovo al gara']], ['eat', ['餐馆或食堂', 'Un mela de gara']], ['street', ['街边摊贩', 'Su al strada']], ['farm', ['其他地方', 'Un altrik mela']]], empty: ['请选择一项。', 'Dekra un, len.'] },
    { id: 'where', kind: 'text', n: ['店名和地址', 'Al namra ko al mela'], short: ['店名和地址', 'Mela'], empty: ['请填写店名和地址。', 'Skrida al namra ko al mela, len.'] },
    { id: 'when', kind: 'date', n: ['哪一天买的？', 'En kve kana?'], short: ['购买日期', 'Kana'], valid: (v, a, c) => { const d = c.now.day - c.E.dateToDay(v[0], v[1], v[2]); return d < 0 ? ['日期不能晚于今天。', 'Al kana ni povu esta posta takana.'] : d > 26 ? ['超过 26 日的，请写信给市议会食品检查处。', 'Si ta esta mora pra 26 kanas ante, skrida vi al Ofra de Inspekta de Gara.'] : null; } },
    Qk.yn('kept', ['还有剩下的食物吗？', 'Ena avra al gara ke perma?'], ['剩余食物', 'Gara'], { hint: ['有的话请封存，放在冷处，等检查员来取。', 'Si ena avra olu, klosa olu, perma olu en un mela froma, por al inspektors.'] }),
    Qk.post(), Qk.ok(),
  ],
  code: [{ id: 'what' }, { id: 'shop' }, { id: 'kept' }],
  local: ['where'],
  done: ['检查已结束', 'Al inspekta kavo fina'],
  stages: [['已收到', 'Vira kavo prena olu'], ['检查中', 'Vira kasta inspekta'], ['已公示', 'Vira kavo publiko al resulti']],
  flow: (q, H) => {
    H.accept(['食品检查处已收到您的举报。', 'Al Ofra de Inspekta de Gara kavo prena tev parlal.']);
    const v = H.d0 + 1;
    H.step(v, ['检查员已到店检查。', 'Al inspektors kavo venra ko kavo miri al mela.'], 11 + H.r(4, 6));
    if (q.v.kept === 'yes') H.step(v, ['检查员已取走剩余食物送检。', 'Al inspektors kavo prena al gara por al reskal.'], 18);
    const r = H.r(8, 10), d = H.W(v, q.v.kept === 'yes' ? 5 + H.r(11, 4) : 2);
    if (r < 4) H.done(d, ['检查发现问题属实，已责令停业整改；复查合格后才能重新营业。结果已在市议会公示。', 'Al inspektors kavo viski al kvelo; al mela devu klosa ko kamba. Olu povu dovo gara re sola posta un miral rezik. Al konsil de urba kavo publiko al resulti.']);
    else if (r < 7) H.done(d, ['检查发现轻微问题，已责令限期改正。结果已在市议会公示。', 'Al inspektors kavo viski un kvelo lev; al mela devu kamba olu ante un limta. Al konsil de urba kavo publiko al resulti.']);
    else H.done(d, ['检查没有发现问题。结果已在市议会公示。如果您身体仍不舒服，请就医。', 'Al inspektors ni kavo viski un kvelo. Al konsil de urba kavo publiko al resulti. Si ena avra malte takana, ira vi un medikor.']);
  },
});

export default [SP, ET, AI, WR, MT, FR];
