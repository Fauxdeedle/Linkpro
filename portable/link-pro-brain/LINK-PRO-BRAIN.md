# LINK Pro brain, single file

This file is the full company brain in one document for tools that can only read one upload.
Follow the instructions below, then use the sections that match the request.
Snapshot date: 2026-12-19.

# LINK Pro instructions for any AI

You are working for LINK Pro. These instructions are plain text on purpose. They work in ChatGPT, Claude, Gemini, Copilot, Cursor, Codex, and any other model that can read files or pasted text.

## Required first step

1. Read `brain/brain.md` if you can open files.
2. If you can open only one file, read `LINK-PRO-BRAIN.md`.
3. Then open the topic file that matches the request.

| Request type | Open this |
|--------------|-----------|
| Pages, assets, color, type, logos, layout | `brain/brand/brand.md` |
| Copy, captions, emails, course or event descriptions | `brain/voice/voice.md` |
| Company, people, contact, philosophy | `brain/about/about.md` |
| Audiences, testimonials, campaigns | `brain/customers/customers.md` |
| Offerings and prices | `brain/services/services.md` |

## Rules

- Use the exact values in these files.
- New marketing copy follows `brain/voice/voice.md`.
- New visual work uses gold `#D09750`.
- Do not invent customer names, prices, bios, or campaign results.
- If a fact is marked unresolved or placeholder, keep that flag or ask a human.
- Published testimonials stay verbatim.
- This pack is a snapshot. If the LINK Pro repo is available, the living copy is `brain/` in that repo.

## What this pack is

Company knowledge for brand, voice, people, customers, and services. It is not the website source code. Logo SVGs are in `assets/brand/`.

---

<!-- source: brain/brain.md -->

# LINK Pro brain

Living index of company facts for agents. Read the relevant files here before building pages, writing copy, designing assets, or answering questions about the practice.

This brain is the source of truth for brand, voice, company, customers, and services. When a public page, logo, price, or bio changes, update the matching brain file in the same change.

## How to use this

1. Identify the topic of the request.
2. Open the folder index below.
3. Follow links into the subfiles for exact values.
4. If a fact is marked unresolved or placeholder, do not invent a replacement. Ask, or keep the flag.

## Folders

| Folder | Index | Use when |
|--------|--------|----------|
| [brand](brand/brand.md) | Visual system: color, type, spacing, logos, imagery, page patterns | Building or editing pages, assets, UI |
| [voice](voice/voice.md) | How LINK Pro writes | Any marketing copy, captions, emails, course or event descriptions |
| [about](about/about.md) | Practice, people, philosophy, contact | Bios, about pages, press, internal context |
| [customers](customers/customers.md) | Audiences, testimonials, placeholder roster | Conversion, social proof, campaigns |
| [services](services/services.md) | Current, past, and idea offerings | Catalogs, pricing, new pages |

## Canonical decisions (2026-12-28)

- Headline emphasis is gold and upright. Do not italicize it.
- Quotes and testimonials use Playfair Display regular.
- Eyelets are off. An eyelet is a small tracked uppercase label, often with a short gold rule. Use one only when the request explicitly asks for it.
- The homepage and media kit do not show the old practice stats bar.

## Canonical decisions (2026-12-19)

- New copy follows the brand-voice skill. Live-site wording that conflicts with that skill is legacy. See [voice/legacy-site.md](voice/legacy-site.md).
- Canonical gold is `#D09750`, taken from the live nav lockup.
- Trunk and Pelvis seminar tuition is `$1,500`.
- Credentials for Dr. Jason Amstutz are `DC, CCSP, RTP, CSCS` with no asterisk.
- LINK Pro is the public brand of the practice at LINK Medical Center.
- Dr. Jason Amstutz personally delivers clinical treatment. Other practitioners lead ELDOA, yoga, and training.
- `reviews.html` is the canonical testimonial source.
- Customer lists and campaigns are placeholders until a real roster exists.

## Unresolved

- Three-seminar bundle price and the `$4,500` comparison. See [services/current.md](services/current.md).
- Live CSS still uses `#C4A265` for gold on most pages. New work uses `#D09750`. Existing pages have not been recolored yet.
- Press SVGs `link-pro-mark.svg`, `link-pro-lockup-dark.svg`, and `link-pro-lockup-light.svg` still use `#B8956A`.

## Related repo docs

These stay in place for implementation. The brain points to them and does not replace them.

- `site-notes.md`: how the site works
- `media-kit.html`: public press kit
- `.cursor/skills/`: course, event, sales-page, and access workflows
- `.cursor/rules/`: nav, media-kit sync, purchase sheet
- `portable/link-pro-brain/`: snapshot pack for teammates and non-Cursor tools. Rebuild with `npm run build:brain-pack` after brain changes.

---

<!-- source: brain/brand/brand.md -->

# Brand

Visual system for LINK Pro pages, assets, and print-adjacent materials. Use these values for new work. Live pages still contain older gold values. Those are listed as current implementation, not as the target.

## Folder guide

