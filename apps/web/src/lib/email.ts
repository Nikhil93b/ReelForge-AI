import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailConfig {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(config: EmailConfig): Promise<boolean> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('RESEND_API_KEY not configured, skipping email send');
      return false;
    }

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || 'noreply@reelforge.ai',
      to: config.to,
      subject: config.subject,
      html: config.html,
    });

    return true;
  } catch (error) {
    console.error('Failed to send email:', error);
    return false;
  }
}

export async function sendSynthesisCompletionEmail(
  userEmail: string,
  projectName: string,
  reelUrl: string
): Promise<boolean> {
  const subject = `Your Reel "${projectName}" is Ready!`;
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Reel is Ready</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px 10px 0 0;
            text-align: center;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 20px;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            color: #666;
            font-size: 12px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>🎬 Your Reel is Ready!</h1>
        </div>
        <div class="content">
          <p>Great news! Your reel <strong>"${projectName}"</strong> has been successfully generated.</p>
          <p>Our AI has analyzed your audio and video clips, selected the best shots, and synchronized everything to the beat.</p>
          <p>You can now download your reel or share it directly to social media.</p>
          <a href="${reelUrl}" class="button">Download Your Reel</a>
        </div>
        <div class="footer">
          <p>Powered by ReelForge AI</p>
          <p>You received this email because you used ReelForge AI to create a reel.</p>
        </div>
      </body>
    </html>
  `;

  return sendEmail({ to: userEmail, subject, html });
}

export async function sendSynthesisFailedEmail(
  userEmail: string,
  projectName: string,
  errorMessage: string
): Promise<boolean> {
  const subject = `Reel Generation Failed: ${projectName}`;
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Reel Generation Failed</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: #dc3545;
            color: white;
            padding: 30px;
            border-radius: 10px 10px 0 0;
            text-align: center;
          }
          .content {
            background: #f9f9f9;
            padding: 30px;
            border-radius: 0 0 10px 10px;
          }
          .button {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 20px;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>⚠️ Reel Generation Failed</h1>
        </div>
        <div class="content">
          <p>We're sorry, but there was an issue generating your reel <strong>"${projectName}"</strong>.</p>
          <p><strong>Error:</strong> ${errorMessage}</p>
          <p>Your credits have been refunded. Please try again or contact support if the issue persists.</p>
          <a href="/dashboard/projects/new" class="button">Try Again</a>
        </div>
      </body>
    </html>
  `;

  return sendEmail({ to: userEmail, subject, html });
}
