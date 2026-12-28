const test = require('node:test');
const assert = require('node:assert/strict');

const { products, getProduct } = require('../server/config/products');
const {
  buildPaymentSessionRequest,
  formatCheckoutSession,
  getBaseUrl,
  getCheckoutErrorStatus,
  isSuccessfulTransaction,
  isValidCheckoutUrl,
} = require('../lib/checkout');

const expectedProducts = {
  'pelvis-1': 100,
  'pelvis-3': 150,
  llip: 199,
  'seminar-upper-limb': 1500,
  'seminar-lower-limb': 1500,
  'seminar-trunk-pelvis': 1425,
  'seminar-bundle': 3750,
  'retreat-shared-bunk': 1350,
  'retreat-king-single': 2350,
  'retreat-king-double': 3150,
  'eldoa-class': 30,
};

test('catalog contains every displayed checkout item at its advertised price', () => {
  assert.equal(Object.keys(products).length, 11);

  for (const [id, amount] of Object.entries(expectedProducts)) {
    assert.equal(getProduct(id)?.amount, amount, id);
  }

  assert.equal(
    getProduct('seminar-trunk-pelvis').name,
    'Fascia Normalization and 2TLS: Trunk and Pelvis'
  );
  assert.equal(getProduct('seminar-trunk-pelvis').successUrl, '/seminar-trunk-pelvis.html');
  assert.equal(products['seminar-bundle'].successUrl, '/live-events');
  assert.equal(getProduct('seminar-bundle').successUrl, '/live-events');
  assert.equal(getProduct('eldoa-class').name, 'ELDOA Group Class');
  assert.equal(getProduct('eldoa-class').successUrl, '/classes');
});

test('hosted session payload uses a trusted product and documented fields', () => {
  const originalBaseUrl = process.env.BASE_URL;
  process.env.BASE_URL = 'https://linkprosport.com/some/path';

  try {
    const payload = buildPaymentSessionRequest(
      getProduct('seminar-bundle'),
      'Buyer@Example.com'
    );

    assert.equal(payload.amount, 3750);
    assert.equal(
      payload.returnUrl,
      'https://linkprosport.com/checkout-success.html?session_id={{paymentSessionId}}'
    );
    assert.deepEqual(payload.paymentMethodTypes, ['card']);
    assert.deepEqual(payload.metadata, {
      productId: 'seminar-bundle',
      customerEmail: 'buyer@example.com',
    });
    assert.match(payload.referenceId, /^seminar-bundle-\d+$/);
  } finally {
    if (originalBaseUrl === undefined) {
      delete process.env.BASE_URL;
    } else {
      process.env.BASE_URL = originalBaseUrl;
    }
  }
});

test('Vercel deployment URL supplies the checkout origin automatically', () => {
  const originalBaseUrl = process.env.BASE_URL;
  const originalVercelUrl = process.env.VERCEL_URL;
  delete process.env.BASE_URL;
  process.env.VERCEL_URL = 'linkpro-git-checkout-team.vercel.app';

  try {
    assert.equal(
      getBaseUrl(),
      'https://linkpro-git-checkout-team.vercel.app'
    );
  } finally {
    if (originalBaseUrl === undefined) {
      delete process.env.BASE_URL;
    } else {
      process.env.BASE_URL = originalBaseUrl;
    }
    if (originalVercelUrl === undefined) {
      delete process.env.VERCEL_URL;
    } else {
      process.env.VERCEL_URL = originalVercelUrl;
    }
  }
});

test('Flute API hosts cannot be used as the customer return origin', () => {
  const originalBaseUrl = process.env.BASE_URL;
  const originalVercelUrl = process.env.VERCEL_URL;
  process.env.BASE_URL = 'https://sandbox.api.flute.com';
  process.env.VERCEL_URL = 'linkpro-mu.vercel.app';

  try {
    assert.equal(getBaseUrl(), 'https://linkpro-mu.vercel.app');
  } finally {
    if (originalBaseUrl === undefined) {
      delete process.env.BASE_URL;
    } else {
      process.env.BASE_URL = originalBaseUrl;
    }
    if (originalVercelUrl === undefined) {
      delete process.env.VERCEL_URL;
    } else {
      process.env.VERCEL_URL = originalVercelUrl;
    }
  }
});

