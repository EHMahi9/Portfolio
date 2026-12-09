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
    target: 'Founders & businesses needing clean dashboards, UI fixes, or security hardening.',
    deliverables: [
      'Clean Next.js, React, or FastAPI interfaces & REST APIs',
      'Form anti-spam, CORS, CSP headers & input security'
    ],
    stack: ['Next.js', 'React', 'FastAPI', 'PostgreSQL', 'Vitest'],
    ctaLabel: 'Request MVP / Sprint Quote',
    subject: 'Web App & Launch Sprint Inquiry',
    serviceTier: 'Web App & Launch Sprint ($250-$550)',
    starterMessage: 'Hi Mahi, here is our project brief / repo URL for a scoped build or launch cleanup:',
    highlighted: true
  },
  {
    id: 'offer-evalops',
    badge: 'AI & Automation',
    title: 'AI Workflow, Document & RAG Tooling',
    price: '$450 – $1,000',
    timeline: '4–7 Days',
    target: 'Teams needing zero-bloat document engines, structured retrieval, or test suites.',
    deliverables: [
      'Deterministic RAG retrieval & safety guardrails',
      'Client-side Markdown/PDF pipelines at $0 server cost'
    ],
    stack: ['Python', 'RAG', 'TypeScript', 'KaTeX / PDF'],
    ctaLabel: 'Discuss AI Tooling',
    subject: 'AI Workflow & RAG Tooling Inquiry',
    serviceTier: 'AI Workflow & RAG Tooling ($450-$1,000)',
    starterMessage: 'Hi Mahi, we want to build or evaluate an AI / document workflow:',
  },
  {
    id: 'offer-clinic',
    badge: 'Bangladesh B2B',
    title: 'Turnkey Clinic & Hospital Duty Roster',
    price: '৳20,000 – ৳35,000',
    timeline: 'Same-Week Setup',
    target: 'Private hospitals & clinics replacing Excel/WhatsApp shifts.',
    deliverables: [
      'Conflict-free monthly doctor/staff roster generator',
      '1-click branded clinic letterhead PDF & Excel exports'
    ],
    stack: ['FastAPI', 'React', 'PostgreSQL', 'Docker'],
    ctaLabel: 'Request Clinic Demo',
    subject: 'Clinic Duty Roster Deployment Inquiry',
    serviceTier: 'Hospital Roster B2B Setup (BDT 20k-35k)',
    starterMessage: 'Assalamu Alaikum Mahi, we want a live branded demo of the Duty Roster system for our clinic:'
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
        </div>

        <div className="skill-grid">
          {OFFER_TIERS.map((tier) => (
            <article
              key={tier.id}
              className={`skill-card ${tier.highlighted ? 'is-highlighted' : ''}`}
              data-tilt
            >
              <div>
                <div className="card-top-row">
                  <p className="card-kicker">{tier.badge}</p>
                  <span className="mono-label timeline-label">
                    {tier.timeline}
                  </span>
                </div>

                <h3>{tier.title}</h3>

                <p className="mono-label price-label">
                  {tier.price}
                </p>

                <p className="tier-target">{tier.target}</p>

                <ul className="feature-list">
                  {tier.deliverables.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="tag-list">
                  {tier.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <button
                  type="button"
                  className={`button ${tier.highlighted ? 'button-primary' : 'button-secondary'}`}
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
