# Design System Consistency Report

**URL:** https://tailwindcss.com
**Date:** 2026-03-09T02:08:28.936Z
**Tool:** Playwright (headless Chromium)
**Pages Tested:** 6

## Consistency Scorecard

| Category | Score | Details |
|----------|-------|---------|
| Visual Tokens | 3/10 | Colors, typography, spacing |
| Components | 7/10 | Buttons, inputs, cards, nav |
| Cross-Page | 10/10 | Layout, headers, backgrounds |
| **Overall** | **20/30** | |

## Summary

| Metric | Count |
|--------|-------|
| Passed | 20 |
| Failed | 3 |
| Warnings | 7 |
| **Total** | **30** |

## Pages Tested

1. https://tailwindcss.com
2. https://tailwindcss.com/
3. https://tailwindcss.com/docs
4. https://tailwindcss.com/blog
5. https://tailwindcss.com/showcase
6. https://tailwindcss.com/sponsor

## Failures

### TC-DC1: Color palette — max unique colors
**Status:** FAIL
**Details:** 221 unique colors found (target <=15). Too many unique colors suggest inconsistent design tokens.
**Values found:** rgb(0, 0, 0), lab(1.90334 0.278696 -5.48866), lab(47.7841 -0.393182 -10.0268), lab(35.164 -9.57692 -34.4068), oklab(0 0 0 / 0.2), lab(35.6337 -1.58697 -10.8425), lab(63.3038 -18.433 -51.0407), rgb(255, 255, 255), oklab(0.129999 -0.00404751 -0.027702 / 0.5), lab(65.5349 -2.25151 -14.5072), lab(64.5597 64.3615 -12.7988), lab(84.7652 -1.94535 -7.93337), lab(80.3307 -20.2945 -31.385), lab(98.1434 -0.369519 -1.05966), lab(56.9303 76.8162 -8.07021)

### TC-DC7: Spacing scale — consistent
**Status:** FAIL
**Details:** 78 unique spacing values (target <=20). Ad-hoc spacing suggests no design system.

### TC-DC8: Border radius consistent
**Status:** FAIL
**Details:** 13 unique border-radius values (target <=5)

## Warnings

### TC-DC4: Font size scale — consistent
**Status:** WARN
**Details:** 13 unique font sizes (target <=10). Consider consolidating.
**Values found:** 10, 12, 13, 14, 16, 17, 18, 20, 24, 30, 36, 40, 96

### TC-DC6: Line heights — consistent ratio
**Status:** WARN
**Details:** 16 unique line-height ratios (target <=5): 1, 1.2, 1.33, 1.43, 1.5, 1.56, 1.6, 1.65, 1.67, 1.71...

### TC-DC9: Shadow styles consistent
**Status:** WARN
**Details:** 18 unique box-shadow values (target <=5). Consider standardizing shadow tokens.

### TC-DC10: Icon sizing consistent
**Status:** WARN
**Details:** 13 unique icon sizes (target <=5): 159x20, 16x16, 5x5, 20x20, 10x10, 254x76, 112x72, 15x8, 72x72, 120x74

### TC-DC11: Buttons — same style for same type
**Status:** WARN
**Details:** 35 buttons with 6 bg colors and 7 border-radius variants

### TC-DC16: Headings — same style for same level
**Status:** WARN
**Details:** h1: 2 sizes (96px, 30px), 2 weights; h2: 3 sizes (40px, 18px, 16px), 3 weights; h3: 4 sizes (16px, 36px, 14px, 12px), 2 weights

### TC-DC17: Links — same color/underline treatment
**Status:** WARN
**Details:** 40 links with 5 different colors

## Passed

- **TC-DC2: Brand colors consistent across pages** — Primary colors appear consistently across tested pages
- **TC-DC3: Font families — max 3 unique** — 2 font families: inter, plexMono
- **TC-DC5: Font weights consistent** — 4 unique weights: 400, 500, 600, 700
- **TC-DC12: Input fields — same height, padding, border** — 3 inputs, 2 heights, 2 paddings
- **TC-DC13: Cards — consistent padding, shadow, radius** — No card elements found
- **TC-DC14: Navigation — same structure/style on all pages** — Only 1 page with nav — consistent by default
- **TC-DC15: Footer — identical across pages** — Footer consistent across 4 pages
- **TC-DC18: Alerts/badges — consistent colors** — No alert/badge elements found
- **TC-DC19: Avatar/image — consistent sizing** — No avatar elements found
- **TC-DC20: Table styling — consistent** — No tables found
- **TC-DC21: Page layout — consistent content width** — No main content container found
- **TC-DC22: Header height — same on all pages** — Header height: 7500px
- **TC-DC23: Sidebar width — consistent** — No sidebar found
- **TC-DC24: Content padding — same on all pages** — No main content padding found
- **TC-DC25: Background colors — consistent page backgrounds** — Body backgrounds: rgba(0, 0, 0, 0)
- **TC-DC26: Loading patterns — same spinner/skeleton** — No loading indicators visible (normal for loaded pages)
- **TC-DC27: Error patterns — same error style** — No error states visible (expected for working pages)
- **TC-DC28: Empty state patterns — consistent** — Empty state patterns found on 1 pages
- **TC-DC29: Animation patterns — same easing/duration** — 3 transition durations, 2 timing functions
- **TC-DC30: Responsive breakpoints — same across pages** — No CSS media query breakpoints detected (may use external stylesheets)

