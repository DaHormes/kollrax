import { FormEvent, ReactNode, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Cloud,
  Headphones,
  Menu,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

type Plan = {
  id: string;
  name: string;
  price: number;
  description: string;
  users: string;
  response: string;
  features: string[];
  featured?: boolean;
};
const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 89,
    description: "A reliable Microsoft 365 foundation for focused teams.",
    users: "Up to 10 users",
    response: "24–48 hour response",
    features: [
      "Microsoft 365 admin support",
      "Email and login issue resolution",
      "Basic account setup",
      "Password reset and recovery",
      "Basic Microsoft Teams support",
      "Monthly security checks",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: 199,
    description: "Proactive governance and support for growing operations.",
    users: "Up to 25 users",
    response: "12–24 hour response",
    featured: true,
    features: [
      "Everything in Starter",
      "Full Microsoft 365 tenant management",
      "User onboarding and offboarding",
      "MFA enforcement and conditional access",
      "Secure score optimization",
      "Teams, SharePoint and OneDrive management",
      "Monthly performance reports",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 499,
    description: "A strategic cloud operations partner for complex teams.",
    users: "25+ users",
    response: "1–2 hour response",
    features: [
      "Everything in Business",
      "Dedicated account manager",
      "Advanced Microsoft 365 administration",
      "Compliance configuration support",
      "Data loss prevention",
      "Threat protection monitoring",
      "Priority escalation support",
      "Custom SLA agreements",
    ],
  },
];
const services = [
  {
    icon: Cloud,
    title: "Microsoft 365 setup",
    text: "Build a stable tenant with the right architecture, licenses, identity foundation and policies from day one.",
  },
  {
    icon: Zap,
    title: "Migration services",
    text: "Move mail, files and collaboration workloads with a clear plan, controlled cutover and minimal disruption.",
  },
  {
    icon: ShieldCheck,
    title: "Security & compliance",
    text: "Turn Microsoft security capabilities into practical controls your people can actually use.",
  },
  {
    icon: Headphones,
    title: "Managed support",
    text: "Keep your team productive with responsive support, proactive monitoring and accountable operations.",
  },
];
function Layout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [loc.pathname]);
  return (
    <>
      <header className="site-header">
        <nav className="nav-wrap">
          <Link to="/" className="brand">
            <img src="/images/kollrax-logo-transparent.png" alt="KollraX" />
            <span>KollraX</span>
          </Link>
          <button
            className="menu-button"
            aria-label="Toggle navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <div className={`nav-links ${open ? "open" : ""}`}>
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <Link className="nav-portal" to="/checkout/business">
              Get started <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      </header>
      <main>{children}</main>
      <Footer />
    </>
  );
}
function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}
function Home() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <SectionLabel>Microsoft 365 delivery and support</SectionLabel>
            <h1>
              We manage your Microsoft 365.{" "}
              <em>You focus on growing your business.</em>
            </h1>
            <p className="hero-sub">
              From secure tenant architecture and migration planning to
              proactive support and governance, KollraX keeps Microsoft 365
              stable, visible and ready to scale.
            </p>
            <div className="actions">
              <Link className="button primary" to="/contact">
                Get started <ArrowRight size={17} />
              </Link>
              <Link className="button secondary" to="/services">
                View services
              </Link>
            </div>
            <div className="stats">
              <div>
                <strong>300+</strong>
                <span>secure migrations</span>
              </div>
              <div>
                <strong>&lt; 2h</strong>
                <span>support SLA</span>
              </div>
              <div>
                <strong>24/7</strong>
                <span>covered workspaces</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-glow" />
            <img
              src="/images/microsoft-365-dashboard.jpg"
              alt="Microsoft 365 administration dashboard managed by KollraX"
            />
            <div className="float-card">
              <CheckCircle2 size={18} />
              <span>
                <b>Security baseline</b> controls active
              </span>
            </div>
            <div className="float-card right">
              <Clock3 size={18} />
              <span>
                <b>Delivery status</b> migration monitored
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="logo-strip">
        <div className="container">
          <span>POWERED BY</span>
          <span>Microsoft 365</span>
          <span>Cloudflare</span>
          <span>Techno</span>
          <span className="trust">
            ●●●●● <small>Trusted by 150+ businesses</small>
          </span>
        </div>
      </section>
      <AboutPreview />
      <PlansPreview />
      <section className="reliability">
        <div className="container reliability-grid">
          <div>
            <SectionLabel>Reliability</SectionLabel>
            <h2>Built for enterprise reliability from day one</h2>
            <p>
              Clear ownership, thoughtful architecture and reliable operations
              that make your infrastructure easier to trust.
            </p>
          </div>
          <div className="reliability-list">
            {[
              {
                i: ShieldCheck,
                t: "Security first",
                b: "Identity-led controls, conditional access and compliance by design.",
              },
              {
                i: Cloud,
                t: "Cloud-native delivery",
                b: "Structured deployments and automation for operational consistency.",
              },
              {
                i: Headphones,
                t: "Managed continuity",
                b: "Responsive support and proactive monitoring for business uptime.",
              },
            ].map(({ i: Icon, t, b }) => (
              <div className="mini-card" key={t}>
                <Icon size={20} />
                <div>
                  <b>{t}</b>
                  <p>{b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Testimonials />
      <Cta />
    </>
  );
}
function AboutPreview() {
  return (
    <section className="section about-preview">
      <div className="container about-grid">
        <div>
          <SectionLabel>About KollraX</SectionLabel>
          <h2>What KollraX is</h2>
          <p>
            KollraX is a premium Microsoft 365 technology partner helping
            businesses modernize collaboration, strengthen security posture, and
            run cloud operations with confidence.
          </p>
          <div className="about-cards">
            <div>
              <SectionLabel>Mission</SectionLabel>
              <p>
                To deliver secure and scalable Microsoft 365 environments that
                improve productivity and reduce operational risk.
              </p>
            </div>
            <div>
              <SectionLabel>Vision</SectionLabel>
              <p>
                To become the most trusted cloud productivity partner for
                growth-focused organizations.
              </p>
            </div>
          </div>
        </div>
        <div className="about-image">
          <img
            src="/images/kollrax-about-cloud.png"
            alt="Cloud operations and Microsoft 365 architecture"
          />
        </div>
      </div>
    </section>
  );
}
function PlansPreview() {
  return (
    <section className="section plans-section">
      <div className="container">
        <SectionLabel>Services</SectionLabel>
        <h2>Microsoft 365 service plans built to convert</h2>
        <p className="section-intro">
          Clear monthly plans for small, growing and enterprise teams.
        </p>
        <div className="plans-grid">
          {plans.map((plan) => (
            <PlanCard plan={plan} key={plan.id} />
          ))}
        </div>
      </div>
    </section>
  );
}
function PlanCard({ plan }: { plan: Plan }) {
  return (
    <article className={`plan-card ${plan.featured ? "featured" : ""}`}>
      {plan.featured && <span className="popular">Most popular</span>}
      <div className="plan-top">
        <div className="plan-icon">
          <Cloud size={20} />
        </div>
        <div>
          <h3>{plan.name}</h3>
          <span className="response">{plan.response}</span>
        </div>
      </div>
      <p className="plan-description">{plan.description}</p>
      <div className="price">
        <strong>${plan.price}</strong>
        <span>
          /month
          <br />
          {plan.users}
        </span>
      </div>
      <div className="included">
        <SectionLabel>Included</SectionLabel>
        {plan.features.map((f) => (
          <div className="feature" key={f}>
            <Check size={14} />
            {f}
          </div>
        ))}
      </div>
      <Link
        className={`button ${plan.featured ? "primary" : "dark"}`}
        to={`/checkout/${plan.id}`}
      >
        Choose {plan.name} <ArrowRight size={15} />
      </Link>
    </article>
  );
}
function Testimonials() {
  const items = [
    "KollraX helped us retire legacy email systems and launch Teams across 200 seats in one quarter.",
    "The team gave us a secure foundation and made our cloud operations easier to understand.",
    "Fast, thoughtful support that feels like an extension of our own IT team.",
  ];
  return (
    <section className="testimonials">
      <div className="container">
        <SectionLabel>Customer stories</SectionLabel>
        <h2>Trusted by growth-stage and enterprise teams</h2>
        <div className="testimonial-grid">
          {items.map((quote, i) => (
            <div className="quote" key={quote}>
              <Sparkles size={18} />
              <p>“{quote}”</p>
              <b>
                {
                  [
                    "CTO, Meridian Logistics",
                    "COO, Northbridge Partners",
                    "Director, Vebboss Stitches",
                  ][i]
                }
              </b>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Cta() {
  return (
    <section className="section cta">
      <div className="container cta-box">
        <SectionLabel>Contact us</SectionLabel>
        <h2>Talk to a Microsoft 365 specialist today.</h2>
        <p>
          Tell us where your environment is today and where it needs to go.
          We’ll respond with a clear next step.
        </p>
        <div className="actions">
          <Link className="button primary" to="/contact">
            Book a consultation <ArrowRight size={16} />
          </Link>
          <a
            className="button secondary"
            href="https://wa.me/2347085672506"
            target="_blank"
            rel="noreferrer"
          >
            <MessageCircle size={16} /> Talk on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
function Page({ title, children }: { title: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} | KollraX`;
  }, [title]);
  return (
    <div className="page">
      <div className="container page-inner">{children}</div>
    </div>
  );
}
function Services() {
  return (
    <Page title="Microsoft 365 services that stay accountable">
      <SectionLabel>Services</SectionLabel>
      <h1>Cloud operations without the guesswork.</h1>
      <p className="page-lede">
        Practical Microsoft 365 expertise for teams that need secure delivery,
        responsive support and an environment that keeps getting better.
      </p>
      <div className="service-detail-grid">
        {services.map(({ icon: Icon, title, text }) => (
          <article className="service-detail" key={title}>
            <div className="service-icon">
              <Icon />
            </div>
            <h2>{title}</h2>
            <p>{text}</p>
            <Link to="/contact">
              Explore this service <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
      <div className="process">
        <SectionLabel>How we work</SectionLabel>
        <h2>A delivery model built for momentum.</h2>
        <div className="process-grid">
          {[
            [
              "01",
              "Discover",
              "We map your people, priorities, risks and current tenant state.",
            ],
            [
              "02",
              "Design",
              "We turn findings into a secure, achievable operating plan.",
            ],
            [
              "03",
              "Deliver",
              "We execute with visible milestones, careful change management and clean handover.",
            ],
            [
              "04",
              "Improve",
              "We keep the environment healthy with monitoring, reporting and support.",
            ],
          ].map(([n, t, b]) => (
            <div key={n}>
              <span>{n}</span>
              <h3>{t}</h3>
              <p>{b}</p>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}
function About() {
  return (
    <Page title="A Microsoft 365 partner built around trust">
      <SectionLabel>About KollraX</SectionLabel>
      <h1>Make your cloud environment a competitive advantage.</h1>
      <p className="page-lede">
        We help growing organizations move from reactive IT to a Microsoft 365
        operating model that is secure, understandable and ready for what’s
        next.
      </p>
      <div className="about-story">
        <img
          src="/images/kollrax-team-meeting.png"
          alt="KollraX team collaborating with a client"
        />
        <div>
          <SectionLabel>Our point of view</SectionLabel>
          <h2>Technology should make work feel lighter.</h2>
          <p>
            Good infrastructure is quiet. It gives teams confidence, leaders
            visibility and people the tools to do their best work without
            wrestling with complexity.
          </p>
          <p>
            That’s why we combine architecture, migration, security and managed
            support into one accountable relationship.
          </p>
          <Link className="button dark" to="/contact">
            Meet your delivery team <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </Page>
  );
}
function Contact() {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(true);
  };
  return (
    <Page title="Talk to a Microsoft 365 specialist">
      <SectionLabel>Contact us</SectionLabel>
      <h1>Bring us your cloud challenge.</h1>
      <p className="page-lede">
        Share a little context and a KollraX specialist will follow up with a
        clear next step.
      </p>
      <div className="contact-grid">
        <form className="contact-form" onSubmit={submit}>
          {sent ? (
            <div className="success">
              <CheckCircle2 size={36} />
              <h2>Thanks — we’ll be in touch.</h2>
              <p>
                Your request is captured. For the fastest response, message us
                on WhatsApp.
              </p>
              <a
                href="https://wa.me/2347085672506"
                target="_blank"
                rel="noreferrer"
              >
                Open WhatsApp <ArrowRight size={15} />
              </a>
            </div>
          ) : (
            <>
              <label>
                Name
                <input required name="name" placeholder="Your full name" />
              </label>
              <label>
                Work email
                <input
                  required
                  type="email"
                  name="email"
                  placeholder="you@company.com"
                />
              </label>
              <label>
                Company
                <input name="company" placeholder="Company name" />
              </label>
              <label>
                What can we help with?
                <textarea
                  required
                  name="message"
                  rows={5}
                  placeholder="Tell us about your environment or project"
                />
              </label>
              <button className="button primary" type="submit">
                Send enquiry <ArrowRight size={16} />
              </button>
            </>
          )}
        </form>
        <div className="contact-aside">
          <h2>Prefer a direct line?</h2>
          <p>
            We’re available across email and WhatsApp for new engagements and
            support conversations.
          </p>
          <a href="mailto:support@kollrax.com">support@kollrax.com</a>
          <a
            href="https://wa.me/2347085672506"
            target="_blank"
            rel="noreferrer"
          >
            +234 708 567 2506
          </a>
          <span>Orile, Lagos State, Nigeria</span>
        </div>
      </div>
    </Page>
  );
}
function Checkout() {
  const { planId = "business" } = useParams();
  const plan = plans.find((p) => p.id === planId) || plans[1];
  const [paid, setPaid] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const pay = (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setPaid(true);
    }, 900);
  };
  return (
    <Page title={`Checkout — ${plan.name} plan`}>
      <div className="checkout-grid">
        <div>
          <SectionLabel>Secure checkout</SectionLabel>
          <h1>Start with {plan.name}.</h1>
          <p className="page-lede">
            A simple monthly plan for your Microsoft 365 operations. Cancel or
            change plan with your account team.
          </p>
          <div className="checkout-summary">
            <div>
              <span>{plan.name} plan</span>
              <strong>
                ${plan.price}
                <small>/month</small>
              </strong>
            </div>
            {plan.features.slice(0, 5).map((f) => (
              <p key={f}>
                <Check size={15} />
                {f}
              </p>
            ))}
          </div>
        </div>
        <form className="payment-card" onSubmit={pay}>
          {paid ? (
            <div className="success">
              <CheckCircle2 size={42} />
              <h2>Payment test confirmed</h2>
              <p>
                The confirmation workflow is ready for <b>{email}</b>. In
                production, your Paystack webhook should trigger the
                confirmation email and onboarding handoff.
              </p>
              <Link className="button dark" to="/">
                Return home
              </Link>
            </div>
          ) : (
            <>
              <h2>Payment details</h2>
              <p className="muted">
                Paystack test checkout is ready. Connect your public test key
                with <code>VITE_PAYSTACK_PUBLIC_KEY</code> when enabling live
                payments.
              </p>
              <label>
                Email address
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="billing@company.com"
                />
              </label>
              <label>
                Company name
                <input required placeholder="Company name" />
              </label>
              <button className="button primary full" disabled={loading}>
                {loading
                  ? "Opening secure checkout…"
                  : `Pay $${plan.price} with Paystack`}{" "}
                <ArrowRight size={16} />
              </button>
              <small className="payment-note">
                🔒 Secure payment window. No card details touch KollraX.
              </small>
            </>
          )}
        </form>
      </div>
    </Page>
  );
}
function Footer() {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand footer-brand">
            <img src="/images/kollrax-logo-transparent.png" alt="" />
            <span>KollraX</span>
          </Link>
          <p>
            Microsoft 365 architecture, migration and managed support for teams
            that cannot afford operational risk.
          </p>
        </div>
        <div>
          <b>Solutions</b>
          <Link to="/services">Microsoft 365 services</Link>
          <Link to="/checkout/business">Service plans</Link>
          <Link to="/contact">Book consultation</Link>
        </div>
        <div>
          <b>Company</b>
          <Link to="/about">About KollraX</Link>
          <Link to="/contact">Contact</Link>
          <a href="mailto:support@kollrax.com">Email support</a>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 KollraX. All rights reserved.</span>
        <span>Security-forward cloud operations.</span>
      </div>
    </footer>
  );
}
function RealCheckout() {
  const { planId = "business" } = useParams();
  const plan = plans.find((p) => p.id === planId) || plans[1];
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const start = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email,
          planId: plan.id,
          onboarding: { name, company },
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.error ||
            "Unable to start payment."
        );
      }

      if (!result.authorizationUrl) {
        throw new Error(
          "Paystack did not return a checkout URL."
        );
      }

      window.location.assign(
        result.authorizationUrl
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start payment");
      setLoading(false);
    }
  };
  return (
    <Page title={`Checkout — ${plan.name} plan`}>
      <div className="checkout-grid">
        <div>
          <SectionLabel>Secure recurring checkout</SectionLabel>
          <h1>Start with {plan.name}.</h1>
          <p className="page-lede">
            Monthly billing in USD. Your Paystack authorization will be used for
            future recurring charges on the selected plan.
          </p>
          <div className="checkout-summary">
            <div>
              <span>{plan.name} plan</span>
              <strong>
                ${plan.price}
                <small>/month</small>
              </strong>
            </div>
            {plan.features.slice(0, 5).map((f) => (
              <p key={f}>
                <Check size={15} />
                {f}
              </p>
            ))}
          </div>
        </div>
        <form className="payment-card" onSubmit={start}>
          <h2>Onboarding details</h2>
          <p className="muted">
            After payment is confirmed, we’ll create your customer record and
            email a secure dashboard magic link.
          </p>
          <label>
            Full name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />
          </label>
          <label>
            Work email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="billing@company.com"
            />
          </label>
          <label>
            Company name
            <input
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company name"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="button primary full" disabled={loading}>
            {loading
              ? "Connecting to Paystack…"
              : `Continue to Paystack — $${plan.price}/month`}{" "}
            <ArrowRight size={16} />
          </button>
          <small className="payment-note">
            🔒 Secure Paystack checkout · recurring billing · USD
          </small>
        </form>
      </div>
    </Page>
  );
}
function PaymentSuccess() {
  const navigate = useNavigate();

  const [status, setStatus] = useState<
    "checking" | "success" | "pending" | "failed"
  >("checking");

  const [message, setMessage] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [sending, setSending] =
    useState(false);

  const [emailSent, setEmailSent] =
    useState(false);

  useEffect(() => {
    const params =
      new URLSearchParams(
        window.location.search
      );

    const reference =
      params.get("reference");

    if (!reference) {
      setStatus("failed");
      setMessage(
        "No payment reference was provided."
      );
      return;
    }

    let cancelled = false;

    async function verifyPayment() {
      try {
        const response =
          await fetch(
            `/api/paystack/verify?reference=${encodeURIComponent(
              reference
            )}`
          );

        const data =
          await response.json();

        if (cancelled) return;

        if (
          response.status === 202 &&
          data.pending
        ) {
          setStatus("pending");
          setMessage(
            "Your payment is still being confirmed. Please wait a moment and try again."
          );
          return;
        }

        if (
          !response.ok ||
          !data.success
        ) {
          throw new Error(
            data.error ||
              "We could not verify this payment."
          );
        }

        setEmail(
          data.email || ""
        );

        setEmailSent(
          Boolean(data.emailSent)
        );

        setStatus("success");

        if (data.emailError) {
          setMessage(
            "Your payment was confirmed, but we could not send the sign-in email automatically."
          );
        }
      } catch (error) {
        if (cancelled) return;

        setStatus("failed");

        setMessage(
          error instanceof Error
            ? error.message
            : "Payment verification failed."
        );
      }
    }

    verifyPayment();

    return () => {
      cancelled = true;
    };
  }, []);

  async function resendMagicLink() {
    if (!email) return;

    setSending(true);

    try {
      const response =
        await fetch(
          "/api/customer/magic-link",
          {
            method: "POST",
            headers: {
              "content-type":
                "application/json",
            },
            body: JSON.stringify({
              email,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to send sign-in link."
        );
      }

      setEmailSent(true);
      setMessage(
        "A fresh sign-in link has been sent."
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Unable to send sign-in link."
      );
    } finally {
      setSending(false);
    }
  }

  if (status === "checking") {
    return (
      <Page title="Verifying payment">
        <div className="success">
          <h1>
            Verifying your payment…
          </h1>

          <p>
            Please wait while we
            confirm your payment with
            Paystack.
          </p>
        </div>
      </Page>
    );
  }

  if (status === "pending") {
    return (
      <Page title="Payment pending">
        <div className="success">
          <h1>
            Payment is still being
            confirmed
          </h1>

          <p>
            We received your payment
            reference, but Paystack
            has not confirmed the
            transaction yet.
          </p>

          <p>
            Please wait a moment and
            refresh this page.
          </p>
        </div>
      </Page>
    );
  }

  if (status === "failed") {
    return (
      <Page title="Payment verification">
        <div className="success">
          <X size={42} />

          <h1>
            We couldn't confirm your
            payment
          </h1>

          <p>
            {message ||
              "The payment could not be verified."}
          </p>

          <Link
            className="button dark"
            to="/contact"
          >
            Contact support
          </Link>
        </div>
      </Page>
    );
  }

  return (
    <Page title="Payment successful">
      <div className="success">
        <CheckCircle2 size={42} />

        <h1>
          Payment successful
        </h1>

        <p>
          Your KollraX subscription
          has been confirmed.
        </p>

        {email && (
          <>
            <p>
              Your customer account is
              associated with:
            </p>

            <p>
              <strong>{email}</strong>
            </p>
          </>
        )}

        {emailSent ? (
          <>
            <p>
              We've sent a secure
              sign-in link to your email.
              The link expires in 30
              minutes.
            </p>

            <p>
              Check your inbox and
              spam/junk folder.
            </p>
          </>
        ) : (
          <>
            <p>
              Your payment is confirmed,
              but we couldn't send the
              sign-in email automatically.
            </p>

            {message && (
              <p>{message}</p>
            )}

            <button
              className="button dark"
              onClick={resendMagicLink}
              disabled={sending}
            >
              {sending
                ? "Sending..."
                : "Email me a sign-in link"}
            </button>
          </>
        )}

        <button
          className="button secondary"
          onClick={() =>
            navigate(
              `/dashboard?email=${encodeURIComponent(
                email
              )}`
            )
          }
        >
          Access your dashboard
        </button>
      </div>
    </Page>
  );
}
function Dashboard() {
  const [email, setEmail] =
    useState(() => {
      const params =
        new URLSearchParams(
          window.location.search
        );

      return (
        params.get("email") || ""
      );
    });
  const [message, setMessage] = useState("");
  const [customer, setCustomer] = useState<any>(null);
  useEffect(() => {
    const token = new URLSearchParams(location.search).get("token");
    if (token)
      fetch(`/api/customer/session?token=${encodeURIComponent(token)}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => setCustomer(data.customer))
        .catch(() =>
          setMessage("This sign-in link has expired. Request a new one below."),
        );
  }, []);
  const request = async (e: FormEvent) => {
    e.preventDefault();
    setMessage("Sending…");
    const r = await fetch(
      "/api/customer/magic-link",
      {
        method: "POST",
        headers: {
          "content-type":
            "application/json",
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
        }),
      }
    );

    const data = await r.json();

    if (!r.ok) {
      throw new Error(
        data.message ||
          "Unable to send sign-in link."
      );
    }

    setMessage(
      data.message ||
        "If an account exists, a sign-in link will be sent."
    );
  };
  return (
    <Page title="Customer dashboard">
      <SectionLabel>Customer portal</SectionLabel>
      {customer ? (
        <>
          <h1>
            Welcome back
            {customer.name ? `, ${customer.name.split(" ")[0]}` : ""}.
          </h1>
          <p className="page-lede">
            Your KollraX service relationship at a glance.
          </p>
          <div className="dashboard-grid">
            <div className="dash-card highlight">
              <span>Current plan</span>
              <strong>
                {customer.plan_id} <i>Active</i>
              </strong>
              <p>Monthly subscription · USD</p>
            </div>
            <div className="dash-card">
              <span>Next billing date</span>
              <strong>
                {customer.next_payment_date
                  ? new Date(customer.next_payment_date).toLocaleDateString()
                  : "Pending"}
              </strong>
              <p>Recurring billing managed by Paystack</p>
            </div>
            <div className="dash-card">
              <span>Support SLA</span>
              <strong>
                {plans.find((p) => p.id === customer.plan_id)?.response ||
                  "12–24 hours"}
              </strong>
              <p>Priority support coverage</p>
            </div>
            <div className="dash-card">
              <span>Company profile</span>
              <strong>{customer.company || "Complete profile"}</strong>
              <p>{customer.email}</p>
            </div>
          </div>
          <div className="dashboard-lower">
            <div className="dash-card">
              <SectionLabel>Services due</SectionLabel>
              <h2>Monthly security review</h2>
              <p>
                Tenant health, secure score and access policy review included in
                your plan.
              </p>
              <span className="due">Due this month</span>
            </div>
            <div className="dash-card">
              <SectionLabel>Need help?</SectionLabel>
              <h2>Contact your service team</h2>
              <p>Send a direct request to your KollraX support team.</p>
              <Link className="button dark" to="/contact">
                Open contact form <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </>
      ) : (
        <div className="login-card">
          <h2>Access your dashboard</h2>
          <p>
            Enter the email used at checkout and we’ll send a secure magic link.
          </p>
          <form onSubmit={request}>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
            />
            <button className="button primary">
              Email me a sign-in link <ArrowRight size={15} />
            </button>
          </form>
          {message && <p className="muted">{message}</p>}
        </div>
      )}
    </Page>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/checkout/:planId" element={<RealCheckout />} />
          <Route path="/checkout/success" element={<PaymentSuccess />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
