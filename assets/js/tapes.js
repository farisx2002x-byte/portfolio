/* ─────────────────────────────────────────────
   غرفة الفيديو: تلفزيون على خزانة خشب، والأشرطة على رفها. الشاشة تستعرض اللقطات وهي مطفأة،
   والضغط على لقطة أو شريط أو الشاشة يدخل الشريط ويشغله؛ فتخفت الغرفة ويضيء الجدار بألوان الفيديو نفسه.
   البيانات من content/videos.json: { id, title{ar,en}, year, kind, youtube | src | drive, poster, note }
   ───────────────────────────────────────────── */
import { state, L, has, esc, $, $$, reduce } from "./core.js";

const UI = {
  ar: { h: "غرفة <em>الفيديو</em>.", lead: "أفلام من إعدادي للجامعة وفعالياتها وللجمعية السعودية للمخططين العمرانيين. اضغط الشاشة أو أي شريط للتشغيل.", eject: "إخراج", play: "شغل", next: "القناة التالية", vol: "الصوت", demo: "عينة", film: "لقطات من الأشرطة", kinds: { promo: "ترويجي", event: "فعالية", doc: "توثيقي", edu: "تعليمي", aerial: "جوي" } },
  en: { h: "The <em>video</em> room.", lead: "Films I made for the university, its events and the planners' association. Press the screen or any tape to play.", eject: "Eject", play: "Play", next: "Next channel", vol: "Volume", demo: "sample", film: "Frames from the tapes", kinds: { promo: "promo", event: "event", doc: "documentary", edu: "tutorial", aerial: "aerial" } },
};
const s = (k) => (UI[state.lang] || UI.ar)[k];
const COLORS = { promo: "#D8AE3C", event: "#2FA58B", doc: "#4C6FC4", edu: "#BD5A41", aerial: "#59BCD0" };
const two = (n) => String(n).padStart(2, "0");

