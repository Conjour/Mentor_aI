interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  const sendGridApiKey = process.env.SENDGRID_API_KEY;
  
  if (!sendGridApiKey) {
    console.warn("SENDGRID_API_KEY not configured. Email not sent to:", options.to);
    return false;
  }

  try {
    const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${sendGridApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: options.to }],
            subject: options.subject,
          },
        ],
        from: {
          email: process.env.SENDGRID_FROM_EMAIL || "noreply@nutritionmentor.replit.app",
          name: "MentoraI",
        },
        content: [
          {
            type: "text/html",
            value: options.html,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("SendGrid error:", response.status, errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send email:", error);
    return false;
  }
}

export function generateVerificationEmail(username: string, verificationToken: string, domain: string): string {
  const verificationUrl = `https://${domain}/verify-email?token=${verificationToken}`;
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Email - MentoraI</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          line-height: 1.6;
          color: #333;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background: linear-gradient(135deg, #14b8a6 0%, #a855f7 100%);
          padding: 30px;
          text-align: center;
          border-radius: 8px 8px 0 0;
        }
        .header h1 {
          color: white;
          margin: 0;
          font-size: 28px;
        }
        .content {
          background: #ffffff;
          padding: 30px;
          border: 1px solid #e5e7eb;
          border-top: none;
        }
        .button {
          display: inline-block;
          background: #14b8a6;
          color: white !important;
          padding: 14px 30px;
          text-decoration: none;
          border-radius: 6px;
          font-weight: 600;
          margin: 20px 0;
        }
        .button:hover {
          background: #0d9488;
        }
        .footer {
          background: #f9fafb;
          padding: 20px;
          text-align: center;
          border-radius: 0 0 8px 8px;
          border: 1px solid #e5e7eb;
          border-top: none;
          font-size: 14px;
          color: #6b7280;
        }
        .verification-link {
          background: #f3f4f6;
          padding: 12px;
          border-radius: 4px;
          word-break: break-all;
          font-size: 12px;
          color: #6b7280;
          margin-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>✨ Welcome to MentoraI!</h1>
      </div>
      <div class="content">
        <h2>Hi ${username}!</h2>
        <p>Thank you for signing up for MentoraI, your AI-powered holistic wellness companion.</p>
        <p>To get started, please verify your email address by clicking the button below:</p>
        <div style="text-align: center;">
          <a href="${verificationUrl}" class="button">Verify Email Address</a>
        </div>
        <p>This verification link will help us ensure the security of your account and enable all features of the platform.</p>
        <p>If you didn't create an account with MentoraI, you can safely ignore this email.</p>
        <div class="verification-link">
          <strong>Or copy and paste this link:</strong><br>
          ${verificationUrl}
        </div>
      </div>
      <div class="footer">
        <p>This email was sent by MentoraI<br>
        If you have any questions, please contact support.</p>
        <p style="margin-top: 10px; font-size: 12px;">
          © ${new Date().getFullYear()} MentoraI. All rights reserved.
        </p>
      </div>
    </body>
    </html>
  `;
}

export async function sendVerificationEmail(
  email: string,
  username: string,
  verificationToken: string,
  domain: string
): Promise<boolean> {
  const html = generateVerificationEmail(username, verificationToken, domain);
  
  return await sendEmail({
    to: email,
    subject: "Verify your email - MentoraI",
    html,
  });
}
