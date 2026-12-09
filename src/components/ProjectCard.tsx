import React, { useState } from 'react';
import { Project } from '../types/project';
import { ProjectDetailsModal } from './ProjectDetailsModal';

interface ProjectCardProps {
  project: Project;
  index?: number;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index }) => {
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [showDetailsModal, setShowDetailsModal] = useState<boolean>(false);

  // Format project number e.g. "01", "02"
  const projectNumber = index !== undefined ? String(index + 1).padStart(2, '0') : null;

  // Selected screenshot source, alt, and label with shortened cleaner labels
  const rawScreenshots = project.screenshots && project.screenshots.length > 0
    ? project.screenshots
    : project.image
    ? [{ src: project.image, alt: project.imageAlt || project.title, label: 'Primary' }]
    : [];

  const shortLabelMap: Record<string, string> = {
    'Portal Login': 'Login',
    'Command Dashboard': 'Command',
    'Monthly Calendar': 'Calendar',
    'Health Info & Voice': 'Live UI',
    'Study & Specs': 'Specs',
    'Modern Council': 'Council',
    'Developer Cockpit': 'Cockpit',
    'Energy Status': 'Energy',
    'Solar Estimator': 'Solar',
    'Academic Workspace': 'Workspace',
    'Bengali & KaTeX Fidelity': 'Fidelity'
  };

  const screenshots = rawScreenshots.map(shot => ({
    ...shot,
    label: shortLabelMap[shot.label] || shot.label
  }));

  const currentScreenshot = screenshots[activeImageIndex] || screenshots[0];

  // Label for primary action button
  const getActionLabel = () => {
    if (project.isDemoDisabled) return 'Demo pending';
    if (project.id === 'proj-noboghat') {
      return 'Try now';
    }
    return project.demoUrl ? 'Live App' : 'Details';
  };

  // Keyboard navigation for tablist (WAI-ARIA roving tabIndex + ArrowLeft / ArrowRight)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (screenshots.length <= 1) return;
    let nextIndex = currentIndex;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (currentIndex + 1) % screenshots.length;
      setActiveImageIndex(nextIndex);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (currentIndex - 1 + screenshots.length) % screenshots.length;
      setActiveImageIndex(nextIndex);
    }
    const targetButton = document.getElementById(`tab-${project.id}-${nextIndex}`);
    targetButton?.focus();
  };

  return (
    <article
      className={`project-showcase ${project.isReversed ? 'is-reversed' : ''} ${project.featured ? 'is-flagship' : ''}`}
      id={project.id}
    >
      {/* Visual Mockup Column */}
      <figure className="browser-mockup">
          <div className="browser-bar" aria-hidden="true">
            <span></span>
            <span></span>
            <span></span>
            <small>{project.browserUrl || ''}</small>
          </div>
          <div className="browser-screen">
            {currentScreenshot && (
              <img
                key={currentScreenshot.src}
                src={currentScreenshot.src}
                width={1500}
                height={844}
                loading="lazy"
                decoding="async"
                alt={currentScreenshot.alt}
                className="mockup-img-fade"
              />
            )}
          </div>

          {/* User-controlled screenshot switcher with roving tabIndex and Arrow keys */}
          {screenshots.length > 1 && (
            <div
              className="mockup-controls"
              role="tablist"
              aria-label={`${project.title} screenshots`}
            >
              {screenshots.map((shot, idx) => {
                const isSelected = activeImageIndex === idx;
                return (
                  <button
                    key={shot.src}
                    id={`tab-${project.id}-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    aria-label={`View screenshot ${idx + 1}: ${shot.label}`}
                    className={`mockup-tab-btn ${isSelected ? 'is-active' : ''}`}
                    onClick={() => setActiveImageIndex(idx)}
                    onKeyDown={(e) => handleKeyDown(e, idx)}
                  >
                    <span className="mockup-tab-dot" aria-hidden="true" />
                    <span>{shot.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </figure>

      {/* Content Column */}
      <div className="project-content">
        <div className="project-topline">
          <div className="topline-meta">
            {projectNumber && <span className="project-num-tag">{projectNumber}</span>}
            <span>{project.category}</span>
            {project.featured && (
              <span className="badge-flagship" aria-label="Flagship Project">
                Flagship
              </span>
            )}
            {project.deploymentStatus === 'local' && (
              <span className="badge-status-neutral" style={{
                fontSize: '0.75rem',
                padding: '0.15rem 0.5rem',
                borderRadius: '4px',
                background: 'var(--control-bg)',
                color: 'var(--muted)',
                border: '1px solid var(--line)',
                fontWeight: 500
              }}>
                Runs locally
              </span>
            )}
          </div>
          <strong>{project.badge}</strong>
        </div>

        <h3>{project.title}</h3>

        {project.shortDescription && (
          <p className="project-tagline">{project.shortDescription}</p>
        )}

        {project.differentiator && (
          <div className="project-differentiator">
            <span className="differentiator-pill">
              <span className="differentiator-dot" aria-hidden="true"></span>
              {project.differentiator}
            </span>
          </div>
        )}

        <div className="tag-list">
          {project.technologies.slice(0, 4).map((tech, i) => (
            <span key={i}>{tech}</span>
          ))}
        </div>

        <div className="project-actions">
          {!project.demoUrl && project.demoVideoUrl ? (
            <a
              className="button button-primary"
              href={project.demoVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch demo
            </a>
          ) : project.demoUrl ? (
            project.isDemoDisabled ? (
              <a
                className="button button-primary button-disabled"
                href={project.demoUrl}
                aria-disabled="true"
                onClick={(e) => e.preventDefault()}
              >
                {getActionLabel()}
              </a>
            ) : (
              <a
                className="button button-primary"
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {getActionLabel()}
              </a>
            )
          ) : (
            <button
              type="button"
              className="button button-primary"
              onClick={() => setShowDetailsModal(true)}
            >
              Details
            </button>
          )}

          {project.caseStudyUrl ? (
            project.caseStudyUrl.startsWith('/') ? (
              <a
                className="button button-secondary button-case-study"
                href={project.caseStudyUrl}
                onClick={(e) => {
                  e.preventDefault();
                  window.history.pushState(null, '', project.caseStudyUrl!);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Case Study
              </a>
            ) : (
              <a
                className="button button-secondary button-case-study"
                href={project.caseStudyUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Case Study
              </a>
            )
          ) : (
            <button
              type="button"
              className="button button-secondary button-details"
              onClick={() => setShowDetailsModal(true)}
            >
              Details
            </button>
          )}
        </div>
      </div>

      {showDetailsModal && (
        <ProjectDetailsModal
          project={project}
          onClose={() => setShowDetailsModal(false)}
        />
      )}
    </article>
  );
};
