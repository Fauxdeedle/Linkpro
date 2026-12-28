# Services

What LINK Pro offers. Prices below are canonical for the brain unless marked unresolved.

## Folder guide

| Path | Contents |
|------|----------|
| [current.md](current.md) | Live offerings, URLs, prices |
| [past.md](past.md) | Archived or ended offerings |
| [ideas.md](ideas.md) | Coming soon and unbuilt ideas |

## Two businesses on one site

1. Clinical care in Costa Mesa: consults, manual work, recovery, classes
2. Education: online courses, in-person seminars, workshops, team training

Peak Athleticism is a youth ReConditioning sub-brand. SomaTherapy is the methodology behind the clinical and teaching system.

## Clinical list (`/services`)

- Comprehensive consultations
- Manual osteopathy: joint pumping, fascial therapy, visceral manipulation
- ELDOA and myofascial stretching group classes
- Post-injury and post-surgical recovery, including hydrotherapy and rehydration therapy
- Concussion and neurological rehabilitation
- Pediatric osteopathy
- Sports performance optimization
- Educational workshops and courses, including team training

Primary clinical CTA: Book a Consultation.

## How offerings get onto the site

- Clinical services: `services.html`
- Classes: `classes.html`
- Online courses: `courses.html` plus gated `*-course.html` pages
- Live events: JSON in `content/events/`, built to `/live-events`
- Checkout catalog: `server/config/products.js` for courses, bundle, and retreat rooms. Generated events take price from their JSON.
