type Env = {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
  PAYSTACK_SECRET_KEY: string;
  RESEND_API_KEY?: string;
  APP_URL?: string;
  DB?: D1Database;

  PAYSTACK_PLAN_STARTER?: string;
  PAYSTACK_PLAN_BUSINESS?: string;
  PAYSTACK_PLAN_ENTERPRISE?: string;
};

const plans: Record<
  string,
  {
    name: string;
    envKey: keyof Env;
    sla: string;
  }
> = {
  starter: {
    name: "Starter",
    envKey: "PAYSTACK_PLAN_STARTER",
    sla: "24–48 hour response",
  },
  business: {
    name: "Business",
    envKey: "PAYSTACK_PLAN_BUSINESS",
    sla: "12–24 hour response",
  },
  enterprise: {
    name: "Enterprise",
    envKey: "PAYSTACK_PLAN_ENTERPRISE",
    sla: "1–2 hour response",
  },
};

const json = (
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "access-control-allow-origin": "*",
      ...extraHeaders,
    },
  });

const normalizeEmail = (email: string) =>
  email.trim().toLowerCase();

function getPlanCode(env: Env, planId: string) {
  const config = plans[planId];

  if (!config) {
    return null;
  }

  const code = env[config.envKey];

  return typeof code === "string" && code.trim()
    ? code.trim()
    : null;
}

