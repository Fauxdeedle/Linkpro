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

Alternate charcoal and cream sections. Keep generous vertical space. Do not crowd labels against headlines. Labels usually sit `20px` to `24px` above the title.
