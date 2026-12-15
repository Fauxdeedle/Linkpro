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

const SUBJECT = 'Small-group training signup';
const SEND_ERROR = 'Could not send your response. Please try again.';
const DEFAULT_TAB = 'Small Group Training';
const HEADERS = ['Timestamp', 'Name', 'Email', 'Phone', 'Group', 'Preferred time'];
const NAME_LIMIT = 80;
const EMAIL_LIMIT = 254;
const PHONE_LIMIT = 40;

const GROUP_OPTIONS = [
  { id: 'mens', label: "Men's group" },
  { id: 'womens', label: "Women's group" },
];

const TIME_OPTIONS = [
  { id: '7-8am', label: '7–8am' },
  { id: '8-9am', label: '8–9am' },
  { id: '6-7pm', label: '6–7pm' },
];

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function labelFor(options, id) {
  return options.find((option) => option.id === id)?.label || id;
}

function configuredValue(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('...')) return '';
  return trimmed;
}

function purchasesTab(env) {
  return configuredValue(env.GOOGLE_SHEETS_TAB) || 'Purchases';
}

function interestTab(env = process.env) {
  const name = configuredValue(env.SMALL_GROUP_SHEET_TAB) || DEFAULT_TAB;
  if (/[\r\n!]/.test(name) || name.toLowerCase() === purchasesTab(env).toLowerCase()) {
    throw new Error('SMALL_GROUP_SHEET_TAB cannot use the Purchases tab');
  }
  return name;
}

function pacificTimestamp(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Los_Angeles',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).formatToParts(date);
  const pick = (type) => parts.find((part) => part.type === type)?.value || '';
  return `${pick('month')} ${pick('day')}, ${pick('year')}, ${pick('hour')}:${pick('minute')} ${pick('dayPeriod')} ${pick('timeZoneName')}`.replace(/\s+/g, ' ');
}

function readName(value) {
  if (typeof value !== 'string') return { error: 'Name is required.' };
  const trimmed = value.trim();
  if (!trimmed) return { error: 'Name is required.' };
  if (trimmed.length > NAME_LIMIT) return { error: 'Name is too long.' };
  return { value: trimmed };
}

function readEmail(value) {
  if (typeof value !== 'string') return { error: 'A valid email is required.' };
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > EMAIL_LIMIT || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { error: 'A valid email is required.' };
  }
  return { value: trimmed };
}

function readPhone(value) {
  if (typeof value !== 'string') return { error: 'A valid phone number is required.' };
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (
    !trimmed ||
    trimmed.length > PHONE_LIMIT ||
    !/^[0-9+().\-\s]+$/.test(trimmed) ||
    digits.length < 10 ||
    digits.length > 15
  ) {
    return { error: 'A valid phone number is required.' };
  }
  return { value: trimmed };
}

function readChoice(value, options, error) {
  if (typeof value !== 'string' || !options.some((option) => option.id === value)) {
    return { error };
  }
  return { value };
}

function parseInterest(body) {
  if (!isPlainObject(body)) return { error: 'Please complete the required fields.' };

  const name = readName(body.name);
  if (name.error) return name;
  const email = readEmail(body.email);
  if (email.error) return email;
  const phone = readPhone(body.phone);
  if (phone.error) return phone;
  const group = readChoice(body.group, GROUP_OPTIONS, "Choose a men's or women's group.");
  if (group.error) return group;
  const time = readChoice(body.time, TIME_OPTIONS, 'Choose a preferred time.');
  if (time.error) return time;

  return {
    value: {
      name: name.value,
      email: email.value,
      phone: phone.value,
      group: group.value,
      time: time.value,
    },
  };
}

function mailSettings(env) {
  const apiKey = configuredValue(env.RESEND_API_KEY);
  const from = configuredValue(env.ACCESS_EMAIL_FROM);
  const to = configuredValue(env.SURVEY_NOTIFY_EMAIL);
  if (!apiKey || !from || !to) return null;
  return { apiKey, from, to };
}

