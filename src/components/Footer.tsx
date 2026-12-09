import React from 'react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-layout">
        {/* Brand & Mark */}
        <div>
          <a className="brand" href="#home" aria-label="EHM Home">
            <BrandLogo className="site-logo" width={136} height={38} />
          </a>
          <p className="mono-label" style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '4px' }}>
            Dhaka, Bangladesh
          </p>
        </div>

        {/* Footer Navigation Links */}
        <nav className="footer-links" aria-label="Footer links">
          <a href="#projects">Projects</a>
          <a href="#services">Services</a>
          <a href="/resume" target="_blank" rel="noopener noreferrer">
            Resume
          </a>
          <a href="mailto:ebnulhasanmahi001@gmail.com">Email</a>
        </nav>

        {/* Copyright Line */}
        <p className="copyright">
          &copy; <span className="current-year">{currentYear}</span> Ebnul Hasan Mahi. All rights reserved.
        </p>
      </div>
    </footer>
  );
};
