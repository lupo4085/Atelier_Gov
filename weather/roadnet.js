// 全国路网：路况、封路、查路线。气象厅与交通局共用同一套规则。
export const rkind = (n) => n[0] === 'M' ? (n.length === 2 ? 'm1' : 'm2') : n.length === 3 ? 'p' : 'o';
export function roadnet(E, FL, B, J, day, mom) {
  const ED = J.e, RN = J.r, lv = new Map(); let qs = null, adj = null;
  const at = (k, u) => { const e = ED[k], f = (a, m, b) => (1 - u) ** 2 * a + 2 * u * (1 - u) * m + u * u * b; return [f(B.c[e[0]][4], e[2], B.c[e[1]][4]), f(B.c[e[0]][5], e[3], B.c[e[1]][5])]; };
  function raw(d) { qs ||= ED.map((_, k) => [.2, .5, .8].map((u) => E.site(B, ...at(k, u)))); const O = { M: (dd, h) => mom(dd + h / 28) }; return qs.map((q) => q.map((z) => FL.roadLevel(E.daySummary(B, z, day + d, O, 4))).reduce((a, b) => b.l > a.l ? b : a)); }
  // 最坏的天气封路。小路没有人手清雪，坏一级就封；雪封的路，第二天路况还差就继续封
  function levels(d) {
    if (lv.has(d)) return lv.get(d);
    const prev = d >= 0 ? levels(d - 1) : null, r = raw(d).map((z, k) => { const minor = rkind(RN[ED[k][5]].n) === 'o', was = prev?.[k].l === 3 && /雪/.test(prev[k].why); return z.l >= (minor ? 2 : 3) || (was && z.l >= 2) ? { l: 3, why: was && !/雪/.test(z.why) ? '清雪' : z.why } : z; });
    lv.set(d, r); return r;
  }
  const reopen = (k, d) => { for (let e = d + 1; e <= 6; e++) if (levels(e)[k].l < 3) return e; return -1; };
  function route(a, b, d, avoid) {
    const D = B.c.map(() => 1e9), pv = [], done = new Set(), L = avoid && levels(d); D[a] = 0;
    adj ||= B.c.map((_, i) => ED.map((e, k) => [e, k]).filter(([e]) => e[0] === i || e[1] === i).map(([e, k]) => [e[0] === i ? e[1] : e[0], e[4], k]));
    for (;;) { let u = -1; D.forEach((v, i) => { if (!done.has(i) && v < 1e9 && (u < 0 || v < D[u])) u = i; }); if (u < 0 || u === b) break; done.add(u); for (const [v, w0, k] of adj[u]) { const w = w0 + (L && L[k].l === 3 ? 5000 : 0); if (D[u] + w < D[v]) { D[v] = D[u] + w; pv[v] = [u, k]; } } }
    if (D[b] >= 1e9) return null;
    const o = []; for (let v = b; v !== a;) { const [u, k] = pv[v]; o.unshift({ a: u, b: v, k, km: ED[k][4] }); v = u; } return o;
  }
  // 早上 8 时出发，每天最多开 12 小时；封路就在城里等
  function plan(legs, d0) {
    let d = d0, h = 8, drove = 0;
    for (const g of legs) for (let n = 0; n < 12; n++) { const r = d <= 6 ? levels(d)[g.k] : null, hrs = g.km / (100 * [1, .85, .6, .4][r ? r.l : 0]); if (drove && drove + hrs > 12) { d++; h = 8; drove = 0; continue; } if (r?.l === 3) { g.wait = (g.wait || 0) + 1; d++; h = 8; drove = 0; continue; } Object.assign(g, { d, h, hrs, r, t2: h + hrs }); h += hrs; drove += hrs; break; }
    return legs;
  }
  return { ED, RN, at, levels, reopen, route, plan, n: (k) => RN[ED[k][5]].n, adjOf: (i) => ED.map((e, k) => [e, k]).filter(([e]) => e[0] === i || e[1] === i).map(([, k]) => k) };
}
