// utils/notificationService.js
const emailService = require('./emailService');

module.exports = {
  // Actually send email (with SendGrid + console log)
  sendEmail: async (to, subject, message) => {
    try {
      if (!to) return;
      console.log(`📧 Attempting to send email to ${to} | Subject: ${subject}`);
      await emailService.sendEmail(to, subject, message);
      console.log(`✅ Email sent successfully to ${to}`);
    } catch (err) {
      console.error(`❌ Failed to send email to ${to}:`, err.message);
    }
  },

  // Mock SMS for debugging
  sendSMS: (to, message) => {
    console.log(`📱 SMS sent to ${to} | Message: ${message}`);
  },

  // Unified notification function (email + SMS)
  notifyUser: async (user, subject, message) => {
    try {
      if (!user) return;

      if (user.email) {
        await module.exports.sendEmail(user.email, subject, message);
      }

      if (user.phone) {
        module.exports.sendSMS(user.phone, message);
      }
    } catch (err) {
      console.error('❌ Notification error:', err.message);
    }
  }
};
