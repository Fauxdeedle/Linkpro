const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const {
  availableClassDates,
  parseClassSignup,
  publicClassConfig,
} = require('../lib/eldoa-class');
const { HEADERS: ROSTER_HEADERS, recordEldoaRoster } = require('../lib/eldoa-roster');
const { paymentRecord } = require('../lib/purchase-sheet');
const { buildPaymentSessionRequest, createCheckoutSession, getFluteConfig } = require('../lib/checkout');
const { notifyLiveEventRegistration } = require('../lib/registration-email');

const SHEET_KEY = crypto
  .generateKeyPairSync('rsa', { modulusLength: 2048 })
  .privateKey.export({ type: 'pkcs8', format: 'pem' });

function sheetEnv(overrides = {}) {
  return {
    GOOGLE_SHEETS_SPREADSHEET_ID: 'sheet123',
    GOOGLE_SHEETS_TAB: 'Purchases',
    GOOGLE_SERVICE_ACCOUNT_EMAIL: 'sheets@example.iam.gserviceaccount.com',
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: SHEET_KEY.replace(/\n/g, '\\n'),
    ...overrides,
  };
}

test('the date picker lists the next four Pacific Tuesdays and drops today after 9:00 AM', () => {
  const monday = new Date('2026-12-28T20:00:00.000Z');
  assert.deepEqual(availableClassDates(monday), [
    '2026-12-29',
    '2027-01-05',
    '2027-01-12',
    '2027-01-19',
  ]);

  const tuesdayMorning = new Date('2026-12-29T16:30:00.000Z');
  assert.equal(availableClassDates(tuesdayMorning)[0], '2026-12-29');

  const tuesdayAfterStart = new Date('2026-12-29T17:00:00.000Z');
  assert.deepEqual(availableClassDates(tuesdayAfterStart), [
    '2027-01-05',
    '2027-01-12',
    '2027-01-19',
    '2027-01-26',
  ]);
});

test('class signup requires a listed Tuesday and validates phone only when entered', () => {
  const now = new Date('2026-12-28T20:00:00.000Z');
  assert.equal(parseClassSignup({}, now).error, 'Choose one of the available Tuesday classes.');
  assert.equal(
    parseClassSignup({ classDate: '2026-12-30' }, now).error,
    'Choose one of the available Tuesday classes.'
  );
  assert.deepEqual(parseClassSignup({ classDate: '2027-01-05' }, now).value, {
    classDate: '2027-01-05',
    name: '',
    phone: '',
  });
  assert.equal(
    parseClassSignup({ classDate: '2027-01-05', phone: '123' }, now).error,
    'Enter a valid phone number, or leave it blank.'
  );
  assert.deepEqual(
    parseClassSignup(
      { classDate: '2027-01-05', name: ' Ada Lovelace ', phone: '(949) 555-0100' },
      now
    ).value,
    {
      classDate: '2027-01-05',
      name: 'Ada Lovelace',
      phone: '(949) 555-0100',
    }
  );
});

test('the class price override accepts only whole dollars', () => {
  const productsPath = require.resolve('../server/config/products');
  const original = process.env.FLUTE_AMOUNT_ELDOA_CLASS;
  try {
    process.env.FLUTE_AMOUNT_ELDOA_CLASS = '45';
    delete require.cache[productsPath];
    assert.equal(require('../server/config/products').getProduct('eldoa-class').amount, 45);

    process.env.FLUTE_AMOUNT_ELDOA_CLASS = '30.5';
    delete require.cache[productsPath];
    assert.equal(require('../server/config/products').getProduct('eldoa-class').amount, 30);
  } finally {
    if (original === undefined) delete process.env.FLUTE_AMOUNT_ELDOA_CLASS;
    else process.env.FLUTE_AMOUNT_ELDOA_CLASS = original;
    delete require.cache[productsPath];
    require('../server/config/products');
  }
});

test('flute-config exposes the live class price and dates', () => {
  const config = publicClassConfig(30, new Date('2026-12-28T20:00:00.000Z'));
  assert.equal(config.productId, 'eldoa-class');
  assert.equal(config.amount, 30);
  assert.equal(config.dates.length, 4);
  assert.equal(config.dates[0].when, '2026-12-29 9:00 AM');
  const live = getFluteConfig();
  assert.equal(live.eldoaClass.productId, 'eldoa-class');
  assert.equal(Number.isInteger(live.eldoaClass.amount), true);
});

test('checkout stores the class date and optional contact fields in metadata', () => {
  const originalBaseUrl = process.env.BASE_URL;
  process.env.BASE_URL = 'https://linkprosport.com';
  try {
    const payload = buildPaymentSessionRequest(
      { id: 'eldoa-class', amount: 30 },
      'Buyer@Example.com',
      { classDate: '2027-01-05', name: 'Ada Lovelace', phone: '(949) 555-0100' }
    );
    assert.deepEqual(payload.metadata, {
      productId: 'eldoa-class',
      customerEmail: 'buyer@example.com',
      classDate: '2027-01-05',
      customerName: 'Ada Lovelace',
      customerPhone: '(949) 555-0100',
    });
  } finally {
    if (originalBaseUrl === undefined) delete process.env.BASE_URL;
    else process.env.BASE_URL = originalBaseUrl;
  }
});

