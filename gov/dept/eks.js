// 外事与外交部。LEVEL：0 正常 1 留意 2 仅必要时前往 3 禁止前往
const LV = [['正常', 'Klara'], ['留意', 'Miri'], ['非必要不前往', 'Meno trava'], ['禁止前往', 'Nova trava']];
const LAND = [['拉尔斯', 'Lars', 3, ['AG 2093 年 4 月断交，边境与领空关闭。该国境内没有阿特利尔的领事保护。', 'Skindal en Keskama, 2093. Vira ni povu korda ena.']], ['安比米特', 'Abemit', 2, ['战后关系尚未完全恢复，部分地区仍有未爆弹药。', 'Posta al belgal, bomras perma.']], ['阿苏帕迪亚', 'Assurpadia', 0], ['阿维斯', 'Aves', 0], ['基呼利亚', 'Kihulia', 0], ['加洛', 'Galo', 0], ['莱尼亚', 'Lenia', 0], ['利亚瑟', 'Liaser', 0], ['罗斯拉夫利亚', 'Roslavlia', 0], ['米洛斯通', 'Milestone', 0], ['塞勒比亚', 'Cellebia', 0], ['瓦里多斯', 'Varidos', 0]];
export default {
  id: 'eks', href: 'foreign-affairs.html', color: '#1b1630', dark: '#4c2c92',
  lead: ['本部主管对外关系、条约、使领馆事务，保护在国外的阿特利尔公民，并向外国公民签发签证。', 'Ta ofra servo al keltal ko lo taras, ko korda al kinas de Ataliar en lo taras.'],
  motto: ['和平是通过理解建立的。', 'Kompral forga al kalmal.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['拉尔斯', 'Lars'], ['两国无外交关系。阿特利尔不承认该国持有的核武器，并维持全面制裁。', 'Ni un keltal. Ataliar ni kruve al bomras de Lars.']],
    [['战争责任', 'Kulpal de belgal'], ['就 2083 年至 2088 年对外战争造成的损害，与受害国商谈赔偿与归还。', 'Vira kasta parlo ko al taras ke kavo perda en al belgal.']],
    [['联合沃尔', 'Konkeltal de Vol'], ['恢复在联合沃尔各常设机构中的正常活动。', 'Vira kasta retrava vi Konkeltal de Vol.']] ] },
  box: { n: ['在国外遇到危险', 'Urgental en lo tara'], x: ['联系最近的阿特利尔使领馆。没有使领馆的，拨打 01 2092 0000。', 'Klamo 01 2092 0000.'], s: 'help' },
  groups: [[['出国', 'Vi lo taras'], ['travel', 'help', 'auth']], [['来阿特利尔', 'Vi Ataliar'], ['visa', 'tax']]],
  services: {
    travel: { n: ['各国旅行建议', 'Travla en lo taras'], x: ['按国家列出', 'Al taras'], live: (c) => `<div class="sc"><table><thead><tr><th scope="col">${c.plain(['国家', 'Tara'])}</th><th scope="col">${c.plain(['建议', 'Parlal'])}</th></tr></thead><tbody>${LAND.map(([z, a, l, x]) => `<tr><th scope="row">${c.plain([z, a])}</th><td>${l > 1 ? `<b class="l${l}">${c.plain(LV[l])}</b>` : c.plain(LV[l])}${x ? `<br>${c.bi(x)}` : ''}</td></tr>`).join('')}</tbody></table></div>`, b: [['p', ['本表说明本部对安全状况的判断，不构成法律禁令。前往"禁止前往"国家的公民，本部可能无法提供协助。', 'Ta esta al parlal de vira. Si ena trava vi un tara "Nova trava", vira porva ni povu korda ena.']]] },
    help: { n: ['领事协助', 'Salvakorda en lo tara'], x: ['被捕、伤病、证件遗失', 'Si ena avra dormav o perda'], b: [
      ['k', { who: ['在国外的阿特利尔公民', 'Al kinas de Ataliar en lo taras'], fee: ['协助免费；旅费、医疗费和律师费由本人承担', 'Sina kosta. Travla ko medikor: tev pagal'], time: ['全天受理，假期设临时值班', 'Ankana ko nokra'], at: ['阿特利尔使领馆；本部 01 2092 0000', '01 2092 0000'] }],
      ['h', ['使领馆可以', 'Vira povu']], ['l', [['要求探视被羁押的公民，并通知其家属。', 'Vira povu miri ena, ko parlo vi tev dorva.'], ['签发临时旅行证件。', 'Vira povu dovo un pasatorma lev.'], ['提供当地医师、律师和翻译名单。', 'Vira povu namro medikors.']]],
      ['h', ['使领馆不可以', 'Vira ni povu']], ['l', [['干预外国的司法程序。', 'Nordaro al tribunal de lo tara.'], ['代为支付债务或罚款。', 'Dovo pagal.']]]] },
    auth: { n: ['文书认证', 'Verdal de torma'], x: ['供在国外使用的文件', 'Por lo taras'], b: [['k', { who: ['需在国外使用阿特利尔文书的个人与法人', 'Al kinas ko merkorpas'], doc: ['文书原件、身份证件', 'Al torma ko tev torma de kinal'], fee: ['每份 15 镑', '15 pagals'], time: ['5 日；邮寄申请 13 日', '5 kanas'], at: ['本部认证处，枫叶路', 'Ta ofra'] }], ['p', ['阿特利尔邮政的邮戳在国际上常被用作时间凭证，但不能代替本项认证。', 'Un skrimo ni esta un verdal.']]] },
    visa: { n: ['签证', 'Entratorma'], x: ['外国公民入境', 'Por al kinas de lo taras'], b: [['k', { who: ['拟进入阿特利尔的外国公民。拉尔斯公民的申请暂停受理', 'Al kinas de lo taras. Lars: ni'], doc: ['护照、行程；进入荒野的，附路线和通讯设备说明', 'Pasatorma ko al vera'], fee: ['60 镑，旅游税另计', '60 pagals, ko al pagal de travla'], time: ['26 日', '26 kanas'], at: ['阿特利尔使领馆', 'Al ofra de Ataliar'] }], ['a', ['填写签证申请', 'Skrida al torma'], 'visa-application.html']] },
    tax: { n: ['旅游税', 'Pagal de travla'], x: ['缴纳与用途', 'Kvelo'], b: [['p', ['阿特利尔对外国旅客征收旅游税，用于荒野救援、环境维护和小城市的接待支出。', 'Al pagal de travla servo al salvakorda en vildra ko al tara.']], ['p', ['旅游税在入境时一次缴纳，不予退还。', 'Ena dovo al pagal ven ena entra. Vira ni re-dovo.']], ['p', ['阿特利尔政府不设旅游推广机构，也不委托任何公司招揽游客。', 'Al goverkorpa ni klamo travlors.']]] },
  },
  live: () => [[['禁止前往', 'Nova trava'], [LAND.filter((x) => x[2] === 3).map((x) => x[0]).join('、'), LAND.filter((x) => x[2] === 3).map((x) => x[1]).join(', ')], 'travel'], [['非必要不前往', 'Meno trava'], [LAND.filter((x) => x[2] === 2).map((x) => x[0]).join('、'), LAND.filter((x) => x[2] === 2).map((x) => x[1]).join(', ')], 'travel'], [['普通签证', 'Entratorma'], ['26 日', '26 kanas'], 'visa']],
  people: [[['外事与外交部长', 'Goveron de Eksal'], ['安格亚特·米洛斯', 'Angeat Milos']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['驻外使领馆', 'Ofras en lo taras'], ['领事司', 'Ofra de salvakorda'], ['条约司', 'Keltal']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse'], ['领事协助 01 2092 0000', '01 2092 0000']],
};
