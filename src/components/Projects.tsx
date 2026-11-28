import React from 'react';
import { projectsData, archivedProjects } from '../data/projectsData';
import { ProjectCard } from './ProjectCard';

export const Projects: React.FC = () => {
  return (
    <section className="section-pad projects" id="projects" aria-labelledby="projects-title">
      <div className="container">
        {/* Section Heading */}
        <div className="section-heading projects-heading">
          <p className="eyebrow">Top 3 Flagship Systems</p>
          <h2 id="projects-title">Focused proof built like real products.</h2>
          <p>
            Three core engineering systems spanning healthcare scheduling SaaS, deterministic RAG
            clinical safety, and guarded multi-model automation.
          </p>
        </div>

        {/* Primary Project Showcase Stack (01 to 03) */}
        <div className="project-stack">
          {projectsData.map((project, index) => (
            <ProjectCard key={project.id} project={project} index={index} />
          ))}
        </div>

        {/* Other Work — Supporting Projects & Archives */}
        {archivedProjects.length > 0 && (
          <div className="other-work-section">
            <div className="other-work-header">
              <p className="eyebrow">Other work</p>
              <h3 className="other-work-title">Additional systems &amp; prototypes</h3>
              <p className="other-work-sub">
                Earlier applications and exploratory tools built with modular backends and real-time feeds.
              </p>
            </div>

            <div className="project-stack other-work-stack">
              {archivedProjects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
