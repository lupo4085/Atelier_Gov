// 阿特利尔邮政编码。邮政、电力、保健署、交通局共用这一份。
// 格式仿英国：外码（邮区两个字母 + 投递区号）空格 内码（扇区一位数字 + 单元两个字母），如 SY12 4KR。
// 投递区 1–29 在城镇里，30 以上是荒野。只有长期聚集地才有邮编。
// 城镇的投递区由城市数据推算；荒野投递点等人工内容写在 gov/data/postcodes.json，由后台维护，覆盖推算结果。
// 西部 16、中部高原 13（温尔斯特省在高原）、东部 13
export const AREA = {
  SY: '叙拉古特别行政区', SK: '叙拉古省', TM: '特米尔省', BL: '博落格省', EL: '埃尔登省', GL: '格洛博省', TH: '特雷尔汗省', VM: '维尔米斯省', KS: '科尔斯泰省', AS: '安瑟尔姆省', HV: '哈尔沃恩省', NK: '诺尔克雷斯特省', FD: '法尔德里斯省', OL: '奥尔姆斯泰省', WD: '温德拉斯省', LK: '吕斯科恩省',
  WN: '温尔斯特省', VK: '维尔斯克省', HN: '赫尔弗恩省', TD: '斯隆达克省', GH: '格里姆霍尔德省', KD: '卡尔德伦省', IM: '伊斯克莫省', SV: '斯坦瓦尔德省', DF: '杜恩菲尔省', TS: '托尔斯克省', AV: '阿尔弗雷克省', BH: '布伦霍尔特省', FV: '弗罗斯特韦尔省',
  HK: '赫恩凯斯省', AK: '安可米省', CH: '切尔省', DK: '德拉斯科夫省', MC: '米尔凯恩斯省', SN: '萨尔森省', VH: '沃克哈尔德省', RD: '雷德斯克省', AT: '安特洛姆省', KV: '克雷沃斯特省', TK: '图尔梅克省', OV: '奥斯特瓦恩省', MK: '穆恩斯科格省',
};
// 各邮区所在省的阿特利尔语名（邮政、公共假期等共用）
export const AREA_AT = { 叙拉古特别行政区: 'Syrakuse', 叙拉古省: 'Syrakuse', 特米尔省: 'Temir', 博落格省: 'Bolokg', 埃尔登省: 'Elton', 格洛博省: 'Globo', 特雷尔汗省: 'Trelhan', 维尔米斯省: 'Velmirs', 科尔斯泰省: 'Korstead', 安瑟尔姆省: 'Anselm', 哈尔沃恩省: 'Halvorn', 诺尔克雷斯特省: 'Nolkrest', 法尔德里斯省: 'Faldris', 奥尔姆斯泰省: 'Olmstead', 温德拉斯省: 'Windrath', 吕斯科恩省: 'Lyskern', 温尔斯特省: 'Wennerster', 维尔斯克省: 'Vilsk', 赫尔弗恩省: 'Helvurn', 斯隆达克省: 'Throndak', 格里姆霍尔德省: 'Grimhold', 卡尔德伦省: 'Kaldren', 伊斯克莫省: 'Iskmor', 斯坦瓦尔德省: 'Stenvald', 杜恩菲尔省: 'Durnfel', 托尔斯克省: 'Torsk', 阿尔弗雷克省: 'Alvrek', 布伦霍尔特省: 'Brenholt', 弗罗斯特韦尔省: 'Frostvell', 赫恩凯斯省: 'Hernskeis', 安可米省: 'Ankomi', 切尔省: 'Chelm', 德拉斯科夫省: 'Draskov', 米尔凯恩斯省: 'Milcairns', 萨尔森省: 'Salthen', 沃克哈尔德省: 'Vorkhald', 雷德斯克省: 'Redsk', 安特洛姆省: 'Antrolm', 克雷沃斯特省: 'Krevost', 图尔梅克省: 'Tulmek', 奥斯特瓦恩省: 'Ostvarn', 穆恩斯科格省: 'Murnskog' };
const UNIT = 'ABDEFGHJKLNPQRSTUWXYZ';
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const units = (out, sector) => { const o = []; for (const a of UNIT) for (const b of UNIT) if (hash('v3' + out + sector + a + b) % 7 < 2) o.push(a + b); return o; };

