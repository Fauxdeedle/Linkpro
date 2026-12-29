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
