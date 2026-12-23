/* ─────────────────────────────────────────────
   معرض البوسترات: جدار تعلق عليه اللوحات بمقاساتها الحقيقية، تتصفحه بالسحب أو الأسهم،
   والضغط على لوحة يفتحها كبيرة للقراءة.
   ───────────────────────────────────────────── */
import { state, t, L, has, esc, $, $$, reduce } from "./core.js";
import { projectHref, gateBtn, bindRequests } from "./app-shared.js";
const ar = () => state.lang === "ar";
const KINDS = { all: ["الكل", "All"], poster: ["بوسترات", "Posters"], board: ["لوحات استديو", "Studio boards"], hand: ["رسم يدوي", "Hand drawn"], mural: ["جداريات", "Murals"] };
const kn = (k) => (KINDS[k] || KINDS.poster)[ar() ? 0 : 1];

export function galleryHtml(posters) {
  const list = posters.filter((x) => has(x.image)); if (!list.length) return "";
  const kinds = ["all", ...Object.keys(KINDS).filter((k) => k !== "all" && list.some((x) => (x.kind || "poster") === k))];
  return `<section id="posters"><div class="wrap gal-head"><div><h2 class="h2">${t("posters_h")}</h2><p class="lead">${esc(t("posters_lead"))}</p></div>
    <div class="gal-ctl"><div class="filters" role="group">${kinds.map((k) => `<button class="chip" type="button" data-gk="${k}" aria-pressed="${k === "all"}">${esc(kn(k))}</button>`).join("")}</div><div class="gal-nav"><button class="icon-btn" type="button" data-gal-play aria-pressed="true" aria-label="${ar() ? "إيقاف الحركة" : "Pause"}">❚❚</button><button class="icon-btn" type="button" data-gal="-1" aria-label="${ar() ? "السابق" : "Previous"}">‹</button><button class="icon-btn" type="button" data-gal="1" aria-label="${ar() ? "التالي" : "Next"}">›</button></div></div></div>
    <div class="gal" id="gal"><div class="gal-wall">${list.map((x) => `<figure class="hang${x.pages ? " set" : ""}" data-k="${esc(x.kind || "poster")}" style="--ar:${((x.w || 3) / (x.h || 4)).toFixed(4)};--n:${(x.pages || [x]).length}"><i class="wire" aria-hidden="true"></i><div class="sheets">${(x.pages || [x]).map((g, n) => `<button type="button" class="sheet" data-post="${esc(x.id)}" data-pg="${n}" aria-label="${esc(L(x.pages ? g.title : x.title))}"><img src="${esc(g.image)}" alt="${esc(L(x.pages ? g.title : x.title))}" loading="lazy" decoding="async" width="${x.w || 3}" height="${x.h || 4}"></button>`).join("")}</div><figcaption><b>${esc(L(x.title))}</b><small>${esc([x.size, x.course].filter(Boolean).join(" · "))}</small></figcaption></figure>`).join("")}</div></div></section>`;
}

