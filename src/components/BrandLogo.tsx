import React from 'react';

interface BrandLogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = 'site-logo',
  width = 136,
  height = 38
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 364 96"
      width={width}
      height={height}
      className={className}
      role="img"
      aria-label="EHM"
      style={{ color: 'var(--text)' }}
    >
      <title>EHM</title>
      <path
        fill="var(--accent)"
        d="M38 16 8 48l30 32h16L24 48l30-32Z"
      />
      <path
        fill="currentColor"
        d="M70 17h49v14H87v12h28v14H87v13h32v14H70Zm62 0h17v25h25V17h17v63h-17V57h-25v23h-17Zm72 0h21l14 29 14-29h21v63h-16V45l-14 27h-10l-14-27v35h-16Z"
      />
      <path
        fill="var(--accent)"
        d="m326 16 30 32-30 32h-16l30-32-30-32Z"
      />
      <rect x="280" y="66" width="18" height="14" rx="1" fill="var(--accent)">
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
