// 表单套件：把一份简短的说明变成表单引擎能用的表单（问题、参考编号、进度、事实表、打印件）。
// 参考编号 = 前缀 + 数字 + 校验位。数字装着「提交日 mod 64」和 code 里列出的几项回答（混合进制）。
// code 的每一项：{ id, of?, labs? } 是选项（按 labs 顺序编号，默认取同名问题的选项），
//               { id, of?, max } 是 0 到 max−1 的整数（例如以 10 镑为单位的税额）。
// 只写在 local 里的回答（姓名、地址、说明）不进编号，只在提交它的设备上显示。
// flow(q, H) 写进度：H.accept()、H.step()、H.ask()（补件）、H.done()（办结或批准）、H.no()（不予批准）；
// H.W(d, n) 往后数 n 个办公日；H.r(k, n) 由编号散列得到 0 到 n−1 的数，同一编号永远相同。
import { chk, hash } from '../formlib.js?v=hol6';

const G = {
  accept: ['已受理您的申请。', 'Vira kavo aksepa tev prevalal.'],
  start: ['开始审核。', 'Vira kasta reviza olu.'],
  got: ['已收到补充材料。', 'Vira kavo prena al tormas mora.'],
  stages: [['已受理', 'Vira kavo aksepa olu'], ['审核中', 'Vira kasta reviza olu'], ['已办结', 'Vira kavo fina olu']],
  head2: ['需要补充材料', 'Vira devu mora tormas'],
  head3: ['已办结', 'Vira kavo fina olu'],
  head4: ['申请未获批准', 'Vira ni kavo aproba al prevalal'],
};
export const GEN = G;

export function kit(S) {
  const Qs = S.q;
  const code = S.code.map((f) => {
    if (f.max) return f;
    const q = Qs.find((x) => x.id === f.id), opts = f.opts || (q && Array.isArray(q.opts) ? q.opts.map((o) => o[0]) : []);
    return { ...f, opts, labs: f.labs || (q && Array.isArray(q.opts) ? q.opts.map((o) => o[1]) : opts.map((k) => [k, k])), lab: f.lab || q?.short || q?.n };
  });
  const R = code.map((f) => f.max || f.opts.length), Wd = String(R.reduce((a, b) => a * b, 64) - 1).length;
  const valOf = (f, a, c) => { const v = f.of ? f.of(a, c) : a[f.id]; if (f.max) return Math.max(0, Math.min(f.max - 1, Math.round(Number(v) || 0))); return Math.max(0, f.opts.indexOf(String(v))); };
  const mk = (vals, day) => { let n = ((day % 64) + 64) % 64; code.forEach((f, i) => { n = n * R[i] + vals[i]; }); const s = String(n).padStart(Wd, '0'); return S.prefix + s + chk(s); };
  const fmt = (r) => `${r.slice(0, 2)} ${r.slice(2, 2 + Wd).replace(/(\d{4})(?=\d)/g, '$1 ')} ${r.slice(2 + Wd)}`;
  const bad = (m) => ({ ok: 0, why: m });
  const form = {
    ...S, code, mk, fmt,
    encode: (a, c) => mk(code.map((f) => valOf(f, a, c)), c.now.day),
    decode: (raw, c) => {
      const x = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, ''), m = x.match(new RegExp(`^${S.prefix}(\\d{${Wd}})(\\d)$`));
      if (!m) return bad([`参考编号是 ${S.prefix} 加 ${Wd + 1} 位数字。`, `Al numer esta ${S.prefix} ko ${Wd + 1} numras.`]);
      if (chk(m[1]) !== +m[2]) return bad(['参考编号的最后一位数字对不上，请核对一遍。', 'Al numra supra posta ni esta verdik. Miri re al numer, len.']);
      let n = +m[1]; const v = {}, idx = {};
      for (let i = code.length - 1; i >= 0; i--) { const k = n % R[i]; n = (n - k) / R[i]; idx[code[i].id] = k; v[code[i].id] = code[i].max ? k : code[i].opts[k]; }
      if (n > 63) return bad(['查不到这个参考编号。', 'Vira ni viski ta numer.']);
      let age = ((c.now.day - n) % 64 + 64) % 64; if (age >= 60) age -= 64;
      return { ok: 1, ref: x, v, idx, day0: c.now.day - age };
    },
    stages: S.stages || G.stages,
    stageOf: (s) => s >= 3 ? form.stages.length - 1 : s === 2 ? 1 : s,
    head: (e) => e.s === 3 ? (S.done || G.head3) : e.s === 4 ? (S.no || G.head4) : e.s === 2 ? G.head2 : null,
    timeline: (q, c) => {
      const h = hash(q.ref), d0 = q.day0, ev = [], org = S.at || S.org;
      const add = (d, hr, zh, a, s = 1, o = org) => { ev.push({ x: d + hr / 28, zh, a, s, o }); return d; };
      const H = {
        h, d0, org, W: c.workdays, r: (k, n) => (h >>> k) % n,
        accept: (t = G.accept) => add(d0, 9 + h % 8 + (h >>> 4) % 60 / 60, t[0], t[1], 0),
        step: (d, t, hr = 10 + (h >>> 3) % 6, o) => add(d, hr, t[0], t[1], 1, o),
        ask: (d, t, hr = 15) => add(d, hr, t[0], t[1], 2),
        got: (d, hr = 11) => add(d, hr, G.got[0], G.got[1], 1),
        done: (d, t, hr = 10 + (h >>> 8) % 6) => add(d, hr, t[0], t[1], 3),
        no: (d, t, hr = 10 + (h >>> 8) % 6) => add(d, hr, t[0], t[1], 4),
      };
      const out = S.flow(q, H, c) || {};
      const fin = ev.filter((e) => e.s >= 3).sort((a, b) => a.x - b.x)[0];
      return { ev, dec: fin ? Math.floor(fin.x) : Infinity, ok: fin ? fin.s === 3 : false, ...out, doc: S.cert && fin && fin.s === 3 ? S.certBtn : null };
    },
    facts: (q, J, c, mine) => {
      const rows = [[['参考编号', 'Numer de prevalal'], `<b>${fmt(q.ref)}</b>`]];
      for (const f of code) if (f.show !== false && f.lab) rows.push([f.lab, f.max ? c.bi(f.fmt ? f.fmt(q.v[f.id]) : [String(q.v[f.id]), String(q.v[f.id])]) : c.bi(f.labs[q.idx[f.id]])]);
      for (const id of S.local || []) { const x = Qs.find((z) => z.id === id), v = mine?.a?.[id]; if (x && v !== undefined && v !== '') rows.push([x.short || x.n, c.esc(v)]); }
      rows.push(...(S.facts ? S.facts(q, J, c, mine) : []));
      const T0 = c.now.day + c.now.hour / 28;
      if (isFinite(J.dec)) rows.push(J.dec + 0.4 <= T0 ? [['办结日期', 'Kana de fina'], c.bi(c.T(J.dec))] : [['预计办结', 'Premira: vira fina olu'], c.bi([`${c.T(J.dec)[0]} 前后`, `Preste ${c.T(J.dec)[1]}`])]);
      else rows.push([['预计办结', 'Premira: vira fina olu'], c.bi(['暂时无法估计', 'Vira ni povu parlo takana'])]);
      return rows;
    },
    print: (q, J, c, mine) => {
      const P = S.cert(q, J, c, mine), row = ([a, b]) => `<div><dt>${c.bi(a)}</dt><dd>${b}</dd></div>`;
      return `<article class="evisa"><header><img src="gov/emblem.png" alt=""><div><b>${c.bi(['阿特利尔联邦共和国', 'Ataliar Federik Republal'])}</b><span>${c.bi(P.title)}</span></div><i>${P.no}</i></header>
<dl>${P.rows.map(row).join('')}${row([['签发', 'Dovit de'], c.bi([`${S.org[0]}，${c.T(J.dec)[0]}`, `${S.org[1]}, ${c.T(J.dec)[1]}`])])}${row([['参考编号', 'Numer de prevalal'], fmt(q.ref)])}</dl>
<footer>${P.foot ? c.bi(P.foot) : ''}<i>Whir nol kron. Whir hald na kron.</i></footer></article>`;
    },
  };
  return form;
}

