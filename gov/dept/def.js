// 国防部。每段文字是 [中文, 阿特利尔语]；services 的 b 里，字符串首项 h 是小标题、p 是段落、l 是清单。
const RANGE = [[['托尔斯克', 'Torsk'], '托尔斯克省'], [['斯滕达尔', 'Stendal'], '格里姆霍尔德省'], [['沃尔克瓦恩', 'Vorkvarn'], '萨尔森省'], [['奥斯特沃恩近海', 'Maro de Ostvorn'], '叙拉古省']];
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
      [['荒野救援', 'Salvakorda en vildra'], ['沿边境立起求救桩。有人按下按钮，搜救队就出发。', 'Vira kavo elevra klameks su al limra. Si un kina palmi al palmal, al soldiks de salvakorda sorta.']],
    ],
  },
  box: { n: ['发现炮弹或炸弹', 'Si ena viski un bomra'], x: ['别碰，别凑近闻。退开，拨 999。', 'Nova palmi. Nova fleri. Distara, ko klamo 999.'], s: 'bomb' },
  groups: [
    [['安全与救援', 'Sekurte ko salvakorda'], ['bomb', 'beacon', 'fire', 'storm']],
    [['服役', 'Servo en armada'], ['exam', 'find']],
    [['军队与公众', 'Armada ko kinas'], ['four', 'rend', 'nuke']],
  ],
  services: {
    bomb: { n: ['发现未爆弹药', 'Si ena viski un bomra'], x: ['工地、地下室和旧隧道里仍然可能有', 'Olu porva perma en al kantras de forga, en al keldras ko en al veras velkarik infra tara'], b: [
      ['p', ['叙拉古在八月革命中打了四个月的巷战，地下管网里至今会挖出弹药。', 'En al Revoltal de Oldkama, al stradas de Syrakuse kavo avra belgal por kes kamas. Anke takana, al forgons trega fulma ko bomras en al klodras ko al akvadras infra al urba.']],
      ['h', ['怎么做', 'Kve ena devu fara']],
      ['l', [['不要碰，不要搬动。', 'Nova palmi ko nova prena.'], ['不要凑近闻。陈旧的火药会掉粉，吸进去会中毒，呼出的热气也可能引爆。', 'Nova proksra por fleri, doru. Al fulma velkarik falda en dorma; si ena spira olu, ena kiru devra malte. Anke al spiral krasant de ena porva fara olu krasa ko brisa.'], ['沿来路退开至少 200 米，叫别人也退开。', 'Retra 200 m en al vera kem ena kasova trava.'], ['拨 999，说明地点和大小。', 'Klamo 999. Parlo kvepa al bomra esta.']]],
      ['p', ['宪兵的排爆队会来处理，不收费，也不追究你为什么在那里。', 'Al stormkorp kiru venra. Ena ni devu pagal, ko ni un kina kiru kverido kvelo ena esta en lo mela.']]] },
    beacon: { n: ['求救桩', 'Klamal en vildra'], x: ['在荒野迷路或遇险', 'Si ena perda al vera o avra un trumbal en vildra'], b: [
      ['p', ['求救桩立在荒野的旧路和边境沿线，靠太阳能供电，直接连到卫星，上面有一个很大的按钮。', 'Al klameks stara su al veras velkarik de vildra ko su al limra. Olu prena elektro de ankira, ko parlo vi un esiramek sina altrik vera. Su olu esta un palmal forte gorkik.']],
      ['h', ['怎么做', 'Kve ena devu fara']],
      ['l', [['按下按钮，留在原地。', 'Palmi al palmal, ko perma kepa ena esta.'], ['读桩上的字。它会告诉你这里是哪里，前方有没有人住。', 'Lerda al skrimo su al klamek. Olu parlo vi ena kvepa ena esta, ko si kinas vivra en al vera ante ena.'], ['前方没有城镇，不要继续走。', 'Nova trava. Ni un urba esta ante ena.']]],
      ['p', ['按下按钮不会影响您的庇护申请权利。', 'Si ena klamo, ena kiru povu prevalo asilkorda en Ataliar.']],
      ['h', ['为什么有它', 'Kvelo']],
      ['p', ['旧地图上，荒野的名字和城市写得一样大。有人照着地图走进了沙漠，再也没有出来。', 'En al kartas kavo, al vildra kavo avra namros komo urbas. Kinas kavo kruve al karta, ko kavo morka en al dunas.']]] },
    fire: { n: ['实弹训练时间', 'Al kara de enstral de rifla'], x: ['出门打猎、采菌、远足之前看一眼', 'Miri ta ante ena sorta por voltra, por kolva fungalas o por travla en vildra'], live: (c) => {
      const days = [...Array(6)].map((_, k) => c.now.day + k);
      return `<p>${c.bi(['下列时间里，训练场周围的荒野不能进入。场边挂红旗时也不能进入，无论表上怎么写。', 'En ta karas, nova entra al vildra. Si ena miri un teksla ruda, nova entra.'])}</p><div class="sc"><table><thead><tr><th scope="col">${c.plain(['日期', 'Kana'])}</th>${RANGE.map((r) => `<th scope="col">${c.plain(r[0])}</th>`).join('')}</tr></thead><tbody>${days.map((d) => `<tr><th scope="row">${c.plain(c.date(c.E.dayToDate(d)))}</th>${RANGE.map((_, i) => { const f = fire(c, d, i); return !f ? `<td class="mu">${c.plain(['不打', 'Silve'])}</td>` : f.off ? `<td class="mu"><s>${span(f)}</s> ${c.plain(['因天气取消', 'Ni, ki torva'])}</td>` : `<td><b>${span(f)}</b></td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    }, b: [['p', ['圣安卡洛斯日和新年假期不训练。气象厅发布橙色以上预警时，当地的训练取消。', 'En Ankaloskana ko en al festa de Primkana, ni un enstral de rifla esta. Ven al Meteorofra dovo un preklamal orva o ruda, al enstral de ta kantra ver merka.']]] },
    storm: { n: ['红色预警时军队做什么', 'Al armada en preklamal ruda'], x: ['除雪、送药、开车进去接人', 'Nevora, medikmo ko salvakorda'], b: [
      ['l', [['橙色预警：当地部队待命，车辆发动，不出营。', 'Preklamal orva: al soldiks perma en kaserna, ko ranka.'], ['红色预警：部队出动，听当地市议会调度。', 'Preklamal ruda: al soldiks sorta, ko servo al konsil de urba.'], ['军队只帮忙，不接管城市。', 'Al soldiks servo. Olu ni regna al urba.']]],
      ['p', ['需要帮助请拨 999，不要直接去军营。值班的人都已经在路上了。', 'Si ena devu salvakorda, klamo 999, doru; nova trava vi al kaserna. Al viglors kasova sorta ko kasta trava vi ena.']]] },
    exam: { n: ['征兵考试', 'Vokral de armada'], x: ['应征的人都要参加，按成绩分到各军', 'Al soma kinas ke venra por servo devu respo al provanta, ko ver ranka en al armadas de sev respal'], b: [
      ['p', ['从本届政府开始，所有应征者在入伍前参加同一场考试，按成绩分到陆军、海军、空军或宪兵。', 'Al kinas ke volenu o devu servo, en un kana, respo al provanta egal. Posta ta, vira dekra kvepa olu kiru servo.']],
      ['p', ['考试结果不适合军队的人，会分到公共服务部门。这不是落选。', 'Al kinas kev respal en al provanta ni esta por al armada kiru servo en al ofras de servo publikal. Ta ni esta un perda.']],
      ['h', ['没有人例外', 'Egal']],
      ['p', ['不看家族，不看学校，也不看你的长辈是谁。', 'Vira ni miri tev klanova, tev skolra o tev velders.']],
      ['p', ['下一次考试的日期，会在联邦公报上公布。', 'Al kana de al provanta posta kiru ver publiko en Folia Leksik.']]] },
    find: { n: ['寻找失踪的军人', 'Viski al soldiks perdit'], x: ['2083 年至 2092 年间失去联系的人', 'Al kinas kev parlo kavo merka de 2083 vi 2092'], b: [
      ['p', ['兰德政府没有如实记录伤亡。我们正在重新核对每一个名字。', 'Al nalgov ni kavo skrida verdik al morkit ko al kinas ke kavo avra vunda. Vira kasta re-lerda al soma namra.']],
      ['h', ['请写信告诉我们', 'Skrida vi vira, doru']],
      ['l', [['他的名字、家族和出生地。', 'Sev namro, sev klanova, ko kvepa olu kavo naksa.'], ['毛色，以及身上的旧伤。', 'Al kolra de sev pelva, ko al vundas velkarik su sev korpo.'], ['最后一次联系是什么时候。', 'Kveka esta al kara supra posta ke ena kavo parlo ko olu.'], ['直系亲属可以提供基因样本，与无名遗骸比对。比对完成后，样本即行销毁。', 'Al mana, al para, al filma o al frelna povu dovo sangra por un verdamo. Posta, vira trumba al sangra.']]],
      ['p', ['叙拉古，枫叶路 03 号，国防部档案处。无论结果如何，我们都会回信。', 'Ofra de arkivas de Defralofra, Foliastrada 03, Syrakuse. Anke kve vira viski, vira kiru respo en torma.']]] },
    four: { n: ['四军', 'Al kes armadas'], x: ['陆军、海军、空军、宪兵', 'Tara, maro, seira, stormkorp'], b: [
      ['l', [['陆军。边境、重建和荒野救援。', 'Armada de tara: al limra, re-forgal, salvakorda en vildra.'], ['海军。近海与远洋。', 'Flotva: al maro proksim ko al maro dista.'], ['空军。领空，以及把救援队送到车开不到的地方。', 'Armada de seira: al seira de Ataliar, ko al travla de al soldiks de salvakorda vi kepa al motrals ni povu venra.'], ['宪兵。前身是城市突击队，守卫城市、机场、车站和枫叶路。', 'Stormkorp: al urbas, al aerodrals, al stasras ko Foliastrada.']]],
      ['h', ['谁能命令军队', 'Kvera nordaro al armada']],
      ['p', ['国防部长是行政院七名委员之一。军队的大事由七名委员一起决定，不由他一个人决定。', 'Al goveron de Defral esta un de al nor goverons de al Goverkonsil. Al dekrals gorkik de al armada ver fara de al nor goverons en un, ni de olu sola.']],
      ['p', ['日常的军务由常设军事委员会处理，部长任主席。', 'Al obra de al kanas de al armada ver servo de al Konsil Permant de Armada; al goveron de Defral esta sev presidon.']]] },
    rend: { n: ['投降的权利', 'Al rendal'], x: ['军人必须遵守的规则', 'Al nordova ke al soldiks devu korda'], b: [
      ['q', ['当一个人投降时，战斗必须停止。这就是投降权。', 'Ven al kina renda, al belga devu merka. Ta esta al rendal.']],
      ['l', [['已投降的人受军人保护，不论他做过什么。', 'Al rendika ver korda de al soldiks, anke kve olu kavo fara.'], ['过度杀戮是犯罪，有命令也一样。', 'Grimorda esta nalnordal, anke un komandor nordaro.'], ['审判他的是法院，不是俘虏他的人。', 'Al tribunal dekra olu, ni al kina ke kavo prena olu.']]],
      ['p', ['军人违反了这些规则，请写信给国家监察委员会。', 'Si un soldik brisa ta nordal, skrida vi Inspektkonsil.']]] },
    nuke: { n: ['关于核武器', 'Al bomras supra'], x: ['AG 2093 年的声明', '2093'], b: [
      ['p', ['阿特利尔不首先使用核武器。', 'Ataliar ni kiru ataka primik ko armikas nuklik.']],
      ['p', ['如果受到核攻击，阿特利尔保留采取对等反制措施的权利。', 'Si un tara ataka Ataliar ko armikas nuklik, Ataliar perma al nordal de respo ko un respal egal.']],
      ['p', ['以上声明依据《沃尔核武器公约》作出。', 'Vira kavo dovo nakova en al keltal de Vol.']]] },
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
