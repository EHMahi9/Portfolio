import React from 'react';

export const Skills: React.FC = () => {
  return (
    <section className="section-pad soft-section" id="skills" aria-labelledby="skills-title">
      <div className="container">
        {/* Section Heading */}
        <div className="section-heading">
          <p className="eyebrow">Technical profile</p>
          <h2 id="skills-title">A focused stack for building usable software.</h2>
          <p>Tools are grouped by how I use them in real projects, not as a long keyword list.</p>
        </div>

        {/* Skill Cards Grid */}
        <div className="skill-grid">
          {/* Card 1: Core Full-Stack Web (Wide) */}
          <article className="skill-card wide" data-tilt>
            <p className="card-kicker">Core Full-Stack &amp; AI Systems</p>
            <h3>Next.js, React &amp; FastAPI systems built for production</h3>
            <p>
              End-to-end TypeScript and Python systems combining clean interfaces, hardened backend APIs,
              hybrid RAG retrieval, and automated verification harnesses.
            </p>
            <div className="tag-list">
              <span>TypeScript</span>
              <span>Next.js</span>
              <span>React</span>
              <span>FastAPI</span>
              <span>Node.js / Express</span>
              <span>Tailwind CSS</span>
            </div>
          </article>

          {/* Card 2: Database & Persistence */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Data, Search &amp; Infrastructure</p>
            <h3>Relational schemas, Docker &amp; Hybrid RAG pipelines</h3>
            <div className="tag-list">
              <span>PostgreSQL 16</span>
              <span>Python</span>
              <span>Docker</span>
              <span>Nginx</span>
              <span>E5 + BGE RAG</span>
              <span>MySQL / MongoDB</span>
            </div>
          </article>

          {/* Card 3: Defensive Engineering */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Verification &amp; Guardrails</p>
            <h3>Automated testing, RBAC &amp; safety gates</h3>
            <div className="tag-list">
              <span>pytest / Vitest</span>
              <span>RBAC &amp; JWT</span>
              <span>Atomic Ledgers</span>
              <span>AI EvalOps</span>
            </div>
          </article>

          {/* Card 4: Native & Multi-Platform */}
          <article className="skill-card" data-tilt>
            <p className="card-kicker">Desktop, Mobile &amp; Automation</p>
            <h3>Cross-platform tooling &amp; low-level logic</h3>
            <div className="tag-list">
              <span>Electron / Tauri</span>
              <span>Python</span>
              <span>Java / Spring Boot</span>
              <span>Kotlin / ADB</span>
              <span>Git</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
