// يوميا: قراءة واحدة حتى تبقى قاعدة العداد نشطة ولا تتوقف لقلة الاستخدام
export async function GET() {
  const r = await fetch("https://qhnqddyhjigelkeczdto.supabase.co/rest/v1/rpc/visits", { method: "POST", headers: { apikey: "sb_publishable_0ylfHnGhU_19i06ZB8YGHA_9aaXzw7S", "Content-Type": "application/json" }, body: "{}" });
  return Response.json({ ok: r.ok, visits: r.ok ? await r.json() : null }, { status: r.ok ? 200 : 502, headers: { "Cache-Control": "no-store" } });
}
