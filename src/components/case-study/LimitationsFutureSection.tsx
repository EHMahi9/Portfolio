import React from 'react';

export const LimitationsFutureSection: React.FC = () => {
  return (
    <section className="cs-section" id="limitations-future" aria-labelledby="limitations-heading">
      <div className="cs-container">
        <div className="cs-section-header">
          <p className="cs-eyebrow">Honest Engineering Scope</p>
          <h2 id="limitations-heading" className="cs-section-title">
            Current limitations &amp; future roadmap.
          </h2>
          <p className="cs-section-sub">
            Medical systems demand radical transparency regarding what they can and cannot do.
          </p>
        </div>

        <div className="cs-comparison-grid">
          {/* Current Limitations */}
          <div className="cs-card cs-card-warning">
            <div className="cs-card-header">
              <span className="cs-card-badge warning">Current Scope</span>
              <h3>Active Limitations</h3>
            </div>
            <ul className="cs-list cs-list-warning">
              <li>
                <strong>Curated Corpus Boundaries:</strong> Free Health Info is restricted to 14 verified NHS England
                topics (119 chunks), and Study Mode is bounded to 7,962 Ward Notes &amp; Bailey &amp; Love chunks. Out-of-corpus queries abstain at 0 credit cost.
              </li>
              <li>
                <strong>Preserved Source Provenance:</strong> Bangla &amp; Banglish queries trigger multilingual retrieval, while cited NHS/surgical excerpts remain clearly labeled so source wording is never distorted.
              </li>
              <li>
                <strong>Generative Output Intentionally Disabled:</strong> Unconstrained external LLM generation remains turned off in production to prevent dosage fabrication or hallucinated diagnoses.
              </li>
              <li>
                <strong>Self-Hosted Quick Tunnel Caveat &amp; Clinical Scope:</strong> Live inference &amp; voice run on self-hosted Docker + Quick Tunnel (`trycloudflare.com`, pending permanent Named Tunnel). Not an EHR or physician substitute.
              </li>
            </ul>
          </div>

          {/* Future Roadmap */}
          <div className="cs-card cs-card-future">
            <div className="cs-card-header">
              <span className="cs-card-badge info">Planned Roadmap</span>
              <h3>Future Directions <small>(Next Phase)</small></h3>
            </div>
            <ul className="cs-list cs-list-info">
              <li>
                <strong>Permanent Edge Tunneling:</strong> Migrating Cloudflare Quick Tunnel ingress to a fixed Cloudflare Named Tunnel / custom API hostname.
              </li>
              <li>
                <strong>Payment Gateway Integration:</strong> Upgrading Study Mode manual voucher / subscriber grants into automated Stripe or SSLCommerz checkout webhooks.
              </li>
              <li>
                <strong>Expanded Source Governance:</strong> Ingestion of certified Bangladesh public health guidance (DGHS protocols) vetted by clinical reviewers.
              </li>
              <li>
                <strong>Dedicated GPU Voice Streaming:</strong> Scaling concurrent IndicF5 &amp; OpenVoiceV2 inference for sub-second multilingual audio playback.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
};
