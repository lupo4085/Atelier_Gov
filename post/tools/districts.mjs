// 维护邮件单号用的投递区编号表 post/data/districts.json。
// 表里的位置就是单号里的投递区编号：只能往后加，不删除、不重排，旧单号才不会改路线。
// 增加城镇或邮区以后运行：node post/tools/districts.mjs
import fs from 'node:fs';
import { build } from '../../gov/postcode.js';
const root = new URL('../../', import.meta.url), rd = (p) => JSON.parse(fs.readFileSync(new URL(p, root)));
const P = build(rd('weather/data/base.json'), rd('gov/data/postcodes.json'));
const f = new URL('post/data/districts.json', root), T = fs.existsSync(f) ? rd('post/data/districts.json') : { note: '', d: [] };
const have = new Set(T.d), add = [...P.D.keys()].filter((k) => !have.has(k)), gone = T.d.filter((k) => !P.D.has(k));
T.note = '邮件单号的投递区编号表。位置就是编号：只能往后加，不删除、不重排。由 post/tools/districts.mjs 维护。';
T.d.push(...add);
if (T.d.length > 720) throw new Error('超过 720 个投递区，单号的八位序号装不下了。');
fs.writeFileSync(f, JSON.stringify(T, null, 0).replace('"d":[', '"d":[\n').replace(/","/g, '",\n"').replace(/"\]\}$/, '"\n]}') + '\n');
console.log(`共 ${T.d.length} 个；新加 ${add.length} 个${add.length ? '：' + add.join(' ') : ''}${gone.length ? `；表里有、现在不存在的 ${gone.length} 个（保留编号，查件时提示查不到）：${gone.join(' ')}` : ''}`);
