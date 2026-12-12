#!/usr/bin/env node
// 阿特利尔语词库检查
// 用法：node lang/check.mjs            列出网站上词库里没有的词、已弃用的词
//       node lang/check.mjs --all      连同已登记的「待审」词一起列出
//       node lang/check.mjs --json     以 JSON 输出
// 词库 = lang/manual.md（手册）+ lang/words.json（手册以外的词、古典语、专名）。
// 有未登记或已弃用的词时退出码为 1。

import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Set(process.argv.slice(2));
const SCAN = /^(gov|power|post|rail|weather|transport|bank|stats|courts|supreme|const|parliament)\/.*\.(js|mjs|json|html)$/;
const LAT = /[A-Za-z][A-Za-z\-]*/g;
const HAN = /[一-鿿]/;

// ---------- 词库 ----------
const manual = readFileSync(join(root, 'lang/manual.md'), 'utf8');
const words = JSON.parse(readFileSync(join(root, 'lang/words.json'), 'utf8'));

const known = new Map();          // 词 → 来源
const add = (w, src) => { w = w.toLowerCase(); if (w && !known.has(w)) known.set(w, src); };

let inPhon = false;
for (const line of manual.split('\n')) {
  if (/^#{2,4} /.test(line)) inPhon = /^#{2,4} 1\.[12] /.test(line);
  if (inPhon) continue;
  if (line.startsWith('|') || line.startsWith('- ') || /^[A-Z][a-z]+[- :,!.]/.test(line)) {
    for (const t of line.replace(/（[^）]*）/g, ' ').match(LAT) || []) for (const p of t.split('-')) if (p.length > 1) add(p, '手册');
  }
}
for (const e of words.words) if (e.status !== '弃用') for (const p of e.w.split(/[-\s]/)) add(p, `词库·${e.status}`);
for (const w of words.classical.words) add(w, '古典语');
for (const w of words.names) add(w, '专名');
for (const w of words.ignore) add(w, '忽略');
const deprecated = new Map(words.words.filter((e) => e.status === '弃用').map((e) => [e.w.toLowerCase(), e.use || '']));
for (const w of deprecated.keys()) known.delete(w);
const pending = new Set(words.words.filter((e) => e.status === '待审').map((e) => e.w.toLowerCase()));
const toFix = new Map(words.words.filter((e) => e.status === '要改' || e.status === '再议').map((e) => [e.w.toLowerCase(), e.status]));
const classicalPhrases = words.classical.phrases;

const lookup = (w) => known.get(w) || (w.endsWith('s') && known.get(w.slice(0, -1))) || null;

// ---------- 扫描 ----------
const files = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n').filter((f) => SCAN.test(f));
const STR = /'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g;

const unknown = new Map(), dep = new Map(), pend = new Map(), fix = new Map();
const note = (map, w, f, s, zh) => {
  if (!map.has(w)) map.set(w, { w, n: 0, files: new Set(), at: s.slice(0, 120), zh: zh.slice(0, 60) });
  const x = map.get(w); x.n++; x.files.add(f);
};

for (const f of files) {
  const text = readFileSync(join(root, f), 'utf8');
  const lits = [...text.matchAll(STR)].map((m) => m[1] ?? m[2] ?? m[3] ?? '');
  lits.forEach((s, i) => {
    if (HAN.test(s)) return;
    if (/\.(js|mjs|css|html|json|png|svg|jpg)\b|=>|[{}()=\/\\]|^[a-z]+$/.test(s.replace(/\$\{[^}]*\}/g, ''))) return;
    if (classicalPhrases.some((p) => s.includes(p))) s = classicalPhrases.reduce((a, p) => a.split(p).join(' '), s);
    const clean = s.replace(/\$\{[^}]*\}/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ');
    const toks = clean.match(LAT) || [];
    if (!toks.length) return;
    const zh = i > 0 && HAN.test(lits[i - 1]) ? lits[i - 1] : '';
    const low = toks.map((t) => t.toLowerCase().replace(/^-+|-+$/g, ''));
    const hit = low.filter((t) => t.split('-').every((p) => !p || lookup(p))).length;
    const isAt = zh ? toks.length <= 40 : toks.length >= 3 && hit / low.length >= 0.4;
    if (!isAt) return;
    for (const t of low) for (const p of t.split('-')) {
      if (p.length < 2) continue;
      const base = deprecated.has(p) ? p : (p.endsWith('s') && deprecated.has(p.slice(0, -1)) ? p.slice(0, -1) : null);
      if (base) { note(dep, base, f, s, zh); continue; }
      const src = lookup(p);
      const fb = toFix.has(p) ? p : (p.endsWith('s') && toFix.has(p.slice(0, -1)) ? p.slice(0, -1) : null);
      if (fb) note(fix, fb, f, s, zh);
      if (!src) note(unknown, p, f, s, zh);
      else if (pending.has(p) || (p.endsWith('s') && pending.has(p.slice(0, -1)))) note(pend, p.replace(/s$/, (m) => (pending.has(p) ? m : '')), f, s, zh);
    }
  });
}

// 国名
for (const f of files) {
  const t = readFileSync(join(root, f), 'utf8');
  if (/Publika Keltik/.test(t)) note(dep, 'Publika Keltik', f, 'Publika Keltik', '国名');
}

const out = (m) => [...m.values()].sort((a, b) => b.n - a.n).map((x) => ({ ...x, files: [...x.files] }));
const result = { unknown: out(unknown), deprecated: out(dep), toFix: out(fix), pending: out(pend) };

if (args.has('--json')) {
  console.log(JSON.stringify(result, null, 1));
} else {
  const show = (title, list, extra) => {
    console.log(`\n${title}：${list.length}`);
    for (const x of list) console.log(`  ${x.w.padEnd(20)} ${String(x.n).padStart(3)} 处  ${x.files.slice(0, 2).join(', ')}${extra ? extra(x) : ''}\n${' '.repeat(28)}${x.zh ? x.zh + ' | ' : ''}${x.at}`);
  };
  console.log(`词库：手册与登记词 ${known.size} 个（待审 ${pending.size}，要改/再议 ${toFix.size}，弃用 ${deprecated.size}）；扫描 ${files.length} 个文件`);
  show('未登记的词', result.unknown);
  show('已弃用、需替换的词', result.deprecated, (x) => `  → ${deprecated.get(x.w.toLowerCase()) || 'Ataliar Federik Republal'}`);
  show('作者审定为「要改」「再议」、还在网站上的词（不算错误）', result.toFix, (x) => `  [${toFix.get(x.w.toLowerCase())}]`);
  if (args.has('--all')) show('已登记但待审的词', result.pending);
}
process.exit(result.unknown.length || result.deprecated.length ? 1 : 0);
