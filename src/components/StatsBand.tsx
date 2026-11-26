import React from 'react';

export const StatsBand: React.FC = () => {
  const stats = [
    { count: '6', label: 'Flagship systems' },
    { count: '186+', label: 'Automated tests passing' },
    { count: '48h', label: 'Rescue turnaround SLA' },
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
