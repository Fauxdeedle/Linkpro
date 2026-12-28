const {
  isConfigured,
  createPaymentSession,
  getPaymentSession,
} = require('./flute');
const { products, getProduct } = require('../server/config/products');
const { loadEvents } = require('./event-store');
const {
  entitlementStoreMode,
  getCourses,
  grantCourse,
  isOnlineCourse,
  normalizeEmail,
} = require('./entitlements');
const { getBaseUrl } = require('./base-url');
const { requestCourseAccess, serializeSessionCookie } = require('./access');
const { recordPurchaseLog } = require('./purchase-log');
const { recordPurchase } = require('./purchase-sheet');
const { notifyLiveEventRegistration } = require('./registration-email');
const { recordEldoaRoster } = require('./eldoa-roster');
const {
  PRODUCT_ID: ELDOA_CLASS_ID,
  classDetailsFromMetadata,
  formatClassWhen,
  parseClassSignup,
  publicClassConfig,
} = require('./eldoa-class');

const SUCCESS_TRANSACTION_STATUSES = new Set([
  'Authorized',
  'Captured',
  'Settled',
  'Scheduled',
  'InProgress',
  'Cleared',
]);

function buildPaymentSessionRequest(product, customerEmail, details = {}) {
  const baseUrl = getBaseUrl();
  if (!baseUrl) {
    throw new Error('BASE_URL must be a valid absolute http(s) URL');
  }

  const email = normalizeEmail(customerEmail);
  if (!email) {
    throw new Error('A valid customer email is required');
  }

  const metadata = { productId: product.id, customerEmail: email };
  if (product.id === ELDOA_CLASS_ID) {
    if (details.classDate) metadata.classDate = details.classDate;
    if (details.name) metadata.customerName = details.name;
    if (details.phone) metadata.customerPhone = details.phone;
  }

  return {
    amount: product.amount,
    returnUrl: `${baseUrl}/checkout-success.html?session_id={{paymentSessionId}}`,
    paymentMethodTypes: ['card'],
    metadata,
    referenceId: `${product.id}-${Date.now()}`,
  };
}

function getTransactionAmount(session) {
  const amount =
    session.transactionDetails?.transactionReceipt?.amount ??
    session.transactionDetails?.amount;
  const numericAmount = Number(amount);
  return Number.isFinite(numericAmount) ? numericAmount : null;
}

function isSuccessfulTransaction(session, expectedAmount) {
  const transactionStatus =
    session.transactionDetails?.status ||
    session.transactionDetails?.transactionStatus;
  const transactionAmount = getTransactionAmount(session);
  const amountMatches =
    expectedAmount === undefined ||
    transactionAmount === null ||
    transactionAmount === expectedAmount;

  return (
    session.status === 'Completed' &&
    Boolean(transactionStatus) &&
    SUCCESS_TRANSACTION_STATUSES.has(transactionStatus) &&
    amountMatches
  );
}

function isValidCheckoutUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'public.flute.com';
  } catch {
    return false;
  }
}

function knownProductIds() {
  const ids = new Set(Object.keys(products));
  try {
    for (const event of loadEvents()) {
      if (event.pageMode === 'generated' && event.productId) ids.add(event.productId);
    }
  } catch (err) {
    console.error('Event catalog could not be read:', err.message);
  }
  return [...ids];
}

function formatCheckoutSession(session) {
  const productId =
    session.metadata?.productId ||
    knownProductIds()
      .sort((a, b) => b.length - a.length)
      .find((id) => session.referenceId?.startsWith(`${id}-`));
  const product = getProduct(productId);
  const transactionStatus =
    session.transactionDetails?.status ||
    session.transactionDetails?.transactionStatus;
  const paid = isSuccessfulTransaction(session, product?.amount);
  const status =
    paid
      ? 'paid'
      : session.status === 'Completed'
        ? 'failed'
        : session.status?.toLowerCase() || 'unknown';
  const classDetails = classDetailsFromMetadata(session.metadata);
  const isClass = productId === ELDOA_CLASS_ID;

  return {
    status,
    sessionStatus: session.status,
    transactionStatus,
    productId,
    productName: product?.name,
    successUrl: product?.successUrl || '/courses.html',
    retryUrl: isClass
      ? '/classes#signup'
      : productId
        ? `/checkout.html?product=${encodeURIComponent(productId)}`
        : '/courses.html',
    classDate: isClass ? classDetails.classDate : undefined,
    classWhen: isClass && classDetails.classDate ? formatClassWhen(classDetails.classDate) : undefined,
  };
}

function getCheckoutErrorStatus(error) {
  if (error?.status === 400 || error?.status === 404) {
    return error.status;
  }
  if (error?.status === 429 || error?.status === 503) {
    return 503;
  }
  return 502;
}

function eldoaClassConfig(now = new Date()) {
  const product = getProduct(ELDOA_CLASS_ID);
  return publicClassConfig(product?.amount ?? 30, now);
}

function getFluteConfig() {
  const eldoaClass = eldoaClassConfig();
  if (!isConfigured()) {
    return { error: 'Flute is not configured', status: 503, configured: false, eldoaClass };
  }
  if (!getBaseUrl()) {
    return { error: 'BASE_URL is not configured', status: 503, configured: false, eldoaClass };
  }
  return { configured: true, eldoaClass };
}

