const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const {
  HEADERS,
  SEND_ERROR,
  pacificTimestamp,
  submitSmallGroupInterest,
} = require('../lib/small-group-interest');

const SHEET_KEY = crypto
  .generateKeyPairSync('rsa', { modulusLength: 2048 })
  .privateKey.export({ type: 'pkcs8', format: 'pem' });

const ENV_KEYS = [
  'RESEND_API_KEY',
  'ACCESS_EMAIL_FROM',
  'SURVEY_NOTIFY_EMAIL',
  'GOOGLE_SHEETS_SPREADSHEET_ID',
  'GOOGLE_SHEETS_TAB',
  'GOOGLE_SERVICE_ACCOUNT_EMAIL',
  'GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY',
  'SMALL_GROUP_SHEET_TAB',
];

function sheetEnv(overrides = {}) {
  return {
    RESEND_API_KEY: 're_test_key',
    ACCESS_EMAIL_FROM: 'LINK Pro <access@example.com>',
    SURVEY_NOTIFY_EMAIL: 'concierge@example.com',
    GOOGLE_SHEETS_SPREADSHEET_ID: 'sheet123',
    GOOGLE_SHEETS_TAB: 'Purchases',
    GOOGLE_SERVICE_ACCOUNT_EMAIL: 'sheets@example.iam.gserviceaccount.com',
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: SHEET_KEY.replace(/\n/g, '\\n'),
    ...overrides,
  };
}

function validBody(overrides = {}) {
  return {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '(949) 555-0100',
    group: 'womens',
    time: '7-8am',
    company: '',
    ...overrides,
  };
}

function createFetch({ rows = [HEADERS], missingTab = false, sheetStatus = 200, emailOk = true } = {}) {
  const calls = [];
  const state = { rows: rows.map((row) => [...row]), created: false };

  async function fetchImpl(url, options = {}) {
    const href = String(url);
    const method = options.method || 'GET';
    calls.push({ href, method, options });

    if (href.includes('oauth2.googleapis.com/token')) {
      return { ok: true, status: 200, text: async () => JSON.stringify({ access_token: 'token' }) };
    }

    if (href.includes('api.resend.com')) {
      return { ok: emailOk, status: emailOk ? 200 : 500 };
    }

    if (sheetStatus !== 200 && !href.includes(':batchUpdate')) {
      return {
        ok: false,
        status: sheetStatus,
        text: async () => JSON.stringify({ error: { message: 'sheet unavailable' } }),
      };
    }

    if (method === 'GET' && href.includes('/values/')) {
      if (missingTab && !state.created) {
        return {
          ok: false,
          status: 400,
          text: async () =>
            JSON.stringify({
              error: { message: "Unable to parse range: 'Small Group Training'!A:F" },
            }),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ values: state.rows.map((row) => [...row]) }),
      };
    }

    if (method === 'POST' && href.includes(':batchUpdate')) {
      state.created = true;
      state.rows = [];
      return { ok: true, status: 200, text: async () => JSON.stringify({}) };
    }

    if (method === 'PUT' && href.includes('/values/')) {
      state.rows = JSON.parse(options.body).values.map((row) => [...row]);
      return { ok: true, status: 200, text: async () => JSON.stringify({ updatedRows: state.rows.length }) };
    }

    if (method === 'POST' && href.includes(':append')) {
      state.rows.push(JSON.parse(options.body).values[0]);
      return { ok: true, status: 200, text: async () => JSON.stringify({ updates: { updatedRows: 1 } }) };
    }

    throw new Error(`unexpected request ${method} ${href}`);
  }

  return { fetchImpl, calls, state };
}

const now = () => new Date('2026-12-15T02:48:00.000Z');

test('small-group signup rejects missing and invalid fields', async () => {
  const missingName = await submitSmallGroupInterest(validBody({ name: '  ' }), {
    fetchImpl: async () => {
      throw new Error('should not send');
    },
  });
  assert.equal(missingName.status, 400);
  assert.equal(missingName.body.error, 'Name is required.');

  const badEmail = await submitSmallGroupInterest(validBody({ email: 'not-an-email' }));
  assert.equal(badEmail.status, 400);
  assert.equal(badEmail.body.error, 'A valid email is required.');

  const badPhone = await submitSmallGroupInterest(validBody({ phone: '555' }));
  assert.equal(badPhone.status, 400);
  assert.equal(badPhone.body.error, 'A valid phone number is required.');

  const badGroup = await submitSmallGroupInterest(validBody({ group: 'mixed' }));
  assert.equal(badGroup.status, 400);
  assert.equal(badGroup.body.error, "Choose a men's or women's group.");

  const badTime = await submitSmallGroupInterest(validBody({ time: 'noon' }));
  assert.equal(badTime.status, 400);
  assert.equal(badTime.body.error, 'Choose a preferred time.');
});

