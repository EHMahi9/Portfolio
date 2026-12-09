import React from 'react';
import { resumeData } from '../data/resumeData';
import { ResumeContent } from './ResumePage';
import { usePortfolioDialog, trapDialogFocus } from './ProjectDetailsModal';
import { createPortal } from 'react-dom';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const dialog = usePortfolioDialog(isOpen);

  if (!isOpen) return null;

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
      aria-labelledby="resume-modal-title"
    >
      <div
        className="project-modal-container resume-modal-container"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '820px' }}
      >
        <div className="project-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="project-modal-category" style={{ margin: 0 }}>Executive Document</span>
            <h2 id="resume-modal-title" className="project-modal-title" style={{ fontSize: '1.25rem', margin: 0 }}>
              Resume Preview
            </h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a
              href="/resume"
              target="_blank"
              rel="noopener noreferrer"
              className="button button-small button-secondary"
            >
              Open Full Page ↗
            </a>
            <a
              href="/assets/documents/resume.pdf"
              download="Ebnul_Hasan_Mahi_Resume.pdf"
              className="button button-small button-primary"
            >
              Download PDF
            </a>
            <button
              type="button"
              className="project-modal-close"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              &times;
            </button>
          </div>
        </div>

        <div className="project-modal-body" style={{ padding: '24px 28px' }}>
          <div className="resume-sheet" style={{ background: 'transparent', border: 'none', padding: 0, boxShadow: 'none' }}>
            <ResumeContent data={resumeData} preview />
          </div>
        </div>

        <div className="project-modal-footer">
          <a
            href="/resume"
            target="_blank"
            rel="noopener noreferrer"
            className="button button-secondary"
          >
            Open Standalone Page (/resume) ↗
          </a>
          <a
            href="/assets/documents/resume.pdf"
            download="Ebnul_Hasan_Mahi_Resume.pdf"
            className="button button-primary"
          >
            Download PDF
          </a>
          <button type="button" className="button button-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </dialog>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null;
};
