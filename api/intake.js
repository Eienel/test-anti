/**
 * XPLO Intake API (Vercel Serverless Function)
 * Receives confidential briefs from Web3 products and market maker partners.
 *
 * Destination channels (configure any combination in Vercel Environment Variables):
 * 1. Always logged in structured JSON to Vercel Runtime Logs (zero setup required).
 * 2. Telegram instant alert: TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID
 * 3. Webhook / Google Sheets Apps Script / Discord / Slack: INTAKE_WEBHOOK_URL
 * 4. Email notification via Resend: RESEND_API_KEY + NOTIFY_EMAIL
 */

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const role = body.role === "desk" ? "Market Maker Desk" : "Web3 Product / Protocol";
    const org = String(body.org || "").trim().slice(0, 120);
    const contact = String(body.contact || "").trim().slice(0, 120);
    const venues = String(body.venues || "").trim().slice(0, 200);
    const notes = String(body.notes || "").trim().slice(0, 1200);
    const target = String(body.target || "").trim().slice(0, 120);

    if (!org || !contact || !venues) {
      return res.status(400).json({
        ok: false,
        error: "Organization name, contact handle/email, and target venues are required."
      });
    }

    const refNum = Math.floor(1000 + Math.random() * 9000);
    const referenceId = `XP-2026-${refNum}`;
    const submittedAt = new Date().toISOString();

    const record = {
      event: "xplo_intake_submitted",
      referenceId,
      submittedAt,
      role,
      org,
      contact,
      venues,
      target: target || "General Match",
      notes
    };

    // 1. Always record structured intake in Vercel Runtime Logs
    console.log(JSON.stringify(record));

    const deliveries = [];

    // 2. Optional Telegram Bot instant notification
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    if (tgToken && tgChatId) {
      const text = [
        `New XPLO Intake: ${referenceId}`,
        `Type: ${role}`,
        `Org: ${org}`,
        `Contact: ${contact}`,
        `Venues: ${venues}`,
        target ? `Target: ${target}` : null,
        notes ? `Notes: ${notes}` : null
      ]
        .filter(Boolean)
        .join("\n");

      deliveries.push(
        fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: tgChatId, text })
        })
      );
    }

    // 3. Optional Webhook (Google Sheets Apps Script / Make / Zapier / Slack)
    const webhookUrl = process.env.INTAKE_WEBHOOK_URL;
    if (webhookUrl) {
      deliveries.push(
        fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record)
        })
      );
    }

    // 4. Optional Email via Resend API
    const resendKey = process.env.RESEND_API_KEY;
    const notifyEmail = process.env.NOTIFY_EMAIL;
    if (resendKey && notifyEmail) {
      deliveries.push(
        fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM || "XPLO Intake <onboarding@resend.dev>",
            to: [notifyEmail],
            subject: `[XPLO ${referenceId}] ${role}: ${org}`,
            text: `Reference: ${referenceId}\nType: ${role}\nOrg: ${org}\nContact: ${contact}\nVenues: ${venues}\nTarget: ${target || "General"}\nNotes: ${notes}\nTime: ${submittedAt}`
          })
        })
      );
    }

    if (deliveries.length > 0) {
      await Promise.allSettled(deliveries);
    }

    return res.status(200).json({
      ok: true,
      referenceId,
      submittedAt
    });
  } catch (err) {
    console.error("xplo_intake_error", err);
    return res.status(500).json({
      ok: false,
      error: "Unable to process submission right now. Please retry."
    });
  }
}