## Category Details

### 1. Visual Tokens (TC-DC1 — TC-DC10)

- **TC-DC1: Color palette — max unique colors** [FAIL] — 221 unique colors found (target <=15). Too many unique colors suggest inconsistent design tokens.
- **TC-DC2: Brand colors consistent across pages** [PASS] — Primary colors appear consistently across tested pages
- **TC-DC3: Font families — max 3 unique** [PASS] — 2 font families: inter, plexMono
- **TC-DC4: Font size scale — consistent** [WARN] — 13 unique font sizes (target <=10). Consider consolidating.
- **TC-DC5: Font weights consistent** [PASS] — 4 unique weights: 400, 500, 600, 700
- **TC-DC6: Line heights — consistent ratio** [WARN] — 16 unique line-height ratios (target <=5): 1, 1.2, 1.33, 1.43, 1.5, 1.56, 1.6, 1.65, 1.67, 1.71...
- **TC-DC7: Spacing scale — consistent** [FAIL] — 78 unique spacing values (target <=20). Ad-hoc spacing suggests no design system.
- **TC-DC8: Border radius consistent** [FAIL] — 13 unique border-radius values (target <=5)
- **TC-DC9: Shadow styles consistent** [WARN] — 18 unique box-shadow values (target <=5). Consider standardizing shadow tokens.
- **TC-DC10: Icon sizing consistent** [WARN] — 13 unique icon sizes (target <=5): 159x20, 16x16, 5x5, 20x20, 10x10, 254x76, 112x72, 15x8, 72x72, 120x74

### 2. Component Patterns (TC-DC11 — TC-DC20)

- **TC-DC11: Buttons — same style for same type** [WARN] — 35 buttons with 6 bg colors and 7 border-radius variants
- **TC-DC12: Input fields — same height, padding, border** [PASS] — 3 inputs, 2 heights, 2 paddings
- **TC-DC13: Cards — consistent padding, shadow, radius** [PASS] — No card elements found
- **TC-DC14: Navigation — same structure/style on all pages** [PASS] — Only 1 page with nav — consistent by default
- **TC-DC15: Footer — identical across pages** [PASS] — Footer consistent across 4 pages
- **TC-DC16: Headings — same style for same level** [WARN] — h1: 2 sizes (96px, 30px), 2 weights; h2: 3 sizes (40px, 18px, 16px), 3 weights; h3: 4 sizes (16px, 36px, 14px, 12px), 2 weights
- **TC-DC17: Links — same color/underline treatment** [WARN] — 40 links with 5 different colors
- **TC-DC18: Alerts/badges — consistent colors** [PASS] — No alert/badge elements found
- **TC-DC19: Avatar/image — consistent sizing** [PASS] — No avatar elements found
- **TC-DC20: Table styling — consistent** [PASS] — No tables found

### 3. Cross-Page Uniformity (TC-DC21 — TC-DC30)

- **TC-DC21: Page layout — consistent content width** [PASS] — No main content container found
- **TC-DC22: Header height — same on all pages** [PASS] — Header height: 7500px
- **TC-DC23: Sidebar width — consistent** [PASS] — No sidebar found
- **TC-DC24: Content padding — same on all pages** [PASS] — No main content padding found
- **TC-DC25: Background colors — consistent page backgrounds** [PASS] — Body backgrounds: rgba(0, 0, 0, 0)
- **TC-DC26: Loading patterns — same spinner/skeleton** [PASS] — No loading indicators visible (normal for loaded pages)
- **TC-DC27: Error patterns — same error style** [PASS] — No error states visible (expected for working pages)
- **TC-DC28: Empty state patterns — consistent** [PASS] — Empty state patterns found on 1 pages
- **TC-DC29: Animation patterns — same easing/duration** [PASS] — 3 transition durations, 2 timing functions
- **TC-DC30: Responsive breakpoints — same across pages** [PASS] — No CSS media query breakpoints detected (may use external stylesheets)

## Screenshots

| File | Description |
|------|-------------|
| 00-main-page.png | Main page (https://tailwindcss.com) |
| 01-visual-page-0.png | Visual tokens collection — page 0 |
| 01-visual-page-1.png | Visual tokens collection — page 1 |
| 01-visual-page-2.png | Visual tokens collection — page 2 |
| 01-visual-page-3.png | Visual tokens collection — page 3 |

## Artifacts

- `screenshots/` — Visual evidence for each page
- `snapshots/` — Accessibility tree snapshots per page
- `traces/` — Playwright trace files (visual-trace.zip, components-trace.zip, pages-trace.zip)
- `results.json` — Machine-readable test results
