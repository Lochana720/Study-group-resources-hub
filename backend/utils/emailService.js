import sgMail from '@sendgrid/mail';

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

/**
 * Send an email using SendGrid
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML content (will use default template if text is provided)
 * @param {string} text - Plain text fallback
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  if (!process.env.SENDGRID_API_KEY) {
    console.log('Skipping email send: SENDGRID_API_KEY not set.');
    return;
  }

  const msg = {
    to,
    from: process.env.EMAIL_FROM || 'noreply@unitask.com',
    subject,
    text: text || '',
    html: html || text,
  };

  try {
    await sgMail.send(msg);
    console.log(`Email sent to ${to}: ${subject}`);
  } catch (error) {
    console.error('SendGrid Error:', error.message);
    if (error.response) {
      console.error(error.response.body);
    }
  }
};
