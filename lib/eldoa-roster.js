const {
  accessToken,
  addSheet,
  appendValues,
  isMissingTab,
  quoteTab,
  readValues,
  sheetAccount,
  sheetAlreadyExists,
  updateValues,
} = require('./google-sheets');
const { normalizeEmail } = require('./entitlements');
const { PRODUCT_ID, formatClassWhen } = require('./eldoa-class');

const DEFAULT_TAB = 'ELDOA Class Roster';
const HEADERS = ['Timestamp', 'Class date', 'Email', 'Name', 'Phone', 'Session ID'];

function configuredValue(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('...')) return '';
  return trimmed;
}

function purchasesTab(env) {
  return configuredValue(env.GOOGLE_SHEETS_TAB) || 'Purchases';
}

function rosterTab(env = process.env) {
  const name = configuredValue(env.ELDOA_ROSTER_SHEET_TAB) || DEFAULT_TAB;
  if (/[\r\n!]/.test(name) || name.toLowerCase() === purchasesTab(env).toLowerCase()) {
    throw new Error('ELDOA_ROSTER_SHEET_TAB cannot use the Purchases tab');
  }
  return name;
}

function headersMatch(row) {
  return (
    Array.isArray(row) &&
    HEADERS.every((header, index) => String(row[index] ?? '').trim() === header)
  );
}

function rosterRecord(purchase = {}, now = () => new Date()) {
  const productId = typeof purchase.productId === 'string' ? purchase.productId.trim() : '';
  if (productId !== PRODUCT_ID) return null;
  const email = normalizeEmail(purchase.email);
  const sessionId = typeof purchase.sessionId === 'string' ? purchase.sessionId.trim() : '';
  const classDate = typeof purchase.classDate === 'string' ? purchase.classDate.trim() : '';
  if (!email || !sessionId || !/^\d{4}-\d{2}-\d{2}$/.test(classDate)) return null;
  return {
    paidAt: (purchase.paidAt ? new Date(purchase.paidAt) : now()).toISOString(),
    classDate: formatClassWhen(classDate),
    email,
    name: typeof purchase.name === 'string' ? purchase.name.trim() : '',
    phone: typeof purchase.phone === 'string' ? purchase.phone.trim() : '',
    sessionId,
  };
}

async function readOrCreateTab(settings, token, tab, fetchImpl) {
  const range = `${quoteTab(tab)}!A:F`;
  try {
    return await readValues(settings, token, range, fetchImpl);
  } catch (error) {
    if (!isMissingTab(error)) throw error;
    try {
      await addSheet(settings, token, tab, fetchImpl);
    } catch (addError) {
      if (!sheetAlreadyExists(addError)) throw addError;
    }
    return readValues(settings, token, range, fetchImpl);
  }
}

async function recordEldoaRoster(purchase = {}, options = {}) {
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const now = options.now || (() => new Date());
  const record = rosterRecord(purchase, now);
  if (!record) return { recorded: false };

  let settings;
  let tab;
  try {
    settings = sheetAccount(env);
    tab = rosterTab(env);
  } catch (error) {
    throw error;
  }
  if (!settings) return { recorded: false };

  const token = await accessToken(settings, fetchImpl, now);
  const existing = await readOrCreateTab(settings, token, tab, fetchImpl);
  const rows = Array.isArray(existing.values) ? existing.values : [];
  const row = [
    record.paidAt,
    record.classDate,
    record.email,
    record.name,
    record.phone,
    record.sessionId,
  ];
  const range = `${quoteTab(tab)}!A:F`;

  if (rows.length === 0) {
    await updateValues(settings, token, `${quoteTab(tab)}!A1:F2`, [HEADERS, row], fetchImpl);
    return { recorded: true, action: 'append' };
  }
  if (!headersMatch(rows[0])) {
    throw new Error(
      'ELDOA Class Roster headers do not match Timestamp, Class date, Email, Name, Phone, Session ID'
    );
  }

  const found = rows.findIndex(
    (entry, index) => index > 0 && String(entry[5] ?? '') === record.sessionId
  );
  if (found === -1) {
    await appendValues(settings, token, range, [row], fetchImpl);
    return { recorded: true, action: 'append' };
  }

  await updateValues(
    settings,
    token,
    `${quoteTab(tab)}!A${found + 1}:F${found + 1}`,
    [row],
    fetchImpl
  );
  return { recorded: true, action: 'update' };
}

module.exports = {
  DEFAULT_TAB,
  HEADERS,
  recordEldoaRoster,
  rosterRecord,
  rosterTab,
};