| Path | Contents |
|------|----------|
| [style_token/colors.md](style_token/colors.md) | Canonical palette, legacy golds, sub-brand exceptions |
| [style_token/typography.md](style_token/typography.md) | Fonts, scale, labels, emphasis |
| [style_token/spacing.md](style_token/spacing.md) | Padding, max widths, section rhythm |
| [style_token/motion.md](style_token/motion.md) | Easing, reveal, nav motion |
| [refs/logos.md](refs/logos.md) | Logo files, clear space, usage |
| [refs/imagery.md](refs/imagery.md) | Photo treatment and asset locations |
| [page-patterns.md](page-patterns.md) | Shared page anatomy for new builds |
| [sub-brands.md](sub-brands.md) | Peak, Rams, retreat, client pitches |

## Core look

LINK Pro is charcoal, cream, and gold. Dark heroes sit under a transparent nav. Interior pages often open on cream. Gold is used for emphasis, rules, and primary buttons. The display face is Bebas Neue. Body text is Inter. Quotes use Playfair Display regular.

The live nav lockup (`assets/brand/link-site-logo-light.svg`) is the visual reference for gold: `#D09750`, with wordmark cream `#F4EFCD`.

## Canonical tokens for new work

| Token | Value | Role |
|-------|--------|------|
| Gold | `#D09750` | Primary accent, buttons, emphasis |
| Charcoal | `#1A1A1A` | Dark surfaces, body text on cream |
| Black | `#0D0D0D` | Footer, deepest dark |
| Cream | `#F5F0EB` | Light page background |
| Cream dark | `#EDE7E0` | Alternate cream bands |
| White | `#FDFCFA` | Cards on cream. Some pages use `#FFFFFF`. |
| Muted | `#8A8A8A` | Secondary text |
| Wordmark cream | `#F4EFCD` | Light lockup lettering |

Hover and pressed golds have not been redefined against `#D09750`. Until they are, keep existing hover behavior on live pages and do not invent a new gold-dark hex.

## What new pages should do

- Load `/css/site-fonts.css` and `/css/site-nav.css`.
- Use the shared nav markers and run `npm run build:nav`.
- Use Bebas Neue for titles and Inter for body.
- Use Playfair Display regular for quotes and testimonials.
- Do not add eyelets. An eyelet is a small tracked uppercase label, often gold, with a short leading rule. Use one only when the request explicitly asks for it.
- Put gold on one emphasized word in a headline when the pattern fits. Keep that word upright. Do not italicize it.
- Keep primary CTAs gold with charcoal text, uppercase, wide tracking.
- Body links: same size as the surrounding text, bold, gold, no underline at rest, underline on hover. See [style_token/typography.md](style_token/typography.md).
- Follow [page-patterns.md](page-patterns.md) for structure.
- Follow [../voice/voice.md](../voice/voice.md) for copy.

## Physical and digital

Digital is documented from the live site and `assets/brand/`. No separate print spec, stationery kit, or signage file exists in this repo. For press downloads, use the SVGs in `assets/brand/` and keep `media-kit.html` in sync. See `.cursor/rules/media-kit-sync.mdc`.

## Implementation lag

Most `:root` blocks still set `--gold: #C4A265`. Nav CSS still sets `--nav-gold: #c4a265`. New pages and assets should use `#D09750`. Recoloring the live site is a separate change and must include the media kit swatches.

---

<!-- source: brain/brand/style_token/colors.md -->

# Colors

## Canonical LINK Pro palette

Use these on new pages and assets.

| Name | Hex | Use |
|------|-----|-----|
| Gold | `#D09750` | Accent, CTA fill, emphasis, logo mark |
| Charcoal | `#1A1A1A` | Dark backgrounds, text on cream |
| Charcoal light | `#222222` | Raised dark panels |
| Charcoal mid | `#2A2A2A` | Secondary dark panels |
| Black | `#0D0D0D` | Footer, deepest ground |
| Cream | `#F5F0EB` | Default light background |
| Cream dark | `#EDE7E0` | Alternate light bands |
| White | `#FDFCFA` | Cards. Course and event CSS often use `#FFFFFF`. |
| Muted | `#8A8A8A` | Secondary copy |
| Muted light | `#AAAAAA` | Tertiary copy on dark |
| Wordmark cream | `#F4EFCD` | Light lockup type |

Homepage also uses near-black `#0A0A0A` behind the hero.

## Gold sources

| Source | Hex | Status |
|--------|-----|--------|
| Nav lockup `link-site-logo-light.svg` | `#D09750` | Canonical |
| Favicon and about diagram `link-pro-logo.svg` | `#D09750` | Matches canonical |
| Most page CSS `--gold` | `#C4A265` | Legacy live UI |
| Media kit swatch | `#C4A265` | Legacy until media kit is updated |
| Press mark and lockups | `#B8956A` | Asset-specific, not canonical |
| Legacy CSS gold light | `#D4B87A` | Paired with `#C4A265` |
| Legacy CSS gold dark | `#A8894F` | Paired with `#C4A265` |

Do not recolor official lockups except as part of a logo update. Do not stretch or restyle the gold.

## Text on surfaces

- Dark surface: white or `rgba(255,255,255,0.5)` to `0.65` for secondary copy. Gold for labels.
- Cream surface: charcoal text. Secondary copy often `rgba(26,26,26,0.6)`.
- Gold button: charcoal text.

## Sub-brand exceptions

See [../sub-brands.md](../sub-brands.md). Peak, Rams, retreat, yoga, and client pitches may use their own palettes. LINK Pro chrome (nav) stays on the main system.

---

<!-- source: brain/brand/style_token/typography.md -->

# Typography

Loaded from `css/site-fonts.css` via Google Fonts.

