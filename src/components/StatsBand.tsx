import React from 'react';

export const StatsBand: React.FC = () => {
  const stats = [
    { count: '3', label: 'Flagship systems' },
    { count: '250+', label: 'Automated tests' },
    { count: '7,962+', label: 'Clinical retrieval chunks' },
    { count: '$0', label: 'Cloud API overhead' }
  ];

  return (
    <section className="stats-band" aria-label="Portfolio statistics">
      <ul className="container stats-grid">
        {stats.map((stat) => (
          <li key={stat.label} className="metric">
            <strong>{stat.count}</strong>
            <span>{stat.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
