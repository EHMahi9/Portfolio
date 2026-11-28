import React from 'react';

export const About: React.FC = () => {
  const focusAreas = [
    {
      num: '01',
      title: 'AI Systems & EvalOps',
      description:
        'Engineering deterministic RAG pipelines, out-of-corpus safety gates, and closed-loop multi-agent verification suites.'
    },
    {
      num: '02',
      title: 'Full-Stack Product & API Systems',
      description:
        'Building structured Next.js, Express, FastAPI, PostgreSQL, and MongoDB applications with role-based auth, payments, and PDF/Excel exports.'
    },
    {
      num: '03',
      title: 'Defensive & Edge Architecture',
      description:
        'Building zero-cost or sub-512MB cloud deployments, strict PathGuard sandboxing, and automated test-backed deliverables.'
    }
  ];

  return (
    <section className="section-pad" id="about" aria-labelledby="about-title">
      <div className="container two-column">
        {/* Sticky Section Intro */}
        <div className="section-intro">
          <p className="eyebrow">About me</p>
          <h2 id="about-title">I engineer systems that prove they work before they ship.</h2>
        </div>

        {/* Biography Content & Focus Cards */}
        <div className="content-stack">
          <p>
            I am Ebnul Hasan Mahi, a Software Engineering undergraduate at Daffodil International
            University specializing in full-stack TypeScript/Python architecture, multi-agent workflow
            verification, and reliable production engineering.
          </p>
          <p>
            Instead of shipping untested prototypes, I build automated verification harnesses, strict
            input/path guardrails, and evidence-grounded AI retrieval pipelines—combining fast iteration
            with repeatable pytest and Vitest proof suites.
          </p>
          <p>
            Outside of programming, I am a passionate football enthusiast and an avid gamer. 
            Whether following high-stakes football tournaments or immersing myself in tactical 
            and competitive gaming, I thrive on strategic decision-making, fast reflex coordination, 
            and the collaborative teamwork that gaming naturally cultivates.
          </p>

          <div className="focus-grid">
            {focusAreas.map((focus) => (
              <article key={focus.num} data-tilt>
                <span>{focus.num}</span>
                <h3>{focus.title}</h3>
                <p>{focus.description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
