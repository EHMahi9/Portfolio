import React from 'react';

export const StatsBand: React.FC = () => {
  const stats = [
    { count: '3', label: 'Core flagship systems' },
    { count: '133+', label: 'Automated tests passing' },
    { count: '100%', label: 'Test-verified deliveries' },
    { count: '$0', label: 'Cloud-bloat overhead' }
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
