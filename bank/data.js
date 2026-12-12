// 阿特利尔国家银行的内容数据。每段文字是 [中文, 阿特利尔语]，阿特利尔语逐句对应中文。
// 日期是 [年, 月, 日]，按阿特利尔历（每月 26 天）。
// 利率走廊：贷款便利 = 基准 + 0.75，存款便利 = 基准 − 0.75。

export const RATE = { base: 5.25, lend: 6.00, dep: 4.50, on: 5.19, since: [2093, 6, 4], onAt: [2093, 12, 8] };
export const TARGET = 3;
// 货币政策委员会每 52 天（两个月）开一次会，逢双月 4 日
export const MPC0 = [2093, 2, 4];

// 历次决议：日期、基准利率、变动、表决
export const DECISIONS = [
  { d: [2093, 12, 4], r: 5.25, c: 0, v: '6–1', n: ['维持不变。一位委员主张下调 0.25 个百分点。', 'Al pagalanta perma. Un de olus kavo volenu fara olu meno de 0.25%.'] },
  { d: [2093, 10, 4], r: 5.25, c: 0, v: '6–1', n: ['维持不变。一位委员主张上调 0.25 个百分点。', 'Al pagalanta perma. Un de olus kavo volenu fara olu mora de 0.25%.'] },
  { d: [2093, 8, 4], r: 5.25, c: 0, v: '7–0', n: ['维持不变。', 'Al pagalanta perma.'] },
  { d: [2093, 6, 4], r: 5.25, c: 0.5, v: '5–2', n: ['上调 0.5 个百分点。两位委员主张上调 0.25 个百分点。', 'Vira kavo fara olu mora de 0.5%. Dov de olus kavo volenu 0.25%.'] },
  { d: [2093, 4, 4], r: 4.75, c: 0.75, v: '7–0', n: ['上调 0.75 个百分点。', 'Vira kavo fara olu mora de 0.75%.'] },
  { d: [2093, 2, 4], r: 4.00, c: null, v: '7–0', n: ['首次设定基准利率。', 'Al pagalanta de gral primik.'] },
];

// 消费物价同比涨幅（%）：直接取自国家统计办公室（stats/series.js），从 AG 2093 年 1 月起逐月；次月 6 日发布
import { cpi, RULE as STAT_RULE, tM } from '../stats/series.js?v=st1';
export const CPI = Array.from({ length: 120 }, (_, i) => cpi(i));
export const CPI_RELEASE_DAY = 6;
export const cpiRel = (i) => STAT_RULE.cpi(i);
export const cpiMonth = (i) => tM(i);

// 颜色取自纸币：5 镑蓝、10 镑橙、20 镑紫、50 镑绿、100 镑金；货币政策用国旗深蓝
export const C = { pol: '#0B2D5E', fin: '#2F7A4F', note: '#6B3FA0', pay: '#C2560F', stat: '#1C6FA6', gold: '#8F6A1F' };
export const KIND = { pol: ['货币政策', 'Plana de pagal'], fin: ['金融稳定', 'Stabilansa'], note: ['纸币', 'Pagalfolias'], pay: ['国库', 'Trezora de Goverkorpa'], stat: ['统计', 'Numras'] };

