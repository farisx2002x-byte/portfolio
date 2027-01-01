/* ─────────────────────────────────────────────
   الجولة الموجهة: زر «جولة» يأخذ الزائر (أو لجنة التقييم) قسما قسما،
   مع شرح قصير لكل قسم وتشغيل تلقائي لتفاعله (اختيار زر، فتح منطقة على الخريطة، سحب كتاب، فتح ملف…).
   ───────────────────────────────────────────── */
import { state, $, $$, esc, reduce } from "./core.js";

const STEPS = [
  { id: "top", sel: "#hero", ar: ["البداية", "انزل في الصفحة وستظهر مراحل العمل: رفع الموقع، ثم التحليل، ثم التخطيط، ثم البناء."], en: ["Start", "The city builds itself as you scroll, in the order I work: survey, analyse, plan, build."] },
  { id: "now", sel: "#now", ar: ["الخبرة العملية", "الشركات التي عملت معها: ORE X وحلول المعلومات الجوية ما زلت أعمل معهما، وحافل انتهى عقدي معها في ديسمبر 2026. وتظهر مدة العمل في كل شركة."], en: ["Work experience", "Companies I have worked with: ORE X and Air Information Solutions are ongoing, and my Hafil contract ended in December 2026. Each bar shows the period."] },
  { id: "model", sel: "#model", ar: ["ماذا تبحث عنه؟", "اختر المجال الذي يهمك، وتظهر المشاريع الأقرب له أولا."], en: ["What are you looking for?", "Pick a field and the closest projects come first."] },
  { id: "projects", sel: "#projects", ar: ["المشاريع", "افتح أي مشروع لتصفح شرائحه، والملف الكامل يرسل بعد الموافقة."], en: ["Projects", "Open any project to flip through its slides; full decks on request."] },
  { id: "compare", sel: "#compare", ar: ["من الصورة إلى الخريطة", "حرك الخط بين صورة الدرون لحي الحرازات وخريطة ارتفاع المباني."], en: ["From photo to map", "Drag the line between the drone photo of Al-Harazat and the height map."] },
  { id: "atlas", sel: "#atlas", ar: ["الخريطة", "كل مبنى يمثل مشروعا، وارتفاعه حسب عدد صفحات العرض. اضغط أي مبنى للانتقال إلى موقعه."], en: ["The atlas", "The Kingdom as a model; every building is one work, as tall as its deck. Tap one to fly there."],
    demo: () => { const p = $('.prov[data-prov="makkah"]'); if (p) { p.dispatchEvent(new MouseEvent("click", { bubbles: true })); } } },
  { id: "library", sel: "#library-sec", ar: ["المكتبة", "كل كتاب عرض تقديمي كامل. حرك الكتب واضغط أي واحد لتصفحه."], en: ["The library", "Every book is a full presentation. Move through them and open one."],
    demo: () => $("#library [data-lb=next]")?.click() },
  { id: "tapes", sel: "#tapes", ar: ["غرفة الفيديو", "اضغط الشاشة أو أي فيديو تحتها للتشغيل."], en: ["Video room", "Press the screen or any film below it to play."] },
  { id: "posters", sel: "#posters", ar: ["البوسترات", "بوسترات ولوحات المشاريع. اضغط أي لوحة لعرضها بحجم كبير."], en: ["Posters", "Posters and boards on one wall. Drag along and open any sheet to read it full size."] },
  { id: "certificates", sel: "#certificates", ar: ["الشهادات", "افتح أي ملف لعرض شهاداته. البيانات الشخصية مخفية في الصور."], en: ["Certificates", "Folders on a desk: open one and the certificates fan out; personal data is masked."],
    demo: () => { const f = $(".folder"); if (f) f.click(); } },
  { id: "journey", sel: "#experience-section", ar: ["المسيرة", "الدراسة والعمل والتطوع والتكريم بالترتيب الزمني."], en: ["The journey line", "Stations in date order — study, work, volunteering, honours — all drawn from the site's own data."],
    demo: () => { const st = $$(".journey .st"); const g = st[Math.max(0, st.length - 3)]; if (g) g.dispatchEvent(new Event("pointerenter")); } },
  { id: "about", sel: "#about", ar: ["نبذة عني", "من أنا، وأعمالي على مخطط واحد كل قطعة فيه مشروع، وطموحي."], en: ["About me", "Who I am, my work as one parcel map where every plot is a project, and my ambition."] },
  { id: "skills", sel: "#skills", ar: ["المهارات", "اختر مجالا أو مهارة لترى مشاريعها، وتحتها كل البرامج التي أستخدمها."], en: ["Skills", "Pick a field or skill to see its projects, with every tool I use below."] },
  { id: "contact", sel: "#contact", ar: ["تواصل", "للتواصل عبر الواتساب أو البريد. شكرا لوقتكم."], en: ["Contact", "WhatsApp and email; any file request comes to me for approval. Thank you."] },
];
const UI = { ar: { tour: "جولة", of: "من", next: "التالي", prev: "السابق", end: "إنهاء", auto: "تلقائي", hint: "← → للتنقل · Esc للخروج" }, en: { tour: "Tour", of: "of", next: "Next", prev: "Back", end: "End", auto: "Auto", hint: "← → to move · Esc to exit" } };
const s = (k) => (UI[state.lang] || UI.ar)[k];

