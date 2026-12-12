// 教育与科学部。红色预警停课，橙色预警推迟到校
const vac = (a) => (a.m === 12 && a.d >= 18) || (a.m === 1 && a.d <= 5);
const list = (c, l) => [...new Set(c.warn(c.now.day, l).filter((w) => l === 4 || w.l === 3).flatMap((w) => w.pr))];
export default {
  id: 'ens', href: 'education.html', color: '#006435', dark: '#00472a',
  lead: ['本部主管学校教育、高等教育的公共经费和科学研究政策。大学与研究机构依法自治，本部不干预其学术事务。', 'Ta ofra servo al pagal publikal de al skolras ko al universals, ko al leksals de reskal. Al universals ko al ofras de reskal regna sev obra de al leksmo; ta ofra ni nordaro al obra de reskal de olu.'],
  motto: ['怀疑是智慧的根基。', 'Dubrante esta al rema de komprete.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['教材更换', 'Tormas rezik'], ['停用兰德政府时期的历史与公民教材，新教材由各大学独立编写。', 'Al tormas de enstral de Karonlogi ko de sivilte de al nalgov ni servo mora. Al universals skrida al tormas rezik, ko ni un ofra nordaro olu.']],
    [['校舍修复', 'Skolras brisit'], ['修复叙拉古等地在内战中受损的校舍。', 'Vira re-forga al formos de skolra en Syrakuse ko en altrik urbas ke kavo ver brisa en al belgal en Ataliar.']],
    [['科研伦理', 'Nordal de reskal'], ['重新审查旧政权批准的全部涉人研究。', 'Vira re-reviza al soma reskal su kinas ke al nalgov kavo aproba.']] ] },
  box: { n: ['恶劣天气停课', 'Skolras en torva'], x: ['红色预警一律停课，家长不必等待学校通知。', 'En un preklamal ruda, al soma skolras merka. Al manas ko al paras ni devu perma por al klamal de al skolra.'], s: 'close' },
  groups: [[['学校', 'Skolras'], ['close', 'path', 'care']], [['大学与研究', 'Universals ko reskal'], ['uni', 'eth', 'space', 'free']]],
  services: {
    close: { n: ['停课公告', 'Skolras silve'], x: ['按省，每日更新', 'Al kantras takana'],
      sum: ['国家气象厅发布红色预警的省份，中小学和托儿所自动停课；发布橙色预警的省份推迟两小时到校。本页每天更新。', 'En al kantras kepa al Meteorofra dovo un preklamal ruda, al skolras ko al skolras de nolkas merka sina un dekral. En al kantras kepa olu dovo un preklamal orva, al avikas venra dov kaoras posta. Ta mela ver re-skrida en al soma kana.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-01', 'ENS/G-01']], [['主管', 'Ofra responsiv'], ['教育与科学部', 'Enstrareskofra']]],
      liveN: ['今天的停课情况', 'Al skolras takana'],
      live: (c) => { const r = list(c, 4), o = list(c, 3).filter((p) => !r.includes(p)), a = c.E.dayToDate(c.now.day), row = (t, l) => `<tr><th scope="row">${c.plain(t)}</th><td>${l.length ? c.plain([l.join('、'), l.map(c.prov).join(', ')]) : c.plain(['无', 'Ni un'])}</td></tr>`; return vac(a) ? `<p><b>${c.bi(['全国学校放假。', 'Al skolras avra festa.'])}</b></p>` : `<div class="sc"><table><thead><tr><th scope="col">${c.plain(c.date(a))}</th><th scope="col">${c.plain(['省份', 'Kantras'])}</th></tr></thead><tbody>${row(['停课', 'Silve'], r)}${row(['推迟两小时到校，校车停运', 'Posta dov kaoras'], o)}</tbody></table></div>`; },
      ch: [
        [['红色预警', 'Preklamal ruda'], [
          ['p', ['中小学和托儿所自动停课，不需要另行通知。', 'Al skolras ko al skolras de nolkas merka sina un dekral; vira ni dovo un parlal altrik.']],
          ['p', ['停课期间，学校应当为无人照看的学生留一间有供暖的教室。', 'Ven al skolra merka, olu sevu perma un kamra ko termoservo por al avikas ke ni un kina korda en mela.']]]],
        [['孩子已经在学校时', 'Si al avika kasova esta en al skolra'], [
          ['p', ['上课时间内升为红色预警的，学校不会让学生自己回家。家长可以来接；接不到的孩子留在学校，由老师照看到预警解除或家长到达。', 'Si al preklamal devra ruda ven al avikas esta en al skolra, al skolra ni dovo ke al avikas trava sola vi mela. Al manas ko al paras povu venra por olu; al avikas ke ni un kina prena perma en al skolra, ko al enstrors korda olu.']],
          ['w', ['红色预警时不要冒险开车去学校。孩子在学校是安全的。', 'En un preklamal ruda, nova trava en motral vi al skolra si al vera esta trumbal. Al avika esta sekurik en al skolra.']]]],
        [['橙色预警', 'Preklamal orva'], [
          ['p', ['推迟两小时到校，校车停运。是否停课由校长决定，学校会直接通知家长。', 'Al avikas venra dov kaoras posta, ko al motrals de skolra merka. Al rektor de al skolra dekra si al skolra merka; al skolra parlo vi al manas ko al paras.']]]],
        [['假期', 'Al festas'], [
          ['p', ['停课的日子不补课，也不推迟学期。', 'Vira ni re-enstro al kanas ke al skolra kavo merka, ko al karima de skolra ni kamba.']],
          ['p', ['12 月 18 日至次年 1 月 5 日，全国学校放假。', 'De 18 de Dedovkama vi 5 de Unkama de al kavora posta, al skolras avra festa.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    path: { n: ['就学阶段', 'Al vera de skolra'], x: ['从托儿所到大学', 'De avika vi universal'],
      sum: ['阿特利尔的学校教育分为托儿所、小学、中学和中学以后四段。中小学教育免费，包括午餐和教材；适龄儿童不论国籍都可以入学。', 'Al skolra de Ataliar avra kesta partas: al skolra de nolkas, al skolra primik, al skolra dovima, ko al universal. Al skolra primik ko al skolra dovima esta sina kosta, ko al gara de ankana ko al tormas de enstral anke. Al avikas de al kavoras de skolra povu entra, anke kve sivilte olu avra.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-02', 'ENS/G-02']], [['主管', 'Ofra responsiv'], ['教育与科学部；各市议会', 'Enstrareskofra; al konsils de urba']], [['依据', 'Remal'], ['《教育法》', 'Leksmo de Enstral'], 'laws.html?l=edu']],
      ch: [
        [['四个阶段', 'Al kesta partas'], [
          ['l', [['托儿所：由家庭与托儿所共同承担，自愿入读。', 'Skolra de nolkas: al dorva ko al skolra de nolkas korda al nolka kon; al dorva dekra si al nolka entra.'], ['小学：引导式学习，不举行排名考试。', 'Skolra primik: al avikas miri ko kverido.'], ['中学：后期系统训练批判性思维，并选择去向。', 'Skolra dovima: posta, al avikas enstro al dubrante en un forma pleniv, ko dekra kvepa olu kiru ira.'], ['中学以后：研究型大学、技术性大学或专业性大学，由学生自行申请。', 'Posta al skolra dovima: un universal de reskal, un universal de mek o un universal de obra. Al avika prevalo sola.']]]]],
        [['怎么入学', 'Kve al avika entra'], [
          ['k', { who: ['适龄儿童，不论国籍', 'Al avikas de al kavoras de skolra, anke kve sivilte olu avra'], doc: ['出生证明、住址证明', 'Torma de naksal ko de mela'], fee: ['免费', 'Sina kosta'], time: ['入学前一学期登记', 'Registra un karima de skolra ante al avika entra'], at: ['市议会教育处', 'Al konsil de urba'] }],
          ['p', ['没有出生证明的，市议会会先让孩子入学，再协助补办证件。', 'Si al avika ni avra un torma de naksal, al konsil de urba fara ke olu entra primik, ko posta dovo salvakorda por al torma.']]]],
        [['入学年龄', 'Kveka al avika entra'], [
          ['l', [['托儿所：自出生后满一年起，自愿。', 'Skolra de nolkas: posta al nolka avra un kavora; al dorva dekra.'], ['小学：满 6 岁的那个学年入学。', 'Skolra primik: en al kavora de skolra ke al avika avra 6 kavoras.'], ['中学：小学读满 6 年后升入。', 'Skolra dovima: posta 6 kavoras en al skolra primik.'], ['义务教育到中学毕业为止。', 'Al avikas devu entra al skolra vi al fina de al skolra dovima.']]],
          ['i', ['狼族儿童的成长期与人类相近，约 20 岁成年。中学通常在 18 岁前后毕业。', 'Al avikas de al ulvas devra alkiv proksim 20 kavoras. Al avikas finala al skolra dovima proksim 18 kavoras.']]]],
        [['转学', 'Kamba al skolra'], [
          ['p', ['搬家的，向新住所地市议会教育处申请转学，原学校会把学生记录寄过去。转学不收费。', 'Si al dorva kamba sev mela, prevalo vi al konsil de urba de al mela rezik; al skolra velkarik dovo al tormas de al avika vi al skolra rezik. Ta esta sina kosta.']]]],
        [['上大学', 'Al universal'], [
          ['a', ['申请大学', 'Vi universal'], 'education.html?s=uni']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充没有出生证明时的入学办法。', 'Ta torma kavo re-skrida. Vira kavo dovo kve al avika entra si olu ni avra un torma de naksal.']]] },
    care: { n: ['战争遗孤与心理支持', 'Salvakorda de al avikas sina mana o para, ko korda de sev sulma'], x: ['助学与辅导', 'Posta al belgal'],
      sum: ['在战争、镇压或革命中失去父母的学生，可以通过所在学校申请助学。各校设辅导员，学生可以直接求助，无须家长同意。', 'Al avikas ke kavo perda sev mana o para en belgal, en al ataka de nalgov su al kinas, o en al Revoltal, povu prevalo salvakorda tra sev skolra. En al soma skolra esta un velgar; al avika povu parlo vi olu sola, sina al konvole de sev mana o para.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-03', 'ENS/G-03']], [['主管', 'Ofra responsiv'], ['教育与科学部', 'Enstrareskofra']]],
      ch: [
        [['助学', 'Al salvakorda de skolra'], [
          ['k', { who: ['在战争、镇压或革命中失去父母的学生', 'Al avikas ke kavo perda sev mana o para en belgal, en al ataka de nalgov su al kinas, o en al Revoltal'], doc: ['监护人身份证件；死亡证明不是必需的', 'Al siviltorma de al gardor; ena ni devu dovo un torma de morkal'], fee: ['免费', 'Sina kosta'], time: ['13 日内答复，可以追溯至 AG 2092 年 12 月', 'Vira respo ante 13 kanas; al servo povu retrava vi Dedovkama de 2092'], at: ['所在学校', 'Al skolra'] }],
          ['p', ['很多家庭拿不到死亡证明，所以不要求提供。学校按监护人的说明办理。', 'Uns dorvas ni povu prena un torma de morkal; dan vira ni volenu olu. Al skolra fara komo al gardor parlo.']]]],
        [['辅导', 'Al velgar'], [
          ['p', ['各校设辅导员。学生可以直接求助，无须家长同意。', 'En al soma skolra esta un velgar. Al avika povu parlo vi olu sola, sina al konvole de sev mana o para.']],
          ['p', ['谈话内容保密。只有学生本人或者他人有生命危险时，辅导员才会告诉别人。', 'Al velgar ni parlo vi altrik kinas kve al avika parlo. Al velgar parlo vi un altrik kina sola si al avika o un altrik kina avra un trumbal de morka.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充不要求死亡证明的原因和保密规则。', 'Ta torma kavo re-skrida. Vira kavo dovo kvelo vira ni volenu un torma de morkal, ko kvera povu sable kve al avika parlo.']]] },
    uni: { n: ['申请大学', 'Vi universal'], x: ['面谈与申请程序', 'Al parlal ko al vera de prevalal'],
      sum: ['阿特利尔不举行全国统一的大学入学考试。各大学以面谈决定录取，录取标准由大学自行规定。', 'Ataliar ni avra un provanta egal por al soma universals. Al soma universal dekra tra un parlal si olu aksepa un kina, ko skrida sev gral sola.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-04', 'ENS/G-04']], [['主管', 'Ofra responsiv'], ['各大学', 'Al universals']], [['依据', 'Remal'], ['《教育法》', 'Leksmo de Enstral'], 'laws.html?l=edu']],
      ch: [
        [['申请步骤', 'Al vera de al prevalal'], [
          ['o', [['向拟申请的大学寄送申请书和中学记录。', 'Skrida tev prevalal ko al tormas de tev skolra dovima vi al universal.'], ['参加面谈。面谈会要求申请人说明自己不知道什么。', 'Venra por al parlal. En al parlal, olu kiru kverido kve ena ni sable.'], ['大学与申请人均可在面谈后退出。', 'Posta al parlal, al universal ko al prevalor povu dekra ke olu ni kiru trava ko.'], ['录取通知由阿特利尔邮政寄达。', 'Al respal de al universal venra vi ena tra al Skrimos de Ataliar.']]]]],
        [['申请几所', 'Mora pra un universal'], [
          ['p', ['可以同时申请几所大学。每所大学的申请截止日期和面谈时间由大学公布。', 'Ena povu prevalo vi mora pra un universal. Al soma universal publiko al kana ke ena devu prevalo ante, ko kveka al parlal esta.']]]],
        [['费用', 'Al pagal'], [
          ['p', ['申请和面谈不收费。', 'Al prevalal ko al parlal esta sina kosta.']]]],
        [['面谈是什么样的', 'Kve esta al parlal'], [
          ['p', ['面谈由两到三名教师进行，一般一小时左右。没有标准答案。教师想知道你怎样思考，而不是你记住了多少。', 'Dov o trel enstrors parlo ko ena, proksim un kaora. Ni un respal esta al soma verdik. Al enstrors volenu sable kve ena pense, ni kvemo ena kavo korda.']],
          ['p', ['面谈会要求你说明自己不知道什么。承认不知道不会扣分；假装知道会。', 'En al parlal, olu kiru kverido kve ena ni sable. Si ena parlo ke ena ni sable, al enstrors ni pense meno de ena; si ena parlo komo ena sable, mi ena ni sable, olu pense meno de ena.']]]],
        [['学费与生活费', 'Al pagal de universal'], [
          ['p', ['公立大学对阿特利尔居民免收学费。住宿和生活费用由基本生活保障配额承担，超出的部分自理。', 'Al universals publikal ni prena pagal de al melasidons de Ataliar. Al mela ko al gara venra de al vivral; kve ena devu mora pra ta, ena paga sola.']],
          ['a', ['基本生活保障', 'Vivral'], 'economy.html?s=base']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充同时申请和费用。', 'Ta torma kavo re-skrida. Vira kavo dovo al prevalal vi mora pra un universal, ko al pagal.']]] },
    eth: { n: ['科研伦理审查', 'Nordal de reskal'], x: ['涉及人体的研究', 'Reskal su al korpo de kinas'],
      sum: ['涉及人体、人体组织或个人数据的研究，开始之前必须通过伦理审查。先由所在大学的伦理委员会初审，再由本部复核。', 'Si un reskal esta su al korpo de kinas, su partas de korpo o su al numras de un kina, olu devu prena un reviza ante olu naksa. Al Konsil de nordal de al universal reviza primik; posta, ta ofra re-reviza.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-05', 'ENS/G-05']], [['主管', 'Ofra responsiv'], ['教育与科学部', 'Enstrareskofra']], [['依据', 'Remal'], ['《科研伦理法》', 'Leksmo de Reskal'], 'laws.html?l=eth']],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['涉及人体、人体组织或个人数据的研究', 'Al reskrors ke reskal su al korpo de kinas, su partas de korpo o su al numras de un kina'], doc: ['研究方案、受试者知情同意书', 'Al plana de reskal, ko al torma de konvole de al kinas ke ver reskal'], fee: ['免费', 'Sina kosta'], time: ['52 日', '52 kanas'], at: ['所在大学伦理委员会初审，本部复核', 'Al Konsil de nordal de al universal reviza primik; posta, ta ofra re-reviza'] }],
          ['a', ['申请本部复核', 'Prevalo al re-reviza de nordal de reskal'], 'apply.html?f=ethics-review']]],
        [['受试者的权利', 'Al kinas ke ver reskal'], [
          ['l', [['在任何时候退出研究，不需要说明理由，也不会因此受到不利对待。', 'Ena povu sorta de al reskal en kve kara, sina parlo kvelo; ta ni kamba kve vira fara ko ena.'], ['知道研究的目的、风险和自己的数据会怎样使用。', 'Ena povu sable kvelo al reskal esta, kve trumbals avra, ko kve vira fara ko tev numras.'], ['要求删除自己的数据。', 'Ena povu prevalo ke vira trumba tev numras.']]]]],
        [['旧政权的研究许可', 'Al permitals de al nalgov'], [
          ['p', ['旧政权颁发的研究许可全部作废，继续使用其数据的，须重新审查。', 'Al soma permital de reskal ke al nalgov kavo dovo esta nalvalgiv. Si un reskror volenu servo ko al numras de ta reskal, olu devu prevalo por un reviza rezik.']]]],
        [['永久禁止的研究', 'Al reskal proibit'], [
          ['w', ['违反本规定开展研究的，依法追究刑事责任，研究数据一律销毁。', 'Si un kina fara ta reskal, al tribunal dekra al punital komo al leksmo, ko vira trumba al soma numras de al reskal.']],
          ['p', ['强制性神经改造和生物武器研究永久禁止，不接受申请。', 'Al remolda de nerva ko forsa, ko al reskal de bioarmikas, esta proibit por al soma kara. Vira ni aksepa prevalals.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    space: { n: ['大气层外科研许可', 'Permital de reskal en al astromela'], x: ['高度 100 公里以上的研究', 'Supra 100 km'],
      sum: ['研究活动的最高高度超过 100 公里的，开始以前须取得本部的科研许可。许可有效期 12 个月；涉及军事敏感轨道区域的，还要国防部会签。', 'Si un reskal ira supra 100 km, en al astromela, ena devu prena un permital de ta ofra ante olu naksa. Al permital esta valgiv por 12 kamas. Si al reskal ira en al rutras de al esirameks de al armada, al Defralofra devu aksepa olu anke.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-07', 'ENS/G-07']], [['主管', 'Ofra responsiv'], ['教育与科学部', 'Enstrareskofra']], [['依据', 'Remal'], ['《大气层外科研管理条例》（起草中）', 'Leksmo de Reskal en al Astromela (ver skrida)']]],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['在联邦登记的科研机构、大学，或者持有科研资质的个人', 'Al ofras de reskal ko al universals de Ataliar, ko al reskrors ke avra un verdatorma de reskal'], doc: ['研究方案、主要设备的功率、安全评估', 'Al plana de reskal, al forsa de al mekanas, ko kve ena fara por al korda'], fee: ['免费', 'Sina kosta'], time: ['约 30 个办公日', 'Preste 30 kanas de obra'], at: ['本部资质审核，专家委员会评估', 'Ta ofra miri al verdatorma; posta, un konsil de reskrors miri al plana'] }],
          ['a', ['申请大气层外科研许可', 'Prevalo un permital de reskal en al astromela'], 'apply.html?f=space-research']]],
        [['不需要许可的研究', 'Si ena ni devu avra un permital'], [
          ['p', ['最高高度不超过 100 公里的高层大气研究，不需要本许可。放飞气球或火箭的，仍须遵守联邦交通局的空域规定；涉及人体或个人数据的，仍须伦理审查。', 'Si al reskal ni ira supra 100 km, ena ni devu avra ta permital. Korda al nordova de al Travofra por al aira; ko si olu esta su al korpo o al numras de kinas, olu devu prena al reviza de nordal.']]]],
        [['国防部会签', 'Al Defralofra'], [
          ['p', ['研究活动可能进入军事敏感轨道区域的，申请会转国防部会签，审批时间可能多 13 日。不清楚的，申请时照实说明，由国防部判断。', 'Si al reskal porva ira en al rutras de al esirameks de al armada, vira dovo al prevalal vi al Defralofra; olu porva devu 13 kanas mora. Si ena ni sable, parlo olu en tev prevalal; al Defralofra kiru dekra.']]]],
        [['许可的条件', 'Al nordova de al permital'], [
          ['l', [['许可有效期 12 个月，期满可以申请续期。', 'Al permital esta valgiv por 12 kamas; posta, ena povu prevalo re.'], ['许可不得转让。', 'Ena ni povu dovo ta permital vi un altrik kina.'], ['研究结束后 26 日内提交结题报告。', 'Ante 26 kanas posta al reskal fina, dovo un torma de al resulti.']]],
          ['w', ['旧政权颁发的研究许可全部作废。', 'Al permitals de al nalgov ni esta valgiv.']]]],
      ],
      hist: [[['AG 2093 年 12 月 12 日', '12 de Dedovkama, 2093'], ['新增。大气层外科研许可改由教育与科学部受理。', 'Ta torma esta rezik. Al Enstrareskofra aksepa al prevalals.']]] },
    free: { n: ['报告对学术的干预', 'Parlo de un kina ke nordaro al reskal'], x: ['独立受理', 'Si un kina nordaro al reskal'],
      sum: ['如果有人要求你修改数据、压制发表，或者你因为研究受到报复，可以向国家监察委员会报告。涉及本部官员的，同样由国家监察委员会受理。', 'Si un kina nordaro ke ena kamba al numras o merka un publikal, o si ena ver ataka por tev reskal, ena povu parlo vi Inspektkonsil. Si al servons de ta ofra esta en al parlal, Inspektkonsil aksepa olu anke.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-06', 'ENS/G-06']], [['主管', 'Ofra responsiv'], ['国家监察委员会', 'Inspektkonsil']]],
      ch: [
        [['怎么报告', 'Kve ena parlo'], [
          ['k', { who: ['被要求修改数据、压制发表或因研究受到报复的人', 'Al kinas ke un kina kavo nordaro por kamba al numras o por merka un publikal, o ke ver ataka por sev reskal'], doc: ['经过说明；有书面证据的附上', 'Skrida kve kavo esta; si ena avra pruvas en torma, dovo olu ko'], fee: ['免费', 'Sina kosta'], time: ['5 日内受理', '5 kanas'], at: ['国家监察委员会。涉及本部官员的，同样由其受理', 'Inspektkonsil. Si al servons de ta ofra esta en al parlal, Inspektkonsil aksepa olu anke'] }],
          ['a', ['网上报告', 'Parlo su ta mela'], 'apply.html?f=academic-interference']]],
        [['之后会发生什么', 'Kve venra posta'], [
          ['p', ['国家监察委员会受理后，会通知你案件编号和负责人。调查期间，你的身份对被举报的一方保密。', 'Posta Inspektkonsil aksepa tev parlal, olu dovo vi ena al numra de al prevalal ko al namro de al kina ke miri olu. Ven olu miri, al kinas de ke ena parlo ni sable tev namro.']],
          ['p', ['因为举报而受到降职、解聘或者其他报复的，同样可以报告，委员会会一并调查。', 'Si ena perda tev obra o ver ataka por ke ena kavo parlo, parlo anke ta; Inspektkonsil kiru miri olu kon.']]]],
        [['为什么不由本部受理', 'Kvelo ta ofra ni aksepa olu'], [
          ['p', ['大学与研究机构依法自治，本部不干预其学术事务。干预学术的也可能是本部的人，所以由独立的国家监察委员会受理。', 'Al universals ko al ofras de reskal regna sev obra sola, ko ta ofra ni nordaro sev reskal. Al kina ke nordaro porva esta de ta ofra; dan Inspektkonsil, ke esta sola, aksepa al parlals.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，说明为何由国家监察委员会受理。', 'Ta torma kavo re-skrida. Vira kavo dovo kvelo Inspektkonsil aksepa al parlals.']]] },
  },
  live: (c) => { const a = c.E.dayToDate(c.now.day), r = list(c, 4), o = list(c, 3).filter((p) => !r.includes(p)); return [[['学校', 'Skolras'], vac(a) ? ['放假', 'Festa'] : r.length ? [`停课：${r.slice(0, 3).join('、')}`, `Silve: ${r.slice(0, 3).map(c.prov).join(', ')}`] : ['没有停课', 'Klara'], 'close'], ...(!vac(a) && o.length ? [[['推迟到校', 'Posta dov kaoras'], [o.slice(0, 3).join('、'), o.slice(0, 3).map(c.prov).join(', ')], 'close']] : [])]; },
  people: [[['教育与科学部长', 'Goveron de Enstraresk']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['国家学术委员会', 'Konsil de Reskal de Ataliar'], ['阿特利尔语委员会', 'Parlal-Skrimal Konsil'], ['国家天文台', 'Astrolofra', 'Centeral_Gov_service/NOA.html']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse']],
};