const ytId = (v) => v.youtube ? String(v.youtube).replace(/^.*(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/, "$1") : null;
const embedOf = (v) => {
  const y = ytId(v); if (y) return `<iframe src="https://www.youtube-nocookie.com/embed/${esc(y)}?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="${esc(L(v.title))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  if (v.drive) return `<iframe src="https://drive.google.com/file/d/${esc(v.drive)}/preview" title="${esc(L(v.title))}" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  return `<video src="${esc(v.src)}" ${v.poster ? `poster="${esc(v.poster)}"` : ""} controls autoplay playsinline></video>`;
};
const usable = (videos) => (videos || []).filter((v) => v && has(v.title) && (v.src || v.youtube || v.drive));

export function tapesHtml(videos) {
  const vids = usable(videos); if (!vids.length) return "";
  const kinds = s("kinds");
  const tape = (v, i) => `<button type="button" class="vhs" data-tape="${esc(v.id)}" style="--i:${i};--c:${COLORS[v.kind] || COLORS.promo}" aria-label="${esc(s("play"))}: ${esc(L(v.title))}"><span class="t-top"></span><span class="t-lbl"><b>${esc(L(v.title))}</b><small>${esc(kinds[v.kind] || "")}${v.year ? ` · ${esc(String(v.year))}` : ""}</small></span></button>`;
  const frame = (v, i, k) => `<button type="button" class="fframe" data-tape="${esc(v.id)}" tabindex="-1" ${k ? 'aria-hidden="true"' : ""}>${v.poster ? `<img src="${esc(v.poster)}" alt="" loading="lazy" decoding="async">` : ""}</button>`;
  return `<section id="tapes"><div class="room" id="tv-room"><div class="room-wall" aria-hidden="true"><i class="sun"></i></div><div class="room-floor" aria-hidden="true"></div>
    <div class="wrap room-in"><div class="room-head"><h2 class="h2">${s("h")}</h2><p class="lead">${esc(s("lead"))}</p></div>
      <div class="set"><canvas class="ambi" id="tv-ambi" width="32" height="20" aria-hidden="true"></canvas>
        <div class="tv" id="tv"><div class="tv-ant" aria-hidden="true"><i></i><i></i></div>
          <div class="tv-case"><div class="screen" id="tv-screen"><div class="tv-prev" id="tv-prev"></div><div class="tv-media" id="tv-media"></div><div class="static"></div><div class="glass"></div>
              <button type="button" class="tv-play" id="tv-play"><i aria-hidden="true"></i><span><small></small><b></b></span></button></div>
            <div class="tv-side"><span class="chan" id="tv-chan">01</span><button type="button" class="knob k1" id="tv-next" aria-label="${esc(s("next"))}" title="${esc(s("next"))}"></button><button type="button" class="knob k2" id="tv-vol" aria-label="${esc(s("vol"))}" title="${esc(s("vol"))}"></button><span class="speaker" aria-hidden="true"></span></div></div>
          <div class="tv-legs" aria-hidden="true"><i></i><i></i></div></div>
        <div class="deck" id="vcr"><span class="vcr-txt" id="vcr-txt">VHS</span><div class="slot" id="vcr-slot"><i class="flap"></i></div><button type="button" class="eject" id="tv-eject" disabled>⏏ ${esc(s("eject"))}</button></div></div>
      <div class="cab"><div class="cab-top"></div>
        <div class="film" id="film" role="group" aria-label="${esc(s("film"))}"><div class="film-track">${[0, 1].map((k) => vids.map((v, i) => frame(v, i, k)).join("")).join("")}</div></div>
        <div class="cubby" id="tape-rack">${vids.map(tape).join("")}</div><div class="cab-base"></div><div class="cab-legs" aria-hidden="true"><i></i><i></i></div></div>
      <p class="tv-note" id="tv-note" aria-live="polite"></p></div></div></section>`;
}

export function initTapes(videos) {
  const room = $("#tv-room"); if (!room) return; const vids = usable(videos);
  const tv = $("#tv"), media = $("#tv-media"), prev = $("#tv-prev"), slot = $("#vcr-slot"), txt = $("#vcr-txt"), eject = $("#tv-eject"), chan = $("#tv-chan"), play = $("#tv-play"), note = $("#tv-note"), amb = $("#tv-ambi"), ctx = amb.getContext("2d", { willReadFrequently: false });
  const tapes = $$(".vhs", room); let cur = 0, loaded = null, busy = false, vol = 1, timer = null, ambT = null, seen = false;
  const ix = (id) => vids.findIndex((v) => v.id === id);
  const paintAmb = (src) => { try { ctx.drawImage(src, 0, 0, 32, 20); } catch {} };
  /* الشاشة وهي مطفأة: عرض لقطات الأشرطة بالتناوب */
  const show = (i) => { cur = (i + vids.length) % vids.length; const v = vids[cur]; chan.textContent = two(cur + 1); $("small", play).textContent = `${s("kinds")[v.kind] || ""}${v.year ? ` · ${v.year}` : ""}`; $("b", play).textContent = L(v.title); play.setAttribute("aria-label", `${s("play")}: ${L(v.title)}`);
    if (v.poster) { const im = new Image(); im.onload = () => { if (loaded) return; const old = $$("img", prev); prev.append(im); requestAnimationFrame(() => im.classList.add("on")); setTimeout(() => old.forEach((o) => o.remove()), 900); paintAmb(im); }; im.src = v.poster; im.alt = ""; }
    tapes.forEach((t) => t.classList.toggle("cue", !loaded && t.dataset.tape === v.id)); };
  const cycle = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => { if (!loaded && !busy && seen && !document.hidden) show(cur + 1); }, 4200); };
  const lights = (on) => { room.classList.toggle("lit", on); };
  const startAmb = (vd) => { clearInterval(ambT); if (!vd || reduce) return; ambT = setInterval(() => { if (!vd.paused && vd.readyState > 1) paintAmb(vd); }, 130); };
  const stop = () => { clearInterval(ambT); media.innerHTML = ""; tv.classList.remove("playing", "on"); slot.classList.remove("busy"); eject.disabled = true; txt.textContent = "VHS"; const el = tapes.find((t) => t.dataset.tape === loaded); el?.classList.remove("in-vcr", "flying"); loaded = null; note.textContent = ""; };
  const load = (id) => { const i = ix(id), v = vids[i], el = tapes.find((t) => t.dataset.tape === id); if (!v || busy || loaded === id) return; if (loaded) stop(); busy = true; show(i); loaded = id; tapes.forEach((t) => t.classList.remove("cue"));
    const a = el.getBoundingClientRect(), b = slot.getBoundingClientRect(); el.style.setProperty("--dx", `${(b.left + b.width / 2) - (a.left + a.width / 2)}px`); el.style.setProperty("--dy", `${(b.top + b.height / 2) - (a.top + a.height / 2)}px`); el.classList.add("flying"); slot.classList.add("busy");
    const r = $("#tv").getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight) $("#tv").scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    /* الفيديو ينشأ داخل نقرة الزائر نفسها حتى يسمح المتصفح بالصوت */
    media.innerHTML = embedOf(v); const vd = $("video", media); if (vd) { vd.volume = vol; vd.muted = vol === 0; vd.addEventListener("ended", () => { if (loaded === id) { stop(); lights(false); show(i + 1); cycle(); } }); vd.play?.().catch(() => {}); }
    setTimeout(() => { el.classList.add("in-vcr"); el.classList.remove("flying"); tv.classList.add("on"); lights(true); txt.textContent = "PLAY"; eject.disabled = false; note.textContent = has(v.note) ? L(v.note) : ""; startAmb(vd); setTimeout(() => { tv.classList.add("playing"); busy = false; }, reduce ? 0 : 420); }, reduce ? 0 : 560); };
  const out = () => { if (!loaded || busy) return; const i = ix(loaded); stop(); lights(false); show(i); cycle(); };
  tapes.forEach((t) => t.addEventListener("click", () => load(t.dataset.tape)));
  $$(".fframe", room).forEach((f) => f.addEventListener("click", () => load(f.dataset.tape)));
  play.addEventListener("click", () => load(vids[cur].id)); eject.addEventListener("click", out);
  $("#tv-next").addEventListener("click", (e) => { const k = e.currentTarget; k._r = (k._r || 0) + 36; k.style.setProperty("--r", k._r + "deg"); if (busy) return; if (loaded) load(vids[(ix(loaded) + 1) % vids.length].id); else { show(cur + 1); cycle(); } });
  const setVol = (e) => { const L4 = [1, .6, .25, 0]; vol = L4[(L4.indexOf(vol) + 1) % 4]; e.currentTarget.style.setProperty("--r", `${(vol - 1) * 250}deg`); const vd = $("video", media); if (vd) { vd.volume = vol; vd.muted = vol === 0; } txt.textContent = `VOL ${Math.round(vol * 10)}`; setTimeout(() => { txt.textContent = loaded ? "PLAY" : "VHS"; }, 1200); };
  $("#tv-vol").addEventListener("click", setVol);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && loaded && room.matches(":hover, :focus-within")) out(); });
  new IntersectionObserver((es) => { seen = es[0].isIntersecting; if (!seen) { const vd = $("video", media); if (vd && !vd.paused && !document.pictureInPictureElement) vd.pause(); } }, { threshold: 0 }).observe(room);
  show(0); cycle();
}
