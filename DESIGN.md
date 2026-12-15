# Design System — Leaf Professional Salon & Spa

## Stack
- framework: React 19 + Vite 8 + React Router 7
- styling: Custom CSS architecture (`src/styles/base.css`, `components.css`, `pages.css`, lazy `dashboard.css`)
- components: Custom editorial primitives (`src/components/ui.jsx`, `Lightbox.jsx`, `OrderTimeline.jsx`, `ProductArt.jsx`)
- animation: GSAP 3.15 (`ScrollTrigger`, `SplitText`, `@gsap/react`), Lenis 1.3 (desktop smooth scroll), OGL WebGL (`SpectralTiles`, `FlexCarousel`), SVG `RibbonType`, `LogoLoader`
- icons: Minimal inline stroke SVGs (`1.5px–1.8px` round caps)

## Aesthetic Direction
**Luxury Botanical Editorial** for a real Madurai salon & spa — warm architectural ivory balanced against deep forest and emerald greens, restrained antique champagne gold accents, and authoritative Cormorant Garamond + DM Sans typography.

### Non-Negotiable Taste Guardrails
1. **No AI-slop chrome**: No `✦` sparkles, no tracked-out ALL-CAPS eyebrows above every heading, no animated laser `BorderTrail` beams, no holographic `GlareHover` sheen on photography, no acid-lime Matrix ASCII shaders, no cartoon floating chatbot mascots, no artificial `01/02/03` numbering on non-sequential lists.
2. **Typography carries authority**: Use Cormorant Garamond scale and rhythm cleanly without splitting every headline into plain + italic-gold fragments. Reserve italic emphasis sparingly for the hero signature line and genuine editorial callouts.
3. **One memorable motion moment per section**: Keep the bespoke `SpectralTiles` WebGL hero, curved `LogoLoader` curtain, desktop pinned `ServicesRail`, interactive `FlexCarousel`, undulating `RibbonType`, split-line reveals, and cursor-following occasion preview — optimized for 60fps and gracefully adapted for mobile and `prefers-reduced-motion`.
4. **Honest customer-facing copy**: Zero developer TODOs (`Demo testimonial`, `Sample catalogue placeholder`, `DEMO MODE` public ribbon) visible on public storefront pages.

## Tokens
- `bg-forest`: `#031c18` (deep sanctuary canvas)
- `bg-emerald`: `#062e27` (primary dark surface & buttons)
- `bg-green`: `#0b4035` / hover `#155346` (interactive botanical accent)
- `bg-ivory`: `#f7f3ea` / deep `#efe9dc` / surface `#fffdf8` (primary light canvas)
- `bg-sage`: `#a9b8a0` / parchment `#e4e6dc` (editorial accent bands)
- `brand-gold`: `#c9a45c` / soft `#e0c98b` (restrained metallic accent)
- `ink-primary`: `#162c27` (14.4:1 on ivory — AAA)
- `ink-soft`: `#3d524a` (7.5:1 on ivory — AAA)
- `ink-meta`: `#4f635b` (5.6:1 on ivory — AA+)
- `mist-on-dark`: `#c9d4cc` (10.8:1 on forest — AAA)
- `line-light`: `rgba(6, 46, 39, 0.14)` / `line-dark`: `rgba(247, 243, 234, 0.14)`
- `radius`: `18px` (cards), `24px` (framed panels), `999px` (pills)
- `shadow-surface`: `0 2px 6px rgba(3, 28, 24, 0.06), 0 18px 42px -18px rgba(3, 28, 24, 0.16)`
- `shadow-elevated`: `0 4px 12px rgba(3, 28, 24, 0.14), 0 28px 64px -24px rgba(3, 28, 24, 0.42)`
- `font-display`: `'Cormorant Garamond', Georgia, serif`
- `font-body`: `'DM Sans', system-ui, sans-serif`

## Components
- `src/layout/Header.jsx` — Unified floating dock navbar that lifts on scroll (React Bits Pro Navbar 12 pattern) with sliding rounded-rectangle active indicator, dark glass dropdowns, and in-place expanding mobile menu card
- `src/layout/Footer.jsx` — Editorial pre-footer invitation + structured 4-column footer
- `src/layout/CtaRing.jsx` — Clean botanical closing invitation section (replaced SaaS glowing watch-dial)
- `src/components/ui.jsx` — `useSeo`, `SectionLabel`, `ProductMedia`, `StatusPill`, `TextLink`, `Field`, `Spinner`
- `src/components/Lightbox.jsx` — Accessible fullscreen gallery viewer with keyboard trap and mobile swipe/controls
- `src/components/OrderTimeline.jsx` — 6-stage horizontal/vertical order progress tracker
- `src/components/ProductArt.jsx` — Brand-palette illustrated product packaging SVG
- `src/components/reactbits/FlexCarousel.jsx` — Liquid-lens WebGL service carousel (optimized progressive reveal)
- `src/motion/SmoothScroll.jsx` — Desktop Lenis + GSAP ticker sync, native mobile scroll, reliable hash scrolling
- `src/motion/LogoLoader.jsx` — Fast 1.5s brand emblem stroke + leaf-curtain intro (home first-visit only)
- `src/motion/SpectralTiles.jsx` — Tuned glass-tile WebGL hero shader (mobile DPR cap, cached bounds, visibility pause)
- `src/motion/RibbonType.jsx` — Scroll-velocity reactive SVG fabric ribbon (optimized path sampling, no per-frame drop-shadow)
- `src/motion/RibbonTrail.jsx` — Desktop fine-pointer champagne silk cursor trail (idle-pausing, unmounted on touch)
- `src/motion/reveal.jsx` — Batched `usePageMotion` scroll reveals, SplitText lines, clip wipes, parallax

## Decisions
- 2026-12-15 — Audit & Design System Reset: Created `DESIGN.md` and `UI_AUDIT.md`. Raised muted text contrast (`--ink-soft`, `--ink-meta`, `--mist`) above WCAG AA 4.5:1. Removed `BorderTrail`, `GlareHover`, `GradientASCII`, floating cartoon `Leafy` widget, public `DEMO MODE` ribbon, `✦` sparkles, fake `000→100` loader counter, and mechanical italic-gold headline splits. Added `vercel.json` SPA routing and dynamic Firebase chunk loading.
