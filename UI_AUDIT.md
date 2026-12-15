## UI Audit Report — 2026-12-15

### Score: 5.4 / 10 (Pre-Remediation)

| Category           | Score | Notes |
|--------------------|-------|-------|
| Visual Hierarchy   | 6/10  | Strong emerald/ivory editorial palette, undermined by 7+ tracked ALL-CAPS `✦` eyebrows per page, repetitive split-italic-gold headlines on every single section, and competing floating overlays (`DEMO MODE` pill + cartoon `Leafy` bot). |
| Typography         | 5/10  | Cormorant Garamond + DM Sans pairing is strong, but every heading mechanically applies `<em>` gold italics; body metadata (`--ink-meta: #6a7b72` on `#f7f3ea`) falls to ~3.9:1 contrast (below WCAG AA 4.5:1); `15.36px` form inputs trigger iOS Safari auto-zoom. |
| Depth & Layering   | 4/10  | Over-reliance on SaaS/AI-kit gimmicks: animated `BorderTrail` laser beams on 10+ cards, `GlareHover` holographic sheen on 12+ photos, `CtaRing` glowing acid-lime watch-dial SVG (`820×820px`), `GradientASCII` green Matrix shader on Academy, and flat offset box-shadows (`17px 17px 0`) clipping mobile gutters. |
| Interactive States | 6/10  | Good focus-visible outline and pill indicator, but missing `type="button"` on non-submit buttons, mobile hover padding shifts sticking on tap, and `.page-loading` CSS cascade bug causing broken half-dark/half-ivory route flashes. |
| Responsiveness     | 5/10  | Hero CTAs crowd scroll indicator on short mobile screens; Contact facts narrow to crushed columns; Services hero `FlexCarousel` stays invisible for up to 3.5s on mobile; missing `safe-area-inset` padding; mobile dashboard drawer lacks backdrop dismiss; `OrderDrawer` 2-col grid cramps on small screens. |
| Accessibility      | 6/10  | Semantic landmarks and Lightbox focus trap exist, but muted contrast fails AA, `✦` characters pollute screen-reader output on `RibbonType`/lists, and non-sequential lists misuse `<ol>` with arbitrary `01/02/03` indices. |
| Motion             | 6/10  | Signature animations (`SpectralTiles`, `ServicesRail`, `RibbonType`, `LogoLoader`) are genuinely creative, but unoptimized: 4.95s blocking fake-counter loader, `RibbonTrail` clearing 2x canvas at 60fps while idle, `SpectralTiles` requesting missing `/media/hero.mp4` and calling `getBoundingClientRect()` every `pointermove`, `RibbonType` running SVG `drop-shadow` every frame, and Lenis intercepting mobile touch. |

### Top 5 Improvements (Highest ROI First)

1. **[Architecture & Routing — Vercel SPA + Bundle Split]** — Add `vercel.json` with clean SPA rewrites (excluding static/media extensions) and lazy-load `backend.firebase.js` (594 KB) only when Firebase env vars are present.
   ```js
   // Before (src/lib/backend.js) — eagerly bundles 594 KB Firebase SDK on every visit
   import { firebaseEnabled } from './firebase.js'
   import { firebaseBackend } from './backend.firebase.js'
   import { demoBackend } from './backend.demo.js'
   export const backend = firebaseEnabled ? firebaseBackend : demoBackend

   // After — 0 KB Firebase downloaded when running without Firebase config
   export const firebaseEnabled = Boolean(
     import.meta.env.VITE_FIREBASE_API_KEY &&
     import.meta.env.VITE_FIREBASE_PROJECT_ID &&
     import.meta.env.VITE_FIREBASE_APP_ID
   )
   // Dynamically imports './backend.firebase.js' only when firebaseEnabled === true
   ```

2. **[Depth & Visual Identity — Remove AI-Slop Chrome (`BorderTrail`, `GlareHover`, `CtaRing` dial, `GradientASCII`, `Leafy`, `✦`)]** — Replace SaaS/template chrome with restrained architectural surfaces, clean photography zoom, and a tailored editorial closing invitation.
   ```jsx
   // Before (src/components/ui.jsx & src/layout/CtaRing.jsx)
   <p className="eyebrow"><span className="eyebrow__star">✦</span>Signature services</p>
   <BorderTrail size={140} duration={9} />
   <svg className="cta-ring__art" viewBox="0 0 820 820">...</svg>

   // After — quiet typographic section label + architectural editorial card
   <p className="section-kicker">Signature services</p>
   <div className="cta-invite__card">...</div>
   ```

3. **[Motion & Performance — Fast Intro, Idle-Pausing Canvas, Progressive WebGL, No Missing MP4]** — Cut `LogoLoader` from 4.95s fake `000→100` to 1.5s emblem reveal on Home only; stop requesting nonexistent `/media/hero.mp4`; pause `RibbonTrail` when idle & unmount on touch; strip per-frame `drop-shadow` from `RibbonType`; disable Lenis on coarse-pointer mobile.
   ```js
   // Before (src/motion/RibbonTrail.jsx) — clears full-viewport canvas every frame forever
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
   ctx.clearRect(0, 0, innerWidth, innerHeight)
   if (energy < 0.004) return

   // After — pauses ticker when settled, wakes only on pointermove
   if (energy < 0.004 && !mouse.active) {
     if (hadPixels) { ctx.clearRect(0, 0, innerWidth, innerHeight); hadPixels = false }
     stopTicker()
     return
   }
   ```

4. **[Typography & Contrast — WCAG AA Tokens + Stop Split-Italic-Gold Formula]** — Darken `--ink-soft` (`#3d524a`) and `--ink-meta` (`#4f635b`) for >5.5:1 AA contrast; raise form inputs to `16px` (`1rem`) to prevent iOS Safari zoom; drop formulaic `<em>` gold phrase splits across interior headings.
   ```css
   /* Before (src/styles/base.css) — ~3.9:1 fails WCAG AA */
   --ink-soft: #61746b;
   --ink-meta: #6a7b72;

   /* After — 7.5:1 and 5.6:1 pass WCAG AA/AAA */
   --ink-soft: #3d524a;
   --ink-meta: #4f635b;
   ```

5. **[Responsiveness & Route Transitions — Fix `.page-loading--full` Cascade, Mobile Grids & Safe Areas]** — Fix CSS cascade order so route fallback spans full viewport cleanly; add safe-area insets; collapse Contact facts, mobile filters, Product buy bar, Footer columns, and Dashboard drawer/tables cleanly at mobile breakpoints; fix lazy-route hash scrolling (`/services#slug`).
   ```css
   /* Before (src/styles/base.css) — .page-loading overwrites min-height: 100vh */
   .page-loading--full { min-height: 100vh; background: var(--forest); }
   .page-loading { min-height: 40vh; padding: 120px 0; }

   /* After */
   .page-loading { display: grid; place-items: center; min-height: 40vh; padding: 96px 0; }
   .page-loading--full { min-height: 100svh; background: var(--forest); }
   ```
