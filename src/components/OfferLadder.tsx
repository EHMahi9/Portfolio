import React from 'react';

interface OfferTier {
  id: string;
  badge: string;
  title: string;
  price: string;
  timeline: string;
  target: string;
  deliverables: string[];
  stack: string[];
  ctaLabel: string;
  subject: string;
  serviceTier: string;
  starterMessage: string;
  highlighted?: boolean;
}

const OFFER_TIERS: OfferTier[] = [
  {
    id: 'offer-rescue',
    badge: 'Fastest Turnaround',
    title: '48h Vibe-Code & Production Rescue',
    price: '$250 – $550',
    timeline: '24–48 Hours',
    target: 'Founders stuck at 80% on Cursor, Bolt, Lovable, or Next.js/FastAPI MVPs.',
    deliverables: [
      'Resolve broken auth, CORS, payment webhooks, or DB migrations',
      'Harden API route validation, rate limits, and secret hygiene',
      'Add automated smoke/regression tests + live deployment check',
      'Deliver a written Verification Dossier with diff proof'
    ],
    stack: ['Next.js', 'React', 'FastAPI', 'PostgreSQL', 'Stripe/Auth'],
    ctaLabel: 'Book 48h Rescue',
    subject: '48h Production Rescue Inquiry',
    serviceTier: '48h Vibe-Code Rescue ($250-$550)',
    starterMessage:
      'Hi Mahi, here is our repo/staging URL and the exact blocker we need rescued in 48 hours:\n\n1. Current stack:\n2. Failing flow / error:\n3. Target deadline:',
    highlighted: true
  },
  {
    id: 'offer-evalops',
    badge: 'High Reliability',
    title: 'AI RAG Hallucination & Safety Audit',
    price: '$500 – $1,200',
    timeline: '3–5 Days',
    target: 'AI SaaS teams, edtech, or health/legal bots leaking ungrounded answers.',
    deliverables: [
      'Adversarial & out-of-corpus benchmark suite (Recall@K, MRR, abstention)',
      'Deterministic citation verification & prompt/routing guardrails',
      'Memory & API cost reduction (ONNX / hybrid sparse-dense tuning)',
      'Executive benchmark report with reproducible pytest/Vitest suite'
    ],
    stack: ['Python', 'RAG', 'Cross-Encoder', 'ONNX', 'EvalOps'],
    ctaLabel: 'Request AI Audit',
    subject: 'AI RAG & Guardrail Audit Inquiry',
    serviceTier: 'AI RAG & EvalOps Audit ($500-$1,200)',
    starterMessage:
      'Hi Mahi, we want to audit and harden our RAG / AI pipeline:\n\n1. Current LLM/vector stack:\n2. Hallucination or latency issue:\n3. Corpus language(s):'
  },
  {
    id: 'offer-clinic',
    badge: 'Bangladesh B2B',
    title: 'Turnkey Clinic & Hospital Duty Roster',
    price: '৳20,000 – ৳35,000',
    timeline: 'Same-Week Setup',
    target: 'Private hospitals, diagnostic centers & clinics replacing Excel/WhatsApp shifts.',
    deliverables: [
      'Conflict-free monthly doctor/staff roster auto-generator',
      '1-click branded clinic letterhead PDF & Excel exports',
      'Instant emergency shift replacement finder + WhatsApp daily digest',
      'Doctor mobile view + leave approval & fairness analytics'
    ],
    stack: ['FastAPI', 'React', 'PostgreSQL', 'Docker', 'Custom PDF'],
    ctaLabel: 'Request Clinic Demo',
    subject: 'Clinic Duty Roster Deployment Inquiry',
    serviceTier: 'Hospital Roster B2B Setup (BDT 20k-35k)',
    starterMessage:
      'Assalamu Alaikum Mahi, we want a live branded demo of the Duty Roster system for our clinic:\n\n1. Clinic / Hospital Name:\n2. Number of Doctors & Departments:\n3. Contact Phone / WhatsApp:'
  }
];

export const OfferLadder: React.FC = () => {
  const handleSelectOffer = (tier: OfferTier) => {
    window.dispatchEvent(
      new CustomEvent('mahi:select-offer', {
        detail: {
          subject: tier.subject,
          serviceTier: tier.serviceTier,
          message: tier.starterMessage
        }
      })
    );

    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="section-pad soft-section" id="services" aria-labelledby="services-title">
      <div className="container">
        <div className="section-heading">
          <p className="eyebrow">Productized Engineering</p>
          <h2 id="services-title">Fixed-scope systems &amp; rapid production rescues.</h2>
          <p>
            No vague hourly billing. Every engagement ships with working code, automated verification
            checks, and a formal technical proof dossier.
          </p>
        </div>

        <div className="skill-grid">
          {OFFER_TIERS.map((tier) => (
            <article
              key={tier.id}
              className="skill-card"
              data-tilt
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                borderColor: tier.highlighted ? 'var(--accent)' : undefined
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '10px'
                  }}
                >
                  <p className="card-kicker" style={{ margin: 0 }}>
                    {tier.badge}
                  </p>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.75rem',
                      color: 'var(--accent-warm)',
                      fontWeight: 700
                    }}
                  >
                    {tier.timeline}
                  </span>
                </div>

                <h3 style={{ fontSize: 'clamp(1.25rem, 2.2vw, 1.55rem)', marginBottom: '6px' }}>
                  {tier.title}
                </h3>

                <p
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: 'var(--accent)',
                    margin: '6px 0 10px'
                  }}
                >
                  {tier.price}
                </p>

                <p style={{ fontSize: '0.92rem', marginBottom: '14px' }}>{tier.target}</p>

                <ul className="feature-list" style={{ paddingLeft: '18px', margin: '0 0 16px' }}>
                  {tier.deliverables.map((item, idx) => (
                    <li key={idx} style={{ marginBottom: '6px', fontSize: '0.88rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="tag-list" style={{ marginTop: 0, marginBottom: '18px' }}>
                  {tier.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <button
                  type="button"
                  className={`button ${tier.highlighted ? 'button-primary' : 'button-secondary'}`}
                  style={{ width: '100%', justifyContent: 'center' }}
                  onClick={() => handleSelectOffer(tier)}
                >
                  {tier.ctaLabel}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
