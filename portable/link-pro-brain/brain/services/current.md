# Current services

## Clinical

See [services.md](services.md). No public price list for consults or treatment sessions.

`/classes` is the group-class page. The current class is small-group training with Max Karish and Rex Butler. Groups of 1 to 6. Sauna and cold plunge included. Interest form: name, email, optional phone.

The homepage still lists an ELDOA group-class schedule:

- Tuesday: 9:00 AM

Instructor on that homepage block: Max Karish.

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
| Off-Season and In-Season Training with Ben Prentiss | `/ben-prentiss-training`, Costa Mesa, Feb 27 and 28, 2027 | **Unresolved** | Coming soon. Registration is not open. Hosts: Dr. Jason Amstutz and Dr. Rex Butler of Telos Method. Title, venue, schedule, and tuition are placeholders until confirmed |
| Fascia Normalization and 2TLS: Trunk and Pelvis | Costa Mesa, Dec 4 to 6 | **$1,500** canonical | Live catalog currently shows $1,600. Do not treat $1,600 as canonical |
| Three-seminar bundle | `/live-events` | **Unresolved** | Page shows was $4,500, now $3,750. Upper and Lower Limb seminars are archived off the catalog. Do not publish a new bundle claim until the price is confirmed |

## Training and programs

| Offering | URL | Status |
|----------|-----|--------|
| Peak Athleticism | `/peak-athleticism` | Public sub-brand. No public price. CTA to consult |
| Small-group training | `/classes` | Current group class. Interest form: name, email, optional phone. Groups of 1 to 6. Sauna and cold plunge. `/small-group-training` redirects here |
| SomaTherapy explainer | `/somatherapy` | Public, not in main nav |

## Checkout ids

Courses, bundle, and retreat rooms: `server/config/products.js`.
Generated seminars: price in `content/events/{slug}.json`.
Never put an amount in the browser request.
