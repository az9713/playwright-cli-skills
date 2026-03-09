# Heatmap Test Report

**URL:** https://tailwindcss.com
**Date:** 2026-03-09T01:53:57.734Z
**Tool:** Playwright (Chromium, headless)
**Viewports tested:** Desktop (1280x720), Tablet (768x1024), Mobile (375x812)

## Summary

| Metric | Count |
|--------|-------|
| Passed | 9 |
| Failed | 1 |
| Warnings | 3 |
| **Total** | **13** |

## Page Metrics

| Metric | Value |
|--------|-------|
| Total interactive elements | 108 |
| Visible interactive elements | 106 |
| Above-the-fold (desktop) | 11 |
| Page height | 11724px |
| Viewport scroll ratio | 16.28x |
| CTAs detected | 3 |
| Navigation links | 0 |

## Interactive Element Density by Zone

| Zone | Element Count |
|------|---------------|
| Top (0-25%) | 49 ||||||||||||||||||||||||||||||||||||||||||||||||| |
| Upper-middle (25-50%) | 6 |||||| |
| Lower-middle (50-75%) | 10 |||||||||| |
| Bottom (75-100%) | 40 |||||||||||||||||||||||||||||||||||||||| |

## Element Type Breakdown

| Type | Count |
|------|-------|
| link | 82 |
| button | 12 |
| pre | 6 |
| role="radio" | 3 |
| img | 1 |
| role="tabpanel" | 1 |
| input[text] | 1 |

## Detected CTAs

| Text | Position | Above Fold | Size |
|------|----------|------------|------|
| Docs | (889, 16) | Yes | 34x24 |
| Get started | (48, 577) | Yes | 108x40 |
| UI KitA starter kit for building your own component systems  | (840, 10304) | No | 400x136 |

## Smallest Click Targets

| Element | Text | Size | Area |
|---------|------|------|------|
| a | X | 10x17 | 163px2 |
| a |  | 20x20 | 400px2 |
| a | Blog | 30x17 | 502px2 |
| a | UI Kit | 36x17 | 607px2 |
| a | Blog | 30x24 | 709px2 |

## Failures

### Click target size >= 24x24px (WCAG AA 2.5.8)
**Status:** FAIL
**Details:** 18 of 94 clickable elements are smaller than 24x24px

## Warnings

### Click target size >= 44x44px (WCAG AAA 2.5.5)
**Status:** WARN
**Details:** 36 of 94 clickable elements are smaller than 44x44px

### Navigation link count
**Status:** WARN
**Details:** Found 0 links in navigation/header areas. 0 external links.

### Mobile tap target size >= 48x48px
**Status:** WARN
**Details:** 31 of 92 mobile interactive elements are smaller than 48x48px

## Passed

- **Interactive element count** -- Found 108 interactive elements (106 visible, 11 above the fold)
- **Link/interactive density distribution** -- Densest zone: "Top (0-25%)" with 49 elements. Distribution: Top (0-25%): 49, Upper-middle (25-50%): 6, Lower-middle (50-75%): 10, Bottom (75-100%): 40
- **CTA presence above the fold** -- Found 3 CTAs total, 2 above the fold. CTAs: "Docs", "Get started", "UI KitA starter kit for building your own component systems "
- **Page scroll depth** -- Page is 16.28x the viewport height (11724px total). ~1 content sections detected.
- **Mobile above-fold interactive elements** -- 7 interactive elements above the fold on mobile
- **Hover state visual feedback** -- Captured hover state on "v4.2" at (229, 28)
- **Lazy-loaded content detection** -- Media elements before scroll: 43, after full scroll: 43. Delta: 0
- **Interactive element type breakdown** -- Types: link: 82, button: 12, pre: 6, img: 1, role="tabpanel": 1, role="radio": 3, input[text]: 1
- **Link destination analysis** -- 82 total links: 20 internal, 62 external, 0 anchor links

## Screenshots & Artifacts

| File | Description |
|------|-------------|
| 01-desktop-fullpage.png | Full page screenshot (desktop 1280x720) |
| 02-desktop-above-fold.png | Above the fold (desktop) |
| 03-heatmap-overlay-fullpage.png | Interactive element heatmap overlay (full page) |
| 04-heatmap-overlay-above-fold.png | Heatmap overlay (above the fold) |
| 05-mobile-fullpage.png | Full page screenshot (mobile 375x812) |
| 06-mobile-above-fold.png | Above the fold (mobile) |
| 07-mobile-heatmap-overlay.png | Mobile heatmap overlay |
| 08-tablet-above-fold.png | Above the fold (tablet 768x1024) |
| 09-hover-state.png | Hover state capture |
| 10-scrolled-bottom.png | Page bottom after full scroll |
| interactive-elements.json | Raw interactive element data with coordinates |
| accessibility-snapshot.txt | Playwright ARIA tree (desktop) |
| accessibility-snapshot-mobile.txt | Playwright ARIA tree (mobile) |
| results.json | Structured test results |