export function initTour() {
  const steps = STEPS.filter((st) => $(st.sel)); if (!steps.length) return;
  let i = -1, timer = null, box = null;
  const closeAll = () => { $$(".tour-focus").forEach((e) => e.classList.remove("tour-focus")); };
  const render = () => { const st = steps[i]; const tx = state.lang === "ar" ? st.ar : st.en;
    box.innerHTML = `<div class="tour-k mono">${i + 1} ${esc(s("of"))} ${steps.length}</div><b>${esc(tx[0])}</b><p>${esc(tx[1])}</p><div class="tour-dots">${steps.map((_, k) => `<i class="${k === i ? "on" : k < i ? "done" : ""}"></i>`).join("")}</div><div class="tour-acts"><button type="button" data-t="prev" ${i === 0 ? "disabled" : ""}>‹ ${esc(s("prev"))}</button><button type="button" data-t="auto" aria-pressed="${!!timer}">▸ ${esc(s("auto"))}</button><button type="button" class="pri" data-t="next">${i === steps.length - 1 ? esc(s("end")) : esc(s("next")) + " ›"}</button></div><small>${esc(s("hint"))}</small>`;
    $$("[data-t]", box).forEach((b) => b.addEventListener("click", () => { const a = b.dataset.t; if (a === "prev") go(i - 1); else if (a === "next") { if (i === steps.length - 1) stop(); else go(i + 1); } else toggleAuto(); })); };
  const go = (n) => { if (n < 0 || n >= steps.length) return; i = n; const st = steps[i]; const el = $(st.sel); closeAll(); el.classList.add("tour-focus");
    const y = el.getBoundingClientRect().top + scrollY - 72; scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); render();
    if (st.demo) setTimeout(() => { try { st.demo(); } catch {} }, reduce ? 50 : 900); };
  const toggleAuto = () => { if (timer) { clearInterval(timer); timer = null; } else { timer = setInterval(() => { if (i >= steps.length - 1) stop(); else go(i + 1); }, 9000); } render(); };
  const stop = () => { if (!box) return; clearInterval(timer); timer = null; box.classList.add("out"); setTimeout(() => { box.remove(); box = null; }, 400); closeAll(); document.body.classList.remove("touring"); i = -1; };
  const start = () => { if (box) { stop(); return; } box = document.createElement("div"); box.className = "tour-box"; document.body.appendChild(box); document.body.classList.add("touring"); go(0); };
  document.addEventListener("keydown", (e) => { if (!box) return; if (e.key === "Escape") stop(); const rtl = document.documentElement.dir === "rtl"; if (e.key === "ArrowRight") go(i + (rtl ? -1 : 1)); if (e.key === "ArrowLeft") go(i + (rtl ? 1 : -1)); });
  // زر في القائمة
  const mount = () => { const tools = $(".nav-tools"); if (!tools || $("#tour-btn")) return; const b = document.createElement("button"); b.id = "tour-btn"; b.className = "btn btn-ghost btn-sm tour-btn"; b.type = "button"; b.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3l14 9-14 9z"/></svg> ${esc(s("tour"))}`; b.addEventListener("click", start); tools.prepend(b); };
  mount(); document.addEventListener("langchange", () => { stop(); setTimeout(mount, 50); });
  if (location.hash === "#tour") setTimeout(start, 2800);
}
