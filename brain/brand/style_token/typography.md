# Typography

Loaded from `css/site-fonts.css` via Google Fonts.

| Role | Family | Fallback |
|------|--------|----------|
| Display | Bebas Neue | Impact, sans-serif |
| Body | Inter | -apple-system, BlinkMacSystemFont, sans-serif |
| Peak and Rams body | Archivo | system-ui, sans-serif |

CSS variables: `--font-display`, `--font-body`. Many pages alias display as `--serif` even though Bebas Neue is a sans display face.

## Display

- Heroes: `clamp(2.5rem, 5vw, 4rem)` on interior pages. Homepage hero is larger and split across lines.
- Weight on many pages is `700`. Bebas Neue is a single-weight face, so extra bolding is synthetic.
- Emphasis: one word or short phrase in `<em>`, italic, gold.
- Live headlines are often uppercase because of the face. New marketing headlines in the voice skill prefer sentence case unless the title is a formal course name. On the site, Bebas Neue still renders as caps. Keep the face. Write the source string in sentence case when the skill applies, unless matching an existing course or event title.

## Labels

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

## Do not

- Introduce a third display face on core LINK Pro pages
- Use Inter for hero titles
- Recolor italic emphasis to a non-gold accent on core pages
