import React, { useState, useEffect } from 'react';
import { BrandLogo } from './BrandLogo';
import { resumeData } from '../data/resumeData';
import { Footer } from './Footer';

export function ResumeContent({ data, preview = false }: { data: typeof resumeData; preview?: boolean }) {
  const NameHeading = preview ? 'h3' : 'h1';
  const SectionHeading = preview ? 'h4' : 'h2';
  const projects = preview ? data.projects : data.projects.slice(0, 3);

  return (
    <>
      <header className="resume-header">
        <NameHeading className="resume-name">{data.name}</NameHeading>
        <p className="resume-contact-bar">
          {data.contacts.map(({ href, label }, index) => (
            <React.Fragment key={href}>
              {index > 0 && <span className="sep" aria-hidden="true">•</span>}
              <a href={href} target={href.startsWith('https:') ? '_blank' : undefined}
                rel="noopener noreferrer">{label}</a>
            </React.Fragment>
          ))}
        </p>
      </header>
      <hr className="resume-divider" />
      <section className="resume-section">
        <SectionHeading className="resume-section-title">Professional Summary</SectionHeading>
        <p className="resume-text">{data.summary}</p>
      </section>
      <section className="resume-section">
        <SectionHeading className="resume-section-title">Technical Skills</SectionHeading>
        <ul className="resume-skills-list">
          {data.skills.map(({ label, value }) => (
            <li key={label}><strong>{label}:</strong> {value}</li>
          ))}
        </ul>
      </section>
      <section className="resume-section">
        <SectionHeading className="resume-section-title">Featured Projects</SectionHeading>
        {projects.map(({ title, stack, links, description, bullets }) => (
          <div className="resume-entry" key={title}>
            <div className="resume-entry-header">
              <div className="resume-entry-title">
                <strong>{title}</strong><span className="resume-entry-stack"> — {stack}</span>
              </div>
              <div className="resume-entry-links">
                {links.map(({ href, label }, index) => (
                  <React.Fragment key={href}>
                    {index > 0 && ' | '}
                    <a href={href} target={label === 'Case Study' ? undefined : '_blank'}
                      rel="noopener noreferrer">{label}</a>
                  </React.Fragment>
                ))}
              </div>
            </div>
            <p className="resume-entry-sub">{description}</p>
            <ul className="resume-bullets">
              {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          </div>
        ))}
      </section>
      <section className="resume-section">
        <SectionHeading className="resume-section-title">Education &amp; Training</SectionHeading>
        {data.education.map(({ title, institution, description }) => (
          <div className="resume-entry" key={title}>
            <div className="resume-entry-header"><strong>{title}</strong><span>{institution}</span></div>
            <p className="resume-entry-sub">{description}</p>
          </div>
        ))}
      </section>
    </>
  );
}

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
      meta.setAttribute('content', nextTheme === 'light' ? '#f8fcff' : '#060913');
    }
  };

  return (
    <div className="resume-page-wrapper">
      {/* Sticky Navigation Bar */}
      <header className="cs-nav" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
        <div className="cs-container cs-nav-inner resume-topbar">
          <div className="cs-nav-brand">
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="cs-nav-home-btn"
              aria-label="Return to portfolio homepage"
            >
              <BrandLogo compact />
              <strong>Portfolio</strong>
            </button>
            <span className="cs-nav-sep" aria-hidden="true">/</span>
            <span className="cs-nav-title">Resume</span>
          </div>

          <div className="cs-nav-controls">
            <a
              href="/assets/documents/resume.pdf"
              download="Ebnul_Hasan_Mahi_Resume.pdf"
              aria-label="Download resume PDF"
              className="button button-small button-primary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              PDF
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
      <main id="main" className="container" style={{ maxWidth: '860px', margin: '40px auto 80px', padding: '0 20px' }}>
        <article className="resume-sheet">
          <ResumeContent data={resumeData} />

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
