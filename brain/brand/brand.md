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