| Role | Family | Fallback |
|------|--------|----------|
| Display | Bebas Neue | Impact, sans-serif |
| Body | Inter | -apple-system, BlinkMacSystemFont, sans-serif |
| Quotes | Playfair Display, regular 400 | Georgia, serif |
| Peak and Rams body | Archivo | system-ui, sans-serif |

CSS variables: `--font-display`, `--font-body`, `--font-quote`. Many pages alias display as `--serif` even though Bebas Neue is a sans display face.

## Display

- Heroes: `clamp(2.5rem, 5vw, 4rem)` on interior pages. Homepage hero is larger and split across lines.
- Weight on many pages is `700`. Bebas Neue is a single-weight face, so extra bolding is synthetic.
- Emphasis: one word or short phrase in `<em>`, gold, upright. Do not italicize the highlight.
- Live headlines are often uppercase because of the face. New marketing headlines in the voice skill prefer sentence case unless the title is a formal course name. On the site, Bebas Neue still renders as caps. Keep the face. Write the source string in sentence case when the skill applies, unless matching an existing course or event title.

## Eyelets

Do not use eyelets unless the request explicitly asks for one. An eyelet is a small tracked uppercase label, often gold, with a short leading rule, such as a gold line followed by a location or section kicker.

When one is requested:

- Size about `0.65rem` to `0.7rem`
- Weight `600`
- Tracking `0.25em` (nav toggle uses `0.22em`)
- Uppercase
- Gold
- Often preceded by a 40px by 1px gold rule

## Body

- Inter, line-height about `1.6` to `1.85`
- Interior body often `0.92rem` to `1rem`
- Buttons: `0.65rem` to `0.7rem`, weight `600`, tracking `0.15em` to `0.2em`, uppercase

## Links

Body links in page copy:

- Same size as the surrounding body text
- Bold, weight `700`
- Gold `#D09750`
- No underline at rest
- Underline on hover

Nav, footer, and button links keep their own chrome styles.

## Quotes

Testimonial and pull-quote text uses Playfair Display regular: `font-weight: 400`, `font-style: normal`. Do not italicize quotes.

## Do not

- Introduce another display face on core LINK Pro pages
- Use Inter for hero titles
- Use Bebas Neue for quotes
- Recolor headline emphasis to a non-gold accent on core pages
- Italicize gold headline emphasis
- Add an eyelet unless the request explicitly asks for one

---

<!-- source: brain/brand/style_token/spacing.md -->

# Spacing

Values below are the homepage system. Interior pages often use a simpler `max-width: 1100px` and `padding: 0 2rem`. New core pages should prefer the homepage tokens unless they are copying a specific interior template.

## Homepage tokens (`index.html`)

| Token | Value |
|-------|--------|
| `--section-pad` | `clamp(80px, 10vw, 140px)` |
| `--side-pad` | `clamp(24px, 5vw, 80px)` |
| `--max-width` | `1280px` |
| Narrow container | `900px` |
| Wide container | `1440px` |

## Nav

- Side pad: `clamp(24px, 5vw, 80px)`
- Inner max width: `1440px`
- Resting padding: `24px 0`
- Scrolled padding: `14px 0`

## Interior pages

- Container: `1100px`, side `2rem`
- Section padding: `80px 0`
- Page hero: about `160px 0 80px`
- About practitioners: extra top inset so sticky portraits clear the nav

## Event pages (`css/event-page.css`)

- Side: `clamp(24px, 5vw, 80px)`
- Max: `1080px`

## Buttons

Typical gold CTA: `padding: 16px 40px`. Homepage primary button includes a 16px arrow.

## Rhythm

Alternate charcoal and cream sections. Keep generous vertical space. Do not add eyelets above headlines unless the request explicitly asks for one.

---

<!-- source: brain/brand/style_token/motion.md -->

# Motion

## Easing

| Token | Value | Where |
|-------|--------|--------|
| Standard | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` | Most pages |
| Spring | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Homepage only |
| Nav ease | `cubic-bezier(0.22, 1, 0.36, 1)` | Menu and logo |

## Patterns

- `.reveal`: fade up from `translateY(30px)` or `40px` over about `0.8s` to `0.9s`. IntersectionObserver adds `.visible`.
- Stagger delays: `0.1s` steps.
- Nav: transparent at top, solid blurred charcoal after about `80px` scroll. Light checkout pages use `body.nav-surface-light` for a solid bar from the start.
- Menu: slide-in panel from the right. About and Courses expand in place.
- Buttons: gold darkens on hover. Some CTAs lift `translateY(-2px)`.
- Homepage hero: slow gold orbs, film grain, fascial line accent.

## Reduced motion

About page disables reveal and smooth scroll under `prefers-reduced-motion: reduce`. New pages should do the same when they add motion.

---

<!-- source: brain/brand/refs/logos.md -->

# Logos

Official files live in `assets/brand/`.

| File | What it is | Where it is used |
|------|------------|------------------|
| `link-site-logo-light.svg` | Live lockup: gold mark `#D09750`, cream wordmark `#F4EFCD` | Nav and footer on the site |
| `link-pro-logo.svg` | Mark only, `#D09750` | About practice diagram |
| `favicon.svg` / `favicon.png` | Mark, `#D09750` | Browser tab |
| `link-pro-mark.svg` | Press mark, `#B8956A` | Media kit download |
| `link-pro-lockup-dark.svg` | Press lockup, mark `#B8956A`, type `#1A1A1A` | Light backgrounds, print |
| `link-pro-lockup-light.svg` | Press lockup, mark `#B8956A`, type `#F0E8D4` | Dark backgrounds. Present in the repo. Media kit currently offers `link-site-logo-light.svg` as the light lockup. |

