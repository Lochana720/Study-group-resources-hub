import sgMail from "@sendgrid/mail";

const sendEmail = async (to, subject, html) => {
  try {
    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
    const msg = {
      to,
      from: process.env.EMAIL_FROM, // must be verified
      subject,
      html,
    };

    await sgMail.send(msg);
    console.log("Email sent");
  } catch (error) {
    console.error(error.response?.body || error.message);
  }
};

export default sendEmail;
