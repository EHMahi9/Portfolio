import React, { useState } from 'react';

interface AuditFinding {
  id: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low' | 'Info';
  title: string;
  detail: string;
}

interface AuditReport {
  targetUrl: string;
  statusCode: number;
  ttfbMs: number;
  riskScore: number;
  riskGrade: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  findingsTotal: number;
  findings: AuditFinding[];
  isSampleDemo?: boolean;
}

const SAMPLE_DEMO_REPORT: AuditReport = {
  targetUrl: 'https://demo-saas.example.com',
  statusCode: 200,
  ttfbMs: 840,
  riskScore: 68,
  riskGrade: 'HIGH',
  findingsTotal: 3,
  isSampleDemo: true,
  findings: [
    {
      id: 'LIVE-CORS-01',
      severity: 'High',
      title: 'Arbitrary Origin CORS reflection',
      detail:
        'OPTIONS probe with an untrusted Origin header was reflected back in Access-Control-Allow-Origin.'
    },
    {
      id: 'LIVE-CSP-01',
      severity: 'Medium',
      title: 'Missing Content-Security-Policy header',
      detail:
        'No CSP header found to constrain unauthorized inline scripts, frames, or external script origins.'
    },
    {
      id: 'LIVE-HSTS-01',
      severity: 'Medium',
      title: 'Missing Strict-Transport-Security (HSTS)',
      detail:
        'Browser is not instructed to enforce HTTPS connections on subsequent visits.'
    }
  ]
};

function getHostLabel(urlString: string): string {
  try {
    return new URL(urlString).hostname;
  } catch {
    return urlString;
  }
}

export const RiskSnapshot: React.FC = () => {
  const [urlInput, setUrlInput] = useState('https://www.ebnulhasanmahi.me');
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [report, setReport] = useState<AuditReport | null>(null);

  const runLiveAudit = async (rawTarget?: string) => {
    const candidate = (rawTarget ?? urlInput).trim();
    if (!candidate) {
      setErrorMessage('Enter a public https:// URL to scan.');
      return;
    }

    setIsScanning(true);
    setErrorMessage('');

    try {
      const response = await fetch('/api/quick-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: candidate })
      });

      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload) {
        throw new Error(
          payload?.error ||
            (response.status === 404
              ? 'Live scan API is available on production deployment. Use "Preview Sample Report" to inspect the output locally.'
              : 'Could not complete quick snapshot right now.')
        );
      }

      setReport(payload as AuditReport);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to reach snapshot audit service.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runLiveAudit();
  };

  const handlePresetClick = (presetUrl: string) => {
    setUrlInput(presetUrl);
    void runLiveAudit(presetUrl);
  };

  const handleShowSample = () => {
    setErrorMessage('');
    setUrlInput(SAMPLE_DEMO_REPORT.targetUrl);
    setReport(SAMPLE_DEMO_REPORT);
  };

  const handleUnlockRescue = () => {
    if (!report) return;
    const host = getHostLabel(report.targetUrl);
    const findingsSummary =
      report.findings.length > 0
        ? report.findings
            .slice(0, 3)
            .map((item) => `- [${item.severity}] ${item.title}`)
            .join('\n')
        : '- No critical header or exposed path issues detected on surface scan.';

    window.dispatchEvent(
      new CustomEvent('mahi:select-offer', {
        detail: {
          serviceTier: 'Web App & Launch Sprint ($250-$550)',
          projectUrl: report.targetUrl,
          subject: `Cleanup & Hardening Quote for ${host} (Risk ${report.riskScore}/100)`,
          message: `Ran 60-Second Risk Snapshot on ${report.targetUrl}\nScore: ${report.riskScore}/100 (${report.riskGrade}) · TTFB: ${report.ttfbMs}ms\n\nFlagged items:\n${findingsSummary}\n\nPlease review our brief/repo and let us know what can be cleaned up cleanly.`
        }
      })
    );

    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      className="section-pad"
      id="risk-snapshot"
      aria-labelledby="risk-snapshot-title"
    >
      <div className="container">
        <div className="risk-snapshot-shell card-surface">
          <div className="risk-snapshot-header">
            <p className="eyebrow">Live Proof Tool</p>
            <h2 id="risk-snapshot-title">Free 60-Second Website Risk Snapshot</h2>
            <p className="risk-snapshot-intro">
              Run a non-destructive external header, CORS reflection, and exposed-surface
              check to catch quick hardening gaps before launch. SSRF-hardened: internal IPs and
              localhost targets are rejected automatically.
            </p>
          </div>

          <form className="risk-snapshot-form" onSubmit={handleSubmit} noValidate>
            <div className="risk-snapshot-input-group">
              <label htmlFor="riskSnapshotUrl" className="sr-only">
                Public website URL
              </label>
              <input
                id="riskSnapshotUrl"
                name="riskSnapshotUrl"
                type="url"
                placeholder="https://your-saas-app.com"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
              <button
                type="submit"
                className="button button-primary"
                disabled={isScanning}
              >
                {isScanning ? 'Scanning...' : 'Run 60s Snapshot'}
              </button>
            </div>

            <div className="risk-snapshot-presets" role="group" aria-label="Preset targets">
              <span className="risk-preset-label">Quick checks:</span>
              <button
                type="button"
                className="risk-preset-btn"
                onClick={() => handlePresetClick('https://www.ebnulhasanmahi.me')}
                disabled={isScanning}
              >
                ebnulhasanmahi.me
              </button>
              <button
                type="button"
                className="risk-preset-btn"
                onClick={() => handlePresetClick('https://example.com')}
                disabled={isScanning}
              >
                example.com
              </button>
              <button
                type="button"
                className="risk-preset-btn is-sample"
                onClick={handleShowSample}
                disabled={isScanning}
              >
                Preview Sample Report
              </button>
            </div>
          </form>

          {errorMessage && (
            <div className="form-status is-error risk-snapshot-error" role="alert">
              <p>{errorMessage}</p>
            </div>
          )}

          {report && (
            <div className="risk-snapshot-report" aria-live="polite">
              <div className="risk-report-top">
                <div>
                  <span className="risk-report-meta">
                    {report.isSampleDemo ? 'SAMPLE DEMO REPORT · ' : 'PASSIVE LIVE SCAN · '}
                    HTTP {report.statusCode} · {report.ttfbMs}ms TTFB
                  </span>
                  <h3 className="risk-report-target">{report.targetUrl}</h3>
                </div>
                <span
                  className={`risk-score-badge is-${report.riskGrade.toLowerCase()}`}
                >
                  RISK: {report.riskScore} / 100 ({report.riskGrade})
                </span>
              </div>

              {report.findings.length > 0 ? (
                <ul className="risk-findings-list">
                  {report.findings.map((finding) => (
                    <li key={finding.id} className="risk-finding-item">
                      <span
                        className={`risk-severity-pill is-${finding.severity.toLowerCase()}`}
                      >
                        {finding.severity}
                      </span>
                      <div>
                        <strong>{finding.title}</strong>
                        <p>{finding.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="risk-clean-note">
                  No major header, CORS reflection, or exposed Git/OpenAPI issues detected
                  on initial passive check.
                </p>
              )}

              <div className="risk-report-actions">
                <button
                  type="button"
                  className="button button-primary"
                  onClick={handleUnlockRescue}
                >
                  Request Cleanup Scope &amp; Quote ($250-$550)
                </button>
                <span className="risk-actions-hint">
                  Auto-fills your scanned URL and flagged items into the booking form below.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
