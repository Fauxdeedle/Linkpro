---
name: create-course
description: "Create a new LINK Pro online course page with hero, progress tracking, lesson list, and localStorage completion. Use when the user asks to add, build, or scaffold a new course page."
---

# Create a LINK Pro Course Page

Create self-contained static course pages that match the LINK Pro homepage design system and reuse the interaction model from `pelvis-1-course.html`.

## When to Use

Use this skill when the user wants to:
- add a new online course page
- scaffold another course like Pelvis 1.0
- create lesson lists with progress tracking

## Reference Files

| File | Purpose |
|------|---------|
| `courses/course-template.html` | Copy this to start a new course |
| `pelvis-1-course.html` | Working reference implementation |
| `index.html` | Homepage design tokens |
| `components/site-nav.html` | Shared nav markup (run `npm run build:nav` after changes) |
| `pelvis-1-course.html` | Course page with built-in nav markers |
| `courses.html` | Course catalog cards to link from |

## Workflow

### 1. Gather course inputs

Collect from the user (or infer from context):

| Input | Example | Used for |
|-------|---------|----------|
| `slug` | `pelvis-3` | filename, storage key, reset message |
| `title` | `Pelvis 3.0` | `<title>`, hero, reset confirm |
| `titleHtml` | `Pelvis <em>1.0</em>` | hero `<h1>` inner HTML |
| `series` | `Pelvis Series` | unused. Do not add a hero eyelet unless the request asks for one |
| `description` | paragraph text | hero description + meta description |
| `lessons` | array of `{ title, duration, description, youtube? }` | lesson list + modal (+ optional YouTube embed) |

**Slug rules:** lowercase, hyphenated, no spaces. Filename must be `{slug}-course.html`.

**Storage key:** `linkpro-{slug}-progress` — must be unique per course.

### 2. Create the course page

```bash
cp courses/course-template.html {slug}-course.html
```

Replace every `{{PLACEHOLDER}}` in the new file:

| Placeholder | Replace with |
|-------------|--------------|
| `{{SLUG}}` | course slug |
| `{{TITLE}}` | full course title |
| `{{TITLE_HTML}}` | hero heading inner HTML (e.g. `Pelvis <em>1.0</em>`) |
| `{{SERIES}}` | unused. Do not add a hero eyelet unless the request asks for one |
| `{{DESCRIPTION}}` | hero + meta description |
| `{{LESSON_COUNT}}` | number of lessons |
| `{{RESET_LABEL}}` | short name for reset confirm dialog |

Lesson videos are not in the HTML. Create `content/courses/{slug}.json`:

```json
{
  "lessons": [
    {
      "title": "Lesson Title",
      "duration": "18 min",
      "description": "Lesson summary shown in the modal.",
      "youtube": "dQw4w9WgXcQ"
    }
  ]
}
```

Omit `youtube` or use an empty string until the video is uploaded. Register the slug in `lib/entitlements.js` (`ONLINE_COURSE_IDS` and `COURSE_PATHS`), `lib/course-content.js` (`LESSON_FILES`), and `server/config/products.js` so checkout can sell it and the access check can serve the lessons.

The copied page already has one email form. It stays closed under the hero until **Continue course** is clicked. Continue posts to `/api/access/continue`. An email that has the course goes to `/access-link-sent` after the one-time link is sent. Any other email goes to payment. **Enroll to watch** goes to checkout. Point the catalog card at `/{slug}-course`, not at checkout.

Do **not** change CSS, HTML structure, or JavaScript behavior unless the user explicitly asks. Only swap course-specific content and the `storageKey` / slug values.

### 3. Link from the catalog

Update `courses.html` (and `index.html` `.courses` section if the course should appear on the homepage):

- Point the course card CTA to `/checkout.html?product={slug}`
- Match card title, description, price, and lesson count to the new course

Use relative links only (no `target="_blank"` for internal course pages).

### 4. Verify behavior

Start a local server and manually test:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/{slug}-course.html` and confirm:

1. Hero shows correct title, description, and lesson count
2. Progress starts at 0% with an empty bar
3. Opening a lesson shows the modal with correct content
4. Marking a lesson complete updates:
   - progress percentage and count
   - progress bar fill
   - lesson row (`Complete` label, checkmark, `Review` button)
   - hero CTA text (`Start` → `Continue` → `Review`)
5. Previous / next navigation works
6. Progress persists after page reload (`localStorage`)
7. Reset clears progress after confirmation
8. Mobile layout works at ~400px width

Use the `walkthrough-artifacts` skill if demo evidence is needed.

## Navigation

New course pages must use the shared site nav:

1. Include `<link rel="stylesheet" href="/css/site-nav.css">` in `<head>`.
2. After `<body>`, add `<!-- LINKPRO_NAV_START -->` and `<!-- LINKPRO_NAV_END -->` (run `npm run build:nav` to fill between them).
3. Add `<script src="/js/site-nav.js" defer></script>` before `</body>`.
4. Register the file in `scripts/build-nav.js` (`activeByFile`, usually `courses`).
5. Run `npm run build:analytics` so the page includes the Vercel Web Analytics snippet.

## Page Structure (do not remove)

Every course page includes these sections in order:

1. **Hero** — title, description, start/continue button, lesson count
2. **Progress** — percentage, count, animated bar (`role="progressbar"`)
3. **Curriculum** — dynamically rendered lesson list
4. **Lesson modal** — YouTube embed (when `lesson.youtube` is set) or placeholder, description, prev/next, mark complete
5. **Footer** — standard LINK Pro footer

## Styling Rules

Match the homepage (`index.html`) design system:

- Fonts: `Inter` (UI), `Bebas Neue` (headings), `Playfair Display` regular (quotes)
- Gold headline emphasis stays upright. Do not italicize it.
- Do not add an eyelet unless the request explicitly asks for one.
- Colors: `--charcoal`, `--cream`, `--gold`, `--gold-dark`
- Do not copy screenshot-specific styling from mockups
- Keep inline CSS in the page (this repo has no shared CSS bundle)

## Naming Conventions

| Item | Pattern | Example |
|------|---------|---------|
| File | `{slug}-course.html` | `pelvis-3-course.html` |
| Storage key | `linkpro-{slug}-progress` | `linkpro-pelvis-3-progress` |
| Page title | `{Title} Course — LINK Pro` | `Pelvis 3.0 Course — LINK Pro` |

## What Not to Do

- Do not put lesson titles or YouTube URLs in the HTML page
- Do not share one `localStorage` key across courses
- Do not add `youtube` values unless the user provides video IDs or URLs (placeholder is fine without them)
- Do not duplicate nav markup; edit `components/site-nav.html` and run `npm run build:nav`
- Do not change unrelated pages

## Example Request → Output

**User:** "Create a Pelvis 3.0 course with 3 lessons."

**Agent actions:**
1. Copy `courses/course-template.html` → `pelvis-3-course.html`
2. Fill placeholders for Pelvis 3.0 content and write `content/courses/pelvis-3.json`
3. Set `storageKey` to `linkpro-pelvis-3-progress`
4. Point the Pelvis 3.0 card in `courses.html` at `/pelvis-3-course`. The course page asks for an email: an address that already has the course is sent to `/access-link-sent` after the one-time link goes out, and any other address continues to payment.
5. Test progress flow locally
