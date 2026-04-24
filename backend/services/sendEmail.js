import { MailerSend, EmailParams, Sender, Recipient } from "mailersend";

/**
 * Send an email using MailerSend
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - HTML content of the email
 * @param {string} [text] - Optional text version of the email content
 */
const sendEmail = async (to, subject, html, text) => {
  try {
    const mailerSend = new MailerSend({
      apiKey: process.env.MAILERSEND_API_KEY,
    });

    const sentFrom = new Sender(
      process.env.EMAIL_FROM,
      process.env.NAME_FROM || "UniTask",
    );
    const recipients = [new Recipient(to)];

    const emailParams = new EmailParams()
      .setFrom(sentFrom)
      .setTo(recipients)
      .setSubject(subject)
      .setHtml(html);

    if (text) {
      emailParams.setText(text);
    }

    const response = await mailerSend.email.send(emailParams);
    console.log("Email sent successfully via MailerSend:", response.statusCode);
  } catch (error) {
    console.error("MailerSend Error Details:");
    if (error.response?.body) {
      console.error(JSON.stringify(error.response.body, null, 2));
    } else {
      console.error(error.message || error);
    }
  }
};

export default sendEmail;