// 常用的问题
export const Qk = {
  name: (hint) => ({ id: 'name', kind: 'text', n: ['您的姓名', 'Tev namra'], short: ['姓名', 'Namra'], hint: hint || ['姓名只留在您的设备上。', 'Tev namra perma sola su tev mekana.'], empty: ['请填写姓名。', 'Skrida tev namra, len.'], valid: (v) => v.length > 60 ? ['姓名太长，请填写 60 个字以内。', 'Tev namra esta mora pra 60 skrimos.'] : null }),
  sin: () => ({ id: 'sin', kind: 'text', n: ['您的社会保险账号', 'Tev kordnumra'], short: ['社会保险账号', 'Kordnumra'], hint: ['两个字母加六位数字，例如 SY 482 913。没有账号的，先申请社会保险账号。', 'Dov skrimos ko seka numras, komo SY 482 913. Si ena ni avra un kordnumra, prevalo olu primik.'], empty: ['请填写社会保险账号。', 'Skrida tev kordnumra, len.'], valid: (v) => /^[A-Za-z]{2}\s*\d{3}\s*\d{3}$/.test(v) ? null : ['社会保险账号的格式是两个字母加六位数字，例如 SY 482 913。', 'Al forma esta dov skrimos ko seka numras, komo SY 482 913.'] }),
  post: () => ({ id: 'post', kind: 'text', n: ['您的邮政编码', 'Tev postkoda'], short: ['邮政编码', 'Postkoda'], hint: ['书面通知会按法定专递寄到这个地址。', 'Al tormas skridit trava vi ta mela tra al Skrimos.'], empty: ['请填写邮政编码。', 'Skrida tev postkoda, len.'], valid: (v) => /^[A-Za-z]{2}\d{1,2}\s*\d[A-Za-z]{2}$/.test(v.trim()) ? null : ['邮政编码的格式不对，例如 SY12 4KR。', 'Al forma de al postkoda ni esta verdik; komo SY12 4KR.'] }),
  ok: () => ({ id: 'ok', kind: 'confirm', n: ['确认', 'Aksepa'], label: ['我确认以上回答真实、完整。', 'Ena parlo ke tev respos esta verdik ko soma.'], empty: ['请勾选确认。', 'Aksepa, len.'] }),
  yn: (id, n, short, extra = {}) => ({ id, kind: 'radio', n, short, opts: [['no', ['否', 'Ni']], ['yes', ['是', 'Si']]], empty: ['请选择一项。', 'Dekra un, len.'], ...extra }),
  money: (id, n, short, extra = {}) => ({ id, kind: 'number', n, short, unit: ['镑', 'pagals'], empty: ['请填写金额，没有就填 0。', 'Skrida al pagal; si ni un, skrida 0.'], valid: (v) => v > 9999999 ? ['金额太大，请核对。', 'Al pagal esta mora pra 9999999 pagals; miri re.'] : null, ...extra }),
};
export const pounds = (n) => n.toLocaleString('en-US');