test('small-group signup ignores a filled honeypot', async () => {
  let called = false;
  const result = await submitSmallGroupInterest(validBody({ company: 'Acme Bots' }), {
    env: sheetEnv(),
    fetchImpl: async () => {
      called = true;
      return { ok: true, status: 200, text: async () => '{}' };
    },
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { ok: true });
  assert.equal(called, false);
});

test('small-group signup appends a row and emails the concierge', async () => {
  const sheet = createFetch();
  const result = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv(),
    fetchImpl: sheet.fetchImpl,
    now,
  });

  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { ok: true });
  assert.equal(sheet.state.rows.length, 2);
  assert.deepEqual(sheet.state.rows[1], [
    pacificTimestamp(now()),
    'Ada Lovelace',
    'ada@example.com',
    '(949) 555-0100',
    "Women's group",
    '7–8am',
  ]);
  assert.match(sheet.state.rows[1][0], /Dec 14, 2026, 6:48 PM/);

  const email = sheet.calls.find((call) => call.href.includes('api.resend.com'));
  const body = JSON.parse(email.options.body);
  assert.equal(email.options.headers.Authorization, 'Bearer re_test_key');
  assert.equal(body.from, 'LINK Pro <access@example.com>');
  assert.equal(body.to, 'concierge@example.com');
  assert.equal(body.reply_to, 'ada@example.com');
  assert.equal(body.subject, 'Small-group training signup — Ada Lovelace');
  assert.match(body.text, /Name: Ada Lovelace/);
  assert.match(body.text, /Email: ada@example.com/);
  assert.match(body.text, /Phone: \(949\) 555-0100/);
  assert.match(body.text, /Group: Women's group/);
  assert.match(body.text, /Preferred time: 7–8am/);
  assert.equal(sheet.calls.some((call) => call.href.includes(':batchUpdate')), false);
});

test('small-group signup creates the tab and header row on first use', async () => {
  const sheet = createFetch({ rows: [], missingTab: true });
  const result = await submitSmallGroupInterest(validBody({ group: 'mens', time: '6-7pm' }), {
    env: sheetEnv(),
    fetchImpl: sheet.fetchImpl,
    now,
  });

  assert.equal(result.status, 200);
  assert.equal(sheet.calls.some((call) => call.href.includes(':batchUpdate')), true);
  assert.deepEqual(sheet.state.rows[0], HEADERS);
  assert.equal(sheet.state.rows[1][4], "Men's group");
  assert.equal(sheet.state.rows[1][5], '6–7pm');
  const update = sheet.calls.find((call) => call.method === 'PUT');
  assert.match(decodeURIComponent(update.href), /Small Group Training'!A1:F2/);
});

test('small-group signup returns 503 when the sheet or email cannot be completed', async () => {
  const unconfigured = await submitSmallGroupInterest(validBody(), {
    env: {},
    fetchImpl: async () => {
      throw new Error('should not send');
    },
  });
  assert.equal(unconfigured.status, 503);
  assert.equal(unconfigured.body.error, SEND_ERROR);

  const purchasesTab = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv({ SMALL_GROUP_SHEET_TAB: 'Purchases' }),
    fetchImpl: async () => {
      throw new Error('should not send');
    },
  });
  assert.equal(purchasesTab.status, 503);

  const sheetDown = createFetch({ sheetStatus: 500 });
  const sheetFailed = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv(),
    fetchImpl: sheetDown.fetchImpl,
    now,
  });
  assert.equal(sheetFailed.status, 503);
  assert.equal(sheetDown.calls.some((call) => call.href.includes('api.resend.com')), false);

  const badHeaders = createFetch({ rows: [['When', 'Who']] });
  const headerFailed = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv(),
    fetchImpl: badHeaders.fetchImpl,
    now,
  });
  assert.equal(headerFailed.status, 503);
  assert.equal(badHeaders.state.rows.length, 1);
  assert.equal(badHeaders.calls.some((call) => call.href.includes('api.resend.com')), false);

  const emailDown = createFetch({ emailOk: false });
  const emailFailed = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv(),
    fetchImpl: emailDown.fetchImpl,
    now,
  });
  assert.equal(emailFailed.status, 503);
  assert.equal(emailDown.state.rows.length, 2);

  const noMail = createFetch();
  const missingMail = await submitSmallGroupInterest(validBody(), {
    env: sheetEnv({ SURVEY_NOTIFY_EMAIL: '' }),
    fetchImpl: noMail.fetchImpl,
    now,
  });
  assert.equal(missingMail.status, 503);
  assert.equal(noMail.calls.length, 0);
});
