import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsBand } from './components/StatsBand';
import { About } from './components/About';
import { Skills } from './components/Skills';
import { Projects } from './components/Projects';
import { RiskSnapshot } from './components/RiskSnapshot';
import { OfferLadder } from './components/OfferLadder';
import { Process } from './components/Process';
import { Education } from './components/Education';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { BackgroundEffects } from './components/BackgroundEffects';
import { CaseStudyPage } from './components/case-study/CaseStudyPage';
import { ResumePage } from './components/ResumePage';

const origin = 'https://www.ebnulhasanmahi.me';
const caseStudyPath = '/projects/dr-momenul-islam';

function metadata(path: string, title: string, description: string, ogTitle = title) {
  return { title, description, canonical: origin + path, ogTitle, ogDescription: description };
}

export const routeMetadata = {
  '/': metadata('/', 'Ebnul Hasan Mahi — AI Systems & Full-Stack Engineer',
    'Portfolio of Ebnul Hasan Mahi, AI systems and full-stack engineer. Explore projects, technical case studies, and engineering experience.'),
  '/resume': metadata('/resume', 'Resume | Ebnul Hasan Mahi',
    'Technical resume and engineering background of Ebnul Hasan Mahi, Full-Stack Developer and Software Engineering student.'),
  [caseStudyPath]: metadata(caseStudyPath,
    'Case Study: Dr. Md. Momenul Islam Health Assistant | Ebnul Hasan Mahi',
    'Engineering case study of a live hybrid clinical AI platform combining anonymous NHS retrieval (119 chunks), RBAC Surgical Study Mode (7,962 chunks), and an OpenVoiceV2 / IndicF5 voice tribute sidecar.',
    'Case Study: Dr. Md. Momenul Islam Health Assistant')
};

export function normalizePath(pathname: string) {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/resume.html') return '/resume';
  if (path === caseStudyPath + '.html') return caseStudyPath;
  return path;
}

function readLocation() {
  return { path: normalizePath(window.location.pathname), hash: window.location.hash };
}

export const App: React.FC<{ initialPath?: string }> = ({ initialPath }) => {
  const [{ path: currentPath, hash }, setLocation] = useState(() =>
    typeof window === 'undefined' ? { path: initialPath || '/', hash: '' } : readLocation()
  );

  // Reading progress percentage (0 - 100) for the top progress bar
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  // Controls visibility of the floating back-to-top button
  const [showBackToTop, setShowBackToTop] = useState<boolean>(false);

  // Listen to popstate (browser back / forward button navigation)
  useEffect(() => {
    const handlePopState = () => {
      setLocation(readLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const isCaseStudy = currentPath === caseStudyPath;
  const isResume = currentPath === '/resume';
  const isHome = currentPath === '/';

  useEffect(() => {
    const meta = isCaseStudy ? routeMetadata[caseStudyPath] : isResume ? routeMetadata['/resume']
      : isHome ? routeMetadata['/'] : metadata(currentPath, 'Page not found | Ebnul Hasan Mahi', 'The requested page could not be found.');
    document.title = meta.title;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content', document.documentElement.dataset.theme === 'light' ? '#f8fcff' : '#060913'
    );
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', meta.canonical);
    const tags = {
      'meta[name="description"]': meta.description,
      'meta[property="og:title"]': meta.ogTitle,
      'meta[property="og:description"]': meta.ogDescription,
      'meta[property="og:url"]': meta.canonical,
      'meta[name="twitter:title"]': meta.ogTitle,
      'meta[name="twitter:description"]': meta.ogDescription
    };
    for (const [selector, content] of Object.entries(tags)) {
      document.querySelector(selector)?.setAttribute('content', content);
    }
  }, [currentPath, isCaseStudy, isResume, isHome]);

  useEffect(() => {
    if (!isHome || !hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView();
    });
    return () => cancelAnimationFrame(frame);
  }, [isHome, hash]);

  const handleBackToPortfolio = () => {
    window.history.pushState(null, '', '/#projects');
    setLocation(readLocation());
  };

  // Track window scroll for progress bar and back-to-top button
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      // requestAnimationFrame throttles state updates to match screen refresh rate (60fps)
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        setScrollProgress(progress);
        setShowBackToTop(window.scrollY > 640);
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Effect cleanup: runs on unmount to prevent memory leaks from dangling window listeners
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll back to top
  const scrollToTop = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth'
    });
  };

  // Subtle mouse spotlight effect on interactive [data-tilt] cards (Flat & Straight, no 3D angle)
  useEffect(() => {
    const canSpotlight =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!canSpotlight) return;

    const cards = document.querySelectorAll<HTMLElement>('[data-tilt]');

    const cleanups: (() => void)[] = [];

    cards.forEach((el) => {
      let frameId: number | null = null;
      let pointerX = 0;
      let pointerY = 0;

      const updateSpotlight = () => {
        const bounds = el.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width;
        const y = (pointerY - bounds.top) / bounds.height;

        el.style.setProperty('--glow-x', `${(x * 100).toFixed(1)}%`);
        el.style.setProperty('--glow-y', `${(y * 100).toFixed(1)}%`);
        frameId = null;
      };

      const handlePointerMove = (e: PointerEvent) => {
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (frameId === null) {
          frameId = requestAnimationFrame(updateSpotlight);
        }
      };

      const handlePointerLeave = () => {
        if (frameId !== null) cancelAnimationFrame(frameId);
        frameId = null;
      };

      el.addEventListener('pointermove', handlePointerMove);
      el.addEventListener('pointerleave', handlePointerLeave);

      cleanups.push(() => {
        handlePointerLeave();
        el.removeEventListener('pointermove', handlePointerMove);
        el.removeEventListener('pointerleave', handlePointerLeave);
      });
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [currentPath]);

  return (
    <>
      {/* Keyboard accessibility skip-link */}
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* Ambient drifting background and code particles */}
      <BackgroundEffects />

      {/* Top reading progress indicator — exclusively on long-form Case Study reading page */}
      {isCaseStudy && (
        <div
          className="scroll-bar"
          style={{ width: `${scrollProgress}%` }}
          aria-hidden="true"
        />
      )}

      {isCaseStudy ? (
        <CaseStudyPage onBackToPortfolio={handleBackToPortfolio} />
      ) : isResume ? (
        <ResumePage onBackToPortfolio={handleBackToPortfolio} />
      ) : isHome ? (
        <>
          {/* Navigation Bar */}
          <Navbar />

          {/* Main Content Area */}
          <main id="main" className="portfolio-main">
            <Hero />
            <StatsBand />
            <Projects />
            <OfferLadder />
            <Skills />
            <About />
            <RiskSnapshot />
            <Process />
            <Education />
            <Contact />
          </main>

          {/* Footer */}
          <Footer />
        </>
      ) : (
        <main id="main">
          <h1>Page not found</h1>
          <a href="/">Back to portfolio</a>
        </main>
      )}

      {/* Floating Back to Top Button */}
      <button
        id="backToTop"
        className={`back-to-top ${showBackToTop ? 'is-visible' : ''}`}
        type="button"
        aria-label="Back to top"
        tabIndex={showBackToTop ? 0 : -1}
        onClick={scrollToTop}
      >
        Top
      </button>
    </>
  );
};
