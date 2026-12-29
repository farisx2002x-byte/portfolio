/* ─────────────────────────────────────────────
   «نبض الموقع»: لمسات تجعل الصفحة تبدو حية لكل زائر —
   ساعة جدة الآن، منذ متى آخر تحديث، تحية للزائر العائد، أحدث إضافة، «مشروع اليوم»، وشارات «جديد» على ما أضيف مؤخرا.
   كله محلي (لا شبكة)، وتخزين المتصفح للزائر نفسه فقط داخل try/catch.
   ───────────────────────────────────────────── */
import { state, L, esc, $, $$, has } from "./core.js";

const AR = () => state.lang !== "en";
const DAY = 864e5;
const daysAgo = (iso) => { const d = new Date(iso); return isNaN(d) ? null : Math.max(0, Math.floor((Date.now() - d.getTime()) / DAY)); };
const agoText = (n) => AR() ? (n === 0 ? "اليوم" : n === 1 ? "أمس" : n === 2 ? "قبل يومين" : n <= 10 ? `قبل ${n} أيام` : n < 30 ? `قبل ${n} يوما` : n < 60 ? "قبل شهر" : `قبل ${Math.round(n / 30)} أشهر`) : (n === 0 ? "today" : n === 1 ? "yesterday" : n < 30 ? `${n} days ago` : n < 60 ? "a month ago" : `${Math.round(n / 30)} months ago`);
const NEW_DAYS = 60;

/* زائر عائد؟ (محلي للمتصفح فقط) */
function visit() {
  try { const k = "fa-visits"; const v = JSON.parse(localStorage.getItem(k) || "null") || { n: 0, last: 0 }; const prev = v.last; v.n++; v.last = Date.now(); localStorage.setItem(k, JSON.stringify(v)); return { n: v.n, prev }; } catch { return { n: 1, prev: 0 }; }
}
const pick = (arr, seed) => arr.length ? arr[seed % arr.length] : null;
const dayOfYear = () => Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / DAY);

export function liveHtml(c) {
  const latest = (c.changelog || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  const upd = latest?.date ? daysAgo(latest.date) : c.meta?.lastSync ? daysAgo(c.meta.lastSync) : null;
  const v = visit(); const back = v.n > 1 && v.prev ? daysAgo(new Date(v.prev).toISOString()) : null;
  const feat = (c.projects || []).filter((p) => p.featured); const spot = pick(feat.length ? feat : c.projects || [], dayOfYear());
  const chips = [];
  chips.push(`<span class="lv-chip lv-clock" title="${AR() ? "توقيت جدة" : "Jeddah time"}"><i class="dot"></i><span class="mono" id="lv-clock">--:--</span><small>${AR() ? "جدة الآن" : "Jeddah now"}</small></span>`);
  if (upd != null) chips.push(`<a class="lv-chip" href="#footer-host"><b>${esc(AR() ? "آخر تحديث" : "Updated")}</b><span>${esc(agoText(upd))}</span></a>`);
  if (latest) chips.push(`<a class="lv-chip lv-new" href="${esc(latest.href || "#top")}"><b>${esc(AR() ? "جديد" : "New")}</b><span>${esc(has(latest.short) ? L(latest.short) : L(latest))}</span></a>`);
  if (spot) chips.push(`<a class="lv-chip lv-spot" href="project.html?id=${esc(spot.id)}"><b>${esc(AR() ? "مشروع اليوم" : "Project of the day")}</b><span>${esc(L(spot.title))}</span></a>`);
  if (back != null) chips.push(`<span class="lv-chip lv-back"><b>${esc(AR() ? "مرحبا بعودتك" : "Welcome back")}</b><span>${esc(AR() ? `زيارتك رقم ${v.n} · آخرها ${agoText(back)}` : `visit #${v.n} · last ${agoText(back)}`)}</span></span>`);
  return `<div class="lv rv" id="live" aria-label="${AR() ? "نبض الموقع" : "site pulse"}">${chips.join("")}</div>`;
}

export function initLive(c) {
  const el = $("#lv-clock"); if (el) { const tick = () => { try { el.textContent = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Riyadh", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()); } catch { el.textContent = new Date().toTimeString().slice(0, 5); } }; tick(); if (!window.__lvClock) window.__lvClock = setInterval(tick, 20000); }
  // شارات «جديد» على ما أضيف خلال 60 يوما (من سجل التحديثات أو حقل added)
  const fresh = new Set(); const now = Date.now();
  (c.changelog || []).forEach((x) => { if (daysAgo(x.date) <= NEW_DAYS) (x.ids || []).forEach((id) => fresh.add(id)); });
  (c.projects || []).forEach((p) => { if (p.added && daysAgo(p.added) <= NEW_DAYS && p.added > "2026-10-23") fresh.add(p.id); });
  const tag = AR() ? "جديد" : "New";
  $$(".pcard[data-p], .poster[data-p]").forEach((el) => { if (fresh.has(el.dataset.p) && !el.querySelector(".new-badge")) el.insertAdjacentHTML("afterbegin", `<span class="new-badge">${tag}</span>`); });
  $$(".card.now").forEach((el, i) => { const id = (c.experience || []).filter((e) => e.end === "present" && (e.type === "job" || e.type === "freelance") && e.start)[i]?.id; if (id && fresh.has(id) && !el.querySelector(".new-badge")) el.insertAdjacentHTML("afterbegin", `<span class="new-badge">${tag}</span>`); });
  // تمييز رابط القسم في القائمة إن كان فيه جديد
  if (fresh.size && !$(".nav .new-dot")) { const a = $('.nav a[href="#now"], .topbar a[href="#now"]'); if (a) a.insertAdjacentHTML("beforeend", `<i class="new-dot" aria-hidden="true"></i>`); }
}
