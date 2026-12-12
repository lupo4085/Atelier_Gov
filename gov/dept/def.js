// 国防部。每段文字是 [中文, 阿特利尔语]；services 的 b 里，字符串首项 h 是小标题、p 是段落、l 是清单。
const RANGE = [[['托尔斯克', 'Torsk'], '托尔斯克省'], [['斯滕达尔', 'Stendal'], '格里姆霍尔德省'], [['沃尔克瓦恩', 'Vorkvarn'], '萨尔森省'], [['奥斯特沃恩近海', 'Maro de Ostvorn'], '叙拉古特别行政区']];
const festa = (a) => (a.m === 12 && a.d >= 18 && a.d <= 21) || (a.m === 1 && a.d <= 5);
// 实弹训练：节日不打，橙色以上预警取消
function fire(c, day, i) {
  const a = c.E.dayToDate(day), r = c.E.rng(day * 31 + i * 977 + 11), go = r() < .55, s = 8 + Math.floor(r() * 4), e = 17 + Math.floor(r() * 5);
  if (festa(a) || !go) return null;
  return { s, e, off: c.warn(day, 3).some((w) => w.pr.includes(RANGE[i][1])) };
}
const span = (f) => `${String(f.s).padStart(2, '0')}:00–${f.e}:00`;

