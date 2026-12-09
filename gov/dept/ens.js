// 教育与科学部。红色预警停课，橙色预警推迟到校
const vac = (a) => (a.m === 12 && a.d >= 18) || (a.m === 1 && a.d <= 5);
const list = (c, l) => [...new Set(c.warn(c.now.day, l).filter((w) => l === 4 || w.l === 3).flatMap((w) => w.pr))];
export default {
  id: 'ens', href: 'education.html', color: '#006435', dark: '#00472a',
  lead: ['本部主管学校教育、高等教育的公共经费和科学研究政策。大学与研究机构依法自治，本部不干预其学术事务。', 'Ta ofra servo al skolras, al universals ko al reskal. Al universals esta librik.'],
  motto: ['怀疑是智慧的根基。', 'Dubrante esta al rema de komprete.'],
  ops: { n: ['重点工作', 'Obra primik'], l: [
    [['教材更换', 'Tormas rezik'], ['停用兰德政府时期的历史与公民教材，新教材由各大学独立编写。', 'Al tormas de nalgov ni servo. Al universals skrida al rezik.']],
    [['校舍修复', 'Skolras brisit'], ['修复叙拉古等地在内战中受损的校舍。', 'Vira re-forga al skolras.']],
    [['科研伦理', 'Nordal de reskal'], ['重新审查旧政权批准的全部涉人研究。', 'Vira re-miri al reskal de nalgov.']] ] },
  box: { n: ['恶劣天气停课', 'Skolras en torva'], x: ['红色预警一律停课，家长不必等待学校通知。', 'En preklamal ruda, al skolras silve.'], s: 'close' },
  groups: [[['学校', 'Skolras'], ['close', 'path', 'care']], [['大学与研究', 'Universals ko reskal'], ['uni', 'eth', 'free']]],
  services: {
    close: { n: ['停课公告', 'Skolras silve'], x: ['按省，每日更新', 'Al kantras takana'], live: (c) => { const r = list(c, 4), o = list(c, 3).filter((p) => !r.includes(p)), a = c.E.dayToDate(c.now.day), row = (t, l) => `<tr><th scope="row">${c.plain(t)}</th><td>${l.length ? c.plain([l.join('、'), l.map(c.prov).join(', ')]) : c.plain(['无', 'Ni un'])}</td></tr>`; return vac(a) ? `<p><b>${c.bi(['全国学校放假。', 'Al skolras avra festa.'])}</b></p>` : `<div class="sc"><table><thead><tr><th scope="col">${c.plain(c.date(a))}</th><th scope="col">${c.plain(['省份', 'Kantras'])}</th></tr></thead><tbody>${row(['停课', 'Silve'], r)}${row(['推迟两小时到校，校车停运', 'Posta dov kaoras'], o)}</tbody></table></div>`; }, b: [['p', ['气象厅发布红色预警的省份，中小学和托儿所自动停课；发布橙色预警的省份推迟到校，是否停课由校长决定。', 'Ruda: al skolras silve. Orva: al skolras venra posta.']], ['p', ['停课期间，学校应当为无人照看的学生留一间有供暖的教室。', 'Un kamra ko termoservo devu perma por al avikas.']]] },
    path: { n: ['就学阶段', 'Al vera de skolra'], x: ['从托儿所到大学', 'De avika vi universal'], b: [['l', [['托儿所：由家庭与托儿所共同承担，自愿入读。', 'Nolkas ko avikas: en mela ko en skolra lev.'], ['小学：引导式学习，不举行排名考试。', 'Skolra primik: al avikas miri ko kverido.'], ['中学：后期系统训练批判性思维，并选择去向。', 'Skolra dovima: olu enstro dubrante.'], ['中学以后：研究型大学、技术性大学或专业性大学，由学生自行申请。', 'Posta: un universal de reskal, de mek o de obra.']]], ['p', ['中小学教育免费，包括午餐和教材。', 'Al skolras esta sina kosta.']], ['k', { who: ['适龄儿童，不论国籍', 'Al avikas'], doc: ['出生证明、住址证明', 'Torma de naksal ko de mela'], fee: ['免费', 'Sina kosta'], time: ['入学前一学期登记', 'Ante al skolra'], at: ['市议会教育处', 'Al konsil de urba'] }]] },
    care: { n: ['战争遗孤与心理支持', 'Salvakorda de avikas'], x: ['助学与辅导', 'Posta al belgal'], b: [['k', { who: ['在战争、镇压或革命中失去父母的学生', 'Al avikas sina mana o para'], doc: ['监护人身份证件；死亡证明不是必需的', 'Torma de gardor'], fee: ['免费', 'Sina kosta'], time: ['13 日内答复，可以追溯至 AG 2092 年 12 月', '13 kanas'], at: ['所在学校', 'Al skolra'] }], ['p', ['各校设辅导员。学生可以直接求助，无须家长同意。', 'Al avika povu parlo sola.']]] },
    uni: { n: ['申请大学', 'Vi universal'], x: ['面谈与申请程序', 'Parlal'], b: [['p', ['阿特利尔不举行全国统一的大学入学考试。各大学以面谈决定录取，录取标准由大学自行规定。', 'Ni un provanta esta por al soma. Al universal parlo ko ena.']], ['o', [['向拟申请的大学寄送申请书和中学记录。', 'Skrida vi al universal.'], ['参加面谈。面谈会要求申请人说明自己不知道什么。', 'Parlo. Olu kiru kverido kve ena ni sable.'], ['大学与申请人均可在面谈后退出。', 'Posta, al dov povu parlo ni.'], ['录取通知由阿特利尔邮政寄达。', 'Al skrimos dovo al respal.']]]] },
    eth: { n: ['科研伦理审查', 'Nordal de reskal'], x: ['涉及人体的研究', 'Reskal su kinas'], b: [['k', { who: ['涉及人体、人体组织或个人数据的研究', 'Al reskrors'], doc: ['研究方案、受试者知情同意书', 'Al torma de reskal'], fee: ['免费', 'Sina kosta'], time: ['52 日', '52 kanas'], at: ['所在大学伦理委员会初审，本部复核', 'Al universal, posta ta ofra'] }], ['p', ['旧政权颁发的研究许可全部作废，继续使用其数据的，须重新审查。', 'Al tormas de nalgov ni servo.']], ['p', ['强制性神经改造和生物武器研究永久禁止，不接受申请。', 'Reskal su nerva esta proibit sina volal.']]] },
    free: { n: ['报告对学术的干预', 'Librante de reskal'], x: ['独立受理', 'Si un kina nordaro al reskal'], b: [['k', { who: ['被要求修改数据、压制发表或因研究受到报复的人', 'Al reskrors'], doc: ['经过说明；有书面证据的附上', 'Parlo kve'], fee: ['免费', 'Sina kosta'], time: ['5 日内受理', '5 kanas'], at: ['国家监察委员会。涉及本部官员的，同样由其受理', 'Inspektkonsil'] }]] },
  },
  live: (c) => { const a = c.E.dayToDate(c.now.day), r = list(c, 4), o = list(c, 3).filter((p) => !r.includes(p)); return [[['学校', 'Skolras'], vac(a) ? ['放假', 'Festa'] : r.length ? [`停课：${r.slice(0, 3).join('、')}`, `Silve: ${r.slice(0, 3).map(c.prov).join(', ')}`] : ['没有停课', 'Klara'], 'close'], ...(!vac(a) && o.length ? [[['推迟到校', 'Posta dov kaoras'], [o.slice(0, 3).join('、'), o.slice(0, 3).map(c.prov).join(', ')], 'close']] : [])]; },
  people: [[['教育与科学部长', 'Goveron de Enstraresk']], [['常任秘书', 'Servon supra']], [['副常任秘书', 'Servon dovima']]],
  bodies: [['国家学术委员会', 'Konsil de reskal'], ['阿特利尔语委员会', 'Parlal-Skrimal Konsil'], ['国家天文台', 'Astrolofra', 'Centeral_Gov_service/NOA.html']],
  addr: [['叙拉古，枫叶路', 'Foliastrada, Syrakuse']],
};
