// 财政、劳动与经济部
const left = (c, y, m, d) => c.E.dateToDay(y, m, d) - c.now.day;
export default {
  id: 'fis', href: 'economy.html', color: '#8a0c25', dark: '#5e0818',
  lead: ['本部主管联邦预算与税收、基本生活保障、劳动关系和市场竞争。货币政策由中央银行独立决定。', 'Ta ofra servo al fiskal, al obra ko al merkatal. Al Trezora de Ataliar esta librik.'],
  motto: ['审慎理财，重建繁荣。', 'Fiskal ko komprete.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['年度预算', 'Fiskal de kavora'], ['编制 AG 2094 财政年度预算，提交国家议会审议。', 'Vira dovo al fiskal de 2094 vi Parlamkamra.']],
    [['旧币兑换', 'Al pagal kavo'], ['收回兰德政府发行的军用票，兑换为阿特利尔镑。', 'Al pagal de nalgov devra pagal de Ataliar.']],
    [['涉案资产清算', 'Al pagal de nalgov'], ['依照法院判决，清算与非法政府勾结的企业资产。', 'Al tribunal dekra, ko vira prena.']] ] },
  box: { n: ['军用票停止兑换', 'Al pagal kavo'], x: ['AG 2094 年 6 月 26 日后，兰德政府军用票不再兑换。', 'Posta 26 de Sekkama, 2094, al pagal de nalgov ni esta pagal.'], s: 'old' },
  groups: [[['税收', 'Fiskalkolval'], ['tax', 'where']], [['生活与劳动', 'Vivral ko obra'], ['base', 'work']], [['企业与货币', 'Merkatal'], ['firm', 'old']]],
  services: {
    tax: { n: ['个人所得税申报', 'Fiskalkolval'], x: ['AG 2093 财政年度', '2093'], b: [
      ['k', { who: ['年度内有应税收入的居民。只领取基本生活保障的，无须申报', 'Al kinas ke avra pagal de obra'], doc: ['社会保险账号、收入凭证', 'Tev numra ko al tormas de pagal'], fee: ['申报免费；逾期每日加收税款的千分之一', 'Sina kosta'], time: ['财政年度与历年一致，共 312 日。截止日期为次年 4 月 5 日', 'Ante 5 de Keskama, 2094'], at: ['各省税务所，或邮寄', 'Al ofra de fiskal'] }],
      ['h', ['办理程序', 'Kvemo']], ['o', [['1 月由税务所寄出预填申报表。', 'En Unkama, vira dovo al torma.'], ['核对并更正，签名后寄回。', 'Lerda, skrida tev namro, ko re-dovo.'], ['税务所在 52 日内寄出核定通知。', 'Vira kiru respo ante 52 kanas.'], ['对核定不服的，可以在 26 日内申请复核。', 'Ena povu prevalo reviza ante 26 kanas.']]]] },
    where: { n: ['税款的用途', 'Al vera de pagal'], x: ['法定公开事项', 'Transpal'], b: [['p', ['依照《阿特利尔国家基本法》，联邦行政院无权单方面提高税率。税率调整须经国家议会通过，并由宪法法庭确认不侵害公民的财产权。', 'Al Goverkonsil ni povu sola kamba al fiskal. Parlamkamra devu vokro, ko Konstittribunal devu dekra.']], ['p', ['国家统计办公室每年公布《财政收支透明度报告》，列明各项税收的数额与去向。公布该报告是法定义务。', 'En kavoras, al Numerofra dovo un torma de al fiskal.']], ['p', ['首份报告将于 AG 2094 年公布。', 'Al primik kiru venra en 2094.']]] },
    base: { n: ['基本生活保障', 'Vivral'], x: ['能源、食物与住所的配额', 'Al kinas povu vivra'], b: [
      ['k', { who: ['阿特利尔的全体居民，不论是否工作', 'Al kinas de Ataliar, anke olu ni obra'], doc: ['无须申请，凭社会保险账号自动发放', 'Ni un torma'], fee: ['免费', 'Sina kosta'], time: ['每月第一日', 'En 1 de al kamas'], at: ['对发放有异议的，向市议会提出', 'Al konsil de urba'] }],
      ['p', ['基本生活保障不得以任何政治、信仰或行为理由削减。兰德政府曾以切断配额压制异见，此类行为现为犯罪。', 'Ni un goverkorpa povu prena al vivral de un kina. Al nalgov kavo fara ta; takara olu esta nalnordal.']],
      ['p', ['保障不因工作收入而减少。', 'Si ena obra, al vivral perma.']]] },
    work: { n: ['劳动权利', 'Nordal de obra'], x: ['合同、休假与争议', 'Al kinas ke obra'], b: [['l', [['用人单位应当订立书面合同。', 'Un torma skridit.'], ['公共假期工作的，支付双倍工资或另行补休。', 'En festa, dov pagal.'], ['气象厅发布红色预警期间，雇员有权拒绝前往工作场所，不得因此扣减工资。', 'En preklamal ruda, ena povu perma en mela, ko prena tev pagal.'], ['高原、荒漠户外岗位应当按雇员的毛量和体质提供防护。', 'En altara ko en dunas, al merkorpa devu korda ena.']]], ['h', ['争议', 'Si ni un']], ['p', ['先向用人单位提出；13 日内未获答复的，可以向本部劳动争议处申请调解，或直接起诉。', 'Parlo vi al merkorpa. Posta 13 kanas, parlo vi vira o vi al tribunal.']]] },
    firm: { n: ['企业登记', 'Merkorpa rezik'], x: ['设立、变更与注销', 'Fondra un merkorpa'], b: [['k', { who: ['拟在阿特利尔从事经营活动的个人与法人', 'Al kinas ke volenu fondra'], doc: ['章程、负责人身份证件、营业场所证明', 'Torma de merkorpa ko de kinal'], fee: ['50 镑', '50 pagals'], time: ['5 日', '5 kanas'], at: ['所在省企业登记处', 'Al ofra de kantra'] }], ['p', ['经营食品的，开业后随时接受不预先通知的检查，规则见卫生、农业与环境部。', 'Por gara, lerda Salvagriktarelofra.']]] },
    old: { n: ['军用票兑换', 'Al pagal kavo'], x: ['兰德政府发行的货币', 'Pagal de nalgov'], b: [['k', { who: ['持有兰德政府军用票的个人', 'Al kinas ke avra'], doc: ['身份证件；超过 1000 镑的，说明来源', 'Torma de kinal'], fee: ['免费', 'Sina kosta'], time: ['AG 2094 年 6 月 26 日截止', 'Ante 26 de Sekkama, 2094'], at: ['各银行营业所', 'Al trezoras'] }], ['p', ['共和国时期发行的阿特利尔镑继续流通，无须兑换。', 'Al pagals de Ataliar perma.']]] },
  },
  live: (c) => [[['本财政年度', 'Fiskal'], [`还有 ${left(c, c.now.y + 1, 1, 1)} 日结束`, `Posta ${left(c, c.now.y + 1, 1, 1)} kanas, al fina`], 'where'], ...[[['所得税申报截止', 'Fiskalkolval'], 4, 5, 'tax'], [['军用票兑换截止', 'Al pagal kavo'], 6, 26, 'old']].map(([n, m, d, s]) => [n, left(c, 2094, m, d), s]).filter((x) => x[1] >= 0).map(([n, l, s]) => [n, [`还有 ${l} 日`, `Posta ${l} kanas`], s])],
  people: [[['财政、劳动与经济部长', 'Goveron de Fiskobramerkatal']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦税务署', 'Ofra de fiskal'], ['阿特利尔印钞署', 'Ofra de pagal'], ['劳动争议处', 'Ofra de obra'], ['企业登记处', 'Ofra de merkorpas']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse']],
};
