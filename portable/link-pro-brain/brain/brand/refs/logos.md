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