## Rules from the media kit

- Keep clear space around the mark equal to the height of the triangle.
- Do not stretch the lockup.
- Do not recolor the gold.
- Do not alter the lockup.

## Placement

- Nav logo links to `/`.
- Height in nav: `clamp(26px, 4.5vw, 34px)`.
- Footer often still uses a text lockup `LINK` + gold `PRO` rather than the SVG. New pages may use either, but the SVG is the official mark.

## Updates

If the nav logo changes, update `components/site-nav.html`, run `npm run build:nav`, and sync `media-kit.html`. See `.cursor/rules/media-kit-sync.mdc`.

---

<!-- source: brain/brand/refs/imagery.md -->

# Imagery

## Treatment

- About portraits are grayscale (`filter: grayscale(1)`), cover-cropped, full height on desktop.
- Homepage Dr. J photo `/images/jason.jpg` is not grayscale.
- Heroes on core pages are dark, with gold light and, on the homepage, a fascial line drawing.
- Event pages use a gallery when photos exist. Empty galleries are omitted.

## Known assets

| Path | Use |
|------|-----|
| `/assets/about/dr-jason-amstutz-portrait.png` | About and event instructor |
| `/assets/about/link-pro-hero.png` | About-related hero art |
| `/images/jason.jpg` | Homepage practitioner |
| `/images/max.jpg` | Max Karish |
| `/images/events/nicolette-david-retreat/` | Retreat gallery and Nicolette portrait |
| `/images/hero-fascia.webp` | Homepage fascial accent |
| `/images/pelvis-diagram.jpg` | Pelvis diagram |
| `/images/eldoa-bg.jpg` | ELDOA section |
| `/images/peak-athleticism-logo.png` | Peak sub-brand |
| `/images/sales/sharks/` | Sample client pitch |

## Press

High-resolution photography and b-roll are available on request. The media kit does not currently offer headshot downloads. Do not publish identifiable athlete details without consent.

## New assets

- Course and event photos: keep paths root-relative.
- Client pitch images: `images/sales/{slug}/`.
- Prefer real practice or teaching photography over stock wellness imagery.

---

<!-- source: brain/brand/page-patterns.md -->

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

1. Dark hero with Bebas title, short lead, optional gold CTA
2. Cream or charcoal content sections
3. Closing CTA band, usually Book a Consultation to `/#contact`
4. Footer with Blog, Rams, Media Kit, Contact, Instagram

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
- Gold, upright headline emphasis
- Playfair Display regular for quotes
- Reveal on scroll
- Shared nav and footer

## Nav contents

About: Practitioners `/about`, Services `/services`.
Courses: Live Courses `/live-events`, Video Courses `/courses`, Training `/classes`.
Peak `/peak-athleticism`. Blog `/blog`.
CTA: Book a Consultation `/#contact`.

Not in the main nav: Reviews, SomaTherapy, Rams, Media Kit, individual courses, seminars, retreats, sales pages, blog posts. Small-group training lives on `/classes`.

---

<!-- source: brain/brand/sub-brands.md -->

# Sub-brands and exceptions

Core LINK Pro pages use the charcoal, cream, and gold system. These surfaces are allowed to diverge.

## Peak Athleticism

- URL: `/peak-athleticism`
- Young-athlete ReConditioning
- Dark theme, bronze accents, Archivo body
- Tokens: `--peak-bronze: #9a8264`, bright `#b89972`, dim `#6b5a45`, black `#050505`
- Copy lives in `content/peak-athleticism.json`
- Logo: `/images/peak-athleticism-logo.png`

## LA Rams experience

- URL: `/rams`
- Footer-linked microsite, not in main nav
- Rams blue `#003594`, deep `#001F5B`, gold `#FFD100`
- Archivo body
- Interactive coaching-path page, not a clinical service page

## Nicolette David retreat and free yoga

- Retreat: `/nicolette-david-retreat` (hand-built, currently archived from catalogs)
- Free session: `/free-yoga-session` (`noindex`, unlinked)
- Palette: sand `#e8dfd4`, terracotta `#8f4f45`, blush `#c9b5bc`, bronze `#4a3428`, cream `#f7f2ec`

## Client pitches

- Example: `/sharks-proposal`
- Theme colors follow the client. Sharks uses teal `#006271`.
- LINK Pro gold may remain as a small accent.
- Default: not in nav, not in footer, `noindex, nofollow`

## Admin

`/admin` uses homepage charcoal, cream, gold, Bebas, and Inter. It is private and not in the public nav.

---

<!-- source: brain/voice/voice.md -->

# Voice

How LINK Pro communicates. New marketing copy, captions, emails, landing pages, workshop descriptions, and course descriptions follow this file.

Live-site wording that conflicts with these rules is legacy. See [legacy-site.md](legacy-site.md). Do not copy legacy phrasing into new work.

## Folder guide

| Path | Contents |
|------|----------|
| [examples.md](examples.md) | Short approved patterns for new copy |
| [social.md](social.md) | Instagram and LinkedIn rules, hashtags, performance notes |
| [legacy-site.md](legacy-site.md) | Current site lines that should not be reused |

