# SEO Audit Report: https://www.wikipedia.org

**Date:** 2026-03-09
**Tool:** Playwright (Chromium, headless)
**Overall Score:** 75% (18/24 tests passed)

---

## Summary

| Category       | Passed | Failed | Total |
|----------------|--------|--------|-------|
| Meta Tags      | 5      | 1      | 6     |
| Content        | 1      | 1      | 2     |
| Social/Sharing | 0      | 2      | 2     |
| Technical      | 8      | 1      | 9     |
| Performance    | 1      | 1      | 2     |
| Crawlability   | 3      | 0      | 3     |
| **Total**      | **18** | **6**  | **24**|

---

## Test Results

### PASSED Tests

| # | Test | Details |
|---|------|---------|
| 1 | Title Tag | "Wikipedia" (9 chars) -- within recommended 60 char limit |
| 2 | Meta Description | 130 chars -- within recommended 160 char limit |
| 3 | Meta Viewport | `initial-scale=1,user-scalable=yes` |
| 4 | Character Encoding | UTF-8 |
| 5 | HTML lang Attribute | `en` |
| 6 | Robots Meta Tag | Not set (defaults to index, follow -- correct behavior) |
| 7 | Image Alt Text | 1 image found, all have alt attributes |
| 8 | Links Audit | 374 links (354 internal, 20 external), 0 links without text |
| 9 | Hreflang Tags | None present (acceptable for a multilingual portal page) |
| 10 | Favicon | Found at `https://www.wikipedia.org/static/favicon/wikipedia.ico` |
| 11 | HTTPS | Page served over HTTPS |
| 12 | Resource Hints | 2 preconnect hints (upload.wikimedia.org, en.wikipedia.org) |
| 13 | Mobile Responsiveness | No horizontal overflow at 375x667 viewport |
| 14 | Security Headers | HSTS enabled (`max-age=106384710; includeSubDomains; preload`) |
| 15 | robots.txt | Found and accessible; blocks misbehaved bots |
| 16 | Sitemap | Referenced in robots.txt |
| 17 | DOCTYPE | HTML5 (`<!DOCTYPE html>`) |
| 18 | URL Structure | Clean URL without excessive parameters |

### FAILED Tests

| # | Test | Issue | Severity | Recommendation |
|---|------|-------|----------|----------------|
| 1 | **Canonical URL** | Missing `<link rel="canonical">` tag | Medium | Add `<link rel="canonical" href="https://www.wikipedia.org/">` to prevent duplicate content issues |
| 2 | **Heading Structure** | 2 H1 tags found instead of 1 | Medium | Consolidate to a single H1 tag. Found: "Wikipedia -- The Free Encyclopedia" and "Wikipedia -- 25 years of the free encyclopedia" |
| 3 | **Open Graph Tags** | `og:url` tag is present but empty | Low | Set `og:url` to `https://www.wikipedia.org/`. Other OG tags (title, description, image, type) are present |
| 4 | **Twitter Card Tags** | All Twitter Card tags missing (`twitter:card`, `twitter:title`, `twitter:description`) | Medium | Add Twitter Card meta tags for better social sharing on X/Twitter |
| 5 | **Structured Data** | No JSON-LD or structured data found | Medium | Add Organization or WebSite schema markup to improve rich snippet eligibility |
| 6 | **Page Load Performance** | TTFB: 7428ms, DOM Content Loaded: 9189ms, Full Load: 11029ms | High | TTFB and load times exceed recommended thresholds (TTFB < 800ms, DCL < 3000ms). Note: measured from headless Chromium which may add latency |

---

## Detailed Findings

### Meta Tags Analysis

- **Title:** "Wikipedia" -- concise but could be more descriptive for SEO
- **Meta Description:** Present and well within 160-character limit
- **Viewport:** Correctly set with `user-scalable=yes` (accessibility-friendly)
- **Charset:** UTF-8 declared properly
- **Language:** `en` set on HTML element

### Open Graph Tags Present

| Tag | Value |
|-----|-------|
| og:title | Wikipedia, the free encyclopedia |
| og:type | website |
| og:description | Wikipedia is a free online encyclopedia... |
| og:image | https://upload.wikimedia.org/wikipedia/en/thumb/8/80/Wikipedia-logo-v2.svg/2244px-Wikipedia-logo-v2.svg.png |
| og:url | (empty string) |

### Heading Hierarchy

| Level | Count | Content (first entries) |
|-------|-------|------------------------|
| H1 | 2 | "Wikipedia -- The Free Encyclopedia", "Wikipedia -- 25 years of the free encyclopedia" |
| H2 | 6 | "Unlock birthday surprises on Wikipedia", language article counts |
| H3-H6 | 0 | None |

### Links Profile

- **Total links:** 374
- **Internal links:** 354 (94.7%)
- **External links:** 20 (5.3%)
- **Nofollow links:** 0
- **Links without text:** 0 (all links have accessible text)

### Performance Metrics

| Metric | Value | Threshold | Status |
|--------|-------|-----------|--------|
| TTFB | 7,428ms | < 800ms | FAIL |
| DOM Content Loaded | 9,189ms | < 3,000ms | FAIL |
| Full Load | 11,029ms | < 5,000ms | FAIL |
| Transfer Size | 26.7 KB | -- | OK |
| Decoded Body Size | 126.9 KB | -- | OK |

> Note: Performance metrics were measured from a headless Chromium instance. Real-world performance may differ. The high TTFB may reflect network conditions during the test.

### HTTP Response Headers

| Header | Value |
|--------|-------|
| HTTP Status | 200 |
| Content-Type | text/html |
| Cache-Control | s-maxage=86400, must-revalidate, max-age=3600 |
| Content-Encoding | gzip |
| Strict-Transport-Security | max-age=106384710; includeSubDomains; preload |
| Server | ATS/9.2.11 |
| X-Cache-Status | hit-front |

### Security Headers

| Header | Status |
|--------|--------|
| Strict-Transport-Security (HSTS) | Present |
| Content-Security-Policy | NOT SET |
| X-Frame-Options | NOT SET |
| X-Content-Type-Options | NOT SET |
| X-XSS-Protection | NOT SET |
| Referrer-Policy | NOT SET |

---

## Artifacts

| File | Description |
|------|-------------|
| [homepage.png](homepage.png) | Full-page screenshot (desktop 1280x720) |
| [mobile-view.png](mobile-view.png) | Full-page screenshot (mobile 375x667) |
| [homepage-snapshot.yaml](homepage-snapshot.yaml) | Accessibility tree snapshot |
| [seo-results.json](seo-results.json) | Raw JSON test results |
| [seo-audit.js](seo-audit.js) | Playwright test script used |

---

## Recommendations (Priority Order)

1. **HIGH -- Fix Page Performance:** Investigate server-side caching, CDN configuration, and optimize TTFB. Current load times are well above recommended thresholds.
2. **MEDIUM -- Add Canonical URL:** Add `<link rel="canonical" href="https://www.wikipedia.org/">` to the homepage.
3. **MEDIUM -- Fix Heading Structure:** Consolidate to a single H1 tag. The 25th anniversary banner should use H2 or a styled div.
4. **MEDIUM -- Add Twitter Card Tags:** Add `twitter:card`, `twitter:title`, and `twitter:description` meta tags.
5. **MEDIUM -- Add Structured Data:** Implement JSON-LD with Organization and/or WebSite schema for rich snippet eligibility.
6. **LOW -- Fix og:url:** The `og:url` meta tag is present but contains an empty value. Set it to `https://www.wikipedia.org/`.
