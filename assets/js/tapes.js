/* ─────────────────────────────────────────────
   غرفة الفيديو: شاشة عرض كبيرة معلقة على جدار من شرائح البلوط وخلفها إضاءة بلون الفيلم نفسه،
   وتحتها رف منحن تقف عليه الأفلام ويتحرك من نفسه؛ الفيلم الذي في الوسط هو المعروض على الشاشة.
   التشغيل يخفت الغرفة كقاعة السينما. البيانات من content/videos.json:
   { id, title{ar,en}, year, kind, duration, youtube | src | drive, poster, note }
   ───────────────────────────────────────────── */
import { state, L, has, esc, $, $$, reduce } from "./core.js";

const UI = {
  ar: { h: "غرفة <em>الفيديو</em>.", lead: "أفلام من إعدادي للجامعة وفعالياتها وللجمعية السعودية للمخططين العمرانيين. اضغط الشاشة أو أي فيلم على الرف للتشغيل.", play: "تشغيل الفيلم", stop: "إيقاف", next: "الفيلم التالي", prev: "الفيلم السابق", shelf: "رف الأفلام", kinds: { promo: "ترويجي", event: "فعالية", doc: "توثيقي", edu: "تعليمي", aerial: "ثلاثي الأبعاد" } },
  en: { h: "The <em>video</em> room.", lead: "Films I made for the university, its events and the planners' association. Press the screen or any film on the shelf to play.", play: "Play film", stop: "Stop", next: "Next film", prev: "Previous film", shelf: "Film shelf", kinds: { promo: "Promo", event: "Event", doc: "Documentary", edu: "Course", aerial: "3D" } },
};
const s = (k) => (UI[state.lang] || UI.ar)[k];
const mmss = (d) => d ? `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, "0")}` : "";

