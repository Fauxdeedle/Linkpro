const express = require('express');
const {
  getFluteConfig,
  createCheckoutSession,
  getCheckoutSession,
  getCheckoutErrorStatus,
  publicCheckoutResult,
} = require('../../lib/checkout');

const router = express.Router();

router.get('/flute-config', (_req, res) => {
  const result = getFluteConfig();
  if (result.error) {
    return res.status(result.status).json({
      error: result.error,
      configured: false,
      eldoaClass: result.eldoaClass,
    });
  }
  res.json({ configured: result.configured, eldoaClass: result.eldoaClass });
});

router.post('/create-checkout-session', async (req, res) => {
  try {
    const result = await createCheckoutSession(
      req.body.productId,
      req.body.customerEmail,
      {
        classDate: req.body.classDate,
        name: req.body.name,
        phone: req.body.phone,
      }
    );
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    res.json({
      sessionId: result.sessionId,
      checkoutUrl: result.checkoutUrl,
      productName: result.productName,
    });
  } catch (err) {
    console.error('Checkout session error:', err.message);
    res.status(getCheckoutErrorStatus(err)).json({ error: err.message });
  }
});

router.get('/checkout-session/:sessionId', async (req, res) => {
  try {
    const result = await getCheckoutSession(req.params.sessionId);
    if (result.error) {
      return res.status(result.status).json({ error: result.error });
    }
    if (result.accessCookie) {
      res.setHeader('Set-Cookie', result.accessCookie);
    }
    res.json(publicCheckoutResult(result));
  } catch (err) {
    console.error('Session lookup error:', err.message);
    res.status(getCheckoutErrorStatus(err)).json({ error: err.message });
  }
});

module.exports = router;
