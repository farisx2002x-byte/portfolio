/* ─────────────────────────────────────────────
   «الطابع الأرشيفي» واللمسات الأخيرة: زخارف خرائطية بين الأقسام، مسطرة مسّاحين على جانبي الشاشة
   الكبيرة، حبيبات ورق، كشف الكلمات في العناوين، أختام، وتهيئة الجوال (كاروسيل، طيّ، أكورديون).
   كل الحركات تحترم prefers-reduced-motion، والثقيل منها لا يعمل على اللمس.
   ───────────────────────────────────────────── */
import { state, $, $$, reduce, esc, fmtDate } from "./core.js";
import { journeyItems } from "./infographic.js";

const fine = matchMedia("(pointer: fine)").matches;
const narrow = () => matchMedia("(max-width: 720px)").matches;
const AR = () => (document.documentElement.lang || state.lang) !== "en";

export function initPolish(c) {
  const app = $("#app"); if (!app) return;
  // 5) الإحصاءات: حلقة للنِسَب، وشريط نسبي
  $$(".stat", app).forEach((el) => { const v = el.querySelector(".v span"); if (!v) return; const raw = String(v.dataset.count || v.textContent); if (/%/.test(raw) && !el.querySelector(".ring")) { const p = Math.min(100, parseFloat(raw.replace(/[^\d.]/g, "")) || 0); el.classList.add("has-ring"); el.insertAdjacentHTML("afterbegin", `<div class="ring" style="--p:${p}"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="ring-bg"/><circle cx="18" cy="18" r="15.5" class="ring-fg" pathLength="100"/></svg></div>`); } });
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .2 }) : null;
  // 5b) خط الرحلة على الجوال: قائمة عمودية بدل المنحنى الأفقي
  const j = $("#journey", app); if (j && !$(".jlist", app)) { const items = journeyItems(c); const K = AR() ? { work: "عمل", study: "دراسة", volunteer: "تطوع", honor: "تكريم", course: "دورة", now: "الآن", soon: "متوقع" } : { work: "work", study: "study", volunteer: "volunteer", honor: "honor", course: "course", now: "now", soon: "expected" };
    j.insertAdjacentHTML("afterend", `<ol class="jlist" aria-label="timeline">${[...items].reverse().map((it, i) => `<li class="jl jl-${it.kind}${it.future ? " jl-future" : ""}" style="--i:${i}"><i class="jl-dot"></i><div class="jl-b"><span class="jl-k mono">${esc(fmtDate(it.d))}${it.end ? ` → ${esc(it.end === "present" ? K.now : fmtDate(it.end))}` : ""} · ${esc(it.future ? K.soon : K[it.kind] || "")}</span><b>${esc(it.title)}</b>${it.org ? `<span class="jl-o">${esc(it.org)}</span>` : ""}</div></li>`).join("")}</ol>`); $$(".jl", app).forEach((el) => io && io.observe(el)); }
  // 6) الجوال: كاروسيل اللوحات، أكورديون المهارات والخدمات، طيّ الأوزان
  initMobile(app);
  // 7) الكشف عند الظهور للزخارف والحلقات، مع احتياط زمني للعناصر الظاهرة أصلاً
  $$(".orn, .stamp, .stat, .ring", app).forEach((el) => io ? io.observe(el) : el.classList.add("in"));
  setTimeout(() => { $$(".rv:not(.in), .orn:not(.in)", app).forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); }); }, 2200);
}

function initMobile(app) {
  const mq = matchMedia("(max-width: 720px)");
  const apply = () => {
    const on = mq.matches; app.classList.toggle("is-narrow", on);
    // كاروسيل اللوحات: نقاط التمرير
    const pg = $(".poster-grid", app); if (pg && on && !pg.dataset.snap) { pg.dataset.snap = "1"; const n = pg.children.length; const dots = document.createElement("div"); dots.className = "snap-dots"; dots.innerHTML = Array.from({ length: n }, (_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join(""); pg.after(dots); let raf = 0;
      pg.addEventListener("scroll", () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const w = pg.firstElementChild?.getBoundingClientRect().width || 1; const i = Math.round(Math.abs(pg.scrollLeft) / (w + 12)); [...dots.children].forEach((d, k) => d.classList.toggle("on", k === Math.min(n - 1, i))); }); }, { passive: true }); }
    // أكورديون المهارات: الأولى مفتوحة
    $$(".sgroup", app).forEach((g, i) => { if (g.dataset.acc) return; g.dataset.acc = "1"; const h = g.querySelector("h3"); if (!h) return; if (i > 0) g.classList.add("folded"); h.setAttribute("role", "button"); h.tabIndex = 0; const tg = () => { if (!app.classList.contains("is-narrow")) return; g.classList.toggle("folded"); }; h.addEventListener("click", tg); h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tg(); } }); });
    // الخدمات: البطاقة مطوية، تُفتح باللمس (زر الطلب يبقى ظاهراً)
    $$(".svc", app).forEach((s) => { if (s.dataset.acc) return; s.dataset.acc = "1"; s.addEventListener("click", (e) => { if (!app.classList.contains("is-narrow") || e.target.closest("a, button")) return; s.classList.toggle("open"); }); });
    // الأوزان: مطوية خلف عنوانها
    const w = $(".card.weights", app); if (w && !w.dataset.acc) { w.dataset.acc = "1"; const h = w.querySelector("h3"); if (h) { h.setAttribute("role", "button"); h.tabIndex = 0; w.classList.add("folded"); const tg = () => { if (app.classList.contains("is-narrow")) w.classList.toggle("folded"); }; h.addEventListener("click", tg); h.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tg(); } }); } }
  };
  apply(); mq.addEventListener("change", apply);
}

