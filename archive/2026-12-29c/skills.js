/* ─────────────────────────────────────────────
   اهتمامي بالتخطيط: ثلاثة مشاهد مرسومة وخط سير للخطوات التالية.
   المهارات والمشاريع: تختار مجالا أو مهارة فتظهر أغلفة المشاريع المرتبطة بها.
   الأدوات: شعار كل برنامج كأيقونات سطح المكتب.
   ───────────────────────────────────────────── */
import { state, t, L, has, esc, $, $$ } from "./core.js";
import { ico, projectHref, evidenceModal } from "./app-shared.js";
import { MOTIFS } from "./themes.js";

const AR = () => state.lang !== "en";
const plural = (n, one, two, few, many) => n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const nProj = (n) => AR() ? plural(n, "مشروع واحد", "مشروعان", "مشاريع", "مشروعا") : `${n} ${n === 1 ? "project" : "projects"}`;
const nCert = (n) => AR() ? plural(n, "شهادة واحدة", "شهادتان", "شهادات", "شهادة") : `${n} ${n === 1 ? "certificate" : "certificates"}`;
const nExp = (n) => AR() ? plural(n, "خبرة عملية واحدة", "خبرتان عمليتان", "خبرات عملية", "خبرة عملية") : `${n} work ${n === 1 ? "role" : "roles"}`;

