# KollraX Paystack recurring billing setup

The app uses Paystack's documented subscription flow: the server initializes a transaction with a Paystack plan code, and Paystack creates the recurring subscription after the first successful payment.

## Configure Cloudflare

1. Create a D1 database and put its ID in `wrangler.jsonc`:

```bash
wrangler d1 create kollrax-db
wrangler d1 execute kollrax-db --remote --file=schema.sql
```

2. Add the secret and optional email provider values without committing them:

```bash
wrangler secret put PAYSTACK_SECRET_KEY
wrangler secret put RESEND_API_KEY
wrangler secret put APP_URL
```

3. Set the three plan-code variables. The current fallback code is the code supplied during implementation; for different USD prices, create three monthly USD Paystack plans and set each variable to its own code:

```bash
wrangler secret put PAYSTACK_PLAN_STARTER
wrangler secret put PAYSTACK_PLAN_BUSINESS
wrangler secret put PAYSTACK_PLAN_ENTERPRISE
```

4. Configure Paystack's webhook URL as:

`https://kollrax.com/api/paystack/webhook`

The worker validates Paystack's `x-paystack-signature` HMAC before storing billing events. Successful charges create/update the customer record and trigger the magic-link email when `RESEND_API_KEY` is set.

## Local development

Copy `.dev.vars.example` to `.dev.vars`, fill values locally, then run:

```bash
npm run build
npx wrangler dev
```

Never expose `PAYSTACK_SECRET_KEY` through `VITE_` variables or commit `.dev.vars`.
