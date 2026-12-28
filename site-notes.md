# LINK Pro site notes

Human-facing notes about how the site works and how to change it safely. Add new sections here as the site grows (booking, courses, payments, content, etc.).

---

## Navigation bar

Every public page uses the **same** top navigation—the same layout and behavior as the homepage.

### What visitors see

- **Logo (left):** Triangle icon + “LINK Pro” → home (`/`).
- **Menu (right):** A gold Menu control on every screen size. It opens a panel that slides in from the right. On a phone the panel fills the screen and the logo hides while it is open. Close sits in the same corner, with an icon beside the label.
- **Menu items:** About and Courses expand in place. About opens Practitioners (`/about`) and Services (`/services`). Courses opens Live Courses (`/live-events`), Video Courses (`/courses`), and Training (`/classes`). Peak (`/peak-athleticism`) and Blog (`/blog`) are direct links. Labels are white, gold on hover or when that item is the open section or the current page, and the other top-level labels fade while one is active.
- **Book a Consultation:** Gold button at the bottom of the panel → contact / booking on the home page (`/#contact`).

**Not in the main nav (by design):** Reviews, SomaTherapy, Rams, Media Kit, individual courses, seminars, retreats, sales pages, and individual blog posts. Those are reached from page content or the footer (Reviews is still linked from the Rams footer). Small-group training is a section of `/classes`.

### Scroll behavior (most pages)

- At the **top of the page**, the bar is **transparent** so it sits over dark heroes (home, about, courses, etc.).
- After scrolling down about **80px**, the bar gets a **dark, blurred background** so links stay readable.
- On **checkout success / cancel** pages (light cream background), the bar stays **solid dark** from the start so white link text is always visible. Those pages use `body class="nav-surface-light"`.

### How to change the nav

The site is static HTML. Nav markup is maintained in one template and **copied into each page** with a small script (so every page loads with nav already in the HTML—good for SEO and no “flash” of missing header).

| What you want to change | Edit this file |
|-------------------------|----------------|
| Link labels, order, or URLs | `components/site-nav.html` |
| Colors, spacing, panel and submenu motion | `css/site-nav.css` |
| Scroll threshold, open/close, submenu drill-in, smooth scroll to `#contact` | `js/site-nav.js` |
| Which page shows the “current” link highlight | `scripts/build-nav.js` (`activeByFile` map) |

**After any nav change:**

1. Run: `npm run build:nav`
2. Commit the component/CSS/JS **and** the HTML files that the script updated.

**Adding a new page to the site:** Include the nav placeholders and assets on that page (see `.cursor/rules/site-navigation.mdc` or copy an existing page’s `<head>` / body markers), register the file in `scripts/build-nav.js`, then run `npm run build:nav`.

### URLs

Nav links use **root-relative** paths (`/about`, `/courses`, `/#contact`) so they work from any folder (e.g. blog posts under `/blog/…`). URLs omit `.html` in the browser (Vercel `cleanUrls`; local dev via `npm start` uses the same rules in `server/index.js`).

### Diagrams and detail

- **Page link map (flowchart):** `docs/site-navigation.md`
- **Agent / dev checklist:** `.cursor/rules/site-navigation.mdc`

---

## Flute hosted checkout

