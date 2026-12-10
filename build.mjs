// 把 index.source.html（可读源码，从 CDN 载入 three.js）打包成单文件 index.html（不依赖 CDN）。
// 用法：先执行 npm install，再执行 npm run build
import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

const SRC = 'index.source.html';
const OUT = 'index.html';
const TAG = '<script type="module">';
const FONT_LINK = '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&family=Noto+Serif+TC:wght@600;900&display=swap" rel="stylesheet">';

const src = readFileSync(SRC, 'utf8');
const start = src.indexOf(TAG);
if (start < 0) throw new Error(`${SRC} 里找不到 ${TAG}`);
const end = src.indexOf('</script>', start);
const code = src.slice(start + TAG.length, end);

const result = await build({
  stdin: { contents: code, resolveDir: process.cwd(), loader: 'js', sourcefile: 'game.js' },
  bundle: true, minify: true, format: 'iife', target: 'es2020', write: false, logLevel: 'warning'
});
const js = result.outputFiles[0].text.split('</script').join('<\\/script');

// 拼接而不用 String.replace，避免打包后的代码里出现 $& 之类的特殊替换符号
let html = src.slice(0, start) + '<script>' + js + '</script>' + src.slice(end + '</script>'.length);
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>\n?/, () => '');
if (html.includes(FONT_LINK)) html = html.split(FONT_LINK).join(FONT_LINK.replace('rel="stylesheet">', 'rel="stylesheet" media="print" onload="this.media=\'all\'">'));

writeFileSync(OUT, html);
console.log(`已生成 ${OUT}：${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
