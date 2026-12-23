/* ─────────────────────────────────────────────
   الافتتاحية: مدينة ثلاثية الأبعاد مثبّتة تتحوّل مع التمرير عبر مراحل العمل الأربع.
   المشهد نفسه في scripts/city/city.js (يُجمَّع إلى assets/vendor/city.js) ويُحمَّل بعد ظهور النص.
   بلا WebGL أو مع تقليل الحركة: صورة ثابتة من المشهد نفسه، والمراحل نصاً تحتها.
   ───────────────────────────────────────────── */
import { state, L, has, esc, $, $$, reduce } from "./core.js";

const AR = () => state.lang !== "en";
// مراكز المراحل على شريط التمرير (0–1): [بداية الظهور، نهايته، نقطة القفز]
const RANGE = [[-1, .07], [.13, .33, .23], [.38, .55, .48], [.6, .74, .7], [.8, 2, .97]];
const STEPS = {
  ar: [["أرفع الموقع", "درون وأجهزة GNSS تحوّل المكان إلى سحابة نقاط.", "رفع"], ["أحلل الأرض", "أوزن المعايير في GIS، فتظهر القطع الأنسب بالألوان.", "تحليل"], ["أرسم المحور", "خط نقل ومحطات، وحول كل محطة مسافة مشي قريبة.", "تخطيط"], ["تنبني المدينة", "تعلو المباني عند المحطات وتهدأ في الأحياء. هذا هو التطوير الموجّه بالنقل.", "بناء"]],
  en: [["Survey the site", "Drones and GNSS turn the place into a point cloud.", "Survey"], ["Analyse the land", "Weighted criteria in GIS bring out the most suitable plots.", "Analyse"], ["Draw the corridor", "A transit line and its stations, each with a short walk around it.", "Plan"], ["The city rises", "Buildings climb at the stations and settle in the neighbourhoods: transit-oriented development.", "Build"]],
};

export function cityHeroHtml(c) {
  const p = c.profile, s = STEPS[AR() ? "ar" : "en"];
  return `<section class="city" id="hero"><div class="city-pin">
    <div class="city-gl" aria-hidden="true"></div><div class="city-scrim" aria-hidden="true"></div>
    <div class="wrap city-copy">
      <div class="cs cs-0 on"><h1>${L(p.name).split(" ").map((w) => `<span>${esc(w)}</span>`).join(" ")}</h1>
        ${has(p.title) ? `<p class="city-role">${esc(L(p.title))}</p>` : ""}${has(p.tagline) ? `<p class="city-tag">${esc(L(p.tagline))}</p>` : ""}
        <div class="city-acts"><a class="btn btn-accent" href="#model">${AR() ? "شاهد أعمالي" : "See my work"}</a><a class="btn btn-ghost" href="cv.html">${AR() ? "السيرة الذاتية" : "CV"}</a></div></div>
      ${s.map((x, i) => `<div class="cs cs-${i + 1}"><h2>${esc(x[0])}</h2><p>${esc(x[1])}</p>${i === 3 ? `<a class="btn btn-accent" href="#model">${AR() ? "شاهد أعمالي" : "See my work"}</a><small>${AR() ? "المدينة هنا مجسم تخيلي للتوضيح." : "The city here is an imagined model."}</small>` : ""}</div>`).join("")}
    </div>
    <nav class="wrap city-rail" aria-label="${AR() ? "مراحل العمل" : "Work stages"}"><span class="city-hint">${AR() ? "مرّر وشاهد كيف أشتغل" : "Scroll to see how I work"}</span><ol>${s.map((x, i) => `<li><button type="button" data-cs="${i + 1}"><i><b></b></i>${esc(x[2])}</button></li>`).join("")}</ol></nav>
  </div></section>`;
}

let live = null;
export function initCityHero() {
  if (live) { live.kill(); live = null; }
  const sec = $("#hero.city"), host = $(".city-gl", sec || document); if (!sec || !host) return;
  const small = matchMedia("(max-width: 720px)").matches, night = () => document.documentElement.dataset.theme === "dark";
  const caps = $$(".cs", sec), bars = $$(".city-rail b", sec), btns = $$(".city-rail button", sec);
  const ac = new AbortController(), on = { passive: true, signal: ac.signal }; let city = null, vis = true, dead = false, io = null;
  live = { kill() { dead = true; ac.abort(); io?.disconnect(); city?.dispose(); document.documentElement.classList.remove("at-hero"); } };

  const poster = () => { const set = () => { host.style.backgroundImage = `url(media/city-${night() ? "night" : "day"}${small ? "-m" : ""}.webp)`; }; set(); host.classList.add("poster"); document.addEventListener("themechange", set, { signal: ac.signal }); };
  const span = () => Math.max(1, sec.offsetHeight - innerHeight);
  const prog = () => Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / span()));
  const paint = () => {
    const p = prog(); if (city) city.progress = p; let cur = -1;
    caps.forEach((e, i) => { const a = p >= RANGE[i][0] && p <= RANGE[i][1]; if (a) cur = i; e.classList.toggle("on", a); e.inert = !a; });
    bars.forEach((b, i) => { const [a, z] = RANGE[i + 1]; b.style.transform = `scaleX(${Math.min(1, Math.max(0, (p - a + .05) / (Math.min(z, 1) - a + .05)))})`; });
    btns.forEach((b, i) => b.toggleAttribute("aria-current", i + 1 === cur)); sec.classList.toggle("moved", p > .04);
    document.documentElement.classList.toggle("at-hero", sec.getBoundingClientRect().bottom > 80);
  };
  btns.forEach((b) => b.addEventListener("click", () => scrollTo({ top: sec.offsetTop + span() * RANGE[+b.dataset.cs][2], behavior: "smooth" }), { signal: ac.signal }));

  const flat = () => { sec.classList.add("flat"); caps.forEach((e) => { e.classList.add("on"); e.inert = false; }); poster(); };
  if (reduce) { flat(); return; }
  paint(); addEventListener("scroll", paint, on); addEventListener("resize", () => { city?.resize(); paint(); }, on);

  const go = async () => {
    try {
      const { createCity } = await import("../vendor/city.js"); if (dead) return;
      city = createCity(host, { small, rtl: AR(), night: night() });
    } catch { if (!dead) flat(); return; }
    city.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); city?.stop(); city?.canvas.remove(); city = null; flat(); }, { signal: ac.signal });
    window.__city = city; paint(); if (vis && !document.hidden) city.start(); requestAnimationFrame(() => host.classList.add("ready"));
  };
  io = new IntersectionObserver((es) => { vis = es[es.length - 1].isIntersecting; if (vis && !document.hidden) city?.start(); else city?.stop(); }); io.observe(sec);
  document.addEventListener("visibilitychange", () => { if (document.hidden) city?.stop(); else if (vis) city?.start(); }, { signal: ac.signal });
  document.addEventListener("themechange", () => { if (city) city.night = night(); }, { signal: ac.signal });
  if (matchMedia("(pointer: fine)").matches) sec.addEventListener("pointermove", (e) => city?.pointer(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1), on);
  (document.fonts?.ready || Promise.resolve()).then(go);
}
