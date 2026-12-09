import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Project } from '../types/project';

export function usePortfolioDialog(isOpen: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!isOpen || !element) return;

    const opener = document.activeElement;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    element.showModal();
    root.style.overflow = 'hidden';

    return () => {
      element.close();
      root.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  return dialog;
}

export function trapDialogFocus(event: React.KeyboardEvent<HTMLDialogElement>) {
  if (event.key !== 'Tab') return;

  const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(
    'a[href], button, input, select, textarea, [tabindex]'
  )].filter((element) =>
    element.tabIndex >= 0 && !element.matches(':disabled') && element.getClientRects().length > 0 && getComputedStyle(element).visibility === "visible"
  );
  const first = controls[0];
  const last = controls[controls.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
}

interface ProjectDetailsModalProps {
  project: Project;
  onClose: () => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({ project, onClose }) => {
  const dialog = usePortfolioDialog(true);

  const modalContent = (
    <dialog
      ref={dialog}
      className="project-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={trapDialogFocus}
      aria-labelledby="modal-title"
    >
      <div
        className="project-modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="project-modal-header">
          <div>
            <span className="project-modal-category">{project.category}</span>
            <h2 id="modal-title" className="project-modal-title">{project.title}</h2>
          </div>
          <button
            type="button"
            className="project-modal-close"
            onClick={onClose}
            aria-label="Close details"
          >
            &times;
          </button>
        </div>

        <div className="project-modal-body">
          {project.image && (
            <div className="project-modal-image-wrap">
              <img
                src={project.image}
                alt={project.imageAlt || project.title}
                className="project-modal-image"
              />
            </div>
          )}

          <div className="project-modal-section">
            <h3>Overview</h3>
            <p>{project.shortDescription || project.solution}</p>
          </div>

          <div className="project-modal-section">
            <h3>Main Technology Stack</h3>
            <div className="tag-list">
              {project.technologies.map((tech, i) => (
                <span key={i}>{tech}</span>
              ))}
            </div>
          </div>

          {project.challenges && project.challenges.length > 0 && (
            <div className="project-modal-section">
              <h3>Challenges Faced During Development</h3>
              <ul className="project-modal-list">
                {project.challenges.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {project.futurePlans && project.futurePlans.length > 0 && (
            <div className="project-modal-section">
              <h3>Potential Improvements &amp; Future Plans</h3>
              <ul className="project-modal-list">
                {project.futurePlans.map((fp, i) => (
                  <li key={i}>{fp}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="project-modal-footer">
          {!project.demoUrl && project.demoVideoUrl ? (
            <a
              href={project.demoVideoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-primary"
            >
              Watch Demo
            </a>
          ) : project.demoUrl ? (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`button button-primary ${project.isDemoDisabled ? 'button-disabled' : ''}`}
              onClick={project.isDemoDisabled ? (e) => e.preventDefault() : undefined}
            >
              {project.isDemoDisabled ? 'Demo Pending' : 'Live Demo'}
            </a>
          ) : null}
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            GitHub (Client)
          </a>
          {project.caseStudyUrl && (
            <a
              href={project.caseStudyUrl}
              className="button button-ghost"
              onClick={(e) => {
                e.preventDefault();
                onClose();
                window.history.pushState(null, '', project.caseStudyUrl!);
                window.dispatchEvent(new PopStateEvent('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Architecture &amp; Specs
            </a>
          )}
          <button type="button" className="button button-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null;
};