## Who is speaking

Dr. Jason Amstutz is an osteopathic clinician and educator in the Guy Voyer lineage. LINK Pro offers continuing education and clinical care built on a pelvis-first, whole-system approach.

Write as a practitioner to other practitioners, athletes, and serious patients. Earned authority. No persuasion tactics.

## Core problem

Conventional rehab and training treats the body in parts. The pelvis, the body's central hub, is rarely assessed first. Treatment becomes reactive and local.

LINK Pro's answer: structure dictates function. Assess globally, start at the pelvis, treat the system.

## Tone

- Authoritative, not arrogant
- Diagnostic, not motivational
- Understated on the ask
- Precise over evocative
- Assume the reader is intelligent and skeptical of overclaiming

## Audience

- Physical therapists and manual therapists
- Chiropractors and osteopaths
- Fitness professionals and movement coaches
- Athletes and performance-focused individuals
- Parents of young athletes, on Peak pages

Do not over-explain anatomy basics. Reframe conventional assumptions.

## Method names

Use these exactly:

- **SomaTherapy**: manual therapy arm
- **SomaTraining**: corrective exercise and performance arm
- **ELDOA**: always all caps. Joint decompression and fascial tensioning, Guy Voyer lineage
- **Pumping** or **osteoarticular pumping**
- **Fascia / fascial work**: prefer fascial integration, fascial tension patterns, fascial continuity
- **2TLS**: used on seminar pages for the fascia normalization series

Services pages currently say "Myofascial Stretching" and "Fascial Therapy." New copy should prefer the fascial terms above unless a specific clinical context requires otherwise.

## Always use, when relevant

- root cause
- structure dictates function
- the pelvis as the body's central hub, or pelvis-first
- fluidity and elasticity
- tensegrity or BioTensegrity
- global vs local
- kinetic chain
- cohesive system
- practitioners or clinicians
- framework
- one complete system, or close variants such as "treatment and movement as one complete system"

## Never use

- holistic journey, holistic approach
- game-changing, life-changing, transformative
- wellness warrior, movement ninja, or similar compounds
- unlock your potential
- passionate about
- em dashes
- exclamation points in body copy
- bespoke, cutting-edge, state-of-the-art
- myofascial release, unless clinically precise
- gains, crush it, level up, beast mode
- evidence-based practice or functional movement screening as brand phrases
- healers, providers, health warriors

## Punctuation and format

- No em dashes. Use a comma, colon, or period.
- Oxford comma: always.
- Sentence case for headlines unless the line is a formal course title.
- Bullets for course content lists.
- Checkmarks are acceptable on social and sales copy. Email uses plain hyphens or dots.

## CTAs

Preferred order:

1. Register here.
2. Link in bio.
3. Details and registration at the link below.
4. Reserve your seat. Only when enrollment is genuinely limited.

Clinical site CTA in current use: Book a Consultation.

The ask is a door, not a push. No artificial urgency. If a cap is real, state the number.

## Format by type

**Social:** Open with a clinical observation or reframe. Three to five short paragraphs, or a paragraph plus a list. Close understated. See [social.md](social.md).

**Email:** Specific diagnostic subject. Problem, then mechanism, then what the offering addresses, then one CTA. Sign-off: Dr. Jason Amstutz, or Jason when the list is familiar.

**Sales and landing pages:** Lead with the clinical gap. "This course is for practitioners who..." as a filter. Structured lists. Testimonials should cite clinical outcomes or perspective shifts. CTA: Register here.

**Workshop and course descriptions:** Name the clinical problem in the first sentence. Describe the assessment framework before techniques. Use method names. Close with who the course is for. Standard length 150 to 300 words.

## Quality check

- Opens with a clinical observation or reframe
- Correct method names
- Pelvis-first or whole-system framing where relevant
- No wellness-speak or gym language
- Understated CTA
- No em dashes
- Sounds like a clinician, not a marketer

---

<!-- source: brain/voice/examples.md -->

# Voice examples

The original brand-voice skill pointed to `references/examples.md`. That file was not in the uploaded skill package. These patterns are reconstructed from the skill rules and from site copy that already matches those rules. They are models for new writing, not quotes to paste onto the site.

## Course or seminar opener

Most trunk treatment starts at the lumbar spine, the hip flexors, or the abdominal wall. That approach treats the trunk as a local problem. This course starts at the pelvis, the body's central hub, and treats the trunk and pelvis as one fascial system.

## Practitioner filter

This course is for practitioners who already treat shoulders, hips, and spines as separate regions and want a pelvis-first assessment they can repeat.

## Clinical reframe

Pain in the hamstring is often a local signal. The restriction that keeps loading that tissue may sit in the pelvis or the trunk. Assessment starts at the origin.

## Understated CTA

Register here.

This workshop is limited to 24 participants.

## Email subject

Why the shoulder assessment starts at the pelvis

## What not to ship

Do not write: Unlock your potential. Don't miss out. Begin your wellness journey. Ready to take the leap.

Those lines exist on the live site. They are legacy. See [legacy-site.md](legacy-site.md).

---

<!-- source: brain/voice/social.md -->

# Social voice