function renderEmail(interest) {
  return [
    'Small-group training signup',
    '',
    `Name: ${interest.name}`,
    `Email: ${interest.email}`,
    `Phone: ${interest.phone}`,
    `Group: ${labelFor(GROUP_OPTIONS, interest.group)}`,
    `Preferred time: ${labelFor(TIME_OPTIONS, interest.time)}`,
    '',
  ].join('\n');
}

function headersMatch(row) {
  return (
    Array.isArray(row) &&
    HEADERS.every((header, index) => String(row[index] ?? '').trim() === header)
  );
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

async function appendInterestRow(interest, { env, fetchImpl, now }) {
  let settings;
  let tab;
  try {
    settings = sheetAccount(env);
    tab = interestTab(env);
  } catch (error) {
    console.error(error.message);
    return { recorded: false };
  }
  if (!settings) return { recorded: false };

  const token = await accessToken(settings, fetchImpl, now);
  const existing = await readOrCreateTab(settings, token, tab, fetchImpl);
  const rows = Array.isArray(existing.values) ? existing.values : [];
  const row = [
    pacificTimestamp(now()),
    interest.name,
    interest.email,
    interest.phone,
    labelFor(GROUP_OPTIONS, interest.group),
    labelFor(TIME_OPTIONS, interest.time),
  ];
  const range = `${quoteTab(tab)}!A:F`;

  if (rows.length === 0) {
    await updateValues(settings, token, `${quoteTab(tab)}!A1:F2`, [HEADERS, row], fetchImpl);
    return { recorded: true, row };
  }
  if (!headersMatch(rows[0])) {
    throw new Error(
      'Small Group Training sheet headers do not match Timestamp, Name, Email, Phone, Group, Preferred time'
    );
  }
  await appendValues(settings, token, range, [row], fetchImpl);
  return { recorded: true, row };
}

async function sendInterestEmail(interest, fetchImpl, env) {
  const mail = mailSettings(env);
  if (!mail) {
    console.info('Small-group interest email delivery is not configured');
    return { sent: false };
  }

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${mail.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: mail.from,
      to: mail.to,
      reply_to: interest.email,
      subject: `${SUBJECT} — ${interest.name}`,
      text: renderEmail(interest),
    }),
  });

  if (!response.ok) {
    console.error('Small-group interest email failed', { status: response.status });
    return { sent: false };
  }
  return { sent: true };
}

async function submitSmallGroupInterest(body, { fetchImpl = fetch, env = process.env, now = () => new Date() } = {}) {
  if (isPlainObject(body) && typeof body.company === 'string' && body.company.trim()) {
    return { status: 200, body: { ok: true } };
  }

  const parsed = parseInterest(body);
  if (parsed.error) return { status: 400, body: { error: parsed.error } };

  let sheetReady = false;
  try {
    sheetReady = Boolean(sheetAccount(env)) && Boolean(interestTab(env));
  } catch (error) {
    console.error(error.message);
    sheetReady = false;
  }
  if (!sheetReady || !mailSettings(env)) {
    return { status: 503, body: { error: SEND_ERROR } };
  }

  try {
    const recorded = await appendInterestRow(parsed.value, { env, fetchImpl, now });
    if (!recorded.recorded) return { status: 503, body: { error: SEND_ERROR } };
  } catch (error) {
    console.error('Small-group interest sheet failed', error.message);
    return { status: 503, body: { error: SEND_ERROR } };
  }

  const sent = await sendInterestEmail(parsed.value, fetchImpl, env);
  if (!sent.sent) return { status: 503, body: { error: SEND_ERROR } };
  return { status: 200, body: { ok: true } };
}

module.exports = {
  GROUP_OPTIONS,
  HEADERS,
  SEND_ERROR,
  SUBJECT,
  TIME_OPTIONS,
  parseInterest,
  pacificTimestamp,
  submitSmallGroupInterest,
};
