// Creates a Stripe Checkout session that unlocks Endless mode for one player (device).
// Needs the STRIPE_SECRET_KEY secret. Until it is set it answers 503.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Use POST" }, 405);

  const key = Deno.env.get("STRIPE_SECRET_KEY");
  const price = Deno.env.get("STRIPE_PRICE_ID") || "price_1UnQDLEj9ALJ0bxTAt3MTpcY";
  if (!key || !price) return json({ error: "payments_not_connected" }, 503);

  let body: { player_id?: string; return_url?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
  const player = String(body.player_id || "");
  if (!UUID.test(player)) return json({ error: "Bad player id" }, 400);

  // Only send people back to the site that called us (or SITE_URL if set).
  const site = Deno.env.get("SITE_URL") || "https://shadekaiser10-gif.github.io/net-worthy/";
  let back: URL;
  try { back = new URL(body.return_url || site); } catch { return json({ error: "Bad return url" }, 400); }
  if (site && back.origin !== new URL(site).origin) return json({ error: "Return url not allowed" }, 400);
  if (back.protocol !== "https:") return json({ error: "Return url must be https" }, 400);
  back.search = ""; back.hash = "";

  const form = new URLSearchParams({
    mode: "payment",
    "line_items[0][price]": price,
    "line_items[0][quantity]": "1",
    client_reference_id: player,
    "metadata[player_id]": player,
    "metadata[product]": "endless_mode",
    success_url: `${back}?paid={CHECKOUT_SESSION_ID}`,
    cancel_url: `${back}?canceled=1`,
  });
  const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: form,
  });
  const s = await r.json();
  if (!r.ok) return json({ error: s?.error?.message || "Stripe error" }, 502);
  return json({ url: s.url });
});
