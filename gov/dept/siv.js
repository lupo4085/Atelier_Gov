// 内政与司法部。k 是办理要点，o 是有序步骤。
const REG = ['住所地市议会登记处', 'Al Registralofra de al konsil de urba kepa ena vivra'], FREE = ['免费', 'Sina kosta'];
export default {
  id: 'siv', href: 'home-affairs.html', color: '#1d5f9e', dark: '#003078',
  lead: ['本部主管户籍与公民身份、边境、治安、消防、狩猎管理及政府的法律事务。法院不隶属本部。', 'Ta ofra servo al kinas, al limras, al sekurte ko al nordal de goverkorpa. Al tribunals ni esta de ta ofra.'],
  motto: ['法高于人。', 'Nordal supra kina.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['恢复公民身份', 'Re-dovo de sivilte'], ['为兰德政府时期被剥夺或注销身份的人恢复户籍。', 'Vira re-dovo al melregistral vi al kinas kev sivilte al nalgov kavo desprena o skinda.']],
    [['边境求救设施', 'Klamals de limra'], ['边境警察与国防部共同维护北部、西南部无人区的求救桩。', 'Al kordors de limra ko Defralofra korda kon al klameks en al vildra sina kinas de norka ko de sudvespa.']],
    [['节日消防', 'Fogra en festa'], ['圣安卡洛斯日闭堂期间，各市加强门廊灯与供暖设备的防火检查。', 'En Ankaloskana, ven al talonas silve, al konsils de urba inspekta mora al lumvas de porta ko al termomeks, por ke ni un fogra sorta.']] ] },
  box: { n: ['紧急求助', 'Urgental'], x: ['警察、消防、急救统一拨打 999。', 'Kordors, fogra ko medikor: klamo 999.'], s: 'prep' },
  groups: [[['身份与户籍', 'Kinal'], ['civil', 'pass', 'back']], [['安全', 'Sekurte'], ['prep', 'hunt']], [['法律', 'Nordal'], ['border', 'comp']]],
  services: {
    civil: { n: ['出生、死亡与婚姻登记', 'Registral de naksal, morkal ko mevra'], x: ['办理登记及领取证明', 'Registra, ko prena al verdamo'],
      sum: ['在阿特利尔境内出生、死亡或结婚，不论国籍，都要到住所地市议会登记处登记。登记免费，当日完成，正式证明由阿特利尔邮政寄达。', 'Si un kina naksa, morka o mevra en Ataliar, anke kve sivilte olu avra, registra olu en al Registralofra de al konsil de urba kepa ena vivra. Al registral esta sina kosta ko kasova en ta kana; al verdamo venra tra al Skrimos de Ataliar.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-01', 'SIV/G-01']], [['主管', 'Ofra responsiv'], ['内政与司法部；各市议会登记处', 'Sivilanordofra; al Registralofras de al konsils de urba']]],
      ch: [
        [['办理要点', 'Kve ena devu sable'], [
          ['k', { who: ['在阿特利尔境内出生、死亡或结婚的人，不论国籍', 'Al kinas ke naksa, morka o mevra en Ataliar, anke kve sivilte olu avra'], doc: ['出生、死亡：医院或医师出具的证明。婚姻：双方身份证件，由双方本人到场', 'Naksal ko morkal: un verdamo de al medikmela o de al medikor. Mevra: al siviltormas de al dov kinas, ko al dov kinas devu venra sola'], fee: ['登记免费，证明副本每份 2 镑', 'Sina kosta. Un torma nova: 2 pagals'], time: ['出生 26 日内，死亡 5 日内申报；登记当日完成', 'Parlo un naksal ante 26 kanas, ko un morkal ante 5 kanas; al registral kasova en ta kana'], at: REG }],
          ['a', ['网上申领证明副本', 'Prevalo un torma re-skridit su ta mela'], 'apply.html?f=certificate-copy']]],
        [['办理步骤', 'Kvemo'], [
          ['o', [['携带所需材料到市议会登记处申报。', 'Venra ko al materla ke ena devu vi al Registralofra de al konsil de urba, ko parlo.'], ['核对登记内容并签名。', 'Lerda ko skrida tev namro.'], ['正式证明由阿特利尔邮政寄达登记地址。', 'Al verdamo venra tra al Skrimos de Ataliar vi al mela ke ena kavo registra.']]]]],
        [['登记出生', 'Registra un naksal'], [
          ['l', [['父母任何一方都可以登记，也可以由医院代为申报。', 'Al mana o al para povu registra; al medikmela povu anke parlo por olu.'], ['孩子的名字在登记时确定。名字以后可以改，但须另行申请。', 'Ena dekra al namro de al avika ven ena registra. Ena povu kamba olu posta, mi ena devu prevalo.'], ['孩子出生在国外的，向当地阿特利尔使领馆登记。', 'Si al avika naksa en lo tara, registra olu en al ofra de Ataliar en ta tara.']]]]],
        [['登记死亡', 'Registra un morkal'], [
          ['p', ['在医院去世的，由医院出具证明；在家中去世的，请先联系家庭医师上门确认。死亡登记后，登记处会把信息转给国民保健署、税务所和基本生活保障的发放部门，家属不需要逐一通知。', 'Si un kina morka en al medikmela, al medikmela dovo al verdamo. Si olu morka en mela, parlo primik ko al medikor de al dorva, ke venra por miri. Posta ena registra al morkal, al Registralofra dovo al registral vi Medikalofra, vi al ofra de fiskal ko vi al ofra de vivral; al dorva ni devu parlo vi olu un posta un altrik.']]]],
        [['登记婚姻', 'Registra un mevra'], [
          ['p', ['双方须已成年，本人自愿，且都没有尚在存续的婚姻。登记时不需要证人。登记处在登记当日发给临时证明，正式证明随后邮寄。', 'Al dov kinas devu esta alkiv, volenu al mevra sola, ko ni avra un mevra altrik ke valga. Ena ni devu klamo kinas por miri. En ta kana, al Registralofra dovo un verdamo lev; al verdamo verdik venra posta tra al Skrimos.']]]],
        [['宗教仪式', 'Al nordova de anoda'], [
          ['p', ['契礼、冠礼、视礼属于宗教仪式，不产生民事效力，本部不予登记。', 'Avanara, doranara ko alkanara esta nordova de anoda; olu ni valga en al leksmo sivil, ko ta ofra ni registra olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    pass: { n: ['护照', 'Pasatorma'], x: ['申请、换发与挂失', 'Prevalo, prena un rezik, o parlo ke ena kavo perda olu'],
      sum: ['阿特利尔公民在市议会登记处申请护照，在国外的向使领馆申请。普通办理 26 日，加急 5 日。护照只由阿特利尔邮政投递。', 'Al sivilons de Ataliar prevalo un pasatorma en al Registralofra de al konsil de urba; si olu esta en lo taras, en al ofras de Ataliar. Olu dura 26 kanas, o 5 kanas si esta urgent. Sola al Skrimos de Ataliar dovo al pasatormas.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-02', 'SIV/G-02']], [['主管', 'Ofra responsiv'], ['内政与司法部；各市议会登记处', 'Sivilanordofra; al Registralofras de al konsils de urba']], [['依据', 'Remal'], ['《联邦出入境管理法》（起草中）', 'Leksmo Federik de Entra ko Sorta de Ataliar (kasta ver skridit)'], 'laws.html?l=entry']],
      ch: [
        [['申请与换发', 'Prevalo o prena un rezik'], [
          ['k', { who: ['阿特利尔公民', 'Al kinas de Ataliar'], doc: ['身份证件、两张近照；换发须交回旧护照', 'Tev siviltorma ko dov lumpikras rezik; si ena prena un rezik, dovo al pasatorma velkarik'], fee: ['40 镑；未行冠礼年龄者 20 镑', '40 pagals; por al kinas ke ni kavo avra doranara, 20 pagals'], time: ['普通 26 日，加急 5 日', '26 kanas. Urgent: 5 kanas'], at: ['各市议会登记处；在国外的，向阿特利尔使领馆申请', 'Al Registralofra de al soma konsil de urba; si ena esta en lo taras, prevalo en al ofras de Ataliar en lo taras'] }],
          ['a', ['网上申请或换发护照', 'Prevalo un pasatorma su ta mela'], 'apply.html?f=passport']]],
        [['照片要求', 'Al lumpikras'], [
          ['l', [['近 6 个月内拍摄，白色背景。', 'Ena devu fara olu ante 6 kamas, ko al fondra devu esta blava.'], ['正面，双耳完整露出，不戴帽子。', 'Ena miri ante, al dov audenas esta klara, ko ena ni prena un materla su al kapro.'], ['宗教原因需要佩戴头饰的，可以戴，但面部须完整可见。', 'Si ena devu prena un materla su al kapro por tev anoda, ena povu; mi al soma kapro devu esta klara.']]]]],
        [['有效期', 'Kveka al pasatorma valga'], [
          ['p', ['成人护照有效期 13 年，未行冠礼年龄者 5 年。到期前 6 个月可以申请换发。', 'Al pasatorma de un kina alkiv valga 13 kavoras; por al kinas ke ni kavo avra doranara, 5 kavoras. Ena povu prevalo un rezik 6 kamas ante al fina.']]]],
        [['投递', 'Kve al pasatorma venra'], [
          ['p', ['依照法定专递规定，护照只由阿特利尔邮政投递。以其他方式送达的护照无效。', 'Komo al nordova de leksskrimo parlo, sola al Skrimos de Ataliar dovo al pasatormas. Un pasatorma ke venra tra un vera altrik esta nalvalgiv.']]]],
        [['遗失或被盗', 'Si ena perda tev pasatorma'], [
          ['w', ['申报遗失后，即使找回旧护照也不能再用。请把它交回登记处。', 'Posta ena parlo ke ena kavo perda al pasatorma, ena ni povu servo ko olu, anke si ena viski olu re. Dovo olu vi al Registralofra.']],
          ['p', ['护照遗失应当立即申报，申报后原护照即行作废，不能恢复使用。', 'Si ena perda tev pasatorma, parlo vi vira en al kara supra proksim. Posta ena parlo, al pasatorma velkarik esta nalvalgiv, ko ni povu servo mora.']],
          ['p', ['在国外遗失的，向最近的使领馆申报，并申请临时旅行证件。', 'Si ena perda olu en lo tara, parlo vi al ofra de Ataliar supra proksim, ko prevalo un pasatorma lev.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充在国外遗失时的办法。', 'Ta torma kavo re-skrida. Vira kavo dovo kve ena fara si ena perda tev pasatorma en lo tara.']]] },
    prep: { n: ['家庭应急准备', 'Al dorva prepara por kve esta urgent'], x: ['停电、停暖与道路中断', 'Si al elektro, al termoservo o al veras merka'],
      sum: ['冬季每户应当储备至少三日的用品，住在荒野或高原的储备七日。收到红色预警后，留在室内，打开收音机。', 'En froma, al soma mela sevu avra kve olu devu por trel kanas, al meno; en vildra o en altara, por nor kanas. Posta ena audi un preklamal ruda, perma en mela ko audi al radio.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-03', 'SIV/G-03']], [['主管', 'Ofra responsiv'], ['内政与司法部', 'Sivilanordofra']]],
      ch: [
        [['储备什么', 'Kve ena devu avra'], [
          ['p', ['冬季每户应当储备至少三日的用品。居住在荒野或高原的，应当储备七日。', 'En froma, al soma mela sevu avra kve olu devu por trel kanas, al meno. Si ena vivra en vildra o en altara, avra kve ena devu por nor kanas.']],
          ['l', [['饮用水，每人每日 2 升。', 'Akva: 2 litras por un kina en un kana.'], ['不需加热的食物。', 'Gara sina termoservo.'], ['收音机、手电和电池。', 'Un radio, un lumva de grifa ko pilas.'], ['常用药品和身份证件副本。', 'Al medikmos ke ena prena en al kanas, ko tormas re-skridit de tev siviltorma.'], ['短毛者和幼儿另备厚毯。', 'Por al kinas ko pelva lev ko por al nolkas, avra tekslas gorkik altrik.']]]]],
        [['收到红色预警后', 'Posta ena audi un preklamal ruda'], [
          ['o', [['留在室内，打开收音机。', 'Perma en mela. Audi al radio.'], ['室温持续下降的，全家集中到一个房间。', 'Si al termanta en mela kasta falda, al soma dorva jurma en un kamra.'], ['不要在室内燃烧炭火取暖。', 'Nova krasa borka noka en mela por krasal.'], ['无法维持安全温度的，前往市议会开放的公共建筑。', 'Si ena ni povu korda un termanta sekurik, trava vi al formos publikal ke al konsil de urba klosa ni.']]]]],
        [['公共避寒点', 'Al formos publikal por al froma'], [
          ['p', ['红色预警时，市议会会开放学校、教堂和社区会堂作为避寒点，有供暖、饮水和简单食物。开放地点由电台播报，并贴在市议会门口。', 'En un preklamal ruda, al konsil de urba klosa ni al skolras, al talonas ko al melas de ronda; kepa esta termoservo, akva ko gara. Al radio parlo kepa olu esta, ko al konsil skrida olu su sev porta.']],
          ['p', ['去避寒点时带上身份证件、常用药品和毯子。宠物可以一起带去。', 'Ven ena trava vi un formo publikal, prena tev siviltorma, tev medikmos ko tekslas. Ena povu trava ko tev melavivanta.']]]],
        [['邻居', 'Al ronda'], [
          ['p', ['可以和邻居约好：停电时互相敲门看看，谁家有发电机、有暖和的房间，谁家有需要照顾的人。', 'Parlo ko al ronda ante: si al elektro merka, ena miri olu ko olu miri ena; kvera avra un mekana de elektro o un kamra krasant, ko kvera devu salvakorda.']],
          ['p', ['请看望独居的老人和有幼儿的邻居。', 'Miri al velders ke vivra sola, ko al ronda ke avra nolkas.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充看望邻居。', 'Ta torma kavo re-skrida. Vira kavo dovo al ronda.']]] },
    hunt: { n: ['狩猎许可', 'Torma de voltra'], x: ['申请条件与规定', 'Kve ena devu avra, ko al nordova'],
      sum: ['通过狩猎考核的成年公民，可以向猎区所在市议会申请狩猎许可，每季 30 镑。许可证载明猎区、种类和数量，不得超出。', 'Al sivilons alkiv ke kavo pasa al provanta de voltra povu prevalo un permital vi al konsil de urba de al kantra de voltra; olu kosta 30 pagals por un karima. Al permital skrida al kantra de voltra, kve volkas ko kve numra; nova voltra mora pra ta.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-04', 'SIV/G-04']], [['主管', 'Ofra responsiv'], ['内政与司法部；猎区所在市议会', 'Sivilanordofra; al konsil de urba de al kantra de voltra']]],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['通过狩猎考核的成年公民', 'Al sivilons alkiv ke kavo pasa al provanta de voltra'], doc: ['身份证件、考核证书、猎区所在市议会的同意书', 'Tev siviltorma, al verdatorma de al provanta, ko al torma de konvole de al konsil de urba de al kantra de voltra'], fee: ['每季 30 镑', '30 pagals por un karima'], time: ['13 日', '13 kanas'], at: ['猎区所在市议会', 'Al konsil de urba de al kantra de voltra'] }],
          ['a', ['网上申请狩猎许可', 'Prevalo un permital de voltra su ta mela'], 'apply.html?f=hunting-permit']]],
        [['狩猎考核', 'Al provanta de voltra'], [
          ['p', ['考核分为笔试和实地两部分。笔试考荒野保护法规、猎区规定和急救；实地考核由市议会指定的猎区管理员带领，考察安全操作和对猎物的辨认。考核费 20 镑，通过后终身有效。', 'Al provanta avra dov partas: un provanta skridit, ko un provanta en al kantra de voltra. Al provanta skridit esta de al nordova de vildra, de al kantra de voltra ko de al medikal primik. En al kantra, al kordor de al kantra de voltra miri kve ena fara sekurik, ko si ena sable al volkas. Al provanta kosta 20 pagals; posta ena pasa olu, olu valga por al soma vivra.']]]],
        [['规定', 'Al nordova'], [
          ['l', [['许可证载明猎区、种类和数量，不得超出。', 'Al permital skrida al kantra de voltra, kve volkas ko kve numra; nova voltra mora pra ta.'], ['不得猎取幼兽和哺乳期母兽。', 'Nova voltra al nolkas de al volkas, ko al manas ke nurva sev nolkas.'], ['不得在实弹训练时段进入训练区，时间见国防部公布。', 'Nova entra en al kantra de enstral en al kara de enstral de rifla; lerda al kara ke Defralofra publiko.'], ['允许携带猎获物自用，不得出售。', 'Ena povu prena al volka por tev mela; nova dovo olu por pagal.']]],
          ['a', ['实弹训练时间', 'Al kara de enstral de rifla'], 'defence.html?s=fire']]],
        [['违反规定', 'Si ena brisa al nordova'], [
          ['p', ['超出许可猎取、在禁猎期狩猎或者出售猎获物的，吊销许可，五年内不得再申请；情节严重的，依法追究责任。', 'Si ena voltra mora pra al permital, voltra en al kara ke ni povu, o dovo al volka por pagal, vira prena al permital de ena, ko ena ni povu prevalo re ante 5 kavoras. Si ta esta grava, al tribunal dekra al punital komo al leksmo.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    border: { n: ['入境、庇护与口岸', 'Entra en Ataliar, asilkorda ko limportas'], x: ['口岸状态与庇护申请', 'Al limportas takara, ko al prevalal de asilkorda'],
      sum: ['外国人入境应当持有效护照和签证，并缴纳旅游税。任何人到达阿特利尔后，都可以向边境警察提出庇护申请。通往拉尔斯的陆路口岸关闭。', 'Al kinas de lo taras ke entra en Ataliar devu avra un pasatorma valgiv ko un entratorma, ko paga al pagal de travla. Kve kina ke venra en Ataliar povu prevalo asilkorda vi al kordors de limra. Al limportas vi Lars esta klosa.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-05', 'SIV/G-05']], [['主管', 'Ofra responsiv'], ['内政与司法部；边境警察', 'Sivilanordofra; al kordors de limra']], [['依据', 'Remal'], ['《联邦出入境管理法》（起草中）', 'Leksmo Federik de Entra ko Sorta de Ataliar (kasta ver skridit)'], 'laws.html?l=entry']],
      liveN: ['口岸现在的状态', 'Al limportas takara'],
      live: (c) => `<div class="sc"><table><thead><tr><th scope="col">${c.plain(['口岸', 'Limra'])}</th><th scope="col">${c.plain(['状态', 'Takara'])}</th></tr></thead><tbody>${[[['叙拉古国际机场', 'Aerodral de Syrakuse'], ['开放', 'Klara']], [['西部与东部海港', 'Portras'], ['开放', 'Klara']], [['通往拉尔斯的陆路口岸', 'Vi Lars'], ['关闭', 'Klosa']]].map(([a, b]) => `<tr><th scope="row">${c.plain(a)}</th><td>${c.plain(b)}</td></tr>`).join('')}</tbody></table></div>`,
      ch: [
        [['入境', 'Entra'], [
          ['p', ['外国人入境应当持有效护照和签证，并缴纳旅游税。旅游税不予退还。', 'Al kinas de lo taras ke entra en Ataliar devu avra un pasatorma valgiv ko un entratorma, ko paga al pagal de travla. Vira ni re-dovo al pagal de travla.']],
          ['a', ['签证', 'Entratorma'], 'foreign-affairs.html?s=visa']]],
        [['庇护', 'Asilkorda'], [
          ['p', ['提出申请后，你会得到一份书面回执，可以在阿特利尔居住，直到申请有结果。申请期间，你可以领取基本生活保障，在国民保健署看病。', 'Posta ena prevalo, vira dovo un torma skridit vi ena; ena povu vivra en Ataliar vi al dekral. En ta kara, ena prena al vivral, ko ena povu venra vi al medikmelas de Medikalofra.']],
          ['p', ['申请人有权获得免费的翻译和法律援助。不服决定的，可以向法院起诉，起诉期间不会被遣返。', 'Al prevalor povu avra un transparlor ko un nordlogor sina kosta. Si ena ni aksepa al dekral, ena povu parlo vi al tribunal; ven al tribunal miri, vira ni dovo ena retra.']],
          ['p', ['任何人到达阿特利尔后，均可向边境警察提出庇护申请。是否经口岸入境、是否使用求救桩，不影响申请。', 'Kve kina ke venra en Ataliar povu prevalo asilkorda vi al kordors de limra. Si olu kavo entra tra un limporta o ni, ko si olu kavo palmi un klamek o ni, al prevalal ni kamba.']],
          ['a', ['求救桩', 'Klamek'], 'defence.html?s=beacon']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    comp: { n: ['投诉警察', 'Parlo su un kordor'], x: ['对执法行为不服', 'Si un kordor brisa al nordal'],
      sum: ['认为警察违法或失职，可以向国家监察委员会投诉。投诉不由警察机关自行调查，52 日内书面答复。', 'Si ena pense ke un kordor kavo brisa al leksmo o ni kavo fara sev obra, parlo vi Inspektkonsil. Al ofras de kordors ni reviza sola olu; vira kiru respo en torma ante 52 kanas.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-06', 'SIV/G-06']], [['主管', 'Ofra responsiv'], ['国家监察委员会', 'Inspektkonsil']]],
      ch: [
        [['怎么投诉', 'Kve ena parlo'], [
          ['k', { who: ['认为警察违法或失职的人', 'Al kinas ke pense ke un kordor kavo brisa al leksmo o ni kavo fara sev obra'], doc: ['时间、地点、经过；有警号的写明警号', 'Kveka, kvepa ko kve kavo esta; si ena sable al numra de al kordor, skrida olu'], fee: FREE, time: ['5 日内受理，52 日内书面答复', 'Vira aksepa ante 5 kanas, ko respo en torma ante 52 kanas'], at: ['国家监察委员会。不由警察机关自行调查', 'Inspektkonsil. Al ofras de kordors ni reviza sola olu'] }],
          ['a', ['网上投诉', 'Parlo su ta mela'], 'apply.html?f=police-complaint']]],
        [['之后会发生什么', 'Kve venra posta'], [
          ['o', [['国家监察委员会在 5 日内受理，告诉你案件编号和负责人。', 'Ante 5 kanas, Inspektkonsil aksepa tev parlal, ko dovo vi ena al numra ko al namro de al kina ke miri olu.'], ['调查人员可能约你面谈，并调取现场记录、证人陈述和警察的执勤记录。', 'Al kinas ke miri porva volenu parlo ko ena, ko lerda al registrals, kve al kinas proksim kavo miri, ko al registral de al kordor.'], ['52 日内书面告诉你调查结果和处理决定。案情复杂的，可以延长一次，并说明理由。', 'Ante 52 kanas, vira skrida vi ena kve vira kavo viski ko kve vira kiru fara. Si olu esta forte grava, vira povu prena mora kara, ko parlo kvelo.']]],
          ['p', ['对结果不服的，可以向法院起诉。', 'Si ena ni aksepa al dekral, ena povu parlo vi al tribunal.']]]],
        [['保护投诉人', 'Al kina ke reklamo'], [
          ['w', ['警察不得因为你投诉而对你采取任何不利行动。遇到这种情况，请立即告诉国家监察委员会。', 'Al kordors ni povu ataka ena por ke ena kavo reklamo. Si ta venra, parlo vi Inspektkonsil takara.']],
          ['p', ['投诉人可以要求对警察机关保密身份。', 'Al kina ke reklamo povu prevalo ke sev namra perma silvante por al ofras de kordors.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
  },
  live: () => [[['普通护照', 'Pasatorma'], ['26 日', '26 kanas'], 'pass'], [['通往拉尔斯的口岸', 'Al limportas vi Lars'], ['关闭', 'Klosa'], 'border']],
  people: [[['内政与司法部长', 'Goveron de Sivilanordal']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦警察', 'Kordors'], ['边境警察', 'Kordors de limra'], ['消防厅', 'Ofra de fogra'], ['公民身份处', 'Ofra de kinal']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['紧急情况 999', 'Klamo 999']],
};
