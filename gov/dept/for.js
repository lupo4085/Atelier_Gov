// 能源、工业与基础设施部。供热负荷按气温计算：室外比设计气温还低时超过 100%
import * as E from '../../weather/engine.js?v=tpugyn';
import { holidayOn, nameOf, year as HY } from '../holidays.js?v=hol6';
const CT = ['叙拉古', '博落格', '温德拉斯', '温尔斯特', '维尔斯克', '托尔斯克', '切尔', '安可米', '米斯特'];
const heat = (c) => c.memo('heat', () => CT.map((z) => { const x = c.B.c.find((y) => y[0] === z), o = c.wx(z), d = Math.min(...x[8]) - 13, geo = x[3] === 1, p = Math.max(6, Math.round((17 - o.T) / (17 - d) * (geo ? 88 : 97))); return { n: [z, x[1]], r: x[3], T: Math.round(o.T), p, s: p > 100 ? 2 : p >= 85 ? 1 : 0 }; }));
const ST = [['正常', 'Klara'], ['紧张', 'Grava lev'], ['超出设计能力', 'Mora pra al forsa']], RG = [['西部', 'Vespa'], ['高原', 'Altara'], ['东部', 'Orta']], deg = (t) => String(t).replace('-', '−') + '°';
// 停送日：全国公共假期（gov/holidays.js）
const MONA = ['Unkama', 'Dovkama', 'Trelkama', 'Keskama', 'Pimkama', 'Sekkama', 'Norkama', 'Oldkama', 'Nivkama', 'Dekkama', 'Deunkama', 'Dedovkama'];
const STOPS = (() => { const y = E.volNow(Date.now()).y; return HY(E, y).map((x) => { const a = E.dayToDate(x.a), b = E.dayToDate(x.b); return x.a === x.b ? [`${a.m} 月 ${a.d} 日，${nameOf(x)[0]}。`, `${a.d} de ${MONA[a.m - 1]}, ${nameOf(x)[1]}.`] : [`${a.m} 月 ${a.d} 日至 ${b.d} 日，${x.h.n[0]}。`, `De ${a.d} vi ${b.d} de ${MONA[a.m - 1]}, ${x.h.n[1]}.`]; }); })();
export default {
  id: 'for', href: 'infrastructure.html', color: '#a84300', dark: '#7a3000',
  lead: ['本部主管能源与供暖、工业、公路、邮政和电信，监督为全国提供基本服务的公共企业。', 'Ta ofra servo al forsa ko al termoservo, al fabridas, al veras, al Skrimos ko al Parlotral, ko inspekta al merkorpas publikal ke dovo al servos primik vi al soma de Ataliar.'],
  motto: ['每一个有人居住的地址，都应当送达。', 'Al Skrimos sevu venra vi al soma mela kepa un kina vivra.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['冬季供暖', 'Termoservo en froma'], ['供暖季进行中。各地供热负荷每日公布。', 'Al termoservo kasta servo. Vira skrida al gral en al kanas.']],
    [['道路与桥梁', 'Veras ko pontas'], ['修复战时损坏的桥墩和隧道，封路情况由联邦交通局公布。', 'Vira re-forga al kolumas de al pontas ko al veras infra gorka ke al belgal kavo brisa. Al Travofra publiko kve veras esta klosa.']],
    [['圣火通行', 'Fogra ankora'], ['保障圣火沿 M2、M5 至 M9 公路送达各城。', 'Vira korda al fogra ankora ke kasta trava su al veras M2 ko M5 vi M9, ante olu venra en al soma urba.']] ] },
  box: { n: ['停电或停暖', 'Sina elektro o termoservo'], x: ['先确认是否只有本户。有人受冻的，拨打 999。', 'Miri primik si sola tev mela ni avra elektro o termoservo. Si un kina kasta avra froma grava, klamo 999.'], s: 'cut' },
  groups: [[['能源与供暖', 'Elektro ko termoservo'], ['load', 'cut', 'bill']], [['道路与邮政', 'Veras ko skrimos'], ['road', 'post']], [['工业', 'Fabridas'], ['seth']]],
  services: {
    load: { n: ['供热负荷', 'Gral de termoservo'], x: ['主要城市，实时', 'Al urbas primik, takara'],
      sum: ['本页显示主要城市的供热负荷，即当前供热量占系统设计能力的百分比。85% 以上为紧张；超过 100% 时，室内温度会逐步下降。', 'Ta mela parlo al gral de termoservo de al urbas primik: al termoservo ke al termotral dovo takara, en partas de al soma ke olu povu dovo. Supra 85%, al termotral avra un trumbal; supra 100%, al melas devra froma lev.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-01', 'FOR/G-01']], [['主管', 'Ofra responsiv'], ['能源、工业与基础设施部', 'Forsafondralofra']], [['依据', 'Remal'], ['《公用能源法》', 'Leksmo de Forsa'], 'laws.html?l=energy']],
      liveN: ['现在的供热负荷', 'Al gral de termoservo takara'],
      live: (c) => `<div class="sc"><table><thead><tr>${[['城市', 'Urba'], ['地区', 'Kantra'], ['气温', 'Termanta'], ['负荷', 'Gral'], ['状态', 'Takara']].map((x) => `<th scope="col">${c.plain(x)}</th>`).join('')}</tr></thead><tbody>${heat(c).map((h) => `<tr><th scope="row">${c.plain(h.n)}</th><td>${c.plain(RG[h.r])}</td><td>${deg(h.T)}</td><td><b class="${h.s ? 'l' + (h.s + 1) : ''}">${h.p}%</b></td><td>${c.plain(ST[h.s])}</td></tr>`).join('')}</tbody></table></div>`,
      ch: [
        [['热从哪里来', 'Kepa al termoservo venra'], [
          ['p', ['西部与东部大城市由聚变电站的余热供暖，供热管网同时是电站冬季的冷却系统。高原以地热为主，不受地面气温影响。', 'En vespa ko en orta, al urbas gorkik prena termoservo de al krasal ke perma de al fusmelas; al termotral esta anke al vera kepa al fusmelas devra froma en al karima de froma. En altara, al termoservo venra supra de al krasal de al tara, ko al termanta su al tara ni kamba olu.']],
          ['p', ['没有电站的小城市使用大型电锅炉或热泵，城镇和乡村以各户的电锅炉或热泵为主。', 'Al urbas lev sina fusmela servo ko termomeks gorkik de elektro. En al urbas lev ko en al vilkas, al soma mela avra sev termomek de elektro.']]]],
        [['负荷高的时候', 'Ven al gral esta supra'], [
          ['p', ['负荷超过 100% 时，公用事业会先保证医院、学校、养老院和公共避寒点，再按片区轮流降低供水温度。降温的片区和时段会在电台播报。', 'Ven al gral esta supra 100%, al ofra de servo publikal dovo al termoservo primik vi al medikmelas, al skolras, al melas de velders ko al formos publikal ke al konsil de urba klosa ni por al froma; posta, al rondas prena meno termoservo, un posta un altrik. Al radio parlo kve rondas ko kveka.']],
          ['l', [['关闭不住人的房间的暖气，关好门。', 'Klosa al termoservo en al kamras kepa ni un kina esta, ko klosa al portas.'], ['不要用明火取暖。', 'Nova servo ko fogra por krasa al mela.'], ['家里有幼儿、老人或病人的，请多加留意室温。', 'Si nolkas, velders o kinas ko malte esta en mela, miri al termanta en mela mora.']]]]],
        [['系统设计', 'Al arktal de al termotral'], [
          ['i', ['负荷是按室外气温估算的，不是某一户家里的实际温度。你家里冷，不一定是整个系统的问题，可能只是本户设备故障。', 'Vira dekra al gral komo al termanta eks al melas; olu ni esta al termanta en tev mela. Si tev mela esta froma, al termotral ni devu avra un trumbal; porva sola tev termomek esta brisit.']],
          ['p', ['系统按各地有记录以来的一般冬季设计。比设计气温还冷时，负荷会超过 100%。', 'Vira kavo arkta al termotral por al froma egal de al soma kantra, de al kavora kepa vira skrida al seiral primik. Si al termanta esta meno pra ta, al gral esta supra 100%.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充热源和负荷高时的做法。', 'Ta torma kavo re-skrida. Vira kavo dovo kepa al termoservo venra, ko kve ena fara ven al gral esta supra.']]] },
    cut: { n: ['停电与停暖', 'Sina elektro'], x: ['报修与自救', 'Kve ena devu fara'],
      sum: ['停电或停暖时，先看邻居是否也一样。只有你家的，向市议会公用事业处报修；大面积中断的，留在室内听广播。室温低于 10° 且家里有幼儿、老人或病人的，拨打 999。', 'Si ena ni avra elektro o termoservo, kverido primik al ronda si olu anke ni avra. Si sola tev mela, prevalo un mekkorda vi al Ofra de servo publikal de al konsil de urba. Si al soma ronda ni avra, perma en mela ko audi al radio. Si al termanta en mela esta meno pra 10°, ko nolkas, velders o kinas ko malte esta en mela, klamo 999.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-02', 'FOR/G-02']], [['主管', 'Ofra responsiv'], ['能源、工业与基础设施部；各市议会公用事业处', 'Forsafondralofra; al Ofras de servo publikal de al konsils de urba']]],
      ch: [
        [['怎么做', 'Kve ena devu fara'], [
          ['o', [['检查邻居是否同样停电或停暖。', 'Kverido al ronda si olu anke ni avra elektro o termoservo.'], ['只有本户的，联系市议会公用事业处报修。', 'Si sola tev mela, parlo vi al Ofra de servo publikal de al konsil de urba, ko prevalo un mekkorda.'], ['大面积中断的，打开收音机，留在室内，关闭非必要电器。', 'Si al soma ronda ni avra elektro, audi al radio, perma en mela, ko klosa al elektromeks ke ena ni devu.'], ['室温低于 10° 且有幼儿、老人或病人的，拨打 999。', 'Si al termanta en mela esta meno pra 10°, ko nolkas, velders o kinas ko malte esta en mela, klamo 999.']]]]],
        [['房子多久会冷下来', 'Kveka tev mela perda al krasal'], [
          ['p', ['砂岩旧屋散热慢，轻质新建筑约两小时即失去余热。住在新建筑的，应当更早作出安排。', 'Al melas velkarik de kroda de duna perda al krasal lev; al formos rezik ke ni esta de kroda perda al krasal en dov kaoras. Si ena vivra en un formo rezik, prepara ena mora ante.']]]],
        [['医疗设备用户', 'Si ena vivra tra un medikmek'], [
          ['p', ['家里有人依靠用电的医疗设备维持生命或健康的，可以向电力公司登记为优先供电住户。停电时会优先恢复，并有人上门查看。登记免费。', 'Si un kina en tev mela vivra tra un medikmek ke prena elektro, ena povu registra tev mela vi al Elektral de Ataliar komo un mela de elektro primik. Si al elektro merka, vira re-dovo olu primik vi ena, ko un kina venra por miri. Al registral esta sina kosta.']],
          ['w', ['登记不能代替备用电源。请为设备准备至少 8 小时的电池。', 'Al registral ni esta un elektro altrik. Avra pilas por al medikmek por 8 kaoras, al meno.']]]],
        [['停暖时的安全', 'Al sekurte sina termoservo'], [
          ['l', [['不要在室内烧炭、用燃气灶或者开着车门取暖，会中毒。', 'Nova krasa borka noka en mela, ko nova servo ko fogra o ko al motral por krasa al mela; al fumra porva fara ena morka.'], ['全家集中到一个朝阳、门窗少的房间，挂上厚毯子。', 'Al soma dorva jurma en un kamra kepa al ankira venra ko ni esta mora portas; elevra tekslas gorkik proksim al portas.'], ['短毛的家人和幼儿多穿一层，戴上帽子，盖住耳朵和尾巴。', 'Al kinas ko pelva lev ko al nolkas prena un teksla mora, ko korda al audenas ko al kauda.']]]]],
        [['停电地图', 'Al karta de elektro'], [
          ['a', ['阿特利尔国家电力公司：查询停电', 'Elektral de Ataliar'], 'power/index.html']]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充电力公司停电查询的链接。', 'Ta torma kavo re-skrida. Vira kavo dovo al mela de al Elektral de Ataliar.']]] },
    bill: { n: ['电价与热价', 'Pagal de termoservo'], x: ['全国统一定价', 'Un pagal egal en al soma de Ataliar'],
      sum: ['电与热分别计量、分别计费。基本生活保障配额内的用电和用热免费，超出部分按户计收。热价全国统一。', 'Elektro ko termoservo avra dov antameks ko dov pagaltos. En al porsa de vivral, al elektro ko al termoservo esta sina kosta; kve ena prena mora pra al porsa, al soma mela paga sola. Al pagal de termoservo esta egal en al soma de Ataliar.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-03', 'FOR/G-03']], [['主管', 'Ofra responsiv'], ['国家能源监管委员会', 'Konsil de Inspekta de Forsa de Ataliar']], [['依据', 'Remal'], ['《公用能源法》', 'Leksmo de Forsa'], 'laws.html?l=energy']],
      ch: [
        [['价格怎么定', 'Kvera dekra al pagal'], [
          ['p', ['电与热分别计量、分别计费。热价由国家能源监管委员会统一制定，全国相同；地区间的成本差额由联邦调节。', 'Elektro ko termoservo avra dov antameks ko dov pagaltos. Al Konsil de Inspekta de Forsa de Ataliar dekra al pagal de termoservo, ke esta egal en al soma de Ataliar; al Goverkorpa Federik paga al kosta altrik intra al kantras.']]]],
        [['免费的部分', 'Kve esta sina kosta'], [
          ['p', ['账单每月寄一次，写明本月用量、配额内的用量和需要付费的部分。可以在银行营业所、邮局缴费，也可以授权银行每月自动扣缴。', 'Vira dovo al torma de pagal en al soma kama. Olu parlo kve ena kavo prena, kve esta en al porsa, ko kve ena devu paga. Ena povu paga en al trezora o en al Skrimos, o dovo un konvole vi al trezora por ke olu paga en al soma kama sola.']],
          ['p', ['基本生活保障配额内的用电和用热免费，超出部分按户计收。', 'En al porsa de vivral, al elektro ko al termoservo esta sina kosta; kve ena prena mora pra al porsa, al soma mela paga sola.']],
          ['a', ['基本生活保障', 'Vivral'], 'economy.html?s=base']]],
        [['付不起账单', 'Si ena ni povu paga'], [
          ['p', ['冬季（12 月至次年 3 月）任何住户都不会因为欠费被停电或停暖。欠费可以分期偿还，不加收利息。', 'En froma, de Dedovkama vi Trelkama, vira ni merka al elektro o al termoservo de ni un mela por ke olu ni kavo paga. Ena povu paga en partas, ko ena ni paga mora.']],
          ['p', ['请尽早联系市议会公用事业处商量还款办法。', 'Parlo ko al Ofra de servo publikal de al konsil de urba ante, por dekra kve ena paga.']]]],
        [['对账单有异议', 'Si ena dubre al pagal'], [
          ['k', { who: ['对账单有异议的用户', 'Al kinas ke dubre al pagal'], doc: ['账单、表计读数', 'Al torma de pagal'], fee: ['免费', 'Sina kosta'], time: ['13 日内复核', '13 kanas'], at: ['市议会公用事业处；不服的，向国家能源监管委员会申诉', 'Al Ofra de servo publikal de al konsil de urba; si ena ni aksepa, reklamo vi al Konsil de Inspekta de Forsa de Ataliar'] }]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    road: { n: ['公路', 'Veras'], x: ['路况与封路', 'Travofra'],
      sum: ['全国公路由联邦交通局管理。路况、封路和冬季行车规定，以该局公布的为准。', 'Al Travofra regna al veras de al soma Ataliar. Kve al Travofra publiko de al veras, de al veras klosa ko de al nordova de motrals en froma esta al verdik.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-04', 'FOR/G-04']], [['主管', 'Ofra responsiv'], ['联邦交通局', 'Travofra']]],
      ch: [
        [['查询路况', 'Al veras takara'], [
          ['a', ['联邦交通局', 'Travofra de Ataliar'], 'transport/index.html']]],
        [['城际公路', 'Al veras intra al urbas'], [
          ['p', ['城际公路和荒野公路没有红绿灯，全部用环岛管理交通。城镇之间可能几百公里没有人烟，出发前请加满能源，带上水和保暖衣物。', 'Su al veras intra al urbas ko en vildra, ni un lumva de nordal esta; al veras avra sola rondas. Intra al urbas, ena porva trava 300 km o mora sina kinas. Ante ena sorta, prena forsa pleniv, akva ko tekslas por froma.']]]],
        [['冬季行车', 'Trava en froma'], [
          ['l', [['12 月至次年 3 月，城际公路行车须装好雪地防滑装置。', 'De Dedovkama vi Trelkama, al motrals su al veras intra al urbas devu avra mekana por trava su al nevora.'], ['车上带足一天的水、食物、毯子和手电。', 'En al motral, avra akva, gara, tekslas ko un lumva de grifa por un kana.'], ['被困在路上时，留在车里，每小时开几分钟暖气，并确认排气管没有被雪堵住。', 'Si ena ni povu trava, perma en al motral; en al soma kaora, krasa al motral por uns kaminras, ko miri ke al nevora ni klosa al vera de al fumra.']]],
          ['w', ['看到求救桩时，说明附近没有城镇。不要离开道路去找人。', 'Si ena miri un klamek, ni un urba esta proksim. Nova sorta de al vera por viski kinas.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式，补充城际公路的说明。', 'Ta torma kavo re-skrida. Vira kavo dovo al veras intra al urbas.']]] },
    post: { n: ['邮政与法定专递', 'Al Skrimos ko al leksskrimo'], x: ['停送日期与规定', 'Al kanas ke al Skrimos ni dovo, ko al nordova'],
      sum: ['政府公文、身份证件、护照、司法通知等只能由阿特利尔邮政投递，否则不发生法律效力。节日有固定的停送日期，期间电报照常收发。', 'Al tormas de goverkorpa, al siviltormas, al pasatormas ko al klamals de tribunal povu venra sola tra al Skrimos de Ataliar; si olu venra tra un vera altrik, olu esta nalvalgiv. En uns festas, al Skrimos ni dovo; en ta kanas, al telegra perma en servo.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-05', 'FOR/G-05']], [['主管', 'Ofra responsiv'], ['能源、工业与基础设施部；阿特利尔邮政', 'Forsafondralofra; al Skrimos de Ataliar']], [['依据', 'Remal'], ['《邮政法》', 'Leksmo de Skrimo'], 'laws.html?l=post']],
      ch: [
        [['法定专递', 'Skrimo de nordal'], [
          ['p', ['政府公文、身份证件、护照、司法通知、支票、银行卡、汇款、国家考试试卷和存储介质，只能由阿特利尔邮政投递。以其他方式送达的，不发生法律效力。', 'Al tormas de goverkorpa, al siviltormas, al pasatormas, al klamals de tribunal, al pagaltormas, al tormas de trezora, al pagal ke ver dovo tra al Skrimos, al tormas de provanta de Ataliar ko al numramek, sola al Skrimos de Ataliar povu dovo. Si olu venra tra un vera altrik, olu esta nalvalgiv.']]]],
        [['邮编、邮资与投递', 'Postkoda, pagal ko dovo'], [
          ['p', ['查邮编、邮资和每天的投递情况，请到阿特利尔邮政的网站。', 'Por al postkodas, al pagal de skrimo ko al dovo de takana, miri al mela de al Skrimos de Ataliar.']],
          ['a', ['阿特利尔邮政', 'Skrimos de Ataliar'], 'post/index.html']]],
        [['停送日期', 'Al skrimos silve'], [
          ['l', STOPS],
          ['p', ['停送期间电报照常收发。', 'En al kanas ke al Skrimos ni dovo, al telegra perma en servo.']]]],
        [['邮资', 'Al pagal de skrimo'], [
          ['p', ['国内信件全国统一邮资，不论距离远近。没有长期住址的地方，邮件留在最近的邮局待领。', 'Por al skrimos en Ataliar, al pagal esta egal, anke kve dista ena dovo olu. Si un mela ni avra un numra de skrimo, al skrimo perma en al Skrimos supra proksim, ko al kina venra por prena olu.']],
          ['p', ['法定专递的邮资由寄件的机关承担，收件人不付费。', 'Por al skrimos de nordal, al ofra ke dovo olu paga; al kina ke prena olu ni paga.']]]],
        [['通信秘密', 'Tev skrimo'], [
          ['p', ['私自拆开、扣留或者毁弃他人信件的，依法追究责任，邮政员工也一样。', 'Si un kina lerda, korda o brisa un skrimo de un altrik kina, al tribunal dekra al punital komo al leksmo; anke si olu servo en al Skrimos.']],
          ['p', ['阿特利尔邮政只对国际邮件作安全扫描，不检查内容，也不接受任何外国政府的检查要求。', 'Al Skrimos de Ataliar miri al skrimos de lo taras sola por al sekurte. Olu ni lerda kve esta en al skrimos, ko ni aksepa un prevalal de reviza de ni un goverkorpa de lo taras.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
    seth: { n: ['禁止的技术', 'Nova forga'], x: ['生物机械融合及相关研究', 'Al konmolda de korpo ko mekana, ko al reskal su ta'],
      sum: ['未经本人自愿同意而将人体与机械融合的研究、制造和使用，一律禁止。持有相关设备、图纸或数据的，应当向本部申报。', 'Si un kina ni kavo dovo sev konvole volik, al reskal, al forga ko al servo de un konmolda de sev korpo ko un mekana esta proibit. Si ena avra korpomeks, arktals o numras de ta reskal, ena sevu parlo vi ta ofra.'],
      meta: [[['文件编号', 'Numra'], ['FOR/G-06', 'FOR/G-06']], [['主管', 'Ofra responsiv'], ['能源、工业与基础设施部', 'Forsafondralofra']]],
      ch: [
        [['禁止什么', 'Kve esta proibit'], [
          ['p', ['未经本人自愿同意而将人体与机械融合的研究、制造和使用，一律禁止。', 'Si un kina ni kavo dovo sev konvole volik, al reskal, al forga ko al servo de un konmolda de sev korpo ko un mekana esta proibit.']]]],
        [['你需要做什么', 'Kve ena devu fara'], [
          ['p', ['在本规定生效以前就持有相关设备、图纸或数据的，主动申报不追究持有责任。本部会派人登记、封存或销毁。', 'Si ena kavo avra korpomeks, arktals o numras de ta reskal ante ta nordova valga, ko ena parlo vi vira sola, vira ni dovo un punital vi ena. Vira kiru dovo un kina por registra, klosa o trumba olu.']],
          ['l', [['持有相关设备、图纸或数据的，应当向本部申报。', 'Si ena avra korpomeks, arktals o numras de ta reskal, ena sevu parlo vi ta ofra.'], ['发现可疑设施的，拨打 999，不要进入。', 'Si ena viski un formo ke ena dubre, klamo 999, ko nova entra.']]]]],
        [['如果你曾被改造', 'Si al nalgov kavo remolda tev korpo'], [
          ['p', ['在兰德政府时期未经同意被改造的人，可以申请国民保健署的免费治疗和维护。申请不需要说明当时的经过，个人信息保密。', 'Si al nalgov kavo remolda tev korpo sina tev konvole, ena povu prevalo medikal ko mekkorda sina kosta de Medikalofra. Ena ni devu parlo kve kavo esta; vira korda tev namro silvante.']],
          ['a', ['申请免费治疗与维护', 'Prevalo al medikal sina kosta'], 'apply.html?f=modified-care'],
          ['a', ['国民保健署', 'Medikalofra'], 'health.html']]],
        [['医疗用途的义体', 'Al korpomeks por medikal'], [
          ['p', ['医疗用途的义体由卫生、农业与环境部审批，不受本条限制。', 'Al korpomeks por medikal ver reviza ko aproba de Salvagriktarelofra; ta artila ni esta por olu.']]]],
      ],
      hist: [[['AG 2093 年 12 月 9 日', '9 de Dedovkama, 2093'], ['改为指南格式。', 'Ta torma kavo re-skrida.']]] },
  },
  live: (c) => { const h = heat(c), m = [...h].sort((a, b) => b.p - a.p)[0], s = h[0]; return [[['叙拉古供热负荷', 'Termoservo, Syrakuse'], [`${s.p}%，${ST[s.s][0]}`, `${s.p}%, ${ST[s.s][1]}`], 'load'], [['负荷最高', 'Al supra'], [`${m.n[0]}，${m.p}%`, `${m.n[1]}, ${m.p}%`], 'load'], [['邮件投递', 'Skrimos'], holidayOn(c.E, c.now.day) ? ['今日停送', 'Silve'] : ['正常', 'Klara'], 'post']]; },
  people: [[['能源、工业与基础设施部长', 'Goveron de Forsafondral']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦交通局', 'Travofra', 'transport/index.html'], ['国家能源监管委员会', 'Konsil de Inspekta de Forsa de Ataliar'], ['阿特利尔邮政', 'Skrimos de Ataliar', 'post/index.html'], ['国家电信公司', 'Parlotral de Ataliar']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['生命危险 999', 'Klamo 999']],
};
