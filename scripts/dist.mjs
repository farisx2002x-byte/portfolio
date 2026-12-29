// يبني نسخة النشر في dist/: ينسخ ملفات الموقع فقط (بلا سكربتات المزامنة والقوالب والتوثيق)،
// ويضغط JavaScript وCSS ويزيل التعليقات، فيبقى المصدر المقروء في المستودع الخاص وحده.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { createHash } from "node:crypto";
import { transformSync } from "esbuild";

const ROOT = new URL("..", import.meta.url).pathname;
const OUT = join(ROOT, "dist");
const BANNER = "/* © فارس الأسمري — نموذج الملاءمة. جميع الحقوق محفوظة. */";
const COPY = ["assets", "content", "data", "files", "media", "projects", "robots.txt", "sitemap.xml", "favicon.svg", "favicon.ico"];
const HTML = readdirSync(ROOT).filter((f) => f.endsWith(".html") && f !== "edit.html"); // محرّر المحتوى يبقى محلياً

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT, { recursive: true });
for (const n of [...COPY, ...HTML]) { const src = join(ROOT, n); if (existsSync(src)) cpSync(src, join(OUT, n), { recursive: true }); }

// ملفات داخلية تحتاجها سكربتات المزامنة فقط، ولا تصل للزوار
rmSync(join(OUT, "content/drive-map.json"), { force: true });
const hash = (f) => createHash("md5").update(readFileSync(join(ROOT, f))).digest("hex").slice(0, 8);
let js = 0, css = 0, html = 0;
const walk = (d) => { if (d.endsWith("/vendor")) return; for (const f of readdirSync(d)) { const p = join(d, f); const st = statSync(p); if (st.isDirectory()) { walk(p); continue; }
  const ext = extname(f);
  if (ext === ".js") { const code = readFileSync(p, "utf8"); const r = transformSync(code, { minify: true, format: "esm", target: "es2020", legalComments: "none", charset: "utf8" }); writeFileSync(p, BANNER + "\n" + r.code); js++; }
  else if (ext === ".css") { const code = readFileSync(p, "utf8"); const r = transformSync(code, { loader: "css", minify: true, legalComments: "none", charset: "utf8" }); writeFileSync(p, BANNER + r.code); css++; }
  else if (ext === ".html") { let code = readFileSync(p, "utf8"); code = code.replace(/<!--(?!\[if)[\s\S]*?-->/g, ""); writeFileSync(p, code); html++; } } };
walk(OUT);
// ختم النسخة على روابط الملفات: كل نشر يصل للزائر فوراً ولا يختلط بملفات قديمة محفوظة في متصفحه
{ const v = Date.now().toString(36); const stamp = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (f !== "vendor" && f !== "media" && f !== "files") stamp(p); continue; }
  if (f.endsWith(".html")) writeFileSync(p, readFileSync(p, "utf8").replace(/((?:href|src)="(?:\.\.\/)?assets\/(?:css|js)\/[\w-]+\.(?:css|js))"/g, `$1?v=${v}"`));
  else if (f.endsWith(".js")) writeFileSync(p, readFileSync(p, "utf8").replace(/((?:from|import)\s*\(?\s*["'])(\.\/[\w-]+\.js)(["'])/g, `$1$2?v=${v}$3`)
    // ملفات vendor وصور المدينة الاحتياطية: الرقم من محتوى الملف، فلا يعاد تحميلها إلا إذا تغيرت
    .replace(/(["'`(])((?:\.\.\/|assets\/|\.\/)vendor\/([\w.-]+\.(?:js|css)))(?=["'`)])/g, (m, q, path, file) => `${q}${path}?v=${hash("assets/vendor/" + file)}`)
    .replace(/(media\/city-\$\{.{1,80}?\.webp)(?=\))/g, `$1?v=${hash("media/city-day.webp")}`)); } }; stamp(OUT); }
// ختم تاريخ البناء في meta.json حتى يعكس التذييل آخر نشر فعلي
{ const mp = join(OUT, "content", "meta.json"); if (existsSync(mp)) { const m = JSON.parse(readFileSync(mp, "utf8")); const now = new Date().toISOString(); m.lastSync = now; m.build = now; writeFileSync(mp, JSON.stringify(m)); } }
console.log(`dist ready: ${js} js, ${css} css, ${html} html minified`);