test('class checkout refuses a missing date before talking to Flute', async () => {
  const result = await createCheckoutSession('eldoa-class', 'buyer@example.com', {});
  assert.equal(result.status, 400);
  assert.equal(result.error, 'Choose one of the available Tuesday classes.');
});

test('a paid class appends the date to the purchase product cell', () => {
  const record = paymentRecord({
    email: 'Buyer@Example.com',
    productId: 'eldoa-class',
    sessionId: 'ps_class',
    classDate: '2027-01-05',
    paidAt: '2026-12-28T20:00:00.000Z',
  });
  assert.equal(record.product, 'ELDOA Group Class, 2027-01-05 9:00 AM');
  assert.equal(record.productId, 'eldoa-class');
  assert.equal(record.amount, 30);
});

function createRosterSheet({ rows = [ROSTER_HEADERS], missingTab = false } = {}) {
  const state = { rows: rows.map((row) => [...row]), created: false };
  async function fetchImpl(url, options = {}) {
    const href = String(url);
    const method = options.method || 'GET';
    if (href.includes('oauth2.googleapis.com/token')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ access_token: 'token' }) };
    }
    if (href.includes(':batchUpdate')) {
      state.created = true;
      state.rows = [];
      return { ok: true, status: 200, text: async () => JSON.stringify({}) };
    }
    const decoded = decodeURIComponent(href);
    if (method === 'GET' && href.includes('/values/')) {
      if (missingTab && !state.created) {
        return {
          ok: false,
          status: 400,
          text: async () => JSON.stringify({ error: { message: 'Unable to parse range' } }),
        };
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({ values: state.rows }) };
    }
    if (method === 'PUT') {
      const values = JSON.parse(options.body).values;
      if (decoded.includes('!A1:F2')) {
        state.rows = values.map((row) => [...row]);
      } else {
        const match = decoded.match(/!A(\d+):F\1/);
        state.rows[Number(match[1]) - 1] = values[0];
      }
      return { ok: true, status: 200, text: async () => JSON.stringify({}) };
    }
    if (href.includes(':append')) {
      state.rows.push(JSON.parse(options.body).values[0]);
      return { ok: true, status: 200, text: async () => JSON.stringify({}) };
    }
    throw new Error(`unexpected request ${method} ${href}`);
  }
  return { fetchImpl, state };
}

test('the class roster upserts by session id and can create its tab', async () => {
  const sheet = createRosterSheet({ missingTab: true, rows: [] });
  const env = sheetEnv();
  const now = () => new Date('2026-12-28T20:00:00.000Z');
  const purchase = {
    email: 'Buyer@Example.com',
    productId: 'eldoa-class',
    sessionId: 'ps_class',
    classDate: '2027-01-05',
    name: 'Ada Lovelace',
    phone: '(949) 555-0100',
  };

  assert.deepEqual(
    await recordEldoaRoster(purchase, { fetchImpl: sheet.fetchImpl, env, now }),
    { recorded: true, action: 'append' }
  );
  assert.deepEqual(sheet.state.rows[0], ROSTER_HEADERS);
  assert.deepEqual(sheet.state.rows[1].slice(1), [
    '2027-01-05 9:00 AM',
    'buyer@example.com',
    'Ada Lovelace',
    '(949) 555-0100',
    'ps_class',
  ]);

  assert.deepEqual(
    await recordEldoaRoster(
      { ...purchase, name: 'Ada L.' },
      { fetchImpl: sheet.fetchImpl, env, now }
    ),
    { recorded: true, action: 'update' }
  );
  assert.equal(sheet.state.rows.length, 2);
  assert.equal(sheet.state.rows[1][3], 'Ada L.');
});

test('the concierge email includes the class date and any contact details', async () => {
  const emails = [];
  const env = {
    RESEND_API_KEY: 're_test_key',
    ACCESS_EMAIL_FROM: 'LINK Pro <access@example.com>',
    EVENT_NOTIFY_EMAIL: 'events@example.com',
  };
  const result = await notifyLiveEventRegistration(
    {
      email: 'buyer@example.com',
      productId: 'eldoa-class',
      sessionId: 'ps_class',
      classDate: '2027-01-05',
      name: 'Ada Lovelace',
      phone: '(949) 555-0100',
    },
    { recorded: true, action: 'append' },
    {
      env,
      fetchImpl: async (_url, options) => {
        emails.push(JSON.parse(options.body));
        return { ok: true, status: 200, text: async () => '{}' };
      },
    }
  );
  assert.equal(result.sent, true);
  assert.equal(emails.length, 1);
  assert.match(emails[0].text, /Class date: 2027-01-05 9:00 AM/);
  assert.match(emails[0].text, /Name: Ada Lovelace/);
  assert.match(emails[0].text, /Phone: \(949\) 555-0100/);
  assert.match(emails[0].text, /Amount: \$30/);
});
