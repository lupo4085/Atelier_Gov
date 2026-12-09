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
          ['k', { who: ['在阿特利尔境内出生、死亡或结婚的人，不论国籍', 'Al kinas ke naksa, morka o mevra en Ataliar, anke kve sivilte olu avra'], doc: ['出生、死亡：医院或医师出具的证明。婚姻：双方身份证件，由双方本人到场', 'Naksal ko morkal: un verdamo de al medikmela o de al medikor. Mevra: al siviltormas de al dov kinas, ko al dov kinas devu venra sola'], fee: ['登记免费，证明副本每份 2 镑', 'Sina kosta. Un torma nova: 2 pagals'], time: ['出生 26 日内，死亡 5 日内申报；登记当日完成', 'Parlo un naksal ante 26 kanas, ko un morkal ante 5 kanas; al registral kasova en ta kana'], at: REG }]]],
        [['办理步骤', 'Kvemo'], [
          ['o', [['携带所需材料到市议会登记处申报。', 'Venra ko al materla ke ena devu vi al Registralofra de al konsil de urba, ko parlo.'], ['核对登记内容并签名。', 'Lerda ko skrida tev namro.'], ['正式证明由阿特利尔邮政寄达登记地址。', 'Al verdamo venra tra al Skrimos de Ataliar vi al mela ke ena kavo registra.']]]]],
        [['宗教仪式', 'Al nordova de anoda'], [
          ['p', ['契礼、冠礼、视礼属于宗教仪式，不产生民事效力，本部不予登记。', 'Avanara, doranara ko alkanara esta nordova de anoda; olu ni valga en al leksmo sivil, ko ta ofra ni registra olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    pass: { n: ['护照', 'Pasatorma'], x: ['申请、换发与挂失', 'Prevalo, prena un rezik, o parlo ke ena kavo perda olu'],
      sum: ['阿特利尔公民在市议会登记处申请护照，在国外的向使领馆申请。普通办理 26 日，加急 5 日。护照只由阿特利尔邮政投递。', 'Al sivilons de Ataliar prevalo un pasatorma en al Registralofra de al konsil de urba; si olu esta en lo taras, en al ofras de Ataliar. Olu dura 26 kanas, o 5 kanas si esta urgent. Sola al Skrimos de Ataliar dovo al pasatormas.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-02', 'SIV/G-02']], [['主管', 'Ofra responsiv'], ['内政与司法部；各市议会登记处', 'Sivilanordofra; al Registralofras de al konsils de urba']], [['依据', 'Remal'], ['《联邦出入境管理法》（起草中）', 'Leksmo Federik de Entra ko Sorta de Ataliar (kasta ver skridit)'], 'laws.html?l=entry']],
      ch: [
        [['申请与换发', 'Prevalo o prena un rezik'], [
          ['k', { who: ['阿特利尔公民', 'Al kinas de Ataliar'], doc: ['身份证件、两张近照；换发须交回旧护照', 'Tev siviltorma ko dov lumpikras rezik; si ena prena un rezik, dovo al pasatorma velkarik'], fee: ['40 镑；未行冠礼年龄者 20 镑', '40 pagals; por al kinas ke ni kavo avra doranara, 20 pagals'], time: ['普通 26 日，加急 5 日', '26 kanas. Urgent: 5 kanas'], at: ['各市议会登记处；在国外的，向阿特利尔使领馆申请', 'Al Registralofra de al soma konsil de urba; si ena esta en lo taras, prevalo en al ofras de Ataliar en lo taras'] }]]],
        [['投递', 'Kve al pasatorma venra'], [
          ['p', ['依照法定专递规定，护照只由阿特利尔邮政投递。以其他方式送达的护照无效。', 'Komo al nordova de leksskrimo parlo, sola al Skrimos de Ataliar dovo al pasatormas. Un pasatorma ke venra tra un vera altrik esta nalvalgiv.']]]],
        [['遗失或被盗', 'Si ena perda tev pasatorma'], [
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
        [['邻居', 'Al ronda'], [
          ['p', ['请看望独居的老人和有幼儿的邻居。', 'Miri al velders ke vivra sola, ko al ronda ke avra nolkas.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充看望邻居。', 'Ta torma kavo re-skrida. Vira kavo dovo al ronda.']]] },
    hunt: { n: ['狩猎许可', 'Torma de voltra'], x: ['申请条件与规定', 'Kve ena devu avra, ko al nordova'],
      sum: ['通过狩猎考核的成年公民，可以向猎区所在市议会申请狩猎许可，每季 30 镑。许可证载明猎区、种类和数量，不得超出。', 'Al sivilons alkiv ke kavo pasa al provanta de voltra povu prevalo un permital vi al konsil de urba de al kantra de voltra; olu kosta 30 pagals por un karima. Al permital skrida al kantra de voltra, kve volkas ko kve numra; nova voltra mora pra ta.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-04', 'SIV/G-04']], [['主管', 'Ofra responsiv'], ['内政与司法部；猎区所在市议会', 'Sivilanordofra; al konsil de urba de al kantra de voltra']]],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['通过狩猎考核的成年公民', 'Al sivilons alkiv ke kavo pasa al provanta de voltra'], doc: ['身份证件、考核证书、猎区所在市议会的同意书', 'Tev siviltorma, al verdatorma de al provanta, ko al torma de konvole de al konsil de urba de al kantra de voltra'], fee: ['每季 30 镑', '30 pagals por un karima'], time: ['13 日', '13 kanas'], at: ['猎区所在市议会', 'Al konsil de urba de al kantra de voltra'] }]]],
        [['规定', 'Al nordova'], [
          ['l', [['许可证载明猎区、种类和数量，不得超出。', 'Al permital skrida al kantra de voltra, kve volkas ko kve numra; nova voltra mora pra ta.'], ['不得猎取幼兽和哺乳期母兽。', 'Nova voltra al nolkas de al volkas, ko al manas ke nurva sev nolkas.'], ['不得在实弹训练时段进入训练区，时间见国防部公布。', 'Nova entra en al kantra de enstral en al kara de enstral de rifla; lerda al kara ke Defralofra publiko.'], ['允许携带猎获物自用，不得出售。', 'Ena povu prena al volka por tev mela; nova dovo olu por pagal.']]],
          ['a', ['实弹训练时间', 'Al kara de enstral de rifla'], 'defence.html?s=fire']]],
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
          ['p', ['任何人到达阿特利尔后，均可向边境警察提出庇护申请。是否经口岸入境、是否使用求救桩，不影响申请。', 'Kve kina ke venra en Ataliar povu prevalo asilkorda vi al kordors de limra. Si olu kavo entra tra un limporta o ni, ko si olu kavo palmi un klamek o ni, al prevalal ni kamba.']],
          ['a', ['求救桩', 'Klamek'], 'defence.html?s=beacon']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    comp: { n: ['投诉警察', 'Parlo su un kordor'], x: ['对执法行为不服', 'Si un kordor brisa al nordal'],
      sum: ['认为警察违法或失职，可以向国家监察委员会投诉。投诉不由警察机关自行调查，52 日内书面答复。', 'Si ena pense ke un kordor kavo brisa al leksmo o ni kavo fara sev obra, parlo vi Inspektkonsil. Al ofras de kordors ni reviza sola olu; vira kiru respo en torma ante 52 kanas.'],
      meta: [[['文件编号', 'Numra'], ['SIV/G-06', 'SIV/G-06']], [['主管', 'Ofra responsiv'], ['国家监察委员会', 'Inspektkonsil']]],
      ch: [
        [['怎么投诉', 'Kve ena parlo'], [
          ['k', { who: ['认为警察违法或失职的人', 'Al kinas ke pense ke un kordor kavo brisa al leksmo o ni kavo fara sev obra'], doc: ['时间、地点、经过；有警号的写明警号', 'Kveka, kvepa ko kve kavo esta; si ena sable al numra de al kordor, skrida olu'], fee: FREE, time: ['5 日内受理，52 日内书面答复', 'Vira aksepa ante 5 kanas, ko respo en torma ante 52 kanas'], at: ['国家监察委员会。不由警察机关自行调查', 'Inspektkonsil. Al ofras de kordors ni reviza sola olu'] }]]],
        [['保护投诉人', 'Al kina ke reklamo'], [
          ['p', ['投诉人可以要求对警察机关保密身份。', 'Al kina ke reklamo povu prevalo ke sev namra perma silvante por al ofras de kordors.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
  },
  live: () => [[['普通护照', 'Pasatorma'], ['26 日', '26 kanas'], 'pass'], [['通往拉尔斯的口岸', 'Al limportas vi Lars'], ['关闭', 'Klosa'], 'border']],
  people: [[['内政与司法部长', 'Goveron de Sivilanordal']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦警察', 'Kordors'], ['边境警察', 'Kordors de limra'], ['消防厅', 'Ofra de fogra'], ['公民身份处', 'Ofra de kinal']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['紧急情况 999', 'Klamo 999']],
};
