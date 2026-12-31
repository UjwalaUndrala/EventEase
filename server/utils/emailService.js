const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.warn('[Email] Credentials not configured. Email skipped.');
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: `"EventEase" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });

    console.log(`[Email] Sent successfully to ${to}`);
    return true;
  } catch (error) {
    console.error('[Email] Failed:', error.message);
    return false;
  }
};

module.exports = sendEmail;