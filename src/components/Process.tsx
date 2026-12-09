import React from 'react';

export const Process: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Understand',
      description: 'Clarify constraints, core flows, and system requirements.'
    },
    {
      num: '02',
      title: 'Build',
      description: 'Write modular code with focused components and robust APIs.'
    },
    {
      num: '03',
      title: 'Verify',
      description: 'Test workflows, ensure accessibility, and validate results.'
    }
  ];

  return (
    <section className="section-pad soft-section" id="process" aria-labelledby="process-title">
      <div className="container">
        {/* Section Heading */}
        <div className="section-heading">
          <p className="eyebrow">Workflow</p>
          <h2 id="process-title">How I move from idea to working software.</h2>
        </div>

        {/* 3-Step Process Grid */}
        <div className="process-grid">
          {steps.map((step) => (
            <article key={step.num} data-tilt>
              <span>{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
