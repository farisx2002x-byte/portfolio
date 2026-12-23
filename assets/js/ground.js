/* ─────────────────────────────────────────────
   أرضية الموقع: مخطط المدينة نفسها من الأعلى. كل ما نزلت في الصفحة طرت فوقه من الساحل إلى الأحياء
   فالمزارع فالجبال. ثماني شرائح بدقة مضاعفة، لا يُحمَّل ولا يُعرض منها إلا القريب من الشاشة.
   ───────────────────────────────────────────── */
import { reduce } from "./core.js";
const N = 8, ROOT = document.documentElement, BASE = new URL("../../media/ground/", import.meta.url).href;
export function initGround() {
  if (document.querySelector(".ground-plan")) return;
  const el = document.createElement("div"); el.className = "ground-plan"; el.setAttribute("aria-hidden", "true"); el.innerHTML = `<i>${"<u></u>".repeat(N)}</i>`; document.body.prepend(el);
  const sheet = el.firstChild, tiles = [...sheet.children]; let raf = 0;
  const small = () => sheet.offsetWidth * Math.min(devicePixelRatio || 1, 2) <= 1500;
  const show = (y) => { const th = sheet.offsetHeight / N, key = `${ROOT.dataset.theme === "dark" ? "night" : "day"}`, m = small() ? "-m" : "";
    tiles.forEach((u, i) => { const near = (i + 1) * th > y - innerHeight * .6 && i * th < y + innerHeight * 1.6; const src = near ? `url(${BASE}${key}-${i}${m}.webp)` : ""; if (u.dataset.s !== src) { u.dataset.s = src; u.style.backgroundImage = src; } }); };
  const place = () => { raf = 0; const max = ROOT.scrollHeight - innerHeight, h = sheet.offsetHeight - innerHeight; let y = 0;
    if (max > 0 && h > 0 && !reduce) { const hero = document.querySelector("#hero"), from = hero ? Math.max(0, hero.offsetTop + hero.offsetHeight - innerHeight) : 0; y = Math.min(1, Math.max(0, (scrollY - from) / Math.max(1, max - from))) * h; }
    sheet.style.transform = `translate3d(0, ${-Math.round(y)}px, 0)`; show(y); };
  const ask = () => { raf ||= requestAnimationFrame(place); };
  new MutationObserver(ask).observe(ROOT, { attributes: true, attributeFilter: ["data-theme"] });
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); if ("ResizeObserver" in window) new ResizeObserver(ask).observe(document.body); ask();
}