const ytId = (v) => v.youtube ? String(v.youtube).replace(/^.*(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/, "$1") : null;
const embedOf = (v) => {
  const y = ytId(v); if (y) return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(y)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(L(v.title))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  if (v.drive) return `<iframe src="https://drive.google.com/file/d/${esc(v.drive)}/preview" title="${esc(L(v.title))}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  return `<video src="${esc(v.src)}" ${v.poster ? `poster="${esc(v.poster)}"` : ""} controls autoplay playsinline></video>`;
};
const usable = (videos) => (videos || []).filter((v) => v && has(v.title) && (v.src || v.youtube || v.drive));
const metaOf = (v) => [s("kinds")[v.kind], v.year].filter(Boolean).join(" ");

export function tapesHtml(videos) {
  const vids = usable(videos); if (!vids.length) return "";
  const card = (v, i) => `<button type="button" class="vc" data-tape="${esc(v.id)}" data-i="${i}" aria-label="${esc(s("play"))}: ${esc(L(v.title))}"><span class="vc-in"><span class="vc-im">${v.poster ? `<img src="${esc(v.poster)}" alt="" loading="lazy" decoding="async" draggable="false">` : ""}<em>${mmss(v.duration)}</em><i class="vc-p"></i></span><b>${esc(L(v.title))}</b><small>${esc(metaOf(v))}</small></span></button>`;
  return `<section id="tapes"><div class="cine" id="tv-room"><div class="cine-wall" aria-hidden="true"></div>
    <div class="wrap cine-head"><h2 class="h2">${s("h")}</h2><p class="lead">${esc(s("lead"))}</p></div>
    <div class="cine-set"><i class="cine-slats" aria-hidden="true"></i><canvas class="cine-amb" id="tv-ambi" width="32" height="18" aria-hidden="true"></canvas>
      <div class="cine-tv" id="tv"><div class="cine-scr"><div class="cine-prev" id="tv-prev"></div><div class="cine-media" id="tv-media"></div>
        <button type="button" class="cine-play" id="tv-play"><i aria-hidden="true"></i><span><b></b><small></small></span></button></div></div>
      <div class="cine-bar" aria-hidden="true"><i></i></div></div>
    <div class="cine-now" id="tv-now" aria-live="polite"><p></p><button type="button" class="btn btn-sm" id="tv-stop">${esc(s("stop"))}</button></div>
    <div class="cine-shelf" id="cine-shelf" role="group" aria-label="${esc(s("shelf"))}">${vids.map(card).join("")}<i class="cine-ledge" aria-hidden="true"></i></div>
    <div class="cine-nav"><button type="button" class="lb-nav p" id="tv-prevb" aria-label="${esc(s("prev"))}"></button><span id="tv-count"></span><button type="button" class="lb-nav n" id="tv-next" aria-label="${esc(s("next"))}"></button></div></div></section>`;
}

export function initTapes(videos) {
  const room = $("#tv-room"); if (!room) return; const vids = usable(videos), n = vids.length;
  const tv = $("#tv"), media = $("#tv-media"), prev = $("#tv-prev"), play = $("#tv-play"), now = $("#tv-now"), shelf = $("#cine-shelf"), amb = $("#tv-ambi"), ctx = amb.getContext("2d");
  const cards = $$(".vc", shelf); let cur = 0, loaded = -1, timer = null, ambT = null, seen = false, hold = false, moved = false;
  const rtl = () => document.documentElement.dir === "rtl";
  const paint = (src) => { try { ctx.drawImage(src, 0, 0, 32, 18); } catch {} };
  /* الأفلام على قوس: كل بطاقة تلتفت نحو الوسط، والدوران بلا نهاية */
  const lay = () => { const w = cards[0].offsetWidth, st = w + (innerWidth < 720 ? 14 : 26), side = rtl() ? -1 : 1;
    cards.forEach((c, i) => { let d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n; const jump = Math.abs((+c.dataset.d || 0) - d) > n / 2; c.dataset.d = d; if (jump) c.style.transition = "none";
      c.style.setProperty("--x", (d * side * st * (1 - Math.abs(d) * .018)).toFixed(1) + "px"); c.style.setProperty("--z", (d * d * 14).toFixed(1) + "px"); c.style.setProperty("--ry", (-d * side * 8).toFixed(1) + "deg"); c.classList.toggle("on", d === 0); c.classList.toggle("far", Math.abs(d) > 4); c.tabIndex = Math.abs(d) > 2 ? -1 : 0;
      if (jump) { void c.offsetWidth; c.style.transition = ""; } }); $("#tv-count").textContent = `${cur + 1} / ${n}`; };
  const show = (i) => { cur = (i + n) % n; const v = vids[cur]; $("b", play).textContent = L(v.title); $("small", play).textContent = [metaOf(v), mmss(v.duration)].filter(Boolean).join(rtl() ? "، " : ", "); play.setAttribute("aria-label", `${s("play")}: ${L(v.title)}`); lay();
    if (v.poster) { const im = new Image(); im.onload = () => { if (loaded >= 0 && loaded !== cur) return; const old = $$("img", prev); prev.append(im); requestAnimationFrame(() => im.classList.add("on")); setTimeout(() => old.forEach((o) => o.remove()), 1000); if (loaded < 0) paint(im); }; im.src = v.poster; im.alt = ""; } };
  const cycle = () => { clearInterval(timer); room.classList.remove("auto"); if (reduce) return; room.classList.add("auto"); timer = setInterval(() => { if (loaded < 0 && seen && !hold && !document.hidden) show(cur + 1); }, 5200); };
  const stop = () => { clearInterval(ambT); media.innerHTML = ""; tv.classList.remove("on"); room.classList.remove("lit"); loaded = -1; $("p", now).textContent = ""; };
  const load = (i) => { if (loaded === i) return; if (loaded >= 0) stop(); clearInterval(timer); room.classList.remove("auto"); loaded = i; show(i); const v = vids[i];
    const r = tv.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) tv.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    /* الفيديو ينشأ داخل نقرة الزائر نفسها حتى يسمح المتصفح بالصوت */
    media.innerHTML = embedOf(v); tv.classList.add("on"); room.classList.add("lit"); $("p", now).textContent = has(v.note) ? L(v.note) : L(v.title);
    const vd = $("video", media); if (vd) { vd.addEventListener("ended", () => { if (loaded === i) { stop(); show(i + 1); cycle(); } }); vd.play?.().catch(() => {}); if (!reduce) ambT = setInterval(() => { if (!vd.paused && vd.readyState > 1) paint(vd); }, 130); $("iframe,video", media).focus({ preventScroll: true }); } };
  const out = () => { if (loaded < 0) return; stop(); show(cur); cycle(); play.focus({ preventScroll: true }); };
  const go = (d) => { const on = loaded >= 0; if (on) load((loaded + d + n) % n); else { show(cur + d); cycle(); } };
  cards.forEach((c, i) => c.addEventListener("click", () => { if (!moved) load(i); }));
  play.addEventListener("click", () => load(cur)); $("#tv-stop").addEventListener("click", out); $("#tv-next").addEventListener("click", () => go(1)); $("#tv-prevb").addEventListener("click", () => go(-1));
  shelf.addEventListener("pointerenter", () => { hold = true; room.classList.add("hold"); }); shelf.addEventListener("pointerleave", () => { hold = false; room.classList.remove("hold"); });
  let x0 = null; shelf.addEventListener("pointerdown", (e) => { x0 = e.clientX; moved = false; }); addEventListener("pointerup", (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 36) { moved = true; const k = Math.max(1, Math.round(Math.abs(dx) / (cards[0].offsetWidth + 20))); if (loaded < 0) { show(cur + ((dx > 0) === rtl() ? k : -k)); cycle(); } setTimeout(() => { moved = false; }, 60); } }); addEventListener("pointercancel", () => { x0 = null; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && loaded >= 0 && !document.fullscreenElement && room.matches(":hover, :focus-within")) out(); });
  let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(lay, 120); });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (!seen) { const vd = $("video", media); if (vd && !vd.paused && !document.pictureInPictureElement) vd.pause(); } }, { threshold: 0 }).observe(room);
  show(0); cycle();
}