test('checkout URL validation requires HTTPS', () => {
  assert.equal(
    isValidCheckoutUrl('https://public.flute.com/checkout/session-id'),
    true
  );
  assert.equal(
    isValidCheckoutUrl('http://public.flute.com/checkout/session-id'),
    false
  );
  assert.equal(
    isValidCheckoutUrl('https://public.flute.com.evil.test/checkout/session-id'),
    false
  );
  assert.equal(isValidCheckoutUrl('not a url'), false);
});

test('verification accepts only documented successful transaction states', () => {
  for (const status of [
    'Authorized',
    'Captured',
    'Settled',
    'Scheduled',
    'InProgress',
    'Cleared',
  ]) {
    assert.equal(
      isSuccessfulTransaction({
        status: 'Completed',
        transactionDetails: { status },
      }),
      true,
      status
    );
  }

  for (const status of [
    'Declined',
    'Failed',
    'Voided',
    'Cancelled',
    'ChargedBack',
    'Held',
    'HeldByProcessor',
  ]) {
    assert.equal(
      isSuccessfulTransaction({
        status: 'Completed',
        transactionDetails: { status },
      }),
      false,
      status
    );
  }
  assert.equal(
    isSuccessfulTransaction({
      status: 'Completed',
      transactionDetails: { status: 'PartiallyAuthorized' },
    }),
    false
  );
  assert.equal(
    isSuccessfulTransaction({
      status: 'Created',
      transactionDetails: { status: 'Captured' },
    }),
    false
  );
});

test('verification rejects an approved status when the charged amount is wrong', () => {
  assert.equal(
    isSuccessfulTransaction(
      {
        status: 'Completed',
        transactionDetails: {
          status: 'Captured',
          transactionReceipt: { amount: 50 },
        },
      },
      100
    ),
    false
  );
  assert.equal(
    isSuccessfulTransaction(
      {
        status: 'Completed',
        transactionDetails: {
          status: 'Captured',
          transactionReceipt: { amount: '100.00' },
        },
      },
      100
    ),
    true
  );
});

test('verification resolves product metadata and terminal failures', () => {
  const paid = formatCheckoutSession({
    status: 'Completed',
    metadata: { productId: 'retreat-king-single' },
    transactionDetails: { status: 'Captured' },
  });
  assert.equal(paid.status, 'paid');
  assert.equal(paid.productId, 'retreat-king-single');
  assert.equal(paid.successUrl, '/nicolette-david-retreat.html');

  const failed = formatCheckoutSession({
    status: 'Completed',
    referenceId: 'seminar-lower-limb-123',
    transactionDetails: { status: 'Declined' },
  });
  assert.equal(failed.status, 'failed');
  assert.equal(failed.productId, 'seminar-lower-limb');
  assert.equal(
    failed.retryUrl,
    '/checkout.html?product=seminar-lower-limb'
  );

  const classRetry = formatCheckoutSession({
    status: 'Cancelled',
    metadata: { productId: 'eldoa-class', classDate: '2027-01-05' },
  });
  assert.equal(classRetry.retryUrl, '/classes#signup');
  assert.equal(classRetry.successUrl, '/classes');
  assert.equal(classRetry.classWhen, '2027-01-05 9:00 AM');

  assert.equal(
    formatCheckoutSession({ status: 'Cancelled' }).status,
    'cancelled'
  );
  assert.equal(formatCheckoutSession({ status: 'Expired' }).status, 'expired');
  assert.equal(formatCheckoutSession({ status: 'Failed' }).status, 'failed');
  assert.equal(formatCheckoutSession({ status: 'Created' }).status, 'created');
});

test('upstream failures map to useful public HTTP statuses', () => {
  assert.equal(getCheckoutErrorStatus({ status: 400 }), 400);
  assert.equal(getCheckoutErrorStatus({ status: 404 }), 404);
  assert.equal(getCheckoutErrorStatus({ status: 429 }), 503);
  assert.equal(getCheckoutErrorStatus({ status: 503 }), 503);
  assert.equal(getCheckoutErrorStatus({ status: 401 }), 502);
  assert.equal(getCheckoutErrorStatus(new Error('network')), 502);
});
