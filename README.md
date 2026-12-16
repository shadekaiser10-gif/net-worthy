# Net Worthy

Who's worth more? A daily 15-round net worth guessing game, plus a paid Endless mode.

- `site/index.html` - the whole game (one static page). Host it anywhere (GitHub Pages, Vercel).
- `supabase/functions/checkout` - starts a Stripe Checkout for the Endless unlock.
- `supabase/functions/endless-status` - confirms a payment with Stripe and records the unlock.
- Supabase project `net-worthy` (tsyiwfdqqpsctvniofbx): tables `daily_scores` (daily rankings) and `purchases` (Endless unlocks).

## Turning on payments
1. In Stripe, create a Product "Endless mode" with a one-time Price. Copy the Price ID (`price_...`).
2. In Supabase > Project settings > Edge Functions > Secrets, add:
   - `STRIPE_SECRET_KEY` = your Stripe secret key (`sk_live_...`, or `sk_test_...` to try it first)
   - `STRIPE_PRICE_ID` = the Price ID
   - `SITE_URL` = the live site address (only lets checkout send buyers back to your site)
3. Done. Until the keys are added, the Unlock button says "Payments are coming soon."