Paid courses, seminars, bundles, and retreat rooms use
[Flute Checkout](https://developer.flute.com/docs/online-payments/flute-checkout).
Payment fields live on Flute's hosted page; LINK Pro only creates and verifies
payment sessions from server-side routes.

### Checkout flow

Online courses (`pelvis-1`, `pelvis-3`, `llip`) start on the course page.

1. **View course** opens that course page.
2. If the browser cookie already belongs to an email with that course, the lessons load.
3. Otherwise the page asks for an email and posts it to `/api/access/continue`.
4. When that email has the course, the site sends a one-time link and shows `/access-link-sent`. The link signs the browser in. Typing the email does not.
5. When that email does not have the course, the backend creates a Flute session and the browser goes to its `checkoutUrl`. A direct call to `/api/create-checkout-session` for an owned online course is refused.

Seminars and retreats still open `/checkout.html?product={productId}` and post the product ID and email to `/api/create-checkout-session`. An old online-course checkout link uses the same email check: a cookie that already has the course returns to the course page, an entitled email goes to `/access-link-sent`, and any other email continues to Flute.

The backend looks up the trusted price in `server/config/products.js`. Flute substitutes the session ID into the configured return URL and sends the visitor to `checkout-success.html`. The return page calls `/api/checkout-session/{sessionId}`. The backend confirms both payment-session status `Completed` and a documented successful transaction status before showing enrollment confirmation.

Never put an amount in the browser request or trust the return URL by itself.

### Product setup

Flute does **not** need a separate dashboard product, API client, or webhook for
each offering. All offerings share one merchant configuration. Each item does
need a catalog entry in `server/config/products.js` with an ID, name, amount,
and success URL, plus a matching checkout link on the site.

Current IDs are `pelvis-1`, `llip`, `seminar-upper-limb`,
`seminar-lower-limb`, `seminar-trunk-pelvis`, `seminar-bundle`,
`retreat-shared-bunk`, `retreat-king-single`,
`retreat-king-double`, and `eldoa-class`. Optional environment-based price overrides are listed
in `.env.example`. The Tuesday class is `$30` unless `FLUTE_AMOUNT_ELDOA_CLASS` is set to another whole-dollar amount.

### Configuration and maintenance

- Required server variables: `FLUTE_CLIENT_ID`, `FLUTE_CLIENT_SECRET`, and
  `FLUTE_ENVIRONMENT`.
- Vercel's deployment URL is used automatically to build Flute's absolute
  `returnUrl`. Set `BASE_URL` only to override it with a canonical custom
  domain or when running outside Vercel.
- Session creation and verification live in `lib/checkout.js`; Flute HTTP calls
  live in `lib/flute.js`.
- Express routes under `server/routes/` and Vercel functions under `api/` must
  return the same response shapes.
- Run `npm test` after changing products, session payloads, or payment-status
  handling.
- See `flute-checkout.md` for setup, endpoint, and webhook details.
- Completed payments are also written to the purchase sheet. See **Purchase sheet** below.

---

## Peak Athleticism (sub-brand page)

Young-athlete **ReConditioning** sub-brand landing page. Dark theme and bronze accents match the Peak Athleticism logo.

### What visitors see

- **URL:** `/peak-athleticism` (`peak-athleticism.html`)
- **Hero:** Sub-brand eyebrow, headline, short subhead, logo image on the right (stacked on mobile)
- **Body (loaded from JSON):** Intro, three “How we ReCondition” pillars, method + class info callout, expandable “What parents & coaches should know” topics, optional shoulder/throwing section, quotes, and a **Book a consultation** CTA → `/#contact`
- **Nav:** Global site nav; link label **Peak** → `/peak-athleticism` (`data-nav-id="peak"`; active on this page via `scripts/build-nav.js`)
- **Discovery:** Peak stays in the top menu. The Classes page no longer carries a Peak card.

### How to update copy (no HTML edits)

All public text lives in one file:

| What you want to change | Edit this file |
|-------------------------|----------------|
| Headlines, paragraphs, pillars, topics, quotes, CTA, SEO title/description | `content/peak-athleticism.json` |
| Page layout, colors, typography, hero structure | `peak-athleticism.html` (inline `<style>`) |
| How sections are built from JSON (new block types, field names) | `js/sales-page.js` (`pageType`: `program`) |
| Logo image | `images/peak-athleticism-logo.png` |

**After JSON-only changes:** Save and deploy—no `npm run build:nav` unless you also changed nav.

**Reference:** Original info sheet archive: `content/peak-info-source.md` (not shown on the site).

### JSON structure (quick map)

- `meta` — browser title and meta description
- `hero` — eyebrow, headline, subheadline, logo alt text (headline/subhead also appear in the static hero in HTML until JS runs; keep JSON in sync with hero IDs or rely on JS to overwrite on load)
- `intro` — lead line + paragraph array
- `pillars` — array of `{ title, body }` (three cards)
- `method` — title + paragraphs; paired on the page with `classes` (title, scheduleNote, details list)
- `topics` — accordion sections: `{ title, points[] }`
- `throwing` — optional youth throwing/shoulder block (omit or empty to hide)
- `quotes` — blockquote strings
- `cta` — title, body, buttonText, buttonHref

The `_comment` key at the top of the JSON is for editors only; the renderer ignores unknown keys.

### Technical notes

- On load, `js/sales-page.js` fetches `/content/peak-athleticism.json` and injects HTML into `#peak-content`. Hero fields `#peak-hero-eyebrow`, `#peak-hero-headline`, `#peak-hero-sub` are updated from the same JSON.
- If the fetch fails, visitors see a short error message in the content area.
- Scroll-in animations use the same `.reveal` / `.visible` pattern as other pages (observer attached after render).

### Adding a new page like this

Pattern: static HTML shell + data file + small render script. Register the HTML file in `scripts/build-nav.js`, add nav markers + `/css/site-nav.css` + `/js/site-nav.js`, run `npm run build:nav`, and document the content file here.

---

## Client sales / pitch pages

Shareable one-off pages for prospective clients (custom course proposals, onsite training packages, etc.). You typically **email the direct URL**—most pitch pages are **not** in the main nav or footer. Cursor can scaffold these with the **create-sales-page** skill (`.cursor/skills/create-sales-page/SKILL.md`); the steps below are the same workflow by hand.

### Example (footer-linked test page)

- **URL:** `/sharks-proposal` (`sharks-proposal.html`)
- **Content:** `content/sharks-proposal.json` (`pageType`: `proposal`)
- **Source archive:** `content/sharks-proposal-source.md` (from client doc; not public)
- **Assets:** `images/sales/sharks/`
- **Discovery:** Footer link **Client pitch (sample)** on main site pages (internal preview only—not the pattern for real client pitches)
- **SEO:** `noindex, nofollow` on client pitches by default (set in JSON `meta.robots` and/or the HTML shell)

### Building a new sales page (checklist)

**1. Choose a slug and page type**

| `pageType` | Use for | Reference |
|------------|---------|-----------|
| `proposal` | Client-specific pitch (letter, outline, pricing table) | `sharks-proposal.html`, `content/sharks-proposal.json` |
| `program` | Sub-brand or program landing (pillars, topics, quotes) | `peak-athleticism.html`, `content/peak-athleticism.json` |

- **Slug:** lowercase, hyphenated (e.g. `acme-fc-proposal`).
- **Public URL:** `https://your-domain.com/{slug}` (file `{slug}.html` at repo root; Vercel `cleanUrls` drops `.html`).

**2. Archive the source brief (optional but recommended)**

Save the Word doc / email / notes as `content/{slug}-source.md`. This file is for editors only—not linked on the site.

**3. Create the JSON**

```bash
cp content/sales-page-template.json content/{slug}.json
```

- Set `"pageType": "proposal"` or `"program"`.
- For **program** pages, start from `content/peak-athleticism.json` instead of the template.
- Fill `meta`, `hero`, body sections, `pricing` (proposals), and `cta`.
- Client pitches: include `"robots": "noindex, nofollow"` under `meta` unless you want search indexing.

**4. Add images**

Put logos and diagrams in `images/sales/{slug}/` and reference paths in JSON (e.g. `hero.logos`, `figure.src`).

**5. Create the HTML shell**

**Proposal:**

```bash
cp sales/sales-page-template.html {slug}.html
```

Replace template placeholders (`{{SLUG}}`, `{{PAGE_TITLE}}`, etc.). Tune `:root` CSS variables in the `<style>` block for client colors (see Sharks teal vs Peak bronze). Required on `<body>`:

- `data-sales-content="/content/{slug}.json"`
- `data-sales-mount="sales-content"`
- `data-sales-css-prefix="sales"`

Include nav placeholders, `/css/site-nav.css`, `/js/site-nav.js`, and `<script src="/js/sales-page.js" defer></script>`.

**Program:** copy `peak-athleticism.html`, point `data-sales-content` at your JSON, use `data-sales-mount="peak-content"` and `data-sales-css-prefix="peak"`.

**6. Register the page and build nav**

In `scripts/build-nav.js`, add to `activeByFile`:

```javascript
'{slug}.html': null,
```

Use `null` unless the page should highlight a nav item (most pitches stay `null`). Then:

```bash
npm run build:nav
```

Commit `{slug}.html` and any other HTML files the script updated.

**7. Footer and main nav (defaults)**

| Discovery | Default for client pitches |
|-----------|----------------------------|
| Main nav (`components/site-nav.html`) | **Do not add** |
| Site footer | **Do not add** (send URL only) |
| Exception | Demo/test pages (like Sharks sample) may add a footer link on the same pages that link Media Kit |

**8. Deploy and share**

- **JSON-only edits:** save and deploy—no `build:nav` needed.
- **New HTML page:** deploy after step 6.

Share with the client:

```text
https://your-domain.com/{slug}
```

Local preview: `npm start` → `http://localhost:8080/{slug}`.

### How the pieces fit together

| Piece | Role |
|-------|------|
| `{slug}.html` | Shell: hero placeholders, theme CSS, nav, mount div (`#sales-content` or `#peak-content`) |
| `content/{slug}.json` | All public copy; must include `pageType` |
| `js/sales-page.js` | Fetches JSON from `body[data-sales-content]` and renders sections |
| `scripts/build-nav.js` | Registers the HTML file for nav injection |

Proposal JSON highlights: `letter`, `sections`, `prepWork`, `days`, `includedMaterials`, `pricing`, `cta`. Program JSON highlights: `intro`, `pillars`, `method`, `classes`, `topics`, optional `throwing`, `quotes`, `cta` (see Peak section above).

### Updating an existing pitch

| Change | Action |
|--------|--------|
| Wording, prices, dates | Edit `content/{slug}.json` only → deploy |
| Colors, layout, hero structure | Edit `{slug}.html` → deploy |
| New section type for all pitches | Extend `js/sales-page.js` + document field names here |

### Templates and skill

- HTML starter: `sales/sales-page-template.html`
- JSON starter: `content/sales-page-template.json`
- Agent workflow: `.cursor/skills/create-sales-page/SKILL.md` (includes required copy-paste URL output)

---

## Online course lesson videos (YouTube)

Course pages (e.g. `pelvis-1-course.html`) list lessons in a JavaScript `lessons` array at the bottom of the page. Each lesson can include an optional **`youtube`** field.

### Link a video to a lesson

1. Upload the lesson video to the [LINK Pro Sport YouTube channel](https://www.youtube.com/@linkprosport) and set visibility to **Unlisted** (not Private—private videos cannot embed).
2. In YouTube Studio, open the video and copy the **Share** link or browser URL.
3. Open the course HTML file (e.g. `pelvis-1-course.html`) and find the `lessons` array in the `<script>` block.
4. Paste the URL or 11-character video ID into the matching lesson’s `youtube` property. Lesson order in the array matches the curriculum list on the page (first object = Lesson 1).

```javascript
{
  title: 'The Pelvis as the Foundation',
  duration: '18 min',
  description: '...',
  youtube: 'https://youtu.be/XXXXXXXXXXX'
}
```

Accepted formats: raw video ID, `youtube.com/watch?v=…`, `youtu.be/…`, `/embed/…`, or `/shorts/…`.

5. Save and deploy. Opening that lesson shows a 16:9 embed instead of the placeholder.

### Behavior

- **No `youtube` or empty string:** visitors see the “Course video placeholder” block.
- **Closing the lesson modal** clears the embed so playback stops.
- New courses copied from `courses/course-template.html` include the same embed logic automatically.

### Files

| What | File |
|------|------|
| Live Pelvis 1.0 lessons + video IDs | `pelvis-1-course.html` |
| Pelvis 3.0 lessons (3: Part One, Part Two, Part Three) | `pelvis-3-course.html` |
| Lower Limb Injury Prevention lessons | `llip-course.html` |
| Template for new courses | `courses/course-template.html` |
| Agent checklist for new courses | `.cursor/skills/create-course/SKILL.md` |

---

## Grant course access

Use this when someone should have an online course without going through checkout. The command saves their email in the course-access store (Upstash Redis) and writes one row per course on the Purchases sheet.

Deploying the site does not grant anyone. Run the command on your computer, from the repo, after `main` includes `scripts/grant-access.js`.

### Which courses

| Course | Put this in the CSV |
|--------|---------------------|
| Pelvis 1.0 | `pelvis-1` |
| Pelvis 3.0 | `pelvis-3` |
| Lower Limb Injury Prevention | `llip` |

Seminars and retreats are skipped. They are not online courses.

### The CSV

Keep the file outside the repo. One row per email and course. A header row is optional.

```csv
email,courseId
someone@example.com,pelvis-1
someone@example.com,llip
```

To add more people later, edit that file and run the command again. You can replace the old rows or add new ones under them. An email and course that already have access stay as they are in Redis. The sheet updates that person’s existing row instead of adding a second one.

### Run it

```bash
node scripts/grant-access.js /tmp/linkpro-grant.csv
```

A finished grant prints `Store: redis`, `Granted` with a count, and `sheet append` or `sheet update` for each course.

The person opens that course and enters the same email. If the address has that course, the site emails a one-time link and shows `/access-link-sent`. Opening the link signs them in. An email with a different course still goes to payment for the one they do not have. This command does not send that email itself.

### Local `.env`

The command reads `.env` next to `package.json`. It does not read `.env.local` or `.env.example`. Pulling `main` leaves `.env` alone, because that file is gitignored.

| Variable | Role |
|----------|------|
| `UPSTASH_REDIS_REST_URL` | Redis REST URL. Course access is stored here |
| `UPSTASH_REDIS_REST_TOKEN` | Redis REST token |
| `GOOGLE_SHEETS_SPREADSHEET_ID` | Purchases spreadsheet |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Account that can edit the sheet |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | That account’s private key |

The site reads `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` first. When that pair is empty, it uses Vercel’s `PAY_CHECK_KV_REST_API_URL` and `PAY_CHECK_KV_REST_API_TOKEN`, then `KV_REST_API_URL` and `KV_REST_API_TOKEN`. Use the read-write token, not the read-only token. Leave `ENTITLEMENT_FILE` unset so the grant is stored in production Redis. A login email is sent only when that store already has the course for the address. An address without the course goes to checkout and Resend is not called.

If the Redis variables are missing, the command stops with `Refusing to grant` and writes nothing. If Redis succeeds and the sheet write does not, it prints `Access was saved, but the purchase sheet was not updated.` Run the same CSV again to fill in the sheet.

### Where the pieces live

| What | File |
|------|------|
| The command | `scripts/grant-access.js` |
| Course ids and Redis | `lib/entitlements.js` |
| Sheet row for a manual grant | `lib/purchase-sheet.js` (`recordManualGrant`) |
| Agent checklist | `.cursor/skills/grant-course-access/SKILL.md` |

Sheet columns and the `manual:{email}:{courseId}` session id are under **Purchase sheet** below.

---

## Purchase sheet

Completed course, seminar, and retreat payments are logged in a Google Sheet. One row is one Flute payment session. The same person buying two things gets two rows. A webhook retry updates the existing row instead of adding a second one. A manual course grant from `scripts/grant-access.js` is also one row, keyed by `manual:{email}:{courseId}`.

This sheet is one purchase log. The same six fields are also saved for the admin hub, in Upstash Redis when those variables are set, or in `data/purchases.json` on a local machine. Online course access still lives in the entitlement store. Payments from before this sheet was turned on are not backfilled. A payment already on the sheet still shows in the hub. A payment that reaches only the hub log shows there too.

### When a row appears

1. Flute sends `payment_session.completed` to `/api/webhooks/flute`. The site grants online course access when the product is an online course, then writes the sheet and the hub log.
2. If the buyer lands on the success page, that check writes the same row to both places. Seminars and retreats are included even though they do not unlock a course.
3. `node scripts/grant-access.js` saves online course access, then writes one row per course to the sheet and the hub log. The Session ID is `manual:{email}:{courseId}`. Amount is left blank. Running the same grant again updates that row. Seminars and retreats in the CSV are skipped and are not written. The full steps are under **Grant course access** above.

The sheet write and the hub log do not depend on each other. A failure on the success page does not block the buyer. A failure of either write on the webhook makes Flute retry. Both payment writes use the Flute session id, so they stay one row in each place. A Redis grant whose sheet write does not happen exits with an error after access has been saved. A hub-log failure exits with an error as well. Running the same CSV again updates the manual row.

### Inbox copy

A paid live event also sends one email when that Purchases row is first added. Seminars, retreats, the seminar bundle, and generated events are included. Online courses stay on the sheet only.

The email goes to `EVENT_NOTIFY_EMAIL`, or to `SURVEY_NOTIFY_EMAIL` when that is unset. The From address is `ACCESS_EMAIL_FROM`. Reply-To is the buyer. The message names the event, the buyer email, the whole-dollar amount, and the Flute session id.

The success page and the webhook share that send. Whichever write adds the row sends the email. A later write for the same session updates the row and does not send again. If the sheet is not configured, only the webhook sends the email. A mail failure is logged and does not change the payment or the sheet. If `RESEND_API_KEY`, `ACCESS_EMAIL_FROM`, or a notify address is missing, the registration is logged and no email is sent.

### The columns

The `Purchases` tab, row 1, must stay exactly:

`Timestamp | Email | Product | Product ID | Amount | Session ID`

| Column | What it is |
|--------|------------|
| Timestamp | When the site recorded the row, ISO 8601 UTC |
| Email | Buyer email, lowercased |
| Product | Name from `server/config/products.js`. An ELDOA class payment appends the booked Tuesday, for example `ELDOA Group Class, 2027-01-05 9:00 AM` |
| Product ID | Catalog id, such as `pelvis-1` or `seminar-bundle` |
| Amount | Whole dollars from that catalog entry for a payment. A live event on sale records the sale price. Blank for a manual grant |
| Session ID | Flute payment session id, or `manual:{email}:{courseId}` for a grant from `scripts/grant-access.js`. This is the key for updates |

### How to update the sheet

Safe to do in Google Sheets:

- Read, filter, and sort for yourself. The site finds a row by Session ID, not by row order.
- Add notes in columns to the right of Session ID (column G and onward). Updates only rewrite columns A–F.
- Fix a typo in a Product or Email cell. A later write for that same Session ID will overwrite columns A–F. A payment rewrite uses the catalog amount. A manual-grant rewrite leaves Amount blank.

Do not:

- Rename, reorder, or insert columns in A–F. The site refuses to write until row 1 matches the six headers above. Webhooks then fail until it matches again.
- Rename the tab unless you also set `GOOGLE_SHEETS_TAB` in Vercel to the new name and redeploy.
- Put a real-looking value in Session ID on a hand-typed row unless it is that payment’s Flute session id, or a manual grant id `manual:{email}:{courseId}`. A later write with the same id replaces that row. Leave those manual ids as the script wrote them.
- Delete row 1.

Adding a new course, seminar, or retreat does not require a sheet edit. Add the product in `server/config/products.js` and point a checkout link at it. The next purchase uses that product’s name and price.

Changing the price in the catalog changes the amount on future rows only. Existing rows stay as they were written.

To change the columns themselves, update both places in one change, then redeploy:

1. `HEADERS` in `lib/purchase-sheet.js`
2. Row 1 of the live `Purchases` tab, same names, same order

Until those match, new purchases are not logged.

### Configuration

Set these in Vercel (Production, and Preview if you want it there) and in local `.env`. Saving variables does not update the running site. Redeploy after you add or change them.

| Variable | Role |
|----------|------|
| `GOOGLE_SHEETS_SPREADSHEET_ID` | The id between `/d/` and `/edit` in the sheet URL |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `client_email` from the service-account JSON |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | PEM private key. A value with `\n` between lines is fine |
| `GOOGLE_SHEETS_TAB` | Optional. Defaults to `Purchases` |

Share the spreadsheet with the service-account email as **Editor**. If any of the first three variables is missing, payments still complete and the sheet is left unchanged.

Code: `lib/purchase-sheet.js`, called from `lib/webhooks.js`, `grantPaidCheckout` in `lib/checkout.js`, and `scripts/grant-access.js`. Setup steps also live in `flute-checkout.md`. Agent checklist: `.cursor/rules/purchase-sheet.mdc`.

---

## Lower Limb course survey

Unlisted feedback page for people who attended **Fascia Normalization and 2TLS Treatment of the Lower Limb** with Dr. Jason Amstutz. Send the direct link after the course. It is not in the nav, footer, homepage, or courses list.

- **URL:** `/lower-limb-survey` (`lower-limb-survey.html`)
- **Local:** `http://localhost:8080/lower-limb-survey`
- **Production:** `https://www.linkprosport.com/lower-limb-survey`
- **SEO:** `noindex, nofollow`. Anyone with the link can open it. There is no password.

The questions match the previous course form: name, email, an optional news signup, course-format checkboxes, five agreement scales, and the written prompts (lectures, teaching method, three-day versus four-day format, practice application, one-sentence value, and an “aha moment”).

Submitting posts to `/api/event-survey`. The server emails the full response through Resend. The From address is `ACCESS_EMAIL_FROM`. The To address is `SURVEY_NOTIFY_EMAIL`. Reply-To is the attendee’s email. The news checkbox is included in that email only. It does not add anyone to a mailing list.

If `RESEND_API_KEY`, `ACCESS_EMAIL_FROM`, or `SURVEY_NOTIFY_EMAIL` is missing, the page asks the visitor to try again. Responses are not stored anywhere else.

Set `SURVEY_NOTIFY_EMAIL` in Vercel (and in local `.env` when testing). The example value is `concierge@linkmedicalcenter.com`.

---

## ELDOA morning class

The Tuesday 9:00 AM class is the public ELDOA and small-group training offering. Visitors register for a specific Tuesday from the homepage `#eldoa` block and from `/classes#signup`. `/small-group-training` permanently redirects to `/classes`. Existing rows on the old `Small Group Training` sheet tab stay untouched.

- **URLs:** `/` (`#eldoa`) and `/classes` (`#signup`)
- **Price:** `$30`, or the whole-dollar `FLUTE_AMOUNT_ELDOA_CLASS` override
- **Product id:** `eldoa-class`

The form requires a Tuesday date and an email. Name and phone are optional contact details for class updates. A phone number is checked only when one is entered. The picker lists the next four Tuesdays in Pacific time. Today's class drops off once 9:00 AM has passed. Groups of 1 to 6 are descriptive. Checkout does not cap sign-ups.

Submitting posts to `/api/create-checkout-session` and sends the buyer to Flute. `/checkout.html?product=eldoa-class` redirects to `/classes#signup`, so every purchase includes a date. After payment, `/checkout-success` confirms the booked Tuesday and links back to `/classes`. A retry goes to `/classes#signup`. Cancel returns to `/classes`.

`/api/flute-config` returns the live class price and available dates. Both pages read the price from there.

A paid sign-up writes the Purchases row with the date in the Product cell, for example `ELDOA Group Class, 2027-01-05 9:00 AM`. Product ID stays `eldoa-class`. The same payment is upserted to the `ELDOA Class Roster` tab:

`Timestamp | Class date | Email | Name | Phone | Session ID`

Override the tab name with `ELDOA_ROSTER_SHEET_TAB`. Do not point it at Purchases. The first recorded payment creates the tab when it is missing. Create the tab yourself if you want the headers in place before launch. A roster failure is retried by the webhook and does not block the buyer's confirmation. The concierge email includes the class date and any name and phone.

The sheet uses the same service account as Purchases: `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, and `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`.

---

## Training events

In-person seminars and the Baja retreat each have a page a visitor can open from the live events list at `/live-events`. The homepage leads with the first three events from that same calendar. The in-person seminar list in the homepage courses section is commented out, so those cards do not show there. The pages share one layout: hero, gold rule, gallery when photos exist, a cream details block, the instructor, and a register band. Colors match the homepage (charcoal, cream, gold). Online courses stay on `/courses`.

Generated pages:

- `/seminar-upper-limb` — June 7–9, Newport Beach, $1,500
- `/cranial-diaphragm` — August 1–5, Dallas, registration not open
- `/seminar-lower-limb` — September 25–27, Costa Mesa, $1,500
- `/seminar-trunk-pelvis` — December 4, 5, and 6, Costa Mesa, $1,500

The Baja retreat stays at `/nicolette-david-retreat`. That page is written by hand. The record is archived, so its card is off `/live-events` and off the homepage. The page itself stays up.

Catalog cards link to the event page. Register lives on that page. A card with `catalog.href` opens that partner page instead, and LINK Pro does not take payment for it. The list price is what Flute charges. While a sale is on, the catalog and the page header show the percent off, the list price struck through, and the sale price, and Flute charges that sale price. The sale stays on through its end date in Pacific time, then the list price is charged again. A student rate written in the page copy is text only. After payment, Upper Limb, Lower Limb, and Trunk & Pelvis return to their own page. The three-seminar bundle still checks out from the bundle row and returns to `/live-events`.

### Admin hub

`/admin` is a private page for adding and changing live events. It is not in the public nav. The page uses the homepage colors: charcoal `#1A1A1A`, cream `#F5F0EB`, gold `#C4A265`, Bebas Neue titles, and Inter body text. Gold buttons are the primary actions.

The page is a section shell. Live Events and Archive Events sit beside each other. Later tools can be added the same way.

Set `ADMIN_HUB_PASSWORD` before anyone can sign in. If that variable is unset, `/admin` still loads, and sign-in, listing, editing, and archiving all fail.

Screens, in order:

1. **List.** Each generated event shows its name, date, and price, with **See more info** and **Archive**. Under the name is who has paid: email, amount, and paid date, newest first. A three-seminar bundle purchase is listed on Upper Limb, Lower Limb, and Trunk and Pelvis, marked Bundle. An event with no price says registration is not open. **Add new event** is the gold button. The hand-built Nicolette David retreat is not in this list.
2. **Detail.** Back, the event name, date, and price, the same signup list, an **Edit event** button, and a cream panel of the copy visitors see.
3. **Edit.** **Edit event** turns the name, date, price, and cream-panel copy into fields, and adds **On sale**, a whole percent off, and an optional end date. **Add new event** opens that same screen empty. **Save** writes. **Cancel** returns without writing. A sale needs a list price. The list price stays in the file. The sale price is that amount times the remaining percent, rounded to the nearest dollar. An expired sale is shown as off, so the next save clears it.
4. **Archive.** The button asks for confirmation, then takes the card off `/live-events` and off the homepage feature row. The event page, its price, and checkout stay. The record moves to **Archive Events**, where **Restore** puts it back on the live list. Signup rows stay. Payments already taken stay in Flute.

The signup list is the hub log and the Purchases sheet, merged by Session ID. If one of those cannot be read, the other is still shown and the page says so. If both cannot be read, the events still load. A refund is not removed from either copy. The paid date is shown in Pacific time.

A new event is listed on the live events page and the homepage (`listOn` is `["events", "home"]`). The URL and `productId` stay fixed when the name later changes. Once a price is set, `productId` is the slug and Flute charges that whole-dollar amount, or the rounded sale price while a sale is active. No price means no checkout, the same as Cranial Diaphragm. One product per event.

Instructor, gallery, and schedule already stored on an event stay in the file. A new event uses the instructor from `content/events/_template.json`. Saving a different event does not rewrite the December Trunk & Pelvis page. A record with `pageMode` `static` cannot be edited or archived. An archived event keeps `archived: true` in its JSON file and is left out of both catalogs.

On a local server, Save writes `content/events/{slug}.json` and rebuilds that page plus the two catalogs. On Vercel, Save commits those files to the `admin/live-events` branch and opens a pull request into `main`. The live site changes when that pull request is merged. Further saves are added to the same branch, and the hub reads that branch so the next edit includes the earlier ones. The token needs contents access. Permission to open pull requests adds the review link. A save still lands on the review branch when that permission is missing. `ADMIN_GITHUB_BRANCH` can name a different review branch. `ADMIN_GITHUB_BASE` can name a different base, and defaults to `main`. A review branch set to the base branch is treated as `admin/live-events`, so a save does not commit to `main`. If the token is missing on Vercel, Save fails and does not pretend the change was published. Leave the password and token unset until they are provided.

### Make a new event

1. Copy `content/events/_template.json` to `content/events/{slug}.json`. Use a lowercase hyphenated slug. The filename has to match the slug. `/fascia-intensive` comes from `content/events/fascia-intensive.json`.
2. Set `pageMode` to `generated`.
3. Set `status` to `upcoming` when people can register, or `coming-soon` when the page should exist without checkout.
4. Set `listOn` to `["events", "home"]` or `["events"]`. Set `sort` to control order. Lower numbers appear first. `courses` is still accepted as an alias for `events`.
5. Fill the catalog card, hero, details, instructor, gallery, and the register blurb. Leave `gallery` as `[]` when there are no photos. Leave `schedule` as `[]` when there is no day plan. Empty sections are left off the page.
6. Set a whole-dollar `price` when checkout should open. The build uses that amount, the event name, and `/{slug}.html` as the Flute product. `productId` is the slug. Leave the price out for a coming-soon event. Courses, the seminar bundle, and retreat rooms stay in `server/config/products.js`.
7. Run `npm run build:events`. The same write happens from `/admin` when you save there.

The command writes `{slug}.html`, refreshes the cards on `live-events.html` and the homepage featured row, and marks Live Events as the current nav item. It does not rewrite the commented-out seminar list in the homepage courses section.

### Edit an existing page

Edit `content/events/{slug}.json`, then run `npm run build:events` again. Do not hand-edit the generated `{slug}.html`. The next build replaces those edits.

`hero.titleHtml` and `hero.metaHtml` are inserted as HTML, so an italic word uses `<em>` and a line break uses `<br>`. Every other field is plain text.

### End or remove an event

- Set `status` to `ended` and rebuild. The card leaves the live events page and the homepage. The URL stays up and says “This training has ended.” Checkout is removed.
- Delete `content/events/{slug}.json` and rebuild to remove a generated page and its card.

The retreat record uses `pageMode: "static"`, `listOn: ["events"]`, and `archived: true`. Rebuilding leaves `nicolette-david-retreat.html` alone. Clearing `archived` puts the card back on `/live-events`. Deleting that JSON removes the card only.

### Fields

- `status` — `upcoming`, `coming-soon`, or `ended`
- `pageMode` — `generated` writes the HTML page. `static` only feeds the catalog.
- `listOn` — `events`, `home`, or both. `courses` still lists the event on `/live-events`.
- `sort` — catalog order
- `catalog` — month, days, title, location, summary, price label, and button text. `catalog.href` is an optional `https` URL. Cards open that page in a new tab, and no LINK Pro page is written. Use it with `pageMode: "static"` and leave `price` and `productId` out so checkout stays on the partner site. The homepage button uses the catalog button text.
- `price` — whole dollars Flute charges. Omit it, and `productId`, when registration is not open.
- `productId` — Flute checkout id. For a generated event this is the slug once a price is set.
- `hero`, `details`, `instructor`, `gallery`, `cta` — the page body
- `details.intro` — opening paragraphs. An array is several paragraphs.
- `details.registerLink` — optional text that links to the register band, such as `Register here.`
- `details.sections` — optional blocks for a longer page. Each section can include `heading`, `paragraphs`, `bullets`, `closing`, nested `blocks` (same fields), and `facts` (`label` and `text`). Set `details.label` and `details.heading` to `""` when those default titles should not appear. Leave `sections` out when a schedule list and logistics column are enough.

### Files

- `content/events/` — one JSON file per event, plus `_template.json`
- `lib/event-pages.js` — turns one event into HTML
- `scripts/build-events.js` — `npm run build:events`
- `css/event-page.css` — shared page styles
- `live-events.html` — full catalog cards sit between `<!-- LINKPRO_EVENTS_START -->` and `<!-- LINKPRO_EVENTS_END -->`
- `index.html` — the courses-section seminar list is commented out. Those same markers are plain labels inside that comment until the section is shown again.
- `index.html` — the first three upcoming events sit between `<!-- LINKPRO_FEATURED_EVENTS_START -->` and `<!-- LINKPRO_FEATURED_EVENTS_END -->`
- `/admin` — private hub that writes these JSON files and rebuilds the page and both catalogs

The homepage seminar block stays commented out. Do not add `LINKPRO_EVENTS` markers back to `index.html` or `courses.html`.

---

## (Add more sections below)

Examples you might add later: booking form behavior, Flute checkout flow, who to contact for domain/DNS, etc.
