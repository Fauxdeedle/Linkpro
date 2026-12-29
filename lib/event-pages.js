/**
 * Render LINK Pro training-event pages and catalog cards from event JSON.
 * Trusted HTML is allowed only in hero.titleHtml and hero.metaHtml.
 */

const { activeSalePrice, formatUsd } = require('./event-sale');
const { listAmount } = require('./event-store');

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function asList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value.filter((item) => item != null && item !== '') : [value];
}

function isExternalHref(href) {
  return /^https:\/\//i.test(href);
}

function externalHref(event) {
  const raw = event?.catalog?.href;
  if (raw == null || String(raw).trim() === '') return '';
  const href = String(raw).trim();
  if (!isExternalHref(href) || /\s/.test(href)) {
    throw new Error(`${event.slug || 'event'} catalog.href must be an https URL`);
  }
  return href;
}

function pageHref(event) {
  return externalHref(event) || `/${event.slug}`;
}

function anchor(href, html, className) {
  const cls = className ? ` class="${className}"` : '';
  const extra = isExternalHref(href) ? ' target="_blank" rel="noopener"' : '';
  return `<a href="${esc(href)}"${cls}${extra}>${html}</a>`;
}

function isListed(event) {
  return event && event.status !== 'ended' && !event.archived;
}

function listsOn(event, surface) {
  if (!Array.isArray(event.listOn)) return false;
  if (event.listOn.includes(surface)) return true;
  const liveCatalog = surface === 'events' || surface === 'courses';
  return liveCatalog && (event.listOn.includes('events') || event.listOn.includes('courses'));
}

function catalogEvents(events, surface) {
  return events
    .filter((event) => isListed(event) && listsOn(event, surface))
    .slice()
    .sort((a, b) => (Number(a.sort) || 0) - (Number(b.sort) || 0) || String(a.slug).localeCompare(String(b.slug)));
}

function assertSlug(event) {
  if (!event || !SLUG_RE.test(event.slug || '')) {
    throw new Error(`Event slug must match ${SLUG_RE}`);
  }
}

function titleText(event) {
  return (event.catalog && event.catalog.title) || event.slug;
}

function saleOffer(event, now = new Date()) {
  const list = listAmount(event);
  const salePrice = list ? activeSalePrice(list, event.sale, now) : null;
  if (!list || !salePrice) return null;
  return {
    listLabel: formatUsd(list),
    saleLabel: formatUsd(salePrice),
    percentLabel: `${event.sale.percent}% off`,
    endsOn: typeof event.sale?.endsOn === 'string' ? event.sale.endsOn : '',
  };
}

function saleAttrs(offer, restore) {
  if (!offer?.endsOn) return '';
  return ` data-sale-ends="${esc(offer.endsOn)}" data-sale-list="${esc(restore)}"`;
}

function saleBanner() {
  return '<span class="sale-banner" aria-hidden="true">Sale!</span>';
}

function renderSalePrice(event, kind, now) {
  const offer = saleOffer(event, now);
  if (!offer) return '';
  const banner = saleBanner();
  if (kind === 'feature') {
    return `<p class="live-event-card__sale"${saleAttrs(offer, offer.listLabel)}>${banner}<span class="live-event-card__off">${esc(offer.percentLabel)}</span><span class="live-event-card__amounts"><s class="live-event-card__was">${esc(offer.listLabel)}</s> <span class="live-event-card__now">${esc(offer.saleLabel)}</span></span></p>`;
  }
  if (kind === 'hero') {
    return `<p class="event-hero__price"${saleAttrs(offer, offer.listLabel)}>${banner}<span class="event-hero__off">${esc(offer.percentLabel)}</span><span class="event-hero__amounts"><s class="event-hero__was">${esc(offer.listLabel)}</s> <span class="event-hero__now">${esc(offer.saleLabel)}</span></span></p>`;
  }
  const root = kind === 'home' ? 'seminar-card__price' : 'seminar-price';
  const off = kind === 'home' ? 'seminar-card__off' : 'seminar-price__off';
  const was = kind === 'home' ? 'seminar-card__was' : 'seminar-price__was';
  const nowClass = kind === 'home' ? 'seminar-card__now' : 'seminar-price__now';
  return `<span class="${root} ${root}--sale"${saleAttrs(offer, offer.listLabel)}>${banner}<span class="${off}">${esc(offer.percentLabel)}</span><span class="${root}__amounts"><s class="${was}">${esc(offer.listLabel)}</s> <span class="${nowClass}">${esc(offer.saleLabel)}</span></span></span>`;
}

