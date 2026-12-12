// 政府机构。名称以公文印章为准；l 是目前可用的页面。
const C = 'Centeral_Gov_service/', O = 'Outside_Gov_service/';
export const COUNCIL = { id: 'gover', n: ['行政院', 'Goverkonsil'], x: ['七名委员共同组成，地位平等，集体作出决定。枫叶路 01 号。', 'Nor goverons, egal en sev nordal, esta al Goverkonsil, ko dekra en un. Foliastrada 01.'], l: [[['联邦公报', 'Folia Leksik'], 'gazette.html']] };
export const SEVEN = [
  { id: 'siv', h: 'home-affairs.html', n: ['内政与司法部', 'Sivilanordofra'], x: ['户籍、边境、治安与法律事务。', 'Al kinas, al limras, sekurte ko nordal.'], l: [[['户籍登记', 'Kinal'], 'home-affairs.html?s=civil'], [['护照', 'Pasatorma'], 'home-affairs.html?s=pass'], [['应急准备', 'Urgental'], 'home-affairs.html?s=prep']] },
  { id: 'eks', h: 'foreign-affairs.html', n: ['外事与外交部', 'Eksalofra'], x: ['与各国往来，保护在国外的公民。', 'Keltal ko lo taras, ko korda al kinas en lo taras.'], l: [[['旅行建议', 'Travla en lo taras'], 'foreign-affairs.html?s=travel'], [['领事协助', 'Salvakorda en lo taras'], 'foreign-affairs.html?s=help'], [['签证', 'Entratorma'], 'foreign-affairs.html?s=visa']] },
  { id: 'def', h: 'defence.html', n: ['国防部', 'Defralofra'], x: ['四军，守卫疆土。枫叶路 03 号。', 'Kes armadas. Defra de tara. Foliastrada 03.'], l: [[['四军', 'Al kes armadas'], 'defence.html?s=four'], [['征兵考试', 'Vokral de armada'], 'defence.html?s=exam'], [['求救桩', 'Klamal en vildra'], 'defence.html?s=beacon']] },
  { id: 'fis', h: 'economy.html', n: ['财政、劳动与经济部', 'Fiskobramerkatofra'], x: ['税收、预算、就业与贸易。', 'Fiskal, obra ko merkatal.'], l: [[['报税', 'Fiskalkolval'], 'economy.html?s=tax'], [['基本生活保障', 'Vivral'], 'economy.html?s=base'], [['劳动权利', 'Obra'], 'economy.html?s=work']] },
  { id: 'for', h: 'infrastructure.html', n: ['能源、工业与基础设施部', 'Forsafondralofra'], x: ['电、热、道路、工厂与邮政。', 'Elektro, termoservo, veras, fabridas ko skrimos.'], l: [[['供热负荷', 'Termoservo'], 'infrastructure.html?s=load'], [['邮政', 'Skrimos'], 'infrastructure.html?s=post'], [['联邦交通局', 'Travofra'], 'transport/index.html']] },
  { id: 'ens', h: 'education.html', n: ['教育与科学部', 'Enstrareskofra'], x: ['学校、大学与研究。', 'Skolras, universals ko reskal.'], l: [[['停课公告', 'Skolras'], 'education.html?s=close'], [['申请大学', 'Vi universal'], 'education.html?s=uni']] },
  { id: 'sal', h: 'health.html', n: ['卫生、农业与环境部', 'Salvagriktarelofra'], x: ['医疗、粮食与荒野。', 'Medikal, grana ko vildra.'], l: [[['琥珀线', 'Al vera orva'], 'health.html?s=amber'], [['食品检查', 'Gara'], 'health.html?s=food'], [['进入荒野', 'Vildra'], 'health.html?s=wild']] },
];
export const AGENCY = [
  { n: ['国家气象厅', 'Meteorofra'], x: ['天气、预警、地震与潮汐。', 'Seiral, preklamals, tremtara ko tidra.'], h: 'weather/index.html' },
  { n: ['联邦交通局', 'Travofra'], x: ['公路、路况、封路与冬季出行。', 'Al veras, al veras takara, al veras klosa ko al travla en froma.'], h: 'transport/index.html' },
  { n: ['国家天文台', 'Astrolofra'], x: ['观测与标准时。', 'Al miral de al esiras, ko al kara egal de Ataliar.'], h: C + 'NOA.html' },
  { n: ['国家统计办公室', 'Numerofra'], x: ['人口、经济与社会数据，依法独立发布。', 'Numras de kinas ko de merkatal; olu publiko librik de al Goverkorpa.'], h: 'stats/index.html' },
];
// 不归行政院管
export const FREE = [
  { n: ['国家议会', 'Parlamkamra'], x: ['民议院与参议院。', 'Vokalkamra ko Keltkamra.'], h: C + 'parliament.html' },
  { n: ['最高法院', 'Supratribunal'], x: ['最高司法机关。', 'Al tribunal supra.'], h: C + 'justice-supreme-court.html' },
  { n: ['宪法法庭', 'Konstittribunal'], x: ['审查一切违反基本法的行为。', 'Olu reviza al soma kve brisa al Konstital.'], h: C + 'justice-supreme-court.html' },
  { n: ['透明政府办公室', 'Transpalofra'], x: ['监督政府公开信息。', 'Transpal de goverkorpa.'], h: C + 'transparency-ethics.html' },
  { n: ['国家监察委员会', 'Inspektkonsil'], x: ['监督公务员。', 'Al inspektor de servons.'] },
  { n: ['国家审计署', 'Auditofra'], x: ['审查公共资金。', 'Al inspektor de fiskal.'] },
  { n: ['阿特利尔国家银行', 'Trezora de Ataliar'], x: ['中央银行，发行阿特利尔镑，依法独立于联邦政府。', 'Al trezora supra de Ataliar; olu publiko al pagalfolias, ko olu esta librik de al Goverkorpa.'], h: 'bank/index.html' },
];
export const FIRM = [
  { n: ['阿特利尔国家铁路', 'Fernikvera de Ataliar'], x: ['独立运营的铁路公司。', 'Un merkorpa de fernikvera librik.'], h: 'rail/index.html' },
  { n: ['阿特利尔邮政', 'Skrimos de Ataliar'], x: ['信件、包裹与法定专递。公营法定公司。', 'Skrimos, skrimkargras ko al leksskrimos. Un merkorpa publikal de leksmo.'], h: 'post/index.html' },
  { n: ['国家电力公司', 'Elektral de Ataliar'], x: ['发电、输电与配电。公营法定公司。', 'Olu forga al elektro, fara olu trava tra al elektral, ko dovo olu vi al melas. Un merkorpa publikal de leksmo.'], h: 'power/index.html' },
  { n: ['叙拉古市议会', 'Konsil de Syrakuse'], x: ['首都的地方政府。', 'Al goverkorpa de al urba primik de Ataliar.'], h: 'local_gov/localgov.html' },
];
