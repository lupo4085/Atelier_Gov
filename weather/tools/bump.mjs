// 改完网页后运行一次：node weather/tools/bump.mjs
// 给文件换一个新版本号，访客的浏览器就不会继续用旧文件。
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), v = Math.floor(Date.now() / 1000).toString(36);
for (const dir of [root, path.join(root, '../transport'), path.join(root, '../rail'), path.join(root, '../gov'), path.join(root, '../power'), path.join(root, '..')]) for (const f of fs.readdirSync(dir)) if (/\.html$|^(app|gov|net|desk)\.js$|^worker\.js$/.test(f)) { const p = path.join(dir, f), s = fs.readFileSync(p, 'utf8'), n = s.replace(/\?v=\w+/g, '?v=' + v); if (n !== s) fs.writeFileSync(p, n); }
console.log('新版本号', v);
