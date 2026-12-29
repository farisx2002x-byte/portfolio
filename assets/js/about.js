/* ─────────────────────────────────────────────
   نبذة عني: صورة وتعريف مختصر، ثم «مخطط أعمالي»: كل قطعة أرض مشروع ملون بمجاله، ثم الطموح والخطوات إليه.
   كل الأعداد محسوبة من المحتوى.
   ───────────────────────────────────────────── */
import { state, t, L, has, esc, $, $$ } from "./core.js";
import { projectHref } from "./app-shared.js";
import { computeNumbers } from "./infographic.js";

const AR = () => state.lang !== "en";
/* ألوان المخطط نفسها التي تظهر في بداية المدينة */
const USE = { planning: "#F2CF66", transport: "#DB6F55", "urban-design": "#EFA765", sustainability: "#7DBB83", gis: "#6FA8CF", regional: "#8FCDB6", geomatics: "#4FA8A0", design: "#E9B9A0", digital: "#A9C4CC" };
const N = { projects: [["مشروع", "مشاريع", "مشروعا"], "projects"], boards: [["بوستر", "بوسترات", "بوسترا"], "posters"], certs: [["شهادة وتكريم", "شهادات وتكريمات", "شهادة وتكريما"], "certificates and honours"], cities: [["مدينة", "مدن على الخريطة", "مدينة على الخريطة"], "cities on the map"] };
const word = (k, n) => AR() ? N[k][0][n < 3 ? 0 : n <= 10 ? 1 : 2] : N[k][1];

export function aboutHtml(c) {
  const p = c.profile; if (!has(p.lead) && !has(p.bio)) return ""; const ar = AR(), e = c.education[0];
  const work = c.experience.filter((x) => x.end === "present" && has(x.orgShort)).map((x) => L(x.orgShort).split(" · ")[0]);
  const facts = [
    e && [ar ? "الدراسة" : "Study", `${L(e.degree)}، ${L(e.institution).split(" · ").slice(0, 1)}`.replace("،", ar ? "،" : ","), `${ar ? "التخرج المتوقع" : "Expected"} ${e.end}`],
    work.length && [ar ? "العمل الآن" : "Working with", work.join(ar ? "، " : ", ")],
    [ar ? "التكريم" : "Honour", ar ? "شهادة التفوق للعام الجامعي 2025–2026" : "Certificate of Excellence 2025–2026"],
    (p.languages || []).length && [ar ? "اللغات" : "Languages", p.languages.map((l) => `${L(l.name)} (${L(l.level)})`).join(ar ? "، " : ", ")],
  ].filter(Boolean);
  const nums = computeNumbers(c).filter((n) => N[n.k]);
  const by = new Map(); for (const x of c.projects) { const k = (x.categories || [])[0]; if (k) by.set(k, [...(by.get(k) || []), x]); }
  const groups = [...by.entries()].sort((a, b) => b[1].length - a[1].length); const next = ((p.drive || {}).next || []).filter((x) => has(x));
  const cat = (k) => { const v = t("cat." + k); return v === "cat." + k ? k : v; };
  return `<section class="wrap" id="about"><h2 class="h2 rv">${t("about_h")}</h2>
    <div class="ab"><figure class="ab-ph">${has(p.photo) ? `<img src="${esc(p.photo)}" alt="${esc(L(p.name))}" width="900" height="900" loading="lazy" decoding="async">` : ""}</figure>
      <div class="ab-tx"><p class="ab-lead">${esc(L(has(p.lead) ? p.lead : p.bio))}</p>
        <dl>${facts.map((f) => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}${f[2] ? `<small>${esc(f[2])}</small>` : ""}</dd></div>`).join("")}</dl>
        <a class="btn btn-primary" href="cv.html">${ar ? "السيرة الذاتية" : "Open my CV"}</a></div></div>
    <div class="pm" id="pm"><div class="pm-h"><h3>${ar ? "أعمالي على مخطط واحد" : "My work on one plan"}</h3><p>${ar ? "كل قطعة مشروع، ولونها مجاله. اضغط أي قطعة لتفتح مشروعها." : "Each plot is a project, coloured by its field. Select a plot to open it."}</p></div>
      <div class="pm-map">${groups.map(([k, xs]) => `<div class="pm-b" style="--n:${Math.max(1, Math.ceil(xs.length / 2))};--c:${USE[k] || "#A9C4CC"}"><div class="pm-g">${xs.map((x, i) => `<a href="${projectHref(x)}" aria-label="${esc(L(x.title))}" data-t="${esc(L(x.title))}"${xs.length % 2 && i === xs.length - 1 ? ' class="tall"' : ""}><i></i></a>`).join("")}</div><span>${esc(cat(k))} <b>${xs.length}</b></span></div>`).join("")}</div>
      <p class="pm-t" aria-hidden="true" data-d="${ar ? "مرر على قطعة لترى اسم مشروعها" : "Hover a plot to see its project"}">${ar ? "مرر على قطعة لترى اسم مشروعها" : "Hover a plot to see its project"}</p>
      <ul class="ab-n">${nums.map((n) => `<li><b data-count="${n.v}">${n.v}</b>${esc(word(n.k, n.v))}</li>`).join("")}</ul></div>
    ${has(p.ambition) ? `<div class="am" id="ambition"><h3>${ar ? "طموحي" : "My ambition"}</h3><p>${esc(L(p.ambition))}</p>${next.length ? `<div class="dv-next"><h4>${ar ? "خطواتي القادمة" : "Next steps"}</h4><ol>${next.map((x) => `<li>${esc(L(x))}</li>`).join("")}</ol></div>` : ""}</div>` : ""}</section>`;
}
export function initAbout() {
  const m = $("#pm"); if (!m) return; const o = $(".pm-t", m); const show = (a) => { o.textContent = a ? a.dataset.t : o.dataset.d; o.classList.toggle("on", !!a); };
  $$(".pm-g a", m).forEach((a) => { a.addEventListener("pointerenter", () => show(a)); a.addEventListener("pointerleave", () => show(null)); a.addEventListener("focus", () => show(a)); a.addEventListener("blur", () => show(null)); });
  new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { m.classList.add("built"); io.disconnect(); } }, { threshold: .25 }).observe(m);
}
