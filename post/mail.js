// 阿特利尔邮政单号。邮政子站（查件、寄件）和值班台共用这一份。
// 格式仿万国邮联：两个字母 + 八位序号 + 一位校验数字 + AT，如 CL 1150 1570 7 AT。
// 第一个字母是种类；第二个字母只用来定受理钟点。
// 八位序号里装着：寄出投递区、寄达投递区、交寄日（按 64 天循环）和重量档：
//   序号 = ((寄出 × 投递区总数 + 寄达) × 64 + 交寄日 mod 64) × 3 + 重量档
// 投递区按 gov/postcode.js 的 build() 顺序编号（639 个，荒野投递区在内），所以单号自己就能推出全程，所有人查到的一样。
// 值班台开的单号第二个字母是 X，另外写在 post/data/mail.json，可以指定交寄时刻、加写记录。
export const KINDS = { C: ['包裹', 'Skrimkargra'], R: ['挂号信', 'Skrimo de registral'], L: ['法定专递', 'Leksskrimo'], V: ['回寄挂号', 'Skrimo ke retrava'] };
export const WCLASS = [[2, '2 千克以内', 'ni mora pra 2 kg', 8], [10, '10 千克以内', 'ni mora pra 10 kg', 15], [20, '20 千克以内', 'ni mora pra 20 kg', 24]];
export const KEEP = 52; // 网上保留 52 天
const W8 = [8, 6, 4, 2, 3, 5, 9, 7];
export const chk = (s) => { const r = 11 - [...s].reduce((p, c, k) => p + c * W8[k], 0) % 11; return r === 10 ? 0 : r === 11 ? 5 : r; };
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const nrm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export const fmt = (n) => `${n.slice(0, 2)} ${n.slice(2, 6)} ${n.slice(6, 10)} ${n.slice(10, 11)} AT`;
export const districts = (P) => [...P.D.values()];
// 受理钟点（9 到 17 点）由整个单号决定
export const hourOf = (n) => 9 + (hash(n) >>> 7) % 9;

export function encode(P, kind, o, d, day, w = 0, second) {
  const N = P.D.size, s = String((((o * N + d) * 64 + ((day % 64) + 64) % 64) * 3 + w)).padStart(8, '0');
  const mk = (b) => kind + b + s + chk(s) + 'AT';
  return second === undefined ? mk('A') : mk(second);
}
// 解析单号：{ ok, why } 或 { ok:1, n, kind, o, d, dmod, w }
export function decode(P, raw) {
  const x = nrm(raw), m = x.match(/^([A-Z]{2})(\d{8})(\d)AT$/);
  if (!m) return { ok: 0, why: 'format' };
  if (!KINDS[m[1][0]]) return { ok: 0, why: 'kind' };
  if (chk(m[2]) !== +m[3]) return { ok: 0, why: 'check' };
  let v = +m[2]; const w = v % 3; v = (v - w) / 3; const dmod = v % 64; v = (v - dmod) / 64; const N = P.D.size, d = v % N, o = (v - d) / N;
  if (o >= N) return { ok: 0, why: 'none', n: x };
  return { ok: 1, n: x, kind: m[1][0], o, d, dmod, w };
}
// 选第二个字母，让受理钟点不早于 h（找不到就返回 null，改到第二天受理）
export function letterFor(kind, s, h) {
  let best = null;
  // 第二个字母不用 X，X 留给值班台
  for (const b of 'ABCDEFGHJKLMNPQRSTUVWYZ') { const n = kind + b + s + chk(s) + 'AT', x = hourOf(n); if (x >= h && (!best || x < best[1])) best = [b, x]; }
  return best && best[0];
}
