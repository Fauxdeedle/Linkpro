const {
  createCheckoutSession,
  getCheckoutErrorStatus,
} = require('../lib/checkout');
const { readJsonBody } = require('../lib/body');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { productId, customerEmail, classDate, name, phone } = readJsonBody(req);
    const result = await createCheckoutSession(productId, customerEmail, {
      classDate,
      name,
      phone,
    });

    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }

    return res.status(200).json({
      sessionId: result.sessionId,
      checkoutUrl: result.checkoutUrl,
      productName: result.productName,
    });
  } catch (err) {
    console.error('Checkout session error:', err.message);
    return res
      .status(getCheckoutErrorStatus(err))
      .json({ error: err.message });
  }
};
