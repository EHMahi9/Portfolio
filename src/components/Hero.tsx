import React from 'react';

export const Hero: React.FC = () => {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="container hero-grid">
        {/* Left Column: Copy & Actions */}
        <div className="hero-copy">
          <div className="hero-identity">
            <div className="hero-mobile-avatar" aria-hidden="true">
              <img
                src="/assets/images/optimized/portrait.webp"
                width="140"
                height="140"
                alt="Portrait of Ebnul Hasan Mahi"
                decoding="async"
                loading="eager"
              />
            </div>
            <div className="hero-identity-text">
              <h1 id="hero-title">Ebnul Hasan Mahi</h1>
              <p className="hero-role" id="heroRole">
                Full-Stack &amp; AI Systems Engineer
              </p>
            </div>
          </div>

          <p className="hero-lead">
            I engineer full-stack web applications and test-verified AI systems that{' '}
            <span className="hero-gradient-text">prove they work</span> before they ship.
          </p>

          <p className="hero-availability">
            <span className="hero-availability-dot" aria-hidden="true"></span>
            Open to Full-Stack &amp; AI roles and scoped builds.
          </p>

          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              View Projects
            </a>
            <a className="button button-secondary" href="#contact">
              Get in Touch
            </a>
          </div>

          <nav className="social-row" aria-label="Social links">
            <a
              className="social-link"
              href="https://github.com/EHMahi9"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub profile"
            >
              GitHub
            </a>
            <a
              className="social-link"
              href="https://www.linkedin.com/in/ebnul-hasan-mahi/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn profile"
            >
              LinkedIn
            </a>
            <a
              className="social-link"
              href="mailto:ebnulhasanmahi001@gmail.com"
              aria-label="Email Ebnul Hasan Mahi"
            >
              Email
            </a>
          </nav>
        </div>

        {/* Right Column: Clean Framed Portrait */}
        <aside className="hero-visual" aria-label="Portrait preview">
          <div className="portrait-block">
            <img
              src="/assets/images/optimized/portrait.webp"
              width="700"
              height="700"
              alt="Portrait of Ebnul Hasan Mahi"
              decoding="async"
              loading="eager"
              {...{ fetchpriority: 'high' }}
            />
          </div>
        </aside>
      </div>
    </section>
  );
};
