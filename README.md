# Net Worthy

Who's worth more? A daily 15-round net worth guessing game, plus a paid Endless mode.

- `docs/index.html` - the whole game (one static page). Host it anywhere (GitHub Pages, Vercel).
- `supabase/functions/checkout` - starts a Stripe Checkout for the Endless unlock.
- `supabase/functions/endless-status` - confirms a payment with Stripe and records the unlock.
- Supabase project `net-worthy` (tsyiwfdqqpsctvniofbx): tables `daily_scores` (daily rankings) and `purchases` (Endless unlocks).

## Turning on payments
The Stripe price (price_1UnQDLEj9ALJ0bxTAt3MTpcY) and the site address are built into the checkout function.
The only thing to add is the Stripe secret key:
Supabase > net-worthy project > Edge Functions > Secrets > add `STRIPE_SECRET_KEY` (`sk_test_...` to try it, then `sk_live_...`).
Until it is set, the Unlock button says "Payments are coming soon."
