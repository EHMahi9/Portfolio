import React, { useEffect, useState } from 'react';

// Single source of truth for direct fallback contact email
const FALLBACK_EMAIL = 'ebnulhasanmahi001@gmail.com';

const SERVICE_TIER_OPTIONS = [
  'General Inquiry',
  '48h Vibe-Code Rescue ($250-$550)',
  'AI RAG & EvalOps Audit ($500-$1,200)',
  'Hospital Roster B2B Setup (BDT 20k-35k)'
] as const;

export const Contact: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    serviceTier: 'General Inquiry',
    projectUrl: '',
    subject: '',
    message: '',
    website: '' // Honeypot field
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState('');
  const [isErrorStatus, setIsErrorStatus] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Listen for offer selection events dispatched by OfferLadder
  useEffect(() => {
    const handleOfferSelect = (event: Event) => {
      const customEvent = event as CustomEvent<{
        subject?: string;
        serviceTier?: string;
        message?: string;
      }>;
      const detail = customEvent.detail;
      if (!detail) return;
      setFormData((prev) => ({
        ...prev,
        serviceTier: detail.serviceTier || prev.serviceTier,
        subject: detail.subject || prev.subject,
        message: detail.message || prev.message
      }));
      setErrors({});
    };

    window.addEventListener('mahi:select-offer', handleOfferSelect);
    return () => window.removeEventListener('mahi:select-offer', handleOfferSelect);
  }, []);

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case 'name':
        return value.trim().length >= 2 ? '' : 'Please enter your name.';
      case 'email':
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
          ? ''
          : 'Please enter a valid email address.';
      case 'projectUrl':
        return !value.trim() || /^https?:\/\/\S+$/i.test(value.trim())
          ? ''
          : 'URL must start with http:// or https://.';
      case 'subject':
        return value.trim().length >= 3 ? '' : 'Please add a short subject.';
      case 'message':
        return value.trim().length >= 15 ? '' : 'Please write at least 15 characters.';
      default:
        return '';
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'website') return;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {
      name: validateField('name', formData.name),
      email: validateField('email', formData.email),
      projectUrl: validateField('projectUrl', formData.projectUrl),
      subject: validateField('subject', formData.subject),
      message: validateField('message', formData.message)
    };

    setErrors(newErrors);

    const hasErrors = Object.values(newErrors).some((msg) => msg !== '');
    if (hasErrors) {
      setIsErrorStatus(true);
      setStatusMessage('Please fix the highlighted fields.');
      return;
    }

    setIsSubmitting(true);
    setIsErrorStatus(false);
    setStatusMessage('Sending your message...');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.error || 'Unable to send your message right now.');
      }

      setIsErrorStatus(false);
      setStatusMessage(result.message || 'Thanks -- your message has been received.');
      setFormData({
        name: '',
        email: '',
        serviceTier: 'General Inquiry',
        projectUrl: '',
        subject: '',
        message: '',
        website: ''
      });
      setErrors({});
    } catch (err: unknown) {
      setIsErrorStatus(true);
      if (err instanceof Error) {
        setStatusMessage(err.message);
      } else {
        setStatusMessage('Unable to send your message right now.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${FALLBACK_EMAIL}?subject=${encodeURIComponent(
    formData.subject ? `[Portfolio] ${formData.subject}` : 'Portfolio Inquiry'
  )}&body=${encodeURIComponent(
    formData.message
      ? `${formData.message}\n\n---\nTier: ${formData.serviceTier}\nURL: ${formData.projectUrl || 'N/A'}\nSent by: ${formData.name || 'Visitor'} (${formData.email || 'No email provided'})`
      : ''
  )}`;

  return (
    <section className="section-pad contact-section" id="contact" aria-labelledby="contact-title">
      <div className="container contact-grid">
        <div className="contact-copy">
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Book a 48h rescue, AI audit, or B2B deployment.</h2>
          <p>
            Share your repository link, staging URL, or clinic requirements. Every sprint includes
            working fixes, automated regression checks, and a clear technical verification report.
          </p>

          <div className="contact-methods">
            <a href={`mailto:${FALLBACK_EMAIL}`} data-tilt>
              <span>Email</span>
              <strong>{FALLBACK_EMAIL}</strong>
            </a>
            <a href="tel:+8801879450876" data-tilt>
              <span>Phone / WhatsApp</span>
              <strong>+880 1879 450 876</strong>
            </a>
            <a
              href="https://github.com/EHMahi9"
              target="_blank"
              rel="noopener noreferrer"
              data-tilt
            >
              <span>GitHub</span>
              <strong>github.com/EHMahi9</strong>
            </a>
            <a
              href="https://www.linkedin.com/in/ebnul-hasan-mahi/"
              target="_blank"
              rel="noopener noreferrer"
              data-tilt
            >
              <span>LinkedIn</span>
              <strong>Connect on LinkedIn</strong>
            </a>
          </div>
        </div>

        <form className="contact-form" id="contactForm" noValidate onSubmit={handleSubmit}>
          <div className="form-row form-honeypot" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={formData.website}
              onChange={handleChange}
            />
          </div>

          <div className={`form-row ${errors.name ? 'is-invalid' : ''}`}>
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              aria-describedby="nameError"
              aria-invalid={Boolean(errors.name)}
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <small id="nameError" className="form-error" aria-live="polite">
              {errors.name}
            </small>
          </div>

          <div className={`form-row ${errors.email ? 'is-invalid' : ''}`}>
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-describedby="emailError"
              aria-invalid={Boolean(errors.email)}
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <small id="emailError" className="form-error" aria-live="polite">
              {errors.email}
            </small>
          </div>

          <div className="form-row">
            <label htmlFor="serviceTier">Engagement track</label>
            <select
              id="serviceTier"
              name="serviceTier"
              value={formData.serviceTier}
              onChange={handleChange}
            >
              {SERVICE_TIER_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className={`form-row ${errors.projectUrl ? 'is-invalid' : ''}`}>
            <label htmlFor="projectUrl">Repository or live URL (optional)</label>
            <input
              id="projectUrl"
              name="projectUrl"
              type="url"
              placeholder="https://github.com/..."
              aria-describedby="projectUrlError"
              aria-invalid={Boolean(errors.projectUrl)}
              value={formData.projectUrl}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <small id="projectUrlError" className="form-error" aria-live="polite">
              {errors.projectUrl}
            </small>
          </div>

          <div className={`form-row ${errors.subject ? 'is-invalid' : ''}`}>
            <label htmlFor="subject">Subject</label>
            <input
              id="subject"
              name="subject"
              type="text"
              required
              minLength={3}
              aria-describedby="subjectError"
              aria-invalid={Boolean(errors.subject)}
              value={formData.subject}
              onChange={handleChange}
              onBlur={handleBlur}
            />
            <small id="subjectError" className="form-error" aria-live="polite">
              {errors.subject}
            </small>
          </div>

          <div className={`form-row ${errors.message ? 'is-invalid' : ''}`}>
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              minLength={15}
              aria-describedby="messageError"
              aria-invalid={Boolean(errors.message)}
              value={formData.message}
              onChange={handleChange}
              onBlur={handleBlur}
            ></textarea>
            <small id="messageError" className="form-error" aria-live="polite">
              {errors.message}
            </small>
          </div>

          <button className="button button-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Sending...' : 'Send message'}
          </button>

          {statusMessage && (
            <div
              className={`form-status ${isErrorStatus ? 'is-error' : ''}`}
              id="formStatus"
              role="status"
              aria-live="polite"
            >
              <p>{statusMessage}</p>
              {isErrorStatus && (
                <p style={{ marginTop: '8px' }}>
                  Alternative:{' '}
                  <a href={mailtoHref} style={{ color: 'var(--accent, #6ce0d1)', textDecoration: 'underline' }}>
                    Click here to open in your email client ({FALLBACK_EMAIL})
                  </a>
                </p>
              )}
            </div>
          )}
        </form>
      </div>
    </section>
  );
};
