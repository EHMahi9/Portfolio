import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="project-modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
    >
      <div
        className="project-modal-container resume-modal-container"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '820px' }}
      >
        <div className="project-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="project-modal-category" style={{ margin: 0 }}>Executive Document</span>
            <h2 id="resume-modal-title" className="project-modal-title" style={{ fontSize: '1.25rem', margin: 0 }}>
              Resume Preview
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href="/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="button button-small button-secondary"
            >
              Open Full Page ↗
            </a>
            <a
              href="/assets/documents/resume.pdf"
              download="Ebnul_Hasan_Mahi_Resume.pdf"
              className="button button-small button-primary"
            >
              Download PDF
            </a>
            <button
              type="button"
              className="project-modal-close"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="project-modal-body" style={{ padding: '24px 28px' }}>
          <div className="resume-sheet" style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none' }}>
            <div className="resume-header" style={{ marginBottom: '16px' }}>
              <h1 className="resume-name" style={{ fontSize: '1.85rem' }}>Ebnul Hasan Mahi</h1>
              <p className="resume-contact-bar" style={{ fontSize: '0.85rem' }}>
                <a href="mailto:ebnulhasanmahi001@gmail.com">ebnulhasanmahi001@gmail.com</a>
                <span className="sep">•</span>
                <a href="tel:+8801879450876">+880 1879 450 876</a>
                <span className="sep">•</span>
                <a href="https://www.linkedin.com/in/ebnul-hasan-mahi/" target="_blank" rel="noopener noreferrer">linkedin.com/in/ebnul-hasan-mahi</a>
                <span className="sep">•</span>
                <a href="https://github.com/EHMahi9" target="_blank" rel="noopener noreferrer">github.com/EHMahi9</a>
              </p>
            </div>

            <hr className="resume-divider" />

            <section className="resume-section">
              <h2 className="resume-section-title">PROFESSIONAL SUMMARY</h2>
              <p className="resume-text">
                Software Engineering undergraduate (DIU, CGPA: 3.67) building production web applications,
                role-based B2B scheduling systems, and AI workflow tooling with TypeScript, Next.js, React,
                Express.js, and FastAPI. Focused on clean full-stack architecture, input/access security,
                and automated test verification.
              </p>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-title">TECHNICAL SKILLS</h2>
              <div className="resume-skills-grid">
                <div>
                  <strong>Languages:</strong> TypeScript, JavaScript (ES6+), Python, SQL, C++, HTML5, CSS3
                </div>
                <div>
                  <strong>Frontend &amp; UI:</strong> React, Next.js, Vite, Tailwind CSS, Responsive &amp; Accessible Design (a11y)
                </div>
                <div>
                  <strong>Backend, AI &amp; Voice:</strong> FastAPI, Python, Hybrid RAG (E5-Small, BGE Reranker), OpenVoiceV2 / IndicF5, Node.js, Express.js
                </div>
                <div>
                  <strong>Databases &amp; Infra:</strong> PostgreSQL 16 (TLS), Alembic, Docker, Nginx, MySQL, MongoDB, Vercel
                </div>
                <div>
                  <strong>Verification &amp; Security:</strong> PBKDF2 / JWT RBAC, Atomic SQL Ledgers, pytest, Vitest, Git, GitHub Actions
                </div>
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-title">FEATURED SYSTEMS &amp; PROJECTS</h2>

              <div className="resume-entry">
                <div className="resume-entry-header">
                  <div className="resume-entry-title">
                    <strong>Hospital Doctor Duty Roster</strong>
                    <span className="resume-entry-stack"> — React, TypeScript, FastAPI, PostgreSQL, Docker</span>
                  </div>
                  <div className="resume-entry-links">
                    <a href="https://hospital-doctor-duty-roster.vercel.app" target="_blank" rel="noopener noreferrer">Live Demo</a> |{' '}
                    <a href="https://github.com/EHMahi9/hospital-doctor-duty-roster" target="_blank" rel="noopener noreferrer">GitHub</a>
                  </div>
                </div>
                <p className="resume-entry-sub">Full-stack multi-department hospital shift management &amp; automated roster solver</p>
                <ul className="resume-bullets">
                  <li>Engineered constraint-satisfaction scheduling across 16 doctors, 8 departments, and 6 daily duty shifts with 0 conflicts.</li>
                  <li>Implemented role-based JWT auth (Super Admin, Admin, Doctor), audit logs, Excel/PDF exports, and live fairness scoring.</li>
                </ul>
              </div>

              <div className="resume-entry" style={{ marginTop: '14px' }}>
                <div className="resume-entry-header">
                  <div className="resume-entry-title">
                    <strong>Dr. Md. Momenul Islam Health Assistant</strong>
                    <span className="resume-entry-stack"> — React, TypeScript, FastAPI, PostgreSQL 16, Docker, RAG, OpenVoiceV2</span>
                  </div>
                  <div className="resume-entry-links">
                    <a href="https://drmomenul.vercel.app/" target="_blank" rel="noopener noreferrer">Live App</a> |{' '}
                    <a href="/projects/dr-momenul-islam">Case Study</a> |{' '}
                    <a href="https://github.com/EHMahi9/Dr.-Md.-Momenul-Islam" target="_blank" rel="noopener noreferrer">GitHub</a>
                  </div>
                </div>
                <p className="resume-entry-sub">Live two-tier bilingual health info platform, RBAC surgical study mode &amp; neural voice tribute sidecar</p>
                <ul className="resume-bullets">
                  <li>Built hybrid production platform pairing anonymous NHS Health Info (119 chunks, Bangla/Banglish/EN) with RBAC Study Mode (7,962 surgical chunks, 5-turn atomic ledger).</li>
                  <li>Integrated OpenVoiceV2 + IndicF5 tribute voice sidecar, PostgreSQL 16 TLS, Nginx real-IP gateway, and 120+ automated safety, RBAC, and retrieval tests.</li>
                </ul>
              </div>

              <div className="resume-entry" style={{ marginTop: '14px' }}>
                <div className="resume-entry-header">
                  <div className="resume-entry-title">
                    <strong>Multi-AI Autonomous Council</strong>
                    <span className="resume-entry-stack"> — Electron, TypeScript, React 19, Node.js (133 Tests)</span>
                  </div>
                  <div className="resume-entry-links">
                    <a href="https://github.com/EHMahi9/Multi-AI-Orchestrator" target="_blank" rel="noopener noreferrer">GitHub</a>
                  </div>
                </div>
                <p className="resume-entry-sub">Desktop multi-model consensus workstation coordinating ChatGPT, Gemini, DeepSeek &amp; Claude</p>
                <ul className="resume-bullets">
                  <li>Engineered parallel fan-out, blind peer critique, and master synthesis with cross-framework DOM automation.</li>
                  <li>Enforced strict allowlisted command execution, canonical PathGuard isolation, and 133 passing automated unit tests.</li>
                </ul>
              </div>

              <div className="resume-entry" style={{ marginTop: '14px' }}>
                <div className="resume-entry-header">
                  <div className="resume-entry-title">
                    <strong>HeliosTrack — Distributed Solar Telemetry</strong>
                    <span className="resume-entry-stack"> — Node.js, Express, MySQL, WebSockets, Chart.js</span>
                  </div>
                  <div className="resume-entry-links">
                    <a href="https://helios-track-distributed-solar-moni.vercel.app/" target="_blank" rel="noopener noreferrer">Live Dashboard</a> |{' '}
                    <a href="https://github.com/EHMahi9/HeliosTrack---Distributed-Solar-Monitoring-System" target="_blank" rel="noopener noreferrer">GitHub</a>
                  </div>
                </div>
                <p className="resume-entry-sub">Live WebSocket IoT telemetry platform with dynamic solar array monitoring and cost savings analytics</p>
                <ul className="resume-bullets">
                  <li>Monitors 2 solar arrays with 5-second real-time telemetry, computing energy yield and cost savings across production sessions.</li>
                </ul>
              </div>
            </section>

            <section className="resume-section">
              <h2 className="resume-section-title">EDUCATION</h2>
              <div className="resume-entry">
                <div className="resume-entry-header">
                  <strong>Bachelor of Science in Software Engineering</strong>
                  <span>Daffodil International University (DIU)</span>
                </div>
                <p className="resume-entry-sub">CGPA: 3.67 • Active coursework in Algorithms, Database Systems, OS, Software Architecture &amp; Web Systems</p>
              </div>
            </section>
          </div>
        </div>

        <div className="project-modal-footer">
          <a
            href="/resume"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            Open Standalone Page (/resume) ↗
          </a>
          <a
            href="/assets/documents/resume.pdf"
            download="Ebnul_Hasan_Mahi_Resume.pdf"
            className="button button-primary"
          >
            Download PDF
          </a>
          <button type="button" className="button button-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
