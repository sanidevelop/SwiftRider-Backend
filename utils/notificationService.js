// utils/notificationService.js
module.exports = {
  sendEmail: (to, subject, message) => {
    console.log(`📧 Email sent to ${to} | Subject: ${subject} | Message: ${message}`);
  },

  sendSMS: (to, message) => {
    console.log(`📱 SMS sent to ${to} | Message: ${message}`);
  },

  notifyUser: (user, subject, message) => {
    if (!user) return;
    if (user.email) {
      module.exports.sendEmail(user.email, subject, message);
    }
    if (user.phone) {
      module.exports.sendSMS(user.phone, message);
    }
  }
};
