import "server-only";
import { Resend } from "resend";

// Recipient and sender are env-driven so the studio can switch the Resend
// domain/key without a code change. Defaults keep the current addresses.
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "nebula.forge.digital.studio@gmail.com";
const FROM_EMAIL = process.env.RESEND_FROM || "noreply@nebulaforge.com";

function getResend(): Resend {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(apiKey);
}

export async function sendContactEmail(data: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const resend = getResend();

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
  <div style="background: linear-gradient(135deg, #0d9488, #2563eb, #7c3aed); padding: 24px; border-radius: 12px 12px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 20px;">Nebula Forge - Nouveau message</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Contact form submission</p>
  </div>
  <div style="border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; padding: 24px;">
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 80px;">Name</td>
        <td style="padding: 8px 0; font-size: 14px;">${data.name}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Email</td>
        <td style="padding: 8px 0; font-size: 14px;"><a href="mailto:${data.email}" style="color: #2563eb;">${data.email}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Subject</td>
        <td style="padding: 8px 0; font-size: 14px; font-weight: 600;">${data.subject}</td>
      </tr>
    </table>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;">
    <div style="font-size: 14px; line-height: 1.6; color: #374151; white-space: pre-wrap;">${data.message}</div>
  </div>
  <div style="text-align: center; padding: 16px; font-size: 12px; color: #9ca3af;">
    Sent via Nebula Forge contact form &bull; nebulaforge.com
  </div>
</body>
</html>`;

  const text = `New Contact Form Submission

Name: ${data.name}
Email: ${data.email}
Subject: ${data.subject}

Message:
${data.message}

---
Sent via Nebula Forge contact form - nebulaforge.com
`;

  const { error } = await resend.emails.send({
    from: `Nebula Forge Contact <${FROM_EMAIL}>`,
    to: [TO_EMAIL],
    replyTo: data.email,
    subject: `[Contact] ${data.subject}`,
    html,
    text,
  });

  if (error) {
    console.error("[Email] Failed to send contact email:", error);
    throw error;
  }
}

export async function sendPartnerEmail(data: {
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  partnerType: string;
  location?: string;
  message?: string;
}) {
  const resend = getResend();

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
</head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
  <div style="background: linear-gradient(135deg, #0d9488, #2563eb, #7c3aed); padding: 24px; border-radius: 12px 12px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 20px;">Nebula Forge - Demande de partenariat</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Partner form submission</p>
  </div>
  <div style="border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; padding: 24px;">
    <table style="width: 100%; border-collapse: collapse;">
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px; width: 100px;">Name</td>
        <td style="padding: 8px 0; font-size: 14px;">${data.firstName} ${data.lastName}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Email</td>
        <td style="padding: 8px 0; font-size: 14px;"><a href="mailto:${data.email}" style="color: #2563eb;">${data.email}</a></td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Company</td>
        <td style="padding: 8px 0; font-size: 14px; font-weight: 600;">${data.company}</td>
      </tr>
      <tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Type</td>
        <td style="padding: 8px 0; font-size: 14px;">${data.partnerType}</td>
      </tr>
      ${data.location ? `<tr>
        <td style="padding: 8px 0; color: #6b7280; font-size: 14px;">Location</td>
        <td style="padding: 8px 0; font-size: 14px;">${data.location}</td>
      </tr>` : ""}
    </table>
    ${data.message ? `<hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;">
    <div style="font-size: 14px; line-height: 1.6; color: #374151; white-space: pre-wrap;">${data.message}</div>` : ""}
  </div>
  <div style="text-align: center; padding: 16px; font-size: 12px; color: #9ca3af;">
    Sent via Nebula Forge partner form &bull; nebulaforge.com
  </div>
</body>
</html>`;

  const text = `New Partner Inquiry

Name: ${data.firstName} ${data.lastName}
Email: ${data.email}
Company: ${data.company}
Partner Type: ${data.partnerType}${data.location ? `\nLocation: ${data.location}` : ""}${data.message ? `\n\nMessage:\n${data.message}` : ""}

---
Sent via Nebula Forge partner form - nebulaforge.com
`;

  const { error } = await resend.emails.send({
    from: `Nebula Forge Partners <${FROM_EMAIL}>`,
    to: [TO_EMAIL],
    replyTo: data.email,
    subject: `[Partner] ${data.company} - ${data.partnerType}`,
    html,
    text,
  });

  if (error) {
    console.error("[Email] Failed to send partner email:", error);
    throw error;
  }
}

/**
 * Subscribe an address to the studio newsletter.
 *
 * Adds the contact to the Resend segment named by `RESEND_SEGMENT_ID` when that
 * variable is configured, then always notifies the studio so no signup is lost
 * when no segment is set up yet.
 */
export async function subscribeToNewsletter(email: string) {
  const resend = getResend();
  const segmentId = process.env.RESEND_SEGMENT_ID;

  if (segmentId) {
    const { error } = await resend.contacts.create({
      email,
      unsubscribed: false,
      segments: [{ id: segmentId }],
    });
    // Re-subscribing an existing contact is not a failure for the subscriber.
    const alreadyExists = error ? /exist/i.test(error.message) || error.statusCode === 409 : false;
    if (error && !alreadyExists) {
      console.error("[Newsletter] Failed to add contact:", error);
      throw new Error(error.message);
    }
  }

  const { error } = await resend.emails.send({
    from: `Nebula Forge Newsletter <${FROM_EMAIL}>`,
    to: [TO_EMAIL],
    replyTo: email,
    subject: "[Newsletter] New subscriber",
    html: `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
  <div style="background: linear-gradient(135deg, #0d9488, #2563eb, #7c3aed); padding: 24px; border-radius: 12px 12px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 20px;">Nebula Forge - Nouvel abonné</h1>
    <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0;">Newsletter signup</p>
  </div>
  <div style="border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 12px 12px; padding: 24px;">
    <p style="font-size: 14px; color: #374151;">New newsletter subscriber:</p>
    <p style="font-size: 16px; font-weight: 600;"><a href="mailto:${email}" style="color: #2563eb;">${email}</a></p>
  </div>
  <div style="text-align: center; padding: 16px; font-size: 12px; color: #9ca3af;">
    Sent via Nebula Forge newsletter form &bull; nebulaforge.com
  </div>
</body>
</html>`,
    text: `New newsletter subscriber: ${email}\n\n---\nSent via Nebula Forge newsletter form - nebulaforge.com\n`,
  });

  if (error) {
    console.error("[Newsletter] Failed to send notification:", error);
    throw error;
  }
}
