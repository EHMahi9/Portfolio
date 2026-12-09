import React from 'react';

export const PrivacySection: React.FC = () => {
  return (
    <section className="cs-section" id="privacy" aria-labelledby="privacy-heading">
      <div className="cs-container">
        <div className="cs-section-header">
          <p className="cs-eyebrow">Data Architecture, Auth &amp; Privacy</p>
          <h2 id="privacy-heading" className="cs-section-title">
            Anonymous public Health Info paired with hardened RBAC Study Mode.
          </h2>
          <p className="cs-section-sub">
            Health inquiries remain completely anonymous with zero account requirement, while Study Mode
            uses isolated PostgreSQL 16 TLS credentials, JWT revocation, and no-store cache headers.
          </p>
        </div>

        {/* 3 Privacy Pillars */}
        <div className="cs-card-grid cs-card-grid-3">
          <div className="cs-card">
            <span className="cs-pill cs-pill-secure">Anonymous-First Public Care</span>
            <h3>Zero Sign-Up for Health Info</h3>
            <p>
              Anyone can query public NHS health guidance immediately with local browser thread storage and no account creation required.
            </p>
          </div>

          <div className="cs-card">
            <span className="cs-pill cs-pill-secure">Hardened RBAC &amp; Quota</span>
            <h3>PostgreSQL 16 TLS &amp; Atomic Ledger</h3>
            <p>
              Study Mode stores strictly PBKDF2-SHA256 account hashes, <code>revoked_tokens</code>, and
              versioned 5-turn Study entitlements via atomic SQL compare-and-swap—never leaking personal health logs into medical corpora.
            </p>
          </div>

          <div className="cs-card">
            <span className="cs-pill cs-pill-secure">Zero-Cache API Hygiene</span>
            <h3>No-Store Headers &amp; Data Separation</h3>
            <p>
              Auth, Study, and Admin endpoints emit strict <code>Cache-Control: no-store</code>, HSTS, and sanitized error envelopes without exposing stack traces or UUIDs.
            </p>
          </div>
        </div>

        {/* Compliance Integrity Statement */}
        <div className="cs-card cs-card-transparency">
          <h4>Compliance &amp; Medical Disclaimer Integrity</h4>
          <p>
            We believe engineering credibility requires absolute honesty about regulatory scope.
            <strong> Dr. Md. Momenul Islam does not claim formal HIPAA, GDPR, or certified medical device compliance.</strong>
          </p>
          <p>
            It is engineered as an educational and technical research prototype demonstrating
            evidence-grounded retrieval techniques. It should not be used as an institutional electronic health records (EHR) system
            or as a replacement for clinical evaluation by a certified physician.
          </p>
        </div>
      </div>
    </section>
  );
};
