// 财政、劳动与经济部
const left = (c, y, m, d) => c.E.dateToDay(y, m, d) - c.now.day;
export default {
  id: 'fis', href: 'economy.html', color: '#8a0c25', dark: '#5e0818',
  lead: ['本部主管联邦预算与税收、基本生活保障、劳动关系和市场竞争。货币政策由中央银行独立决定。', 'Ta ofra servo al plana de fiskal ko al Fiskalkolval de al Goverkorpa, al vivral, al obra ko al merkatal. Al Trezora de Ataliar dekra al nordal de pagal sola.'],
  motto: ['审慎理财，重建繁荣。', 'Korda al fiskal ko komprete, ko re-forga al vivral pleniv.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['年度预算', 'Fiskal de kavora'], ['编制 AG 2094 财政年度预算，提交国家议会审议。', 'Vira skrida al plana de fiskal de al kavora 2094, ko dovo olu vi Parlamkamra por reviza.']],
    [['旧币兑换', 'Al pagal kavo'], ['收回兰德政府发行的军用票，兑换为阿特利尔镑。', 'Vira prena al pagals de armada ke al nalgov kavo dovo, ko kamba olu en pagals de Ataliar.']],
    [['涉案资产清算', 'Al pagal de nalgov'], ['依照法院判决，清算与非法政府勾结的企业资产。', 'Komo al tribunal kavo dekra, vira prena al avral de al merkorpas ke kavo kelta ko al nalgov.']] ] },
  box: { n: ['军用票停止兑换', 'Al pagals de armada ni ver kamba mora'], x: ['AG 2094 年 6 月 26 日后，兰德政府军用票不再兑换。', 'Posta 26 de Sekkama, 2094, al pagal de nalgov ni esta pagal.'], s: 'old' },
  groups: [[['税收', 'Fiskalkolval'], ['tax', 'where']], [['生活与劳动', 'Vivral ko obra'], ['base', 'work']], [['企业与货币', 'Merkatal'], ['firm', 'old']]],
  services: {
    tax: { n: ['个人所得税申报', 'Skrida tev Fiskalkolval de obra'], x: ['AG 2093 财政年度', '2093'],
      sum: ['年度内有应税收入的居民，要在次年 4 月 5 日前申报个人所得税。税务所会在 1 月寄来预填好的申报表，你只需核对、签名、寄回。', 'Al melasidons ke avra pagal de obra en al kavora devu skrida sev Fiskalkolval ante 5 de Keskama de al kavora posta. En Unkama, al ofra de fiskal dovo vi ena un tabra ke vira kavo skrida pre; ena devu sola lerda olu, skrida tev namro, ko re-dovo olu.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-01', 'FIS/G-01']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；各省税务所', 'Fiskobramerkatofra; al ofras de fiskal de al kantras']], [['依据', 'Remal'], ['《税收法》', 'Leksmo de Fiskal'], 'laws.html?l=tax']],
      ch: [
        [['谁要申报', 'Kvera devu skrida'], [
          ['k', { who: ['年度内有应税收入的居民。只领取基本生活保障的，无须申报', 'Al melasidons ke avra pagal de obra en al kavora. Si ena prena sola al vivral, ena ni devu skrida'], doc: ['社会保险账号、收入凭证', 'Tev numra ko al tormas de pagal'], fee: ['申报免费；逾期每日加收税款的千分之一', 'Al skrida esta sina kosta; posta al limta, ena paga un de mil partas de al fiskal en al soma kana'], time: ['财政年度与历年一致，共 312 日。截止日期为次年 4 月 5 日', 'Al kavora de fiskal esta egal ko al kavora, 312 kanas. Al limta esta 5 de Keskama de al kavora posta'], at: ['各省税务所，或邮寄', 'Al ofras de fiskal de al kantras, o tra al Skrimos'] }]]],
        [['怎么申报', 'Kve ena skrida'], [
          ['o', [['1 月由税务所寄出预填申报表。', 'En Unkama, al ofra de fiskal dovo vi ena un tabra ke vira kavo skrida pre.'], ['核对并更正，签名后寄回。', 'Lerda, skrida tev namro, ko re-dovo.'], ['税务所在 52 日内寄出核定通知。', 'Ante 52 kanas, al ofra de fiskal dovo vi ena al dekral de tev fiskal.'], ['对核定不服的，可以在 26 日内申请复核。', 'Si ena ni aksepa al dekral, ena povu prevalo un re-reviza ante 26 kanas.']]]]],
        [['没有收到申报表', 'Si ena ni prena al tabra'], [
          ['p', ['2 月 1 日前仍未收到的，请联系所在省的税务所，或者写信索取。', 'Si ena ni kavo prena al tabra ante 1 de Dovkama, parlo ko al ofra de fiskal de tev kantra, o skrida vi olu por prevalo olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充没有收到申报表时的办法。', 'Ta torma kavo re-skrida. Vira kavo dovo kve ena fara si ena ni prena al tabra.']]] },
    where: { n: ['税款的用途', 'Al vera de pagal'], x: ['法定公开事项', 'Kve al leksmo devu fara transpal'],
      sum: ['税款的数额与去向每年公开。行政院无权单方面提高税率；首份《财政收支透明度报告》将于 AG 2094 年公布。', 'Al numra de al Fiskalkolvals ko kvepa olu ira ver publiko en al soma kavora. Al Goverkonsil ni povu monta al gral de fiskal sola. Al Torma de Transpal de Fiskal primik kiru ver publiko en 2094.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-02', 'FIS/G-02']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；国家统计办公室', 'Fiskobramerkatofra; Numerofra']], [['依据', 'Remal'], ['《阿特利尔国家基本法》', 'Konstital de Ataliar'], 'laws.html?l=basic']],
      ch: [
        [['谁能改变税率', 'Kvera povu kamba al gral de fiskal'], [
          ['p', ['依照《阿特利尔国家基本法》，联邦行政院无权单方面提高税率。税率调整须经国家议会通过，并由宪法法庭确认不侵害公民的财产权。', 'Komo Konstital de Ataliar parlo, al Goverkonsil ni povu monta al gral de fiskal sola. Si al gral de fiskal kamba, Parlamkamra devu vokro por olu, ko Konstittribunal devu dekra ke olu ni brisa al nordal de avral de al sivilons.']]]],
        [['财政收支透明度报告', 'Al Torma de Transpal de Fiskal'], [
          ['p', ['国家统计办公室每年公布《财政收支透明度报告》，列明各项税收的数额与去向。公布该报告是法定义务。', 'En al soma kavora, al Numerofra publiko al Torma de Transpal de Fiskal, kepa olu skrida al numra de al soma Fiskalkolval ko kvepa olu ira. Al leksmo devu ke olu publiko ta torma.']],
          ['p', ['首份报告将于 AG 2094 年公布。', 'Al torma primik kiru ver publiko en 2094.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    base: { n: ['基本生活保障', 'Vivral'], x: ['能源、食物与住所的配额', 'Al porsas de elektro, de gara ko de mela'],
      sum: ['阿特利尔的全体居民，不论是否工作，每月都能领到能源、食物与住所的配额。不用申请，每月第一日自动发放。', 'Al soma melasidons de Ataliar, anke si olu obra o ni, prena al porsas de elektro, de gara ko de mela en al soma kama. Ena ni devu prevalo; vira dovo olu en 1 de al soma kama.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-03', 'FIS/G-03']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；各市议会', 'Fiskobramerkatofra; al konsils de urba']], [['依据', 'Remal'], ['《基本生活保障法》', 'Leksmo de Vivralte'], 'laws.html?l=life']],
      ch: [
        [['怎么领取', 'Kve ena prena olu'], [
          ['k', { who: ['阿特利尔的全体居民，不论是否工作', 'Al soma melasidons de Ataliar, anke si olu obra o ni'], doc: ['无须申请，凭社会保险账号自动发放', 'Ena ni devu prevalo; vira dovo olu tra tev kordnumra'], fee: ['免费', 'Sina kosta'], time: ['每月第一日', 'En 1 de al kamas'], at: ['对发放有异议的，向市议会提出', 'Si ena ni aksepa kve vira dovo, parlo vi al konsil de urba'] }]]],
        [['工作收入不影响保障', 'Al pagal de obra ni kamba al vivral'], [
          ['p', ['保障不因工作收入而减少。', 'Si ena avra pagal de obra, al vivral ni devra meno.']]]],
        [['任何理由都不能削减', 'Ni un kina povu prena de al vivral'], [
          ['p', ['基本生活保障不得以任何政治、信仰或行为理由削减。兰德政府曾以切断配额压制异见，此类行为现为犯罪。', 'Ni un goverkorpa povu prena de al vivral de un kina por kve olu pense, por sev anoda o por kve olu fara. Al nalgov kavo skinda al porsas de al kinas ke pense altrik, por fara olu silve; takara, ta esta nalnordal.']],
          ['p', ['如果有人以这类理由削减你的配额，可以写信给国家监察委员会。', 'Si un kina prena de tev porsas por ta kvelos, ena povu skrida vi Inspektkonsil.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充被削减时的举报途径。', 'Ta torma kavo re-skrida. Vira kavo dovo kvepa ena parlo si un kina prena de tev porsas.']]] },
    work: { n: ['劳动权利', 'Nordal de obra'], x: ['合同、休假与争议', 'Kontorma, reposa ko parlal de obra'],
      sum: ['用人单位必须与你订立书面合同。公共假期上班有双倍工资或补休；红色预警时你可以不去上班，工资照发。', 'Al obrakorpa devu skrida un kontorma ko ena en torma. Si ena obra en un festa publikal, ena prena dov pagals o un kana de reposa altrik. Ven un preklamal ruda esta, ena ni devu ira vi al obra, ko ena prena tev pagal komo sempra.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-04', 'FIS/G-04']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部劳动争议处', 'Ofra de parlal de obra de Fiskobramerkatofra']], [['依据', 'Remal'], ['《劳动法》', 'Leksmo de Obra'], 'laws.html?l=work']],
      ch: [
        [['你的权利', 'Tev nordals'], [
          ['l', [['用人单位应当订立书面合同。', 'Al obrakorpa sevu skrida un kontorma en torma.'], ['公共假期工作的，支付双倍工资或另行补休。', 'Si ena obra en un festa publikal, al obrakorpa paga dov pagals de obra, o dovo un kana de reposa altrik.'], ['气象厅发布红色预警期间，雇员有权拒绝前往工作场所，不得因此扣减工资。', 'Ven al Meteorofra dovo un preklamal ruda, al kinas ke obra avra al nordal de ni ira vi al mela de obra; al obrakorpa ni povu prena de sev pagal por ta.'], ['高原、荒漠户外岗位应当按雇员的毛量和体质提供防护。', 'En altara ko en dunas, si al obra esta eks al mela, al obrakorpa sevu korda al kina ke obra, komo sev pelva ko sev korpo devu.']]]]],
        [['发生争议', 'Si ena ni aksepa'], [
          ['o', [['先向用人单位书面提出。', 'Skrida primik vi al obrakorpa.'], ['13 日内未获答复的，可以向本部劳动争议处申请调解，调解免费。', 'Si olu ni respo ante 13 kanas, ena povu prevalo vi al Ofra de parlal de obra por fara kalmal; ta esta sina kosta.'], ['也可以不经调解，直接起诉。', 'Ena povu anke parlo sola vi al tribunal, sina al kalmal.']]]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    firm: { n: ['企业登记', 'Merkorpa rezik'], x: ['设立、变更与注销', 'Fondra un merkorpa'],
      sum: ['在阿特利尔从事经营活动，先在所在省的企业登记处登记。费用 50 镑，5 日内办结。', 'Ante ena fondra un merkatal en Ataliar, registra tev merkorpa en al Registralofra de merkorpas de tev kantra. Olu kosta 50 pagals, ko vira finala olu ante 5 kanas.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-05', 'FIS/G-05']], [['主管', 'Ofra responsiv'], ['各省企业登记处', 'Al Registralofras de merkorpas de al kantras']]],
      ch: [
        [['怎么登记', 'Kve ena registra'], [
          ['k', { who: ['拟在阿特利尔从事经营活动的个人与法人', 'Al kinas ko al merkorpas ke volenu fondra un merkatal en Ataliar'], doc: ['章程、负责人身份证件、营业场所证明', 'Al torma de fondra, al siviltorma de al rektor, ko un verdamo de al mela de merkatal'], fee: ['50 镑', '50 pagals'], time: ['5 日', '5 kanas'], at: ['所在省企业登记处', 'Al Registralofra de merkorpas de tev kantra'] }]]],
        [['变更与注销', 'Si al merkorpa kamba o merka'], [
          ['p', ['名称、负责人或者营业场所变更的，应当在 26 日内到原登记处办理。停止经营的，办理注销登记。', 'Si al namro, al rektor o al mela de merkatal kamba, registra kve kavo kamba ante 26 kanas en al soma Registralofra. Si ena merka al merkatal, registra al fina.']]]],
        [['经营食品', 'Si ena forga o dovo gara'], [
          ['p', ['经营食品的，开业后随时接受不预先通知的检查，规则见卫生、农业与环境部。', 'Si ena forga o dovo gara, posta ena fondra, al inspektors povu venra en kve kara sina klamal. Lerda al nordova de Salvagriktarelofra.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充变更与注销。', 'Ta torma kavo re-skrida. Vira kavo dovo kve ena fara si al merkorpa kamba o merka.']]] },
    old: { n: ['军用票兑换', 'Al pagal kavo'], x: ['兰德政府发行的货币', 'Al pagals ke al nalgov kavo dovo'],
      sum: ['兰德政府发行的军用票可以在 AG 2094 年 6 月 26 日前，到各银行营业所兑换成阿特利尔镑。兑换免费。', 'Ena povu kamba al pagals de armada de al nalgov en pagals de Ataliar, en al trezoras, ante 26 de Sekkama, 2094. Ena ni paga por ta.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-06', 'FIS/G-06']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；各银行', 'Fiskobramerkatofra; al trezoras']]],
      ch: [
        [['怎么兑换', 'Kve ena kamba'], [
          ['k', { who: ['持有兰德政府军用票的个人', 'Al kinas ke avra pagals de armada de al nalgov'], doc: ['身份证件；超过 1000 镑的，说明来源', 'Tev siviltorma; si ena avra mora pra 1000 pagals, parlo kvepa olu venra'], fee: ['免费', 'Sina kosta'], time: ['AG 2094 年 6 月 26 日截止', 'Ante 26 de Sekkama, 2094'], at: ['各银行营业所', 'Al trezoras en al soma kantra'] }]]],
        [['截止之后', 'Posta al limta'], [
          ['p', ['截止日期以后，军用票不再兑换。', 'Posta al limta, vira ni kamba al pagals de armada.']]]],
        [['阿特利尔镑', 'Al pagals de Ataliar'], [
          ['p', ['共和国时期发行的阿特利尔镑继续流通，无须兑换。', 'Al pagals de Ataliar ke al Republal kavo dovo perma en servo; ena ni devu kamba olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
  },
  live: (c) => [[['本财政年度', 'Fiskal'], [`还有 ${left(c, c.now.y + 1, 1, 1)} 日结束`, `Posta ${left(c, c.now.y + 1, 1, 1)} kanas, al fina`], 'where'], ...[[['所得税申报截止', 'Al limta de tev Fiskalkolval de obra'], 4, 5, 'tax'], [['军用票兑换截止', 'Al limta de kamba al pagals de armada'], 6, 26, 'old']].map(([n, m, d, s]) => [n, left(c, 2094, m, d), s]).filter((x) => x[1] >= 0).map(([n, l, s]) => [n, [`还有 ${l} 日`, `Posta ${l} kanas`], s])],
  people: [[['财政、劳动与经济部长', 'Goveron de Fiskobramerkatal']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦税务署', 'Ofra de fiskal'], ['阿特利尔印钞署', 'Ofra de pagal'], ['劳动争议处', 'Ofra de obra'], ['企业登记处', 'Ofra de merkorpas']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse']],
};
