// testEmail.js
require('dotenv').config();
const { sendEmail } = require('./utils/emailService');

(async () => {
  await sendEmail('treasures0100@gmail.com', 'SwiftRider Test', 'This is a test email from SwiftRider 🚀');
})();
