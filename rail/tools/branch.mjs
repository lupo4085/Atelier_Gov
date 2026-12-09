// 由公路网推出区域线（二级铁路），写入 rail/branch.js。用法：node rail/tools/branch.mjs
// 规则：城镇沿公路通火车；不通干线的路段才设区域线；道路尽头的小镇与海岛只通公路或渡轮。
import fs from 'fs';
const root = new URL('../../', import.meta.url).pathname;
const B = JSON.parse(fs.readFileSync(root + 'weather/data/base.json')), R = JSON.parse(fs.readFileSync(root + 'weather/data/roads.json'));
const { LINES } = await import(root + 'rail/net.js');
const T = LINES.filter((l) => !l.r), ix = new Map(B.c.map((c, i) => [c[0], i])), KM = 8.3, CAP = 3200;
const nb = B.c.map(() => 0); R.e.forEach((e) => { nb[e[0]]++; nb[e[1]]++; });
const onT = new Set(T.flatMap((l) => l.st.map((s) => ix.get(s))));
const big = (i) => B.c[i][7] || B.c[i][2] === B.c[i][0] + '省' || onT.has(i);
const road = new Set(B.c.map((_, i) => i).filter((i) => nb[i] === 0 || (nb[i] === 1 && !big(i))));
const tp = new Set(); T.forEach((l) => l.st.forEach((s, i) => { if (i) { const a = ix.get(l.st[i - 1]), b = ix.get(s); tp.add(a + '-' + b); tp.add(b + '-' + a); } }));
const km = (l) => l.slice(1).reduce((s, x, i) => s + Math.hypot(B.c[x][4] - B.c[l[i]][4], B.c[x][5] - B.c[l[i]][5]) * KM, 0);
let L = [];
for (const r of R.r) {
  const seq = r.o.filter((i) => !road.has(i)); let run = [seq[0]];
  const flush = () => { if (run.length > 1) L.push(run); };
  for (let k = 1; k < seq.length; k++) { if (tp.has(seq[k - 1] + '-' + seq[k])) { flush(); run = [seq[k]]; } else run.push(seq[k]); }
  flush();
}
// 太长的拆开，在沿途较大的城镇换车
const cut = (l) => { if (km(l) <= CAP || l.length < 3) return [l]; let k = 1; while (k < l.length - 1 && km(l.slice(0, k + 2)) <= CAP) k++; let j = k; while (j > 1 && !big(l[j])) j--; if (j === 1 && !big(l[1])) j = k; return [l.slice(0, j + 1), ...cut(l.slice(j))]; };
L = L.flatMap(cut);
// 首尾相接、接点只有这两条线时并成一条，但不超过 CAP 公里
for (let go = true; go;) {
  go = false; const ends = new Map();
  L.forEach((l, k) => [l[0], l.at(-1)].forEach((e) => ends.set(e, [...(ends.get(e) || []), k])));
  for (const [e, ks] of ends) {
    if (ks.length !== 2 || ks[0] === ks[1]) continue;
    let [a, b] = ks.map((k) => L[k]); if (a[0] === e) a = [...a].reverse(); if (b.at(-1) === e) b = [...b].reverse();
    const m = [...a, ...b.slice(1)]; if (new Set(m).size !== m.length || km(m) > CAP) continue;
    L = L.filter((_, k) => !ks.includes(k)); L.push(m); go = true; break;
  }
}
// 从西北往东南排，大城市放在起点
L = L.map((l) => (big(l.at(-1)) && !big(l[0])) || (big(l[0]) === big(l.at(-1)) && B.c[l[0]][4] > B.c[l.at(-1)][4]) ? [...l].reverse() : l)
  .sort((a, b) => B.c[a[0]][3] - B.c[b[0]][3] || B.c[a[0]][4] - B.c[b[0]][4]);
const out = L.map((l, k) => { const d = km(l), h = d / 250 + .05 * (l.length - 2), step = h <= 6 ? 3 : h <= 12 ? 4 : 6;
  return { id: 'r' + (k + 1), g: B.c[l[0]][3], n: [`${B.c[l[0]][0]}–${B.c.at ? B.c[l.at(-1)][0] : ''}线`, `Fernikvera ${B.c[l[0]][1]} – ${B.c[l.at(-1)][1]}`], st: l.map((i) => B.c[i][0]).join(' '), v: 250, n0: 1001 + k * 20, step }; });
const only = [...road].map((i) => B.c[i][0]);
fs.writeFileSync(root + 'rail/branch.js', `// 区域线，由 rail/tools/branch.mjs 根据公路网生成，请勿手改。\n// 只通公路或渡轮：${only.join('、')}\nexport const BRANCH = ${JSON.stringify(out).replace(/\},\{/g, '},\n{')};\nexport const ROAD_ONLY = ${JSON.stringify(only)};\n`);
console.log(out.length, 'lines;', new Set(out.flatMap((l) => l.st.split(' '))).size, 'stations;', only.length, 'road only:', only.join(' '));
console.log(out.map((l) => l.n[0] + Math.round(km(l.st.split(' ').map((s) => ix.get(s))))).join(' '));
