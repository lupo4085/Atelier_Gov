// 每年固定刊登的公文。由 tools/gazette.mjs 按日期编入公报；key 带年份，同一年只刊一次。
// 字段：t 标题，to 主送，pre 导语，b 正文（'c' 开头是章名），end 结语，note 附注（落款之后），cc 抄送。中文与阿特利尔语逐句对应。
import heat from './heat.js';
import { quota } from '../../stats/series.js';

const END = ['特此通告。', 'Vira publiko ta.'];

export default function yearly(y, m, d) {
  const k = `${m}-${d}`, o = [];
  if (k === '11-20') o.push({ key: 'hol' + y, kind: 'decree', org: 'gover',
    t: [`关于 AG ${y} 年新年公共假期及圣安卡洛斯日期间安排的规定`, `Leksal por al festa publikal de Primkana ko por al kara de Ankaloskana, ${y}`],
    pre: [`依照《阿特利尔行政法》，经 AG ${y} 年 11 月 19 日行政院会议表决通过，现就新年公共假期及本年度圣安卡洛斯日期间的安排规定如下：`, `Komo al Goveral de Ataliar parlo, ko posta al Goverkonsil kavo vokro en 19 de Deunkama, ${y}, vira dekra al festa publikal de Primkana ko al kara de Ankaloskana de ta kavora:`],
    b: [
      ['新年公共假期为次年 1 月 1 日至 1 月 5 日，共五日。', 'Al festa publikal de Primkana esta de 1 vi 5 de Unkama de al kavora posta: pim kanas.'],
      ['圣安卡洛斯日公共假期为每年固定的 12 月 18 日至 12 月 21 日，共四日，本规定不作变更。下列各条是假期前后及期间的安排。', 'Al festa publikal de Ankaloskana esta de 18 vi 21 de Dedovkama en al soma kavora: kesta kanas; ta leksal ni kamba olu. Al artilas posta parlo de al kara ante, en ko posta al festa.'],
      ['12 月 22 日至 12 月 26 日为工作日。在此期间，各机关和用人单位可以安排职工轮流休假，轮休天数由用人单位与职工商定。', 'De 22 vi 26 de Dedovkama esta kanas de obra. En ta kara, al ofras ko al obrakorpas povu dekra ke sev servons reposa, un posta un altrik; al obrakorpa ko al servons dekra kon al numra de kanas de reposa.'],
      ['12 月 19 日至 12 月 21 日教堂闭堂期间，联邦各机关保留值班。各部应当于 12 月 12 日前将值班表报内阁办公厅备案。', 'De 19 vi 21 de Dedovkama, ven al talonas silve, al ofras federik perma viglors. Ante 12 de Dedovkama, al nor ofras sevu dovo sev tabra de viglors vi al Kabinetofra por al registral.'],
      ['消防、医疗、供电、供暖、铁路和联邦交通警察等紧急与基本服务照常运行，不受本规定影响。', 'Al servos urgent ko primik, komo al kordors de fogra, al medikal, al elektro, al termoservo, al fernikvera ko al Kordors Federik de Transra, servo komo en al kanas altrik; ta leksal ni kamba olu.'],
      ['在公共假期内工作的人员，用人单位应当在假期结束后一个月内安排同等天数的补休。', 'Si un kina obra en un festa publikal, sev obrakorpa sevu dovo vi olu al soma numra de kanas de reposa, ante un kama posta al festa.'],
      ['鬼灵节是相关联邦省的地区性公共假期，由各该联邦省规定，不适用本规定。', 'Al Festa de Sulmas esta un festa publikal de al kantras federik ke avra olu, ko al kantras dekra olu; ta leksal ni parlo de olu.'],
      ['本规定自公布之日起施行。', 'Ta leksal valga de al kana ke olu ver publiko.'],
    ] });
  // 基本生活保障配额：国家统计办公室 12 月 13 日核定次年的配额，由财政、劳动与经济部刊登
  if (k === '12-13') { const q = quota(y + 1), p0 = quota(y); o.push({ key: 'quota' + (y + 1), kind: 'notice', org: 'fis',
    t: [`关于 AG ${y + 1} 年基本生活保障配额的通告`, `Publikal por al porsas de al vivral de ${y + 1}`],
    to: ['各联邦省政府，各市议会', 'Vi al goverkorpas de al kantras federik ko vi al konsils de urba'],
    pre: [`依照《基本生活保障法》，国家统计办公室已于 AG ${y} 年 12 月 13 日核定 AG ${y + 1} 年基本生活保障配额。现将核定结果通告如下：`, `Komo al Leksmo de Vivralte, al Numerofra kavo dekra en 13 de Dedovkama, ${y}, al porsas de al vivral de ${y + 1}. Vira publiko al dekral:`],
    b: [
      ['c', ['一、食物', '1. Gara']],
      [`食物配额为每人每月 ${q.food} 镑，未行冠礼年龄者每人每月 ${q.child} 镑，可在任何食品店使用。`, `Al porsa de gara esta ${q.food} pagals por un kina en un kama, ko ${q.child} pagals por un avika. Ena povu servo ko olu en al soma mela ke dovo gara.`],
      [`比上年的 ${p0.food} 镑增加 ${q.food - p0.food} 镑，依据是 AG ${y} 年 11 月消费物价同比上涨 ${q.idx.toFixed(1)}%。`, `Olu esta ${q.food - p0.food} pagals mora pra al ${p0.food} pagals de ${y}, komo al kostamonta de ${q.idx.toFixed(1)}% en Deunkama, ${y}.`],
      ['c', ['二、能源', '2. Elektro ko termoservo']],
      [`用电配额为每户每月 ${q.elec} 千瓦时，另按户内人数每人每月增加 ${q.per} 千瓦时。`, `Al porsa de elektro esta ${q.elec} kWh por un dorva en un kama, ko ${q.per} kWh mora por al soma kina en al dorva.`],
      [`供暖配额按当地常年月平均气温核定：每户按 ${q.area} 平方米计，当月平均气温每低于 ${q.base}°C 一度，每平方米每日 ${q.k} 千瓦时。各省各月的供暖配额见国家统计办公室公布的配额表。`, `Al porsa de termoservo venra de al termanta egal de al kantra: vira prena ${q.area} m² por un dorva, ko ${q.k} kWh por un m² en un kana por al soma grad meno pra ${q.base}°C. Al tabra de al soma kantra ko al soma kama esta su al mela de al Numerofra.`],
      ['c', ['三、住所', '3. Mela']],
      [`住所配额为一人 ${q.room1} 平方米、每增加一人增加 ${q.roomN} 平方米的有供暖住所，冬季室内温度不低于 ${q.temp}°C。没有住所的，由市议会安排。`, `Al porsa de mela esta un domra ko termoservo de ${q.room1} m² por un kina, ko ${q.roomN} m² mora por al soma kina altrik; en al froma, al termanta en al domra ni esta meno pra ${q.temp}°C. Si un kina ni avra un domra, al konsil de urba dovo un vi olu.`],
      ['c', ['四、执行', '4. Al kara de al porsas']],
      [`以上配额自 AG ${y + 1} 年 1 月 1 日起执行，至当年 12 月 26 日止，每月第一日自动发放，不用申请。`, `Al porsas valga de 1 de Unkama vi 26 de Dedovkama de ${y + 1}. Vira dovo olus en al kana primik de al soma kama; ena ni devu prevalo.`],
      ['配额不因工作收入减少，也不得以任何政治、信仰或行为理由削减。', 'Al pagal de obra ni fara al porsas lev, ko ni un kina povu prena olus por sev parlal, sev anoda o sev fara.'],
    ],
    end: END, note: ['配额表见国家统计办公室网站「基本生活保障配额」。对发放有异议的，可以在网上办事提出，由所在地市议会处理。', 'Al tabra de al porsas esta su al mela de al Numerofra. Si al vivral ni esta verdik, ena povu parlo su al mela de servos; al konsil de urba fara olu.'] }); }
  if (k === '12-2') o.push({ key: 'end' + y, kind: 'notice', org: 'gover',
    t: ['关于做好年末公文办理和公共假期值班工作的通告', 'Publikal por al finala de al skrimos de kavora ko por al viglors en al festas publikal'],
    to: ['联邦各部，行政院各直属机构', 'Vi al nor ofras ko al ofras de al Goverkonsil'],
    pre: ['圣安卡洛斯日及新年公共假期将至。为保证假期期间政务不中断，现将有关事项通告如下：', 'Al festas publikal de Ankaloskana ko de Primkana kiru venra. Por ke al obra de al goverkorpa ni merka en al festas, vira publiko tas:'],
    b: [
      ['各部本年度应当办结的公文，应当于 12 月 17 日下班前办结。不能按期办结的，承办部门应当书面说明原因和预计办结日期，报内阁办公厅。', 'Al skrimos ke al nor ofras devu finala en ta kavora sevu ver finala ante al fina de al obra en 17 de Dedovkama. Si un skrimo ni povu ver finala ante ta kana, al ofra sevu skrida kvelo, ko kveka olu kiru ver finala, ko dovo ta vi al Kabinetofra.'],
      ['12 月 18 日至次年 1 月 5 日，各部实行昼夜值班，每日由一名高级公务员带班。', 'De 18 de Dedovkama vi 5 de Unkama de al kavora posta, al nor ofras avra viglors en ankana ko nokra, ko en al soma kana un servon supra regna al viglors.'],
      ['各部应当于 12 月 12 日前将值班表和值班电话报内阁办公厅备案。', 'Ante 12 de Dedovkama, al nor ofras sevu dovo vi al Kabinetofra sev tabra de viglors ko sev distaparlo de viglors, por al registral.'],
      ['行政院紧急电话 01 2092 0000 在假期内全天开通。发生突发事件的，值班人员应当在一小时内报告本部部长和内阁办公厅。', 'Al distaparlo urgent de Goverkonsil, 01 2092 0000, kiru perma en al soma kara de festa. Si un trumbal venra, al viglors sevu parlo olu vi sev Goveron ko vi al Kabinetofra ante un kaora.'],
      ['不值班的公务员，假期期间不安排工作。确需联系的，经本部值班电话转达。', 'Al servons ke ni esta viglors ni kiru obra en al festas. Si vira devu parlo vi olu, vira parlo tra al distaparlo de viglors de sev ofra.'],
    ],
    end: END,
    note: ['联系单位：内阁办公厅值班室，电话 01 2092 0000', 'Ofra: al viglors de Kabinetofra, distaparlo 01 2092 0000'] });
  if (k === '12-8') o.push(heat(y));
  if (k === '12-8') o.push({ key: 'fire' + y, kind: 'notice', org: 'for',
    t: ['关于圣火传递期间有关公路通行安排的通告', 'Publikal por al veras en al kara ke al fogra ankora trava'],
    to: ['各联邦省政府，叙拉古特别行政区政府，各市议会，联邦交通警察', 'Vi al goverkorpas de kantra, al goverkorpa de Syrakuse, al konsils de urba ko al Kordors Federik de Transra'],
    pre: ['圣安卡洛斯日圣火自温尔斯特出发，经公路送往各城。为保障传递队伍和其他车辆的安全，现将有关公路的通行安排通告如下：', 'Al fogra ankora de Ankaloskana sorta de Wennerster ko trava su al veras vi al urbas. Por al sekurte de al kinas ke trava ko al fogra ko de al altrik motrals, vira publiko kvemo al motrals trava su al veras:'],
    b: [
      ['传递时间为 12 月 8 日至 12 月 17 日，路线经 M2 公路和 M5 至 M9 公路。圣火到达各城的时间，由当地市议会公布。', 'Al fogra trava de 8 vi 17 de Dedovkama, su M2 ko de M5 vi M9. Al konsil de al soma urba publiko kveka al fogra kiru venra en sev urba.'],
      ['传递队伍前后各五百米以内，车辆时速不得超过四十公里，不得超越队伍。', 'Ante ko posta al kinas ke trava ko al fogra, en 500 m, al motrals ni povu trava supra pra 40 km en un kaora, ko ni povu pasa al kinas.'],
      ['队伍通过时，联邦交通警察可以临时封闭车道，每次封闭不超过三十分钟。', 'Ven al kinas pasa, al Kordors Federik de Transra povu klosa un parta de al vera por un kara, mi ni supra pra 30 kaminras en un.'],
      ['驾驶人应当服从现场交通警察的指挥。实时路况由联邦交通局网站和广播发布。', 'Al kinas ke trava en motrals sevu fara komo al Kordors Federik de Transra en al vera nordaro. Al Travofra publiko al veras takara en sev mela de Komputtral ko en al radio.'],
    ],
    end: END,
    note: ['联系单位：联邦交通局', 'Ofra: Travofra'] });
  if (k === '12-10') o.push({ key: 'duty' + y, kind: 'notice', org: 'def',
    t: ['关于圣安卡洛斯日期间军队勤务安排的通告', 'Publikal por al servo de al armada en Ankaloskana'],
    to: ['各军种部队，各军事院校', 'Vi al soma parta de al armada ko al skolras de armada'],
    pre: ['圣安卡洛斯日公共假期为 12 月 18 日至 12 月 21 日。现将假期期间的军队勤务安排通告如下：', 'Al festa publikal de Ankaloskana esta de 18 vi 21 de Dedovkama. Vira publiko al servo de al armada en ta kara:'],
    b: [
      ['12 月 18 日至 12 月 21 日，各训练场停止实弹射击训练和夜间演习。', 'De 18 vi 21 de Dedovkama, al soma kantra de enstral merka al enstral de rifla ko al enstral en nokra.'],
      ['救援部队、边境部队和宪兵照常执勤。执勤人员的补休，由所在部队在次年 1 月内安排。', 'Al soldiks de salvakorda, al soldiks de limra ko al stormkorp servo komo en al kanas altrik. Sev legiona dovo vi olu sev kanas de reposa en Unkama de al kavora posta.'],
      ['不执勤的官兵可以离营回家，离营时间不早于 12 月 15 日，归营时间不晚于 12 月 22 日 24 时。路途较远的，可以申请提前离营。', 'Al soldiks ke ni servo povu retrava vi mela. Olu povu sorta de al kaserna ni ante 15 de Dedovkama, ko sevu retrava ante al fina de 22 de Dedovkama. Si al mela esta dista, olu povu prevalo sorta ante.'],
      ['离营官兵应当随身携带军人证件，保持通讯畅通；接到归队命令的，应当立即归队。', 'Al soldiks ke kavo sorta sevu trava ko sev torma de soldik, ko vira sevu povu parlo vi olu. Si olu prena un nordaral de retrava, olu sevu retrava takara.'],
    ],
    end: END,
    note: ['联系单位：国防部值班室', 'Ofra: al viglors de Defralofra'] });
  if (k === '12-14') o.push({ key: 'lamp' + y, kind: 'notice', org: 'siv',
    t: ['关于圣安卡洛斯日门廊灯用火安全的通告', 'Publikal por al sekurte de al lumvas de porta en Ankaloskana'],
    to: ['各市议会，全体居民', 'Vi al konsils de urba ko al soma melasidons'],
    pre: ['12 月 19 日至 12 月 21 日教堂闭堂，各家依照习俗在门廊点灯。为防止火灾，现将有关事项通告如下：', 'De 19 vi 21 de Dedovkama, al talonas silve, ko komo al kinas fara en tas kanas, olu lumva al porta de sev mela. Por ke ni un fogra trumba, vira publiko tas:'],
    b: [
      ['门廊灯应当放在不燃材料的底座上，并与门帘、木门等可燃物保持至少一米的距离。', 'Al lumva de porta sevu esta su un fondra de materla ke ni povu fogra, ko sevu perma ni meno pra 1 m de al materlas ke povu fogra, komo al teksla de porta o al portas de borka.'],
      ['家中无人时，应当熄灭明火灯，或者改用电灯。', 'Ven ni un kina esta en al mela, al lumva de fogra sevu merka, o al kinas sevu servo ko un lumva de elektro.'],
      ['公寓楼的楼道、楼梯间和消防通道内，不得点明火灯。', 'En al formos de melas, ni un lumva de fogra povu esta en al veras intra al melas, su al skaldas o en al veras de al kordors de fogra.'],
      ['发生火情的，应当立即离开现场，并报告消防部门。', 'Si un fogra trumba, sorta takara ko parlo olu vi al kordors de fogra.'],
      ['各市议会应当在 12 月 18 日前，向辖区居民发放本通告。', 'Ante 18 de Dedovkama, al konsils de urba sevu dovo ta publikal vi al melasidons de sev urba.'],
    ],
    end: END });
  if (k === '12-16') { const n = y - 2092; o.push({ key: 'nat' + y, kind: 'notice', org: 'gover',
    t: [`关于联邦共和国成立 ${n} 周年纪念活动的通告`, `Publikal por al festa de Ataliar Federik Republal, ${n}`],
    to: ['联邦各机关，各联邦省政府，叙拉古特别行政区政府，各市议会，各学校', 'Vi al ofras federik, al goverkorpas de kantra, al goverkorpa de Syrakuse, al konsils de urba ko al skolras'],
    pre: [`AG 2092 年 12 月 16 日，阿特利尔联邦共和国成立。今天是联邦共和国成立 ${n} 周年。现将纪念活动安排通告如下：`, `En 16 de Dedovkama, 2092, al Ataliar Federik Republal kavo naksa. Takana, al Republal avra ${n} kavoras. Vira publiko kve vira kiru fara:`],
    b: [
      ['当日上午 10 时，行政院在叙拉古举行纪念仪式，由联邦主席致辞，广播现场播出。', 'Al 10:00, al Goverkonsil avra un festa en Syrakuse; al Presidon kiru parlo, ko al radio kiru dovo olu takara.'],
      ['联邦各机关、各级政府和各学校在仪式开始时默哀一分钟，悼念为建立联邦共和国而牺牲的人。', 'Ven al festa naksa, al ofras federik, al soma goverkorpa ko al soma skolra silve por un kaminra, por rembe al kinas ke kavo morka por ke al Republal naksa.'],
      ['12 月 16 日为工作日，不放假。', 'En 16 de Dedovkama esta un kana de obra, ni un festa.'],
      ['国训：我们所知有限，我们所守无疆。', 'Whir nol kron. Whir hald na kron.'],
    ],
    end: END }); }
  return o;
}
