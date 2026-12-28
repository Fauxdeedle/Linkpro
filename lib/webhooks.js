const { verifyWebhookSignature, FluteWebhookError } = require('@getflute/sdk');
const { grantCourse, isOnlineCourse, normalizeEmail } = require('./entitlements');
const { recordPurchaseLog } = require('./purchase-log');
const { recordPurchase } = require('./purchase-sheet');
const { notifyLiveEventRegistration } = require('./registration-email');
const { recordEldoaRoster } = require('./eldoa-roster');
const { PRODUCT_ID: ELDOA_CLASS_ID, classDetailsFromMetadata } = require('./eldoa-class');

async function processFluteWebhook(rawBody, headers, options = {}) {
  const webhookSecret = process.env.FLUTE_WEBHOOK_SECRET;

  if (!webhookSecret || webhookSecret.startsWith('whsec_...')) {
    return { error: 'Flute webhook is not configured', status: 503 };
  }

  try {
    const verified = verifyWebhookSignature({
      signatureHeader: headers['flute-webhook-signature'],
      idHeader: headers['flute-webhook-id'],
      timestampHeader: headers['flute-webhook-timestamp'],
      rawRequestBody: rawBody,
      signatureSecret: webhookSecret,
    });

    if (!verified) {
      return { error: 'Webhook signature verification failed', status: 401 };
    }
  } catch (err) {
    const message = err instanceof FluteWebhookError ? err.message : err.message;
    console.error('Webhook signature verification failed:', message);
    return { error: `Webhook Error: ${message}`, status: 400 };
  }

  let event;
  try {
    event = JSON.parse(typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8'));
  } catch (err) {
    return { error: 'Invalid webhook payload', status: 400 };
  }

  const eventType = event.type || event.eventType;
  const resource = event.data?.object || event.data;

  switch (eventType) {
    case 'payment_session.completed': {
      const email = normalizeEmail(resource?.metadata?.customerEmail);
      const productId = resource?.metadata?.productId;
      const sessionId = resource?.id || event.paymentSessionId;
      console.log('Payment complete:', {
        sessionId,
        productId,
      });
      if (email && isOnlineCourse(productId)) {
        try {
          await grantCourse(email, productId);
        } catch (err) {
          console.error('Entitlement grant failed:', err.message);
          return { error: 'Entitlement grant failed', status: 500 };
        }
      }
      if (email && productId && sessionId) {
        const classDetails = classDetailsFromMetadata(resource?.metadata);
        const purchase = {
          email,
          productId,
          sessionId,
          classDate: classDetails.classDate,
          name: classDetails.name,
          phone: classDetails.phone,
        };
        let sheetResult;
        let sheetError;
        try {
          sheetResult = await recordPurchase(purchase);
        } catch (err) {
          console.error('Purchase sheet update failed:', err.message);
          sheetError = err;
        }
        let logError;
        try {
          await recordPurchaseLog(purchase, options);
        } catch (err) {
          console.error('Purchase log update failed:', err.message);
          logError = err;
        }
        let rosterError;
        if (productId === ELDOA_CLASS_ID) {
          try {
            await recordEldoaRoster(purchase, options);
          } catch (err) {
            console.error('ELDOA class roster update failed:', err.message);
            rosterError = err;
          }
        }
        if (!sheetError) {
          await notifyLiveEventRegistration(purchase, sheetResult, { fromWebhook: true });
        }
        if (sheetError) return { error: 'Purchase sheet update failed', status: 500 };
        if (logError) return { error: 'Purchase log update failed', status: 500 };
        if (rosterError) return { error: 'ELDOA class roster update failed', status: 500 };
      }
      break;
    }
    case 'transaction.card.authorized':
    case 'transaction.card.captured':
    case 'transaction.card.declined':
    case 'transaction.card.failed': {
      console.log('Card transaction update:', {
        eventType,
        transactionId: resource?.id,
      });
      break;
    }
    default:
      console.log(`Unhandled Flute event: ${eventType}`);
  }

  return { received: true };
}

module.exports = { processFluteWebhook };
