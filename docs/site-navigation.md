# LINK Pro site navigation map

All public pages use the **same global nav** (from `components/site-nav.html`): a Menu control opens a slide-in panel. About expands to Practitioners (`/about`) and Services (`/services`). Courses expands to Live Courses (`/live-events`), Video Courses (`/courses`), and Training (`/classes`). Peak and Blog are direct links. Book a Consultation → `/#contact`. Reviews and Rams are not in the menu. Rams links to Reviews from its footer.

```mermaid
flowchart TB
  subgraph globalNav [Slide-in menu on every page]
    NAV["Logo → /"]
    NAV --> ABOUT["About"]
    ABOUT --> PRACT["Practitioners /about"]
    ABOUT --> SERVICES["Services /services"]
    NAV --> COURSES["Courses"]
    COURSES --> EVENTS["Live Courses /live-events"]
    COURSES --> VIDEO["Video Courses /courses"]
    COURSES --> TRAIN["Training /classes"]
    NAV --> PEAK["Peak /peak-athleticism"]
    NAV --> BLOG["Blog /blog"]
    NAV --> BOOK["Book a Consultation /#contact"]
  end

  subgraph pages [HTML pages]
    HOME["/ index.html"]
    ABOUT_P["about.html"]
    SERVICES_P["services.html"]
    SOMA["somatherapy.html"]
    CLASSES_P["classes.html"]
    SIGNUP["/classes#signup"]
    COURSES_P["courses.html"]
    EVENTS_P["live-events.html"]
    BLOG_P["blog.html"]
    REVIEWS_P["reviews.html"]
    RAMS["rams.html"]
    PEAK["peak-athleticism.html"]
    PELVIS["pelvis-1-course.html"]
    PELVIS3["pelvis-3-course.html"]
    LLIP["llip-course.html"]
    CHECKOK["checkout-success.html"]
    CHECKNO["checkout-cancel.html"]
  end

  subgraph blogPosts [Blog articles]
    POST1["blog/your-pain-has-an-address.html"]
    POST2["blog/what-pro-teams-know-about-the-pelvis.html"]
  end

  subgraph coursesAnchors [courses.html sections]
    ONLINE["#online"]
  end

  subgraph eventAnchors [live-events.html sections]
    SEMINARS["#seminars"]
    UPCOMING["#upcoming"]
  end

  subgraph homeSections [Home in-page anchors]
    CONTACT["#contact"]
    PHIL["#philosophy"]
    COURSES_SEC["#courses"]
  end

  HOME --- globalNav
  ABOUT_P --- globalNav
  SERVICES_P --- globalNav
  SOMA --- globalNav
  CLASSES_P --- globalNav
  COURSES_P --- globalNav
  EVENTS_P --- globalNav
  BLOG_P --- globalNav
  REVIEWS_P --- globalNav
  RAMS --- globalNav
  PELVIS --- globalNav
  PELVIS3 --- globalNav
  LLIP --- globalNav
  CHECKOK --- globalNav
  CHECKNO --- globalNav
  POST1 --- globalNav
  POST2 --- globalNav

  BLOG_P --> POST1
  BLOG_P --> POST2
  POST1 --> BLOG_P
  POST2 --> BLOG_P

  COURSES_P --> ONLINE
  EVENTS_P --> SEMINARS
  EVENTS_P --> UPCOMING
  COURSES_P --> PELVIS
  COURSES_P --> PELVIS3
  COURSES_P --> LLIP

  HOME --> CONTACT
  BOOK --> CONTACT
  HOME --> SIGNUP
  CLASSES_P --> SIGNUP

  subgraph checkoutFlow [Checkout - not in nav]
    FLUTE["Flute hosted checkout"]
  end

  COURSES_P --> FLUTE
  FLUTE --> CHECKOK
  FLUTE -.-> CHECKNO
  CHECKOK --> PELVIS
  CHECKOK --> COURSES_P
  CHECKNO --> COURSES_P
```

## Footer-only and external links

| From | To |
|------|-----|
| Most footers | `/blog`, `/rams`, `/#contact`, Instagram |
| Course cards (courses page) | `/pelvis-1-course.html`, `/pelvis-3-course.html`, `/llip-course.html` |
| Homepage Pelvis 3.0 / LLIP cards | External linkprosport.com and checkout |
| SomaTherapy | `/somatherapy` (content links; not in global nav) |
| Homepage ELDOA and Myofascial Stretching cards | `/#eldoa` |
| Homepage `#eldoa` | `/classes#signup` |
| Services ELDOA block | `/classes#signup` |
| About, Max Karish | `/classes#signup` |
| `/small-group-training` | `/classes` (permanent redirect) |
| Peak | `/peak-athleticism` (top menu; no longer a Classes page card) |

## Maintaining this map

When routes or nav links change, update `components/site-nav.html` and run `npm run build:nav`. See `.cursor/rules/site-navigation.mdc`.
