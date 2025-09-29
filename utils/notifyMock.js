// simple console/email mock. In real app swap with nodemailer or sms provider
exports.toUser = (userId, type, payload) => {
  console.log(`[Notify] user:${userId} type:${type} payload:`, payload);
};

exports.broadcastRiders = (message, data) => {
  console.log(`[Notify] broadcast to riders: ${message}`, data);
};
