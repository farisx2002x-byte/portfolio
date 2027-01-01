/* ─────────────────────────────────────────────
   عداد الزيارات في آخر الصفحة: زيارة واحدة لكل جلسة، ولا يحسب تحديث الصفحة ولا التنقل بين صفحات الموقع.
   الرقم مخزن في Supabase (دالتان فقط: hit تزيد واحدا، visits تقرأ)، والمفتاح هنا عام ولا يكشف أي بيانات.
   ───────────────────────────────────────────── */
import { state, $, reduce } from "./core.js";

const API = "https://qhnqddyhjigelkeczdto.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_0ylfHnGhU_19i06ZB8YGHA_9aaXzw7S", HOST = "faris-alasmari.vercel.app";
let n = null, seen = false, timer = 0;
const call = async (fn) => { const r = await fetch(API + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: "{}" }); if (!r.ok) throw new Error(r.status); return Number(await r.json()); };
const word = (v) => { if (state.lang === "en") return v === 1 ? "visit" : "visits"; const m = v % 100; return m >= 3 && m <= 10 ? "زيارات" : "زيارة"; };

function paint() {
  const w = $("#visits"); if (!w || n == null) return; w.hidden = false; const box = $(".vz-n", w), s = String(n);
  if (box.children.length !== s.length) box.innerHTML = [...s].map(() => `<span><i>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<b>${d}</b>`).join("")}</i></span>`).join("");
  const go = () => [...s].forEach((d, i) => { const c = box.children[i]; if (c) { c.firstChild.style.transform = `translateY(${-d * 10}%)`; c.firstChild.style.transitionDelay = reduce ? "0s" : `${(s.length - 1 - i) * 70}ms`; } });
  if (seen) { box.offsetWidth; go(); }
  $(".vz-w", w).textContent = word(n); w.setAttribute("aria-label", `${n} ${word(n)}`);
}
async function refresh() { try { const v = await call("visits"); if (v !== n) { const up = n != null && v > n; n = v; paint(); if (up && !reduce) $("#visits")?.animate([{ transform: "scale(1)" }, { transform: "scale(1.07)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" }); } } catch { /* يبقى آخر رقم */ } }

/* يستدعى بعد كل رسم للتذييل (تغيير اللغة يعيد رسمه) */
export async function initVisits() {
  const w = $("#visits"); if (!w) return;
  new IntersectionObserver((e) => { const on = e[0].isIntersecting; clearInterval(timer); if (!on) return; if (!seen) { seen = true; paint(); } timer = setInterval(() => { if (!document.hidden) refresh(); }, 8000); }, { threshold: .4 }).observe(w);
  if (n != null) { paint(); return; }
  let first = false; try { first = location.hostname === HOST && !sessionStorage.getItem("fa-visit"); if (first) sessionStorage.setItem("fa-visit", "1"); } catch { first = location.hostname === HOST; }
  try { n = await call(first ? "hit" : "visits"); paint(); } catch { if (first) try { sessionStorage.removeItem("fa-visit"); } catch { /* */ } }
}
