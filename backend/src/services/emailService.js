const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Send welcome email to new employee
const sendWelcomeEmail = async (employeeData) => {
  const { email, firstName, lastName, password } = employeeData;

  const transporter = createTransporter();

  const mailOptions = {
    from: `"Visa Management Portal" <${process.env.EMAIL_FROM}>`,
    to: email,
    subject: 'Welcome to Visa Management Portal - Your Journey Begins!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6; 
            color: #1f2937;
            background-color: #f3f4f6;
            padding: 20px;
          }
          .email-wrapper { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background-color: #171717;
            color: white; 
            padding: 40px 30px;
            text-align: center;
            border-bottom: 3px solid #dc2626;
          }
          .header h1 { 
            font-size: 28px; 
            font-weight: 700;
            margin-bottom: 8px;
            letter-spacing: -0.5px;
          }
          .header p {
            font-size: 14px;
            opacity: 0.95;
          }
          .content { 
            padding: 40px 30px;
          }
          .greeting {
            font-size: 20px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 16px;
          }
          .intro-text {
            font-size: 15px;
            color: #4b5563;
            margin-bottom: 24px;
            line-height: 1.7;
          }
          .credentials-box { 
            background-color: #fafafa;
            border: 2px solid #e5e5e5;
            border-left: 4px solid #dc2626;
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
          }
          .credentials-box h3 {
            font-size: 16px;
            font-weight: 600;
            color: #171717;
            margin-bottom: 16px;
            display: flex;
            align-items: center;
          }
          .credentials-box h3:before {
            content: "🔐";
            margin-right: 8px;
            font-size: 20px;
          }
          .credential-item {
            background-color: #ffffff;
            padding: 12px 16px;
            border-radius: 6px;
            margin-bottom: 10px;
            border-left: 3px solid #dc2626;
          }
          .credential-item:last-child {
            margin-bottom: 0;
          }
          .credential-label {
            font-size: 12px;
            font-weight: 600;
            color: #6b7280;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 4px;
          }
          .credential-value {
            font-size: 15px;
            font-weight: 600;
            color: #111827;
            font-family: 'Courier New', monospace;
          }
          .warning-box {
            background-color: #fffbeb;
            border: 1px solid #fcd34d;
            border-radius: 8px;
            padding: 16px;
            margin: 24px 0;
            display: flex;
            align-items: start;
          }
          .warning-box:before {
            content: "⚠️";
            font-size: 20px;
            margin-right: 12px;
            flex-shrink: 0;
          }
          .warning-text {
            font-size: 14px;
            color: #92400e;
            line-height: 1.6;
          }
          .button-container {
            text-align: center;
            margin: 32px 0;
          }
          .button { 
            display: inline-block; 
            padding: 12px 24px;
            background-color: #dc2626;
            color: white !important;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.2s ease;
          }
          .button:hover {
            background-color: #b91c1c;
          }
          .steps-section {
            background-color: #f9fafb;
            border-radius: 8px;
            padding: 24px;
            margin: 24px 0;
          }
          .steps-title {
            font-size: 16px;
            font-weight: 600;
            color: #111827;
            margin-bottom: 16px;
          }
          .step-item {
            display: flex;
            align-items: start;
            margin-bottom: 12px;
          }
          .step-number {
            background-color: #171717;
            color: white;
            width: 24px;
            height: 24px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: 600;
            margin-right: 12px;
            flex-shrink: 0;
          }
          .step-text {
            font-size: 14px;
            color: #4b5563;
            line-height: 1.6;
          }
          .support-section {
            background-color: #fafafa;
            border: 1px solid #e5e5e5;
            border-radius: 8px;
            padding: 20px;
            margin: 24px 0;
            text-align: center;
          }
          .support-text {
            font-size: 14px;
            color: #525252;
            margin-bottom: 8px;
          }
          .support-email {
            font-size: 15px;
            font-weight: 600;
            color: #171717;
          }
          .footer { 
            background-color: #f9fafb;
            padding: 24px 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
          }
          .footer-text {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 8px;
          }
          .footer-copyright {
            font-size: 12px;
            color: #9ca3af;
          }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          <div class="header">
            <h1>Welcome to Visa Management Portal</h1>
            <p>Your journey to UAE starts here</p>
          </div>
          
          <div class="content">
            <div class="greeting">Hello ${firstName} ${lastName}! </div>
            
            <p class="intro-text">
              We're excited to have you onboard! Your account has been successfully created in our Visa Management Portal. 
              You can now track your visa application process, upload documents, and stay updated on every step of your journey to the UAE.
            </p>
            
            <div class="credentials-box">
              <h3>Your Login Credentials</h3>
              <div class="credential-item">
                <div class="credential-label">Email Address</div>
                <div class="credential-value">${email}</div>
              </div>
              <div class="credential-item">
                <div class="credential-label">Temporary Password</div>
                <div class="credential-value">${password}</div>
              </div>
            </div>
            
            <div class="warning-box">
              <div class="warning-text">
                <strong>Security First!</strong><br>
                Please change your password immediately after your first login to keep your account secure.
              </div>
            </div>
            
            <div class="button-container">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login/employee" class="button">
                Access Your Portal →
              </a>
            </div>
            <div class="support-section">
              <div class="support-text">Need help? Our HR team is here for you!</div>
              <div class="support-email"> Contact your HR department for assistance</div>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">This is an automated message. Please do not reply to this email.</p>
            <p class="footer-copyright">&copy; ${new Date().getFullYear()} Visa Management Portal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
Welcome to Visa Portal

Hello ${firstName} ${lastName},

Your account has been successfully created in the Visa Portal system.

Your Login Credentials:
Email: ${email}
Password: ${password}

⚠️ Important: Please change your password after your first login for security purposes.

Login URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}