function renderSeminarCard(event, variant, index, now = new Date()) {
  assertSlug(event);
  const catalog = event.catalog || {};
  const href = pageHref(event);
  const title = esc(catalog.title || event.slug);
  const location = catalog.location ? esc(catalog.location) : '';
  const summary = catalog.summary ? esc(catalog.summary) : '';
  const comingSoon = event.status === 'coming-soon';
  const delay = variant === 'home' && index > 0 ? ` reveal-delay-${Math.min(index, 5)}` : '';

  const titleHtml = comingSoon ? anchor(href, title) : title;
  const saleHtml = comingSoon ? '' : renderSalePrice(event, variant, now);
  const soonHtml =
    variant === 'home'
      ? '<span class="seminar-card__soon">Coming Soon</span>'
      : '<span class="seminar-soon">Coming Soon</span>';
  const priceHtml = comingSoon
    ? catalog.soonCtaLabel
      ? `${soonHtml}\n${anchor(href, esc(catalog.soonCtaLabel), variant === 'home' ? 'seminar-card__cta' : 'seminar-cta')}`
      : soonHtml
    : [
        saleHtml ||
          (catalog.priceLabel
            ? variant === 'home'
              ? `<span class="seminar-card__price">${esc(catalog.priceLabel)}</span>`
              : `<span class="seminar-price">${esc(catalog.priceLabel)}</span>`
            : ''),
        catalog.ctaLabel
          ? anchor(href, esc(catalog.ctaLabel), variant === 'home' ? 'seminar-card__cta' : 'seminar-cta')
          : '',
      ]
        .filter(Boolean)
        .join('\n');

  if (variant === 'home') {
    return `<div class="seminar-card reveal${delay}">
          <div class="seminar-card__date">
            <span class="seminar-card__month">${esc(catalog.month)}</span>
            <span class="seminar-card__days">${esc(catalog.days)}</span>
          </div>
          <div class="seminar-card__content">
            <h4 class="seminar-card__title">${titleHtml}</h4>
            ${location ? `<p class="seminar-card__location">${location}</p>` : ''}
            ${summary ? `<p class="seminar-card__text">${summary}</p>` : ''}
          </div>
          <div class="seminar-card__price-block">
            ${priceHtml}
          </div>
        </div>`;
  }

  return `<div class="seminar reveal${delay}">
        <div class="seminar-date"><span class="seminar-month">${esc(catalog.month)}</span><span class="seminar-days">${esc(catalog.days)}</span></div>
        <div class="seminar-content">
          <h4>${titleHtml}</h4>
          ${location ? `<p class="seminar-location">${location}</p>` : ''}
          ${summary ? `<p class="seminar-text">${summary}</p>` : ''}
        </div>
        <div class="seminar-price-block">
          ${priceHtml}
        </div>
      </div>`;
}

function renderFeatureCard(event, index, now = new Date()) {
  assertSlug(event);
  const catalog = event.catalog || {};
  const href = pageHref(event);
  const title = esc(catalog.title || event.slug);
  const location = catalog.location ? esc(catalog.location) : '';
  const summary = catalog.summary ? esc(catalog.summary) : '';
  const delay = index > 0 ? ` reveal-delay-${Math.min(index, 5)}` : '';
  const saleHtml = renderSalePrice(event, 'feature', now);
  const ctaLabel = externalHref(event) ? catalog.ctaLabel || 'Register' : 'Learn more';

  return `<article class="live-event-card reveal${delay}">
          <div class="live-event-card__head">
            <div class="live-event-card__date">
              <span class="live-event-card__month">${esc(catalog.month)}</span>
              <span class="live-event-card__days">${esc(catalog.days)}</span>
            </div>
            <div class="live-event-card__intro">
              <h3 class="live-event-card__title">${anchor(href, title)}</h3>
              ${location ? `<p class="live-event-card__meta">${location}</p>` : ''}
            </div>
          </div>
          ${summary ? `<p class="live-event-card__text">${summary}</p>` : ''}
          ${saleHtml}
          ${anchor(href, esc(ctaLabel), 'live-event-card__cta')}
        </article>`;
}

