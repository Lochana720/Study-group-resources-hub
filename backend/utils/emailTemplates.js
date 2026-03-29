const brandColor = "#4f46e5";

const baseTemplate = (title, content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f4f4f5;
      margin: 0;
      padding: 0;
      -webkit-font-smoothing: antialiased;
    }
    .email-wrapper {
      width: 100%;
      background-color: #f4f4f5;
      padding: 40px 0;
    }
    .email-content {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }
    .email-header {
      background-color: ${brandColor};
      padding: 40px 30px;
      text-align: center;
      color: #ffffff;
    }
    .email-header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .email-body {
      padding: 40px 40px;
      color: #3f3f46;
      line-height: 1.6;
      font-size: 16px;
    }
    .email-body h2 {
      margin-top: 0;
      color: #18181b;
      font-size: 22px;
      font-weight: 700;
      margin-bottom: 24px;
    }
    .email-body p {
      margin-bottom: 20px;
    }
    .button-container {
      text-align: center;
      margin: 32px 0;
    }
    .button {
      display: inline-block;
      padding: 14px 28px;
      background-color: ${brandColor};
      color: #ffffff !important;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 16px;
      transition: background-color 0.2s;
    }
    .email-footer {
      padding: 30px 40px;
      background-color: #fafafa;
      text-align: center;
      color: #a1a1aa;
      font-size: 14px;
      border-top: 1px solid #e4e4e7;
    }
    .email-footer p {
      margin: 5px 0;
    }
  </style>
</head>
<body>
  <div class="email-wrapper">
    <div class="email-content">
      <div class="email-header">
        <h1>UniTask</h1>
      </div>
      <div class="email-body">
        ${content}
      </div>
      <div class="email-footer">
        <p>&copy; ${new Date().getFullYear()} UniTask. All rights reserved.</p>
        <p>If you have any questions, please contact our support team.</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

export const getWelcomeEmailTemplate = (name) => {
  const content = `
    <h2>Welcome to UniTask, ${name}!</h2>
    <p>We're absolutely thrilled to have you on board. UniTask is designed to help you organize your assignments, track priorities, and collaborate with your study groups effectively.</p>
    <p>To get started, simply log in and explore your new dashboard.</p>
    <div class="button-container">
      <a href="http://localhost:5173/login" class="button">Go to Dashboard</a>
    </div>
    <p>If you have any questions or need assistance, our support team is always here to help.</p>
  `;
  return baseTemplate("Welcome to UniTask!", content);
};

export const getPasswordResetTemplate = (resetUrl) => {
  const content = `
    <h2>Reset Your Password</h2>
    <p>We received a request to reset the password for your UniTask account. If you made this request, please click the button below to choose a new password:</p>
    <div class="button-container">
      <a href="${resetUrl}" clicktracking="off" class="button">Reset Password</a>
    </div>
    <p>If the button doesn't work, you can copy and paste the following link into your browser:</p>
    <p style="word-break: break-all; color: ${brandColor}; background-color: #f4f4f5; padding: 12px; border-radius: 6px; font-size: 14px;">${resetUrl}</p>
    <p>If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.</p>
  `;
  return baseTemplate("Reset Your Password", content);
};

export const getPasswordResetSuccessTemplate = (name) => {
  const content = `
    <h2>Password Reset Successful</h2>
    <p>Hi ${name},</p>
    <p>Your UniTask password has been successfully updated. You can now use your new password to log in to your account.</p>
    <div class="button-container">
      <a href="http://localhost:5173/login" class="button">Log In Now</a>
    </div>
    <p>If you did not request this change, please contact our support team immediately to secure your account.</p>
  `;
  return baseTemplate("Your Password Has Been Reset", content);
};
