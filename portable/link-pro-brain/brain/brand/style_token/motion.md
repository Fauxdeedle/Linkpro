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
