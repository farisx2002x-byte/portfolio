/* ─────────────────────────────────────────────
   قبل وبعد: خريطة واحدة لدوار الجمل، والخط بينهما يتحرك بالسحب أو بالأسهم.
   الأرقام من نتائج محاكاة Vissim في عرض المشروع نفسه.
   ───────────────────────────────────────────── */
import { state, esc, $, reduce } from "./core.js";

const T = {
  ar: { h: "قبل وبعد: دوار الجمل", lead: "مثال من مشاريعي. نفس الدوار في ذروة الصباح قبل الحل وبعده، والأحمر يعني الزحام. حرك الخط لترى الفرق.", b: "قبل", a: "بعد", src: "النتائج من محاكاة مرورية ببرنامج PTV Vissim.", open: "شاهد المشروع كاملا", slide: "حرك للمقارنة بين قبل وبعد", rows: [["تأخير السيارة في الدوار", "53.2 ثانية", "8.5 ثانية"], ["أطول طابور على طريق الملك عبدالعزيز", "337 مترا", "63 مترا"], ["مستوى خدمة الدوار", "F", "A"]] },
  en: { h: "Before and after: the Camel Roundabout", lead: "One example from my projects: the same roundabout at the morning peak, before and after the fix. Red means congestion. Drag the line to compare.", b: "Before", a: "After", src: "Results from a PTV Vissim traffic simulation.", open: "See the full project", slide: "Drag to compare before and after", rows: [["Delay per car at the roundabout", "53.2 s", "8.5 s"], ["Longest queue on King Abdulaziz Road", "337 m", "63 m"], ["Roundabout level of service", "F", "A"]] },
};
export function compareHtml(c) {
  if (!c.projects.some((p) => p.id === "camel-roundabout")) return ""; const x = T[state.lang] || T.ar;
  return `<div class="cmp" id="compare"><div class="cmp-txt"><h3>${esc(x.h)}</h3><p>${esc(x.lead)}</p>
      <table><thead><tr><td></td><th scope="col">${esc(x.b)}</th><th scope="col">${esc(x.a)}</th></tr></thead><tbody>${x.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table>
      <a class="btn btn-primary" href="project.html?id=camel-roundabout">${esc(x.open)}</a><small>${esc(x.src)}</small></div>
    <div class="cmp-map" id="cmp-map" style="--x:50%"><img src="media/compare/camel-after.webp" alt="${esc(x.a)}" loading="lazy" decoding="async" draggable="false"><img class="cmp-b" src="media/compare/camel-before.webp" alt="${esc(x.b)}" loading="lazy" decoding="async" draggable="false">
      <span class="cmp-l">${esc(x.b)}</span><span class="cmp-r">${esc(x.a)}</span><i class="cmp-bar" aria-hidden="true"><b></b></i><input type="range" min="0" max="100" value="50" aria-label="${esc(x.slide)}"></div></div>`;
}
export function initCompare() {
  const m = $("#cmp-map"); if (!m) return; const r = $("input", m); let touched = false;
  const set = (v) => m.style.setProperty("--x", v + "%");
  r.addEventListener("input", () => { touched = true; set(r.value); }); r.addEventListener("pointerdown", () => { touched = true; });
  /* أول ظهور: الخط يتحرك مرة واحدة ليعرف الزائر أنه قابل للسحب */
  if (!reduce && "IntersectionObserver" in window) { const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); const t0 = performance.now(); const f = (t) => { if (touched) return; const k = Math.min(1, (t - t0) / 2600); const v = 50 + Math.sin(k * Math.PI * 2) * 34 * (1 - k * .15); r.value = v; set(v.toFixed(2)); if (k < 1) requestAnimationFrame(f); else { r.value = 50; set(50); } }; setTimeout(() => requestAnimationFrame(f), 500); }, { threshold: .55 }); io.observe(m); }
}