function renderComingSoonFeatureCard(index) {
  const delay = index > 0 ? ` reveal-delay-${Math.min(index, 5)}` : '';
  return `<article class="live-event-card live-event-card--soon reveal${delay}">
          <div class="live-event-card__soon">
            <p class="live-event-card__soon-kicker">Upcoming</p>
            <h3 class="live-event-card__soon-title">More events coming soon</h3>
            <p class="live-event-card__text">Retreats and in-person seminars will be posted as dates are set.</p>
          </div>
          <a href="/live-events" class="live-event-card__cta">See all events</a>
        </article>`;
}

function renderCatalog(events, surface, variant, options = {}) {
  const limit = Number(options.limit);
  let listed = catalogEvents(events, surface);
  if (Number.isFinite(limit) && limit > 0) listed = listed.slice(0, limit);
  const now = options.now || new Date();
  const cards = listed.map((event, index) =>
    variant === 'feature' ? renderFeatureCard(event, index, now) : renderSeminarCard(event, variant, index, now)
  );
  if (variant === 'feature') {
    const slots = Number.isFinite(limit) && limit > 0 ? limit : 3;
    for (let index = cards.length; index < slots; index += 1) {
      cards.push(renderComingSoonFeatureCard(index));
    }
  }
  return cards.join('\n');
}

function renderSchedule(items) {
  const list = asList(items);
  if (!list.length) return '';
  const rows = list
    .map((item) => {
      if (typeof item === 'string') return `<li>${esc(item)}</li>`;
      const strong = item.strong || item.time || item.label || '';
      const text = item.text || '';
      if (strong && text) return `<li><strong>${esc(strong)}</strong> ${esc(text)}</li>`;
      return `<li>${esc(strong || text)}</li>`;
    })
    .join('');
  return `<ul class="schedule-list">${rows}</ul>`;
}

function renderParagraphs(value) {
  return asList(value)
    .map((paragraph) => `<p>${esc(paragraph)}</p>`)
    .join('');
}

function renderCopy(copy) {
  const blocks = String(copy)
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return blocks
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const bullets = lines.length > 0 && lines.every((line) => /^[-•]\s+/.test(line));
      if (bullets) {
        const items = lines
          .map((line) => `<li>${esc(line.replace(/^[-•]\s+/, ''))}</li>`)
          .join('');
        return `<ul class="event-list">${items}</ul>`;
      }
      return `<p>${lines.map((line) => esc(line)).join('<br>')}</p>`;
    })
    .join('\n');
}

function renderBullets(items) {
  const list = asList(items);
  if (!list.length) return '';
  return `<ul class="event-list">${list.map((item) => `<li>${esc(item)}</li>`).join('')}</ul>`;
}

function renderFacts(items) {
  const list = asList(items);
  if (!list.length) return '';
  return `<dl class="event-facts">${list
    .map((item) => `<div><dt>${esc(item.label)}</dt><dd>${esc(item.text)}</dd></div>`)
    .join('')}</dl>`;
}

function renderBlock(block) {
  if (!block || typeof block !== 'object') return '';
  return `${block.heading ? `<h3>${esc(block.heading)}</h3>` : ''}${renderParagraphs(block.paragraphs)}${renderBullets(block.bullets)}${renderParagraphs(block.closing)}`;
}

