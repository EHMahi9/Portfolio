import React from 'react';

interface CaseStudyHeroProps {
  onBackToPortfolio: () => void;
}

export const CaseStudyHero: React.FC<CaseStudyHeroProps> = ({ onBackToPortfolio }) => {
  return (
    <header className="cs-hero">
      <div className="cs-container">
        {/* Breadcrumb & Navigation */}
        <nav className="cs-breadcrumb" aria-label="Breadcrumb">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onBackToPortfolio();
            }}
            className="cs-back-link"
          >
            &larr; Back to Portfolio
          </a>
          <span className="cs-breadcrumb-sep" aria-hidden="true">/</span>
          <span className="cs-breadcrumb-current">Case Study</span>
        </nav>

        {/* Project Meta Badges */}
        <div className="cs-hero-badges">
          <span className="cs-badge cs-badge-flagship">Flagship Project</span>
          <span className="cs-badge cs-badge-clinical">Dual-Corpus Clinical &amp; Study AI</span>
          <span className="cs-badge cs-badge-status">
            <span className="cs-status-dot" aria-hidden="true" />
            Live Hybrid Deployment
          </span>
          <span className="cs-badge cs-badge-diff">Extractive RAG + Neural Voice</span>
        </div>

        {/* Title and Headline */}
        <h1 className="cs-hero-title">Dr. Md. Momenul Islam Health Assistant</h1>
        <p className="cs-hero-headline">
          Two-tier evidence-grounded public Health Info, RBAC Surgical Study Mode &amp; Neural Voice Tribute — In memory of ডা. মো. মোমেনুল ইসলাম.
        </p>

        {/* Status line directly under title/headline */}
        <p className="cs-hero-status-line" style={{
          fontSize: '1rem',
          lineHeight: 1.6,
          color: 'var(--text-secondary, #cbd5e1)',
          background: 'rgba(16, 185, 129, 0.08)',
          borderLeft: '4px solid #10b981',
          padding: '0.85rem 1.15rem',
          borderRadius: '6px',
          margin: '1.25rem 0'
        }}>
          <strong>Live in hybrid production:</strong> Frontend hosted on Vercel (<a href="https://drmomenul.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ color: '#34d399', textDecoration: 'underline' }}>drmomenul.vercel.app</a>) paired with a hardened self-hosted Dockerized FastAPI inference node, PostgreSQL 16 TLS database, Nginx real-IP edge gateway, and an OpenVoiceV2 / IndicF5 neural voice tribute sidecar.
        </p>

        {/* Supporting Description */}
        <p className="cs-hero-lead">
          Dr. Md. Momenul Islam combines free anonymous NHS public guidance (Bangla, Banglish &amp; English)
          with an authenticated 5-turn free Surgical Study Mode across 7,962 verified Ward Notes &amp; Bailey &amp; Love excerpts—built without unconstrained medical LLM generation.
        </p>

        {/* Action Buttons */}
        <div className="cs-hero-actions">
          <a
            href="https://drmomenul.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-primary"
          >
            Open Live App
          </a>
          <a
            href="/assets/media/flagship-demo.mp4"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            Watch Demo Video
          </a>
          <a
            href="https://github.com/EHMahi9/Dr.-Md.-Momenul-Islam"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            View on GitHub
          </a>
          <button
            type="button"
            onClick={onBackToPortfolio}
            className="button button-secondary cs-btn-back"
          >
            &larr; Back to Selected Work
          </button>
        </div>

        {/* Quick Facts Grid */}
        <div className="cs-quick-specs">
          <div className="cs-spec-item">
            <span className="cs-spec-label">Product Architecture</span>
            <strong className="cs-spec-value">Free Health Info + RBAC Study Mode</strong>
          </div>
          <div className="cs-spec-item">
            <span className="cs-spec-label">Retrieval &amp; Voice Models</span>
            <strong className="cs-spec-value">E5-Small + BGE Reranker + OpenVoiceV2</strong>
          </div>
          <div className="cs-spec-item">
            <span className="cs-spec-label">Verified Knowledge Base</span>
            <strong className="cs-spec-value">119 NHS Chunks + 7,962 Surgical Chunks</strong>
          </div>
          <div className="cs-spec-item">
            <span className="cs-spec-label">Safety &amp; Storage</span>
            <strong className="cs-spec-value">999 Triage + PostgreSQL 16 TLS + CAS Ledger</strong>
          </div>
        </div>
      </div>
    </header>
  );
};
