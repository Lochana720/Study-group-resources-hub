import sgMail from "@sendgrid/mail";

let sendGridInitialized = false;
let lastLoggedConfigState = null;

const ensureSendGridConfigured = () => {
  const apiKey = process.env.SENDGRID_API_KEY;
  const configuredEmailFrom = process.env.EMAIL_FROM || "noreply@unitask.com";
  const configuredSenderName = process.env.NAME_FROM || "UniTask";
  const hasSendGridApiKey = Boolean(apiKey);

  if (!hasSendGridApiKey) {
    if (lastLoggedConfigState !== "missing") {
      console.warn("SendGrid not configured: SENDGRID_API_KEY is missing.");
      lastLoggedConfigState = "missing";
    }
    return { hasSendGridApiKey, configuredEmailFrom, configuredSenderName };
  }

  if (!sendGridInitialized) {
    sgMail.setApiKey(apiKey);
    sendGridInitialized = true;
  }

  if (lastLoggedConfigState !== "configured") {
    console.log(
      `SendGrid configured: API key loaded, sender=${configuredEmailFrom}`,
    );
    lastLoggedConfigState = "configured";
  }

  return { hasSendGridApiKey, configuredEmailFrom, configuredSenderName };
};

/**
 * Send an email using SendGrid
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML content (will use default template if text is provided)
 * @param {string} text - Plain text fallback
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const { hasSendGridApiKey, configuredEmailFrom, configuredSenderName } =
    ensureSendGridConfigured();

  if (!hasSendGridApiKey) {
    console.log("Skipping email send: SENDGRID_API_KEY not set.");
    return;
  }

  const msg = {
    to,
    from: {
      email: configuredEmailFrom,
      name: configuredSenderName,
    },
    subject,
    text: text || "",
    html: html || text,
  };

  try {
    await sgMail.send(msg);
    console.log(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    console.error("SendGrid Error:", error.message);
    if (error.response) {
      console.error(error.response.body);
    }
  }
};
