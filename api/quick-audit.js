const {
    assertSafePublicHttpUrl,
    enforceRateLimits,
    getClientIp
} = require("./_lib/security");

const AUDIT_USER_AGENT = "MahiSecuritySnapshot/1.0 (+https://www.ebnulhasanmahi.me)";
const CORS_PROBE_ORIGIN = "https://untrusted-audit-check.example";
const SEVERITY_ORDER = { Critical: 0, High: 1, Medium: 2, Low: 3, Info: 4 };
const MAX_BODY_CHARS = 131072;
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const TOKEN_PREFIX_PATTERN = /\b(sk_live_[0-9A-Za-z]{12,}|AIza[0-9A-Za-z_-]{35}|ghp_[0-9A-Za-z]{30,}|xox[baprs]-[0-9A-Za-z-]{10,})\b/;

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const headers = new Headers(options.headers || {});
    if (!headers.has("user-agent")) {
        headers.set("user-agent", AUDIT_USER_AGENT);
    }

    try {
        return await fetch(url, {
            ...options,
            headers,
            redirect: "manual",
            signal: controller.signal
        });
    } finally {
        clearTimeout(timer);
    }
}

async function readBoundedText(response, maxChars = MAX_BODY_CHARS) {
    try {
        const text = await response.text();
        return text.length > maxChars ? text.slice(0, maxChars) : text;
    } catch {
        return "";
    }
}

function getRiskGrade(score) {
    if (score >= 75) return "CRITICAL";
    if (score >= 50) return "HIGH";
    if (score >= 25) return "MODERATE";
    return "LOW";
}