function renderSections(sections) {
  return asList(sections)
    .map((section) => {
      const blocks = asList(section.blocks)
        .map((block) => `<div class="event-block">${renderBlock(block)}</div>`)
        .join('');
      return `<div class="event-section">${section.heading ? `<h2>${esc(section.heading)}</h2>` : ''}${renderParagraphs(section.paragraphs)}${renderBullets(section.bullets)}${blocks}${renderParagraphs(section.closing)}${renderFacts(section.facts)}</div>`;
    })
    .join('');
}

function textOrDefault(value, fallback) {
  return value == null ? fallback : String(value);
}

function checkoutHref(productId) {
  return `/checkout.html?product=${encodeURIComponent(productId)}`;
}

function renderRegister(event, now = new Date()) {
  const cta = event.cta || {};
  const title = esc(cta.title || 'Register');
  const body = cta.body ? `<p>${esc(cta.body)}</p>` : '';

  if (event.status === 'ended') {
    return `<section class="event-cta" id="register">
  <div class="container">
    <h2>${title}</h2>
    ${body}
    <a class="btn-primary" href="/live-events">View current trainings</a>
  </div>
</section>`;
  }

  if (event.status === 'coming-soon' || !event.productId) {
    const soonTitle = cta.soonTitle ? esc(cta.soonTitle) : title;
    const soonBody = cta.soonBody ? `<p>${esc(cta.soonBody)}</p>` : body;
    return `<section class="event-cta" id="register">
  <div class="container">
    <h2>${soonTitle}</h2>
    ${soonBody}
    <p class="event-cta__soon">Coming soon</p>
  </div>
</section>`;
  }

  const offer = saleOffer(event, now);
  const stored = cta.buttonText || (event.catalog && event.catalog.ctaLabel) || 'Register';
  const label = esc(offer ? `Register — ${offer.saleLabel}` : stored);
  const restore = cta.buttonText || (offer ? `Register — ${offer.listLabel}` : stored);
  const saleAttr = offer ? saleAttrs(offer, restore) : '';
  const href = checkoutHref(event.productId);
  return `<section class="event-cta" id="register">
  <div class="container">
    <h2>${title}</h2>
    ${body}
    <a class="btn-primary" href="${esc(href)}" data-flute-product="${esc(event.productId)}"${saleAttr}>${label}</a>
  </div>
</section>`;
}

