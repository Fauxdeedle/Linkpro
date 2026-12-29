---
name: create-in-person-event
description: "Create a LINK Pro in-person event landing page (retreat, seminar, intensive) and list it on the live events and homepage catalogs. Use when adding retreats, workshops, or hosted events that need a detail page plus a catalog card."
---

# Create a LINK Pro in-person event page

Training event pages are generated from JSON. Do not copy an HTML page for a new event.

The generated layout follows the Nicolette David retreat (hero, rule, optional gallery, details, instructor, register). Colors and wording follow the homepage: charcoal, cream, gold, short clinical sentences. The retreat page itself stays hand-built.

## When to use

- New retreat, workshop, or hosted intensive
- User asks for an in-person event page, retreat landing URL, or live events listing for an event

## Reference files

| File | Purpose |
|------|---------|
| [`content/events/_template.json`](../../content/events/_template.json) | Field starter. Copy this. |
| [`content/events/seminar-upper-limb.json`](../../content/events/seminar-upper-limb.json) | Working generated example |
| [`lib/event-pages.js`](../../lib/event-pages.js) | `renderEventPage` and `renderSeminarCard` |
| [`scripts/build-events.js`](../../scripts/build-events.js) | Writes pages, catalog cards, nav, analytics |
| [`nicolette-david-retreat.html`](../../nicolette-david-retreat.html) | Static retreat page. Not overwritten. |
| [`site-notes.md`](../../site-notes.md) | Editor-facing how-to |

## Add an event

1. Copy `content/events/_template.json` to `content/events/{slug}.json`. The filename must match `slug`.
2. Set `pageMode` to `generated`, `status` to `upcoming` or `coming-soon`, and `listOn` to the catalogs that should show a card (`events`, `home`). `courses` is still accepted as an alias for the live events page.
3. Fill `catalog`, `hero`, `details`, `instructor`, `gallery`, and `cta`. Leave `gallery` as `[]` and `schedule` as `[]` when there are no photos or a day plan. Empty sections are omitted.
4. Set `price` to the whole-dollar amount Flute should charge when registration is open. `productId` becomes the slug. Leave the price out for coming soon. Do not add a generated event to `server/config/products.js`. Courses, the seminar bundle, and retreat rooms stay there.
5. Run `npm run build:events`. Saving the event in `/admin` writes the same JSON and rebuilds the page and catalogs.

That writes `{slug}.html`, refreshes the cards between `LINKPRO_EVENTS_START` / `LINKPRO_EVENTS_END` on `live-events.html`, refreshes the first three upcoming events between `LINKPRO_FEATURED_EVENTS_START` / `LINKPRO_FEATURED_EVENTS_END` on the homepage, and registers the page so Live Events is the active nav item. The homepage courses seminar list is commented out and is not refreshed.

Do not hand-edit `{slug}.html`. The next build replaces it.

## Edit an event

Change `content/events/{slug}.json` and run `npm run build:events` again.

For a longer page, put the opening copy in `details.intro` and the rest in `details.sections`. A section can include `heading`, `paragraphs`, `bullets`, `closing`, nested `blocks`, and `facts` (`label` plus `text`). Set `details.registerLink` to link that line to the register band. Set `details.label` and `details.heading` to `""` when the default “The training” titles should not show. Leave `sections` out for the short schedule-and-logistics layout.

For a coming-soon event, `cta.soonTitle` and `cta.soonBody` hold the closed-registration copy, and `catalog.soonCtaLabel` adds a button to the catalog card. Set `theme` to `canonical` for the `#D09750` gold.

## End or remove an event

- `status: "ended"` drops the card from both catalogs and keeps the page, with the note “This training has ended.”
- Delete `content/events/{slug}.json` and run `npm run build:events` to delete a generated page and its card.
- A `pageMode: "static"` record only feeds the catalog. Deleting it does not delete a hand-built HTML file. The Baja retreat uses this so `nicolette-david-retreat.html` is left alone.

## Catalog-only partner event

Use this when registration stays on another site and LINK Pro should not have a landing page or Flute checkout.

1. Copy the template to `content/events/{slug}.json`.
2. Set `pageMode` to `static` and `status` to `upcoming`. Leave `price` and `productId` out.
3. Set `catalog.href` to the partner registration URL. It must be `https`. Cards open that URL in a new tab. The homepage button uses `catalog.ctaLabel`.
4. Fill only the catalog fields. Leave `hero`, `details`, `instructor`, `gallery`, and `cta` out.
5. Run `npm run build:events`. No `{slug}.html` file is written.

## Static exception

Use `pageMode: "static"` when the page is maintained by hand, or when `catalog.href` points at a partner site. The retreat record is `listOn: ["events"]` so it does not appear on the homepage. A partner workshop can use `listOn: ["events", "home"]`.

## Checkout

Register buttons on generated pages use `data-flute-product` and `/checkout.html?product={productId}`. Catalog cards link to `/{slug}`, not to checkout. `getProduct` reads the event name, whole-dollar amount, and success URL `/{slug}.html` from the event file. The header price is the charged price. A student rate in the copy is page text only.

## Verify

```bash
npm start
```

Check:

1. `http://localhost:8080/{slug}` — hero, any gallery, details, register or coming soon, mobile ~400px
2. `http://localhost:8080/live-events` and the homepage — the featured row shows the first three live events. Card order follows `sort`. The courses section does not list in-person seminars while that block is commented out.
3. Nav highlights Live Events on the event page and on `/live-events`. Courses stays highlighted on `/courses`.

```text
Local:      http://localhost:8080/{slug}
Production: https://www.linkprosport.com/{slug}
```

## What not to do

- Do not copy `events/event-template.html` or `nicolette-david-retreat.html` for a new training
- Do not edit the generated HTML or the catalog blocks by hand
- Do not invent a schedule, venue, or biography that is not in the source material
- Do not add a footer or main-nav link for one event unless the user asks