// B：气象厅的 base.json；extra：后台维护的 postcodes.json
export function build(B, extra = {}) {
  const code = Object.fromEntries(Object.entries(AREA).map(([k, v]) => [v, k])), D = new Map(), T = new Map(), byArea = {};
  const KEY = ['叙拉古', '埃尔登', '温尔斯特', '切尔', '米斯特', '安可米', '米尔凯恩斯', '图尔梅克', '格洛博', '赫恩凯斯', '博落格', '维尔斯克'];
  for (const [prov, a] of Object.entries(code)) {
    const towns = B.c.map((c, i) => i).filter((i) => B.c[i][2] === prov).sort((x, y) => rank(B, y) - rank(B, x));
    const want = towns.map((i) => B.c[i][0] === '叙拉古' ? 28 : KEY.includes(B.c[i][0]) ? 6 : B.c[i][2] === B.c[i][0] + '省' || B.c[i][7] ? 4 : 2);
    while (want.reduce((p, q) => p + q, 0) > 29) { let k = 1; for (let j = 2; j < want.length; j++) if (want[j] >= want[k]) k = j; if (want[k] > 1) want[k]--; else want[0]--; }
    let n = 1; byArea[a] = [];
    towns.forEach((i, k) => { const ds = []; for (let j = 0; j < want[k]; j++, n++) { const d = { out: a + n, a, n, town: i, sectors: want[k] >= 6 ? 9 : want[k] >= 4 ? 6 : 4 }; D.set(d.out, d); ds.push(d.out); byArea[a].push(d.out); } T.set(i, ds); });
    const wild = 2 + Math.floor(towns.length / 3);
    for (let j = 0; j < wild; j++) { const d = { out: a + (30 + j), a, n: 30 + j, wild: 1, town: towns[j % towns.length], sectors: 3 }; D.set(d.out, d); byArea[a].push(d.out); }
  }
  // 后台加的荒野投递点与改名
  for (const p of extra.points || []) { const d = D.get(p.out); if (d) (d.points ||= []).push(p); }
  return { D, T, byArea, extra };
}
function rank(B, i) { const c = B.c[i]; return (c[0] === '叙拉古') * 9 + (c[2] === c[0] + '省') * 4 + (c[7] ? 2 : 0); }

export const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
// 解析：完整邮编或只有外码。返回 { out, d, sector, unit, ok, why }
export function parse(P, s) {
  const x = norm(s), m = x.match(/^([A-Z]{2})(\d{1,2})(?:(\d)([A-Z]{2}))?$/);
  if (!m) return { ok: 0, why: 'format' };
  const out = m[1] + (+m[2]), d = P.D.get(out);
  if (!AREA[m[1]]) return { ok: 0, why: 'area' };
  if (!d) return { ok: 0, why: 'district', out };
  if (!m[3]) return { ok: 1, out, d, partial: 1 };
  const sector = +m[3], unit = m[4];
  if (sector < 1 || sector > d.sectors) return { ok: 0, why: 'sector', out, d };
  const pt = d.points?.find((p) => p.in === sector + unit);
  if (!pt && !units(out, sector).includes(unit)) return { ok: 0, why: 'unit', out, d };
  return { ok: 1, out, d, sector, unit, pt, full: `${out} ${sector}${unit}` };
}
// 某个投递区的一个示例邮编
export const sample = (d) => { const s = 1 + (hash(d.out) % d.sectors); return `${d.out} ${s}${units(d.out, s)[0]}`; };