function renderEventPage(event, now = new Date()) {
  assertSlug(event);
  const catalog = event.catalog || {};
  const hero = event.hero || {};
  const details = event.details || {};
  const instructor = event.instructor || {};
  const meta = event.meta || {};
  const title = meta.title || `${titleText(event)} — LINK Pro`;
  const description = meta.description || catalog.summary || '';
  const heading = hero.titleHtml || esc(titleText(event));
  const metaHtml = hero.metaHtml || (catalog.location ? esc(catalog.location) : '');
  const heroPrice = renderSalePrice(event, 'hero', now);
  const gallery = asList(event.gallery);
  const hasBody = typeof event.body === 'string';
  const scheduleHtml = hasBody ? '' : renderSchedule(details.schedule);
  const logistics = hasBody ? [] : asList(details.logistics);
  const intro = hasBody ? renderCopy(event.body) : renderParagraphs(details.intro);
  const sectionsHtml = hasBody ? '' : renderSections(details.sections);
  const registerLabel = hasBody ? '' : details.registerLink;
  const inlineRegister =
    registerLabel && event.status !== 'ended' && event.status !== 'coming-soon' && event.productId
      ? `<p class="event-inline-register"><a href="#register">${esc(registerLabel)}</a></p>`
      : '';
  const columns = [];

  if (scheduleHtml) {
    const scheduleTitle = details.scheduleHeading || details.scheduleLabel || 'Schedule';
    columns.push(`<div>
        <h2>${esc(scheduleTitle)}</h2>
        ${scheduleHtml}
      </div>`);
  }

  if (logistics.length) {
    const logisticsTitle = details.logisticsHeading || details.logisticsLabel || 'Logistics';
    columns.push(`<div>
        <h2>${esc(logisticsTitle)}</h2>
        ${logistics.map((item) => `<p>${esc(item)}</p>`).join('')}
      </div>`);
  }

  const detailsLabel = textOrDefault(details.label, 'The training');
  const detailsHeading = textOrDefault(details.heading, 'Hands-on intensive');
  const detailsTitle = detailsHeading || detailsLabel;
  const detailsHtml =
    intro || sectionsHtml || inlineRegister || columns.length
      ? `<section class="event-details">
  <div class="container">
    ${[detailsTitle ? `<h2>${esc(detailsTitle)}</h2>` : '', intro, inlineRegister, sectionsHtml, columns.length ? `<div class="two-col${columns.length > 1 ? '' : ' is-single'}">${columns.join('')}</div>` : ''].filter(Boolean).join('\n    ')}
  </div>
</section>`
      : '';

  const bio = renderParagraphs(instructor.bio);
  const instructorHtml = instructor.name
    ? `<section class="event-instructor">
  <div class="container">
    <h2>${esc(instructor.label || 'Your instructor')}</h2>
    <div class="instructor-grid${instructor.image ? '' : ' is-text'}">
      ${
        instructor.image
          ? `<img src="${esc(instructor.image)}" alt="${esc(instructor.imageAlt || instructor.name)}" width="280" height="373" loading="lazy">`
          : ''
      }
      <div>
        <h3>${esc(instructor.name)}</h3>
        ${instructor.role ? `<p class="instructor-role">${esc(instructor.role)}</p>` : ''}
        ${bio}
      </div>
    </div>
  </div>
</section>`
    : '';

  const galleryHtml = gallery.length
    ? `<div class="gallery">
${gallery
  .map(
    (image) =>
      `  <img src="${esc(image.src)}" alt="${esc(image.alt || titleText(event))}" width="800" height="600" loading="lazy">`
  )
  .join('\n')}
</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link rel="icon" href="/favicon.png?v=2" type="image/png" sizes="468x468">
<link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="/css/site-fonts.css">
<link rel="stylesheet" href="/css/site-nav.css">
<link rel="stylesheet" href="/css/event-page.css">
</head>
${event.theme === 'canonical' ? '<body class="event-theme-canonical">' : '<body>'}
<!-- generated by build:events from content/events/${event.slug}.json -->
<!-- LINKPRO_NAV_START -->
<!-- LINKPRO_NAV_END -->

<header class="event-hero">
  ${event.status === 'ended' ? '<p class="event-ended">This training has ended.</p>' : ''}
  <h1>${heading}</h1>
  ${[hero.tagline ? `<p class="event-hero__tagline">${esc(hero.tagline)}</p>` : '', metaHtml ? `<p class="event-hero__meta">${metaHtml}</p>` : '', heroPrice].filter(Boolean).join('\n  ')}
</header>

<div class="event-rule" aria-hidden="true"></div>
${galleryHtml}
${detailsHtml}
${instructorHtml}
${renderRegister(event, now)}

<footer class="footer">
  <div class="footer-inner">
    <a href="/" class="footer-logo">LINK <span>PRO</span></a>
    <p>&copy; 2026 LINK Pro. All rights reserved.</p>
    <div class="footer-links">
      <a href="/courses">Courses</a>
      <a href="/live-events">Live Events</a>
      <a href="/blog">Blog</a>
      <a href="/#contact">Contact</a>
      <a href="https://www.instagram.com/linkprosport/" target="_blank" rel="noopener">Instagram</a>
    </div>
  </div>
</footer>
<script src="/js/site-nav.js" defer></script>
<script src="/js/flute-checkout.js"></script>
<script src="/js/event-sale.js" defer></script>
<!-- LINKPRO_ANALYTICS_START -->
<!-- LINKPRO_ANALYTICS_END -->
</body>
</html>
`;
}

module.exports = {
  SLUG_RE,
  catalogEvents,
  esc,
  renderCatalog,
  renderCopy,
  renderEventPage,
  renderFeatureCard,
  renderSeminarCard,
};
