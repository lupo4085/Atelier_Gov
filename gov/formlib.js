// 表单引擎与各表单共用的小工具：节日、办公日、校验数字、散列。
// 节日停办：全国公共假期（gov/holidays.js；纪念日照常办公，鬼灵节是地区性假期，联邦机关不停办）
import { holidayOn } from './holidays.js?v=hol6';
export const holiday = (E, d) => !!holidayOn(E, d);
// 往后数 n 个办公日（跳过节日）
export const workdays = (E, d, n) => { let x = d; while (n > 0) { x++; if (!holiday(E, x)) n--; } return x; };
// 万国邮联式校验：权重循环，模 11
export const chk = (s) => { const W = [8, 6, 4, 2, 3, 5, 9, 7]; const r = 11 - [...s].reduce((p, c, k) => p + c * W[k % 8], 0) % 11; return r === 10 ? 0 : r === 11 ? 5 : r; };
export const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

