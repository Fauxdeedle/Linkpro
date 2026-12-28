const { loadEvents, productFromEvents } = require('../../lib/event-store');

function amountFromEnv(defaultAmount, ...keys) {
  for (const key of keys) {
    if (process.env[key] === undefined || process.env[key] === '') {
      continue;
    }

    const amount = Number(process.env[key]);
    if (Number.isFinite(amount) && amount > 0) {
      return amount;
    }
  }

  return defaultAmount;
}

function wholeDollarFromEnv(defaultAmount, ...keys) {
  const amount = amountFromEnv(defaultAmount, ...keys);
  return Number.isInteger(amount) ? amount : defaultAmount;
}

const products = {
  'pelvis-1': {
    id: 'pelvis-1',
    name: 'Pelvis 1.0',
    amount: amountFromEnv(100, 'FLUTE_AMOUNT_PELVIS_1'),
    successUrl: '/pelvis-1-course.html',
  },
  // Placeholder amount until the live Pelvis 3.0 price is confirmed.
  'pelvis-3': {
    id: 'pelvis-3',
    name: 'Pelvis 3.0',
    amount: amountFromEnv(150, 'FLUTE_AMOUNT_PELVIS_3'),
    successUrl: '/pelvis-3-course.html',
  },
  llip: {
    id: 'llip',
    name: 'Lower Limb Injury Prevention',
    amount: amountFromEnv(199, 'FLUTE_AMOUNT_LLIP'),
    successUrl: '/llip-course.html',
  },
  'seminar-upper-limb': {
    id: 'seminar-upper-limb',
    name: 'Fascia & 2TLS — Upper Limb',
    amount: amountFromEnv(
      1500,
      'FLUTE_AMOUNT_SEMINAR_UPPER_LIMB',
      'FLUTE_AMOUNT_SEMINAR'
    ),
    successUrl: '/seminar-upper-limb.html',
  },
  'seminar-lower-limb': {
    id: 'seminar-lower-limb',
    name: 'Fascia & 2TLS — Lower Limb',
    amount: amountFromEnv(1500, 'FLUTE_AMOUNT_SEMINAR_LOWER_LIMB'),
    successUrl: '/seminar-lower-limb.html',
  },
  'seminar-trunk-pelvis': {
    id: 'seminar-trunk-pelvis',
    name: 'Fascia Normalization and 2TLS: Trunk and Pelvis',
    amount: amountFromEnv(1500, 'FLUTE_AMOUNT_SEMINAR_TRUNK_PELVIS'),
    successUrl: '/seminar-trunk-pelvis.html',
  },
  'seminar-bundle': {
    id: 'seminar-bundle',
    name: 'Fascia & 2TLS — Three-Seminar Bundle',
    amount: amountFromEnv(3750, 'FLUTE_AMOUNT_SEMINAR_BUNDLE'),
    successUrl: '/live-events',
  },
  'retreat-shared-bunk': {
    id: 'retreat-shared-bunk',
    name: 'Nicolette David Retreat — Shared Bunk Room',
    amount: amountFromEnv(1350, 'FLUTE_AMOUNT_RETREAT_SHARED_BUNK'),
    successUrl: '/nicolette-david-retreat.html',
  },
  'retreat-king-single': {
    id: 'retreat-king-single',
    name: 'Nicolette David Retreat — One-Person King',
    amount: amountFromEnv(2350, 'FLUTE_AMOUNT_RETREAT_KING_SINGLE'),
    successUrl: '/nicolette-david-retreat.html',
  },
  'retreat-king-double': {
    id: 'retreat-king-double',
    name: 'Nicolette David Retreat — Two-Person King',
    amount: amountFromEnv(3150, 'FLUTE_AMOUNT_RETREAT_KING_DOUBLE'),
    successUrl: '/nicolette-david-retreat.html',
  },
  'eldoa-class': {
    id: 'eldoa-class',
    name: 'ELDOA Group Class',
    amount: wholeDollarFromEnv(30, 'FLUTE_AMOUNT_ELDOA_CLASS'),
    successUrl: '/classes',
  },
};

// These ids stay in this file so the current names are not removed. Checkout for
// them comes from content/events/{slug}.json. A generated event with no price
// does not fall back to the amount below.
const eventCatalogIds = new Set([
  'seminar-upper-limb',
  'seminar-lower-limb',
  'seminar-trunk-pelvis',
]);

function catalogProduct(id) {
  const product = products[id];
  if (!product || !product.amount || Number.isNaN(product.amount)) {
    return null;
  }
  return product;
}

function checkoutProduct(id, events) {
  const found = productFromEvents(id, events);
  if (found.owned || eventCatalogIds.has(id)) return found.product;
  return catalogProduct(id);
}

function getProduct(id) {
  try {
    return checkoutProduct(id, loadEvents());
  } catch (err) {
    console.error('Event catalog could not be read:', err.message);
    return catalogProduct(id);
  }
}

module.exports = {
  amountFromEnv,
  checkoutProduct,
  eventCatalogIds,
  products,
  getProduct,
  wholeDollarFromEnv,
};
