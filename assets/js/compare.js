/* ─────────────────────────────────────────────
   من الصورة إلى الخريطة: صورة الدرون لحي الحرازات وخريطة الارتفاعات المستخرجة منها،
   بنفس الإحداثيات تماما، والخط بينهما يتحرك بالسحب أو بالأسهم.
   المصدر: مسح فارس بالدرون (DJI Mavic 3 Multispectral) ومعالجة Agisoft Metashape؛ الارتفاع = نموذج السطح ناقص نموذج الأرض.
   ───────────────────────────────────────────── */
import { state, esc, $, reduce } from "./core.js";

const T = {
  ar: { h: "من صورة الدرون إلى الخريطة", lead: "صورت حي الحرازات بالدرون بنفسي، ثم حولت الصور إلى خريطة تبين ارتفاع كل مبنى وشجرة عن الأرض. حرك الخط لترى الفرق.", a: "صورة الدرون", b: "خريطة الارتفاع", src: "تصوير بطائرة DJI Mavic 3 ومعالجة ببرنامج Agisoft Metashape.", open: "شاهد المشروع كاملا", slide: "حرك بين الصورة والخريطة", key: "الارتفاع عن الأرض بالمتر", rows: [["المساحة المصورة", "87.5 هكتار"], ["دقة الصورة على الأرض", "7 سم"], ["مواقع تجمع مياه الأمطار في الشوارع", "128 موقعا"]] },
  en: { h: "From drone photo to map", lead: "I flew over Al-Harazat district myself, then turned the photos into a map showing how high every building and tree stands above the ground. Drag the line to compare.", a: "Drone photo", b: "Height map", src: "Flown with a DJI Mavic 3 and processed in Agisoft Metashape.", open: "See the full project", slide: "Drag between the photo and the map", key: "Metres above ground", rows: [["Area surveyed", "87.5 ha"], ["Ground detail", "7 cm"], ["Spots where rain collects in streets", "128"]] },
};
const ID = "harazat-urp462";
export function compareHtml(c) {
  if (!c.projects.some((p) => p.id === ID)) return ""; const x = T[state.lang] || T.ar;
  return `<div class="cmp" id="compare"><div class="cmp-txt"><h3>${esc(x.h)}</h3><p>${esc(x.lead)}</p>
      <table><tbody>${x.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table>
      <a class="btn btn-primary" href="project.html?id=${ID}">${esc(x.open)}</a><small>${esc(x.src)}</small></div>
    <figure class="cmp-fig"><div class="cmp-map" id="cmp-map" style="--x:50%"><img src="media/compare/harazat-height.webp" alt="${esc(x.b)}" loading="lazy" decoding="async" draggable="false"><img class="cmp-b" src="media/compare/harazat-photo.webp" alt="${esc(x.a)}" loading="lazy" decoding="async" draggable="false">
      <span class="cmp-l">${esc(x.a)}</span><span class="cmp-r">${esc(x.b)}</span><i class="cmp-bar" aria-hidden="true"><b></b></i><input type="range" min="5" max="95" value="50" aria-label="${esc(x.slide)}"></div>
      <figcaption><span>${esc(x.key)}</span><i class="cmp-key" dir="ltr"><b>0</b><b>2</b><b>4</b><b>7</b><b>+11</b></i></figcaption></figure></div>`;
}
export function initCompare() {
  const m = $("#cmp-map"); if (!m) return; const r = $("input", m); let touched = false;
  const set = (v) => m.style.setProperty("--x", v + "%");
  r.addEventListener("input", () => { touched = true; set(r.value); }); r.addEventListener("pointerdown", () => { touched = true; });
  /* أول ظهور: الخط يتحرك مرة واحدة ليعرف الزائر أنه قابل للسحب */
  if (!reduce && "IntersectionObserver" in window) { const io = new IntersectionObserver((e) => { if (!e[0].isIntersecting) return; io.disconnect(); let t0 = 0; const f = (t) => { if (touched) return; t0 ||= t; const k = Math.min(1, (t - t0) / 2600); const v = 50 + Math.sin(k * Math.PI * 2) * 34 * (1 - k * .15); r.value = v; set(v.toFixed(2)); if (k < 1) requestAnimationFrame(f); else { r.value = 50; set(50); } }; setTimeout(() => requestAnimationFrame(f), 500); }, { threshold: .55 }); io.observe(m); }
}
