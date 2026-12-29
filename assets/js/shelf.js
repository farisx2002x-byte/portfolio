/* ─────────────────────────────────────────────
   المكتبة: الكتب المفتوحة للعرض تقف على طاولة، الأمامي منها بغلافه كاملا والبقية مائلة على الجانبين،
   وتحتها رف بكعوب كل الكتب للوصول السريع. لون الكعب = المجال، وسمكه = عدد الصفحات.
   الضغط على الكتاب الأمامي يفتح غلافه ثم ينقله إلى القارئ.
   ───────────────────────────────────────────── */
import { state, t, L, has, esc, $, $$, reduce } from "./core.js";
import { projectHref } from "./app-shared.js";
import { THEMES } from "./themes.js";

const FIELDS = [
  { id: "planning", cats: ["planning", "regional"], ar: "التخطيط", en: "Planning", tones: ["#0C5562", "#14707A", "#0A4450", "#1E8184"] },
  { id: "transport", cats: ["transport"], ar: "النقل", en: "Transport", tones: ["#B5503A", "#9C4231", "#C6654A"] },
  { id: "design", cats: ["urban-design", "design", "heritage"], ar: "التصميم الحضري", en: "Urban design", tones: ["#C2962B", "#A97F1D", "#D0A640"] },
  { id: "sustain", cats: ["sustainability"], ar: "الاستدامة", en: "Sustainability", tones: ["#7E8C3C", "#68762F", "#93A14C"] },
  { id: "gis", cats: ["gis", "geomatics", "digital"], ar: "المساحة وGIS", en: "Survey & GIS", tones: ["#34638F", "#28507A", "#4476A2"] },
];
const UI = {
  ar: { lead: "كل كتاب عرض تقديمي كامل من أعمالي. اختر كتابا من الرف، واضغط غلافه لتصفحه.", all: "كل الكتب", read: "تصفح الكتاب", next: "الكتاب التالي", prev: "الكتاب السابق", pages: "صفحة", open: "افتح المشروع", map: "على الخريطة", wip: "قيد العمل", team: "عمل جماعي", close: "إغلاق الكتاب", shelf: "رف الكتب" },
  en: { lead: "Every book is a full presentation of mine. Pick one from the shelf, then press its cover to read it.", all: "All books", read: "Read this book", next: "Next book", prev: "Previous book", pages: "pages", open: "Open project", map: "On the map", wip: "in progress", team: "team work", close: "Close the book", shelf: "Book shelf" },
};
const s = (k) => (UI[state.lang] || UI.ar)[k];
const catOf = (p) => (p.categories || [])[0] || "planning";
const fieldOf = (p) => FIELDS.find((f) => f.cats.includes(catOf(p))) || FIELDS[0];
const pagesOf = (p) => p.fullDeck?.pages || (p.slides || []).length || 0;
const pagesTxt = (n) => state.lang === "en" ? `${n} ${n === 1 ? "page" : "pages"}` : n === 1 ? "صفحة واحدة" : n === 2 ? "صفحتان" : n <= 10 ? `${n} صفحات` : `${n} ${n % 100 >= 11 || n % 100 === 0 ? "صفحة" : "صفحات"}`;
/* عنوان الكعب: الجزء الأول من العنوان إن كان له معنى وحده */
const shortOf = (p) => { const f = L(p.title) || ""; const [a, ...b] = f.split(/[:：(]/); return b.length && /^(بوستر|Poster|A1)/i.test(a.trim()) ? b.join(":").trim() : a.trim(); };
const books = (projects) => FIELDS.flatMap((f) => projects.filter((p) => has(p.cover) && (p.slides || []).length && fieldOf(p) === f).map((p, i) => ({ p, f, c: f.tones[i % f.tones.length] })));

export function shelfHtml(projects) {
  const B = books(projects), used = FIELDS.filter((f) => B.some((b) => b.f === f));
  const big = (b, i) => { const D = Math.round(Math.min(64, 26 + pagesOf(b.p) * .34)); return `<button type="button" class="lb-b" data-i="${i}" data-id="${esc(b.p.id)}" style="--D:${D}px;--c:${b.c}" aria-label="${esc(L(b.p.title))}" tabindex="-1"><span class="lb-box"><i class="lb-back"></i><i class="lb-top"></i><i class="lb-edge"></i><i class="lb-spine"><b>${esc(shortOf(b.p))}</b></i><i class="lb-page">${b.p.slides[1] ? `<img data-src="${esc(b.p.slides[1].src)}" alt="" decoding="async">` : ""}</i><i class="lb-front"><img data-src="${esc(b.p.cover)}" alt="" decoding="async"></i></span><i class="lb-shade"></i></button>`; };
  const spine = (b, i) => { const n = pagesOf(b.p), h = 226 + ((i * 37) % 5) * 13; return `<button type="button" class="lb-s" data-i="${i}" style="--w:${Math.round(Math.min(74, 46 + n * .26))}px;--h:${h}px;--c:${b.c}" aria-label="${esc(L(b.p.title))}" title="${esc(L(b.p.title))}"><b>${esc(shortOf(b.p))}</b><small>${esc(String(b.p.year || ""))}</small></button>`; };
  return `<p class="lead">${esc(s("lead"))}</p>
  <div class="lb" id="library">
    <div class="filters lb-tabs" role="group"><button type="button" class="chip" data-lf="all" aria-pressed="true">${esc(s("all"))}</button>${used.map((f) => `<button type="button" class="chip" data-lf="${f.id}" aria-pressed="false"><i style="background:${f.tones[0]}"></i>${esc(f[state.lang] || f.ar)}</button>`).join("")}</div>
    <div class="lb-room">
      <div class="lb-stage" id="lb-stage">${B.map(big).join("")}<button type="button" class="lb-nav p" data-lb="prev" aria-label="${esc(s("prev"))}"></button><button type="button" class="lb-nav n" data-lb="next" aria-label="${esc(s("next"))}"></button></div>
      <div class="lb-table" aria-hidden="true"></div>
      <div class="lb-cap" id="lb-cap" aria-live="polite"><div><h3></h3><p></p></div><button type="button" class="btn btn-primary" data-lb="read">${esc(s("read"))}</button></div>
      <div class="lb-case"><div class="lb-rack" id="lb-rack" role="group" aria-label="${esc(s("shelf"))}">${B.map(spine).join("")}</div></div>
    </div>
  </div>`;
}

export function initShelf(projects) {
  const root = $("#library"); if (!root) return;
  const B = books(projects), stage = $("#lb-stage"), rack = $("#lb-rack"), cap = $("#lb-cap"), bigs = $$(".lb-b", stage), spines = $$(".lb-s", rack);
  const read = reader(projects, () => stage.querySelector(".lb-b.on"));
  let list = B.map((_, i) => i), at = Math.max(0, B.findIndex((b) => b.p.id === "harazat-urp462")), timer = null, seen = false, hold = false;
  const rtl = () => document.documentElement.dir === "rtl";
  const load = (b) => $$("img[data-src]", b).forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
  /* ترتيب الكتب على الطاولة حسب بعدها عن الأمامي */
  const lay = () => {
    const W = bigs[0].offsetWidth, side = rtl() ? -1 : 1, k0 = list.indexOf(at), n = list.length;
    bigs.forEach((b, i) => { const k = list.indexOf(i); let d = k - k0; if (k >= 0 && n > 6) { if (d > n / 2) d -= n; if (d < -n / 2) d += n; } const far = k < 0 || Math.abs(d) > 3; const was = +b.dataset.d || 0; b.dataset.d = d;
      const x = d === 0 ? 0 : Math.sign(d) * side * (W * .68 + (Math.abs(d) - 1) * W * .25), z = d === 0 ? 0 : -W * .34 - Math.abs(d) * 46, ry = d === 0 ? -25 : -Math.sign(d) * side * 58;
      if (Math.abs(was - d) > 3) { b.style.transition = "none"; }
      b.style.setProperty("--x", x.toFixed(1) + "px"); b.style.setProperty("--z", z.toFixed(1) + "px"); b.style.setProperty("--ry", ry + "deg"); b.style.zIndex = 20 - Math.abs(d); b.classList.toggle("far", far); b.classList.toggle("on", d === 0 && k >= 0); b.tabIndex = d === 0 && k >= 0 ? 0 : -1;
      if (Math.abs(was - d) > 3) { void b.offsetWidth; b.style.transition = ""; }
      if (!far && seen) load(b); });
    spines.forEach((e, i) => { e.hidden = !list.includes(i); e.classList.toggle("on", i === at); e.setAttribute("aria-current", String(i === at)); });
    const e = spines[at], r = rack.getBoundingClientRect(), q = e.getBoundingClientRect(); if (rack.scrollWidth > rack.clientWidth + 4) rack.scrollBy({ left: q.left + q.width / 2 - r.left - r.width / 2, behavior: reduce ? "auto" : "smooth" });
    const { p, f } = B[at], n0 = p.fullDeck?.pages; $("h3", cap).textContent = L(p.title); $("p", cap).textContent = [f[state.lang] || f.ar, p.year, n0 ? pagesTxt(n0) : "", has(p.team) ? s("team") : ""].filter(Boolean).join("، ");
    if (state.lang === "en") $("p", cap).textContent = $("p", cap).textContent.replaceAll("،", ","); };
  const go = (d) => { const n = list.length; at = list[(list.indexOf(at) + d + n) % n]; lay(); };
  const auto = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (seen && !hold && !document.hidden && !document.body.classList.contains("ob-open")) go(1); }, 4800); };
  const mine = () => { clearInterval(timer); timer = null; };
  const openFront = () => { mine(); const b = stage.querySelector(".lb-b.on"); if (!b || b.classList.contains("opening")) return; if (reduce) { read.open(b.dataset.id); return; } b.classList.add("opening"); setTimeout(() => { read.open(b.dataset.id); setTimeout(() => b.classList.remove("opening"), 500); }, 620); };
  bigs.forEach((b, i) => b.addEventListener("click", () => { if (moved) return; mine(); if (i === at) openFront(); else { at = i; lay(); } }));
  spines.forEach((e, i) => e.addEventListener("click", () => { mine(); if (i === at) openFront(); else { at = i; lay(); const r = stage.getBoundingClientRect(); if (r.top < 0) stage.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); } }));
  root.addEventListener("click", (e) => { const a = e.target.closest("[data-lb]")?.dataset.lb; if (a) { mine(); if (a === "read") openFront(); else go(a === "next" ? 1 : -1); return; }
    const f = e.target.closest("[data-lf]"); if (f) { mine(); $$("[data-lf]", root).forEach((x) => x.setAttribute("aria-pressed", String(x === f))); list = B.map((b, i) => (f.dataset.lf === "all" || b.f.id === f.dataset.lf ? i : -1)).filter((i) => i >= 0); if (!list.includes(at)) at = list[Math.min(1, list.length - 1)]; lay(); } });
  root.addEventListener("keydown", (e) => { if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return; e.preventDefault(); mine(); go((e.key === "ArrowLeft") === rtl() ? 1 : -1); stage.querySelector(".lb-b.on")?.focus({ preventScroll: true }); });
  /* السحب بالإصبع أو المؤشر */
  let x0 = null, moved = false; stage.addEventListener("pointerdown", (e) => { x0 = e.clientX; moved = false; }); addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 36) { moved = true; mine(); go((dx > 0) === rtl() ? 1 : -1); setTimeout(() => { moved = false; }, 60); } }); addEventListener("pointercancel", () => { x0 = null; });
  root.addEventListener("pointerenter", () => { hold = true; }); root.addEventListener("pointerleave", () => { hold = false; stage.style.setProperty("--tx", "0deg"); stage.style.setProperty("--ty", "0deg"); });
  if (!reduce && matchMedia("(hover:hover)").matches) stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); stage.style.setProperty("--ty", (((e.clientX - r.left) / r.width - .5) * 16).toFixed(1) + "deg"); stage.style.setProperty("--tx", (((e.clientY - r.top) / r.height - .5) * -7).toFixed(1) + "deg"); });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(lay, 120); });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (seen) { root.classList.add("in"); lay(); } }, { rootMargin: "200px" }).observe(root);
  document.addEventListener("library:open", (e) => read.open(e.detail));
  lay(); auto();
}