module.exports = async (request, response) => {
    if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        return response.status(405).json({ error: "Method not allowed." });
    }

    let payload = request.body;
    if (typeof payload === "string") {
        try {
            payload = JSON.parse(payload);
        } catch {
            return response.status(400).json({ error: "Invalid JSON payload." });
        }
    }

    const clientIp = getClientIp(request);
    const rateCheck = await enforceRateLimits({
        scope: "audit",
        ip: clientIp,
        ipLimit: 5,
        ipWindowSec: 600,
        dailyGlobalLimit: 100
    });
    if (!rateCheck.allowed) {
        return response.status(429).json({ error: rateCheck.reason });
    }

    let initialUrl;
    try {
        initialUrl = await assertSafePublicHttpUrl(payload?.url);
    } catch (err) {
        return response.status(400).json({ error: err.message });
    }

    const findings = [];
    let finalUrl = initialUrl;
    let mainResponse;
    const startedAt = Date.now();

    try {
        mainResponse = await fetchWithTimeout(initialUrl.href, { method: "GET" }, 5000);

        if (REDIRECT_STATUSES.has(mainResponse.status)) {
            const locationHeader = mainResponse.headers.get("location");
            if (locationHeader) {
                let resolvedRedirect;
                try {
                    resolvedRedirect = new URL(locationHeader, initialUrl.href);
                    finalUrl = await assertSafePublicHttpUrl(resolvedRedirect.href);
                } catch (redirectErr) {
                    return response.status(400).json({
                        error: `Redirect target rejected by security policy: ${redirectErr.message}`
                    });
                }

                if (initialUrl.protocol === "http:" && finalUrl.protocol === "https:") {
                    findings.push({
                        id: "LIVE-TLS-REDIRECT",
                        severity: "Low",
                        weight: 6,
                        title: "Initial URL entered over plain HTTP",
                        detail: "Site redirected to HTTPS cleanly, but external links or typed bookmarks without HTTPS still rely on an initial plaintext hop."
                    });
                }

                await readBoundedText(mainResponse, 1024);
                mainResponse = await fetchWithTimeout(finalUrl.href, { method: "GET" }, 5000);
            }
        }
    } catch (err) {
        const message = err?.name === "AbortError"
            ? "Target site took too long to respond (>5s)."
            : "Could not reach target URL from audit worker.";
        return response.status(502).json({ error: message });
    }

    const ttfbMs = Date.now() - startedAt;
    const contentType = (mainResponse.headers.get("content-type") || "").toLowerCase();
    const isHtmlOrText = contentType.includes("text/") || contentType.includes("json") || !contentType;
    const bodyText = isHtmlOrText ? await readBoundedText(mainResponse) : "";

    if (finalUrl.protocol === "http:") {
        findings.push({
            id: "LIVE-TLS-01",
            severity: "Critical",
            weight: 28,
            title: "Served over unencrypted HTTP",
            detail: "Target responds over plain http:// without redirecting to HTTPS, exposing cookies and user traffic in transit."
        });
    }

    const hsts = mainResponse.headers.get("strict-transport-security");
    const csp = mainResponse.headers.get("content-security-policy");
    const xfo = mainResponse.headers.get("x-frame-options");
    const xcto = mainResponse.headers.get("x-content-type-options");
    const referrerPolicy = mainResponse.headers.get("referrer-policy");
    const xPoweredBy = mainResponse.headers.get("x-powered-by");

    if (finalUrl.protocol === "https:" && !hsts) {
        findings.push({
            id: "LIVE-HSTS-01",
            severity: "Medium",
            weight: 12,
            title: "Missing Strict-Transport-Security (HSTS)",
            detail: "Browser is not instructed to enforce HTTPS connections on subsequent visits."
        });
    }

    if (!csp) {
        findings.push({
            id: "LIVE-CSP-01",
            severity: "Medium",
            weight: 15,
            title: "Missing Content-Security-Policy header",
            detail: "No CSP header found to constrain unauthorized inline scripts, frames, or external script origins."
        });
    } else if (/script-src[^;]*'unsafe-(inline|eval)'/i.test(csp)) {
        findings.push({
            id: "LIVE-CSP-02",
            severity: "Low",
            weight: 8,
            title: "Permissive CSP script-src directive",
            detail: "Content-Security-Policy allows 'unsafe-inline' or 'unsafe-eval' in script-src, weakening XSS mitigation."
        });
    }

    const hasFrameAncestors = Boolean(csp && /frame-ancestors/i.test(csp));
    if (!xfo && !hasFrameAncestors) {
        findings.push({
            id: "LIVE-CLICKJACK-01",
            severity: "Low",
            weight: 8,
            title: "No clickjacking protection (XFO / frame-ancestors)",
            detail: "Neither X-Frame-Options nor CSP frame-ancestors is configured."
        });
    }

    if (!xcto || !xcto.toLowerCase().includes("nosniff")) {
        findings.push({
            id: "LIVE-MIME-01",
            severity: "Low",
            weight: 5,
            title: "Missing X-Content-Type-Options: nosniff",
            detail: "Allows older browsers to MIME-sniff uploaded or static asset responses."
        });
    }

    if (!referrerPolicy) {
        findings.push({
            id: "LIVE-REF-01",
            severity: "Info",
            weight: 4,
            title: "Missing Referrer-Policy header",
            detail: "Explicit Referrer-Policy is not set to limit URL leakage to third-party origins."
        });
    }

    if (xPoweredBy) {
        findings.push({
            id: "LIVE-FINGERPRINT-01",
            severity: "Low",
            weight: 5,
            title: `Framework header exposed (${xPoweredBy.slice(0, 40)})`,
            detail: "X-Powered-By header advertises backend stack details unnecessarily."
        });
    }

    if (bodyText && TOKEN_PREFIX_PATTERN.test(bodyText)) {
        findings.push({
            id: "LIVE-KEY-01",
            severity: "High",
            weight: 25,
            title: "Potential credential or key prefix in HTML",
            detail: "Response markup matched a known API key / token prefix pattern (value intentionally withheld)."
        });
    }

    if (ttfbMs > 1200) {
        findings.push({
            id: "LIVE-PERF-01",
            severity: "Info",
            weight: 6,
            title: `Slow initial response (${ttfbMs}ms TTFB)`,
            detail: "High first-byte latency suggests an uncached origin or cold serverless boot."
        });
    }

    // Passive auxiliary probes against finalOrigin
    const origin = finalUrl.origin;
    const [corsResult, gitResult, openapiResult] = await Promise.allSettled([
        fetchWithTimeout(
            `${origin}/`,
            {
                method: "OPTIONS",
                headers: {
                    Origin: CORS_PROBE_ORIGIN,
                    "Access-Control-Request-Method": "GET"
                }
            },
            3000
        ),
        fetchWithTimeout(`${origin}/.git/HEAD`, { method: "GET" }, 3000),
        fetchWithTimeout(`${origin}/openapi.json`, { method: "GET" }, 3000)
    ]);

    if (corsResult.status === "fulfilled") {
        const corsRes = corsResult.value;
        const acao = (corsRes.headers.get("access-control-allow-origin") || "").trim();
        const acac = (corsRes.headers.get("access-control-allow-credentials") || "").trim().toLowerCase();
        await readBoundedText(corsRes, 1024);

        if (acao === CORS_PROBE_ORIGIN) {
            findings.push({
                id: "LIVE-CORS-01",
                severity: acac === "true" ? "Critical" : "High",
                weight: acac === "true" ? 30 : 22,
                title: acac === "true"
                    ? "Arbitrary Origin CORS reflection with credentials"
                    : "Arbitrary Origin CORS reflection",
                detail: "OPTIONS probe with an untrusted Origin header was reflected back in Access-Control-Allow-Origin."
            });
        }
    }

    if (gitResult.status === "fulfilled") {
        const gitRes = gitResult.value;
        if (gitRes.status === 200) {
            const gitText = await readBoundedText(gitRes, 512);
            if (/^ref:\s*refs\//i.test(gitText.trim())) {
                findings.push({
                    id: "LIVE-GIT-01",
                    severity: "Critical",
                    weight: 35,
                    title: "Exposed /.git/HEAD repository metadata",
                    detail: "Public GET /.git/HEAD returned a valid Git ref pointer, risking source code exposure."
                });
            }
        } else {
            await readBoundedText(gitRes, 256);
        }
    }

    if (openapiResult.status === "fulfilled") {
        const apiRes = openapiResult.value;
        const apiCt = (apiRes.headers.get("content-type") || "").toLowerCase();
        if (apiRes.status === 200 && apiCt.includes("json")) {
            const apiText = await readBoundedText(apiRes, 4096);
            if (/"(openapi|swagger)"\s*:/.test(apiText)) {
                findings.push({
                    id: "LIVE-API-01",
                    severity: "Low",
                    weight: 8,
                    title: "Public /openapi.json specification exposed",
                    detail: "Machine-readable API schema is publicly accessible without authentication or gateway filtering."
                });
            }
        } else {
            await readBoundedText(apiRes, 256);
        }
    }

    findings.sort((a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9));

    const riskScore = Math.min(100, findings.reduce((sum, item) => sum + item.weight, 0));
    const riskGrade = getRiskGrade(riskScore);
    const publicFindings = findings.slice(0, 5).map(({ id, severity, title, detail }) => ({
        id,
        severity,
        title,
        detail
    }));

    response.setHeader("Cache-Control", "no-store");
    return response.status(200).json({
        targetUrl: finalUrl.href,
        statusCode: mainResponse.status,
        ttfbMs,
        riskScore,
        riskGrade,
        findingsTotal: findings.length,
        findings: publicFindings,
        checkedAt: new Date().toISOString()
    });
};
