const PRODUCT_ID = 'eldoa-class';
const TIME_ZONE = 'America/Los_Angeles';
const CLASS_HOUR = 9;
const DATE_COUNT = 4;
const NAME_LIMIT = 80;
const PHONE_LIMIT = 40;

function pacificParts(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const pick = (type) => parts.find((part) => part.type === type)?.value || '';
  return {
    weekday: pick('weekday'),
    year: pick('year'),
    month: pick('month'),
    day: pick('day'),
    hour: Number(pick('hour')),
    minute: Number(pick('minute')),
  };
}

function isoDate(year, month, day) {
  return `${year}-${month}-${day}`;
}

function addDaysIso(iso, days) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days, 12)).toISOString().slice(0, 10);
}

function weekdayIndex(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
}

function isIsoDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function todayIso(now = new Date()) {
  const parts = pacificParts(now);
  return isoDate(parts.year, parts.month, parts.day);
}

function classHasStarted(now = new Date()) {
  const parts = pacificParts(now);
  return parts.hour > CLASS_HOUR || (parts.hour === CLASS_HOUR && parts.minute >= 0);
}

function availableClassDates(now = new Date()) {
  const today = todayIso(now);
  const skipToday = weekdayIndex(today) === 2 && classHasStarted(now);
  const dates = [];
  let cursor = today;
  while (dates.length < DATE_COUNT) {
    if (weekdayIndex(cursor) === 2 && !(skipToday && cursor === today)) {
      dates.push(cursor);
    }
    cursor = addDaysIso(cursor, 1);
  }
  return dates;
}

function isValidClassDate(value, now = new Date()) {
  return isIsoDate(value) && availableClassDates(now).includes(value);
}

function formatClassWhen(iso) {
  return `${iso} 9:00 AM`;
}

function formatClassLabel(iso) {
  const [year, month, day] = String(iso).split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  const weekday = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
  return `${weekday}, 9:00 AM`;
}

function readOptionalName(value) {
  if (value == null || value === '') return { value: '' };
  if (typeof value !== 'string') return { error: 'Enter a name, or leave it blank.' };
  const trimmed = value.trim();
  if (!trimmed) return { value: '' };
  if (trimmed.length > NAME_LIMIT) return { error: 'Name is too long.' };
  return { value: trimmed };
}

function readOptionalPhone(value) {
  if (value == null || value === '') return { value: '' };
  if (typeof value !== 'string') return { error: 'Enter a valid phone number, or leave it blank.' };
  const trimmed = value.trim();
  if (!trimmed) return { value: '' };
  const digits = trimmed.replace(/\D/g, '');
  if (
    trimmed.length > PHONE_LIMIT ||
    !/^[0-9+().\-\s]+$/.test(trimmed) ||
    digits.length < 10 ||
    digits.length > 15
  ) {
    return { error: 'Enter a valid phone number, or leave it blank.' };
  }
  return { value: trimmed };
}

function parseClassSignup(details = {}, now = new Date()) {
  const classDate = typeof details.classDate === 'string' ? details.classDate.trim() : '';
  if (!isValidClassDate(classDate, now)) {
    return { error: 'Choose one of the available Tuesday classes.' };
  }
  const name = readOptionalName(details.name);
  if (name.error) return name;
  const phone = readOptionalPhone(details.phone);
  if (phone.error) return phone;
  return {
    value: {
      classDate,
      name: name.value,
      phone: phone.value,
    },
  };
}

function classDetailsFromMetadata(metadata = {}) {
  const classDate = typeof metadata.classDate === 'string' ? metadata.classDate.trim() : '';
  const name = typeof metadata.customerName === 'string' ? metadata.customerName.trim() : '';
  const phone = typeof metadata.customerPhone === 'string' ? metadata.customerPhone.trim() : '';
  return {
    classDate: isIsoDate(classDate) ? classDate : '',
    name,
    phone,
  };
}

function publicClassConfig(amount, now = new Date()) {
  const dates = availableClassDates(now).map((date) => ({
    date,
    label: formatClassLabel(date),
    when: formatClassWhen(date),
  }));
  return {
    productId: PRODUCT_ID,
    amount,
    schedule: 'Tuesday 9:00 AM',
    dates,
  };
}

module.exports = {
  CLASS_HOUR,
  DATE_COUNT,
  PRODUCT_ID,
  TIME_ZONE,
  availableClassDates,
  classDetailsFromMetadata,
  classHasStarted,
  formatClassLabel,
  formatClassWhen,
  isValidClassDate,
  parseClassSignup,
  publicClassConfig,
  readOptionalName,
  readOptionalPhone,
};
