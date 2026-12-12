// 外事与外交部。LEVEL：0 正常 1 留意 2 仅必要时前往 3 禁止前往
const LV = [['正常', 'Klara'], ['留意', 'Miri'], ['非必要不前往', 'Nova trava vi ta tara, si ena ni devu'], ['禁止前往', 'Nova trava']];
const LAND = [['拉尔斯', 'Lars', 3, ['AG 2093 年 4 月断交，边境与领空关闭。该国境内没有阿特利尔的领事保护。', 'En Keskama de 2093, vira kavo skinda al keltal; al limra ko al seira esta klosa. En ta tara, ni un ofra de Ataliar povu korda ena.']], ['安比米特', 'Abemit', 2, ['战后关系尚未完全恢复，部分地区仍有未爆弹药。', 'Posta al belgal, al keltal ni kasova retrava pleniv. En uns kantras, bomras ke ni kavo brisa perma en al tara.']], ['阿苏帕迪亚', 'Assurpadia', 0], ['阿维斯', 'Aves', 0], ['基呼利亚', 'Kihulia', 0], ['加洛', 'Galo', 0], ['莱尼亚', 'Lenia', 0], ['利亚瑟', 'Liaser', 0], ['罗斯拉夫利亚', 'Roslavlia', 0], ['米洛斯通', 'Milestone', 0], ['塞勒比亚', 'Cellebia', 0], ['瓦里多斯', 'Varidos', 0]];
export default {
  id: 'eks', href: 'foreign-affairs.html', color: '#1b1630', dark: '#4c2c92',
  lead: ['本部主管对外关系、条约、使领馆事务，保护在国外的阿特利尔公民，并向外国公民签发签证。', 'Ta ofra servo al keltal ko lo taras, al keltormas ko al ofras de Ataliar en lo taras. Olu korda al sivilons de Ataliar en lo taras, ko dovo entratormas vi al kinas de lo taras.'],
  motto: ['和平是通过理解建立的。', 'Al kalmal ver forga tra al kompral.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['拉尔斯', 'Lars'], ['两国无外交关系。阿特利尔不承认该国持有的核武器，并维持全面制裁。', 'Ni un keltal esta intra al dov taras. Ataliar ni aksepa al armikas nuklik ke Lars avra, ko perma un skindal pleniv de merkatal ko lo tara.']],
    [['战争责任', 'Kulpal de belgal'], ['就 2083 年至 2088 年对外战争造成的损害，与受害国商谈赔偿与归还。', 'Vira kasta parlo ko al taras ke kavo perda en al belgal de 2083 vi 2088, por al pagal de al brisamos ko al re-dovo de kve vira kavo prena.']],
    [['联合沃尔', 'Konkeltal de Vol'], ['恢复在联合沃尔各常设机构中的正常活动。', 'Vira kasta retrava vi al obra de kanas en al ofras permant de Konkeltal de Vol.']] ] },
  box: { n: ['在国外遇到危险', 'Urgental en lo tara'], x: ['联系最近的阿特利尔使领馆。没有使领馆的，拨打 01 2092 0000。', 'Parlo ko al ofra de Ataliar supra proksim. Si ni un ofra esta, klamo 01 2092 0000.'], s: 'help' },
  groups: [[['出国', 'Vi lo taras'], ['travel', 'help', 'auth']], [['来阿特利尔', 'Vi Ataliar'], ['visa', 'tax']]],
  services: {
    travel: { n: ['各国旅行建议', 'Travla en lo taras'], x: ['按国家列出', 'Al taras'],
      sum: ['出国之前，先看本部对目的地安全状况的判断。建议分为四级：正常、留意、非必要不前往、禁止前往。', 'Ante ena sorta vi lo tara, miri kve ta ofra pense de al sekurte de ta tara. Al parlals avra kesta formas: klara, miri, nova trava si ena ni devu, ko nova trava.'],
      meta: [[['文件编号', 'Numra'], ['EKS/G-01', 'EKS/G-01']], [['主管', 'Ofra responsiv'], ['外事与外交部', 'Eksalofra']]],
      liveN: ['各国现在的建议', 'Al parlals takara'],
      live: (c) => `<div class="sc"><table><thead><tr><th scope="col">${c.plain(['国家', 'Tara'])}</th><th scope="col">${c.plain(['建议', 'Parlal'])}</th></tr></thead><tbody>${LAND.map(([z, a, l, x]) => `<tr><th scope="row">${c.plain([z, a])}</th><td>${l > 1 ? `<b class="l${l}">${c.plain(LV[l])}</b>` : c.plain(LV[l])}${x ? `<br>${c.bi(x)}` : ''}</td></tr>`).join('')}</tbody></table></div>`,
      ch: [
        [['四级建议是什么意思', 'Kve al kesta formas de parlal parlo'], [
          ['l', [['**正常**：按一般的旅行常识出行即可。', '**Klara**: trava komo ena trava en al kanas altrik.'], ['**留意**：当地有需要注意的情况，出发前请看本页的说明。', '**Miri**: en ta tara esta trumbals ke ena devu miri; lerda al parlal su ta mela ante ena sorta.'], ['**非必要不前往**：除非有必须办的事，请不要去。', '**Nova trava si ena ni devu**: nova trava vi ta tara, sola si ena devu fara un obra kepa.'], ['**禁止前往**：请不要去。本部在那里可能无法协助你。', '**Nova trava**: nova trava vi ta tara. Ta ofra porva ni povu dovo salvakorda vi ena kepa.']]],
          ['p', ['这些建议是本部对安全状况的判断，不构成法律禁令。前往「禁止前往」国家的公民，本部可能无法提供协助。', 'Ta parlals esta kve ta ofra pense de al sekurte; olu ni esta un leksal. Si un sivilon trava vi un tara "Nova trava", ta ofra porva ni povu korda olu.']]]],
        [['出发之前', 'Ante ena sorta'], [
          ['o', [['确认护照在回国之日后仍然有效。', 'Miri ke tev pasatorma valga anke posta al kana ke ena retrava.'], ['把行程、住处和护照号码告诉家人。', 'Parlo vi tev dorva al vera de tev travla, kepa ena kiru dorma, ko al numra de tev pasatorma.'], ['记下目的地最近的阿特利尔使领馆地址和电话。', 'Skrida al mela ko al distaparlo de al ofra de Ataliar supra proksim.'], ['出发前一天再看一次本页。建议可能随时调整。', 'Miri ta mela re en al kana ante ena sorta. Al parlals porva kamba.']]]]],
        [['在国外遇到危险', 'Si ena avra un trumbal en lo tara'], [
          ['p', ['联系最近的阿特利尔使领馆。没有使领馆的，拨打本部电话 01 2092 0000，全天有人接听。', 'Parlo ko al ofra de Ataliar supra proksim. Si ni un ofra esta, klamo ta ofra: 01 2092 0000. Un kina respo en ankana ko nokra.']],
          ['a', ['使领馆能为你做什么', 'Kve al ofras de Ataliar povu fara por ena'], 'foreign-affairs.html?s=help']]],
        [['旅行保险', 'Al korda de travla'], [
          ['p', ['国民保健署不承担在国外看病的费用。出国前请购买包括医疗和紧急送返在内的旅行保险，并确认保险覆盖你打算做的事，例如登山或进入荒野。', 'Medikalofra ni paga al medikal en lo taras. Ante ena sorta, prena un korda de travla ke paga al medikal ko al retrava urgent vi Ataliar, ko miri ke olu esta anke por kve ena volenu fara, komo trava en al gorkas o en vildra.']],
          ['w', ['在国外住院的费用可能非常高。没有保险的，费用由你自己承担，使领馆不能代付。', 'Al medikmela en lo tara porva kosta forte mora. Si ena ni avra un korda de travla, ena paga sola; al ofra de Ataliar ni povu paga por ena.']]]],
        [['建议是怎么定的', 'Kve vira dekra al parlals'], [
          ['p', ['本部根据使领馆的报告、当地政府发布的信息和其他国家的通报，判断每个国家的安全状况。情况变化时，建议会当天更新，并在本页的更新记录里写明。', 'Ta ofra dekra al parlals komo al ofras de Ataliar en lo taras parlo, komo al goverkorpa de ta tara publiko, ko komo altrik taras parlo. Si kve venra en un tara kamba, vira re-skrida al parlal en ta kana, ko skrida olu en al re-skridas de ta mela.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充四级建议的含义和出发前的准备。', 'Ta torma kavo re-skrida. Vira kavo dovo kve al kesta formas de parlal parlo, ko kve ena prepara ante ena sorta.']]] },
    help: { n: ['领事协助', 'Salvakorda en lo tara'], x: ['被捕、伤病、证件遗失', 'Si ena avra dormav o perda'],
      sum: ['在国外被捕、受伤、生病或者丢了护照，可以找阿特利尔使领馆。协助是免费的，但旅费、医疗费和律师费由你自己承担。', 'Si ena ver prenit de al kordors, avra vunda, esta malte, o perda tev pasatorma en lo tara, parlo ko al ofra de Ataliar. Al salvakorda esta sina kosta; mi al pagal de travla, de medikal ko de nordlogor esta de ena.'],
      meta: [[['文件编号', 'Numra'], ['EKS/G-02', 'EKS/G-02']], [['主管', 'Ofra responsiv'], ['外事与外交部；阿特利尔使领馆', 'Eksalofra; al ofras de Ataliar en lo taras']]],
      ch: [
        [['怎么联系', 'Kve ena parlo ko vira'], [
          ['k', { who: ['在国外的阿特利尔公民', 'Al kinas de Ataliar en lo taras'], fee: ['协助免费；旅费、医疗费和律师费由本人承担', 'Al salvakorda esta sina kosta; al pagal de travla, de medikal ko de nordlogor esta de ena'], time: ['全天受理，假期设临时值班', 'Vira aksepa en ankana ko nokra; en festa, viglors esta en al ofras'], at: ['最近的阿特利尔使领馆；没有使领馆的，拨打本部 01 2092 0000', 'Al ofra de Ataliar supra proksim; si ni un ofra esta, klamo 01 2092 0000'] }]]],
        [['使领馆可以做什么', 'Kve vira povu fara'], [
          ['l', [['要求探视被羁押的公民，并在本人同意后通知家属。', 'Vira prevalo por miri al sivilon ke ver perma en al kaserna de lo tara; si olu volenu, vira parlo vi sev dorva.'], ['护照遗失或被盗时，签发临时旅行证件，让你可以回国。', 'Si ena perda tev pasatorma, vira povu dovo un pasatorma lev, por ke ena povu retrava vi Ataliar.'], ['提供当地医师、律师和翻译名单。', 'Vira dovo al namras de medikors, nordlogors ko transparlors de ta kantra.'], ['在当地发生灾害或动乱时，组织撤离。', 'Si un torva gorkik o un belgal venra en ta tara, vira dovo salvakorda por ke al sivilons sorta.']]]]],
        [['使领馆不可以做什么', 'Kve vira ni povu fara'], [
          ['l', [['干预外国的司法程序，或者让你免于当地法律的追究。', 'Nordaro al tribunal de lo tara, o fara ke al leksmo de ta tara ni dekra de ena.'], ['代为支付债务、罚款、医疗费或者律师费。', 'Paga por ena al pagal ke ena devu, al pagal de punital, al medikal o al nordlogor.'], ['替你办理签证或者工作许可。', 'Prena por ena un entratorma o un torma de obra de lo tara.']]]]],
        [['被捕之后', 'Si al kordors de lo tara prena ena'], [
          ['p', ['你有权要求当地警方通知阿特利尔使领馆。使领馆会尽快探视，确认你得到公正对待、必要的医疗和翻译。', 'Ena povu prevalo ke al kordors de ta tara parlo vi al ofra de Ataliar. Al ofra kiru miri ena ante olu povu, por ke al kordors fara egal ko ena, ko ena prena medikal ko un transparlor si ena devu.']],
          ['p', ['在与阿特利尔没有外交关系的国家，例如拉尔斯，使领馆无法提供这些协助。', 'En un tara ke ni avra keltal ko Ataliar, komo Lars, vira ni povu dovo ta salvakorda.']]]],
        [['在国外去世', 'Si un kina morka en lo tara'], [
          ['p', ['阿特利尔公民在国外去世的，使领馆会通知家属，协助办理当地的死亡登记，并说明把遗体或骨灰运回阿特利尔的办法。运送费用由家属承担。', 'Si un sivilon de Ataliar morka en lo tara, al ofra de Ataliar parlo vi sev dorva, dovo salvakorda por al registral de morkal de ta tara, ko parlo kve al dorva povu retrava al korpo vi Ataliar. Al dorva paga al kostas de al travla.']],
          ['p', ['在国外办理的死亡登记，回国后还要到住所地市议会登记处补登。', 'Posta, al dorva devu anke registra al morkal en al Registralofra de al konsil de urba.']]]],
        [['联系本部', 'Parlo ko ta ofra'], [
          ['c', [['**外事与外交部领事处**', '**Ofra de salvakorda en lo taras, Eksalofra**'], ['电话：01 2092 0000（全天）', 'Distaparlo: 01 2092 0000 (en ankana ko nokra)'], ['地址：叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['在国外请先联系当地的阿特利尔使领馆。', 'Si ena esta en lo tara, parlo primik ko al ofra de Ataliar en ta tara.']]]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充撤离、被捕后的权利和无外交关系国家的说明。', 'Ta torma kavo re-skrida. Vira kavo dovo al salvakorda en un torva, kve ena povu prevalo si al kordors prena ena, ko al taras sina keltal.']]] },
    auth: { n: ['文书认证', 'Verdal de torma'], x: ['供在国外使用的文件', 'Verdamo de tormas por lo taras'],
      sum: ['出生证明、学历证书、判决书等阿特利尔文书拿到国外使用时，常常需要先经本部认证。认证证明的是文书上的印章和签名是真的，不证明文书内容。', 'Si ena devu servo ko un torma de Ataliar en lo tara, komo un torma de naksal, un torma de skolra o un dekral de tribunal, ena porva devu prena al verdamo de ta ofra primik. Al verdamo parlo ke al stempla ko al signmo su al torma esta verdik; olu ni parlo ke kve al torma parlo esta verdik.'],
      meta: [[['文件编号', 'Numra'], ['EKS/G-03', 'EKS/G-03']], [['主管', 'Ofra responsiv'], ['外事与外交部认证处', 'Ofra de verdamo de Eksalofra']]],
      ch: [
        [['怎么办理', 'Kve ena prevalo'], [
          ['k', { who: ['需在国外使用阿特利尔文书的个人与法人', 'Al kinas ko al merkorpas ke devu servo ko tormas de Ataliar en lo taras'], doc: ['文书原件、身份证件', 'Al torma ko tev torma de kinal'], fee: ['每份 15 镑', '15 pagals por al soma torma'], time: ['当面办理 5 日；邮寄办理 13 日', '5 kanas; si ena prevalo tra al Skrimos, 13 kanas'], at: ['本部认证处，叙拉古枫叶路', 'Ofra de verdamo de Eksalofra, Foliastrada, Syrakuse'] }],
          ['a', ['网上申请文书认证', 'Prevalo un verdamo su ta mela'], 'apply.html?f=document-legalisation'],
          ['o', [['先确认对方国家是否要求认证。有些国家不要求。', 'Primik, kverido si al tara kepa ena kiru servo ko al torma volenu un verdamo. Uns taras ni volenu.'], ['把文书原件和身份证件带到认证处，或者用法定专递寄来。', 'Trava ko al torma ko tev torma de kinal vi al ofra de verdamo, o dovo olu tra al Skrimos.'], ['缴费后领取收据。', 'Paga, ko prena al torma de pagal.'], ['办好后当面领取，或者由邮政寄回。', 'Posta, prena al torma en al ofra, o vira dovo olu retra tra al Skrimos.']]]]],
        [['不能认证的文书', 'Al tormas ke vira ni povu verda'], [
          ['l', [['兰德政府时期签发、已被宣布无效的文书；', 'Al tormas ke al nalgov kavo dovo, ko ke al tribunal kavo dekra nalvalgiv;'], ['签名无法核实的文书。', 'Al tormas kev signmo vira ni povu miri.']]]]],
        [['翻译', 'Al transparlor'], [
          ['p', ['对方国家要求译文的，请自行找有资格的翻译。本部只认证阿特利尔文书，不认证译文。', 'Si al tara altrik volenu al torma en sev parlal, viski sola un transparlor. Ta ofra verda sola al tormas de Ataliar, ni kve al transparlor skrida.']]]],
        [['关于邮戳', 'Al signmo de al Skrimos'], [
          ['i', ['认证只证明印章和签名是真的，不证明文书的内容正确，也不代表本部同意文书里写的事。', 'Al verdamo parlo sola ke al signmo esta verdik. Olu ni parlo ke kve al torma parlo esta verdik, ko ni parlo ke ta ofra aksepa kve esta skridit.']],
          ['p', ['阿特利尔邮政的邮戳在国际上常被用作时间凭证，但不能代替本项认证。', 'En lo taras, al signmo de al Skrimos de Ataliar ver servo komo un verdamo de kara; mi olu ni povu esta ta verdamo.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充办理步骤和不能认证的文书。', 'Ta torma kavo re-skrida. Vira kavo dovo al vera de al prevalal, ko al tormas ke vira ni povu verda.']]] },
    visa: { n: ['签证', 'Entratorma'], x: ['外国公民入境', 'Por al kinas de lo taras'],
      sum: ['外国公民进入阿特利尔需要签证。在阿特利尔使领馆申请，一般 26 日内答复。签证费 60 镑，旅游税另计。拉尔斯公民的申请暂停受理。', 'Al kinas de lo taras devu avra un entratorma por entra en Ataliar. Prevalo en al ofra de Ataliar; vira respo ante 26 kanas. Al entratorma kosta 60 pagals, ko al pagal de travla esta altrik. Al prevalals de al sivilons de Lars ni ver aksepa en ta kara.'],
      meta: [[['文件编号', 'Numra'], ['EKS/G-04', 'EKS/G-04']], [['主管', 'Ofra responsiv'], ['外事与外交部；阿特利尔使领馆', 'Eksalofra; al ofras de Ataliar en lo taras']], [['依据', 'Remal'], ['《联邦出入境管理法》（起草中）', 'Leksmo Federik de Entra ko Sorta de Ataliar (kasta ver skridit)'], 'laws.html?l=entry']],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['拟进入阿特利尔的外国公民。拉尔斯公民的申请暂停受理', 'Al kinas de lo taras ke volenu entra en Ataliar. Al prevalals de al sivilons de Lars ni ver aksepa en ta kara'], doc: ['护照、行程；进入荒野的，附路线和通讯设备说明', 'Pasatorma ko al vera de tev travla; si ena entra en vildra, skrida al rutra ko al parlomeks ke ena prena'], fee: ['60 镑，旅游税另计', '60 pagals, ko al pagal de travla'], time: ['26 日', '26 kanas'], at: ['阿特利尔使领馆', 'Al ofras de Ataliar en lo taras'] }],
          ['a', ['填写签证申请', 'Skrida al prevalal de entratorma'], 'apply.html?f=visa']]],
        [['签证种类', 'Al formas de entratorma'], [
          ['l', [['**旅行签证**：旅游、探亲，每次停留不超过 78 日。', '**Entratorma de travla**: por travla o por miri al dorva; ena povu perma ni mora pra 78 kanas.'], ['**工作签证**：须有阿特利尔用人单位的书面聘用合同。', '**Entratorma de obra**: ena devu avra un kontorma skridit de un obrakorpa de Ataliar.'], ['**学习与研究签证**：须有大学或研究机构的录取或邀请函。', '**Entratorma de skolra ko reskal**: ena devu avra al respal o al klamal de un universal o de un ofra de reskal.'], ['**过境签证**：在阿特利尔转机且需要离开机场的。', '**Entratorma de travla posta**: si ena trava tra al aerodral de Ataliar vi un altrik tara, ko devu sorta de al aerodral.']]],
          ['p', ['工作、学习与研究签证的办理时间可能超过 26 日，请提早申请。', 'Por al entratormas de obra, de skolra ko de reskal, vira porva devu mora pra 26 kanas; prevalo ante.']]]],
        [['打算进入荒野', 'Si ena volenu entra en vildra'], [
          ['p', ['阿特利尔的大片土地是无人荒野，城镇之间可能相隔三百公里以上。申请时请写明路线、预计日期和携带的通讯设备。', 'Al gorka parta de Ataliar esta vildra sina kinas, ko al urbas porva esta dista 300 km o mora un de un altrik. En al prevalal, skrida al rutra, al kanas, ko al parlomeks ke ena prena.']],
          ['p', ['荒野救援的费用由旅游税承担，但这不代表救援一定能及时赶到。', 'Al pagal de travla servo al salvakorda en vildra; mi ta ni parlo ke al salvakorda kiru venra en al kara ke ena devu olu.']]]],
        [['入境时', 'Ven ena entra'], [
          ['w', ['签证不保证入境。入境检查时，边境警察可以拒绝不符合条件的人入境。', 'Un entratorma ni parlo ke ena kiru povu entra. Al kordors de limra povu dekra ke un kina ke ni avra kve olu devu ni entra.']],
          ['p', ['入境检查细致，可能需要较长时间。请准备好签证、回程或续程的票，以及住处的地址。', 'Al miral ven ena entra esta pleniv, ko ena porva devu perma por mora karas. Prepara tev entratorma, tev bileta de retrava o de travla posta, ko al mela kepa ena kiru dorma.']],
          ['p', ['旅游税在入境时缴纳，不予退还。', 'Ena dovo al pagal de travla ven ena entra. Vira ni re-dovo olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充荒野路线和入境检查的说明。', 'Ta torma kavo re-skrida. Vira kavo dovo al vildra ko al miral ven ena entra.']]] },
    tax: { n: ['旅游税', 'Pagal de travla'], x: ['缴纳与用途', 'Kvelo'],
      sum: ['阿特利尔对外国旅客征收旅游税，用于荒野救援、环境维护和小城市的接待支出。旅游税在入境时一次缴纳，不予退还。', 'Ataliar prena un pagal de travla de al travlors de lo taras. Olu servo al salvakorda en vildra, al korda de al tara, ko al pagal de al urbas lev ke aksepa al travlors. Ena dovo al pagal ven ena entra; vira ni re-dovo olu.'],
      meta: [[['文件编号', 'Numra'], ['EKS/G-05', 'EKS/G-05']], [['主管', 'Ofra responsiv'], ['外事与外交部', 'Eksalofra']]],
      ch: [
        [['谁要缴', 'Kvera paga'], [
          ['p', ['所有持签证入境的外国旅客。阿特利尔公民和在阿特利尔有合法住所的人不缴。', 'Al soma travlor de lo tara ke entra ko un entratorma. Al sivilons de Ataliar ko al kinas ke avra un mela verdik en Ataliar ni paga.']]]],
        [['怎么缴', 'Kve ena paga'], [
          ['p', ['在入境口岸缴纳。税额在签证批准时一并告知。', 'Ena paga en al mela kepa ena entra. Ven vira dovo al entratorma, vira parlo vi ena al pagal ke ena devu dovo.']],
          ['p', ['旅游税不予退还，提前离境也一样。', 'Vira ni re-dovo al pagal de travla, anke si ena sorta ante.']]]],
        [['税额', 'Al pagal ke ena dovo'], [
          ['p', ['旅游税按停留天数计算，每日 20 镑；未满 13 岁的儿童每日 10 镑。签证上写明的停留天数就是计税天数。', 'Al pagal de travla esta 20 pagals por al soma kana ke ena perma; por al avikas meno pra 13 kavoras, 10 pagals. Al kanas ke al entratorma parlo esta al kanas por al pagal.']],
          ['i', ['例如，持 13 日旅行签证入境的成人，旅游税为 260 镑。', 'Komo: si un kina alkiv entra ko un entratorma de travla de 13 kanas, olu paga 260 pagals.']]]],
        [['钱用在哪里', 'Kve vira fara ko al pagal'], [
          ['l', [['荒野救援，包括求救桩和搜救队；', 'Al salvakorda en vildra: al klameks ko al kinas de salvakorda;'], ['步道、营地和荒野环境的维护；', 'Al korda de al veras de vildra, de al melas por dorma en vildra ko de al tara;'], ['小城市接待旅客的公共支出。', 'Al pagal de al urbas lev ke aksepa al travlors.']]]]],
        [['关于旅游推广', 'Al klamal de travlors'], [
          ['p', ['阿特利尔政府不设旅游推广机构，也不委托任何公司招揽游客。以政府名义招揽游客的，都不是政府。', 'Al Goverkorpa de Ataliar ni avra un ofra ke klamo travlors, ko ni prevalo un merkorpa por klamo olu. Si un kina klamo travlors en al namro de al goverkorpa, olu ni esta al goverkorpa.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充谁要缴、怎么缴和税款用途。', 'Ta torma kavo re-skrida. Vira kavo dovo kvera paga, kve ena paga, ko kve vira fara ko al pagal.']]] },
  },
  live: () => [[['禁止前往', 'Nova trava'], [LAND.filter((x) => x[2] === 3).map((x) => x[0]).join('、'), LAND.filter((x) => x[2] === 3).map((x) => x[1]).join(', ')], 'travel'], [['非必要不前往', 'Nova trava vi ta tara, si ena ni devu'], [LAND.filter((x) => x[2] === 2).map((x) => x[0]).join('、'), LAND.filter((x) => x[2] === 2).map((x) => x[1]).join(', ')], 'travel'], [['普通签证', 'Entratorma'], ['26 日', '26 kanas'], 'visa']],
  people: [[['外事与外交部长', 'Goveron de Eksal'], ['安格亚特·米洛斯', 'Angeat Milos']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['驻外使领馆', 'Ofras en lo taras'], ['领事司', 'Ofra de salvakorda'], ['条约司', 'Keltal']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['领事协助 01 2092 0000', '01 2092 0000']],
};
