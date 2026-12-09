import React from 'react';

export const About: React.FC = () => {
  const highlights = [
    {
      num: '01',
      title: 'Production Engineering',
      description: 'Building resilient full-stack TypeScript and Python applications with clean architecture and robust API design.'
    },
    {
      num: '02',
      title: 'Safety & Verification',
      description: 'Enforcing automated test harnesses, deterministic guardrails, and strict validation before deployment.'
    },
    {
      num: '03',
      title: 'Collaboration',
      description: 'Fostering fast iteration, clear documentation, and proactive teamwork across complex technical domains.'
    }
  ];

  return (
    <section className="section-pad" id="about" aria-labelledby="about-title">
      <div className="container two-column">
        {/* Sticky Section Intro */}
        <div className="section-intro">
          <p className="eyebrow">About me</p>
          <h2 id="about-title">Engineering robust systems with verification and reliability.</h2>
        </div>

        {/* Biography Content & Punchy Bullet Highlights */}
        <div className="content-stack">
          <p>
            I am Ebnul Hasan Mahi, a Software Engineering undergraduate at Daffodil International
            University specializing in full-stack TypeScript and Python architecture, AI verification
            systems, and reliable production engineering.
          </p>

          <div className="focus-grid">
            {highlights.map((item) => (
              <article key={item.num} data-tilt>
                <span>{item.num}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
