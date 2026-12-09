import React, { useState, useEffect, useCallback, useRef } from 'react';

const ROLES = [
  'Full-Stack & AI Systems Engineer',
  'Next.js, React & FastAPI Developer',
  'Clinical & Surgical AI Systems Engineer'
];

export const Hero: React.FC = () => {
  const originalName = 'Ebnul Hasan Mahi';
  const words = ['Ebnul', 'Hasan', 'Mahi'];
  const [displayChars, setDisplayChars] = useState<string[]>(originalName.split(''));
  const [isGlitching, setIsGlitching] = useState(false);
  const [roleIndex, setRoleIndex] = useState(0);
  const glitchIntervalRef = useRef<number | null>(null);

  // Subtle Character Decryption Effect with Subpixel-Stable Slots
  const triggerDecryption = useCallback(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const upperLetters = 'ABCDEFGHJKLNPQRSTUVXYZ0123456789';
    const lowerLetters = 'abcdefghijklnopqrstuvxyz0123456789';
    const wideLetters = 'WM80';
    const narrowLetters = 'il1!|';
    let iteration = 0;

    if (glitchIntervalRef.current) {
      clearInterval(glitchIntervalRef.current);
    }

    setIsGlitching(true);

    glitchIntervalRef.current = window.setInterval(() => {
      setDisplayChars(
        originalName.split('').map((char, index) => {
          if (char === ' ') return ' ';
          if (index < iteration) return originalName[index];
          if (char === 'i' || char === 'l') {
            return narrowLetters[Math.floor(Math.random() * narrowLetters.length)];
          }
          if (char === 'm' || char === 'M' || char === 'w' || char === 'W') {
            return wideLetters[Math.floor(Math.random() * wideLetters.length)];
          }
          if (char === char.toUpperCase()) {
            return upperLetters[Math.floor(Math.random() * upperLetters.length)];
          }
          return lowerLetters[Math.floor(Math.random() * lowerLetters.length)];
        })
      );

      if (iteration >= originalName.length) {
        if (glitchIntervalRef.current) {
          clearInterval(glitchIntervalRef.current);
        }
        setIsGlitching(false);
        setDisplayChars(originalName.split(''));
      }

      iteration += 1 / 2;
    }, 28);
  }, [originalName]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      triggerDecryption();
    }
    return () => {
      if (glitchIntervalRef.current) clearInterval(glitchIntervalRef.current);
    };
  }, [triggerDecryption]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLES.length);
    }, 2800);

    return () => window.clearInterval(interval);
  }, []);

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
              <h1
                id="hero-title"
                className={isGlitching ? 'is-glitching' : ''}
                onMouseEnter={triggerDecryption}
              >
                <span className="sr-only">{originalName}</span>
                <span aria-hidden="true" className="hero-title-visual">
                  {words.map((word, wordIdx) => {
                    const wordStartIndex = wordIdx === 0 ? 0 : wordIdx === 1 ? 6 : 12;
                    return (
                      <React.Fragment key={word}>
                        {wordIdx > 0 && <span className="hero-title-space"> </span>}
                        <span className="hero-title-word">
                          {word.split('').map((targetChar, charIdx) => {
                            const globalIdx = wordStartIndex + charIdx;
                            const currentChar = displayChars[globalIdx] || targetChar;
                            const isScrambled = isGlitching && currentChar !== targetChar;
                            return (
                              <span key={charIdx} className="hero-char-slot">
                                <span className="hero-char-ghost" aria-hidden="true">
                                  {targetChar}
                                </span>
                                <span
                                  className={`hero-char-glyph ${isScrambled ? 'is-scrambled' : 'is-resolved'}`}
                                  aria-hidden="true"
                                >
                                  {currentChar}
                                </span>
                              </span>
                            );
                          })}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </span>
              </h1>
              <p className="hero-role" id="heroRole" aria-live="polite">
                {ROLES[roleIndex]}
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
