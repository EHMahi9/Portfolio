import React, { useState, useEffect } from 'react';
import { Footer } from './Footer';

interface ResumePageProps {
  onBackToPortfolio: () => void;
}

export const ResumePage: React.FC<ResumePageProps> = ({ onBackToPortfolio }) => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const currentTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    setTheme(currentTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('mahi-portfolio-theme', nextTheme);
    const meta = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
    if (meta) {
      meta.setAttribute('content', nextTheme === 'light' ? '#d9efff' : '#071a3d');
    }
  };

  return (
    <div className="resume-page-wrapper">
      {/* Sticky Navigation Bar */}
      <header className="cs-nav" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="cs-container cs-nav-inner">
          <div className="cs-nav-brand">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="cs-nav-home-btn"
              aria-label="Return to portfolio homepage"
            >
              <span className="brand-dot" aria-hidden="true" />
              <strong>&larr; Back to Portfolio</strong>
            </button>
            <span className="cs-nav-sep" aria-hidden="true">/</span>
            <span className="cs-nav-title">Resume</span>
          </div>

          <div className="cs-nav-controls">
            <a
              href="/assets/documents/resume.pdf"
              download="Ebnul_Hasan_Mahi_Resume.pdf"
              className="button button-small button-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download PDF
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              className="theme-toggle"
              aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            >
              <span className="theme-toggle-icon" aria-hidden="true">
                {theme === 'light' ? '\u263E' : '\u2600'}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Resume Content Container */}
      <main className="container" style={{ maxWidth: '860px', margin: '40px auto 80px', padding: '0 20px' }}>
        <article className="resume-sheet">
          {/* Header */}
          <header className="resume-header">
            <h1 className="resume-name">Ebnul Hasan Mahi</h1>
            <p className="resume-contact-bar">
              <a href="mailto:ebnulhasanmahi001@gmail.com">ebnulhasanmahi001@gmail.com</a>
              <span className="sep">•</span>
              <a href="tel:+8801879450876">+880 1879 450 876</a>
              <span className="sep">•</span>
              <a href="https://www.linkedin.com/in/ebnul-hasan-mahi/" target="_blank" rel="noopener noreferrer">linkedin.com/in/ebnul-hasan-mahi</a>
              <span className="sep">•</span>
              <a href="https://github.com/EHMahi9" target="_blank" rel="noopener noreferrer">github.com/EHMahi9</a>
              <span className="sep">•</span>
              <a href="https://www.ebnulhasanmahi.me" target="_blank" rel="noopener noreferrer">ebnulhasanmahi.me</a>
            </p>
          </header>

          <hr className="resume-divider" />

          {/* Professional Summary */}
          <section className="resume-section">
            <h2 className="resume-section-title">PROFESSIONAL SUMMARY</h2>
            <p className="resume-text">
              Software Engineering undergraduate (DIU, CGPA: 3.67) building production web applications,
              role-based B2B scheduling systems, and AI workflow tooling with TypeScript, Next.js, React,
              Express.js, and FastAPI. Focused on clean full-stack architecture, input/access security,
              and automated test verification.
            </p>
          </section>

          {/* Technical Skills */}
          <section className="resume-section">
            <h2 className="resume-section-title">TECHNICAL SKILLS</h2>
            <ul className="resume-skills-list">
              <li><strong>Core Full-Stack:</strong> TypeScript, Next.js, React, Python, FastAPI, Node.js / Express, Tailwind CSS</li>
              <li><strong>AI &amp; Voice Systems:</strong> Hybrid RAG (multilingual-e5-small, bge-reranker-v2-m3), OpenVoiceV2, IndicF5</li>
              <li><strong>Security &amp; Verification:</strong> PBKDF2 / JWT RBAC, Atomic SQL Ledgers, Safety Triage, pytest, Vitest</li>
              <li><strong>Databases &amp; Infra:</strong> PostgreSQL 16 (TLS), Alembic, Docker, Nginx, MySQL, MongoDB, Vercel</li>
            </ul>
          </section>

          {/* Featured Projects */}
          <section className="resume-section">
            <h2 className="resume-section-title">FEATURED PROJECTS (TOP 3)</h2>

            <div className="resume-entry">
              <div className="resume-entry-header">
                <div className="resume-entry-title">
                  <strong>Hospital Doctor Duty Roster</strong>
                  <span className="resume-entry-stack"> — React, TypeScript, FastAPI, PostgreSQL, Docker</span>
                </div>
                <div className="resume-entry-links">
                  <a href="https://hospital-doctor-duty-roster.vercel.app/" target="_blank" rel="noopener noreferrer">Live Demo</a> |{' '}
                  <a href="https://github.com/EHMahi9/hospital-doctor-duty-roster" target="_blank" rel="noopener noreferrer">GitHub</a>
                </div>
              </div>
              <p className="resume-entry-sub">Constraint-based healthcare shift scheduling platform with clinic exports</p>
              <ul className="resume-bullets">
                <li>Engineered conflict-free monthly doctor roster generation, fairness workload scoring, and leave workflows backed by PostgreSQL.</li>
                <li>Implemented white-label clinic letterhead PDF &amp; Excel exports, replacement advisor suggestions, and Bangla/English WhatsApp digests.</li>
                <li>Verified role-based dashboards, scheduler constraints, and containerized FastAPI deployments with automated pytest regression checks.</li>
              </ul>
            </div>

            <div className="resume-entry">
              <div className="resume-entry-header">
                <div className="resume-entry-title">
                  <strong>Dr. Md. Momenul Islam Health Assistant</strong>
                  <span className="resume-entry-stack"> — React, TypeScript, FastAPI, PostgreSQL 16, Docker, RAG, OpenVoiceV2</span>
                </div>
                <div className="resume-entry-links">
                  <a href="https://drmomenul.vercel.app/" target="_blank" rel="noopener noreferrer">Live App</a> |{' '}
                  <a href="https://www.ebnulhasanmahi.me/projects/dr-momenul-islam">Case Study</a> |{' '}
                  <a href="https://github.com/EHMahi9/Dr.-Md.-Momenul-Islam" target="_blank" rel="noopener noreferrer">GitHub</a>
                </div>
              </div>
              <p className="resume-entry-sub">Live two-tier bilingual health info platform, RBAC surgical study mode &amp; neural voice tribute sidecar</p>
              <ul className="resume-bullets">
                <li>Built hybrid production platform pairing anonymous NHS Health Info (119 chunks, 14 topics in Bangla/Banglish/EN) with RBAC Surgical Study Mode (7,962 Ward Notes &amp; Bailey &amp; Love chunks, 5-turn atomic ledger).</li>
                <li>Integrated OpenVoiceV2 + IndicF5 tribute voice sidecar behind Nginx real-IP rate limits, HSTS, no-store headers, and PostgreSQL 16 TLS migrations.</li>
                <li>Hardened pre-retrieval 999 emergency gates, quote-bypass checks, and viva rubric evaluation verified across 120+ backend, safety, RBAC, and voice checks.</li>
              </ul>
            </div>

            <div className="resume-entry">
              <div className="resume-entry-header">
                <div className="resume-entry-title">
                  <strong>Multi-AI Autonomous Council</strong>
                  <span className="resume-entry-stack"> — Electron, TypeScript, React 19, Node.js, Security</span>
                </div>
                <div className="resume-entry-links">
                  <a href="https://github.com/EHMahi9/Multi-AI-Orchestrator" target="_blank" rel="noopener noreferrer">GitHub</a>
                </div>
              </div>
              <p className="resume-entry-sub">Desktop multi-model consensus workstation coordinating ChatGPT, Gemini, DeepSeek &amp; Claude</p>
              <ul className="resume-bullets">
                <li>Engineered parallel fan-out, blind peer critique, and master synthesis with cross-framework DOM automation across 4 AI web sessions.</li>
                <li>Enforced strict allowlisted command execution, canonical realpath PathGuard isolation, and SHA-256 approval gates.</li>
                <li>Verified closed-loop state machine, IPC security boundaries, and DOM drivers with 133 passing automated tests.</li>
              </ul>
            </div>
          </section>

          {/* Education & Training */}
          <section className="resume-section">
            <h2 className="resume-section-title">EDUCATION & TRAINING</h2>
            <div className="resume-entry">
              <div className="resume-entry-header">
                <strong>Bachelor of Science in Software Engineering</strong>
                <span>Daffodil International University • In Progress</span>
              </div>
              <p className="resume-entry-sub">Current CGPA: 3.67 • Core coursework in Algorithms, OOP, Database Systems, OS &amp; Web Development</p>
            </div>
            <div className="resume-entry" style={{ marginTop: '12px' }}>
              <div className="resume-entry-header">
                <strong>Full-Stack Web Development Training</strong>
                <span>Programming Hero (Batch 14)</span>
              </div>
              <p className="resume-entry-sub">Intensive practical coursework covering modern JavaScript, TypeScript, React, Next.js, Node.js, Express, and MongoDB.</p>
            </div>
          </section>

          {/* Direct PDF Download Action Footnote */}
          <div className="resume-download-banner">
            <div>
              <strong>Looking for the original PDF file?</strong>
              <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: 'inherit' }}>You can download the static PDF document directly.</p>
            </div>
            <a
              href="/assets/documents/resume.pdf"
              download="Ebnul_Hasan_Mahi_Resume.pdf"
              className="button button-small button-primary"
            >
              Download PDF Version
            </a>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
};
