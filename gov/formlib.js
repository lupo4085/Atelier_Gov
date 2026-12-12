// 表单引擎与各表单共用的小工具：节日、办公日、校验数字、散列。
// 节日停办：建国纪念日、圣安卡洛斯日、新年
export const holiday = (E, d) => { const a = E.dayToDate(d); return (a.m === 12 && (a.d === 16 || (a.d >= 18 && a.d <= 21))) || (a.m === 1 && a.d <= 3); };
// 往后数 n 个办公日（跳过节日）
export const workdays = (E, d, n) => { let x = d; while (n > 0) { x++; if (!holiday(E, x)) n--; } return x; };
// 万国邮联式校验：权重循环，模 11
export const chk = (s) => { const W = [8, 6, 4, 2, 3, 5, 9, 7]; const r = 11 - [...s].reduce((p, c, k) => p + c * W[k % 8], 0) % 11; return r === 10 ? 0 : r === 11 ? 5 : r; };
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