/* ═════ اهتمامي بالتخطيط ═════ */
const person = (x, y, c, h = 1, cls = "") => `<g class="${cls}" transform="translate(${x} ${y}) scale(${h})"><path class="${c}" d="M-7 22V8a7 7 0 0 1 14 0v14z"/><circle class="skin" cx="0" cy="-5" r="5.500"/></g>`;
const tree = (x, y, s = 1, d = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="trunk" d="M0 0v-18"/><g class="v-sway" style="--d:${d}ms"><circle class="c1" cx="0" cy="-28" r="13"/><circle class="t2" cx="-7" cy="-22" r="8"/></g></g>`;
const SCENE = {
  /* شارع مظلل ومحلات قريبة وناس تمشي */
  why: `<circle class="c2 v-sun" cx="268" cy="34" r="14"/><path class="t1" d="M18 62h58v84H18z"/><path class="t2" d="M84 38h66v108H84z"/><path class="t1" d="M158 74h70v72h-70z"/>${[[96, 50], [120, 50], [96, 72], [120, 72], [28, 74], [50, 74], [170, 86], [198, 86]].map(([x, y], i) => `<rect class="win v-win" style="--d:${i * 400}ms" x="${x}" y="${y}" width="14" height="12" rx="2"/>`).join("")}<path class="pap" d="M94 112h46v34H94z"/><path class="c3" d="M88 100h58l-5 14H93z"/><path class="pap" d="M168 116h50v30h-50z"/><path class="c2" d="M162 106h62l-5 12h-52z"/><path class="gd" d="M0 146h320v26H0z"/><path class="rd" d="M0 172h320v28H0z"/><path class="dash" d="M8 186h304"/>${tree(250, 146, 1.15, 0)}${tree(292, 146, .95, 500)}${tree(8, 146, .9, 900)}<g class="v-walk">${person(0, 136, "c3")}${person(18, 142, "c2", .7)}</g><g class="v-walk rev">${person(0, 138, "t3")}</g><g class="v-bus"><rect class="c1" x="0" y="168" width="62" height="22" rx="6"/><path class="win" d="M6 172h12v8H6zM22 172h12v8H22zM38 172h18v8H38z"/><circle class="ink" cx="14" cy="190" r="4.500"/><circle class="ink" cx="48" cy="190" r="4.500"/></g>`,
  /* درون يصور والخريطة ترسم نفسها على الشاشة */
  learn: `<path class="gd" d="M0 172h320v28H0z"/><path class="t3" d="M60 60h200a8 8 0 0 1 8 8v92H52V68a8 8 0 0 1 8-8z"/><path class="pap" d="M62 70h196v82H62z"/><path class="t2" d="M34 160h252l10 14H24z"/><g class="blk"><path class="t1" d="M72 78h34v26H72zM112 78h28v26h-28zM72 112h22v32H72zM100 112h40v14h-40zM160 78h40v20h-40zM206 78h42v36h-42zM160 122h26v22h-26zM192 122h56v22h-56z"/></g><path class="c1" d="M100 130h40v14h-40z"/><path class="line v-draw" pathLength="100" d="M66 107h84v41M150 107V74M150 107c26 0 34 12 52 12h50"/><g class="v-pin" style="--d:900ms"><path class="c3" d="M150 106c-9-10-11-15-11-19a11 11 0 0 1 22 0c0 4-2 9-11 19z"/><circle class="pap" cx="150" cy="87" r="4"/></g><g class="v-pin" style="--d:1700ms"><path class="c2" d="M222 118c-9-10-11-15-11-19a11 11 0 0 1 22 0c0 4-2 9-11 19z"/><circle class="pap" cx="222" cy="99" r="4"/></g><g class="v-fly"><path class="beam" d="M0 24l-22 40h44z"/><path class="armv" d="M-26 6h52"/><ellipse class="pr" cx="-26" cy="3" rx="13" ry="2.500"/><ellipse class="pr" cx="26" cy="3" rx="13" ry="2.500"/><rect class="ink" x="-13" y="4" width="26" height="13" rx="6"/><circle class="c2" cx="0" cy="19" r="4.500"/></g>`,
  /* شرح مشروع أمام حضور */
  give: `<path class="gd" d="M0 158h320v42H0z"/><rect class="t3" x="70" y="18" width="180" height="104" rx="8"/><rect class="pap" x="77" y="25" width="166" height="90" rx="4"/><path class="t1" d="M88 36h62v68H88z"/><path class="c1" d="M94 42h22v18H94zM122 42h22v30h-22z"/><path class="t2" d="M94 66h22v32H94zM122 78h22v20h-22z"/>${[[160, 72, 0], [180, 58, 300], [200, 44, 600], [220, 36, 900]].map(([x, y, d], i) => `<rect class="${["c1", "c2", "c1", "c3"][i]} v-grow" style="--d:${d}ms" x="${x}" y="${y}" width="13" height="${104 - y}"/>`).join("")}<path class="trunk" d="M120 122l-8 36M200 122l8 36"/><g>${person(278, 128, "c3", 1.35)}<path class="stick v-point" d="M268 142l-26-22"/></g>${[[40, 176, "c1"], [92, 182, "c2"], [144, 178, "t2"], [196, 183, "c3"], [250, 178, "c1"]].map(([x, y, k], i) => `<g class="v-nod" style="--d:${i * 260}ms">${person(x, y, k, 1.25)}</g>`).join("")}<g class="v-ask"><path class="pap" d="M56 128h38a7 7 0 0 1 7 7v12a7 7 0 0 1-7 7H76l-8 9v-9H56a7 7 0 0 1-7-7v-12a7 7 0 0 1 7-7z"/><circle class="t2" cx="64" cy="141" r="2.500"/><circle class="t2" cx="75" cy="141" r="2.500"/><circle class="t2" cx="86" cy="141" r="2.500"/></g>`,
};
export function driveHtml(c) {
  const d = c.profile.drive; if (!d || !has(d.why)) return ""; const next = (d.next || []).filter((x) => has(x));
  const item = (k) => `<article class="dv"><svg class="art dv-art" viewBox="0 0 320 200" aria-hidden="true" focusable="false">${SCENE[k]}</svg><h3>${esc(t("drive_" + k))}</h3><p>${esc(L(d[k]))}</p></article>`;
  return `<section class="wrap" id="drive"><h2 class="h2 rv">${t("drive_h")}</h2><p class="lead">${esc(t("drive_lead"))}</p>
    <div class="dv-grid" id="dv-grid">${["why", "learn", "give"].map(item).join("")}</div>
    ${next.length ? `<div class="dv-next"><h3>${esc(t("drive_next"))}</h3><ol>${next.map((x) => `<li>${esc(L(x))}</li>`).join("")}</ol></div>` : ""}</section>`;
}
export function initDrive() { const g = $("#dv-grid"); if (g) new IntersectionObserver((e) => g.classList.toggle("dv-on", e[0].isIntersecting), { rootMargin: "60px" }).observe(g); }

/* ═════ المهارات والمشاريع ═════ */
const MI = { planning: "grid", gis: "compass", geomatics: "drone", design: "cube", digital: "clipboard" };
const node = (id) => state.graph.skills.get(id) || { projects: [], certificates: [], experience: [] };
const uniq = (ids, k) => [...new Set(ids.flatMap((id) => node(id)[k]))];
export function skillsHtml(c, gs) {
  if (!gs.length) return ""; const tools = c.skills.tools || [];
  return `<section class="wrap" id="skills"><h2 class="h2 rv">${t("skills_h")}</h2><p class="lead">${esc(t("skills_lead"))}</p>
    <div class="sx" id="sx"><div class="sx-tabs" role="group">${gs.map((g, i) => `<button type="button" data-sg="${esc(g.id)}" aria-pressed="${i === 0}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${MOTIFS[MI[g.id]] || MOTIFS.grid}"/></svg><b>${esc(L(g.title))}</b><small>${esc(nProj(uniq(g.items.map((s) => s.id), "projects").length))}</small></button>`).join("")}</div>
      <div class="sx-body"><div class="sx-list" id="sx-list" role="group"></div><div class="sx-out" id="sx-out" aria-live="polite"></div></div></div>
    ${tools.length ? `<div class="tl-box" id="tools"><h3>${esc(t("tools_h"))}</h3><ul>${tools.map((x) => `<li>${has(x.icon) ? `<img src="${esc(x.icon)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : ""}<span>${esc(x.name)}</span></li>`).join("")}</ul></div>` : ""}</section>`;
}
export function initSkills(c, gs) {
  const root = $("#sx"); if (!root) return; const list = $("#sx-list"), out = $("#sx-out"), G = state.graph; let g = gs[0], sk = null, all = false;
  const draw = () => {
    const ids = sk ? [sk] : g.items.map((s) => s.id), name = sk ? L(g.items.find((s) => s.id === sk).name) : L(g.title);
    const ps = uniq(ids, "projects").map((id) => G.projects[id]).filter(Boolean).sort((a, b) => has(b.cover) - has(a.cover) || (a.order ?? 99) - (b.order ?? 99));
    const cov = ps.filter((p) => has(p.cover)), wip = ps.filter((p) => !has(p.cover)), cert = uniq(ids, "certificates").length, exp = uniq(ids, "experience").length;
    const facts = [ps.length && nProj(ps.length), cert && nCert(cert), exp && nExp(exp)].filter(Boolean).join(AR() ? "، " : ", ");
    const show = all ? cov : cov.slice(0, 6);
    out.innerHTML = `<div class="sx-h"><h3>${esc(name)}</h3><p>${esc(facts || (AR() ? "مهارة أستخدمها، ولم أضف لها مشروعا بعد" : "A skill I use; no project added yet"))}</p>${sk && (cert || exp) ? `<button type="button" class="btn btn-ghost btn-sm" data-ev="${esc(sk)}">${AR() ? "الشهادات والخبرات" : "Certificates and roles"}</button>` : ""}</div>
      <div class="sx-grid">${show.map((p, i) => `<a href="${projectHref(p)}" style="--i:${i}"><img src="${esc(p.cover)}" alt="" loading="lazy" decoding="async"><b>${esc(L(p.title))}</b></a>`).join("")}</div>
      ${cov.length > 6 ? `<button type="button" class="btn btn-ghost btn-sm" data-more>${all ? esc(t("show_less")) : AR() ? `عرض كل المشاريع (${cov.length})` : `Show all (${cov.length})`}</button>` : ""}
      ${wip.length ? `<p class="sx-wip">${AR() ? "قيد العمل: " : "In progress: "}${wip.map((p) => esc(L(p.title))).join(AR() ? "، " : ", ")}</p>` : ""}`;
    $$("button", list).forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.sk || null) === sk)));
  };
  const pick = () => { list.innerHTML = `<button type="button" data-sk="" aria-pressed="true">${AR() ? "كل المهارات" : "All skills"}</button>` + g.items.map((s) => { const n = node(s.id).projects.length; return `<button type="button" data-sk="${esc(s.id)}" aria-pressed="false">${esc(L(s.name))}${n ? `<small>${n}</small>` : ""}</button>`; }).join(""); draw(); };
  root.addEventListener("click", (e) => {
    const a = e.target.closest("[data-sg]"); if (a) { g = gs.find((x) => x.id === a.dataset.sg); sk = null; all = false; $$("[data-sg]", root).forEach((b) => b.setAttribute("aria-pressed", String(b === a))); pick(); return; }
    const b = e.target.closest("[data-sk]"); if (b) { sk = b.dataset.sk || null; all = false; draw(); return; }
    if (e.target.closest("[data-more]")) { all = !all; draw(); }
  });
  pick();
}