async function rememberPurchase(session, email, productId, options = {}) {
  const sessionId = typeof session.id === 'string' ? session.id.trim() : '';
  if (!email || !productId || !sessionId) {
    return;
  }

  const classDetails = classDetailsFromMetadata(session.metadata);
  const purchase = {
    email,
    productId,
    sessionId,
    amount: getTransactionAmount(session),
    classDate: classDetails.classDate,
    name: classDetails.name,
    phone: classDetails.phone,
  };
  let sheetResult;
  let sheetError;
  try {
    sheetResult = await recordPurchase(purchase);
  } catch (err) {
    sheetError = err;
    console.error('Purchase sheet update failed:', err.message);
  }

  try {
    await recordPurchaseLog(purchase, options);
  } catch (err) {
    console.error('Purchase log update failed:', err.message);
  }

  if (productId === ELDOA_CLASS_ID) {
    try {
      await recordEldoaRoster(purchase, options);
    } catch (err) {
      console.error('ELDOA class roster update failed:', err.message);
    }
  }

  if (!sheetError) {
    await notifyLiveEventRegistration(purchase, sheetResult);
  }
}

async function grantPaidCheckout(session, options = {}) {
  const formatted = formatCheckoutSession(session);
  if (formatted.status !== 'paid') {
    return { ...formatted, accessGranted: false, accessCookie: null };
  }

  const email = normalizeEmail(session.metadata?.customerEmail);
  await rememberPurchase(session, email, formatted.productId, options);

  if (!email || !isOnlineCourse(formatted.productId)) {
    return { ...formatted, accessGranted: false, accessCookie: null };
  }

  await grantCourse(email, formatted.productId);
  let accessCookie = null;
  try {
    accessCookie = serializeSessionCookie(email);
  } catch (err) {
    console.error('Paid course could not set an access cookie:', err.message);
  }

  return {
    ...formatted,
    accessGranted: Boolean(accessCookie),
    accessCookie,
  };
}

async function createCheckoutSession(productId, customerEmail, details = {}) {
  const email = normalizeEmail(customerEmail);
  if (!email) {
    return {
      error: 'Enter the email that should have access to this purchase.',
      status: 400,
    };
  }

  const product = getProduct(productId);
  if (!product) {
    return { error: 'Unknown product or missing product amount in config', status: 400 };
  }

  let classSignup = {};
  if (product.id === ELDOA_CLASS_ID) {
    if (!Number.isInteger(product.amount)) {
      return { error: 'ELDOA class price must be a whole-dollar amount.', status: 400 };
    }
    const parsed = parseClassSignup(details);
    if (parsed.error) {
      return { error: parsed.error, status: 400 };
    }
    classSignup = parsed.value;
  }

  if (isOnlineCourse(product.id) && (await getCourses(email)).includes(product.id)) {
    return {
      error: 'This email already has access to this course.',
      status: 409,
    };
  }

  if (!isConfigured()) {
    return {
      error: 'Flute is not configured. Copy .env.example to .env and add your sandbox credentials.',
      status: 503,
    };
  }
  if (!getBaseUrl()) {
    return {
      error:
        'No public checkout origin is available. Set BASE_URL when running outside Vercel.',
      status: 503,
    };
  }

  const session = await createPaymentSession(
    buildPaymentSessionRequest(product, email, classSignup)
  );
  if (!session?.id || !isValidCheckoutUrl(session.checkoutUrl)) {
    throw new Error('Flute returned an incomplete checkout session');
  }

  return {
    sessionId: session.id,
    checkoutUrl: session.checkoutUrl,
    productName: product.name,
  };
}

async function continueCourseAccess({
  email,
  courseId,
  now,
  sendLoginLink,
  store,
  createSession = createCheckoutSession,
} = {}) {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return {
      status: 400,
      body: { error: 'Enter a valid email address.' },
    };
  }
  if (!isOnlineCourse(courseId)) {
    return { status: 400, body: { error: 'Unknown course.' } };
  }

  if (process.env.VERCEL && entitlementStoreMode() === 'memory') {
    console.error(
      'Course access is stored in memory on this deployment. A returning buyer cannot be emailed a link until UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set. Vercel Redis names PAY_CHECK_KV_REST_API_URL and KV_REST_API_URL are used when those are empty.'
    );
  }

  const courses = await getCourses(normalized, store);
  if (!courses.includes(courseId)) {
    const session = await createSession(courseId, normalized);
    if (session.status !== 409) {
      if (session.error) {
        console.error(
          `Course access continue ${courseId} for ${normalized}: checkout failed (${session.status})`
        );
        return { status: session.status, body: { error: session.error } };
      }
      console.log(`Course access continue ${courseId} for ${normalized}: pay`);
      return {
        status: 200,
        body: {
          action: 'pay',
          sessionId: session.sessionId,
          checkoutUrl: session.checkoutUrl,
          productName: session.productName,
        },
      };
    }
  }

  const result = await requestCourseAccess({
    email: normalized,
    courseId,
    now,
    sendLoginLink,
    store,
  });
  if (result.status !== 200) {
    return result;
  }
  return {
    status: 200,
    body: { action: 'login', message: result.body.message },
  };
}

async function getCheckoutSession(sessionId) {
  if (!isConfigured()) {
    return { error: 'Flute is not configured', status: 503 };
  }

  const session = await getPaymentSession(sessionId);
  return grantPaidCheckout(session);
}

function publicCheckoutResult(result) {
  if (!result || result.error) {
    return result;
  }

  const { accessCookie, ...body } = result;
  return body;
}

module.exports = {
  SUCCESS_TRANSACTION_STATUSES,
  getBaseUrl,
  buildPaymentSessionRequest,
  isSuccessfulTransaction,
  isValidCheckoutUrl,
  formatCheckoutSession,
  grantPaidCheckout,
  getCheckoutErrorStatus,
  getFluteConfig,
  eldoaClassConfig,
  createCheckoutSession,
  continueCourseAccess,
  getCheckoutSession,
  publicCheckoutResult,
};