export default {
  id: 'def', href: 'defence.html', color: '#37474f', dark: '#263238',
  lead: ['守卫阿特利尔的土地和人。没有战争的时候，军队修桥、除冰、找人。', 'Vira korda al tara ko al kinas. Ven ni un belgal esta, al armada forga pontas ko viski kinas en vildra.'],
  motto: ['力量用于守护，而非征服。', 'Forsa por korda, ni por sigra.'],
  ops: {
    n: ['军队正在做的事', 'Kve al armada kasta fara'],
    l: [
      [['南部边境', 'Al limra de suda'], ['AG 2093 年 4 月与拉尔斯断交后，边境和领空关闭，部队驻守在线内。', 'En Keskama, 2093, vira kavo skinda keltal ko Lars. Al limra ko al seira esta klosa. Al soldiks perma en Ataliar.']],
      [['重建', 'Re-forgal'], ['工兵在修复八月革命中损坏的桥梁、隧道和铁路。', 'Al soldiks kasta re-forga al pontas ko al trelvas brisit.']],
      [['荒野救援', 'Salvakorda en vildra'], ['沿边境立起求救桩。有人按下按钮，搜救队就出发。', 'Vira kavo elevra klameks su al limra. Si un kina palmi al palmal, al kinas de salvakorda sorta.']],
    ],
  },
  box: { n: ['发现炮弹或炸弹', 'Si ena viski un bomra'], x: ['别碰，别凑近闻。退开，拨 999。', 'Nova palmi. Nova fleri. Distara, ko klamo 999.'], s: 'bomb' },
  groups: [
    [['安全与救援', 'Sekurte ko salvakorda'], ['bomb', 'beacon', 'fire', 'storm']],
    [['服役', 'Servo en armada'], ['exam', 'find']],
    [['军队与公众', 'Armada ko kinas'], ['four', 'rend', 'nuke']],
  ],
  services: {
    bomb: { n: ['发现未爆弹药', 'Si ena viski un bomra'], x: ['工地、地下室和旧隧道里仍然可能有', 'Olu porva perma en al kantras de forga, en al keldras ko en al veras velkarik infra tara'],
      sum: ['八月革命期间，叙拉古和其他几座城市的巷战留下了未爆的炮弹、手榴弹和成箱的弹药。发现可疑物体时，不要碰它，退开，拨 999。宪兵排爆队免费处理。', 'En al Revoltal de Oldkama, al belgal en al stradas de Syrakuse ko de altrik urbas kavo dovo bomras ke ni kavo krasa, granadas ko kastas de fulma. Si ena viski un materla ke porva esta un bomra, nova palmi olu, retra, ko klamo 999. Al stormkorp prena al bomra sina kosta.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-01', 'DEF/G-01']], [['主管', 'Ofra responsiv'], ['国防部；宪兵排爆队', 'Defralofra; al stormkorp']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['哪里可能有', 'Kepa olu porva esta'], [
          ['p', ['叙拉古的巷战持续了四个月。弹药至今会在下列地方被挖出：', 'Al belgal en al stradas de Syrakuse kavo perma kes kamas. Anke takana, al forgons trega bomras en tas melas:']],
          ['l', [['建筑工地和道路施工的沟槽；', 'al kantras de forga ko al fendalas ke al forgons trega por al veras;'], ['老建筑的地下室和防空洞；', 'al keldras de al domras velkarik;'], ['排水管、旧隧道和地下管网；', 'al akvadras, al veras velkarik infra tara ko al klodras;'], ['河床和港口的淤泥。', 'al fondra de al rivas ko de al portras.']]],
          ['p', ['未爆弹药通常锈得很厉害，可能是圆柱形、球形或带尾翼的金属物体，也可能是一只装满子弹的木箱。认不出来的金属物体，都当作弹药处理。', 'Al bomras esta kovrit de ruska. Olu porva esta longa, rotra o avra alas, o olu porva esta un kasta de borka ke esta pleniv de fulma. Si ena ni sable kve un materla de ferga esta, fara komo si olu esta un bomra.']]]],
        [['怎么做', 'Kve ena devu fara'], [
          ['w', ['不要碰它，不要试图搬走或者拆开。每年都有人因为想把弹药「挪到安全的地方」而受伤。', 'Nova palmi olu, ko nova prena o brisa olu. En al soma kavora, kinas avra vunda por ke olu volenu trava ko al bomra vi un mela sekurik.']],
          ['o', [['不要碰，不要搬动。', 'Nova palmi olu, ko nova prena olu.'], ['不要凑近闻。陈旧的火药会掉粉，吸进去会中毒，呼出的热气也可能引爆。', 'Nova proksra por fleri, doru. Al fulma velkarik falda en dorma; si ena spira olu, ena kiru devra malte. Anke al spiral krasant de ena porva fara olu krasa ko brisa.'], ['沿来路退开至少 200 米，叫附近的人也退开。', 'Retra ni meno pra 200 m en al vera kem ena kasova trava, ko parlo vi al kinas proksim ke olu anke retra.'], ['记下位置，但不要回去。', 'Korda kvepa al bomra esta, mi nova retrava vi olu.'], ['拨 999。', 'Klamo 999.']]]]],
        [['打电话时说什么', 'Kve ena parlo ven ena klamo'], [
          ['p', ['拨打 999，说你发现了可能是弹药的东西。接线员会问你下面几件事。如果不知道答案，照实说不知道。', 'Klamo 999, ko parlo ke ena kavo viski un materla ke porva esta un bomra. Al kina ke respo kiru kverido tas. Si ena ni sable, parlo ke ena ni sable.']],
          ['l', [['在哪里：门牌、路口，或者最近的车站；', 'Kvepa: al numra de al domra, al vera, o al stasra supra proksim;'], ['是什么样子：大小、形状、有几个；', 'Kve forma: kve gorkik olu esta, sev forma, ko sev numra;'], ['周围有什么：住宅、学校、供暖管道或者铁路；', 'Kve esta proksim: domras, skolras, klodras de termoservo o al trelvas;'], ['你的名字和电话。', 'Tev namro ko tev distaparlo.']]]]],
        [['之后会发生什么', 'Kve venra posta'], [
          ['p', ['宪兵排爆队会赶到现场，拉起警戒线，决定周围需要疏散的范围。在叙拉古城内，排爆队在一小时内到达。', 'Al stormkorp venra, klosa al mela, ko dekra al dista ke al kinas devu sorta. En Syrakuse, olu venra ante un kaora.']],
          ['p', ['疏散期间，请听从宪兵和警察的安排。排爆队会把弹药运走销毁，或者在原地引爆。', 'Ven al kinas sorta, fara komo al stormkorp ko al kordors de urba parlo. Al stormkorp trava ko al bomra vi un mela dista ko trumba olu, o fara olu krasa en al mela kepa olu esta.']],
          ['p', ['处理不收费，也不追究你为什么在那里。', 'Ena ni devu pagal, ko ni un kina kiru kverido kvelo ena esta en lo mela.']]]],
        [['如果你在家里发现', 'Si ena viski olu en tev mela'], [
          ['p', ['老房子的地下室、阁楼和院子里，有时会翻出战时留下的手榴弹或子弹。处理方法相同：不要碰，全家离开房子，到外面拨 999。', 'En al keldras ko al domras velkarik, ena porva viski bomras lev o fulma de al belgal. Fara al soma: nova palmi olu, al soma dorva sorta de al domra, ko klamo 999 eks al domra.']],
          ['p', ['不要把弹药交到警察局、军营或者市议会。带着弹药走路比把它留在原地危险得多。', 'Nova trava ko al bomra vi al kordors, vi al kaserna o vi al konsil de urba. Si ena trava ko olu, al trumbal esta forte mora gorkik pra si olu perma kepa olu esta.']]]],
        [['收藏和买卖', 'Kolva ko merkatal'], [
          ['p', ['私人不得收藏、买卖或者运输战时弹药。家里有旧弹药的，可以拨 999 请排爆队上门收走，不追究责任。', 'Ni un kina povu korda, dovo por pagal o trava ko al bomras de al belgal. Si ena avra bomras velkarik en tev mela, klamo 999; al stormkorp venra ko prena olu, ko vira ni dovo un punital vi ena.']]]],
        [['施工单位须知', 'Por al obrakorpas de forga'], [
          ['p', ['在施工中挖出弹药的，施工单位应当立即停工并报告，排爆队确认现场安全后才能复工。停工期间的损失，不因报告而由施工单位独自承担。', 'Si al forgons trega un bomra, al obrakorpa devu merka al forga takara ko klamo 999. Al forga povu re-naksa sola posta ke al stormkorp parlo ke al mela esta sekurik. Al obrakorpa ni devu pagal sola al perda de ta kanas.']],
          ['p', ['在八月革命的巷战街区开挖前，施工单位可以申请宪兵先行探测，不收费。', 'Ante al forgons trega en al stradas kepa al belgal kavo esta, al obrakorpa povu prevalo ke al stormkorp miri al tara primik, sina kosta.']],
          ['a', ['申请施工前探测', 'Prevalo al miral ante al obra'], 'apply.html?f=ordnance-survey']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充识别、报告和施工单位须知。', 'Ta torma kavo re-skrida; vira kavo dovo kve al bomras esta, kve ena parlo ven ena klamo, ko al nordova por al obrakorpas.']]] },
    beacon: { n: ['求救桩', 'Klamek'], x: ['在荒野迷路或遇险', 'Si ena perda al vera o avra un trumbal en vildra'],
      sum: ['求救桩立在边境无人区和荒野的旧路沿线。按下按钮，救援队就会出发。留在桩旁等待，不要继续往前走。按下按钮不会影响您的庇护申请权利。', 'Al klameks stara en al vildra de al limra ko su al veras velkarik de vildra. Si ena palmi al palmal, al kinas de salvakorda sorta. Perma proksim al klamek, ko nova trava ante. Si ena palmi al palmal, ena kiru povu prevalo asilkorda en Ataliar.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-02', 'DEF/G-02']], [['主管', 'Ofra responsiv'], ['国防部；边境警察', 'Defralofra; al kordors de limra']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['求救桩是什么', 'Kve esta un klamek'], [
          ['p', ['求救桩是一根带太阳能板的金属桩，顶上有一个很大的按钮。它直接连到卫星，不需要手机信号。', 'Un klamek esta un stara de ferga ko un planka de ankira. Su olu esta un palmal forte gorkik. Olu parlo vi un esiramek sina altrik vera, ko ena ni devu avra un distaparlo.']],
          ['p', ['桩上用阿特利尔语和邻国的语言写着：这里是哪里，前方有没有人住，最近的城镇有多远。', 'Su al klamek, en al parlal de Ataliar ko en al parlals de al taras proksim, esta skridit: kvepa ena esta, si kinas vivra ante ena, ko al dista vi al urba supra proksim.']]]],
        [['遇险时怎么做', 'Kve ena devu fara si ena avra un trumbal'], [
          ['o', [['按下按钮，按一次就够，不必反复按。', 'Palmi al palmal. Ena ni devu re-palmi olu.'], ['读桩上的字。', 'Lerda al skrimo su al klamek.'], ['桩上写着前方没有城镇的，不要继续走。', 'Si al skrimo parlo ke ni un urba esta ante ena, nova trava.'], ['留在桩旁。白天待在阴影里，夜里贴着桩身避风。', 'Perma proksim al klamek. En ankana, perma kepa al ankira ni esta; en nokra, perma proksim al klamek kepa al vena ni esta forte.'], ['看到救援队时，挥手或者举起颜色鲜艳的东西。', 'Ven ena miri al kinas de salvakorda, elevra tev mana, o elevra un materla de kolra klara.']]]]],
        [['按下之后', 'Posta ena palmi'], [
          ['p', ['按钮会把桩的位置发给边境警察。离得最近的边境警察、边境搜救队或民间搜救队会前往现场。', 'Al klamek dovo sev mela vi al kordors de limra. Al kordors de limra, al soldiks de salvakorda de limra o al kinas de salvakorda ke ni esta soldiks, ke esta supra proksim, trava vi ena.']],
          ['p', ['救援到达的时间取决于距离和天气。沙暴和暴风雪时可能要等很久，请不要离开。', 'Kveka olu venra esta komo al dista ko al seira. En un torva de dunas o de nevora, ena porva devu perma por mora karas. Nova sorta, doru.']],
          ['p', ['救出的人首先接受医疗，并获得食物、水和住处。', 'Al kinas ke prena salvakorda prena medikal primik, ko gara, akva ko un mela por dorma.']]]],
        [['如果求救桩坏了', 'Si al klamek ni servo'], [
          ['p', ['按钮按下后，桩顶的灯会亮起。灯不亮的，说明这根桩可能坏了。桩上写着下一根桩的方向和距离；只有在天气允许、距离不远时才去找它，否则留在原地。', 'Posta ena palmi al palmal, al lumva su al klamek lumva. Si al lumva ni lumva, al klamek porva esta brisit. Su al klamek esta skridit kepa al klamek posta esta, ko al dista. Trava vi olu sola si al seira esta klara ko al dista ni esta gorka; altrik, perma.']]]],
        [['关于庇护', 'Asilkorda'], [
          ['p', ['按下按钮不会影响您的庇护申请权利。', 'Si ena palmi al palmal, ena kiru povu prevalo asilkorda en Ataliar.']],
          ['p', ['获救后，您可以向边境警察提出庇护申请。是否申请由您决定，救援不以此为条件。', 'Posta ena prena salvakorda, ena povu prevalo asilkorda vi al kordors de limra. Ena dekra si ena prevalo; vira dovo salvakorda vi ena anke si ena ni prevalo.']]]],
        [['为什么有它', 'Kvelo vira kavo elevra olu'], [
          ['p', ['旧地图上，荒野的名字和城市写得一样大，废弃的道路也还画在上面。有人照着地图走进了西南沙漠和北部的无人区，再也没有出来。', 'En al kartas velkarik, al namros de al vildra kavo esta egal gorkik komo al namros de al urbas, ko al veras ke ni esta servo kavo perma su al karta. Kinas kavo kruve al karta en al dunas de suda-vesta ko en al vildra de norka, ko ni kavo retrava.']],
          ['p', ['新地图已经改用不同的字体标注荒野，并写明「无城镇」。求救桩是同一次改革的一部分。', 'En al kartas rezik, al namros de al vildra avra un forma de skrimo altrik, ko al karta parlo: "Ni un urba." Al klameks esta un parta de ta re-forgal.']]]],
        [['请爱护求救桩', 'Korda al klameks'], [
          ['w', ['损坏或者拆走求救桩是犯罪。', 'Si un kina brisa o prena un klamek, ta esta nalnordal.']],
          ['p', ['求救桩不是路标。没有危险时请不要按。损坏或者拆走求救桩，会让下一个迷路的人得不到救援。', 'Al klamek ni esta un torma de vera. Si ena ni avra un trumbal, nova palmi olu. Si un kina brisa o prena un klamek, al kina posta ke perda al vera ni kiru povu klamo.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式；写明救援由边境警察和搜救队负责，补充等待救援的做法。', 'Ta torma kavo re-skrida. Vira kavo dovo kvera dovo salvakorda vi ena, ko kve ena devu fara ven ena perma.']]] },
    fire: { n: ['实弹训练时间', 'Al kara de enstral de rifla'], x: ['出门打猎、采菌、远足之前看一眼', 'Miri ta ante ena sorta por voltra, por kolva fungalas o por travla en vildra'],
      sum: ['国防部在四个训练场进行实弹训练。训练期间，训练场周围的荒野不能进入。下表是今后六天的安排，每天更新。', 'Defralofra avra enstral de rifla en kesta kantras de enstral. En ta karas, nova entra al vildra proksim al kantras. Al tabra esta al planka de al seka kanas posta takana; olu ver re-skrida en al soma kana.'],
      liveN: ['今后六天的训练时间', 'Al enstral de al seka kanas posta takana'],
      live: (c) => {
        const days = [...Array(6)].map((_, k) => c.now.day + k);
        return `<div class="sc"><table><thead><tr><th scope="col">${c.plain(['日期', 'Kana'])}</th>${RANGE.map((r) => `<th scope="col">${c.plain(r[0])}</th>`).join('')}</tr></thead><tbody>${days.map((d) => `<tr><th scope="row">${c.plain(c.date(c.E.dayToDate(d)))}</th>${RANGE.map((_, i) => { const f = fire(c, d, i); return !f ? `<td class="mu">${c.plain(['不打', 'Silve'])}</td>` : f.off ? `<td class="mu"><s>${span(f)}</s> ${c.plain(['因天气取消', 'Ni, ki torva'])}</td>` : `<td>${span(f)}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
      },
      meta: [[['文件编号', 'Numra'], ['DEF/G-03', 'DEF/G-03']], [['主管', 'Ofra responsiv'], ['国防部', 'Defralofra']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['训练场', 'Al kantras de enstral'], [
          ['l', [['托尔斯克（托尔斯克省）', 'Torsk (Kantra de Torsk)'], ['斯滕达尔（格里姆霍尔德省）', 'Stendal (Kantra de Grimhold)'], ['沃尔克瓦恩（萨尔森省）', 'Vorkvarn (Kantra de Salthen)'], ['奥斯特沃恩近海（叙拉古特别行政区），船只不得驶入', 'Maro de Ostvorn (Syrakuse); al navras ni povu entra']]],
          ['p', ['禁止进入的范围是训练场边界以外五公里。边界上每隔一段立着警示牌。', 'Nova entra al vildra ante 5 km de al limra de al kantra de enstral. Su al limra esta tormas ke parlo de al trumbal.']]]],
        [['怎么知道今天打不打', 'Kve ena sable si al soldiks avra enstral takana'], [
          ['p', ['看本页的表。场边挂起红旗时也不能进入，无论表上怎么写。', 'Miri al tabra su ta mela. Si ena miri un teksla ruda proksim al kantra, nova entra, anke kve al tabra parlo.']],
          ['p', ['下列日子不进行实弹训练：圣安卡洛斯日和新年公共假期；当地发布橙色或红色天气预警的日子。', 'Al soldiks ni avra enstral de rifla en tas kanas: en al festas publikal de Ankaloskana ko de Primkana; ko en al kanas ke al Meteorofra dovo un preklamal orva o ruda por ta kantra.']]]],
        [['误入了怎么办', 'Si ena kavo entra sina sable'], [
          ['o', [['停下，不要继续往里走。', 'Merka. Nova trava ante.'], ['沿来路退出。', 'Retra en al vera kem ena kasova trava.'], ['听到枪声又不知道方向时，就地趴下，等枪声停了再走。', 'Si ena audi al riflas ko ni sable kepa olu esta, perma su al tara, ko trava sola posta ke al riflas silve.'], ['拨 999，说明你大概在哪里。训练会立即停止。', 'Klamo 999, ko parlo kvepa ena esta. Al enstral kiru merka takara.']]]]],
        [['损失赔偿', 'Al re-pagal'], [
          ['p', ['赔偿申请寄到国防部，信封上注明「训练损失」。本部在 26 日内派人核实，并书面告知结果。', 'Dovo al prevalal vi Defralofra, ko skrida su al skrimo: "Perda de enstral". Ante 26 kanas, vira dovo un kina por miri, ko skrida vi ena al dekral.']],
          ['p', ['训练造成财产损失的，可以在 26 日内向国防部提出赔偿申请，写明时间、地点和损失情况。', 'Si al enstral brisa tev domra o tev materlas, ena povu prevalo un re-pagal vi Defralofra ante 26 kanas. Skrida kveka, kvepa, ko kve kavo brisa.']],
          ['a', ['网上申请赔偿', 'Prevalo un re-pagal su ta mela'], 'apply.html?f=training-damage']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充禁入范围、误入时的做法和赔偿。', 'Ta torma kavo re-skrida. Vira kavo dovo al dista kepa ena ni povu entra, kve ena devu fara si ena entra, ko al re-pagal.']]] },
    storm: { n: ['红色预警时军队做什么', 'Al armada en preklamal ruda'], x: ['除雪、送药、开车进去接人', 'Nevora, medikmo ko salvakorda'],
      sum: ['国家气象厅发布红色预警时，当地部队出动，听当地市议会调度，帮忙除雪、送药、接人。军队只帮忙，不接管城市。需要帮助请拨 999，不要直接去军营。', 'Ven al Meteorofra dovo un preklamal ruda, al soldiks de ta kantra sorta ko servo komo al konsil de urba parlo: olu lustra al nevora, trava ko medikmo, ko dovo salvakorda vi al kinas. Al soldiks servo; olu ni regna al urba. Si ena devu salvakorda, klamo 999; nova trava vi al kaserna.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-04', 'DEF/G-04']], [['主管', 'Ofra responsiv'], ['国防部；常设军事委员会', 'Defralofra; al Konsil Permant de Armada']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['什么时候出动', 'Kveka al soldiks sorta'], [
          ['l', [['橙色预警：当地部队待命，车辆发动，人员不出营。', 'Preklamal orva: al soldiks de ta kantra ranka en kaserna, ko prepara al motrals.'], ['红色预警：部队出动，听当地市议会调度。', 'Preklamal ruda: al soldiks sorta, ko servo komo al konsil de urba parlo.'], ['联邦主席签发天灾临时命令时：按命令规定的地区和任务出动。', 'Ven al Presidon dovo un Urgentnordaral: al soldiks sorta en al kantras ko por al obra ke al nordaral parlo.']]]]],
        [['军队做什么', 'Kve al soldiks fara'], [
          ['l', [['清除主要道路、医院和车站门前的积雪；', 'Olu lustra al nevora su al veras gorkik, ko ante al medikmelas ko al stasras;'], ['把药品、燃料和食物送到被困的城镇；', 'Olu trava ko medikmo, forsa ko gara vi al urbas ke ni povu sorta;'], ['开车或者乘直升机，把病人和被困的人接出来；', 'Olu trava en motrals o en helikras, ko dovo salvakorda vi al malte ko vi al kinas ke ni povu sorta;'], ['停电时，为医院和供暖站提供发电车。', 'Si al elektro merka, olu dovo motrals de elektro vi al medikmelas ko al melas de termoservo.']]]]],
        [['军队不做什么', 'Kve al soldiks ni fara'], [
          ['l', [['不接管市议会，也不代替警察执法；', 'Olu ni regna al konsil de urba, ko ni fara al obra de al kordors de urba;'], ['不进入私人住宅，除非住户请求或者有人生命危险；', 'Olu ni entra un domra, sola si al melasidons prevalo, o si un kina avra un trumbal de morka;'], ['预警解除后回营。', 'Posta al preklamal merka, olu retrava vi al kaserna.']]]]],
        [['怎么求助', 'Kve ena klamo'], [
          ['p', ['拨 999，说明地点和情况。调度员会派最近的人去，可能是消防、医疗，也可能是军队。不要直接去军营：值班的人都已经出去了。', 'Klamo 999, ko parlo kvepa ena esta ko kve venra. Al kina ke dekra kiru fara ke al kinas supra proksim venra: al kordors de fogra, al medikors o al soldiks. Nova trava vi al kaserna; al viglors kasova sorta.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充天灾临时命令和军队不做的事。', 'Ta torma kavo re-skrida. Vira kavo dovo al Urgentnordaral, ko kve al soldiks ni fara.']]] },
    exam: { n: ['征兵考试', 'Provanta de armada'], x: ['应征的人都要参加，按成绩分到各军', 'Al soma kinas ke venra por servo devu respo al provanta, ko ver ranka en al armadas de sev respal'],
      sum: ['从本届政府开始，所有应征者在入伍前参加同一场考试，按成绩分到陆军、海军、空军或宪兵。考试结果不适合军队的人，分到公共服务部门。这不是落选。', 'De ta goverkorpa, al soma kinas ke venra por servo respo al provanta egal ante olu entra al armada. Komo sev respal, olu servo en al armada de tara, en al flotva, en al armada de seira o en al stormkorp. Al kinas kev respal ni esta por al armada servo en al ofras de servo publikal. Ta ni esta un perda.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-05', 'DEF/G-05']], [['主管', 'Ofra responsiv'], ['国防部', 'Defralofra']], [['依据', 'Remal'], ['《兵役法》（起草中）', 'Leksmo de Armada (kasta ver skridit)'], 'laws.html?l=mil'], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['谁要参加', 'Kvera respo'], [
          ['p', ['所有应征入伍的人都要参加，没有例外。', 'Al soma kinas ke venra por servo en al armada respo al provanta, sina un.']],
          ['p', ['考试不看家族，不看学校，也不看你的长辈是谁。军校毕业生和普通应征者考同一份试卷。', 'Vira ni miri tev klanova, tev skolra o tev velders. Al kinas de al skolras de armada ko al altrik kinas respo al soma provanta.']]]],
        [['怎么分配', 'Kve vira dekra'], [
          ['p', ['考试结束后，国防部按成绩和本人志愿分到四军。每个军种的名额在考试前公布。', 'Posta al provanta, Defralofra dekra kvepa al soma kina servo, komo sev respal ko kve olu volenu. Al numra de kinas por al soma armada ver publiko ante al provanta.']],
          ['p', ['结果不适合军队的人，分到公共服务部门，例如救援、医疗辅助或者重建。服务的期限和待遇与军队相同。', 'Al kinas kev respal ni esta por al armada servo en al ofras de servo publikal: en salvakorda, en al medikal o en al re-forgal. Sev kara de servo ko sev pagal esta egal komo en al armada.']]]],
        [['公平', 'Egal'], [
          ['l', [['试卷匿名评阅，阅卷人看不到考生的名字。', 'Al kinas ke lerda al provantas ni sable al namros de al kinas ke kavo respo.'], ['成绩和分配结果书面通知本人。', 'Vira skrida vi al soma kina sev respal, ko kvepa olu kiru servo.'], ['对结果有异议的，可以在 26 日内申请复核。', 'Si ena ni volenu al dekral, ena povu prevalo un re-miral ante 26 kanas.']]]]],
        [['日期与报名', 'Al kana ko al registral'], [
          ['p', ['下一次考试的日期、地点和报名办法，会在联邦公报上公布。', 'Al kana de al provanta posta, kvepa olu esta, ko kve ena registra, kiru ver publiko en Folia Leksik.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充分配、复核和报名。', 'Ta torma kavo re-skrida. Vira kavo dovo kve vira dekra, al re-miral ko al registral.']]] },
    find: { n: ['寻找失踪的军人', 'Viski al soldiks perdit'], x: ['2083 年至 2092 年间失去联系的人', 'Al kinas kev parlo kavo merka de 2083 vi 2092'],
      sum: ['兰德政府没有如实记录伤亡。国防部档案处正在重新核对每一个名字。家人和朋友可以写信，告诉我们失踪者的情况。无论结果如何，我们都会回信。', 'Al nalgov ni kavo skrida verdik al morkit ko al kinas ke kavo avra vunda. Al ofra de arkivas de Defralofra kasta re-lerda al soma namra. Al dorvas ko al amikas povu skrida vi vira kve olu sable de al kina perdit. Anke kve vira viski, vira kiru respo.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-06', 'DEF/G-06']], [['主管', 'Ofra responsiv'], ['国防部档案处', 'Ofra de arkivas de Defralofra']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['适用范围', 'Por kvera'], [
          ['p', ['AG 2083 年至 AG 2092 年 12 月 16 日期间，在兰德政府的军队、立宪联盟的部队或者城市突击队中服役，此后失去联系的人。', 'Al kinas ke kavo servo, de 2083 vi 16 de Dedovkama de 2092, en al armada de al nalgov, en al soldiks de al Keltal de Konstital o en al Stormkorp de Urba, ko kev parlo kavo merka posta.']],
          ['p', ['我们不问失踪者当时在哪一边。', 'Vira ni kverido kvepa al kina perdit kavo esta en ta kara.']]]],
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['失踪者的家人、朋友或者战友', 'Al dorva, al amikas o al soldiks ke kavo servo ko al kina perdit'], doc: ['一封信，写明下列情况', 'Un skrimo ke parlo tas'], fee: ['免费', 'Sina kosta'], time: ['没有截止日期', 'Ni avra un limta'], at: ['国防部档案处', 'Ofra de arkivas de Defralofra'] }],
          ['a', ['网上提交寻人申请', 'Skrida su ta mela'], 'apply.html?f=missing-soldier'],
          ['o', [['失踪者的名字、家族和出生地；', 'Sev namro, sev klanova, ko kvepa olu kavo naksa;'], ['毛色，以及身上的旧伤；', 'Al kolra de sev pelva, ko al vundas velkarik su sev korpo;'], ['所在部队，以及最后一次联系的时间和地点；', 'Al legiona kepa olu kavo servo, ko kveka ko kvepa ena kavo parlo ko olu supra posta;'], ['你的名字、地址，以及你和失踪者的关系。', 'Tev namro, tev mela, ko kve ena esta vi al kina perdit.']]],
          ['p', ['照片、信件和部队的旧证件都有帮助。原件寄来后，档案处登记完毕即寄回。', 'Al lumpikras, al skrimos ko al tormas velkarik de al armada servo. Ena povu dovo olu; posta vira registra olu, vira dovo olu retra vi ena.']]]],
        [['基因比对', 'Al genoverdamo'], [
          ['p', ['失踪者的父母、子女和兄弟姐妹，可以提供基因样本，与无名遗骸比对。比对免费，样本只用于比对，完成后即行销毁。', 'Al mana, al para, al filmas ko al frelnas de al kina perdit povu dovo sangra por un verdamo ko al morkit ke ni avra namro. Al verdamo esta sina kosta. Vira servo ko al sangra sola por al verdamo, ko trumba olu posta.']]]],
        [['之后会发生什么', 'Kve venra posta'], [
          ['i', ['核对一个名字可能需要很长时间。档案在八月革命中有大量损毁，部分记录要从其他国家的档案和战俘名单里找回。', 'Al re-lerda de un namro porva perma por mora karas. Uns arkivas kavo ver brisit en al Revoltal de Oldkama, ko vira devu viski uns registrals en al arkivas de altrik taras.']],
          ['p', ['档案处收到信后，会在 26 日内回信确认，并告诉你案件的编号。之后每有新的消息，我们都会写信告诉你。', 'Ante 26 kanas posta vira prena tev skrimo, vira respo, ko dovo vi ena al numra de tev prevalal. Si vira sable mora, vira skrida vi ena.']],
          ['p', ['如果找到了遗骸，家人可以决定安葬的地方。安葬费用由国防部承担。', 'Si vira viski al korpo, al dorva dekra kvepa olu kiru dorma. Defralofra pagal al soma kosta.']]]],
        [['联系档案处', 'Parlo ko al ofra de arkivas'], [
          ['c', [['**国防部档案处**', '**Ofra de arkivas de Defralofra**'], ['叙拉古，枫叶路 03 号', 'Foliastrada 03, Syrakuse'], ['办公时间：工作日 09:00 至 18:00', 'Al ofra esta klara en al kanas de obra, de 09:00 vi 18:00'], ['来访请先写信预约，档案处会回信告诉你时间。', 'Si ena volenu venra, skrida primik; vira kiru respo ko al kana ke ena povu venra.']]],
          ['p', ['电话不受理寻人申请，因为每一份申请都需要留下书面记录。', 'Vira ni aksepa al prevalals tra al distaparlo; al soma prevalal devu avra un torma skridit.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，写明适用范围、回信期限和安葬费用。', 'Ta torma kavo re-skrida. Vira kavo dovo por kvera ta torma esta, kveka vira respo, ko kvera pagal al kostas.']]] },
    four: { n: ['四军', 'Al kesta armadas'], x: ['陆军、海军、空军、宪兵', 'Tara, maro, seira, stormkorp'],
      sum: ['阿特利尔的武装力量由陆军、海军、空军和宪兵四个军种组成，统称四军。军队的大事由行政院七名委员一起决定。', 'Al armada de Ataliar avra kesta partas: al armada de tara, al flotva, al armada de seira ko al stormkorp. Vira namo olu al kesta armadas. Al nor goverons de al Goverkonsil dekra en un al kosas gorkik de al armada.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-07', 'DEF/G-07']], [['主管', 'Ofra responsiv'], ['国防部', 'Defralofra']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['四个军种', 'Al kesta armadas'], [
          ['l', [['陆军：守卫边境，修复战争中损坏的道路和桥梁，在荒野中救援。', 'Al armada de tara: olu korda al limra, re-forga al veras ko al pontas brisit en al belgal, ko dovo salvakorda en vildra.'], ['海军：守卫近海与远洋，在海上救援。', 'Al flotva: olu korda al maro proksim ko al maro dista, ko dovo salvakorda su al maro.'], ['空军：守卫领空，把救援队和物资送到车开不到的地方。', 'Al armada de seira: olu korda al seira de Ataliar, ko trava ko al kinas de salvakorda, al medikmo ko al gara vi kepa al motrals ni povu venra.'], ['宪兵：前身是城市突击队。守卫城市、机场、车站和枫叶路，并负责排除未爆弹药。', 'Al stormkorp: ante, olu esta al Stormkorp de Urba. Olu korda al urbas, al aerodrals, al stasras ko Foliastrada, ko prena al bomras ke ni kavo krasa.']]]]],
        [['谁能命令军队', 'Kvera nordaro al armada'], [
          ['p', ['国防部长是行政院七名委员之一。军队的大事，例如部署、出兵和动员，由七名委员一起决定，不由国防部长一个人决定。', 'Al goveron de Defral esta un de al nor goverons de al Goverkonsil. Al dekrals gorkik de al armada, komo kvepa al soldiks perma, si olu sorta por belgal, o si vira klamo al soma kinas, ver dekrit de al nor goverons en un, ni de al goveron de Defral sola.']],
          ['p', ['日常的军务由常设军事委员会处理，国防部长任主席，国防副部长任副主席。', 'Al obra de al kanas de al armada ver servo de al Konsil Permant de Armada. Al goveron de Defral esta sev presidon, ko al dovima de Defral esta sev dovima.']],
          ['p', ['天灾发生时，联邦主席可以签发临时命令调用军队救援，事后由行政院追认。', 'Si un torva gorkik venra, al Presidon povu dovo un Urgentnordaral por ke al soldiks dovo salvakorda vi al kinas. Posta, al Goverkonsil miri ko dekra si olu valga.']]]],
        [['军队与地方', 'Al armada ko al urbas'], [
          ['p', ['在城市里救灾时，部队听当地市议会调度。军队不接管市议会，也不代替警察执法。', 'Ven al soldiks dovo salvakorda en un urba, olu servo komo al konsil de urba parlo. Al armada ni regna al konsil, ko ni fara al obra de al kordors de urba.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充各军种的任务和指挥关系。', 'Ta torma kavo re-skrida. Vira kavo dovo al obra de al soma armada, ko kvera nordaro olu.']]] },
    rend: { n: ['投降的权利', 'Al rendal'], x: ['军人必须遵守的规则', 'Al nordova ke al soldiks devu korda'],
      sum: ['当一个人投降时，战斗必须停止。这就是投降权。所有阿特利尔军人都必须遵守，有命令也一样。', 'Ven al kina renda, al belga devu merka. Ta esta al rendal. Al soma soldik de Ataliar devu korda olu, anke un komandor nordaro altrik.'],
      meta: [[['文件编号', 'Numra'], ['DEF/G-08', 'DEF/G-08']], [['主管', 'Ofra responsiv'], ['国防部', 'Defralofra']], [['适用日期', 'Valgiv'], ['自 AG 2093 年 12 月 9 日起', 'De 9 de Dedovkama, 2093']]],
      ch: [
        [['投降权', 'Al rendal'], [
          ['q', ['当一个人投降时，战斗必须停止。', 'Ven al kina renda, al belga devu merka.']],
          ['p', ['放下武器、举起双手、离开掩体，或者用任何能看懂的方式表示不再战斗，都是投降。', 'Si un kina dovo sev armika, elevra sev manas, sorta de kepa olu esta, o parlo en un vera ke vira povu sable ke olu ni kiru belga, olu renda.']]]],
        [['军人必须遵守的规则', 'Al nordova ke al soldiks devu korda'], [
          ['o', [['已投降的人受军人保护，不论他做过什么。', 'Al rendika ver korda de al soldiks, anke kve olu kavo fara.'], ['已投降的人应当得到食物、水和医疗。', 'Al rendika prena gara, akva ko medikal.'], ['过度杀戮是犯罪，有命令也一样。执行这种命令的人同样要负责。', 'Grimorda esta nalnordal, anke un komandor nordaro. Al kina ke fara komo ta nordaral anke esta responsiv.'], ['审判他的是法院，不是俘虏他的人。', 'Al tribunal dekra olu, ni al kina ke kavo prena olu.']]]]],
        [['举报', 'Si un soldik brisa al nordova'], [
          ['p', ['军人违反了这些规则，任何人都可以写信给国家监察委员会，也可以不署名。', 'Si un soldik brisa ta nordova, al soma kina povu skrida vi Inspektkonsil. Ena ni devu skrida tev namro.']],
          ['p', ['信里尽量写清时间、地点、部队番号和你看到的经过。国家监察委员会独立于国防部，调查结果向国家议会报告。', 'En al skrimo, skrida kveka, kvepa, al legiona ko kve ena kavo miri. Inspektkonsil ni esta de Defralofra; olu dovo kve olu viski vi Parlamkamra.']],
          ['p', ['军人举报违法命令，不因举报受到处分。', 'Si un soldik parlo vi Inspektkonsil de un nordaral ke brisa al leksmo, vira ni dovo un punital vi olu por ta.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为办事指南格式，补充投降的方式、对投降者的照顾和举报。', 'Ta torma kavo re-skrida. Vira kavo dovo kve un kina renda, kve al rendika prena, ko kve ena parlo vi Inspektkonsil.']]] },
    nuke: { n: ['关于核武器', 'Al armikas nuklik'], x: ['AG 2093 年的声明', 'Al parlal de 2093'], type: ['声明', 'Parlal'],
      sum: ['阿特利尔不首先使用核武器。如果受到核攻击，阿特利尔保留采取对等反制措施的权利。', 'Ataliar ni kiru ataka primik ko armikas nuklik. Si un tara ataka Ataliar ko armikas nuklik, Ataliar perma al nordal de respo ko un respal egal.'],
      meta: [[['文件编号', 'Numra'], ['DEF/S-01', 'DEF/S-01']], [['发布', 'Publiko de'], ['行政院；国防部', 'Goverkonsil; Defralofra']], [['发布日期', 'Kana'], ['AG 2093 年 4 月', 'Keskama, 2093']]],
      ch: [
        [['声明', 'Al parlal'], [
          ['o', [['阿特利尔不首先使用核武器。', 'Ataliar ni kiru ataka primik ko armikas nuklik.'], ['如果受到核攻击，阿特利尔保留采取对等反制措施的权利。', 'Si un tara ataka Ataliar ko armikas nuklik, Ataliar perma al nordal de respo ko un respal egal.'], ['以上声明依据《沃尔核武器公约》作出。阿特利尔的核武器均在公约框架内持有。', 'Vira dovo ta parlal komo al Keltorma de Vol de Armikas Nuklik parlo. Al armikas nuklik de Ataliar esta en al nordova de ta keltorma.']]]]],
        [['背景', 'Kvelo vira parlo ta'], [
          ['p', ['AG 2093 年，拉尔斯共和国公开威胁轰炸叙拉古和阿特利尔的其他城市。拉尔斯的核武器是在公约框架以外取得的。本声明在此之后作出。', 'En 2093, al Republal de Lars kavo parlo ke olu kiru ataka Syrakuse ko al altrik urbas de Ataliar. Lars kavo prena sev armikas nuklik, mi ni en al nordova de al keltorma. Vira kavo dovo ta parlal posta ta.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为声明格式，补充背景和公约依据。', 'Ta torma kavo re-skrida. Vira kavo dovo kvelo vira parlo ta, ko al keltorma.']]] },
  },
  live(c) {
    const red = c.warn(c.now.day, 4), or = c.warn(c.now.day, 3), list = (w) => [...new Set(w.flatMap((x) => x.pr))], name = (l) => [l.slice(0, 4).join('、'), l.slice(0, 4).map(c.prov).join(', ')], r = c.E.rng(c.now.day * 53 + 7), calls = 1 + Math.floor(r() * 4) + Math.min(6, list(or).length), act = RANGE.map((x, i) => [x[0], fire(c, c.now.day, i)]).filter((x) => x[1] && !x[1].off);
    const R = name(list(red)), O = name(list(or));
    return [
      [['救援部队', 'Salvakorda'], red.length ? [`出动：${R[0]}`, `Olu kasta servo en ${R[1]}`] : or.length ? [`待命：${O[0]}`, `Olu ranka en ${O[1]}`] : ['正常值班', 'Klara'], 'storm'],
      [['昨天的求救桩呼叫', 'Klamals en vildra, antekana'], [`${calls} 次`, `${calls}`], 'beacon'],
      [['今天的实弹训练', 'Al enstral de rifla de takana'], act.length ? [act.map((x) => x[0][0]).join('、'), act.map((x) => x[0][1]).join(', ')] : ['没有', 'Silve'], 'fire'],
      [['南部边境', 'Al limra de suda'], ['关闭', 'Klosa']],
    ];
  },
  people: [
    [['国防部长，上将', 'Goveron de Defral, generor'], ['鲁珀·安卡洛斯', 'Lupo Ancarlos']],
    [['国防副部长，上将', 'Dovima de Defral, generor'], ['寒陨·乌洛里亚克', 'Xan Yin Uloriak']],
    [['常任秘书', 'Servon supra'], ['沃尔特·米洛斯', 'Walter Milos']],
    [['陆军参谋长', 'Stratik de tara']], [['海军参谋长', 'Stratik de maro']], [['空军参谋长', 'Stratik de seira']], [['宪兵参谋长', 'Stratik de stormkorp']],
  ],
  addr: [['叙拉古，枫叶路 03 号', 'Foliastrada 03, Syrakuse'], ['生命危险，拨 999', 'Klamo 999']],
};
