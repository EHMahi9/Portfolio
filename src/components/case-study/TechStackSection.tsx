import React from 'react';

interface TechCategory {
  category: string;
  items: { name: string; description: string }[];
}

const techStackData: TechCategory[] = [
  {
    category: 'Frontend & Bilingual UI',
    items: [
      { name: 'React & TypeScript', description: 'Strict typed two-mode shell (Health Info & Study Mode) with AbortController timeouts' },
      { name: 'Vite & Tailwind CSS', description: 'Lightweight responsive UI with Auto/Bangla/EN switcher and light/dark themes' }
    ]
  },
  {
    category: 'Backend, Auth & Data',
    items: [
      { name: 'Python & FastAPI', description: 'Bounded thread-pool retrieval execution, security middleware (HSTS, no-store), and RBAC APIs' },
      { name: 'PostgreSQL 16 TLS & Alembic', description: 'PBKDF2-SHA256 accounts, revoked JWT tracking, and atomic compare-and-swap Study quota ledger' }
    ]
  },
  {
    category: 'Dual RAG & Neural Voice',
    items: [
      { name: 'multilingual-e5-small + bge-reranker-v2-m3', description: 'SHA-256 verified offline snapshots across 119 NHS + 7,962 surgical chunks' },
      { name: 'OpenVoiceV2 & IndicF5 Sidecar', description: 'Calibrated F0 voice tribute synthesis behind Nginx /voice-api/ with explicit AI attribution' }
    ]
  },
  {
    category: 'Knowledge & Safety Governance',
    items: [
      { name: 'NHS & Surgical Corpora', description: 'Strictly separated 14 NHS public topics and Ward Notes / Bailey & Love references' },
      { name: 'Deterministic Safety Gates', description: 'Pre-retrieval 999 escalation, quote-bypass-proof 1st-person symptom block, and zero generative LLM' }
    ]
  },
  {
    category: 'Infrastructure & Verification',
    items: [
      { name: 'Docker, Nginx & Cloudflare Tunnel', description: 'Real-IP gateway rate limiting (CF-Connecting-IP), backup/restore drills, and Vercel edge UI' },
      { name: 'Automated Test Suites', description: '120+ automated checks across RBAC, Study quota atomicity, safety gates, migrations, and voice API' }
    ]
  }
];

export const TechStackSection: React.FC = () => {
  return (
    <section className="cs-section" id="tech-stack" aria-labelledby="tech-heading">
      <div className="cs-container">
        <div className="cs-section-header">
          <p className="cs-eyebrow">Technical Architecture</p>
          <h2 id="tech-heading" className="cs-section-title">
            Complete technology stack.
          </h2>
          <p className="cs-section-sub">
            A balanced architecture combining modern frontend ergonomics, self-hosted Python inference,
            and deterministic safety filters.
          </p>
        </div>

        <div className="cs-tech-grid">
          {techStackData.map((group) => (
            <div key={group.category} className="cs-tech-card">
              <h4>{group.category}</h4>
              <ul className="cs-tech-list">
                {group.items.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