If you have any questions or need assistance, please contact your HR department.

This is an automated message. Please do not reply to this email.
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Welcome email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending welcome email:', error);
    throw error;
  }
};

// Send notification email (generic)
const sendNotificationEmail = async (to, subject, message) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: `"Visa Management Portal" <${process.env.EMAIL_FROM}>`,
    to,
    subject,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6; 
            color: #1f2937;
            background-color: #f3f4f6;
            padding: 20px;
          }
          .email-wrapper { 
            max-width: 600px; 
            margin: 0 auto; 
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          }
          .header { 
            background-color: #171717;
            color: white; 
            padding: 30px;
            text-align: center;
            border-bottom: 3px solid #dc2626;
          }
          .header h2 { 
            font-size: 20px; 
            font-weight: 600;
            margin: 0;
          }
          .content { 
            padding: 30px;
            background-color: #ffffff;
          }
          .message-box {
            background-color: #fafafa;
            border-left: 4px solid #dc2626;
            border-radius: 6px;
            padding: 20px;
            margin: 20px 0;
          }
          .message-box p {
            font-size: 15px;
            color: #374151;
            line-height: 1.7;
            margin: 0;
          }
          .button-container {
            text-align: center;
            margin: 24px 0;
          }
          .button { 
            display: inline-block; 
            padding: 12px 24px;
            background-color: #dc2626;
            color: white !important;
            text-decoration: none;
            border-radius: 8px;
            font-weight: 600;
            font-size: 14px;
          }
          .button:hover {
            background-color: #b91c1c;
          }
          .footer { 
            background-color: #fafafa;
            padding: 20px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
          }
          .footer-text {
            font-size: 12px;
            color: #6b7280;
            margin-bottom: 8px;
          }
          .footer-copyright {
            font-size: 12px;
            color: #9ca3af;
          }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          <div class="header">
            <h2> Visa Management Portal</h2>
          </div>
          
          <div class="content">
            <div class="message-box">
              ${message}
            </div>
            
            <div class="button-container">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" class="button">
                View in Portal →
              </a>
            </div>
          </div>
          
          <div class="footer">
            <p class="footer-text">This is an automated notification from Visa Management Portal.</p>
            <p class="footer-copyright">&copy; ${new Date().getFullYear()} Visa Management Portal. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: message.replace(/<[^>]*>/g, ''), // Strip HTML tags for plain text
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Notification email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending notification email:', error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendNotificationEmail,
};
