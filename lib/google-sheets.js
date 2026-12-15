const crypto = require('node:crypto');

const SHEETS_SCOPE = 'https://www.googleapis.com/auth/spreadsheets';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';

function sheetAccount(env = process.env) {
  const spreadsheetId =
    typeof env.GOOGLE_SHEETS_SPREADSHEET_ID === 'string'
      ? env.GOOGLE_SHEETS_SPREADSHEET_ID.trim()
      : '';
  const email =
    typeof env.GOOGLE_SERVICE_ACCOUNT_EMAIL === 'string'
      ? env.GOOGLE_SERVICE_ACCOUNT_EMAIL.trim()
      : '';
  const privateKeyRaw = env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  if (!spreadsheetId || !email || !privateKeyRaw) {
    return null;
  }
  if (!/^[a-zA-Z0-9-_]+$/.test(spreadsheetId)) {
    throw new Error('GOOGLE_SHEETS_SPREADSHEET_ID is not a valid spreadsheet id');
  }

  return {
    spreadsheetId,
    email,
    privateKey: String(privateKeyRaw).replace(/\\n/g, '\n'),
  };
}

function quoteTab(tab) {
  return `'${String(tab).replace(/'/g, "''")}'`;
}

function base64url(value) {
  const buffer = Buffer.isBuffer(value) ? value : Buffer.from(value);
  return buffer
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function serviceAccountJwt(settings, nowSeconds) {
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64url(
    JSON.stringify({
      iss: settings.email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: nowSeconds,
      exp: nowSeconds + 3600,
    })
  );
  const unsigned = `${header}.${payload}`;
  const signature = crypto.sign('RSA-SHA256', Buffer.from(unsigned), settings.privateKey);
  return `${unsigned}.${base64url(signature)}`;
}

async function parseBody(response) {
  if (!response || typeof response.text !== 'function') return {};
  const text = await response.text();
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    return { raw: text };
  }
}

function errorMessage(data, response) {
  return (
    data.error?.message ||
    data.error_description ||
    data.raw ||
    response.statusText ||
    'request failed'
  );
}

async function googleRequest(fetchImpl, url, options) {
  const response = await fetchImpl(url, options);
  const data = await parseBody(response);
  if (!response.ok) {
    const message = errorMessage(data, response);
    const error = new Error(`Google sheet request failed (${response.status}): ${message}`);
    error.status = response.status;
    error.googleMessage = String(message);
    throw error;
  }
  return data;
}

async function accessToken(settings, fetchImpl, now) {
  const assertion = serviceAccountJwt(settings, Math.floor(now().getTime() / 1000));
  const data = await googleRequest(fetchImpl, TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });
  if (!data.access_token) {
    throw new Error('Google sheet request failed: Google did not return an access token');
  }
  return data.access_token;
}

function valuesUrl(settings, range) {
  return `https://sheets.googleapis.com/v4/spreadsheets/${settings.spreadsheetId}/values/${encodeURIComponent(range)}`;
}

function authHeaders(token, json) {
  const headers = { Authorization: `Bearer ${token}` };
  if (json) headers['Content-Type'] = 'application/json';
  return headers;
}

async function readValues(settings, token, range, fetchImpl) {
  return googleRequest(fetchImpl, valuesUrl(settings, range), {
    headers: authHeaders(token),
  });
}

async function updateValues(settings, token, range, values, fetchImpl) {
  return googleRequest(fetchImpl, `${valuesUrl(settings, range)}?valueInputOption=RAW`, {
    method: 'PUT',
    headers: authHeaders(token, true),
    body: JSON.stringify({ values }),
  });
}

async function appendValues(settings, token, range, values, fetchImpl) {
  return googleRequest(
    fetchImpl,
    `${valuesUrl(settings, range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: authHeaders(token, true),
      body: JSON.stringify({ values }),
    }
  );
}

async function addSheet(settings, token, title, fetchImpl) {
  return googleRequest(
    fetchImpl,
    `https://sheets.googleapis.com/v4/spreadsheets/${settings.spreadsheetId}:batchUpdate`,
    {
      method: 'POST',
      headers: authHeaders(token, true),
      body: JSON.stringify({
        requests: [{ addSheet: { properties: { title } } }],
      }),
    }
  );
}

function isMissingTab(error) {
  return error?.status === 400 && /unable to parse range/i.test(error.googleMessage || '');
}

function sheetAlreadyExists(error) {
  return /already exists/i.test(error?.googleMessage || error?.message || '');
}

module.exports = {
  accessToken,
  addSheet,
  appendValues,
  isMissingTab,
  quoteTab,
  readValues,
  sheetAccount,
  sheetAlreadyExists,
  updateValues,
};
