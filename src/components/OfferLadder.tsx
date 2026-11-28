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
    id: 'offer-mvp',
    badge: 'Fixed Scope',
    title: 'Web App MVP & Launch Polish Sprint',
    price: '$250 – $550',
    timeline: '3–7 Days',
    target: 'Founders & small businesses needing clean dashboards, UI/responsive fixes, or form/header hardening (scoped after reviewing your brief or repo).',
    deliverables: [
      'Clean responsive Next.js, React, or FastAPI interfaces and REST APIs',
      'Form anti-spam, CORS, CSP headers, and input/URL security hardening',
      'CSV/PDF exports, role-based views, and clean PostgreSQL/MongoDB CRUD',
      'Automated smoke/unit tests + live Vercel deployment check'
    ],
    stack: ['Next.js', 'React', 'FastAPI', 'PostgreSQL', 'Vitest / pytest'],
    ctaLabel: 'Request MVP / Sprint Quote',
    subject: 'Web App & Launch Sprint Inquiry',
    serviceTier: 'Web App & Launch Sprint ($250-$550)',
    starterMessage:
      'Hi Mahi, here is our project brief / repo URL for a scoped build or launch cleanup:\n\n1. Current stack or requirements:\n2. Key deliverables needed:\n3. Target timeline:',
    highlighted: true
  },
  {
    id: 'offer-evalops',
    badge: 'AI & Automation',
    title: 'AI Workflow, Document & RAG Tooling',
    price: '$450 – $1,000',
    timeline: '4–7 Days',
    target: 'Teams needing zero-bloat Markdown/PDF engines, structured retrieval workflows, or automated verification suites.',
    deliverables: [
      'Deterministic RAG retrieval & out-of-scope safety guardrails',
      'Client-side Markdown/KaTeX/Bengali PDF pipelines at $0 server cost',
      'Structured evaluation test suites and latency/memory optimization',
      'Clean engineering handoff report with reproducible tests'
    ],
    stack: ['Python', 'RAG', 'TypeScript', 'KaTeX / PDF', 'EvalOps'],
    ctaLabel: 'Discuss AI Tooling',
    subject: 'AI Workflow & RAG Tooling Inquiry',
    serviceTier: 'AI Workflow & RAG Tooling ($450-$1,000)',
    starterMessage:
      'Hi Mahi, we want to build or evaluate an AI / document workflow:\n\n1. Use case & stack:\n2. Target document or query types:\n3. Desired timeline:'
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
          <p className="eyebrow">Services &amp; B2B Systems</p>
          <h2 id="services-title">Fixed-scope web builds &amp; turnkey B2B software.</h2>
          <p>
            No vague retainers. Every engagement starts with clear written scope reviewed upfront,
            ships with working code, and includes automated test checks.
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
