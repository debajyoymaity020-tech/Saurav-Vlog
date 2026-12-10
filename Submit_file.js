const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const { defineSecret } = require("firebase-functions/params");
const nodemailer = require("nodemailer");

// Gmail App Password is stored as a secret, never written in code
const GMAIL_APP_PASSWORD = defineSecret("GMAIL_APP_PASSWORD");

const SOURAV_GMAIL = "vlogswithsourav20@gmail.com";

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

exports.sendCollabMail = onDocumentCreated(
  { document: "collabRequests/{id}", secrets: [GMAIL_APP_PASSWORD] },
  async (event) => {
    const d = event.data && event.data.data();
    if (!d) return;

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: SOURAV_GMAIL, pass: GMAIL_APP_PASSWORD.value() },
    });

    await transporter.sendMail({
      from: `"Vlogs with Sourav Website" <${SOURAV_GMAIL}>`,
      to: SOURAV_GMAIL,
      replyTo: d.email,
      subject: `New collab request: ${d.platform} - ${d.name}`,
      html: `
        <h2>New Collaboration Request</h2>
        <p><b>Name:</b> ${esc(d.name)}</p>
        <p><b>Phone:</b> ${esc(d.phone)}</p>
        <p><b>Email:</b> ${esc(d.email)}</p>
        <p><b>Platform:</b> ${esc(d.platform)}</p>
        <p><b>Collab idea:</b><br>${esc(d.details).replace(/\n/g, "<br>")}</p>
      `,
    });
  }
);