import React from 'react';
import { projectsData, archivedProjects } from '../data/projectsData';
import { ProjectCard } from './ProjectCard';

export const Projects: React.FC = () => {
  return (
    <section className="section-pad projects" id="projects" aria-labelledby="projects-title">
      <div className="container">
        {/* Section Heading */}
        <div className="section-heading projects-heading">
          <p className="eyebrow">Top Systems</p>
          <h2 id="projects-title">Production proof built like real products.</h2>
        </div>

        {/* Primary Project Showcase Stack */}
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
