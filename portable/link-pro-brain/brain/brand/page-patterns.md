# Page patterns

Use these when building a new LINK Pro page. Implementation checklists also live in `.cursor/skills/` and `site-notes.md`.

## Shared chrome

Every public page includes:

- Favicon links
- `/css/site-fonts.css`
- `/css/site-nav.css`
- Nav markers `LINKPRO_NAV_START` / `LINKPRO_NAV_END`
- `/js/site-nav.js`
- Analytics markers and `npm run build:analytics`
- Register the file in `scripts/build-nav.js`, then `npm run build:nav`

Light checkout-style pages: `body class="nav-surface-light"`.

Root-relative URLs. Clean URLs omit `.html`.

## Core marketing page

1. Dark hero with eyebrow label, Bebas title, short lead, optional gold CTA
2. Cream or charcoal content sections
3. Gold label + rule
4. Closing CTA band, usually Book a Consultation to `/#contact`
5. Footer with Blog, Rams, Media Kit, Contact, Instagram

## Interior catalog pages

About, services, classes, courses, live events, blog, reviews, media kit share cream or charcoal grounds, a centered or left page hero, and the same footer pattern.

## Online course

Copy `courses/course-template.html`. Lessons and YouTube IDs live in `content/courses/{slug}.json`. Access is gated. See `.cursor/skills/create-course/SKILL.md`.

## In-person event

Do not hand-build generated event HTML. Write `content/events/{slug}.json` and run `npm run build:events`. Layout: hero, gold rule, optional gallery, cream details, instructor, register band. See `.cursor/skills/create-in-person-event/SKILL.md`.

## Sales or program page

JSON plus `js/sales-page.js`. Proposal pages default to `noindex` and stay out of nav and footer. See `.cursor/skills/create-sales-page/SKILL.md`.

## Components to reuse

- Gold filled button
- Ghost or outline secondary button
- Body links: body size, bold, gold, no underline at rest, underline on hover
- Uppercase gold label with leading rule
- Reveal on scroll
- Shared nav and footer

## Nav contents

About: Practitioners `/about`, Services `/services`.
Courses: Live Courses `/live-events`, Video Courses `/courses`, Training `/classes`.
Peak `/peak-athleticism`. Blog `/blog`.
CTA: Book a Consultation `/#contact`.

Not in the main nav: Reviews, SomaTherapy, Rams, Media Kit, individual courses, seminars, retreats, sales pages, blog posts. Small-group training lives on `/classes`.
