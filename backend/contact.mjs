// POST /api/_site/contact: public, rate limited per IP, stored in D1 for the owner.
const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 5;
const hits = new Map();

function rateLimited(ip) {
  const key = ip || "unknown";
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (list.length >= MAX_PER_IP) return true;
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

export async function handleContact(request, env) {
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const ip = request.headers.get("CF-Connecting-IP") ?? "";
  if (rateLimited(ip)) return json({ error: "rate_limited" }, 429);
  let body;
  try { body = await request.json(); } catch { return json({ error: "invalid_message" }, 400); }
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 200) : "";
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 200) : "";
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 8000) : "";
  if (!name || !email.includes("@") || !message) return json({ error: "invalid_message" }, 400);
  if (!env.DB) return json({ error: "store_unavailable" }, 503);
  try {
    await env.DB.prepare("INSERT INTO shipsite_contact_messages (name, email, message, created_at) VALUES (?, ?, ?, ?)")
      .bind(name, email, message, new Date().toISOString()).run();
  } catch (error) {
    console.error("contact-store-failed", error?.message);
    return json({ error: "store_failed" }, 500);
  }
  return json({ ok: true }, 200);
}

export async function handleEvents() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}
