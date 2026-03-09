# Performance Test Report

**URL:** https://www.wikipedia.org
**Date:** 2026-03-09T02:12:59.412Z
**Tool:** Playwright Performance Test Suite

## Summary

| Metric | Count |
|--------|-------|
| Passed | 15 |
| Failed | 5 |
| Warnings | 3 |
| **Total Tests** | **23** |

## Key Performance Metrics

| Metric | Value | Status |
|--------|-------|--------|
| TTFB | 1827ms | Poor |
| DOM Content Loaded | 6984ms | Poor |
| Load Event | 8856ms | Poor |
| LCP | 8828ms | Poor |
| CLS | 0.0001 | Good |
| Total Resources | 7 | Good |
| Page Weight | 0.22MB | Good |
| DOM Elements | 1098 | Good |
| JS Bundle | 9.9KB | Good |
| CSS Bundle | 20.5KB | Good |

## Resource Breakdown

| Type | Count | Size |
|------|-------|------|
| image | 4 | 52.1KB |
| javascript | 2 | 9.9KB |
| other | 1 | 158.5KB |
| **Total** | **7** | **220.5KB** |

## Slowest Resources

| Resource | Duration | Size |
|----------|----------|------|
| wikipedia25-synthesizer-idle-light.webm | 1929ms | 158.5KB |
| wikipedia25-synthesizer-poster-light.webp | 1840ms | 15.9KB |
| Wikinews-logo_sister.png | 1513ms | 2.3KB |
| sprite-e49fbf32.svg | 1501ms | 18.1KB |
| Wikipedia-logo-v2.png | 1486ms | 15.8KB |
| gt-ie9-507b16b6be.js | 1481ms | 0.9KB |
| index-90de98612a.js | 1480ms | 9.1KB |

## Failures

### Time to First Byte (TTFB)
**Status:** FAIL
**Details:** 1827ms (threshold: <800ms good, <1800ms acceptable)

### DOM Content Loaded
**Status:** FAIL
**Details:** 6984ms (threshold: <2000ms good, <4000ms acceptable)

### Load Event Complete
**Status:** FAIL
**Details:** 8856ms (threshold: <3000ms good, <6000ms acceptable)

### Largest Contentful Paint (LCP)
**Status:** FAIL
**Details:** 8828ms (threshold: <2500ms good, <4000ms needs improvement)

### Mobile Page Load
**Status:** FAIL
**Details:** Load: 9249ms, TTFB: 2102ms, DCL: 7669ms

## Warnings

### Modern Image Formats
**Status:** WARN
**Details:** 0 of 1 image(s) use modern formats (WebP/AVIF)

### Slowest Resource
**Status:** WARN
**Details:** "wikipedia25-synthesizer-idle-light.webm" took 1929ms (158.5KB)

### Resource Compression
**Status:** WARN
**Details:** 2 compressed, 5 uncompressed (29% compression rate)

## Passed

- **Cumulative Layout Shift (CLS)** -- 0.0001 (threshold: <0.1 good, <0.25 needs improvement)
- **Total Resources** -- 7 requests, 220.5KB (0.22MB) total transfer size
- **Page Weight** -- 0.22MB total transfer (threshold: <2MB good, <5MB acceptable)
- **DOM Element Count** -- 1098 elements (threshold: <1500 good, <3000 acceptable)
- **DOM Max Depth** -- Max depth: 11 levels (threshold: <15 good, <32 acceptable)
- **Render-Blocking Resources** -- 0 render-blocking resource(s) found
- **Image Sizing** -- 0 of 1 image(s) are oversized (natural size >2x display size)
- **Lazy Loading** -- 0 of 1 image(s) use lazy loading
- **Resource Caching** -- 0 cached, 7 uncached of 7 resources (first visit)
- **Third-Party Resources** -- 0 third-party requests from 0 domain(s), 0.0KB total
- **Viewport Meta Tag** -- viewport: "initial-scale=1,user-scalable=yes"
- **Repeat Visit Performance** -- Load: 1916ms (first visit: 8856ms, 78.4% faster)
- **JavaScript Bundle Size** -- 9.9KB total JS across 2 script(s) (threshold: <300KB good, <1MB acceptable)
- **CSS Bundle Size** -- 20.5KB total CSS, 2 external + 3 inline stylesheet(s)
- **Resource Hints** -- 2 resource hint(s) found (preload/preconnect/dns-prefetch)

## Screenshots

| File | Description |
|------|-------------|
| 01-initial-load.png | Initial page load (desktop 1280x720) |
| 02-mobile-view.png | Mobile viewport (375x812) |
| 03-final-state.png | Final page state |

## Artifacts

- `resource-waterfall.json` -- Top 10 slowest resources
- `accessibility-snapshot.txt` -- Playwright accessibility tree
- `results.json` -- Full raw test results with all metrics
