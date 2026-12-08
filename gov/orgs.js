// 政府机构。名称以公文印章为准；l 是目前可用的页面。
const C = 'Centeral_Gov_service/', O = 'Outside_Gov_service/';
export const COUNCIL = { id: 'gover', n: ['行政院', 'Goverkonsil'], x: ['七名委员共同组成，地位平等，集体作出决定。枫叶路 01 号。', 'Nor goverons, egal, dekra en un. Foliastrada 01.'], l: [[['联邦公报', 'Folia Leksik'], 'gazette.html']] };
export const SEVEN = [
  { id: 'siv', n: ['内政与司法部', 'Sivilanordofra'], x: ['户籍、边境、治安与法律事务。', 'Al kinas, al murgas, kordal ko nordal.'], l: [[['内政', 'Kinas ko kordal'], C + 'homeoffice.html'], [['应急', 'Urgental'], C + 'emergency-management.html']] },
  { id: 'eks', n: ['外事与外交部', 'Eksalofra'], x: ['与各国往来，保护在国外的公民。', 'Keltal ko lo taras, ko kordal de kinas en lo taras.'], l: [[['外交', 'Keltal'], C + 'foreign_office.html'], [['旅行建议', 'Travla en lo taras'], 'gov_Notice/travel.html'], [['签证', 'Entratorma'], 'visa-application.html']] },
  { id: 'def', h: 'defence.html', n: ['国防部', 'Defralofra'], x: ['四军，守卫疆土。枫叶路 03 号。', 'Kes armadas. Kordal de tara. Foliastrada 03.'], l: [[['四军', 'Al kes armadas'], 'defence.html?s=four'], [['征兵考试', 'Vokral de armada'], 'defence.html?s=exam'], [['求救桩', 'Klamal en pelga'], 'defence.html?s=beacon']] },
  { id: 'fis', n: ['财政、劳动与经济部', 'Fiskobramerkatofra'], x: ['税收、预算、就业与贸易。', 'Fiskal, obra ko merkatal.'], l: [[['财政', 'Fiskal'], C + 'ministry-of-finance.html'], [['商业与税务', 'Merkatal ko fiskal'], 'service-business.html']] },
  { id: 'for', n: ['能源、工业与基础设施部', 'Forsafondralofra'], x: ['电、热、道路、工厂与邮政。', 'Elektro, krasal, veras, fabridas ko skrimos.'], l: [[['能源', 'Forsa'], C + 'energy.html'], [['工业', 'Fabrida'], C + 'ministry-of-industry.html'], [['联邦交通局', 'Travofra'], 'transport/index.html']] },
  { id: 'ens', n: ['教育与科学部', 'Enstrareskofra'], x: ['学校、大学与研究。', 'Skolras, universals ko reskal.'], l: [[['教育', 'Enstral'], C + 'ministry-of-education.html'], [['科学', 'Reskal'], C + 'ministry-of-science.html'], [['大学招生', 'Vi universal'], O + 'universities-admissions.html']] },
  { id: 'sal', n: ['卫生、农业与环境部', 'Salvagriktarelofra'], x: ['医疗、粮食与荒野。', 'Medikal, grana ko pelga.'], l: [[['国民保健署', 'Medikalofra'], C + 'NHS.html'], [['农业', 'Agriko'], C + 'ministry-of-agriculture.html'], [['自然资源', 'Tarel'], C + 'ministry-of-natural-resources.html']] },
];
export const AGENCY = [
  { n: ['国家气象厅', 'Meteorofra'], x: ['天气、预警、地震与潮汐。', 'Seiral, preklamals, tremtara ko tidra.'], h: 'weather/index.html' },
  { n: ['国家天文台', 'Astrolofra'], x: ['观测与标准时。', 'Esiras ko kara.'], h: C + 'NOA.html' },
  { n: ['国家统计办公室', 'Numerofra'], x: ['人口、经济与社会数据。', 'Numras de kinas ko de merkatal.'], h: C + 'national-statistics.html' },
];
// 不归行政院管
export const FREE = [
  { n: ['国家议会', 'Parlamkamra'], x: ['民议院与参议院。', 'Vokalkamra ko Keltkamra.'], h: C + 'parliament.html' },
  { n: ['最高法院', 'Supratribunal'], x: ['最高司法机关。', 'Al tribunal supra.'], h: C + 'justice-supreme-court.html' },
  { n: ['宪法法庭', 'Konstitribunal'], x: ['审查一切违反基本法的行为。', 'Al kordor de Konstital.'], h: C + 'justice-supreme-court.html' },
  { n: ['透明政府办公室', 'Transpalofra'], x: ['监督政府公开信息。', 'Transpal de gover.'], h: C + 'transparency-ethics.html' },
  { n: ['国家监察委员会', 'Inspektkonsil'], x: ['监督公务员。', 'Al miridor de servons.'] },
  { n: ['国家审计署', 'Auditofra'], x: ['审查公共资金。', 'Al miridor de fiskal.'] },
  { n: ['中央银行', 'Banka de Ataliar'], x: ['发行阿特利尔镑。', 'Al pagal de Ataliar.'], h: 'Bank_of_Atelier/bank-of-atelier.html' },
];
export const FIRM = [
  { n: ['阿特利尔国家铁路', 'Fernikvera de Ataliar'], x: ['独立运营的铁路公司。', 'Un kompania librik.'], h: 'rail/index.html' },
  { n: ['国家电力公司', 'Elektral de Ataliar'], x: ['发电与输电。', 'Elektro.'], h: O + 'national-power-company.html' },
  { n: ['叙拉古市议会', 'Konsil de Syrakuse'], x: ['首都的地方政府。', 'Al konsil de urba.'], h: 'local_gov/localgov.html' },
];
