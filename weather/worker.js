import * as E from './engine.js?v=tprsqy';
let B;
onmessage = ({ data: m }) => {
  if (m.base) { B = E.prepare(m.base); return; }
  if (m.kind === 'issue') postMessage({ id: m.id, r: E.issue(B, m.day, m.script) });
  if (m.kind === 'arch') postMessage({ id: m.id, r: E.archive(B, m.day, m.script) });
  if (m.kind === 'long') postMessage({ id: m.id, r: E.longRange(B, m.day, m.script, m.city) });
  if (m.kind === 'sat') {
    const W = 236, H = 138, q = [], sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) q.push(E.site(B, 155 + i * 10, -45 + j * 10));
    for (const k of m.frames) { const M = E.moment(B, m.t + k / 28, { script: m.script }), c = new Uint8Array(W * H), h = new Uint8Array(W * H); for (let i = 0; i < q.length; i++) { const o = E.now(M, q[i]), f = q[i]._f; c[i] = 255 * Math.max(sm(-.62, .12, f) * (1 - .95 * q[i]._clr), .28 * sm(.5, 1, o.cloud)); h[i] = 255 * sm(-.2, .7, f); } postMessage({ frame: k, c, h }, [c.buffer, h.buffer]); }
  }
  if (m.kind === 'radar') {
    const W = 236, H = 138, q = []; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) q.push(E.site(B, 155 + i * 10, -45 + j * 10));
    for (const k of m.frames) { const M = E.moment(B, m.t + k / 28, { issue: m.t, script: m.script }), mm = new Float32Array(W * H), sn = new Float32Array(W * H); for (let i = 0; i < q.length; i++) { const T = E.base(M, q[i]); E.wet(M, q[i], T); mm[i] = q[i]._f; sn[i] = T; } postMessage({ frame: k, gen: m.gen, mm, sn }, [mm.buffer, sn.buffer]); }
  }
};
