var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.ts
var defaultPlanCode = "PLN_r69wecn9ndyn72x";
var plans = {
  starter: { name: "Starter", plan: "PAYSTACK_PLAN_STARTER", sla: "24\u201348 hour response" },
  business: { name: "Business", plan: "PAYSTACK_PLAN_BUSINESS", sla: "12\u201324 hour response" },
  enterprise: { name: "Enterprise", plan: "PAYSTACK_PLAN_ENTERPRISE", sla: "1\u20132 hour response" }
};
var json = /* @__PURE__ */ __name((data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "access-control-allow-origin": "*" } }), "json");
var planCode = /* @__PURE__ */ __name((env, id) => env[plans[id]?.plan] || defaultPlanCode, "planCode");
async function paystack(env, path, init = {}) {
  return fetch(`https://api.paystack.co${path}`, { ...init, headers: { Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`, "Content-Type": "application/json", ...init.headers || {} } });
}
__name(paystack, "paystack");
async function sendMagicLink(env, email, token) {
  if (!env.RESEND_API_KEY) return;
  const url = `${env.APP_URL || "http://localhost:5173"}/dashboard?token=${encodeURIComponent(token)}`;
  await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: "KollraX <support@kollrax.com>", to: [email], subject: "Your KollraX customer dashboard", html: `<p>Your payment was confirmed. Access your KollraX dashboard here:</p><p><a href="${url}">Open customer dashboard</a></p><p>This secure link expires in 30 minutes.</p>` }) });
}
__name(sendMagicLink, "sendMagicLink");
async function signatureValid(request, env, raw) {
  const sent = request.headers.get("x-paystack-signature") || "";
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYSTACK_SECRET_KEY), { name: "HMAC", hash: "SHA-512" }, false, ["sign"]);
  const digest = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
  const actual = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return sent === actual;
}
__name(signatureValid, "signatureValid");
async function handleApi(request, env, url) {
  if (!env.PAYSTACK_SECRET_KEY) return json({ error: "PAYSTACK_SECRET_KEY is not configured." }, 503);
  if (request.method === "POST" && url.pathname === "/api/paystack/initialize") {
    const body = await request.json();
    if (!body.email || !body.planId || !plans[body.planId]) return json({ error: "Email and a valid plan are required." }, 400);
    const origin = env.APP_URL || url.origin;
    const response = await paystack(env, "/transaction/initialize", { method: "POST", body: JSON.stringify({ email: body.email, plan: planCode(env, body.planId), currency: "NGN", callback_url: `${origin}/checkout/success`, metadata: { planId: body.planId, onboarding: body.onboarding || {} } }) });
    const result = await response.json();
    if (!response.ok || !result.status) return json({ error: result.message || "Paystack could not initialize this payment." }, 502);
    return json({ authorizationUrl: result.data?.authorization_url, reference: result.data?.reference });
  }
  if (request.method === "POST" && url.pathname === "/api/paystack/webhook") {
    const raw = await request.text();
    if (!await signatureValid(request, env, raw)) return json({ error: "Invalid signature" }, 401);
    const event = JSON.parse(raw);
    const data = event.data || {};
    const customer = data.customer || {};
    if (["charge.success", "subscription.create", "invoice.payment_failed", "subscription.disable", "subscription.not_renew"].includes(event.event) && env.DB) {
      await env.DB.prepare("INSERT INTO billing_events (event, reference, email, status, payload, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))").bind(event.event, data.reference || data.subscription_code || "", customer.email || "", data.status || "", raw).run();
      if (event.event === "charge.success" && customer.email) {
        const token = crypto.randomUUID();
        await env.DB.prepare("INSERT OR REPLACE INTO customers (email, name, company, plan_id, status, subscription_code, next_payment_date, magic_token, token_expires_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '+30 minutes'), datetime('now'))").bind(customer.email, `${customer.first_name || ""} ${customer.last_name || ""}`.trim(), data.metadata?.onboarding?.company || "", data.metadata?.planId || "business", "active", data.subscription?.subscription_code || "", data.subscription?.next_payment_date || "").run();
        await sendMagicLink(env, customer.email, token);
      }
    }
    return json({ received: true });
  }
  if (request.method === "POST" && url.pathname === "/api/customer/magic-link") {
    const { email } = await request.json();
    if (!email || !env.DB) return json({ message: "If an account exists, a sign-in link will be sent." });
    const customer = await env.DB.prepare("SELECT magic_token FROM customers WHERE email = ?").bind(email.toLowerCase()).first();
    if (customer?.magic_token) await sendMagicLink(env, email, customer.magic_token);
    return json({ message: "If an account exists, a sign-in link will be sent." });
  }
  if (request.method === "GET" && url.pathname === "/api/customer/session") {
    const token = url.searchParams.get("token");
    if (!token || !env.DB) return json({ error: "Invalid or expired link." }, 401);
    const customer = await env.DB.prepare("SELECT email, name, company, plan_id, status, subscription_code, next_payment_date FROM customers WHERE magic_token = ? AND token_expires_at > datetime('now')").bind(token).first();
    if (!customer) return json({ error: "Invalid or expired link." }, 401);
    return json({ customer });
  }
  return json({ error: "Not found" }, 404);
}
__name(handleApi, "handleApi");
var worker_default = { async fetch(request, env) {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/")) return handleApi(request, env, url);
  return env.ASSETS.fetch(request);
} };

// node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    return Response.json(error, {
      status: 500,
      headers: { "MF-Experimental-Error-Stack": "true" }
    });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-zmWrft/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-zmWrft/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
