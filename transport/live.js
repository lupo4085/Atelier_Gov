// 交通局的实时情况。按沃尔时间推算，所有人看到同样的事故、施工和除雪车。
const tri = (x) => { x = ((x % 2) + 2) % 2; return x < 1 ? x : 2 - x; };
const K1 = { 打滑: ['车辆打滑，占用一条车道', 'Un motral kavo trava su grima'], 侧翻: ['货车被风吹翻，正在吊离', 'Al verna kavo fara un motral falda'], 追尾: ['雾中追尾，缓慢通行', 'Trumbal en nebra. Trava lev'], 抛锚: ['车辆抛锚，停在路肩', 'Un motral brisit'], 动物: ['鹿群正在过路，请停车等待', 'Kervos kesta trava tra al vera. Merka'], 走神: ['司机看风景走神，驶出路面', 'Al motron kavo miri al gorkas, ni al vera'], 散落: ['货物散落，正在清理', 'Kargra kavo falda su al vera'], 极光: ['有人停在路边看极光，请减速', 'Kinas kesta miri al lumva de norka. Trava lev'] };
export const CRASH = { 打滑: 2, 侧翻: 3, 追尾: 2, 抛锚: 1, 动物: 1, 走神: 2, 散落: 2, 极光: 1 };
export function incidents(E, N, B, t, lv, kp, magLat, dark) { // 正在发生的
  const o = [];
  for (let d = Math.floor(t) - 1; d <= t; d++) {
    const r = E.rng(d * 4391 + 211);
    for (let i = 0; i < 80; i++) {
      const c = [0, 1, 2].map(() => Math.floor(r() * N.ED.length)), k = c.reduce((a, b) => lv[b].l > lv[a].l && lv[b].l < 3 ? b : a), u = .12 + .76 * r(), t0 = d + r(), len = (1 + 4 * r()) / 28, x = r(), y = r();
      if (t < t0 || t > t0 + len || lv[k].l === 3 || y > .45 + .2 * lv[k].l) continue;
      const p = N.at(k, u), w = lv[k].why; let ty = /雪|冰/.test(w) && x < .6 ? '打滑' : w === '横风' && x < .6 ? '侧翻' : w === '大雾' && x < .6 ? '追尾' : ['抛锚', '动物', '走神', '散落'][Math.floor(x * 3.99)];
      const lon = p[0] * .06783361 - 164.18852782, la = 82.12638632 - .06784792 * p[1];
      if (kp >= 4.5 && dark(la) && magLat(lon, la) > 63 - 2 * kp && x > .5) ty = '极光';
      else if (ty === '走神' && dark(la)) ty = '抛锚';
      o.push({ id: `i${d}-${i}`, type: 'inc', k, u, x: p[0], y: p[1], ty, l: CRASH[ty], text: K1[ty], t0, t1: t0 + len });
    }
  }
  return o;
}
const WORKS = [['修复战时损坏的桥墩', 'Vira re-forga un ponta brisit de al belgal'], ['重铺路面', 'Vira re-forga al vera'], ['加固山体护坡', 'Vira fortra al gorka'], ['扩建环岛', 'Vira forga un serklavera mora gorkik'], ['检修求救桩', 'Vira miri al klameks'], ['修建野生动物通道', 'Vira forga un ponta por al kervos']];
export function works(E, N, B, day) {
  const o = [];
  for (let p = Math.floor(day / 26) - 1; p <= Math.floor(day / 26); p++) { const r = E.rng(p * 577 + 91); for (let i = 0; i < 9; i++) { const k = Math.floor(r() * N.ED.length), u = .2 + .6 * r(), d0 = p * 26 + Math.floor(r() * 24), d1 = d0 + 4 + Math.floor(r() * 18), w = Math.floor(r() * WORKS.length); if (day < d0 || day > d1 || N.n(k).length > 3) continue; const q = N.at(k, u); o.push({ id: `w${p}-${i}`, type: 'work', k, u, x: q[0], y: q[1], l: 1, text: WORKS[w], d0, d1 }); } }
  return o;
}
// 圣火从温尔斯特大教堂出发，12 月 18 日以前送到各城
export function relay(E, N, B, t) {
  const a = E.dayToDate(Math.floor(t)), s = E.dateToDay(a.y, 11, 13), z = E.dateToDay(a.y, 12, 17), f = (t - s) / (z - s);
  if (f < 0 || f > 1) return [];
  const we = B.c.findIndex((c) => c[0] === '温尔斯特'), o = [];
  for (const r of N.RN) if (r.n[0] === 'M' && r.n.length === 2 && (r.o[0] === we || r.o[r.o.length - 1] === we)) { const rev = r.o[0] !== we, ks = rev ? [...r.k].reverse() : r.k; let cur = we, left = f * r.km; for (const k of ks) { const e = N.ED[k], nx = e[0] === cur ? e[1] : e[0]; if (left <= e[4]) { const v = left / e[4], u = e[0] === cur ? v : 1 - v, q = N.at(k, u); o.push({ id: 'r' + r.n, type: 'relay', k, u, x: q[0], y: q[1], l: 0, a: cur, b: nx, text: ['圣火传递队伍在路上，请慢行，保持距离', 'Al fogra ankora kesta trava. Trava lev'] }); break; } left -= e[4]; cur = nx; } }
  return o;
}
// 除雪车的名字由全国小学生投票选出
export const PLOUGH = [['铲平天下', 'Volta Klara'], ['雪中送盐', 'Salma en Nivra'], ['月夜黑铲', 'Noka en Nokra'], ['盐值很高', 'Supra Salma'], ['撒盐不眨眼', 'Salma Sina Norma'], ['一铲永逸', 'Un Kara Sola'], ['寒铲上将', 'Generor Froma'], ['铲山甲', 'Gorkagaror'], ['雪糕终结者', 'Nivragaror'], ['今晚不下班', 'Ni Norma'], ['盐之有理', 'Salma Esta Verdate'], ['大道至铲', 'Vera ko Verdate'], ['无所不铲', 'Al Soma'], ['铲风破浪', 'Verna ko Vera'], ['冰释前嫌', 'Grima Solvit'], ['尾巴冻住了', 'Kauda Froma'], ['脚垫守护者', 'Grifakordor'], ['此路是我铲', 'Miv Vera'], ['铲后恢复', 'Revera'], ['盐多必得', 'Mora Salma'], ['扫雪大尾巴', 'Kauda Gorkik'], ['双蛇铲', 'Dov Grifas'], ['别跟太近', 'Nova Palmi'], ['铲不多得', 'Un en Mega'], ['冬天的答案', 'Al Nivra Respo'], ['老盐家', 'Velder Salma'], ['雪落有声', 'Nivra Kanta'], ['咬住不放', 'Nova Lanka'], ['我先走一步', 'Vira Ante'], ['瓦勒留的雪橇', 'Selvon de Valeriu'], ['慢慢来比较快', 'Lev Esta Roka'], ['鼻头红红', 'Flereda Ruda'], ['北境之铲', 'Grifa de Norka'], ['高原小旋风', 'Torva Altara'], ['前面没雪了', 'Kavo Nivra'], ['给你让路', 'Tev Vera']];
export function ploughs(E, N, B, t, lv) {
  const S = N.ED.map((_, k) => k).filter((k) => lv[k].l && /雪|冰/.test(lv[k].why)).sort((a, b) => lv[b].l - lv[a].l || (N.n(a).length - N.n(b).length)), key = B.c.map((c, i) => i).filter((i) => B.c[i][3] < 2 || B.c[i][6] > 34);
  return PLOUGH.map((n, i) => {
    const base = key[(i * 37 + 5) % key.length];
    if (i >= S.length * 2) return { id: 'p' + i, type: 'plough', n, idle: 1, x: B.c[base][4], y: B.c[base][5], base };
    const k = S[i % S.length], e = N.ED[k], ph = t * 28 * 45 / e[4] + i * .37, u = .04 + .92 * tri(ph), q = N.at(k, u), fwd = (((ph % 2) + 2) % 2) < 1;
    return { id: 'p' + i, type: 'plough', n, k, u, x: q[0], y: q[1], to: fwd ? e[1] : e[0], from: fwd ? e[0] : e[1], km: Math.round(E.rng(i * 71 + Math.floor(t))() * 260 + ((t % 1) * 28 * 45) % 400) };
  });
}
export const BRIDGES = [['叙拉古河口大桥', 'Ponta Syrakuse', '叙拉古', -10, -14], ['特雷尔湾大桥', 'Ponta Trelhan', '特雷尔汗', -22, -18], ['维尔米斯海峡大桥', 'Ponta Velmirs', '维尔米斯', -14, 16], ['佐尔瓦恩海湾大桥', 'Ponta Zorvarn', '佐尔瓦恩', 20, -14], ['凯什达尔河口大桥', 'Ponta Keshdar', '凯什达尔', 12, -14], ['纳尔凯斯大桥', 'Ponta Narkeis', '纳尔凯斯', 14, 14]];
export const RAIL = [[['叙拉古–米斯特干线', 'Fernikvera Syrakuse – Mist'], ['叙拉古', '埃尔登', '温尔斯特', '切尔', '米斯特']], [['西海岸干线', 'Fernikvera de Vespa'], ['维尔米斯', '安瑟尔姆', '叙拉古', '特雷尔汗', '诺尔克雷斯特']], [['中部平原线', 'Fernikvera de Pelga'], ['温尔斯特', '安可米', '图尔梅克']], [['东部沿海线', 'Fernikvera de Orta'], ['西尔哈尔德', '奥斯特瓦恩', '凯什达尔', '米尔凯恩斯', '纳尔凯斯']], [['南方快速', 'Fernikvera Roka de Suda'], ['埃尔登', '格洛博', '卡尔德伦', '布伦霍尔特']]];
export const FERRY = [[['叙拉古–特雷尔汗', 'Syrakuse – Trelhan'], 3], [['凯什达尔–奥斯特肯', 'Keshdar – Ostken'], 8], [['克雷夫肯–德拉斯洛克', 'Krevken – Draslok'], 9], [['纳尔凯斯–图尔哈尔德', 'Narkeis – Tulhald'], 10]];
export const AIR = ['叙拉古', '埃尔登', '温尔斯特', '米斯特', '米尔凯恩斯', '图尔梅克'];
