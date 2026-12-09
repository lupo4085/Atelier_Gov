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
  groups: [[['学校', 'Skolras'], ['close', 'path', 'care']], [['大学与研究', 'Universals ko reskal'], ['uni', 'eth', 'free']]],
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
        [['橙色预警', 'Preklamal orva'], [
          ['p', ['推迟两小时到校，校车停运。是否停课由校长决定，学校会直接通知家长。', 'Al avikas venra dov kaoras posta, ko al motrals de skolra merka. Al rektor de al skolra dekra si al skolra merka; al skolra parlo vi al manas ko al paras.']]]],
        [['假期', 'Al festas'], [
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
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充同时申请和费用。', 'Ta torma kavo re-skrida. Vira kavo dovo al prevalal vi mora pra un universal, ko al pagal.']]] },
    eth: { n: ['科研伦理审查', 'Nordal de reskal'], x: ['涉及人体的研究', 'Reskal su al korpo de kinas'],
      sum: ['涉及人体、人体组织或个人数据的研究，开始之前必须通过伦理审查。先由所在大学的伦理委员会初审，再由本部复核。', 'Si un reskal esta su al korpo de kinas, su partas de korpo o su al numras de un kina, olu devu prena un reviza ante olu naksa. Al Konsil de nordal de al universal reviza primik; posta, ta ofra re-reviza.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-05', 'ENS/G-05']], [['主管', 'Ofra responsiv'], ['教育与科学部', 'Enstrareskofra']], [['依据', 'Remal'], ['《科研伦理法》', 'Leksmo de Reskal'], 'laws.html?l=eth']],
      ch: [
        [['怎么申请', 'Kve ena prevalo'], [
          ['k', { who: ['涉及人体、人体组织或个人数据的研究', 'Al reskrors ke reskal su al korpo de kinas, su partas de korpo o su al numras de un kina'], doc: ['研究方案、受试者知情同意书', 'Al plana de reskal, ko al torma de konvole de al kinas ke ver reskal'], fee: ['免费', 'Sina kosta'], time: ['52 日', '52 kanas'], at: ['所在大学伦理委员会初审，本部复核', 'Al Konsil de nordal de al universal reviza primik; posta, ta ofra re-reviza'] }]]],
        [['旧政权的研究许可', 'Al permitals de al nalgov'], [
          ['p', ['旧政权颁发的研究许可全部作废，继续使用其数据的，须重新审查。', 'Al soma permital de reskal ke al nalgov kavo dovo esta nalvalgiv. Si un reskror volenu servo ko al numras de ta reskal, olu devu prevalo por un reviza rezik.']]]],
        [['永久禁止的研究', 'Al reskal proibit'], [
          ['p', ['强制性神经改造和生物武器研究永久禁止，不接受申请。', 'Al remolda de nerva ko forsa, ko al reskal de bioarmikas, esta proibit por al soma kara. Vira ni aksepa prevalals.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    free: { n: ['报告对学术的干预', 'Parlo de un kina ke nordaro al reskal'], x: ['独立受理', 'Si un kina nordaro al reskal'],
      sum: ['如果有人要求你修改数据、压制发表，或者你因为研究受到报复，可以向国家监察委员会报告。涉及本部官员的，同样由国家监察委员会受理。', 'Si un kina nordaro ke ena kamba al numras o merka un publikal, o si ena ver ataka por tev reskal, ena povu parlo vi Inspektkonsil. Si al servons de ta ofra esta en al parlal, Inspektkonsil aksepa olu anke.'],
      meta: [[['文件编号', 'Numra'], ['ENS/G-06', 'ENS/G-06']], [['主管', 'Ofra responsiv'], ['国家监察委员会', 'Inspektkonsil']]],
      ch: [
        [['怎么报告', 'Kve ena parlo'], [
          ['k', { who: ['被要求修改数据、压制发表或因研究受到报复的人', 'Al kinas ke un kina kavo nordaro por kamba al numras o por merka un publikal, o ke ver ataka por sev reskal'], doc: ['经过说明；有书面证据的附上', 'Skrida kve kavo esta; si ena avra pruvas en torma, dovo olu ko'], fee: ['免费', 'Sina kosta'], time: ['5 日内受理', '5 kanas'], at: ['国家监察委员会。涉及本部官员的，同样由其受理', 'Inspektkonsil. Si al servons de ta ofra esta en al parlal, Inspektkonsil aksepa olu anke'] }]]],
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
