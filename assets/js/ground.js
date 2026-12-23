/* ─────────────────────────────────────────────
   أرضية الموقع: مخطط المدينة نفسها من الأعلى. كل ما نزلت في الصفحة طرت فوقه من الساحل إلى الأحياء
   فالمزارع فالجبال. صورة واحدة ثابتة تتحرك بـ transform فقط.
   ───────────────────────────────────────────── */
import { reduce } from "./core.js";
export function initGround() {
  if (document.querySelector(".ground-plan")) return;
  const el = document.createElement("div"); el.className = "ground-plan"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<i></i>"; document.body.prepend(el);
  const sheet = el.firstChild; let raf = 0;
  const place = () => { raf = 0; const max = document.documentElement.scrollHeight - innerHeight, h = sheet.offsetHeight - innerHeight; if (max <= 0 || h <= 0) return;
    const hero = document.querySelector("#hero"), from = hero ? Math.max(0, hero.offsetTop + hero.offsetHeight - innerHeight) : 0; const u = Math.min(1, Math.max(0, (scrollY - from) / Math.max(1, max - from)));
    sheet.style.transform = `translate3d(0, ${(-u * h).toFixed(1)}px, 0)`; };
  const ask = () => { raf ||= requestAnimationFrame(place); };
  if (reduce) return; addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); if ("ResizeObserver" in window) new ResizeObserver(ask).observe(document.body); ask();
}
