// يجمّع مشهد المدينة مع three.js في ملف واحد: node scripts/city/build.mjs (يحتاج three وesbuild)
import { build } from "esbuild";
const dir = new URL(".", import.meta.url).pathname;
await build({ entryPoints: [dir + "city.js"], bundle: true, minify: true, format: "esm", target: "es2020", legalComments: "inline", outfile: dir + "../../assets/vendor/city.js", nodePaths: [process.env.NODE_PATH || "node_modules"] });