export const NEWS = [
  { id: 'mpc-2093-12', d: [2093, 12, 4], k: 'pol', t: ['货币政策委员会维持基准利率 5.25% 不变', 'Al Pagalkonsil perma al pagalanta de gral en 5.25%'], b: [
    ['货币政策委员会在 AG 2093 年 12 月 4 日的会议上以 6 票对 1 票决定，基准利率维持 5.25% 不变。一位委员主张下调 0.25 个百分点。', 'En al jurma de 4 de Dedovkama de 2093, al Pagalkonsil kavo dekra, ko 6 kontra 1, ke al pagalanta de gral perma en 5.25%. Un de olus kavo volenu fara olu meno de 0.25%.'],
    ['11 月消费物价同比上涨 8.4%，比 10 月的 8.8% 继续回落，但仍远高于 3% 的目标。', 'En Deunkama, al kostamonta de al kostas de vivral esta 8.4% en un kavora. Olu esta meno pra al 8.8% de Dekkama, mi olu esta forte mora pra al 3% ke vira volenu.'],
    ['委员会认为，战后重建还在进行，过早降低利率可能让物价重新上涨。', 'Al Pagalkonsil pense ke al re-forgal posta al belgal kasta perma; si vira fara al pagalanta meno ante al kara, al kostas porva monta re.'],
    ['下次决议在 AG 2094 年 2 月 4 日公布。', 'Vira kiru publiko al dekral postkara en 4 de Dovkama de 2094.']] },
  { id: 'notes-2093', d: [2093, 12, 1], k: 'note', t: ['2093 系列纸币开始流通', 'Al pagalfolias de 2093 trava en Ataliar'], b: [
    ['5、10、20、50 镑四种面额的 2093 系列纸币自今日起在全国流通。新纸币由温尔斯特大教堂设计部设计，阿特利尔印钞署印制。', 'De takana, al pagalfolias de 2093 de 5, 10, 20 ko 50 pagals trava en al soma Ataliar. Al obrika de arktal de al Talona de Wennerster kavo arkta olu, ko al ofra de pagalfolias de Ataliar kavo forga olu.'],
    ['旧版纸币可以使用到 AG 2093 年 12 月 26 日。之后可以在本行和各商业银行兑换，不限金额，不限期限。', 'Al pagalfolias velkarik valga ante 26 de Dedovkama de 2093. Posti, ena povu kamba olu en vira ko en al soma trezora, sina limta de pagal o de kara.'],
    ['100 镑是银行间大额券，只在本行与商业银行之间调拨现金时使用，不对公众流通。', 'Al pagalfolia de 100 pagals trava sola intra vira ko al trezoras; olu ni trava intra al kinas.']] },
  { id: 'bonds', d: [2093, 11, 20], k: 'pay', t: ['兰德政府时期胜利债券的置换办法', 'Kvemo kamba al pagaltormas de vinka'], b: [
    ['兰德政府在 AG 2089 年至 2091 年发行的胜利债券，可以按面值的 40% 置换为联邦国债。新国债年利率 3%，期限 5 年。', 'Al pagaltormas de vinka ke al goverkorpa de Lande kavo publiko de 2089 vi 2091 povu kamba vi pagaltormas de Goverkorpa, por 40% de sev pagal. Al pagalanta de al pagaltormas rezik esta 3% en un kavora, ko sev limta esta 5 kavoras.'],
    ['置换窗口开放到 AG 2094 年 6 月 26 日。请带上债券原件和身份证件，到本行或任一商业银行办理。', 'Ena povu kamba olu ante 26 de Sekkama de 2094. Venra en vira o en un trezora ko al pagaltorma de vinka ko tev siviltorma, len.'],
    ['40% 的比例由行政院决定，依据是兰德政府留下的债务和联邦国库的承受能力。', 'Al Goverkonsil kavo dekra al 40%, komo al pagal ke al goverkorpa de Lande kavo perma, ko komo al forsa de al trezora de Goverkorpa.']] },
  { id: 'withdraw', d: [2093, 11, 8], k: 'fin', t: ['分阶段解除战时提款限制', 'Vira lanka al limtas de pagal de al belgal'], b: [
    ['自 AG 2093 年 11 月 13 日起，个人每日提款上限从 200 镑提高到 1000 镑；12 月 26 日起完全取消。', 'De 13 de Deunkama de 2093, un kina povu prena 1000 pagals en un kana, ni 200. De 26 de Dedovkama, ni un limta perma.'],
    ['银行体系的资金已经恢复。本行会继续观察各银行存款的变化。', 'Al pagal en al trezoras kavo retrava. Vira kiru miri al pagalperma en al soma trezora.']] },
  { id: 'mpc-2093-10', d: [2093, 10, 4], k: 'pol', t: ['货币政策委员会维持基准利率 5.25% 不变', 'Al Pagalkonsil perma al pagalanta de gral en 5.25%'], b: [
    ['货币政策委员会在 AG 2093 年 10 月 4 日的会议上以 6 票对 1 票决定，基准利率维持 5.25% 不变。一位委员主张上调 0.25 个百分点。', 'En al jurma de 4 de Dekkama de 2093, al Pagalkonsil kavo dekra, ko 6 kontra 1, ke al pagalanta de gral perma en 5.25%. Un de olus kavo volenu fara olu mora de 0.25%.'],
    ['9 月消费物价同比上涨 9.3%，连续八个月回落。', 'En Nivkama, al kostamonta de al kostas de vivral esta 9.3% en un kavora; olu kavo deskra por old kamas.']] },
];

