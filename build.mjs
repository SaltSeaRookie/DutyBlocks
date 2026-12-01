// 把 src/ 與 vendor/ 合併成單一 index.html（公務電腦擋外部網站時也能用）
import { readFileSync, writeFileSync } from 'node:fs';
const r = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const safe = (js) => js.replace(/<\/script/gi, '<\\/script');
const vendor = [r('vendor/xlsx.full.min.js'), r('vendor/jspdf.umd.min.js')].map(safe).join('\n;\n');
const html = r('src/index.html')
  .replace('/*__STYLE__*/', () => r('src/style.css'))
  .replace('/*__VENDOR__*/', () => vendor)
  .replace('/*__TEMPLATES__*/', () => safe(r('src/templates.js')))
  .replace('/*__APP__*/', () => safe(r('src/app.js')));
writeFileSync(new URL('index.html', import.meta.url), html);
// 讓 service worker 在每次建置後更新快取
const ver = Date.now().toString(36);
writeFileSync(new URL('sw.js', import.meta.url), r('src/sw.js').replace('__VERSION__', ver));
console.log(`index.html ${(html.length / 1024).toFixed(0)} KB, sw ${ver}`);
