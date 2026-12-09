import React from 'react';

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  width?: number;
  height?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'site-logo',
  compact = false,
  width = compact ? 106 : 136,
  height = compact ? 30 : 38
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 340 96"
      width={width}
      height={height}
      className={compact ? `${className} brand-logo-compact` : className}
      role="img"
      aria-label="EHM"
      style={{ color: 'var(--text, currentColor)' }}
    >
      <title>EHM</title>
      <path
        fill="var(--accent, #19d9e6)"
        d="M38 16 8 48l30 32h16L24 48l30-32Z"
      />
      <path
        fill="currentColor"
        d="M70 17h49v14H87v12h28v14H87v13h32v10H70Zm62 0h17v25h25V17h17v63h-17V57h-25v23h-17Zm72 0h21l14 29 14-29h17v63h-15V45l-13 27h-10l-13-27v35h-16Z"
      />
      <path
        fill="var(--accent, #19d9e6)"
        d="m302 16 30 32-30 32h-16l30-32-30-32Z"
      />
      <rect x="276" y="66" width="12" height="14" rx="1" fill="var(--accent, #19d9e6)">
        <animate
          attributeName="opacity"
          values="1;1;0;0;1"
          keyTimes="0;0.48;0.5;0.98;1"
          dur="1.2s"
          repeatCount="indefinite"
        />
      </rect>
    </svg>
  );
};