// 日程：只显示还没到的
export const EVENTS = [
  { d: [2093, 12, 15], k: 'stat', t: ['货币与信贷统计（11 月）发布', 'Vira publiko al numras de pagal ko de pagalprena de Deunkama'] },
  { d: [2093, 12, 24], k: 'fin', t: ['金融稳定报告（下半年）发布', 'Vira publiko al torma de stabilansa de al trezoras'] },
  { d: [2094, 1, 6], k: 'stat', t: ['国家统计办公室发布 12 月消费物价', 'Al Numerofra publiko al kostas de vivral de Dedovkama'] },
];

// 纸币：正面与背面
export const NOTES = [
  { v: 5, c: '#1F86BF', cn: ['蓝色', 'Selva'], f: ['橄榄树与安卡十字', 'Un oliva ko un ankruza'], b: ['斜拉桥，今天', 'Un ponta de kordals, takana'] },
  { v: 10, c: '#E0661A', cn: ['橙色', 'Orva'], f: ['窗、橄榄枝与沙漏', 'Un fenra, un oliva ko un kara de duna'], b: ['高速铁路桥与城市', 'Un ponta de fernikvera ko un urba'] },
  { v: 20, c: '#8B5CC8', cn: ['紫色', 'Purna'], f: ['拱门、灯与守门的狼', 'Un porta ko arkva, un lumva ko un ulvanta ke korda al porta'], b: ['工业时代的铁路石桥', 'Un ponta de kroda de al karona de al fabridas'] },
  { v: 50, c: '#3E8A5A', cn: ['绿色', 'Verda'], f: ['窗中的天平与蛇杖，象征正义与医学', 'Un fenra ko al formas de nordal ko de medikal'], b: ['古典时期的石拱桥', 'Un ponta de kroda velkarik'] },
];
export const NOTE100 = { v: 100, c: '#B8862B', cn: ['金色', 'Golda'], f: ['鲁珀·安卡洛斯的画像，手持立宪联盟的旗帜', 'Lupo Ancarlos, ke prena al signmo de al Konstitkeltal'], b: ['城邦时代的石拱桥', 'Un ponta de kroda de al karona de al urbas'] };

