// utils/emailService.js
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

/**
 * Send an email using SendGrid
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} text - Plain text message
 */
exports.sendEmail = async (to, subject, text) => {
  try {
    const msg = {
      to,
      from: process.env.FROM_EMAIL || 'sanij667@gmail.com',
      subject,
      text,
    };
    await sgMail.send(msg);
    console.log(`📧 Email sent to ${to}: ${subject}`);
  } catch (err) {
    console.error('❌ SendGrid error:', err.response?.body || err.message);
  }
};
