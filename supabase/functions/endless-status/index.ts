// Tells the game whether this player has unlocked Endless mode.
// With session_id (after returning from Stripe) it checks the payment with Stripe and records it.
import { createClient } from "npm:@supabase/supabase-js@2";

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

  let body: { player_id?: string; session_id?: string };
  try { body = await req.json(); } catch { return json({ error: "Bad JSON" }, 400); }
  const player = String(body.player_id || "");
  if (!UUID.test(player)) return json({ error: "Bad player id" }, 400);

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const key = Deno.env.get("STRIPE_SECRET_KEY");
  const connected = !!(key && Deno.env.get("STRIPE_PRICE_ID"));

  const sid = String(body.session_id || "");
  if (sid && key && /^cs_[A-Za-z0-9_]+$/.test(sid)) {
    const r = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sid}`, {
      headers: { Authorization: `Bearer ${key}` },
    });
    const s = await r.json();
    if (r.ok && s.payment_status === "paid" && s.client_reference_id === player) {
      await db.from("purchases").upsert({
        player_id: player,
        stripe_session_id: s.id,
        email: s.customer_details?.email ?? null,
        amount_total: s.amount_total,
        currency: s.currency,
      });
    }
  }

  const { data } = await db.from("purchases").select("player_id").eq("player_id", player).maybeSingle();
  return json({ unlocked: !!data, payments_connected: connected });
});
