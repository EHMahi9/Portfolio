import React from 'react';

export const Skills: React.FC = () => {
  return (
    <section className="section-pad soft-section" id="skills" aria-labelledby="skills-title">
      <div className="container">
        {/* Section Heading */}
        <div className="section-heading">
          <p className="eyebrow">Technical profile</p>
          <h2 id="skills-title">A focused stack for building reliable software.</h2>
        </div>

        {/* Skill Cards Grid */}
        <div className="skill-grid">
          {/* Card 1: Core Full-Stack */}
          <article className="skill-card wide" data-tilt>
            <p className="card-kicker">Core Full-Stack</p>
            <h3>TypeScript, React &amp; Next.js</h3>
            <p>Modern client-side and full-stack web applications engineered for clean user experiences.</p>
            <div className="tag-list">
              <span>TypeScript</span>
              <span>React</span>
              <span>Next.js</span>
              <span>Tailwind CSS</span>
            </div>
          </article>

          {/* Card 2: Backend & Database */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Backend &amp; Database</p>
            <h3>Python, FastAPI &amp; PostgreSQL</h3>
            <p>Hardened APIs, relational schemas, and robust server-side data persistence.</p>
            <div className="tag-list">
              <span>Python</span>
              <span>FastAPI</span>
              <span>PostgreSQL 16</span>
              <span>Node.js</span>
            </div>
          </article>

          {/* Card 3: Infrastructure & AI */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Infrastructure &amp; AI</p>
            <h3>Docker &amp; Hybrid RAG</h3>
            <p>Containerized deployments and verified retrieval pipelines.</p>
            <div className="tag-list">
              <span>Docker</span>
              <span>Hybrid RAG</span>
              <span>Nginx</span>
              <span>Git</span>
            </div>
          </article>

          {/* Card 4: Verification & Testing */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Verification &amp; Testing</p>
            <h3>Automated Test Suites</h3>
            <p>Ensuring correct system behavior with automated test harnesses.</p>
            <div className="tag-list">
              <span>pytest / Vitest</span>
              <span>RBAC &amp; JWT</span>
              <span>Atomic Ledgers</span>
              <span>EvalOps</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