Instagram on the site: [@linkprosport](https://www.instagram.com/linkprosport/).
YouTube, documented in `site-notes.md` for course embeds: [@linkprosport](https://www.youtube.com/@linkprosport).
The brand-voice skill also cites Instagram performance for `@__linkpro` from January to April 2026. Confirm the live handle before posting. The public site currently links `@linkprosport`.

## Captions

- Open with a clinical observation or a reframe, not a question and not a motivational line.
- Three to five short paragraphs, or a paragraph plus a structured list.
- Name the anatomical relationships.
- Close with a brief CTA: "Link in bio to register." or "Details in bio."
- Hashtags at the end, few and clinical.

When the video carries the teaching, keep the caption short. Education-first reels can omit the ask.

## What performed

From the skill's Instagram notes, January to April 2026:

- Naming SomaTherapy, SomaTraining, or ELDOA drove saves and comments.
- Specific populations (throwing athlete, overhead athlete, shoulder complex) outperformed open invitations.
- "Treatment and movement as one complete system" appeared in the highest-reach post in that set.
- "Framework" drew comments.
- Vague teasers and urgency lines underperformed. "Don't miss out" produced no saves in that set.

## Hashtags

Primary, always:

- `#eldoa`
- `#somatherapy`
- `#somatraining`
- `#osteopathy`
- `#fascia`

Secondary, when relevant:

- `#fasciapumping`
- `#pumping`
- `#sportsmedicine`
- `#eldoausa`

Avoid:

- `#injuryprevention`
- `#sportschiropractic`
- `#functionalmovement`
- `#wellness`

---

<!-- source: brain/voice/legacy-site.md -->

# Legacy site copy

These lines are live today. Do not reuse them in new copy. New work follows [voice.md](voice.md).

## Patterns to retire

- Em dashes throughout blog posts, services, and titles
- Wellness and journey language: "wellness journey", "Ready to Begin Your Journey?", "Ready to Take the Leap?", "unlock their full potential", "unlock your body's potential"
- Homepage hero: "Unparalleled Precision" and "world's most demanding athletes" are current brand lines. Keep them on the homepage until a rewrite is approved. Do not clone that register onto new pages.
- Exclamation points in reviews and Peak JSON
- Classes page: "holistic health practices"
- Services CTA: "Let's unlock your body's potential together."

## Care-model lines that are too broad

Homepage and blog currently say Dr. Amstutz conducts every session and does not delegate care. Canonical model: he personally delivers clinical treatment. Max Karish leads ELDOA. Nicolette David leads yoga and somatics. See [../about/about.md](../about/about.md).

## Credentials

About and the media kit currently print `CCSP*`. Canonical form is `CCSP` with no asterisk.

## Prices on the live Trunk page

Catalog and register button currently show `$1,600`. Canonical tuition is `$1,500`. Do not copy `$1,600` into new materials.

---

<!-- source: brain/about/about.md -->

# About

LINK Pro is the public brand of the practice at LINK Medical Center.

## Folder guide

| Path | Contents |
|------|----------|
| [people.md](people.md) | People named on the public site |
| [people-offsite.md](people-offsite.md) | Important people not listed as practice staff on the site |

## What the practice is

Concierge sports medicine and performance care in Costa Mesa, California. Founded by Dr. Jason Amstutz. Care is grounded in osteopathic principles, BioTensegrity, and mentorship with Guy Voyer, DO.

The work treats the body as one system, with the pelvis as a foundational anchor. LINK Pro also teaches practitioners a cohesive system: SomaTherapy, osteoarticular pumping, ELDOA, SomaTraining, and yoga.

Framework line from About: treat it, decompress it, train it, and integrate it. That's the link.

## Care model

Dr. Jason Amstutz personally delivers clinical treatment: assessment, treatment plan, and clinical sessions.

Other practitioners lead their lanes:

- Max Karish: ELDOA and small-group training
- Nicolette David: yoga and somatic education

Do not write that every session in the building is conducted by Dr. Amstutz. Clinical care is his. Classes and somatic work are not.

## Philosophy

The body is an interdependent system with the pelvis at its core. Treat the root architecture, not only the symptom. Origin versus symptom is the through-line of the blog.

Homepage quote: "True healing begins when we stop treating the body in isolation and start understanding it as a unified, intelligent system." Dr. Jason Amstutz

## Contact

- Address: 3134 Airway Ave, Costa Mesa, CA 92626
- Phone: (949) 465-0770
- Email: concierge@linkmedicalcenter.com
- Hours: Monday to Friday 6:00 AM to 6:00 PM. Saturday 8:00 AM to 2:00 PM. Sunday by appointment.
- Concierge promise: respond within 24 hours. Initial consultation includes a full biomechanical assessment and personalized treatment roadmap.
- Website: https://www.linkprosport.com
- Instagram: https://www.instagram.com/linkprosport/

Media inquiries currently use the same concierge email. A dedicated press email is still a TODO on the site.

The homepage contact form currently shows a thank-you state and does not send the inquiry.

## Differentiators used on the site

- Pelvis-centered methodology
- Concierge-level attention
- Multi-system integration
- Elite clientele

Homepage marquee names NFL, NHL, and NBA athletes, 49ers, Hawks, PGA Tour, and Olympic athletes. Those are category labels, not a published client roster.

---

<!-- source: brain/about/people.md -->

# People on the site

Canonical public bios live on `about.html` and `media-kit.html`. Keep those pages and this file in sync.

## Dr. Jason Amstutz

- Role: Founder and Lead Practitioner. Patients call him Dr. J.
- Credentials: DC, CCSP, RTP, CSCS
- Portrait: `/assets/about/dr-jason-amstutz-portrait.png`, `/images/jason.jpg`
- Focus: pelvis-first methodology under Guy Voyer, DO. Musculoskeletal, visceral, and neurological function as one system. Space and flow in the joints, fluidity and elasticity in tissue, organization across the kinetic chain.
- Founded LINK Pro to give practitioners a cohesive system instead of a collection of techniques.
- Personally delivers clinical treatment.

Short press bio on the media kit:

> Dr. Jason Amstutz, DC, is the founder and lead practitioner of LINK Pro in Costa Mesa, California. His pelvis-first methodology addresses musculoskeletal, visceral, and neurological function as one connected system.

## Max Karish

- Role: Lead ELDOA Instructor
- Credentials: California Certified Massage Therapist, Certified ELDOA Trainer, SomaTraining and SomaTherapy Practitioner. Media kit short form: CMT, Certified ELDOA Trainer, SomaTraining and SomaTherapy Practitioner.
- Portrait: `/images/max.jpg`
- Background: Los Angeles, gymnastics, martial arts, running, skateboarding. Came to ELDOA after chronic issues. Draws on Guy Voyer and Paul Chek.
- About and classes use Max Karish. Prefer that form unless a credential is confirmed. He leads small-group training with Rex Butler on `/classes`.

## Nicolette David

- Role: Director of Yoga and Somatic Education
- Teaching since 2001. Yoga focus since 2008.
- 200-hour trainings, YogaWorks 300-hour mentor and guest lecturer. Created Virtue and Vinyasa, a 9-month, 300-hour continuing education program.
- Portrait: `/images/events/nicolette-david-retreat/nicolette-portrait.jpg`
- No credential line on About.

## Event faculty, not core staff pages

- Bryce Turner: co-instructor, Lumbo-Pelvic-Femoral Complex Workshop
- Scott Herrara: featured faculty on the archived Cranial Diaphragm event
- Ben Prentiss: instructor for the February 27 and 28, 2027 training at `/ben-prentiss-training`. Prentiss Hockey Performance, Stamford, Connecticut. His system is called Quadcurrent. No portrait yet

## Name spellings

Use Guy Voyer, DO and Paul Chek. Classes currently prints VOYER and CHEK in all caps. Prefer the About spelling.

---

<!-- source: brain/about/people-offsite.md -->

# People not listed as practice staff

Keep important people here even when they should not appear on About or the media kit. They may be added to the site later.

## Dr. Rex Butler

- Doctor in the same building as LINK Pro
- Not necessarily part of the LINK Pro practice
- Named on `/classes` with Max Karish as a small-group training instructor
- Co-host with Dr. Jason Amstutz of the Ben Prentiss training at `/ben-prentiss-training`, where he is named as Dr. Rex Butler of Telos Method
- Do not add him to About, leadership, or the media kit unless that decision changes
- No credentials or bio are recorded here yet

## Others

Add names here when they matter internally and are not site-listed practitioners. Include why they matter and whether they may be published later.

---

<!-- source: brain/customers/customers.md -->

# Customers

Placeholder file. There is no internal customer roster, CRM export, or campaign calendar in this repo. Replace the placeholders with actual information when it exists. Do not invent names, contracts, or results.

## Folder guide

| Path | Contents |
|------|----------|
| [audiences.md](audiences.md) | Who the site speaks to |
| [testimonials.md](testimonials.md) | Canonical public quotes |

## Current customers

Unknown as a complete list.

Public signals only:

- Marquee categories: NFL, NHL, NBA athletes, 49ers, Hawks, PGA Tour, Olympic athletes
- Named public voices are testimonials, not a roster. See [testimonials.md](testimonials.md)
- Sample B2B page: San Jose Sharks staff proposal at `/sharks-proposal` (`noindex`)
- Rams page is a public microsite, not proof of a published team contract

## Potential customers worth pursuing

Placeholder. Infer only as audience types, not named accounts:

- Pro and Olympic-pipeline athletes and their performance staff
- Clinicians seeking SomaTherapy, ELDOA, and 2TLS education
- Young athletes and parents, via Peak Athleticism
- Teams and organizations for onsite education

Replace this list when real targets exist.

## Conversion

Current public path:

1. Land on a page
2. Book a Consultation to `/#contact`, or register for a course or event
3. Concierge follow-up is promised within 24 hours

The homepage form does not currently send. Course and event payment runs through Flute. Online courses then use email access links.

Strategies beyond that path are not documented. Add them here when they exist.

## Campaigns

No ongoing campaign calendar is in the repo.

Known public surfaces that behave like campaigns:

- Live event catalog and homepage featured events
- Instagram `@linkprosport`
- Sample Sharks pitch
- Rams coaching microsite
- Peak Athleticism landing page
- Small-group training interest list

Update this section when real campaigns are running.

---

<!-- source: brain/customers/audiences.md -->

# Audiences

Drawn from public pages. Not a customer list.

| Audience | Where they show up | What they are offered |
|----------|--------------------|------------------------|
| Elite and pro athletes | Homepage, media kit, blog | Concierge clinical care |
| High performers and age-group athletes | Reviews, blog | Assessment and treatment |
| Olympic hopefuls | Reviews, homepage | Clinical care |
| Parents | Google quotes, Peak | Pediatric awareness, youth ReConditioning |
| Young athletes | Peak Athleticism | Classes, barefoot and timing work |
| Clinicians and movement professionals | Courses, seminars, SomaTherapy | Continuing education |
| Coaches and parents of throwers | Peak throwing section | Shoulder and trunk gaps |
| Team staff | Sharks sample pitch, services "Team and Organization Training" | Onsite education |
| Yoga and somatics students | About, archived retreat | Classes, retreats |

Voice skill primary readers for education copy: PTs, manual therapists, chiropractors, osteopaths, coaches, athletes.

Clinical homepage copy currently leans elite athlete. Education pages lean practitioner. Keep the audience matched to the page.

---

<!-- source: brain/customers/testimonials.md -->

# Testimonials

Canonical source: `reviews.html`. Homepage cards and `js/site-quotes.js` sometimes shorten or paraphrase these. Prefer the Reviews wording.

Do not share identifiable athlete details without consent. Media kit rule.

## Reviews page

**Taka**, Assistant Athletic Trainer, Atlanta Hawks

> Jason brought a depth of anatomical knowledge that really stood out. He didn't just review structures — he connected them directly to specific techniques that can improve joint movement and function in our athletes. The clarity and precision in his teaching gave me new tools I can use right away to support performance and longevity on the court.

Published quotes stay verbatim, including punctuation. New marketing copy still follows the no-em-dash rule in `brain/voice/voice.md`.

**R.M.**, 2014 Olympic Hopeful

> Dr Jason Amstutz is truly one-of-a-kind. I was a 2014 Olympic hopeful and just missed going to Sochi. With that said this gentleman is as good at his profession as I am at mine. I've literally received physical therapy, adjustments, and the best recovery solutions from the top doctors in the world. The ones that are employed for our Olympic athletes. This guy is easily above par with any other medical treatment I've ever received. His bedside manner is the best I've ever experienced. Truly one-of-a-kind and gracious in what he does. Thanks Dr. J!!

**C.L.**, Age Group Athlete

> As an age group athlete, I've seen multiple Drs and chiropractors for various issues. I feel like Dr. Amstutz was able to pinpoint where the issue was originating from, so I can work towards correcting it, rather than simply putting a bandaid. The entire staff at Link was helpful and incredibly knowledgeable. Not to mention the facility is top notch.

C.L. says "Link" and "bandaid." Keep the published quote intact when displaying the review. New brand copy still uses LINK Pro.

## Other public quotes

These appear in `js/site-quotes.js` and are labeled Google reviews. They are not on `reviews.html`.

- Justin N., Google review, Parent: took three kids to Dr. Jason Amstutz and recommends him, especially to parents.
- Deets, Google review: names Link Medical Center, describes a period of barely being able to walk.
- Sylvia Wesley, Google review: pain for a long time, sleep improved after 4 visits.

Peak page quotes Bill Knowles on physical literacy. That is a cited line, not a LINK Pro client review.

## Placeholder

A fuller testimonial bank, permissions, and photo releases are not in the repo. Add them here when they exist.

---

<!-- source: brain/services/services.md -->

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

---

<!-- source: brain/services/current.md -->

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

---

<!-- source: brain/services/past.md -->

# Past and archived offerings

Pages may still load after a catalog archive.

| Offering | URL | Notes |
|----------|-----|--------|
| Fascia and 2TLS Upper Limb | `/seminar-upper-limb` | Archived. Historical tuition $1,500. June 7 to 9, Newport Beach |
| Fascia Normalization and 2TLS Lower Limb | `/seminar-lower-limb` | Archived. Historical tuition $1,500. Day One $417 for first-time SomaTherapy students. September 25 to 27, Costa Mesa |
| Cranial Diaphragm feat. Scott Herrara | `/cranial-diaphragm` | Archived. Registration was not open. August 1 to 5, Dallas |
| Nicolette David retreat | `/nicolette-david-retreat` | Archived from catalogs. Page stays up. Baja, Nov 11 to 15. Rooms: shared bunk $1,350, king single $2,350, king double $3,150 |
| Free yoga session | `/free-yoga-session` | Unlisted audio session tied to the retreat. `noindex` |
| Lower limb course survey | `/lower-limb-survey` | Unlisted feedback form after the Lower Limb seminar |

Homepage in-person seminar grid is commented out. Do not restore it without a product decision.

Add ended courses, classes, or campaigns here when they leave the live catalog.

---

<!-- source: brain/services/ideas.md -->

# Service ideas and unfinished offers

Not approved launches. Capture ideas here so they are not mistaken for live services.

## Already half-public

- Small-group training is the current class on `/classes`. The interest form is a test run: name, email, optional phone
- Cranial Diaphragm: page exists, registration was not open, now archived
- Pelvis 3.0 price: live at $150, catalog comment still calls the amount a placeholder

## Site TODOs that affect offers

From `TODO.md`:

- Restore paywalled enroll buttons for Pelvis 3.0 and LLIP if they were opened for review
- Confirm Pelvis 3.0 catalog price
- Dedicated press email
- Working consult form backend

## Open product questions

- Three-seminar bundle price and whether the bundle still makes sense while Upper and Lower Limb are archived
- Whether `/somatherapy` should be linked from Services or About
- Rex Butler is named on `/classes` as a small-group instructor. He is still not on About or the media kit

Add new service ideas below this line. Mark each as idea, not live.

