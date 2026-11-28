const {
    createChallengeToken,
    enforceRateLimits,
    getClientIp,
    verifyChallengeToken,
    verifyTurnstile
} = require("./_lib/security");

function isChallengeRequest(request) {
    if (request.query?.challenge === "1") {
        return true;
    }
    try {
        const parsed = new URL(request.url || "/", "http://localhost");
        return parsed.searchParams.get("challenge") === "1";
    } catch {
        return false;
    }
}

module.exports = async (request, response) => {
    if (request.method === "GET") {
        if (!isChallengeRequest(request)) {
            response.setHeader("Allow", "GET, POST");
            return response.status(400).json({ error: "Missing challenge parameter." });
        }
        response.setHeader("Cache-Control", "no-store");
        return response.status(200).json({
            challengeToken: createChallengeToken()
        });
    }

    if (request.method !== "POST") {
        response.setHeader("Allow", "GET, POST");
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

    const { name, email, subject, message, serviceTier, projectUrl } = payload || {};

    // 1. Honeypot check: reject bots filling hidden fields
    if (payload?.website) {
        return response.status(400).json({ error: "Unable to process this request." });
    }

    // 2. Stateless HMAC timestamp challenge (>= 3s dwell time)
    const challengeCheck = verifyChallengeToken(payload?.challengeToken);
    if (!challengeCheck.ok) {
        return response.status(400).json({ error: challengeCheck.reason });
    }

    // 3. Cloudflare Turnstile verification (enforced whenever TURNSTILE_SECRET_KEY is configured)
    const clientIp = getClientIp(request);
    const turnstileCheck = await verifyTurnstile(payload?.turnstileToken, clientIp);
    if (!turnstileCheck.ok) {
        return response.status(403).json({ error: turnstileCheck.reason });
    }

    // 4. Type validation
    if (![name, email, subject, message].every((value) => typeof value === "string")) {
        return response.status(400).json({ error: "All fields must be valid text." });
    }

    // 5. Strip CR/LF to prevent header injection attacks
    const cleanName = name.replace(/[\r\n]+/g, " ").trim();
    const cleanEmail = email.replace(/[\r\n]+/g, " ").trim();
    const cleanSubject = subject.replace(/[\r\n]+/g, " ").trim();
    const cleanServiceTier = typeof serviceTier === "string"
        ? serviceTier.replace(/[\r\n]+/g, " ").trim().slice(0, 120)
        : "General Inquiry";
    const cleanProjectUrl = typeof projectUrl === "string"
        ? projectUrl.replace(/[\r\n]+/g, " ").trim().slice(0, 300)
        : "";
    const cleanMessage = message.trim();

    if (cleanProjectUrl && !/^https?:\/\/\S+$/i.test(cleanProjectUrl)) {
        return response.status(400).json({ error: "Project URL must start with http:// or https://." });
    }

    // 6. Length & format bounds
    if (cleanName.length < 2 || cleanName.length > 100) {
        return response.status(400).json({ error: "Name must be between 2 and 100 characters." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanEmail.length > 150) {
        return response.status(400).json({ error: "Please provide a valid email address." });
    }

    if (cleanSubject.length < 3 || cleanSubject.length > 200) {
        return response.status(400).json({ error: "Subject must be between 3 and 200 characters." });
    }

    if (cleanMessage.length < 15 || cleanMessage.length > 5000) {
        return response.status(400).json({ error: "Message must be between 15 and 5000 characters." });
    }

    // 7. Distributed rate limits + payload deduplication (Upstash Redis or memory fallback)
    const rateCheck = await enforceRateLimits({
        scope: "contact",
        ip: clientIp,
        email: cleanEmail,
        dedupPayload: `${cleanEmail.toLowerCase()}\n${cleanMessage}`,
        ipLimit: 3,
        ipWindowSec: 600,
        emailLimit: 2,
        emailWindowSec: 86400,
        dailyGlobalLimit: 25
    });
    if (!rateCheck.allowed) {
        return response.status(429).json({ error: rateCheck.reason });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN;
    const telegramChatId = process.env.TELEGRAM_CHAT_ID;

    if (!resendApiKey && !(telegramBotToken && telegramChatId)) {
        console.error("Missing both RESEND_API_KEY and Telegram lead webhook credentials.");
        return response.status(502).json({
            error: "Lead notification service is currently unconfigured. Please use direct email or WhatsApp."
        });
    }

    const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL || "ebnulhasanmahi001@gmail.com";
    const fromEmail = process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

    // Plain text email body with provenance details
    const textBody = [
        `New lead received via ebnulhasanmahi.me`,
        `--------------------------------------------------`,
        `Tier:    ${cleanServiceTier || "General Inquiry"}`,
        `From:    ${cleanName}`,
        `Email:   ${cleanEmail}`,
        `Subject: ${cleanSubject}`,
        cleanProjectUrl ? `URL:     ${cleanProjectUrl}` : null,
        `IP:      ${clientIp}`,
        `Date:    ${new Date().toISOString()}`,
        `--------------------------------------------------`,
        `Message:`,
        cleanMessage
    ].filter(Boolean).join("\n");

    const deliverViaTelegram = async () => {
        if (!telegramBotToken || !telegramChatId) return false;
        const tgController = new AbortController();
        const tgTimer = setTimeout(() => tgController.abort(), 5000);
        try {
            const tgRes = await fetch(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                signal: tgController.signal,
                body: JSON.stringify({
                    chat_id: telegramChatId,
                    text: textBody.slice(0, 3900)
                })
            });
            return tgRes.ok;
        } catch (err) {
            console.error("Telegram delivery error:", err.message);
            return false;
        } finally {
            clearTimeout(tgTimer);
        }
    };

    const deliverViaResend = async () => {
        if (!resendApiKey) return { ok: false, skipped: true };
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        try {
            const resendResponse = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${resendApiKey}`,
                    "Content-Type": "application/json"
                },
                signal: controller.signal,
                body: JSON.stringify({
                    from: fromEmail,
                    to: [receiverEmail],
                    reply_to: cleanEmail,
                    subject: `[Lead: ${cleanServiceTier}] ${cleanSubject} — ${cleanName}`,
                    text: textBody
                })
            });
            if (!resendResponse.ok) {
                const errData = await resendResponse.text();
                console.error("Resend API returned error:", resendResponse.status, errData);
                return { ok: false, skipped: false };
            }
            return { ok: true, skipped: false };
        } catch (err) {
            console.error("Resend delivery failure:", err.name === "AbortError" ? "Timeout after 8s" : err.message);
            return { ok: false, skipped: false };
        } finally {
            clearTimeout(timeoutId);
        }
    };

    const [resendResult, telegramOk] = await Promise.all([deliverViaResend(), deliverViaTelegram()]);

    if (resendResult.ok || telegramOk) {
        return response.status(200).json({
            success: true,
            message: "Thanks — your inquiry has been received. Expect a response within a few hours."
        });
    }

    return response.status(502).json({
        error: "Unable to deliver message right now. Please use the direct email or WhatsApp link."
    });
};
