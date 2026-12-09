import React from 'react';

export const StatsBand: React.FC = () => {
  const stats = [
    { count: '3', label: 'Core flagship systems' },
    { count: '250+', label: 'Verified automated tests' },
    { count: '7,962+', label: 'Grounded clinical & surgical chunks' },
    { count: '$0', label: 'Cloud-bloat API overhead' }
  ];

  return (
    <section className="stats-band" aria-label="Portfolio statistics">
      <div className="container stats-grid">
        {stats.map((stat, index) => (
          <article key={index} className="metric" data-tilt>
            <strong>{stat.count}</strong>
            <span>{stat.label}</span>
          </article>
        ))}
      </div>
    </section>
  );
};
