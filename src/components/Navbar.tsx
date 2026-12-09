import React, { useState, useEffect, useRef } from 'react';
import { BrandLogo } from './BrandLogo';

// Theme options supported by the application
type Theme = 'dark' | 'light';

// Navigation link structure
interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

// Static navigation list placed outside component so it is not re-created on every render
const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'contact', label: 'Contact', href: '#contact' }
];

export const Navbar: React.FC = () => {
  // useState stores whether the mobile navigation drawer is open; updates trigger a re-render
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  // Controls header background blur & shadow after scrolling past 24px
  const [isScrolled, setIsScrolled] = useState<boolean>(false);
  // Holds the ID of the section currently in view to highlight the corresponding nav link
  const [activeSection, setActiveSection] = useState<string>('home');
  // Current active theme
  const [theme, setTheme] = useState<Theme>('dark');

  // useRef provides direct references to DOM nodes without causing re-renders
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Helper to close mobile menu
  const closeMenu = () => {
    if (menuButtonRef.current?.getClientRects().length) {
      menuButtonRef.current.focus({ preventScroll: true });
    }
    document.body.classList.remove('nav-open');
    setIsMenuOpen(false);
  };

  // Toggle the drawer while preserving focus on close.
  const toggleMenu = () => isMenuOpen ? closeMenu() : setIsMenuOpen(true);

  // Update HTML meta tag for mobile browser address bar color
  const updateMetaThemeColor = (currentTheme: Theme) => {
    const meta = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
    if (meta) {
      meta.setAttribute('content', currentTheme === 'light' ? '#f8fcff' : '#060913');
    }
  };

  // Switch between dark and light themes and persist selection to localStorage
  const toggleTheme = () => {
    const nextTheme: Theme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('mahi-portfolio-theme', nextTheme);
    updateMetaThemeColor(nextTheme);
  };

  // useEffect with [] runs once on mount to initialize theme from localStorage or OS preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('mahi-portfolio-theme');
    const initialTheme: Theme =
      savedTheme === 'light' || savedTheme === 'dark'
        ? (savedTheme as Theme)
        : window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';

    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
    updateMetaThemeColor(initialTheme);
  }, []);

  // Window scroll listener: updates isScrolled state for header visual style
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    // Effect cleanup: removes listener when component unmounts to prevent memory leaks
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const body = document.body;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.setProperty('--scrollbar-width', `${scrollbarWidth}px`);
    body.classList.add('nav-open');
    navRef.current?.querySelector('a')?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      body.classList.remove('nav-open');
      body.style.removeProperty('--scrollbar-width');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  // Window resize: auto-close mobile drawer when viewport widens past 860px desktop breakpoint
  useEffect(() => {
    const handleResize = () => {
      if (!window.matchMedia("(max-width: 860px)").matches) {
        setIsMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Deterministic scroll spy: select the last section whose top passed header offset
  useEffect(() => {
    const sections = NAV_ITEMS
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (!sections.length) return;

    let frameId: number | null = null;

    const updateActive = () => {
      frameId = null;
      const headerHeight =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 68;
      const offset = headerHeight + 24;
      let current = sections[0].id;

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= offset) {
          current = section.id;
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current));
    };

    const scheduleUpdate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(updateActive);
      }
    };

    updateActive();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`} data-header>
      {isMenuOpen && <div className="nav-backdrop" aria-hidden="true" onClick={closeMenu} />}
      <div className="container header-layout">
        {/* Brand Logo */}
        <a className="brand" href="#home" aria-label="EHM Home">
          <BrandLogo />
        </a>

        {/* Primary Navigation Drawer */}
        <nav
          ref={navRef}
          className={`site-nav ${isMenuOpen ? 'is-open' : ''}`}
          id="primaryNavigation"
          aria-label="Primary navigation"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className={activeSection === item.id ? 'is-active' : ''}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={() => { if (isMenuOpen) closeMenu(); }}
            >
              {item.label}
            </a>
          ))}
          <a className="drawer-resume" href="/resume" onClick={closeMenu}>Resume</a>
        </nav>

        {/* Header Actions */}
        <div className="header-actions">
          <a
            className="button button-small button-ghost header-resume"
            href="/resume"
            target="_blank"
            rel="noopener noreferrer"
          >
            Resume
          </a>

          {/* Theme Toggle Button */}
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
            aria-pressed={theme === 'light'}
          >
            <span className="theme-toggle-icon" aria-hidden="true">
              {theme === 'light' ? '\u263E' : '\u2600'}
            </span>
            <span className="theme-toggle-label">
              {theme === 'light' ? 'Dark' : 'Light'}
            </span>
          </button>

          {/* Mobile Hamburger Button */}
          <button
            ref={menuButtonRef}
            className={`menu-button ${isMenuOpen ? 'is-active' : ''}`}
            type="button"
            data-menu-button
            onClick={toggleMenu}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="primaryNavigation"
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
};