// 本行职责（「主题」）
export const DUTIES = [
  { id: 'policy', k: 'pol', n: ['货币政策', 'Plana de pagal'], h: 'policy.html', p: [['我们通过基准利率影响商业银行借贷的成本，进而影响物价。目标是让消费物价每年上涨 3% 左右。', 'Tra al pagalanta de gral, vira kamba al kosta de al pagalprena de al trezoras, ko tra ta, al kostas. Vira volenu ke al kostas monta preste 3% en un kavora.']], l: [['货币政策委员会', 'Pagalkonsil', 'policy.html#mpc'], ['历次决议', 'Al dekrals', 'policy.html#history'], ['会议日程', 'Al jurmas postkara', 'policy.html#dates']] },
  { id: 'stability', k: 'fin', n: ['金融稳定', 'Stabilansa'], p: [['我们每半年发布一份金融稳定报告，并对大银行做压力测试，看它们能不能经受严重的经济冲击。', 'En al soma sek kamas, vira publiko un torma de stabilansa; vira fara un provanta de al trezoras gorkik, por miri si olus povu stara ven un torva grava venra.']], l: [['金融稳定报告', 'Torma de stabilansa', 'news.html'], ['分阶段解除提款限制', 'Al limtas de pagal', 'news.html?n=withdraw']] },
  { id: 'supervision', k: 'fin', n: ['银行监管', 'Inspekta de al trezoras'], p: [['商业银行和信用社须持本行的执照经营。我们检查它们的资本和流动资金。每人在每家银行的存款，10 万镑以内受保障。', 'Al trezoras devu avra al aproba de vira. Vira inspekta sev pagal. Vira korda al pagalperma de un kina en un trezora, ante 100 000 pagals.']], l: [['持牌机构名录', 'Al trezoras ko al aproba', '#'], ['存款保障', 'Korda de al pagalperma', '#']] },
  { id: 'notes', k: 'note', n: ['纸币', 'Pagalfolias'], h: 'notes.html', p: [['我们发行阿特利尔镑纸币，由阿特利尔印钞署印制。流通纸币上没有任何人像。', 'Vira publiko al pagalfolias de Ataliar; al ofra de pagalfolias de Ataliar forga olus. Ni un kina esta su al pagalfolias ke trava.']], l: [['2093 系列', 'Al pagalfolias de 2093', 'notes.html'], ['辨别真伪', 'Miri si olu esta verdik', 'notes.html#check'], ['兑换旧币与残损币', 'Kamba al pagalfolias', 'notes.html#exchange']] },
  { id: 'payments', k: 'pay', n: ['支付与结算', 'Paga intra al trezoras'], p: [['我们运营银行间实时结算系统。银行之间的每一笔转账都在本行的账上即时完成，工作日 07:00 至 20:00 运行。', 'Vira servo al sistema de paga intra al trezoras. Al soma paga intra olus fina en al arkivas de vira takara, en al kanas de obra, de 07:00 vi 20:00.']], l: [['参与的银行', 'Al trezoras en al sistema', '#']] },
  { id: 'treasury', k: 'pay', n: ['国库与国债', 'Trezora de Goverkorpa'], p: [['我们代理联邦国库，按财政、劳动与经济部的安排发行国债，并办理胜利债券的置换。', 'Vira korda al trezora de Goverkorpa; komo al plana de al Fiskobramerkatofra, vira publiko al pagaltormas de Goverkorpa, ko vira kamba al pagaltormas de vinka.']], l: [['胜利债券置换', 'Al pagaltormas de vinka', 'news.html?n=bonds']] },
  { id: 'reserves', k: 'gold', n: ['外汇与黄金储备', 'Pagal de lo taras ko goldium'], p: [['我们为国家保管外汇与黄金储备。与拉尔斯断交以后，本行不再持有拉尔斯的资产。', 'Vira korda al pagal de lo taras ko al goldium de Ataliar. Posta al skindal ko Lars, vira ni avra un avral de Lars.']], l: [] },
  { id: 'statistics', k: 'stat', n: ['统计', 'Numras'], h: 'stats.html', p: [['我们编制和发布货币、信贷和利率的统计。消费物价由国家统计办公室发布。', 'Vira skrida ko publiko al numras de pagal, de pagalprena ko de pagalanta. Al Numerofra publiko al kostas de vivral.']], l: [['统计数据', 'Al numras', 'stats.html'], ['发布日程', 'Al kanas de publiko', 'stats.html#dates']] },
  { id: 'research', k: 'stat', n: ['研究', 'Reskal'], p: [['本行的研究者研究战后经济的恢复，发表工作论文和经济简报。', 'Al reskrors de vira reskal kvemo al merkatal retrava posta al belgal, ko publiko sev tormas.']], l: [] },
];

export const SCAM = [['谨防冒充本行的诈骗', 'Miri al kinas ke parlo komo vira'], ['本行从不为个人开户，也不会打电话或写信要您转账、提供密码或银行卡号。收到这样的电话或来信，请挂断，并拨打 184 或向警察举报。', 'Vira ni avra al pagal de un kina, ko vira ni klamo o skrida vi ena por ke ena paga o dovo tev numras. Si un kina fara ta, ni respo; klamo 184 o al kordors.']];
