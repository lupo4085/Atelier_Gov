// 卫生、农业与环境部
const hz = (c, h) => c.warn(c.now.day, 2).filter((w) => w.h === h), pr = (w) => [...new Set(w.flatMap((x) => x.pr))];
export default {
  id: 'sal', href: 'health.html', color: '#4b5e26', dark: '#34421a',
  lead: ['本部主管公共卫生、药品与食品安全、农业渔业和自然环境，监督国民保健署、联邦环境署和自然保护署。', 'Ta ofra servo al medikmo, al gara, al agriko ko al tara.'],
  motto: ['取你所需，留下其余。', 'Prena kve ena devu. Lanka al soma.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['冬季健康', 'Medikal en froma'], ['气温骤降期间，国民保健署增设夜间门诊。', 'En froma grava, al medikors obra en nokra.']],
    [['国民保健署旧案', 'Al narva de 1912'], ['公布 AG 1912 年两位教授遇害案的完整档案。', 'Vira dovo al tormas de al dov enstrors ke kavo morka.']],
    [['荒野保护', 'Vildra'], ['开发恢复区内停止新建设施，并撤除旧地图上的废弃道路。', 'Ni un formo rezik en vildra.']] ] },
  box: { n: ['急病与重伤', 'Urgental'], x: ['拨打 999。不紧急的，拨打 222 远程问诊。', 'Klamo 999. Si ni urgent, 222.'], s: 'amber' },
  groups: [[['医疗', 'Medikal'], ['amber', 'drug', 'cold', 'vitd']], [['食品与农业', 'Gara ko agriko'], ['food']], [['自然环境', 'Tara'], ['wild']]],
  services: {
    amber: { n: ['看病的费用：琥珀线', 'Pagal de medikor'], x: ['国民保健署的报销规则', 'Al vera orva'], live: (c) => `<p><b>${c.bi([`本年度累积将于 ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} 日后清零。`, `Posta ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} kanas, vira re-fondra.`])}</b></p>`, b: [
      ['k', { who: ['全体阿特利尔公民，不论是否有工作', 'Al kinas de Ataliar'], doc: ['社会保险账号', 'Tev numra'], time: ['按财政年度计算，共 312 日', '312 kanas'], at: ['国民保健署各医院与诊所', 'Medikalofra'] }],
      ['l', [['未达琥珀线：个人支付。', 'Ante al vera orva: tev pagal.'], ['超过琥珀线：当年此后的合规费用，由国民保健署全部承担。', 'Posta al vera orva: sina kosta.'], ['轻症名单，例如普通感冒、轻微擦伤、牙科美容和营养补充剂：由个人支付，不计入累积。', 'Malte lev: tev pagal.'], ['重症名单，例如恶性肿瘤、器官衰竭、严重创伤、基因病、流行性传染病和残疾：自第一分钱起由国家承担。', 'Malte grava: sina kosta, de al primik.']]],
      ['p', ['医师证明轻症已转为重症的，按重症处理。', 'Si un malte lev devra grava, al medikor parlo.']]] },
    drug: { n: ['药品与新药', 'medikmo rezik'], x: ['基本药物、绿色通道', 'Al vera verda'], b: [['p', ['国民保健署集中采购国家基本药物清单上的药品。疗效相同的，优先使用学名药。', 'Al Medikalofra prena al medikmos por al soma.']], ['h', ['绿色通道', 'Al vera verda']], ['p', ['临床确需使用尚未纳入清单的新药时，主治医师可以申请绿色通道，费用由国民保健署和患者的私人保险共同承担。', 'Si ena devu un medikmo rezik, tev medikor povu prevalo.']], ['k', { who: ['罕见病、难治性疾病患者', 'Al kinas ko malte grava'], doc: ['由医师提出，患者无须自行申请', 'Tev medikor skrida'], time: ['5 日；危重 1 日', '5 kanas. Urgent: 1'], at: ['国民保健署', 'Medikalofra'] }]] },
    cold: { n: ['低温与健康', 'Froma'], x: ['当前警报与防护', 'Takara'], live: (c) => { const w = hz(c, 'cold'); return `<p><b>${w.length ? c.bi([`低温健康警报：${pr(w).join('、')}`, `Froma grava en ${pr(w).map(c.prov).join(', ')}`]) : c.bi(['目前没有低温健康警报。', 'Ni un froma grava.'])}</b></p>`; }, b: [['l', [['最先冻伤的是耳尖、鼻端、脚垫和尾尖。', 'Al froma venra primik vi audenas, flereda, grifas ko kauda.'], ['皮肤发白、没有知觉时，用体温慢慢复温，不要揉搓，不要用热水。', 'Si al pelva devra blava, nova palmi forte. Krasa lev.'], ['毛湿后保暖作用大部分丧失，应当尽快擦干。', 'Nova perma ko akva su korpo.'], ['短毛者、海岸地区居民到高原后的前三日，不要在户外久留。', 'Al kinas de maro: trel kanas, miri al froma.'], ['独居老人每日应当有人看望。', 'Miri al velders.']]], ['p', ['出现意识模糊或停止发抖，拨打 999。', 'Si un kina norma ko ni povu parlo, klamo 999.']]] },
    vitd: { n: ['冬季补充维生素 D', 'Vitamina D'], x: ['全年健康建议', 'De Nivkama vi Keskama'], b: [['p', ['中纬度居民在 9 月至 4 月补充维生素 D，高纬度居民全年补充。', 'De Nivkama vi Keskama, prena vitamina D. En norka, al kavora.']], ['p', ['面部、耳内侧和手掌内侧毛较薄，是合成维生素 D 的主要部位。天晴时，应当让这些部位短时照射阳光。', 'Dovo ankira vi tev kapro ko vi tev audenas.']], ['p', ['维生素 D 列入轻症名单，由个人购买，各药房平价供应。', 'Tev pagal, mi lev.']]] },
    food: { n: ['食品检查', 'Miral de gara'], x: ['飞检制度与举报', 'Leksal de gara, 1974'], b: [['p', ['依照 AG 1974 年《食品法》，检查员以便装对所有食品经营者进行不预先通知的检查。连锁超市与街边摊贩适用同一标准。', 'De al leksal de 1974, al inspektors venra sina klamal, vi al soma egal.']], ['k', { who: ['食用后不适，或发现变质、掺假的人', 'Al kinas ke gara ko avra dormav'], doc: ['购买地点与时间；有剩余食物的封存', 'Kvepa, kveka, ko al gara'], fee: ['免费', 'Sina kosta'], time: ['1 日内到场检查', '1 kana'], at: ['市议会食品检查处', 'Al konsil de urba'] }], ['p', ['检查员不接受招待。经营者可以要求查看证件。', 'Al inspektor ni gara.']]] },
    wild: { n: ['进入荒野', 'Vi vildra'], x: ['采集、露营与保护规定', 'Nordal de vildra'], b: [['l', [['采集菌类不得超过自用数量，采摘前轻敲菌盖，使孢子落下。', 'Prena lev. Lanka al semlas.'], ['开发恢复区内不得驾车、生火或过夜。', 'En al kantra de re-vivral, nova krasa ko nova norma.'], ['携带全部废弃物离开。', 'Nova lanka un mo en vildra.'], ['发现受伤的野生动物，不要移动，通知自然保护署。', 'Si un vildavivanta avra vunda, parlo vi vira.']]], ['p', ['采集或狩猎前的焚香属于宗教习俗，应当在裸露的岩石上进行，待完全熄灭后离开。', 'Si ena krasa por Ankalos, krasa su kroda.']], ['p', ['狩猎须有内政与司法部的许可。', 'Por voltra, lerda Sivilanordofra.']]] },
  },
  live: (c) => { const w = hz(c, 'cold'), a = c.E.dayToDate(c.now.day), p = pr(w); return [[['低温健康警报', 'Froma'], p.length ? [p.slice(0, 3).join('、'), p.slice(0, 3).map(c.prov).join(', ')] : ['没有', 'Ni un'], 'cold'], [['维生素 D', 'Vitamina D'], a.m >= 9 || a.m <= 4 ? ['全国应当补充', 'Prena'] : ['仅高纬度补充', 'Sola en norka'], 'vitd'], [['琥珀线清零', 'Al vera orva'], [`还有 ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} 日`, `Posta ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} kanas`], 'amber']]; },
  people: [[['卫生、农业与环境部长', 'Goveron de Salvagriktarel']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['国民保健署', 'Medikalofra'], ['联邦环境署', 'Tarelofra'], ['自然保护署', 'Ofra de vildra'], ['国民保健署制药研发公司', 'Merkorpa de medikmos de Medikalofra']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['急救 999，远程问诊 222', '999, 222']],
};
