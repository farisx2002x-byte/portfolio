/* صفحة الطباعة: البورتفوليو كاملا في نسخة مختصرة على A4 — تولد من ملفات المحتوى نفسها.
   الوصول: /print، أو زر «اطبع البورتفوليو»، أو Ctrl/⌘+P من الصفحة الرئيسية. ?auto يفتح نافذة الطباعة تلقائيا. */
import { loadContent, initLang, state, t, L, has, esc, $, $$, fmtDate, drawQR, setMeta } from "./core.js";

const UI = {
  ar: { title: "البورتفوليو المختصر", kicker: "نسخة للطباعة", print: "اطبع / احفظ PDF", back: "العودة إلى الموقع", lang: "English", hint: "مقاس A4 جاهز للطباعة", pages: "صفحة", toc: "محتويات هذه النسخة", ready: "نزل النسخة الجاهزة PDF",
    now: "الشركات التي عملت معها", exp: "الخبرات", edu: "التعليم", projects: "المشاريع", allp: "كل المشاريع", posters: "البوسترات واللوحات", videos: "الأعمال المرئية", skills: "المهارات", tools: "الأدوات", certs: "الشهادات والتكريمات", langs: "اللغات", services: "الخدمات", contact: "تواصل",
    projects_n: "مشروعا", posters_n: "بوسترا ولوحة", videos_n: "عملا مرئيا", certs_n: "شهادة وتكريما", orgs_n: "شركات عملت معها", team: "عمل جماعي", individual: "فردي", ongoing: "مستمر", present: "حتى الآن", site: "الموقع الكامل", printed: "طبعت في", of: "من", web: "النسخة التفاعلية مع كل الشرائح والفيديوهات والخرائط على", full: "الكاملة", from: "من", level: "المستوى" },
  en: { title: "Condensed portfolio", kicker: "Print edition", print: "Print / Save PDF", back: "Back to the site", lang: "العربية", hint: "Prints on A4 · colours and images included", pages: "pages", toc: "In this edition", ready: "Download the ready PDF",
    now: "Companies I have worked with", exp: "Experience", edu: "Education", projects: "Projects", allp: "All projects", posters: "Posters & boards", videos: "Video works", skills: "Skills", tools: "Tools", certs: "Certificates & honours", langs: "Languages", services: "Services", contact: "Contact",
    projects_n: "projects", posters_n: "posters & boards", videos_n: "video works", certs_n: "certificates & honours", orgs_n: "companies", team: "team work", individual: "individual", ongoing: "ongoing", present: "present", site: "Full site", printed: "Printed", of: "of", web: "The interactive version with every slide, video and map lives at", full: "full", from: "from", level: "level" },
};
let c, u;
const dots = (n) => `<span class="dots" aria-label="${n}/5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
const siteUrl = () => (c.site.siteUrl || location.origin).replace(/\/$/, "");
const foot = (n, total) => `<div class="pfoot"><span>${esc(siteUrl().replace(/^https?:\/\//, ""))}</span><span class="ar">${esc(L(c.profile.name))} · ${esc(u.title)}</span><span>${n} / ${total}</span></div>`;
const page = (html) => `<section class="page">${html}</section>`;
const h2 = (n, title, small = "") => `<h2 class="ph2"><span class="n">${n}</span>${esc(title)}${small ? `<small>${esc(small)}</small>` : ""}</h2>`;
const chunk = (arr, size) => { const out = []; for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size)); return out; };

function headerHtml() {
  const p = c.profile, ct = p.contact || {};
  const lines = [has(p.location) ? L(p.location) : "", ct.email, ct.linkedin ? `<span class="mono">${esc(ct.linkedin.replace(/^https?:\/\/(www\.)?/, ""))}</span>` : "", `<span class="mono">${esc(siteUrl().replace(/^https?:\/\//, ""))}</span>`].filter(Boolean);
  const cur = c.experience.filter((e) => e.type !== "volunteer" && e.id !== "volunteering");
  const nums = [[c.projects.length, u.projects_n], [c.posters.filter((x) => x.publishable !== false).length, u.posters_n], [c.videos.filter((v) => !v.demo).length, u.videos_n], [c.certificates.length, u.certs_n], [new Set(cur.map((e) => L(e.orgShort) || L(e.org))).size, u.orgs_n]].filter((x) => x[0]);
  return `<header class="phead"><div><div class="kick">${esc(u.kicker)} · ${esc(u.title)}</div><h1>${esc(L(p.name))}</h1>${has(p.title) ? `<div class="t">${esc(L(p.title))}</div>` : ""}${has(p.tagline) ? `<div class="tag">${esc(L(p.tagline))}</div>` : ""}</div>
    <div class="c"><canvas id="pqr" width="96" height="96"></canvas>${lines.map((x) => x.startsWith("<span") ? x : esc(x)).join("<br>")}</div></header>
    <div class="pnums">${nums.map(([n, l]) => `<div><b>${n}</b><span>${esc(l)}</span></div>`).join("")}</div>
    ${has(p.bio) ? `<p class="pbio">${esc(L(p.bio))}</p>` : ""}`;
}
function nowHtml() {
  const cur = c.experience.filter((e) => e.type !== "volunteer" && e.id !== "volunteering").sort((a, b) => (b.end === "present") - (a.end === "present"));
  if (!cur.length) return "";
  return h2("01", u.now) + `<div class="pnow">${cur.map((e) => `<div>${e.logo ? `<img src="${esc(e.logo)}" alt="">` : ""}<b>${esc(L(e.orgShort) || L(e.org))}</b><span>${esc(L(e.role))}</span><small>${e.end && e.end !== "present" ? (state.lang === "ar" ? `من ${esc(fmtDate(e.start))} إلى ${esc(fmtDate(e.end))}` : `${esc(fmtDate(e.start))} – ${esc(fmtDate(e.end))}`) : `${esc(u.from)} ${esc(fmtDate(e.since || e.start))} · ${esc(u.ongoing)}`}</small></div>`).join("")}</div>`;
}
function expHtml() {
  return h2("02", u.exp) + c.experience.map((e) => `<div class="pitem"><b>${esc(L(e.role))}</b><span class="d">${esc(fmtDate(e.start))} – ${e.end && e.end !== "present" ? esc(fmtDate(e.end)) : esc(u.present)}</span>${has(e.org) ? `<span class="o">${esc(L(e.org))}${has(e.location) ? ` · ${esc(L(e.location))}` : ""}</span>` : ""}${has(e.summary) ? `<p>${esc(L(e.summary))}</p>` : ""}</div>`).join("");
}
function eduHtml(n) {
  if (!c.education.length) return "";
  return h2(n, u.edu) + c.education.map((e) => `<div class="pitem"><b>${esc(L(e.degree))}</b><span class="d">${e.end ? esc(e.end) : ""}</span>${has(e.institution) ? `<span class="o">${esc(L(e.institution))}</span>` : ""}${has(e.notes) ? `<p>${esc(L(e.notes))}</p>` : ""}</div>`).join("");
}
function projCard(p) {
  const meta = [p.year, p.type ? t("type." + p.type) : "", p.team ? u.team : ""].filter(Boolean).join(" · ");
  return `<article class="pcardp${p.featured ? " feat" : ""}"><div class="cov">${p.cover ? `<img src="${esc(p.cover)}" alt="" loading="eager">` : `<i class="ph"><span>${esc((p.categories || []).map((k) => t("cat." + k) || k).slice(0, 2).join(" · ") || "")}</span><b>${esc(String(p.year || ""))}</b></i>`}</div><div class="b"><div class="m">${esc(meta)}</div><b>${esc(L(p.title))}</b>${has(p.summary) ? `<p>${esc(L(p.summary))}</p>` : ""}${has(p.role) ? `<span class="r">${esc(L(p.role))}</span>` : ""}</div></article>`;
}
function projectsPages(startNo) {
  const wip = c.projects.filter((p) => !has(p.cover)), list = c.projects.filter((p) => has(p.cover)).sort((a, b) => (a.featured === b.featured ? 0 : a.featured ? -1 : 1) || (b.year || 0) - (a.year || 0));
  const groups = chunk(list, 12); // 4×3 لكل صفحة
  return groups.map((g, i) => h2(startNo, `${u.projects}${groups.length > 1 ? ` — ${i + 1}/${groups.length}` : ""}`, `${list.length} ${u.projects_n}`) + `<div class="ppgrid">${g.map(projCard).join("")}</div>${i === groups.length - 1 && wip.length ? `<p class="pbio" style="margin-top:5mm"><b>${esc(t("wip_h"))}:</b> ${wip.map((p) => esc(L(p.title))).join(state.lang === "ar" ? "، " : ", ")}</p>` : ""}`);
}
function postersHtml(n) {
  const ps = c.posters.filter((x) => x.publishable !== false && x.image);
  if (!ps.length) return "";
  return h2(n, u.posters, `${ps.length}`) + `<div class="pposters">${ps.map((x) => `<figure><img src="${esc(x.image)}" alt=""><figcaption>${esc(L(x.title))}${x.size ? ` · ${esc(x.size)}` : ""}</figcaption></figure>`).join("")}</div>`;
}
function videosHtml(n) {
  const vs = c.videos.filter((v) => !v.demo);
  if (!vs.length) return "";
  return h2(n, u.videos, `${vs.length}`) + `<div class="pvideos">${vs.map((v) => `<div>${v.poster ? `<img src="${esc(v.poster)}" alt="">` : "<span></span>"}<div><b>${esc(L(v.title))}</b><small>${esc(String(v.year || ""))}${v.kind ? ` · ${esc(v.kind)}` : ""}</small></div></div>`).join("")}</div>`;
}
function skillsHtml(n) {
  const g = c.skills.groups || [], tools = c.skills.tools || [];
  if (!g.length && !tools.length) return "";
  return h2(n, u.skills) + `<div class="pskills">${g.map((x) => `<div class="g"><b>${esc(L(x.title))}</b>${(x.items || []).map((s) => `<div class="row"><span>${esc(L(s.name))}</span>${s.level ? dots(s.level) : ""}</div>`).join("")}</div>`).join("")}</div>` +
    (tools.length ? `<div style="margin-top:3mm"><b style="font-size:9.5pt">${esc(u.tools)}</b><div class="ptools" style="margin-top:1.5mm">${tools.map((x) => `<span>${esc(x.name)}${x.level ? `<b>${x.level}/5</b>` : ""}</span>`).join("")}</div></div>` : "");
}
function certsHtml(n) {
  if (!c.certificates.length) return "";
  const cat = t("cert_cat") || {};
  return h2(n, u.certs, `${c.certificates.length}`) + `<div class="two">${c.certificates.map((x) => `<div class="pitem"><b>${esc(L(x.title))}</b><span class="d">${esc(fmtDate(x.date))}</span><span class="o">${has(x.issuer) ? esc(L(x.issuer)) : ""}${x.category && cat[x.category] ? ` · ${esc(cat[x.category])}` : ""}</span></div>`).join("")}</div>`;
}
function tailHtml(n) {
  const p = c.profile; const langs = (p.languages || []).filter((l) => has(l.name)); const svc = c.services || [];
  let out = "";
  if (svc.length) out += h2(n, u.services) + `<div class="psvc">${svc.map((s) => `<div><b>${esc(L(s.title))}</b><span>${esc(L(s.description))}</span></div>`).join("")}</div>`;
  if (langs.length) out += h2(String(+n + 1).padStart(2, "0"), u.langs) + `<div class="pinline">${langs.map((l) => `<span><b>${esc(L(l.name))}</b>${has(l.level) ? ` — ${esc(L(l.level))}` : ""}</span>`).join("")}</div>`;
  out += `<p class="pbio" style="margin-top:4mm">${esc(u.web)} <span class="mono" dir="ltr">${esc(siteUrl().replace(/^https?:\/\//, ""))}</span></p>`;
  return out;
}

function render() {
  u = UI[state.lang] || UI.ar;
  const parts = [];
  // الصفحة 1: الترويسة + الآن + الخبرات
  parts.push(headerHtml() + nowHtml() + expHtml());
  // المشاريع: 12 لكل صفحة (4×3)
  const pp = projectsPages("03"); pp.forEach((x) => parts.push(x));
  // البوسترات + الفيديو + التعليم
  parts.push(postersHtml("04") + videosHtml("05") + eduHtml("06"));
  // المهارات والأدوات
  parts.push(skillsHtml("07"));
  // الشهادات + الخدمات + اللغات
  parts.push(certsHtml("08") + tailHtml("09"));
  const total = parts.length;
  $("#app").innerHTML = parts.map((html, i) => page(html + foot(i + 1, total))).join("");
  const date = new Date().toLocaleDateString(state.lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB", { year: "numeric", month: "long", day: "numeric" });
  $("#ptoolbar").innerHTML = `<a class="btn btn-ghost btn-sm" href="index.html">← ${esc(u.back)}</a><button class="btn btn-ghost btn-sm" type="button" id="plang">${esc(u.lang)}</button><span class="sp"></span><small>${esc(u.hint)} · ${total} ${esc(u.pages)} · ${esc(u.printed)} ${esc(date)}</small><a class="btn btn-ghost btn-sm" href="files/cv/Faris-AlAsmari-Portfolio-AR.pdf" download>⤓ ${esc(u.ready)}</a><button class="btn btn-primary btn-sm" type="button" id="pprint">🖨 ${esc(u.print)} <kbd>Ctrl+P</kbd></button>`;
  $("#pprint").onclick = () => print();
  $("#plang").onclick = () => { const n = state.lang === "ar" ? "en" : "ar"; try { localStorage.setItem("fa-lang", n); } catch {} state.lang = n; document.documentElement.lang = n; document.documentElement.dir = n === "en" ? "ltr" : "rtl"; render(); };
  const q = $("#pqr"); if (q) drawQR(q, siteUrl()).then((ok) => { if (!ok) q.remove(); });
  setMeta(`${u.title} · ${L(c.profile.name)}`, L(c.profile.tagline), c.site.seo?.ogImage);
}

(async () => {
  c = await loadContent(); initLang(c.site.defaultLang || "ar"); render();
  document.body.classList.remove("preload");
  if (new URLSearchParams(location.search).has("auto")) { const imgs = $$("img"); await Promise.all(imgs.map((im) => im.complete ? 1 : new Promise((r) => { im.onload = im.onerror = r; }))); setTimeout(() => print(), 400); }
})();
