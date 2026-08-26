type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> }; PAYSTACK_SECRET_KEY: string; RESEND_API_KEY?: string; APP_URL?: string; DB?: D1Database; PAYSTACK_PLAN_STARTER?: string; PAYSTACK_PLAN_BUSINESS?: string; PAYSTACK_PLAN_ENTERPRISE?: string };
const defaultPlanCode = "PLN_r69wecn9ndyn72x";
const plans: Record<string, { name: string; plan: string; sla: string }> = {
  starter: { name: "Starter", plan: "PAYSTACK_PLAN_STARTER", sla: "24–48 hour response" },
  business: { name: "Business", plan: "PAYSTACK_PLAN_BUSINESS", sla: "12–24 hour response" },
  enterprise: { name: "Enterprise", plan: "PAYSTACK_PLAN_ENTERPRISE", sla: "1–2 hour response" },
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "access-control-allow-origin": "*" } });
const planCode = (env: Env, id: string) => env[plans[id]?.plan as keyof Env] || defaultPlanCode;
async function paystack(env: Env, path: string, init: RequestInit = {}) { return fetch(`https://api.paystack.co${path}`, { ...init, headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json", ...(init.headers || {}) } }); }
async function sendMagicLink(env: Env, email: string, token: string) { if (!env.RESEND_API_KEY) return; const url = `${env.APP_URL || "http://localhost:5173"}/dashboard?token=${encodeURIComponent(token)}`; await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "KollraX <support@kollrax.com>", to: [email], subject: "Your KollraX customer dashboard", html: `<p>Your payment was confirmed. Access your KollraX dashboard here:</p><p><a href="${url}">Open customer dashboard</a></p><p>This secure link expires in 30 minutes.</p>` }) }); }
async function signatureValid(request: Request, env: Env, raw: string) { const sent = request.headers.get("x-paystack-signature") || ""; const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYSTACK_SECRET_KEY), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]); const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)); const actual = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join(""); return sent === actual; }
async function handleApi(request: Request, env: Env, url: URL) {
  if (!env.PAYSTACK_SECRET_KEY) return json({ error: "PAYSTACK_SECRET_KEY is not configured." }, 503);
  if (request.method === "POST" && url.pathname === "/api/paystack/initialize") {
    const body = await request.json() as { email?: string; planId?: string; onboarding?: Record<string, string> };
    if (!body.email || !body.planId || !plans[body.planId]) return json({ error: "Email and a valid plan are required." }, 400);
    const origin = env.APP_URL || url.origin;
    const response = await paystack(env, "/transaction/initialize", { method: "POST", body: JSON.stringify({ email: body.email, plan: planCode(env, body.planId), currency: "NGN", callback_url: `${origin}/checkout/success`, metadata: { planId: body.planId, onboarding: body.onboarding || {} } }) });
    const result = await response.json() as { status: boolean; message?: string; data?: { authorization_url: string; reference: string } };
    if (!response.ok || !result.status) return json({ error: result.message || "Paystack could not initialize this payment." }, 502);
    return json({ authorizationUrl: result.data?.authorization_url, reference: result.data?.reference });
  }
  if (request.method === "POST" && url.pathname === "/api/paystack/webhook") {
    const raw = await request.text(); if (!(await signatureValid(request, env, raw))) return json({ error: "Invalid signature" }, 401);
    const event = JSON.parse(raw) as { event: string; data: any }; const data = event.data || {}; const customer = data.customer || {};
    if (["charge.success", "subscription.create", "invoice.payment_failed", "subscription.disable", "subscription.not_renew"].includes(event.event) && env.DB) {
      await env.DB.prepare("INSERT INTO billing_events (event, reference, email, status, payload, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))").bind(event.event, data.reference || data.subscription_code || "", customer.email || "", data.status || "", raw).run();
      if (event.event === "charge.success" && customer.email) { const token = crypto.randomUUID(); await env.DB.prepare("INSERT OR REPLACE INTO customers (email, name, company, plan_id, status, subscription_code, next_payment_date, magic_token, token_expires_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '+30 minutes'), datetime('now'))").bind(customer.email, `${customer.first_name || ""} ${customer.last_name || ""}`.trim(), data.metadata?.onboarding?.company || "", data.metadata?.planId || "business", "active", data.subscription?.subscription_code || "", data.subscription?.next_payment_date || "").run(); await sendMagicLink(env, customer.email, token); }
    }
    return json({ received: true });
  }
  if (request.method === "POST" && url.pathname === "/api/customer/magic-link") { const { email } = await request.json() as { email?: string }; if (!email || !env.DB) return json({ message: "If an account exists, a sign-in link will be sent." }); const customer = await env.DB.prepare("SELECT magic_token FROM customers WHERE email = ?").bind(email.toLowerCase()).first<{ magic_token: string }>(); if (customer?.magic_token) await sendMagicLink(env, email, customer.magic_token); return json({ message: "If an account exists, a sign-in link will be sent." }); }
  if (request.method === "GET" && url.pathname === "/api/customer/session") { const token = url.searchParams.get("token"); if (!token || !env.DB) return json({ error: "Invalid or expired link." }, 401); const customer = await env.DB.prepare("SELECT email, name, company, plan_id, status, subscription_code, next_payment_date FROM customers WHERE magic_token = ? AND token_expires_at > datetime('now')").bind(token).first(); if (!customer) return json({ error: "Invalid or expired link." }, 401); return json({ customer }); }
  return json({ error: "Not found" }, 404);
}
export default { async fetch(request: Request, env: Env) { const url = new URL(request.url); if (url.pathname.startsWith("/api/")) return handleApi(request, env, url); return env.ASSETS.fetch(request); } };
