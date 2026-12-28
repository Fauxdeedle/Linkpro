# Current services

## Clinical

See [services.md](services.md). No public price list for consults or treatment sessions.

ELDOA group class, homepage and `/classes`:

- Tuesday: 9:00 AM
- Price: `$30` per class. Product id `eldoa-class`. Override with `FLUTE_AMOUNT_ELDOA_CLASS`.
- Sign-up is paid and date-specific, from the homepage `#eldoa` form and `/classes#signup`.
- Small-group training is the same Tuesday class: Max Karish and Dr. Rex Butler, groups of 1 to 6, sauna and cold plunge included.

Instructor: Max Karish. Page: `/classes`.

## Online courses

| Course | URL | Price | Notes |
|--------|-----|-------|--------|
| Pelvis 1.0 | `/pelvis-1-course` | $100 | Product id `pelvis-1` |
| Pelvis 3.0 | `/pelvis-3-course` | $150 | Product id `pelvis-3`. `products.js` still comments this amount as a placeholder. |
| Lower Limb Injury Prevention | `/llip-course` | $199 | Product id `llip` |

Catalog: `/courses`. Lifetime access after purchase. Lessons in `content/courses/`.

## Live events on the catalog

| Event | Where | Price | Notes |
|-------|--------|-------|--------|
| Lumbo-Pelvic-Femoral Complex Workshop | Seal Beach, Feb 5 to 7. Register on ELDOA USA | Early $749, regular $799. Friday only early $249, regular $299 | Partner checkout. LINK Pro does not take payment. Faculty: Dr. Jason Amstutz and Bryce Turner |
| Fascia Normalization and 2TLS: Trunk and Pelvis | Costa Mesa, Dec 4 to 6 | **$1,500** canonical | Live catalog currently shows $1,600. Do not treat $1,600 as canonical |
| Three-seminar bundle | `/live-events` | **Unresolved** | Page shows was $4,500, now $3,750. Upper and Lower Limb seminars are archived off the catalog. Do not publish a new bundle claim until the price is confirmed |

## Training and programs

| Offering | URL | Status |
|----------|-----|--------|
| Peak Athleticism | `/peak-athleticism` | Public sub-brand. No public price. CTA to consult |
| Small-group training | `/classes#signup` | Combined with the Tuesday 9:00 AM ELDOA class. `/small-group-training` redirects to `/classes`. |
| SomaTherapy explainer | `/somatherapy` | Public, not in main nav |

## Checkout ids

Courses, bundle, and retreat rooms: `server/config/products.js`.
Generated seminars: price in `content/events/{slug}.json`.
Never put an amount in the browser request.