async function paystack(
  env: Env,
  path: string,
  init: RequestInit = {}
) {
  return fetch(`https://api.paystack.co${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);

  return [...bytes]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sendMagicLink(
  env: Env,
  email: string,
  token: string
) {
  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not configured.");
    return {
      ok: false,
      error: "Email service is not configured.",
    };
  }

  const baseUrl =
    env.APP_URL || "http://localhost:5173";

  const url =
    `${baseUrl.replace(/\/$/, "")}/dashboard?token=` +
    encodeURIComponent(token);

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "KollraX <noreply@mytech.com.ng>",
        to: [email],
        subject: "Your KollraX customer dashboard",
        html: `
          <div style="font-family:Arial,sans-serif;line-height:1.6">
            <h2>Your KollraX dashboard is ready</h2>

            <p>
              Your payment has been confirmed and your
              KollraX customer dashboard is ready.
            </p>

            <p>
              <a
                href="${url}"
                style="
                  display:inline-block;
                  padding:12px 18px;
                  background:#111827;
                  color:#ffffff;
                  text-decoration:none;
                  border-radius:6px;
                "
              >
                Open customer dashboard
              </a>
            </p>

            <p>
              This secure sign-in link expires in 30 minutes
              and can only be used through your customer account.
            </p>
          </div>
        `,
      }),
    }
  );

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    console.error(
      "Resend email failed:",
      response.status,
      result
    );

    return {
      ok: false,
      error: "Unable to send the sign-in email.",
    };
  }

  console.log(
    "Magic link email sent:",
    email,
    result
  );

  return {
    ok: true,
    id: result?.id || null,
  };
}

async function createOrUpdateCustomer(
  env: Env,
  data: {
    email: string;
    name?: string;
    company?: string;
    planId: string;
    status?: string;
    subscriptionCode?: string;
    nextPaymentDate?: string;
  }
) {
  if (!env.DB) {
    throw new Error("D1 database is not configured.");
  }

  const email = normalizeEmail(data.email);

  const existing = await env.DB
    .prepare(
      `SELECT email
       FROM customers
       WHERE email = ?`
    )
    .bind(email)
    .first();

  const token = randomToken();

  if (existing) {
    await env.DB
      .prepare(
        `UPDATE customers
         SET
           name = ?,
           company = ?,
           plan_id = ?,
           status = ?,
           subscription_code = ?,
           next_payment_date = ?,
           magic_token = ?,
           token_expires_at = datetime('now', '+30 minutes'),
           updated_at = datetime('now')
         WHERE email = ?`
      )
      .bind(
        data.name || "",
        data.company || "",
        data.planId,
        data.status || "active",
        data.subscriptionCode || "",
        data.nextPaymentDate || "",
        token,
        email
      )
      .run();
  } else {
    await env.DB
      .prepare(
        `INSERT INTO customers (
          email,
          name,
          company,
          plan_id,
          status,
          subscription_code,
          next_payment_date,
          magic_token,
          token_expires_at,
          updated_at
        )
        VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?,
          datetime('now', '+30 minutes'),
          datetime('now')
        )`
      )
      .bind(
        email,
        data.name || "",
        data.company || "",
        data.planId,
        data.status || "active",
        data.subscriptionCode || "",
        data.nextPaymentDate || "",
        token
      )
      .run();
  }

  return {
    email,
    token,
  };
}

async function activateSuccessfulPayment(
  env: Env,
  payment: any
) {
  if (!env.DB) {
    throw new Error("D1 database is not configured.");
  }

  const customer = payment.customer || {};

  const email = normalizeEmail(customer.email || "");

  if (!email) {
    throw new Error(
      "Paystack payment does not contain a customer email."
    );
  }

  const metadata = payment.metadata || {};

  const planId =
    metadata.planId && plans[metadata.planId]
      ? metadata.planId
      : "business";

  const onboarding =
    metadata.onboarding || {};

  const subscriptionCode =
    payment.subscription_code ||
    payment.subscription?.subscription_code ||
    "";

  const nextPaymentDate =
    payment.next_payment_date ||
    payment.subscription?.next_payment_date ||
    "";

  const customerRecord =
    await createOrUpdateCustomer(env, {
      email,
      name:
        `${customer.first_name || ""} ${
          customer.last_name || ""
        }`.trim(),
      company: onboarding.company || "",
      planId,
      status: "active",
      subscriptionCode,
      nextPaymentDate,
    });

  const emailResult =
    await sendMagicLink(
      env,
      customerRecord.email,
      customerRecord.token
    );

  return {
    email: customerRecord.email,
    planId,
    emailSent: emailResult.ok,
    emailError: emailResult.ok
      ? null
      : emailResult.error,
  };
}

async function verifyPaystackReference(
  env: Env,
  reference: string
) {
  const response = await paystack(
    env,
    `/transaction/verify/${encodeURIComponent(
      reference
    )}`
  );

  const result = await response.json();

  if (!response.ok || !result.status) {
    throw new Error(
      result.message ||
        "Unable to verify payment with Paystack."
    );
  }

  const payment = result.data;

  if (payment.status !== "success") {
    return {
      verified: false,
      status: payment.status,
      message:
        "Payment has not been confirmed yet.",
    };
  }

  const activated =
    await activateSuccessfulPayment(
      env,
      payment
    );

  return {
    verified: true,
    status: payment.status,
    reference: payment.reference,
    email: activated.email,
    planId: activated.planId,
    emailSent: activated.emailSent,
    emailError: activated.emailError,
  };
}

async function signatureValid(
  request: Request,
  env: Env,
  raw: string
) {
  const sent =
    request.headers.get(
      "x-paystack-signature"
    ) || "";

  if (!sent) return false;

  const key =
    await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(
        env.PAYSTACK_SECRET_KEY
      ),
      {
        name: "HMAC",
        hash: "SHA-512",
      },
      false,
      ["sign"]
    );

  const digest =
    await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(raw)
    );

  const actual = [...new Uint8Array(digest)]
    .map((b) =>
      b.toString(16).padStart(2, "0")
    )
    .join("");

  return sent === actual;
}

async function handleApi(
  request: Request,
  env: Env,
  url: URL
) {
  if (!env.PAYSTACK_SECRET_KEY) {
    return json(
      {
        error:
          "PAYSTACK_SECRET_KEY is not configured.",
      },
      503
    );
  }

  /*
   * --------------------------------------------------
   * PAYSTACK INITIALIZE
   * --------------------------------------------------
   */

  if (
    request.method === "POST" &&
    url.pathname ===
      "/api/paystack/initialize"
  ) {
    try {
      const body =
        (await request.json()) as {
          email?: string;
          planId?: string;
          onboarding?: {
            name?: string;
            company?: string;
          };
        };

      const email =
        body.email
          ? normalizeEmail(body.email)
          : "";

      if (
        !email ||
        !body.planId ||
        !plans[body.planId]
      ) {
        return json(
          {
            error:
              "Email and a valid plan are required.",
          },
          400
        );
      }

      const selectedPlan =
        plans[body.planId];

      const paystackPlan =
        getPlanCode(
          env,
          body.planId
        );

      if (!paystackPlan) {
        return json(
          {
            error:
              `Paystack plan is not configured for ${selectedPlan.name}.`,
          },
          500
        );
      }

      const origin =
        env.APP_URL ||
        url.origin;

      const reference =
        `KX-${Date.now()}-${crypto
          .randomUUID()
          .replace(/-/g, "")
          .slice(0, 12)}`;

      const response =
        await paystack(
          env,
          "/transaction/initialize",
          {
            method: "POST",
            body: JSON.stringify({
              email,
              plan: paystackPlan,
              currency: "NGN",
              reference,
              callback_url:
                `${origin}/checkout/success`,
              metadata: {
                planId: body.planId,
                onboarding: {
                  name:
                    body.onboarding?.name ||
                    "",
                  company:
                    body.onboarding?.company ||
                    "",
                },
              },
            }),
          }
        );

      const result =
        (await response.json()) as {
          status: boolean;
          message?: string;
          data?: {
            authorization_url?: string;
            reference?: string;
          };
        };

      if (
        !response.ok ||
        !result.status ||
        !result.data?.authorization_url
      ) {
        console.error(
          "Paystack initialization failed:",
          result
        );

        return json(
          {
            error:
              result.message ||
              "Paystack could not initialize this payment.",
          },
          502
        );
      }

      return json({
        ok: true,
        authorizationUrl:
          result.data.authorization_url,
        reference:
          result.data.reference ||
          reference,
      });
    } catch (error) {
      console.error(
        "Initialize error:",
        error
      );

      return json(
        {
          error:
            "Unable to start payment.",
        },
        500
      );
    }
  }

  /*
   * --------------------------------------------------
   * PAYSTACK VERIFY
   * --------------------------------------------------
   */

  if (
    request.method === "GET" &&
    url.pathname ===
      "/api/paystack/verify"
  ) {
    const reference =
      url.searchParams.get(
        "reference"
      );

    if (!reference) {
      return json(
        {
          success: false,
          error:
            "Payment reference is missing.",
        },
        400
      );
    }

    try {
      const result =
        await verifyPaystackReference(
          env,
          reference
        );

      if (!result.verified) {
        return json(
          {
            success: false,
            pending: true,
            status: result.status,
            message: result.message,
          },
          202
        );
      }

      return json({
        success: true,
        verified: true,
        reference:
          result.reference,
        email: result.email,
        planId: result.planId,
        emailSent:
          result.emailSent,
        emailError:
          result.emailError,
      });
    } catch (error) {
      console.error(
        "Payment verification error:",
        error
      );

      return json(
        {
          success: false,
          error:
            error instanceof Error
              ? error.message
              : "Payment verification failed.",
        },
        502
      );
    }
  }

  /*
   * --------------------------------------------------
   * PAYSTACK WEBHOOK
   * --------------------------------------------------
   */

  if (
    request.method === "POST" &&
    url.pathname ===
      "/api/paystack/webhook"
  ) {
    const raw =
      await request.text();

    if (
      !(await signatureValid(
        request,
        env,
        raw
      ))
    ) {
      return json(
        {
          error:
            "Invalid signature",
        },
        401
      );
    }

    try {
      const event =
        JSON.parse(raw) as {
          event: string;
          data: any;
        };

      const data =
        event.data || {};

      const customer =
        data.customer || {};

      const email =
        customer.email
          ? normalizeEmail(
              customer.email
            )
          : "";

      const reference =
        data.reference ||
        data.subscription_code ||
        "";

      /*
       * Store billing event.
       */

      if (
        env.DB &&
        [
          "charge.success",
          "subscription.create",
          "invoice.payment_failed",
          "subscription.disable",
          "subscription.not_renew",
        ].includes(event.event)
      ) {
        await env.DB
          .prepare(
            `INSERT INTO billing_events (
              event,
              reference,
              email,
              status,
              payload,
              created_at
            )
            VALUES (?, ?, ?, ?, ?, datetime('now'))`
          )
          .bind(
            event.event,
            reference,
            email,
            data.status || "",
            raw
          )
          .run();
      }

      /*
       * Successful payment:
       * use the same activation logic as verification.
       */

      if (
        event.event ===
          "charge.success" &&
        email
      ) {
        await activateSuccessfulPayment(
          env,
          data
        );
      }

      /*
       * Subscription failure.
       */

      if (
        event.event ===
          "invoice.payment_failed" &&
        email &&
        env.DB
      ) {
        await env.DB
          .prepare(
            `UPDATE customers
             SET status = 'past_due',
                 updated_at = datetime('now')
             WHERE email = ?`
          )
          .bind(email)
          .run();
      }

      /*
       * Subscription disabled.
       */

      if (
        [
          "subscription.disable",
          "subscription.not_renew",
        ].includes(event.event) &&
        email &&
        env.DB
      ) {
        await env.DB
          .prepare(
            `UPDATE customers
             SET status = 'inactive',
                 updated_at = datetime('now')
             WHERE email = ?`
          )
          .bind(email)
          .run();
      }

      return json({
        received: true,
      });
    } catch (error) {
      console.error(
        "Webhook processing error:",
        error
      );

      return json(
        {
          error:
            "Webhook processing failed.",
        },
        500
      );
    }
  }

  /*
   * --------------------------------------------------
   * MAGIC LINK
   * --------------------------------------------------
   */

  if (
    request.method === "POST" &&
    url.pathname ===
      "/api/customer/magic-link"
  ) {
    const body =
      (await request.json()) as {
        email?: string;
      };

    const genericMessage =
      "If an account exists, a sign-in link will be sent.";

    if (!body.email || !env.DB) {
      return json({
        message: genericMessage,
      });
    }

    const email =
      normalizeEmail(body.email);

    const customer =
      await env.DB
        .prepare(
          `SELECT email, status
           FROM customers
           WHERE email = ?`
        )
        .bind(email)
        .first<{
          email: string;
          status: string;
        }>();

    /*
     * Don't reveal whether the account exists.
     */

    if (!customer) {
      return json({
        message: genericMessage,
      });
    }

    if (
      customer.status !==
      "active"
    ) {
      return json({
        message: genericMessage,
      });
    }

    /*
     * Generate a NEW token every time.
     */

    const token =
      randomToken();

    await env.DB
      .prepare(
        `UPDATE customers
         SET
           magic_token = ?,
           token_expires_at =
             datetime('now', '+30 minutes'),
           updated_at =
             datetime('now')
         WHERE email = ?`
      )
      .bind(
        token,
        email
      )
      .run();

    const result =
      await sendMagicLink(
        env,
        email,
        token
      );

    /*
     * Still return a generic message,
     * but log the real error server-side.
     */

    if (!result.ok) {
      console.error(
        "Magic link could not be sent:",
        result.error
      );
    }

    return json({
      message: genericMessage,
    });
  }

  /*
   * --------------------------------------------------
   * CUSTOMER SESSION
   * --------------------------------------------------
   */

  if (
    request.method === "GET" &&
    url.pathname ===
      "/api/customer/session"
  ) {
    const token =
      url.searchParams.get(
        "token"
      );

    if (
      !token ||
      !env.DB
    ) {
      return json(
        {
          error:
            "Invalid or expired link.",
        },
        401
      );
    }

    const customer =
      await env.DB
        .prepare(
          `SELECT
             email,
             name,
             company,
             plan_id,
             status,
             subscription_code,
             next_payment_date
           FROM customers
           WHERE magic_token = ?
             AND token_expires_at >
                 datetime('now')`
        )
        .bind(token)
        .first();

    if (
      !customer ||
      customer.status !==
        "active"
    ) {
      return json(
        {
          error:
            "Invalid or expired link.",
        },
        401
      );
    }

    /*
     * One-time token:
     * invalidate it after successful use.
     */

    await env.DB
      .prepare(
        `UPDATE customers
         SET
           magic_token = NULL,
           token_expires_at = NULL,
           updated_at = datetime('now')
         WHERE email = ?`
      )
      .bind(
        customer.email
      )
      .run();

    return json({
      customer,
    });
  }

  return json(
    {
      error: "Not found",
    },
    404
  );
}

export default {
  async fetch(
    request: Request,
    env: Env
  ) {
    const url =
      new URL(request.url);

    if (
      url.pathname.startsWith(
        "/api/"
      )
    ) {
      return handleApi(
        request,
        env,
        url
      );
    }

    return env.ASSETS.fetch(
      request
    );
  },
};