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
          ['k', { who: ['年度内有应税收入的居民。只领取基本生活保障的，无须申报', 'Al melasidons ke avra pagal de obra en al kavora. Si ena prena sola al vivral, ena ni devu skrida'], doc: ['社会保险账号、收入凭证', 'Tev numra ko al tormas de pagal'], fee: ['申报免费；逾期每日加收税款的千分之一', 'Al skrida esta sina kosta; posta al limta, ena paga un de mil partas de al fiskal en al soma kana'], time: ['财政年度与历年一致，共 312 日。截止日期为次年 4 月 5 日', 'Al kavora de fiskal esta egal ko al kavora, 312 kanas. Al limta esta 5 de Keskama de al kavora posta'], at: ['各省税务所，或邮寄', 'Al ofras de fiskal de al kantras, o tra al Skrimos'] }],
          ['a', ['网上申报个人所得税', 'Skrida tev Fiskalkolval de obra su ta mela'], 'apply.html?f=income-tax'],
          ['a', ['申请延期申报', 'Prevalo mora kara por skrida'], 'apply.html?f=tax-extension'],
          ['a', ['申请分期缴纳税款', 'Prevalo ke ena paga al fiskal en partas'], 'apply.html?f=tax-instalments'],
          ['a', ['申请复核税款核定', 'Prevalo un re-reviza de tev fiskal'], 'apply.html?f=tax-review']]],
        [['怎么申报', 'Kve ena skrida'], [
          ['o', [['1 月由税务所寄出预填申报表。', 'En Unkama, al ofra de fiskal dovo vi ena un tabra ke vira kavo skrida pre.'], ['核对并更正，签名后寄回。', 'Lerda, skrida tev namro, ko re-dovo.'], ['税务所在 52 日内寄出核定通知。', 'Ante 52 kanas, al ofra de fiskal dovo vi ena al dekral de tev fiskal.'], ['对核定不服的，可以在 26 日内申请复核。', 'Si ena ni aksepa al dekral, ena povu prevalo un re-reviza ante 26 kanas.']]]]],
        [['没有收到申报表', 'Si ena ni prena al tabra'], [
          ['p', ['2 月 1 日前仍未收到的，请联系所在省的税务所，或者写信索取。', 'Si ena ni kavo prena al tabra ante 1 de Dovkama, parlo ko al ofra de fiskal de tev kantra, o skrida vi olu por prevalo olu.']]]],
        [['税率', 'Al gral de fiskal'], [
          ['p', ['个人所得税按年收入分段计算。每一段只按该段的税率缴税，收入增加不会让已有部分的税率变高。', 'Vira dekra al Fiskalkolval de obra en partas de al pagal de al kavora. Al soma parta paga sola sev gral; si ena prena mora, al gral de al partas ante ni kamba.']],
          ['l', [['年收入 12000 镑以内：不缴税。', 'Ante 12000 pagals: ni un fiskal.'], ['12001 至 50000 镑的部分：20%。', 'De 12001 vi 50000 pagals: 20%.'], ['50001 至 150000 镑的部分：35%。', 'De 50001 vi 150000 pagals: 35%.'], ['超过 150000 镑的部分：45%。', 'Supra 150000 pagals: 45%.']]],
          ['i', ['基本生活保障配额不是收入，不计税。', 'Al vivral ni esta pagal de obra; vira ni prena fiskal de olu.']]]],
        [['逾期和更正', 'Si ena skrida posta al limta'], [
          ['p', ['逾期申报的，每日加收应缴税款的千分之一。确有困难的，可以在截止日期前写信申请延期，最长 52 日。', 'Si ena skrida posta al limta, ena paga mora: un de mil partas de al fiskal en al soma kana. Si ena avra un kvelo verdik, skrida ante al limta por prevalo mora kara, ni mora pra 52 kanas.']],
          ['p', ['寄回后发现填错的，可以在收到核定通知前再寄一份更正。', 'Si ena viski kve esta ni verdik posta ena dovo al tabra, ena povu dovo un tabra re-skridit ante ena prena al dekral.']]]],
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
          ['a', ['国家统计办公室', 'Numerofra'], 'stats/about.html#fiscal'],
          ['p', ['首份报告将于 AG 2094 年公布。', 'Al torma primik kiru ver publiko en 2094.']]]],
        [['联邦预算由谁决定', 'Kvera dekra al plana de fiskal'], [
          ['o', [['本部每年 9 月提出下一年度的预算草案。', 'En Nivkama, ta ofra skrida al plana de fiskal de al kavora posta.'], ['行政院七名委员讨论通过后提交国家议会。', 'Al nor goverons de al Goverkonsil parlo de olu ko vokro; posta olu dovo olu vi Parlamkamra.'], ['预算只由民议院审议，12 月表决通过，由联邦主席签署公布；参议院不审议预算，但审查预算的执行。', 'Sola al Vokalkamra miri al plana de fiskal, ko vokro por olu en Dedovkama; al Presidon dovo sev signmo ko publiko olu. Al Keltkamra ni miri al plana de fiskal, mi olu miri kve al Goverkorpa fara ko al pagal.'], ['预算执行情况由国家审计署每年审计，审计报告公开。', 'Al Auditofra miri en al soma kavora kve vira kavo fara ko al pagal, ko publiko sev torma.']]]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    base: { n: ['基本生活保障', 'Vivral'], x: ['能源、食物与住所的配额', 'Al porsas de elektro, de gara ko de mela'],
      sum: ['阿特利尔的全体居民，不论是否工作，每月都能领到能源、食物与住所的配额。不用申请，每月第一日自动发放。', 'Al soma melasidons de Ataliar, anke si olu obra o ni, prena al porsas de elektro, de gara ko de mela en al soma kama. Ena ni devu prevalo; vira dovo olu en 1 de al soma kama.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-03', 'FIS/G-03']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；各市议会', 'Fiskobramerkatofra; al konsils de urba']], [['依据', 'Remal'], ['《基本生活保障法》', 'Leksmo de Vivralte'], 'laws.html?l=life']],
      ch: [
        [['怎么领取', 'Kve ena prena olu'], [
          ['k', { who: ['阿特利尔的全体居民，不论是否工作', 'Al soma melasidons de Ataliar, anke si olu obra o ni'], doc: ['无须申请，凭社会保险账号自动发放', 'Ena ni devu prevalo; vira dovo olu tra tev kordnumra'], fee: ['免费', 'Sina kosta'], time: ['每月第一日', 'En 1 de al kamas'], at: ['对发放有异议的，向市议会提出', 'Si ena ni aksepa kve vira dovo, parlo vi al konsil de urba'] }],
          ['a', ['对发放提出异议', 'Si al vivral ni esta verdik'], 'apply.html?f=support-objection'],
          ['a', ['申请社会保险账号', 'Prevalo un kordnumra'], 'apply.html?f=insurance-number']]],
        [['配额包括什么', 'Kve esta en al porsa'], [
          ['l', [['**能源**：满足一户冬季取暖、照明和做饭的电与热。', '**Forsa**: al elektro ko al termoservo ke un mela devu por krasa, por lumva ko por fara gara en froma.'], ['**食物**：每人每月的基本食物，可在任何食品店使用。', '**Gara**: al gara primik por un kina en un kama; ena povu prena olu en kve merkatal de gara.'], ['**住所**：一处有供暖的住所。没有住所的，由市议会安排。', '**Mela**: un mela ko termoservo. Si ena ni avra un mela, al konsil de urba dovo un vi ena.']]],
          ['i', ['配额的具体数量每年由国家统计办公室核定，并在联邦公报上公布。', 'Numerofra dekra al numras de al porsas en al soma kavora, ko ver publiko en Folia Leksik.']],
          ['a', ['本年度的配额表', 'Al tabra de al porsas de ta kavora'], 'stats/series.html?s=quota']]],
        [['工作收入不影响保障', 'Al pagal de obra ni kamba al vivral'], [
          ['p', ['保障不因工作收入而减少。', 'Si ena avra pagal de obra, al vivral ni devra meno.']]]],
        [['任何理由都不能削减', 'Ni un kina povu prena de al vivral'], [
          ['p', ['基本生活保障不得以任何政治、信仰或行为理由削减。兰德政府曾以切断配额压制异见，此类行为现为犯罪。', 'Ni un goverkorpa povu prena de al vivral de un kina por kve olu pense, por sev anoda o por kve olu fara. Al nalgov kavo skinda al porsas de al kinas ke pense altrik, por fara olu silve; takara, ta esta nalnordal.']],
          ['p', ['如果有人以这类理由削减你的配额，可以写信给国家监察委员会。', 'Si un kina prena de tev porsas por ta kvelos, ena povu skrida vi Inspektkonsil.']]]],
        [['搬家或者家里添人', 'Si ena kamba tev mela o tev dorva devra gorka'], [
          ['p', ['搬家、结婚或者孩子出生，在市议会登记处登记后，配额会从下个月起自动调整，不需要另外申请。', 'Si ena kamba tev mela, mevra, o un avika naksa, registra olu en al Registralofra de al konsil de urba; de al kama posta, al porsas kamba sola. Ena ni devu prevalo altrik.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充被削减时的举报途径。', 'Ta torma kavo re-skrida. Vira kavo dovo kvepa ena parlo si un kina prena de tev porsas.']]] },
    work: { n: ['劳动权利', 'Nordal de obra'], x: ['合同、休假与争议', 'Kontorma, reposa ko parlal de obra'],
      sum: ['用人单位必须与你订立书面合同。公共假期上班有双倍工资或补休；红色预警时你可以不去上班，工资照发。', 'Al obrakorpa devu skrida un kontorma ko ena en torma. Si ena obra en un festa publikal, ena prena dov pagals o un kana de reposa altrik. Ven un preklamal ruda esta, ena ni devu ira vi al obra, ko ena prena tev pagal komo sempra.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-04', 'FIS/G-04']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部劳动争议处', 'Ofra de parlal de obra de Fiskobramerkatofra']], [['依据', 'Remal'], ['《劳动法》', 'Leksmo de Obra'], 'laws.html?l=work']],
      ch: [
        [['你的权利', 'Tev nordals'], [
          ['l', [['用人单位应当订立书面合同。', 'Al obrakorpa sevu skrida un kontorma en torma.'], ['公共假期工作的，支付双倍工资或另行补休。', 'Si ena obra en un festa publikal, al obrakorpa paga dov pagals de obra, o dovo un kana de reposa altrik.'], ['气象厅发布红色预警期间，雇员有权拒绝前往工作场所，不得因此扣减工资。', 'Ven al Meteorofra dovo un preklamal ruda, al kinas ke obra avra al nordal de ni ira vi al mela de obra; al obrakorpa ni povu prena de sev pagal por ta.'], ['高原、荒漠户外岗位应当按雇员的毛量和体质提供防护。', 'En altara ko en dunas, si al obra esta eks al mela, al obrakorpa sevu korda al kina ke obra, komo sev pelva ko sev korpo devu.']]]]],
        [['工作时间和休假', 'Al kara de obra ko al reposa'], [
          ['l', [['每周（13 日）工作不超过 8 日，每日不超过 8 小时。', 'En un semana de 13 kanas, ena obra ni mora pra 8 kanas, ko ni mora pra 8 kaoras en un kana.'], ['加班须本人同意，并按 1.5 倍支付工资。', 'Si ena obra mora, ena devu volenu olu, ko al obrakorpa paga 1.5 pagals por un.'], ['每年带薪年假不少于 26 日。', 'En al soma kavora, ena avra ni meno pra 26 kanas de reposa ko pagal.']]]]],
        [['解雇', 'Si al obrakorpa skinda al kontorma'], [
          ['p', ['用人单位解除合同，应当提前书面通知，并说明理由。工作满一年的，提前 26 日；满五年的，提前 52 日。', 'Si al obrakorpa skinda al kontorma, olu devu skrida vi ena ante, ko parlo kvelo. Si ena kavo obra un kavora o mora, 26 kanas ante; si 5 kavoras o mora, 52 kanas ante.']],
          ['w', ['因为加入工会、怀孕、请病假或者在红色预警时不去上班而被解雇的，解雇无效。', 'Si al obrakorpa skinda al kontorma por ke ena entra un konsil de al kinas ke obra, ena avra un avika en sev korpo, ena esta malte, o ena ni kavo venra en un preklamal ruda, al skinda esta nalvalgiv.']]]],
        [['发生争议', 'Si ena ni aksepa'], [
          ['o', [['先向用人单位书面提出。', 'Skrida primik vi al obrakorpa.'], ['13 日内未获答复的，可以向本部劳动争议处申请调解，调解免费。', 'Si olu ni respo ante 13 kanas, ena povu prevalo vi al Ofra de parlal de obra por fara kalmal; ta esta sina kosta.'], ['也可以不经调解，直接起诉。', 'Ena povu anke parlo sola vi al tribunal, sina al kalmal.']]],
          ['a', ['申请劳动争议调解', 'Prevalo ke al Ofra de obra parlo intra ena ko al obrakorpa'], 'apply.html?f=labour-mediation']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    firm: { n: ['企业登记', 'Merkorpa rezik'], x: ['设立、变更与注销', 'Fondra un merkorpa'],
      sum: ['在阿特利尔从事经营活动，先在所在省的企业登记处登记。费用 50 镑，5 日内办结。', 'Ante ena fondra un merkatal en Ataliar, registra tev merkorpa en al Registralofra de merkorpas de tev kantra. Olu kosta 50 pagals, ko vira finala olu ante 5 kanas.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-05', 'FIS/G-05']], [['主管', 'Ofra responsiv'], ['各省企业登记处', 'Al Registralofras de merkorpas de al kantras']]],
      ch: [
        [['怎么登记', 'Kve ena registra'], [
          ['k', { who: ['拟在阿特利尔从事经营活动的个人与法人', 'Al kinas ko al merkorpas ke volenu fondra un merkatal en Ataliar'], doc: ['章程、负责人身份证件、营业场所证明', 'Al torma de fondra, al siviltorma de al rektor, ko un verdamo de al mela de merkatal'], fee: ['50 镑', '50 pagals'], time: ['5 日', '5 kanas'], at: ['所在省企业登记处', 'Al Registralofra de merkorpas de tev kantra'] }],
          ['a', ['网上办理企业登记', 'Registra tev merkorpa su ta mela'], 'apply.html?f=business-register'],
          ['a', ['企业所得税申报', 'Skrida al fiskal de tev merkorpa'], 'apply.html?f=company-tax'],
          ['a', ['用人单位年度工资报告', 'Al tormas de pagal de al obrakorpa'], 'apply.html?f=payroll-report']]],
        [['变更与注销', 'Si al merkorpa kamba o merka'], [
          ['p', ['名称、负责人或者营业场所变更的，应当在 26 日内到原登记处办理。停止经营的，办理注销登记。', 'Si al namro, al rektor o al mela de merkatal kamba, registra kve kavo kamba ante 26 kanas en al soma Registralofra. Si ena merka al merkatal, registra al fina.']]]],
        [['税务登记', 'Al registral de fiskal'], [
          ['p', ['企业登记完成后，登记处会把信息转给所在省税务所，不需要另外办理税务登记。企业所得税在每个财政年度结束后申报。', 'Posta ena registra al merkorpa, al Registralofra dovo tev tormas vi al ofra de fiskal de tev kantra; ena ni devu registra altrik. Al merkorpa skrida sev Fiskalkolval posta al fina de al kavora de fiskal.']]]],
        [['雇人', 'Si ena volenu kinas ke obra por ena'], [
          ['p', ['雇用员工的，应当订立书面劳动合同，并遵守劳动权利的各项规定。', 'Si ena volenu kinas ke obra por ena, skrida un kontorma ko al soma kina, ko korda al nordova de al nordal de obra.']],
          ['a', ['劳动权利', 'Nordal de obra'], 'economy.html?s=work']]],
        [['经营食品', 'Si ena forga o dovo gara'], [
          ['p', ['经营食品的，开业后随时接受不预先通知的检查，规则见卫生、农业与环境部。', 'Si ena forga o dovo gara, posta ena fondra, al inspektors povu venra en kve kara sina klamal. Lerda al nordova de Salvagriktarelofra.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充变更与注销。', 'Ta torma kavo re-skrida. Vira kavo dovo kve ena fara si al merkorpa kamba o merka.']]] },
    old: { n: ['军用票兑换', 'Al pagal kavo'], x: ['兰德政府发行的货币', 'Al pagals ke al nalgov kavo dovo'],
      sum: ['兰德政府发行的军用票可以在 AG 2094 年 6 月 26 日前，到各银行营业所兑换成阿特利尔镑。兑换免费。', 'Ena povu kamba al pagals de armada de al nalgov en pagals de Ataliar, en al trezoras, ante 26 de Sekkama, 2094. Ena ni paga por ta.'],
      meta: [[['文件编号', 'Numra'], ['FIS/G-06', 'FIS/G-06']], [['主管', 'Ofra responsiv'], ['财政、劳动与经济部；各银行', 'Fiskobramerkatofra; al trezoras']]],
      ch: [
        [['怎么兑换', 'Kve ena kamba'], [
          ['p', ['兑换比率为 1 镑军用票兑 1 镑阿特利尔镑，不收手续费。破损的军用票，能辨认面额和编号的，照常兑换。', 'Un pagal de armada kamba en un pagal de Ataliar, ko ena ni paga altrik. Si al pagal de armada esta brisit, mi vira povu lerda sev numra, vira kamba olu anke.']],
          ['k', { who: ['持有兰德政府军用票的个人', 'Al kinas ke avra pagals de armada de al nalgov'], doc: ['身份证件；超过 1000 镑的，说明来源', 'Tev siviltorma; si ena avra mora pra 1000 pagals, parlo kvepa olu venra'], fee: ['免费', 'Sina kosta'], time: ['AG 2094 年 6 月 26 日截止', 'Ante 26 de Sekkama, 2094'], at: ['各银行营业所', 'Al trezoras en al soma kantra'] }]]],
        [['截止之后', 'Posta al limta'], [
          ['p', ['请不要等到最后几天。截止前一个月，银行营业所通常会排长队。', 'Nova perma vi al kanas supra posta. En al kama ante al limta, al kinas ante al trezoras esta forte mora.']],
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
