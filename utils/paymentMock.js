// mock a payment gateway flow
exports.charge = async ({ amount, customerId, deliveryId }) => {
  await new Promise(r => setTimeout(r, 500));
  const ok = Math.random() > 0.05;
  return {
    status: ok ? 'success' : 'failed',
    providerRef: 'MOCK_' + Date.now()
  };
};