export function initGallery(posters) {
  const gal = $("#gal"); if (!gal) return; const byId = Object.fromEntries(posters.map((x) => [x.id, x]));
  const rtl = () => document.documentElement.dir === "rtl";
  /* حركة ذاتية متصلة: نسخة ثانية من اللوحات تكمل الحلقة، والموضع يلتف بلا قفزة.
     تتوقف عند المرور على لوحة أو اللمس أو السحب أو فتح لوحة أو خروج القسم من الشاشة. */
  const wall = $(".gal-wall", gal), firsts = $$(".hang", wall);
  for (const h of firsts) { const k = h.cloneNode(true); k.classList.add("clone"); k.setAttribute("aria-hidden", "true"); $$("button", k).forEach((b) => (b.tabIndex = -1)); wall.append(k); }
  const sg = () => (rtl() ? -1 : 1), vis = () => $$(".hang:not(.clone):not([hidden])", wall);
  let x = 0, on = !reduce, seen = false, over = false, rest = 0, glide = 0, last = 0, raf = 0, d = null;
  const period = () => { const a = vis()[0]; if (!a) return 0; const b = $$(".hang.clone:not([hidden])", wall)[0]; return b ? Math.abs(b.getBoundingClientRect()[rtl() ? "right" : "left"] - a.getBoundingClientRect()[rtl() ? "right" : "left"]) : 0; };
  let P = 0; const fit = () => { $$(".clone", wall).forEach((k) => { const o = firsts.find((h) => $("[data-post]", h).dataset.post === $("[data-post]", k).dataset.post); k.hidden = o.hidden; }); P = period(); if (P < gal.clientWidth) { P = 0; $$(".clone", wall).forEach((k) => (k.hidden = true)); } };
  const put = () => { if (P) x = ((x % P) + P) % P; else x = Math.max(0, Math.min(x, gal.scrollWidth - gal.clientWidth)); gal.scrollLeft = sg() * x; };
  const tick = (now) => { raf = 0; if (!seen) return; const dt = Math.min(50, now - (last || now)); last = now; const real = sg() * gal.scrollLeft; if (Math.abs(real - x) > 3) { x = real; if (!d) rest = Math.max(rest, now + 1600); }
    if (Math.abs(glide) > .5) { const m = glide * Math.min(1, dt / 130); glide -= m; x += m; put(); }
    else if (on && P && !over && !d && now > rest && !document.body.classList.contains("ob-open") && !document.hidden) { x += dt * .045; put(); }
    raf = requestAnimationFrame(tick); };
  const wake = () => { if (seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) { fit(); wake(); } }).observe(gal.closest("section") || gal); addEventListener("resize", () => seen && fit()); addEventListener("load", fit);
  gal.addEventListener("pointerover", (e) => { over = e.pointerType === "mouse" && !!e.target.closest(".sheet"); }); gal.addEventListener("pointerleave", () => (over = false));
  gal.addEventListener("focusin", (e) => { if (e.target.matches(":focus-visible")) rest = Infinity; }); gal.addEventListener("focusout", () => { if (rest === Infinity) rest = 0; });
  gal.addEventListener("touchstart", () => (rest = Infinity), { passive: true }); for (const ev of ["touchend", "touchcancel"]) gal.addEventListener(ev, () => (rest = performance.now() + 2200), { passive: true });
  const pb = $("[data-gal-play]"), face = () => { pb.textContent = on ? "❚❚" : "▶"; pb.setAttribute("aria-pressed", String(on)); pb.setAttribute("aria-label", on ? (ar() ? "إيقاف الحركة" : "Pause") : (ar() ? "تشغيل الحركة" : "Play")); }; face(); pb.addEventListener("click", () => { on = !on; rest = 0; face(); });
  $$("[data-gal]").forEach((b) => b.addEventListener("click", () => { glide += +b.dataset.gal * gal.clientWidth * .6; rest = performance.now() + 2500; }));
  $$("[data-gk]").forEach((b) => b.addEventListener("click", () => { $$("[data-gk]").forEach((q) => q.setAttribute("aria-pressed", String(q === b))); firsts.forEach((h) => { h.hidden = b.dataset.gk !== "all" && h.dataset.k !== b.dataset.gk; }); $$(".clone", wall).forEach((k) => (k.hidden = false)); x = 0; glide = 0; fit(); put(); }));
  /* سحب بالفأرة */
  gal.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && !e.button) d = { x: e.clientX, m: false }; });
  addEventListener("pointermove", (e) => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 5 || d.m) { d.m = true; gal.classList.add("drag"); d.x = e.clientX; x -= sg() * dx; put(); } });
  addEventListener("pointerup", () => { if (!d) return; const m = d.m; d = null; rest = performance.now() + 900; setTimeout(() => gal.classList.remove("drag"), m ? 30 : 0); });
  let box = null, i = 0, ids = [], back = null;
  const shut = () => { if (!box) return; box.remove(); box = null; document.body.classList.remove("ob-open"); document.removeEventListener("keydown", key); back?.focus({ preventScroll: true }); };
  const key = (e) => { if (e.key === "Escape") shut(); if (e.key === "ArrowLeft") step(rtl() ? 1 : -1); if (e.key === "ArrowRight") step(rtl() ? -1 : 1); };
  const step = (k) => { i = (i + k + ids.length) % ids.length; fill(); };
  const fill = () => { const [id, pg] = ids[i], x = byId[id], g = x.pages?.[pg], p = state.graph.projects[x.project]; $(".pv-img", box).innerHTML = `<img src="${esc(g ? g.full || g.image : x.image)}" alt="${esc(L(g ? g.title : x.title))}">`; $(".pv-img", box).classList.remove("zoom"); $(".pv-img", box).scrollTop = 0;
    $(".pv-info", box).innerHTML = `<small>${esc([kn(x.kind || "poster"), x.size, x.course].filter(Boolean).join(" · "))}</small><h3>${esc(L(x.title))}</h3>${g ? `<p class="pv-role">${ar() ? "لوحة" : "Board"} ${pg + 1} / ${x.pages.length}: ${esc(L(g.title))}</p>` : ""}${has(x.note) ? `<p>${esc(L(x.note))}</p>` : p && has(p.summary) ? `<p>${esc(L(p.summary))}</p>` : ""}${p && has(p.role) ? `<p class="pv-role">${esc(L(p.role))}</p>` : ""}<div class="pv-acts">${p ? `<a class="btn btn-primary btn-sm" href="${projectHref(p)}">${esc(p.posterOnly ? (ar() ? "تفاصيل العمل" : "Details") : t("view_project"))}</a>` : ""}${has(x.pdf) ? gateBtn("PDF", L(x.title), "btn btn-ghost btn-sm") : ""}</div><span class="pv-n">${i + 1} / ${ids.length}</span>`; bindRequests(box); };
  const open = (id, from, pg = 0) => { back = from; ids = $$(".hang:not([hidden]):not(.clone) [data-post]", gal).map((b) => [b.dataset.post, +b.dataset.pg]); i = Math.max(0, ids.findIndex((x) => x[0] === id && x[1] === pg)); box = document.createElement("div"); box.className = "pv"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
    box.innerHTML = `<div class="pv-img" title="${ar() ? "اضغط للتكبير" : "Click to zoom"}"></div><aside class="pv-info"></aside><div class="pv-bar"><button class="icon-btn" type="button" data-pv="-1" aria-label="${ar() ? "السابق" : "Previous"}">‹</button><button class="icon-btn" type="button" data-pv="1" aria-label="${ar() ? "التالي" : "Next"}">›</button><button class="icon-btn" type="button" data-pv="x" aria-label="${ar() ? "إغلاق" : "Close"}">✕</button></div>`;
    document.body.append(box); document.body.classList.add("ob-open"); fill(); document.addEventListener("keydown", key); $("[data-pv=x]", box).focus({ preventScroll: true });
    box.addEventListener("click", (e) => { const b = e.target.closest("[data-pv]"); if (b) { b.dataset.pv === "x" ? shut() : step(+b.dataset.pv); return; } const im = e.target.closest(".pv-img"); if (im) { if (e.target.tagName === "IMG") im.classList.toggle("zoom"); else shut(); } }); };
  $$("[data-post]", gal).forEach((b) => b.addEventListener("click", () => { if (!gal.classList.contains("drag")) open(b.dataset.post, b, +b.dataset.pg); }));
}
