// 能源、工业与基础设施部。供热负荷按气温计算：室外比设计气温还低时超过 100%
const CT = ['叙拉古', '博落格', '温德拉斯', '温尔斯特', '维尔斯克', '托尔斯克', '切尔', '安可米', '米斯特'];
const heat = (c) => c.memo('heat', () => CT.map((z) => { const x = c.B.c.find((y) => y[0] === z), o = c.wx(z), d = Math.min(...x[8]) - 13, geo = x[3] === 1, p = Math.max(6, Math.round((17 - o.T) / (17 - d) * (geo ? 88 : 97))); return { n: [z, x[1]], r: x[3], T: Math.round(o.T), p, s: p > 100 ? 2 : p >= 85 ? 1 : 0 }; }));
const ST = [['正常', 'Klara'], ['紧张', 'Grava lev'], ['超出设计能力', 'Mora pra al forsa']], RG = [['西部', 'Vespa'], ['高原', 'Altara'], ['东部', 'Orta']], deg = (t) => String(t).replace('-', '−') + '°';
const mail = (a) => a.m === 12 && a.d >= 18 && a.d <= 21 || a.m === 1 && a.d <= 3 || a.m === 12 && a.d === 16;
export default {
  id: 'for', href: 'infrastructure.html', color: '#a84300', dark: '#7a3000',
  lead: ['本部主管能源与供暖、工业、公路、邮政和电信，监督为全国提供基本服务的公共企业。', 'Ta ofra servo al elektro, al termoservo, al fabridas, al veras ko al skrimos.'],
  motto: ['每一个有人居住的地址，都应当送达。', 'Al mela kepa un kina vivra, vira venra.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['冬季供暖', 'Termoservo en froma'], ['供暖季进行中。各地供热负荷每日公布。', 'Al termoservo kasta servo. Vira skrida al gral en al kanas.']],
    [['道路与桥梁', 'Veras ko pontas'], ['修复战时损坏的桥墩和隧道，封路情况由联邦交通局公布。', 'Vira re-forga al pontas.']],
    [['圣火通行', 'Fogra ankora'], ['保障圣火沿 M2、M5 至 M9 公路送达各城。', 'Al fogra kasta trava su al veras.']] ] },
  box: { n: ['停电或停暖', 'Sina elektro o termoservo'], x: ['先确认是否只有本户。有人受冻的，拨打 999。', 'Si un kina avra froma grava, klamo 999.'], s: 'cut' },
  groups: [[['能源与供暖', 'Elektro ko termoservo'], ['load', 'cut', 'bill']], [['道路与邮政', 'Veras ko skrimos'], ['road', 'post']], [['工业', 'Fabridas'], ['seth']]],
  services: {
    load: { n: ['供热负荷', 'Gral de termoservo'], x: ['主要城市，实时', 'Al urbas takara'], live: (c) => `<p>${c.bi(['负荷为当前供热量占系统设计能力的百分比。85% 以上为紧张，超过 100% 时，室内温度将逐步下降。', 'Al gral de termoservo. Supra 100%, al melas devra froma.'])}</p><div class="sc"><table><thead><tr>${[['城市', 'Urba'], ['地区', 'Kantra'], ['气温', 'Termanta'], ['负荷', 'Gral'], ['状态', 'Takara']].map((x) => `<th scope="col">${c.plain(x)}</th>`).join('')}</tr></thead><tbody>${heat(c).map((h) => `<tr><th scope="row">${c.plain(h.n)}</th><td>${c.plain(RG[h.r])}</td><td>${deg(h.T)}</td><td><b class="${h.s ? 'l' + (h.s + 1) : ''}">${h.p}%</b></td><td>${c.plain(ST[h.s])}</td></tr>`).join('')}</tbody></table></div>`, b: [['p', ['西部与东部大城市由聚变电站的余热供暖，供热管网同时是电站冬季的冷却系统。高原以地热为主，不受地面气温影响。', 'En vespa ko en orta, al fusmelas dovo termoservo vi al urbas. En altara, al termoservo venra de al tara.']], ['p', ['系统按各地有记录以来的一般冬季设计。', 'Vira kavo arkta por un froma egal.']]] },
    cut: { n: ['停电与停暖', 'Sina elektro'], x: ['报修与自救', 'Kve ena devu fara'], b: [['o', [['检查邻居是否同样停电或停暖。', 'Kverido al ronda.'], ['只有本户的，联系市议会公用事业处报修。', 'Si sola ena, parlo vi al konsil.'], ['大面积中断的，打开收音机，留在室内，关闭非必要电器。', 'Si al soma, audi al radio ko perma.'], ['室温低于 10° 且有幼儿、老人或病人的，拨打 999。', 'Si al mela esta froma ko avikas esta, klamo 999.']]], ['p', ['砂岩旧屋散热慢，轻质新建筑约两小时即失去余热。住在新建筑的，应当更早作出安排。', 'Al melas de kroda korda al termoservo. Al melas rezik ni.']]] },
    bill: { n: ['电价与热价', 'Pagal de termoservo'], x: ['全国统一定价', 'Egal en Ataliar'], b: [['p', ['电与热分别计量、分别计费。热价由国家能源监管委员会统一制定，全国相同；地区间的成本差额由联邦调节。', 'Elektro ko termoservo avra dov pagals. Al pagal de termoservo esta egal en al soma de Ataliar.']], ['p', ['基本生活保障配额内的用电和用热免费，超出部分按户计收。', 'En al vivral, sina kosta.']], ['k', { who: ['对账单有异议的用户', 'Al kinas ke dubre al pagal'], doc: ['账单、表计读数', 'Al torma de pagal'], fee: ['免费', 'Sina kosta'], time: ['13 日内复核', '13 kanas'], at: ['市议会公用事业处；不服的，向国家能源监管委员会申诉', 'Al konsil de urba'] }]] },
    road: { n: ['公路', 'Veras'], x: ['路况与封路', 'Travofra'], b: [['p', ['全国公路由联邦交通局管理。路况、封路和冬季行车规定，以该局公布的为准。', 'Al Travofra servo al veras.']], ['a', ['联邦交通局', 'Travofra de Ataliar'], 'transport/index.html']] },
    post: { n: ['邮政与法定专递', 'Skrimos'], x: ['停送日期与规定', 'Al kanas'], b: [['h', ['法定专递', 'Skrimo de nordal']], ['p', ['政府公文、身份证件、护照、司法通知、支票、银行卡、汇款、国家考试试卷和存储介质，只能由阿特利尔邮政投递。以其他方式送达的，不发生法律效力。', 'Al tormas de gover, pasatormas ko tormas de tribunal: sola al skrimos de Ataliar.']], ['h', ['停送日期', 'Al skrimos silve']], ['l', [['12 月 16 日，建国纪念日。', '16 de Dedovkama.'], ['12 月 18 日至 21 日，圣安卡洛斯日。', 'De 18 vi 21 de Dedovkama.'], ['1 月 1 日至 3 日，新年。', 'De 1 vi 3 de Unkama.']]], ['p', ['停送期间电报照常收发。', 'Al telegra ni silve.']], ['h', ['通信秘密', 'Tev skrimo']], ['p', ['阿特利尔邮政只对国际邮件作安全扫描，不检查内容，也不接受任何外国政府的检查要求。', 'Ni un kina lerda tev skrimo.']]] },
    seth: { n: ['禁止的技术', 'Nova forga'], x: ['生物机械融合及相关研究', 'Nalnordal'], b: [['p', ['未经本人自愿同意而将人体与机械融合的研究、制造和使用，一律禁止。', 'Nova forga un kina ko un mek, si olu ni volenu.']], ['l', [['持有相关设备、图纸或数据的，应当向本部申报。', 'Si ena avra, parlo vi vira.'], ['医疗用途的义体由卫生、农业与环境部审批，不受本条限制。', 'Por medikmo, lerda Salvagriktarelofra.'], ['发现可疑设施的，拨打 999，不要进入。', 'Klamo 999. Nova entra.']]]] },
  },
  live: (c) => { const h = heat(c), m = [...h].sort((a, b) => b.p - a.p)[0], s = h[0]; return [[['叙拉古供热负荷', 'Termoservo, Syrakuse'], [`${s.p}%，${ST[s.s][0]}`, `${s.p}%, ${ST[s.s][1]}`], 'load'], [['负荷最高', 'Al supra'], [`${m.n[0]}，${m.p}%`, `${m.n[1]}, ${m.p}%`], 'load'], [['邮件投递', 'Skrimos'], mail(c.E.dayToDate(c.now.day)) ? ['今日停送', 'Silve'] : ['正常', 'Klara'], 'post']]; },
  people: [[['能源、工业与基础设施部长', 'Goveron de Forsafondral']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['联邦交通局', 'Travofra', 'transport/index.html'], ['国家能源监管委员会', 'Konsil de forsa'], ['阿特利尔邮政公司', 'Skrimos de Ataliar'], ['国家电信公司', 'Parlotral de Ataliar']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['生命危险 999', 'Klamo 999']],
};