/* ───── القارئ: كتاب مفتوح بورق يقلب ───── */
function reader(projects, fromEl) {
  let cur = null, lb = null, page = 0, pages = [], spread = 2;
  const isNarrow = () => innerWidth < 760;
  const pageImg = (pg, cls) => pg ? `<div class="pg ${cls}${pg.cover ? " cover" : ""}" style="--c:${pg.c};--c2:${pg.c2}">${pg.src ? `<img src="${esc(pg.src)}" alt="${esc(pg.alt || "")}" decoding="async">` : `<div class="pg-blank"><span class="pg-ttl">${esc(pg.title || "")}</span></div>`}<span class="pg-n mono">${pg.n}</span></div>` : `<div class="pg empty"></div>`;
  const render = () => {
    if (!lb) return; const n = pages.length; spread = isNarrow() ? 1 : 2; const i = Math.max(0, Math.min(page, n - 1));
    const view = $(".ob-view", lb); const closed = spread === 2 && i === 0 && n > 1; const a = pages[i], b = spread === 2 && !closed ? pages[i + 1] : null;
    view.innerHTML = closed ? pageImg(a, "single closed") : spread === 2 ? `${pageImg(a, "r")}${pageImg(b, "l")}` : pageImg(a, "single");
    view.classList.toggle("is-closed", closed); view.classList.remove("flip"); void view.offsetWidth; view.classList.add("flip");
    $(".ob-count", lb).textContent = b ? `${i + 1}–${i + 2} / ${n}` : `${i + 1} / ${n}`;
    $("[data-ob=prev]", lb).disabled = i <= 0; $("[data-ob=next]", lb).disabled = closed ? false : i + spread >= n;
    const last = b ? i + 1 : i; $$(".ob-dots i", lb).forEach((d, k) => d.classList.toggle("on", k >= i && k <= last)); $$(".ob-th", lb).forEach((d, k) => d.classList.toggle("on", k >= i && k <= last));
    const th = $(".ob-th.on", lb); if (th) th.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
  };
  const step = (d) => { const n = pages.length; if (spread === 2) { if (page === 0) page = d > 0 ? 1 : 0; else { page = page + d * 2; if (page < 1) page = 0; } page = Math.min(page, n - 1); if (page > 0 && page % 2 === 0) page -= 1; } else page = Math.max(0, Math.min(n - 1, page + d)); render(); };
  let turning = false;
  const go = (d) => {
    if (turning) return; const view = $(".ob-view", lb), i0 = page, two = spread === 2 && i0 > 0, a0 = pages[i0], b0 = pages[i0 + 1];
    if (reduce || !two || (d < 0 && i0 <= 1)) { step(d); return; }
    if (d > 0 && i0 + 2 >= pages.length) return;
    step(d); const a1 = pages[page], b1 = pages[page + 1], rtl = document.documentElement.dir === "rtl", onLeft = (d > 0) === rtl;
    /* تحت الورقة: وجه قديم في جهة وصفحة جديدة في الأخرى */
    view.classList.remove("flip"); view.innerHTML = d > 0 ? `${pageImg(a0, "r")}${pageImg(b1, "l")}` : `${pageImg(a1, "r")}${pageImg(b0, "l")}`;
    const leaf = document.createElement("div"); leaf.className = `leaf ${onLeft ? "lt" : "rt"}`; leaf.innerHTML = `<div class="lf">${pageImg(d > 0 ? b0 : a0, "")}</div><div class="lk">${pageImg(d > 0 ? a1 : b1, "")}</div>`; $(".ob-book", lb).append(leaf); turning = true;
    const an = leaf.animate([{ transform: "rotateY(0deg)" }, { transform: `rotateY(${onLeft ? 180 : -180}deg)` }], { duration: 720, easing: "cubic-bezier(.45,.05,.25,1)" });
    an.onfinish = an.oncancel = () => { turning = false; if (lb) { view.innerHTML = `${pageImg(a1, "r")}${pageImg(b1, "l")}`; } leaf.remove(); };
  };
  const jump = (k) => { page = spread === 2 ? (k === 0 ? 0 : (k % 2 ? k : k - 1)) : k; render(); };
  const open = (id) => {
    const p = projects.find((x) => x.id === id); if (!p) return;
    if (cur === id) { close(); return; } if (cur) closeNow(); cur = id;
    const th = THEMES[catOf(p)] || THEMES.planning; const located = p.location && typeof p.location.lat === "number";
    const sl = (p.slides || []).map((x, k) => ({ src: x.src, alt: L(x.caption) || "", n: k + 2, c: th.c, c2: th.c2 }));
    pages = sl.length ? sl.map((x, k) => ({ ...x, n: k + 1, cover: k === 0 })) : [{ src: p.cover || "", title: L(p.title), cover: true, n: 1, c: th.c, c2: th.c2 }]; page = 0;
    lb = document.createElement("div"); lb.className = "ob"; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", L(p.title));
    lb.innerHTML = `<div class="ob-bg"></div><div class="ob-box" style="--c:${th.c};--c2:${th.c2}">
      <div class="ob-top"><div class="ob-meta"><span class="mono">${esc(String(p.year || ""))}${p.course ? ` · ${esc(p.course)}` : ""} · ${esc(pagesTxt(pagesOf(p)))}${has(p.team) ? ` · ${esc(s("team"))}` : ""}${p.noSummary ? ` · ${esc(s("wip"))}` : ""}</span><h3>${esc(L(p.title))}</h3></div><button class="ob-x" type="button" data-ob="close" aria-label="${esc(s("close"))}">×</button></div>
      <div class="ob-stage"><button class="ob-nav" type="button" data-ob="prev" aria-label="prev">‹</button><div class="ob-book"><div class="ob-view"></div><i class="ob-spine"></i></div><button class="ob-nav" type="button" data-ob="next" aria-label="next">›</button></div>
      <div class="ob-thumbs" aria-label="pages">${pages.map((pg, k) => `<button type="button" class="ob-th" data-th="${k}" aria-label="${k + 1}">${pg.src ? `<img src="${esc(pg.src)}" alt="" loading="lazy" decoding="async">` : `<i style="--c:${pg.c}"></i>`}<span class="mono">${k + 1}</span></button>`).join("")}</div>
      <div class="ob-foot"><div class="ob-dots">${pages.map(() => "<i></i>").join("")}</div><span class="ob-count mono"></span><div class="ob-acts"><a class="btn btn-primary btn-sm" href="${projectHref(p)}">${esc(s("open"))} ↗</a>${located ? `<button class="btn btn-ghost btn-sm" type="button" data-onmap="${esc(p.id)}">${esc(s("map"))}</button>` : ""}<button class="btn btn-ghost btn-sm" type="button" data-ob="close">${esc(s("close"))}</button></div></div>
      <p class="ob-sum">${esc(L(p.summary) || "")}</p></div>`;
    document.body.appendChild(lb); document.body.classList.add("ob-open");
    lb.addEventListener("click", (e) => { const th = e.target.closest("[data-th]"); if (th) { jump(+th.dataset.th); return; } const t = e.target.closest("[data-ob]"); if (t) { const a = t.dataset.ob; if (a === "close") close(); else if (a === "prev") go(-1); else if (a === "next") go(1); return; } if (e.target.classList.contains("ob-bg")) close(); const pg = e.target.closest(".pg"); if (pg && !isNarrow()) { if (pg.classList.contains("l")) go(1); else if (pg.classList.contains("r")) go(-1); } });
    // سحب/تمرير بالإصبع على الجوال
    let x0 = null; lb.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); lb.addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) { const rtl = document.documentElement.dir === "rtl"; go((dx < 0) === rtl ? -1 : 1); } });
    lb._key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(document.documentElement.dir === "rtl" ? -1 : 1); if (e.key === "ArrowLeft") go(document.documentElement.dir === "rtl" ? 1 : -1); }; document.addEventListener("keydown", lb._key);
    lb._rs = () => render(); addEventListener("resize", lb._rs);
    const bookEl = fromEl(); const box = $(".ob-box", lb);
    if (bookEl && !reduce) { const r0 = bookEl.getBoundingClientRect(); const r1 = box.getBoundingClientRect(); const dx = (r0.left + r0.width / 2) - (r1.left + r1.width / 2), dy = (r0.top + r0.height / 2) - (r1.top + r1.height / 2); const sx = Math.max(.04, r0.width / r1.width), sy = Math.max(.04, r0.height / r1.height); box.style.transition = "none"; box.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`; box.style.opacity = ".4"; void box.offsetWidth; box.style.transition = "transform .6s cubic-bezier(.2,.8,.2,1), opacity .4s"; box.style.transform = ""; box.style.opacity = ""; }
    requestAnimationFrame(() => { lb.classList.add("in"); render(); $(".ob-x", lb).focus({ preventScroll: true }); });
  };
  const closeNow = () => { if (lb) { document.removeEventListener("keydown", lb._key); removeEventListener("resize", lb._rs); lb.remove(); lb = null; } document.body.classList.remove("ob-open"); cur = null; };
  const close = () => { if (!lb) { closeNow(); return; } const el = lb; el.classList.remove("in"); el.classList.add("out"); const bookEl = fromEl(); const box = $(".ob-box", el); if (bookEl && box && !reduce) { const r0 = bookEl.getBoundingClientRect(); const r1 = box.getBoundingClientRect(); box.style.transition = "transform .32s cubic-bezier(.4,0,.6,1), opacity .3s"; box.style.transform = `translate(${(r0.left + r0.width / 2) - (r1.left + r1.width / 2)}px, ${(r0.top + r0.height / 2) - (r1.top + r1.height / 2)}px) scale(${Math.max(.04, r0.width / r1.width)}, ${Math.max(.04, r0.height / r1.height)})`; box.style.opacity = "0"; } setTimeout(() => { if (lb === el) closeNow(); }, reduce ? 0 : 320); };
  return { open, close };
}
