// 卫生、农业与环境部
const hz = (c, h) => c.warn(c.now.day, 2).filter((w) => w.h === h), pr = (w) => [...new Set(w.flatMap((x) => x.pr))];
export default {
  id: 'sal', href: 'health.html', color: '#4b5e26', dark: '#34421a',
  lead: ['本部主管公共卫生、药品与食品安全、农业渔业和自然环境，监督国民保健署、联邦环境署和自然保护署。', 'Ta ofra servo al salve publikal, al sekurte de medikmos ko de gara, al agriko ko al navpiska, ko al vildra ko al tara. Olu inspekta Medikalofra, Tarelofra ko Naturofra.'],
  motto: ['取你所需，留下其余。', 'Prena kve ena devu. Lanka al soma.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['冬季健康', 'Medikal en froma'], ['气温骤降期间，国民保健署增设夜间门诊。', 'Ven al termanta falda forte, al medikors de Medikalofra obra anke en nokra en al medikmelas.']],
    [['国民保健署旧案', 'Al narva velkarik de Medikalofra'], ['公布 AG 1912 年两位教授遇害案的完整档案。', 'Vira dovo al tormas de al dov enstrors ke kavo morka.']],
    [['荒野保护', 'Vildra'], ['开发恢复区内停止新建设施，并撤除旧地图上的废弃道路。', 'En al kantras ke kasta retrava vi vildra, vira ni forga formos rezik, ko prena de al kartas velkarik al veras ke ni servo mora.']] ] },
  box: { n: ['急病与重伤', 'Urgental'], x: ['拨打 999。不紧急的，拨打 222 远程问诊。', 'Klamo 999. Si ta ni esta urgent, klamo 222 por parlo ko un medikor tra distaparlo.'], s: 'amber' },
  groups: [[['医疗', 'Medikal'], ['amber', 'drug', 'cold', 'vitd']], [['食品与农业', 'Gara ko agriko'], ['food']], [['自然环境', 'Tara'], ['wild']]],
  services: {
    amber: { n: ['看病的费用：琥珀线', 'Al pagal de medikal: Ambravera'], x: ['国民保健署的报销规则', 'Al nordova de Medikalofra por al re-dovo de pagal'],
      sum: ['每个财政年度，你自己支付的合规医疗费用累积到琥珀线以后，当年余下的费用由国民保健署全部承担。重症从第一分钱起由国家承担；轻症由个人支付，不计入累积。', 'En al soma kavora de fiskal, ena paga sola al pagal de medikal ante Ambravera. Posta ena monta vi Ambravera, Medikalofra paga al soma pagal de medikal vi al fina de al kavora. Por al malte grava, al Goverkorpa paga de al pagal primik; por al malte lev, ena paga sola, ko al pagal ni monta vi Ambravera.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-01', 'SAL/G-01']], [['主管', 'Ofra responsiv'], ['国民保健署', 'Medikalofra']], [['依据', 'Remal'], ['《国民保健法》', 'Leksmo de Medikal'], 'laws.html?l=nhs']],
      liveN: ['本年度的累积', 'Ta kavora'],
      live: (c) => `<p><b>${c.bi([`本年度累积将于 ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} 日后清零。`, `Posta ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} kanas, vira re-fondra.`])}</b></p>`,
      ch: [
        [['谁适用', 'Por kvera'], [
          ['k', { who: ['全体阿特利尔公民，不论是否有工作', 'Al soma sivilons de Ataliar, anke si olu obra o ni'], doc: ['社会保险账号', 'Tev kordnumra'], time: ['按财政年度计算，共 312 日', 'Por al kavora de fiskal, 312 kanas'], at: ['国民保健署各医院与诊所', 'Al medikmelas de Medikalofra'] }]]],
        [['谁来付钱', 'Kvera paga'], [
          ['l', [['未达琥珀线：个人支付。', 'Ante al vera orva: tev pagal.'], ['超过琥珀线：当年此后的合规费用，由国民保健署全部承担。', 'Posta Ambravera: al soma pagal de medikal ke al nordova aksepa, de ta kara vi al fina de al kavora, ver paga de Medikalofra.'], ['轻症名单，例如普通感冒、轻微擦伤、牙科美容和营养补充剂：由个人支付，不计入累积。', 'Al tabra de malte lev, komo un malte de froma, un vunda lev, al forma de al dentiras ko al vitaminas: ena paga sola, ko al pagal ni monta vi Ambravera.'], ['重症名单，例如恶性肿瘤、器官衰竭、严重创伤、基因病、流行性传染病和残疾：自第一分钱起由国家承担。', 'Al tabra de malte grava, komo tumormal, organmal, gravunda, genomal, kontmal ke trava en al soma kantra, ko nalforsa: al Goverkorpa paga de al pagal primik.']]]]],
        [['琥珀线是多少', 'Kve esta Ambravera'], [
          ['p', ['琥珀线按家庭收入分档，每年由国民保健署公布。只领取基本生活保障、没有工作收入的人，琥珀线为零，所有合规费用都由国民保健署承担。', 'Ambravera kamba komo al pagal de obra de al dorva, ko Medikalofra publiko olu en al soma kavora. Si ena prena sola al vivral ko ni avra pagal de obra, Ambravera esta 0: Medikalofra paga al soma pagal de medikal ke al nordova aksepa.']],
          ['l', [['年收入 12000 镑以内：0 镑。', 'Ante 12000 pagals: 0.'], ['12001 至 50000 镑：300 镑。', 'De 12001 vi 50000 pagals: 300 pagals.'], ['50001 至 150000 镑：800 镑。', 'De 50001 vi 150000 pagals: 800 pagals.'], ['超过 150000 镑：1500 镑。', 'Supra 150000 pagals: 1500 pagals.']]]]],
        [['怎么知道自己累积了多少', 'Kve ena sable al pagal de al kavora'], [
          ['p', ['每次看病后，国民保健署会寄来一张费用单，写明本次费用、累积金额和距离琥珀线还差多少。也可以在任何一家国民保健署医院的窗口查询。', 'Posta ena venra vi al medikmela, Medikalofra dovo vi ena un torma de pagal. Olu parlo al pagal de ta kara, al pagal de al kavora, ko al pagal ke perma ante Ambravera. Ena povu anke kverido en kve medikmela de Medikalofra.']]]],
        [['病情变重', 'Si al malte devra grava'], [
          ['p', ['医师证明轻症已转为重症的，按重症处理。', 'Si un medikor dovo un verdamo ke un malte lev kavo devra grava, olu ver servo komo un malte grava.']]]],
        [['清零', 'Al re-fondra'], [
          ['i', ['跨年度的治疗，按每次就诊的日期分别计入当年的累积。', 'Si al medikal perma de un kavora vi al kavora posta, vira skrida al pagal de al soma kana en al kavora de sev kana.']],
          ['p', ['累积在每个财政年度结束时清零，下一年度重新计算。', 'Ven al kavora de fiskal finala, vira re-fondra al pagal; en al kavora posta, ena monta vi Ambravera re de al primik.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    drug: { n: ['药品与新药', 'Medikmo rezik'], x: ['基本药物、绿色通道', 'Al medikmos primik ko Vera Verda'],
      sum: ['国民保健署集中采购国家基本药物清单上的药品，疗效相同的优先使用学名药。清单以外的新药，可以由主治医师申请绿色通道。', 'Medikalofra prena kon al medikmos de al Tabra de Medikmos Primik de Ataliar; si dov medikmos avra al salve egal, vira prena primik al medikmo generik. Por un medikmo rezik ke ni esta en al tabra, al medikor primik povu prevalo Vera Verda.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-02', 'SAL/G-02']], [['主管', 'Ofra responsiv'], ['国民保健署', 'Medikalofra']], [['依据', 'Remal'], ['《国民保健法》', 'Leksmo de Medikal'], 'laws.html?l=nhs']],
      ch: [
        [['基本药物', 'Al medikmos primik'], [
          ['p', ['国民保健署集中采购国家基本药物清单上的药品。疗效相同的，优先使用学名药。', 'Medikalofra prena kon al medikmos de al Tabra de Medikmos Primik de Ataliar. Si dov medikmos avra al salve egal, vira prena primik al medikmo generik.']]]],
        [['绿色通道', 'Al vera verda'], [
          ['p', ['绿色通道不是临床试验。药品须已在其他国家获准上市，或者已完成最后阶段的临床研究。', 'Vera Verda ni esta un reskal su kinas. Al medikmo devu ver servo en un altrik tara, o al reskal supra posta de al medikmo devu kasova finala.']],
          ['p', ['临床确需使用尚未纳入清单的新药时，主治医师可以申请绿色通道，费用由国民保健署和患者的私人保险共同承担。', 'Si un kina en al medikmela devu verdik un medikmo rezik ke ni esta en al tabra, sev medikor primik povu prevalo Vera Verda. Medikalofra ko al merkorpa de korda ke al kina paga dovo al pagal kon.']],
          ['k', { who: ['罕见病、难治性疾病患者', 'Al kinas ko un malte ke forte meno kinas avra, o ko un malte ke medike ni salve lev'], doc: ['由医师提出，患者无须自行申请', 'Al medikor prevalo; al kina ni devu prevalo sola'], time: ['5 日；危重 1 日', '5 kanas. Urgent: 1'], at: ['国民保健署', 'Medikalofra'] }]]],
        [['处方与取药', 'Al medikmos ko al medikor'], [
          ['p', ['处方药凭医师处方在国民保健署药房或任何签约药房领取。基本药物清单上的药品计入琥珀线累积；清单以外、未经绿色通道的药品由个人支付。', 'Ena prena al medikmos ke al medikor skrida en al melas de medikmos de Medikalofra, o en kve mela de medikmos ke servo ko Medikalofra. Al pagal de al medikmos de al Tabra monta vi Ambravera; al medikmos ke ni esta en al Tabra, ko ni venra tra Vera Verda, ena paga sola.']],
          ['w', ['不要把处方药给别人用，也不要服用别人的处方药。', 'Nova dovo tev medikmos vi un altrik kina, ko nova prena al medikmos de un altrik kina.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    cold: { n: ['低温与健康', 'Froma'], x: ['当前警报与防护', 'Al preklamals de takara, ko kvemo korda ena'],
      sum: ['严寒会冻伤耳尖、鼻端、脚垫和尾尖。本页显示当前的低温健康警报，并说明怎样防护、什么时候拨打 999。', 'Al froma grava brisa al audenas, al flereda, al grifas ko al kauda. Ta mela parlo al preklamals de froma takara, kve ena korda ena, ko kveka ena klamo 999.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-03', 'SAL/G-03']], [['主管', 'Ofra responsiv'], ['卫生、农业与环境部', 'Salvagriktarelofra']]],
      liveN: ['现在的警报', 'Al preklamals takara'],
      live: (c) => { const w = hz(c, 'cold'); return `<p><b>${w.length ? c.bi([`低温健康警报：${pr(w).join('、')}`, `Froma grava en ${pr(w).map(c.prov).join(', ')}`]) : c.bi(['目前没有低温健康警报。', 'Ni un froma grava.'])}</b></p>`; },
      ch: [
        [['怎样防护', 'Kve ena korda ena'], [
          ['l', [['最先冻伤的是耳尖、鼻端、脚垫和尾尖。', 'Al froma venra primik vi audenas, flereda, grifas ko kauda.'], ['皮肤发白、没有知觉时，用体温慢慢复温，不要揉搓，不要用热水。', 'Si al pelva devra blava ko ena ni palmi olu, fara olu krasant lev ko al krasal de tev korpo. Nova palmi olu forte, ko nova servo akva krasant.'], ['毛湿后保暖作用大部分丧失，应当尽快擦干。', 'Si al pelva esta ko akva, olu perda al supra parta de sev krasal; prena al akva de al pelva en al kara supra proksim.']]]]],
        [['需要特别留意的人', 'Al kinas ke devu miri mora'], [
          ['p', ['三支族群的耐寒能力不同。高原族毛厚，耐寒最强；海岸地区的居民毛较短，到北部和高原时最容易冻伤。', 'Al trel klanovas ni korda al froma egal. Al kinas de altara avra pelva gorkik, ko korda al froma supra; al kinas de al maro avra pelva lev, ko al froma brisa olu primik en norka ko en altara.']],
          ['l', [['短毛者、海岸地区居民到高原后的前三日，不要在户外久留。', 'Al kinas ko pelva lev, ko al melasidons de al maro, ni sevu perma eks al mela mora pra un kara lev en al trel kanas primik posta olu venra en altara.'], ['独居老人每日应当有人看望。', 'Un kina sevu miri al velders ke vivra sola en al soma kana.']]]]],
        [['什么时候拨打 999', 'Kveka ena klamo 999'], [
          ['l', [['说话含糊、走不动路、犯困；', 'Al kina parlo lev ko ni klara, ni povu trava, o volenu dorma;'], ['停止发抖，或者开始脱掉衣服；', 'Al kina merka al froma en sev korpo, o naksa prena de sev tekslas;'], ['按压皮肤没有感觉。', 'Al kina ni sable si ena palmi sev pelva.']]],
          ['p', ['等待救援时，把人移到室内或避风处，脱掉湿衣服，用毯子包裹全身，包括耳朵和尾巴。人清醒的，可以喝温热的饮料，不要喝酒。', 'Ven ena perma, trava ko al kina en mela o kepa al vena ni venra, prena de olu al tekslas ko akva, ko kovra sev soma korpo ko tekslas, anke al audenas ko al kauda. Si olu esta klara, olu povu bibra akva krasant; nova dovo vinelda.']],
          ['p', ['出现意识模糊或停止发抖，拨打 999。', 'Si un kina norma ko ni povu parlo, klamo 999.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    vitd: { n: ['冬季补充维生素 D', 'Prena vitamina D en froma'], x: ['全年健康建议', 'De Nivkama vi Keskama'],
      sum: ['中纬度居民在 9 月至 4 月补充维生素 D，高纬度居民全年补充。维生素 D 由个人购买，各药房平价供应。', 'De Nivkama vi Keskama, al melasidons de al kantras intra norka ko suda prena vitamina D; en al norka dista, olu prena olu en al soma kavora. Ena paga sola, ko al melas de medikmos dovo olu por un pagal lev.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-04', 'SAL/G-04']], [['主管', 'Ofra responsiv'], ['卫生、农业与环境部', 'Salvagriktarelofra']]],
      ch: [
        [['谁需要补充', 'Kvera devu prena olu'], [
          ['p', ['中纬度居民在 9 月至 4 月补充维生素 D，高纬度居民全年补充。', 'De Nivkama vi Keskama, al melasidons de al kantras intra norka ko suda prena vitamina D; en al norka dista, olu prena olu en al soma kavora.']]]],
        [['晒太阳', 'Al ankira'], [
          ['p', ['面部、耳内侧和手掌内侧毛较薄，是合成维生素 D 的主要部位。天晴时，应当让这些部位短时照射阳光。', 'Al pelva de al kapro, de al parta interna de al audenas ko de al parta interna de al grifas esta mora lev; ta partas forga al supra vitamina D. Ven al seira esta klara, dovo ta partas vi ankira por un kara lev.']]]],
        [['为什么冬天会缺', 'Kvelo ena devu prena olu en froma'], [
          ['p', ['狼族的被毛挡住了大部分日照，只有毛薄的部位能合成维生素 D。冬季日照时间短、角度低，加上衣物遮盖，体内的维生素 D 会逐渐不足，容易疲乏、骨头疼、情绪低落。', 'Al pelva de al ulvas klosa al supra parta de al ankira; sola al partas kev pelva esta lev forga vitamina D. En froma, al ankira esta lev ko perma meno, ko al tekslas kovra al korpo; dan al vitamina D en al korpo devra meno, ko al kina volenu dorma mora, avra malte en al osras, o esta ni kalma.']]]],
        [['在哪里买', 'Kepa ena prena olu'], [
          ['p', ['成人每日 1000 单位，儿童减半。不要超过包装上写的剂量。', 'Al kinas alkiv prena 1000 partas en al soma kana; al avikas, 500. Nova prena mora pra al torma su al kasta parlo.']],
          ['p', ['维生素 D 列入轻症名单，由个人购买，各药房平价供应。', 'Vitamina D esta en al tabra de malte lev: ena paga sola, ko al melas de medikmos dovo olu por un pagal lev.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    food: { n: ['食品检查', 'Miral de gara'], x: ['飞检制度与举报', 'Al inspekta sina klamal, ko al reklamo'],
      sum: ['检查员以便装对所有食品经营者进行不预先通知的检查。吃了以后不舒服，或者发现食品变质、掺假，可以向市议会食品检查处举报，检查员一日内到场。', 'Al inspektors venra sina klamal ko ni en al teksla de ofra, vi al soma kinas ke dovo gara. Si ena kavo gara ko posta avra malte, o si ena viski gara brisit, parlo vi al Ofra de Inspekta de Gara de al konsil de urba; al inspektors venra ante 1 kana.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-05', 'SAL/G-05']], [['主管', 'Ofra responsiv'], ['各市议会食品检查处', 'Al Ofras de Inspekta de Gara de al konsils de urba']], [['依据', 'Remal'], ['《食品法》（AG 1974 年）', 'Leksmo de Gara (1974)'], 'laws.html?l=food']],
      ch: [
        [['飞检', 'Al inspekta sina klamal'], [
          ['p', ['依照 AG 1974 年《食品法》，检查员以便装对所有食品经营者进行不预先通知的检查。连锁超市与街边摊贩适用同一标准。', 'Komo al Leksmo de Gara de 1974 parlo, al inspektors venra sina klamal ko ni en al teksla de ofra, vi al soma kinas ke dovo gara. Al merkatals gorkik ko al kinas ke dovo gara su al strada avra al gral egal.']],
          ['p', ['检查员不接受招待。经营者可以要求查看证件。', 'Al inspektors ni aksepa gara o pagal de al merkatal. Al kina ke dovo al gara povu kverido por miri al torma de al inspektor.']]]],
        [['怎么举报', 'Kve ena parlo'], [
          ['k', { who: ['食用后不适，或发现变质、掺假的人', 'Al kinas ke kavo gara ko posta avra dormav o malte, o ke kavo viski gara brisit o gara ke ni esta kve olu parlo'], doc: ['购买地点与时间；有剩余食物的封存', 'Kvepa ko kveka ena kavo prena al gara; si gara perma, klosa olu ko korda olu'], fee: ['免费', 'Sina kosta'], time: ['1 日内到场检查', 'Al inspektors venra ante 1 kana'], at: ['市议会食品检查处', 'Al Ofra de Inspekta de Gara de al konsil de urba'] }],
          ['a', ['网上举报', 'Parlo su ta mela'], 'apply.html?f=food-report'],
          ['p', ['病情严重的，先就医或者拨打 999，再举报。', 'Si al malte esta grava, ira primik vi al medikmela o klamo 999; posta, parlo vi al ofra.']]]],
        [['检查之后', 'Posta al inspekta'], [
          ['p', ['检查结果在当地市议会公示，包括没有问题的结果。发现严重问题的，检查员可以当场责令停业；经营者整改并复查合格后才能重新营业。', 'Al konsil de urba publiko kve al inspektors viski, anke si olu ni viski un trumbal. Si al trumbal esta grava, al inspektor povu nordaro ke al merkatal klosa takara; olu povu re-klosa ni sola posta olu re-fara kve devu, ko al inspektors miri olu re.']],
          ['p', ['举报人的身份不会告诉经营者。', 'Vira ni parlo vi al merkatal kvera kavo parlo.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    wild: { n: ['进入荒野', 'Vi vildra'], x: ['采集、露营与保护规定', 'Al nordova de kolva, de norma en vildra ko de korda'],
      sum: ['进入荒野采集、露营或狩猎，请遵守下面的规定。开发恢复区内不得驾车、生火或过夜；狩猎须有许可。', 'Si ena entra en vildra por kolva, por norma o por voltra, korda al nordova su ta mela. En al kantra de re-vivral, nova krasa ko nova norma. Por voltra, ena devu avra un permital.'],
      meta: [[['文件编号', 'Numra'], ['SAL/G-06', 'SAL/G-06']], [['主管', 'Ofra responsiv'], ['卫生、农业与环境部；自然保护署', 'Salvagriktarelofra; Naturofra']], [['依据', 'Remal'], ['《荒野保护法》（起草中）', 'Leksmo de Vildra (kasta ver skridit)'], 'laws.html?l=wild']],
      ch: [
        [['规定', 'Al nordova'], [
          ['l', [['采集菌类不得超过自用数量，采摘前轻敲菌盖，使孢子落下。', 'Nova kolva mora fungalas pra ena gara sola. Ante ena prena un fungala, palmi lev sev kapro, por ke sev semlas falda.'], ['开发恢复区内不得驾车、生火或过夜。', 'En al kantra de re-vivral, nova krasa ko nova norma.'], ['携带全部废弃物离开。', 'Nova lanka un mo en vildra.'], ['发现受伤的野生动物，不要移动，通知自然保护署。', 'Si ena viski un vildavivanta ko vunda, nova prena olu, ko parlo vi Naturofra.']]],
          ['a', ['登记进入荒野的路线', 'Registra tev rutra en vildra'], 'apply.html?f=wilderness-trip']]],
        [['开发恢复区', 'Al kantras de re-vivral'], [
          ['p', ['开发恢复区是过去被开发、现在正在恢复成荒野的土地。地图上用绿色斜线标出，入口立有界碑。区内可以步行进入，但不得驾车、生火或者过夜。', 'Al kantras de re-vivral esta al tara ke kinas kavo forga ante, ko ke takara retrava vi vildra. Su al kartas, olu esta verda; ante al veras ke entra, esta un kroda ko al skrimo. Ena povu entra en al kantra trava su tev grifas; mi nova trava en motral, nova krasa ko nova norma.']]]],
        [['焚香', 'Al fumral'], [
          ['p', ['采集或狩猎前的焚香属于宗教习俗，应当在裸露的岩石上进行，待完全熄灭后离开。', 'Al fumral por Ankalos ante kolva o voltra esta un nordova de anoda. Fara olu su un kroda ke ni avra brela, ko ira sola ven al fogra kasova merka pleniv.']]]],
        [['狩猎', 'Al voltra'], [
          ['a', ['狩猎许可', 'Torma de voltra'], 'home-affairs.html?s=hunt'],
          ['p', ['狩猎须有内政与司法部的许可。', 'Por voltra, ena devu avra un permital de Sivilanordofra.']]]],
        [['安全', 'Al sekurte'], [
          ['p', ['出发前查看实弹训练时间和天气预警。在荒野中迷路或遇险，找最近的求救桩。', 'Ante ena sorta, miri al kara de enstral de rifla ko al preklamals de seiral. Si ena perda al vera o avra un trumbal en vildra, viski al klamek supra proksim.']],
          ['a', ['求救桩', 'Klamek'], 'defence.html?s=beacon']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充出发前的安全提示。', 'Ta torma kavo re-skrida. Vira kavo dovo kve ena miri ante ena sorta.']]] },
  },
  live: (c) => { const w = hz(c, 'cold'), a = c.E.dayToDate(c.now.day), p = pr(w); return [[['低温健康警报', 'Preklamal de salve por froma'], p.length ? [p.slice(0, 3).join('、'), p.slice(0, 3).map(c.prov).join(', ')] : ['没有', 'Ni un'], 'cold'], [['维生素 D', 'Vitamina D'], a.m >= 9 || a.m <= 4 ? ['全国应当补充', 'Al soma Ataliar sevu prena'] : ['仅高纬度补充', 'Sola en al norka dista'], 'vitd'], [['琥珀线清零', 'Al vera orva'], [`还有 ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} 日`, `Posta ${c.E.dateToDay(c.now.y + 1, 1, 1) - c.now.day} kanas`], 'amber']]; },
  people: [[['卫生、农业与环境部长', 'Goveron de Salvagriktarel']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['国民保健署', 'Medikalofra'], ['联邦环境署', 'Tarelofra'], ['自然保护署', 'Ofra de vildra'], ['国民保健署制药研发公司', 'Merkorpa de medikmos de Medikalofra']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['急救 999，远程问诊 222', '999, 222']],
};
