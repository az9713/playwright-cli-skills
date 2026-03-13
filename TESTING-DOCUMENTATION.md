# Playwright UI Testing Suite — Complete Documentation

**Version:** 1.0
**Date:** 2026-03-08
**Platform:** Playwright CLI v1.58.2 on Windows (MINGW64)
**Browsers:** Chromium 145, Firefox 146, WebKit 26.0

---

## Table of Contents

1. [Overview](#1-overview)
2. [Architecture](#2-architecture)
3. [Test Sites](#3-test-sites)
4. [Test Skills — Detailed Reference](#4-test-skills--detailed-reference)
   - [4.1 test-forms](#41-test-forms--form-validation--input-testing)
   - [4.2 test-a11y](#42-test-a11y--accessibility-testing-wcag-21-aa)
   - [4.3 test-responsive](#43-test-responsive--responsive-design--visual-adaptation)
   - [4.4 test-flows](#44-test-flows--user-flows--navigation)
   - [4.5 test-cross-browser](#45-test-cross-browser--cross-browser-consistency)
   - [4.6 test-security](#46-test-security--security-vulnerability-testing)
   - [4.7 test-perf](#47-test-perf--performance--core-web-vitals)
   - [4.8 test-seo](#48-test-seo--seo--meta-data)
   - [4.9 test-states](#49-test-states--ui-states--dynamic-behavior)
   - [4.10 test-links](#410-test-links--link-integrity--navigation)
   - [4.11 test-regression](#411-test-regression--visual-regression-detection)
   - [4.12 test-heatmap](#412-test-heatmap--attention--interaction-prediction)
   - [4.13 test-ux-writing](#413-test-ux-writing--micro-copy--content-quality)
   - [4.14 test-consistency](#414-test-consistency--design-system-consistency)
   - [4.15 test-conversion](#415-test-conversion--conversion--cognitive-load-analysis)
   - [4.16 test-all](#416-test-all--full-suite-orchestrator)
   - [4.17 test-generate](#417-test-generate--project-specific-test-generation)
5. [Test Receipts — How to Read Them](#5-test-receipts--how-to-read-them)
6. [Test Scripts Explained](#6-test-scripts-explained)
7. [Results Summary](#7-results-summary)
8. [Comprehensiveness Assessment](#8-comprehensiveness-assessment)
9. [Gaps and Recommended Future Tests](#9-gaps-and-recommended-future-tests)
10. [New Features (v1.1)](#10-new-features-v11)
11. [Acknowledgements](#11-acknowledgements)

---

## 1. Overview

This suite contains **17 testing skills** that together exercise **~517+ test cases** across 6 categories of web application quality:

| Category | Skills | Focus |
|----------|--------|-------|
| **Functional** | forms, flows, states, cross-browser, links | Does the app work correctly? |
| **Accessibility** | a11y | Can everyone use it? (WCAG 2.1 AA+) |
| **Visual** | responsive, regression, consistency | Does it look right everywhere? |
| **Performance** | perf | Is it fast? (Core Web Vitals) |
| **Content** | seo, ux-writing, conversion, heatmap | Is the content effective? |
| **Security** | security | Is it safe? (OWASP Top 10) |

Each skill is a **Claude Code slash command** (e.g., `/test-forms https://example.com`) that launches parallel browser sessions via `playwright-cli`, runs structured test cases, captures evidence (screenshots, accessibility snapshots, traces), and produces a markdown report with pass/fail results, severity ratings, and fix suggestions.

### How It Works

```
User runs:  /test-forms https://demoqa.com/automation-practice-form

Skill SKILL.md defines:
  ├── 27 test cases (TC-F1 through TC-F27)
  ├── 4 parallel browser sessions (happy, validation, boundary, advanced)
  └── Output structure (screenshots/, snapshots/, report.md)

Each agent:
  1. Checks prerequisites (auto-installs Playwright/browsers if missing)
  2. Opens a browser via `playwright-cli open <url> -s=<session-name>`
     (headless by default, or headed with --headed flag)
  3. Takes a snapshot (`playwright-cli snapshot -s=<session>`)
  4. Interacts with the page (fill, click, type, select)
  5. Captures screenshots (`playwright-cli screenshot -s=<session>`)
  6. Evaluates test assertions via `playwright-cli eval`
  7. Records results

After all agents complete:
  → Enters fix loop if any tests failed (up to 3 repair attempts)
  → Merges results into report.md with fix attempt history
  → Saves artifacts to test-results/<skill>/<timestamp>/
```

---

## 2. Architecture

### Skill Structure

Each skill lives at `.claude/skills/playwright-ui-testing/<skill-name>/SKILL.md` and defines:

- **Test case catalog** — Numbered TC-XX IDs with descriptions, expected results, and severity
- **Agent decomposition** — How test cases are split across parallel browser sessions
- **Session naming** — Unique session names to avoid conflicts (e.g., `forms-happy`, `resp-320`)
- **Output format** — Standard directory structure for artifacts

### Parallelism Model

Skills use two levels of parallelism:

1. **Inter-skill parallelism** — Multiple skills run simultaneously as independent Claude Code agents
2. **Intra-skill parallelism** — Each skill splits its test cases across 3-5 browser sessions that run concurrently

For example, `/test-responsive` opens 4 browser sessions simultaneously (320px, 768px, 1024px, 1440px), each running 18 test cases — producing 72 total checks in the time it takes to run 18.

### Output Structure

```
test-results/
├── TEST-RECEIPT.md              # Master summary across all skills
├── test-forms/
│   └── 20260308-181138/
│       ├── report.md            # Structured pass/fail report
│       ├── screenshots/         # PNG visual evidence
│       │   ├── 01-initial-form.png
│       │   └── 03-happy-path-success-modal.png
│       ├── snapshots/           # YAML accessibility tree captures
│       │   └── 01-initial-form.yaml
│       └── traces/              # Playwright trace files (replayable)
├── test-a11y/
│   ├── report.md
│   ├── 01-initial-page.png
│   ├── axe-full-results.json    # axe-core detailed output
│   └── accessibility-snapshot.txt
├── ... (one directory per skill)
└── full-suite/
    └── 20260308-195339/
        └── summary.md           # Orchestrator summary
```

---

## 3. Test Sites

Six websites were selected to exercise different aspects of each skill. Here's why each was chosen and what it brings to the test suite:

### TodoMVC (`https://demo.playwright.dev/todomvc`)

**Used by:** test-a11y, test-cross-browser, test-states, test-regression, test-all

A Playwright-maintained React single-page application. Selected because:
- **Stability** — Hosted by Playwright's own team, guaranteed uptime and consistent behavior
- **Predictability** — CRUD operations (create, read, update, delete), filters, and localStorage persistence are well-defined
- **Bot-friendly** — No CAPTCHAs, rate limits, or authentication barriers
- **Minimal surface area** — Perfect for testing core functionality without noise from ads or third-party scripts

**Limitations:** No forms, images, multi-page navigation, or authentication — which means many test cases are legitimately skipped when running the full suite against it.

### SauceDemo (`https://www.saucedemo.com`)

**Used by:** test-flows, test-ux-writing

A purpose-built test automation site by Sauce Labs with published credentials (`standard_user`/`secret_sauce`). Selected because:
- **Full e-commerce flow** — Login → browse → cart → checkout → confirmation
- **Known credentials** — Printed on the login page, designed for automated testing
- **Error states** — Locked users, invalid credentials, missing checkout fields
- **UX writing issues** — Intentionally imperfect error messages and labels for testing

### DemoQA (`https://demoqa.com/automation-practice-form`)

**Used by:** test-forms

A rich practice form with every input type. Selected because:
- **Input diversity** — Text, email, radio buttons, checkboxes, date pickers, file upload, multi-select dropdowns, autocomplete
- **Cascading dropdowns** — State/City dependent selection
- **Validation** — Required fields, pattern matching, visual feedback (red/green borders)
- **Real-world messiness** — Google Ads scripts, React compatibility issues, missing error messages

### Wikipedia (`https://www.wikipedia.org`)

**Used by:** test-perf, test-seo

The world's most visited reference site. Selected because:
- **Real performance profile** — Not a synthetic benchmark; has images, scripts, and varying CDN behavior
- **Excellent SEO fundamentals** — Strong meta tags, hreflang, structured content, robots.txt
- **Known gaps** — Missing Twitter cards, no JSON-LD, duplicate H1 tags (anniversary banner)
- **Lightweight page** — Only 220KB and 7 requests, making it a useful contrast to heavy SPAs

### Tailwind CSS (`https://tailwindcss.com`)

**Used by:** test-responsive, test-links, test-heatmap, test-consistency, test-conversion

The Tailwind CSS framework's marketing and documentation site. Selected because:
- **Gold-standard responsive design** — Built with Tailwind itself, excellent multi-viewport behavior
- **Dark mode** — Native dark mode support for testing color scheme switching
- **Rich link ecosystem** — Internal docs, external GitHub/npm links, showcase sites
- **Design system showcase** — Many visual tokens (colors, spacing, typography) to audit for consistency
- **Conversion-oriented** — CTAs ("Get started", "Docs"), progressive disclosure, trust signals

### Juice Shop (`https://juice-shop.herokuapp.com`)

**Used by:** test-security

OWASP's intentionally vulnerable web application, designed for security training. Selected because:
- **Ethical target** — Explicitly designed to be attacked; no authorization concerns
- **Known vulnerabilities** — SQL injection, XSS, IDOR, path traversal, exposed endpoints
- **Real web stack** — Node.js/Express with Angular frontend, representing realistic attack surface
- **Challenge system** — Built-in scoreboard confirms successful exploitation

---

## 4. Test Skills — Detailed Reference

---

### 4.1 test-forms — Form Validation & Input Testing

**Command:** `/test-forms <url>`
**Test Cases:** 27 (TC-F1 through TC-F27)
**Agents:** 4 parallel sessions (happy, validation, boundary, advanced)
**Site Tested:** DemoQA automation practice form

#### What It Tests

This skill validates form behavior across four dimensions:

| Agent | Focus | Test Cases | What's Checked |
|-------|-------|------------|----------------|
| **Happy Path** | Valid submissions | TC-F1 to F6 | Does the form accept valid data? Does the confirmation appear? Do cascading dropdowns work? |
| **Validation** | Invalid input handling | TC-F7 to F13 | Are empty submissions blocked? Do required fields show errors? Is invalid email rejected? |
| **Boundary** | Edge cases & security | TC-F14 to F19 | Are XSS payloads treated as text? Is SQL injection handled? Does `<script>` execute? |
| **Advanced** | Semantics & UX | TC-F20 to F27 | Does Enter key submit? Are labels associated? Are autocomplete attributes set? |

#### Results Interpretation

**Result:** 19 passed, 5 failed, 3 info (70% pass rate)

The DemoQA form handles core functionality well — valid submissions work, validation catches invalid input, and XSS/SQL injection payloads are safely treated as plain text. The failures reveal UX gaps:

| Finding | Severity | Meaning |
|---------|----------|---------|
| No descriptive error messages (F12) | Major | Users see only red/green borders, no text explaining what's wrong. Colorblind users are completely blocked. |
| JavaScript error on modal close (F22) | Major | `TypeError: Lr.findDOMNode` — a React 19 incompatibility with deprecated `ReactDOM.findDOMNode()`. The success modal's close handler uses a library that hasn't been updated. |
| No real-time validation (F13) | Minor | Validation only fires on submit, not on blur. Users fill the entire form before learning about errors. |
| `autocomplete="off"` on names (F23) | Minor | Prevents browser autofill, adding friction for returning users. |
| `type="text"` on mobile field (F18) | Minor | Should be `type="tel"` for numeric keypad on mobile devices. |

**How to interpret:** A 70% pass rate on forms is concerning for a production site — the major findings (no error messages, JS errors) would cause user abandonment. For a demo/practice site like DemoQA, these findings are valuable training material.

---

### 4.2 test-a11y — Accessibility Testing (WCAG 2.1 AA+)

**Command:** `/test-a11y <url>`
**Test Cases:** 40 defined, 22 executed (due to site scope)
**Agents:** 4 parallel sessions (structure, keyboard, content, dynamic)
**Site Tested:** TodoMVC

#### What It Tests

Evaluates WCAG 2.1 Level AA compliance across four categories:

| Agent | Focus | What's Checked |
|-------|-------|----------------|
| **Structure** | Document semantics | `lang` attribute, heading hierarchy, landmarks (`<main>`, `<nav>`), page title, skip-nav link |
| **Keyboard** | Keyboard-only navigation | Tab order, focus indicators, Enter/Space activation, focus traps |
| **Content** | Visual accessibility | Color contrast ratios (4.5:1 for text, 3:1 for large text), image alt text, form labels |
| **Dynamic** | Interactive content | ARIA live regions, reduced motion support, zoom to 200% |

The skill uses **axe-core** (via `playwright-cli eval`) for automated WCAG checking and supplements it with manual checks that axe cannot perform (focus indicators, keyboard navigation flow, zoom behavior).

#### Results Interpretation

**Result:** 7 passed, 5 failed, 10 warnings (32% pass rate)

The low pass rate is driven by the many *warnings* (which are genuine issues, just lower severity than failures):

| Finding | Severity | Impact |
|---------|----------|--------|
| Color contrast 1.26:1 on H1 | Fail (Serious) | The "todos" heading is nearly invisible (#ebd7d7 on #f5f5f5). Users with low vision cannot read it. WCAG requires 3:1 for large text. |
| Filter links contrast 4.47:1 | Fail (Serious) | The All/Active/Completed links at 4.47:1 are just below the 4.5:1 threshold. |
| No `<label>` on input | Fail | Screen readers announce the input without context. The placeholder "What needs to be done?" is the only identification, and it disappears on focus. |
| No `<main>` landmark | Warning | Screen reader users cannot jump to main content. The app uses `<section class="todoapp">` without `role="main"`. |
| No skip-nav link | Warning | Keyboard users must tab through every element to reach the input. |
| Content not in landmarks | Warning | Page sections float outside ARIA landmark regions. |

**How to interpret:** The axe-core results include specific HTML elements, CSS selectors, and exact contrast ratios. Each violation links to WCAG success criteria (e.g., SC 1.4.3 for contrast). Fix priority should follow: color contrast first (affects all users), then labels (affects assistive technology users), then landmarks (affects navigation efficiency).

---

### 4.3 test-responsive — Responsive Design & Visual Adaptation

**Command:** `/test-responsive <url>`
**Test Cases:** 72 (18 test cases × 4 viewports)
**Agents:** 4 parallel sessions (one per viewport: 320px, 768px, 1024px, 1440px)
**Site Tested:** Tailwind CSS

#### What It Tests

Each viewport runs the identical 18-test suite:

| TC | Check | Why It Matters |
|----|-------|----------------|
| R1 | No horizontal overflow | Horizontal scrollbars on mobile = broken layout |
| R2 | Navigation transforms | Desktop nav should become hamburger menu on mobile |
| R3 | Media fits viewport | Images/videos shouldn't bleed outside the screen |
| R4 | Touch targets ≥ 44×44px | WCAG minimum for tap targets on touch devices |
| R5 | Font sizes ≥ 12px | Text below 12px is unreadable on mobile |
| R6 | No text truncation | Important content shouldn't be cut off with "..." |
| R7 | Modals fit viewport | Dialogs shouldn't overflow on small screens |
| R8 | Fixed elements ≤ 20% | Sticky headers shouldn't consume too much screen |
| R9-R10 | Tables and videos | Data tables should scroll; videos should maintain aspect ratio |
| R11-R13 | Dark mode | Colors, contrast, and images render correctly in dark scheme |
| R14-R15 | Print styles | `@media print` rules should exist for printable content |
| R16 | RTL layout | Right-to-left languages should mirror correctly |
| R17 | Landscape orientation | Content shouldn't break when phone rotates |
| R18 | 200% zoom | WCAG requires no content loss at 200% zoom |

#### Results Interpretation

**Result:** 52 passed, 16 failed, 4 skipped (72% pass rate)

Tailwind's site demonstrates strong responsive fundamentals. The 16 failures break down as:

| Issue | Viewports Affected | Analysis |
|-------|-------------------|----------|
| Media overflow (R3) | All 4 | 3-6 elements extend beyond viewport at each breakpoint. However, R1 (no horizontal scrollbar) passes — these are likely decorative/off-screen elements with `overflow: hidden` on a parent. Verify manually. |
| Touch targets < 44px (R4) | All 4 | ~40% of interactive elements (inline text links, small buttons) are below WCAG minimum. This is common on content-heavy marketing sites and is a known tension between content density and touch accessibility. |
| Fixed element coverage (R8) | 320px only | At 320px, sticky/fixed elements cover 31% of the viewport (threshold: 20%). Passes at 768px and above. |
| No print styles (R14) | All 4 | No `@media print` rules detected. Low priority for a web framework docs site. |

**How to interpret:** The results matrix shows each test case × viewport combination. Look for patterns: if a test fails at all viewports, it's a systemic issue (like touch targets). If it fails only at 320px, it's a mobile-specific problem. Cross-reference with screenshots to verify whether computed failures are visually significant.

---

### 4.4 test-flows — User Flows & Navigation

**Command:** `/test-flows <url> [username] [password]`
**Test Cases:** 30 defined, 10 executed (scope matched to SauceDemo)
**Agents:** 4 parallel sessions (auth, register, navigation, data)
**Site Tested:** SauceDemo

#### What It Tests

End-to-end user journeys through the application:

| Flow | Steps | What's Verified |
|------|-------|----------------|
| Valid Login | Enter creds → click Login | Redirects to `/inventory.html` |
| Invalid Login | Wrong password → submit | Error message appears, stays on login page |
| Browse Inventory | After login → count products | Exactly 6 products displayed |
| Add to Cart | Click "Add to cart" on product | Cart badge shows "1" |
| Remove from Cart | Click "Remove" | Cart badge disappears |
| Full Checkout | Add item → Cart → Checkout info → Overview → Finish | "Thank you for your order!" confirmation |
| Sort Products | Select "Price (low to high)" | Prices in ascending order |
| Cart Badge Count | Add 3 items | Badge shows "3" |
| Product Detail | Click product name | Product detail page loads with correct name |
| Logout | Open menu → click Logout | Returns to login page |

#### Results Interpretation

**Result:** 10/10 passed (100% pass rate)

A perfect score means the critical user path works end-to-end. Each flow was timed (total: 18.7 seconds for all 10), with the login flow taking the longest (12.6s due to initial page load). The checkout flow completed in just 1.0s, showing responsive server-side processing.

The 20 test cases that were skipped (registration, 2FA, password reset, search, pagination) are legitimately absent from SauceDemo's feature set — it's a testing demo, not a full e-commerce platform.

**How to interpret:** 100% on flows means the happy path works. In production, complement with negative flows (network failures, session timeouts, concurrent access) and stress testing.

---

### 4.5 test-cross-browser — Cross-Browser Consistency

**Command:** `/test-cross-browser <url>`
**Test Cases:** 96 (32 tests × 3 browsers)
**Agents:** 3 parallel sessions (Chromium, Firefox, WebKit)
**Site Tested:** TodoMVC

#### What It Tests

Runs an identical 32-test suite on each browser engine and compares results:

| Category | Tests | What's Compared |
|----------|-------|-----------------|
| Page Load (4) | HTTP status, title, heading, input visibility | Do all engines render the initial page identically? |
| Adding Todos (7) | Add items, empty/whitespace handling, text, counter | Does data entry behave the same? |
| Completing Todos (6) | Toggle, uncomplete, toggle-all, counter | Do state changes propagate identically? |
| Editing Todos (5) | Double-click, Enter save, Escape cancel, blur save, empty delete | Do keyboard interactions work the same? |
| Deleting Todos (3) | Destroy button, clear completed | Does deletion work on all engines? |
| Filtering (3) | All/Active/Completed views | Do URL hash routes work cross-browser? |
| Persistence (3) | localStorage survives reload | Does storage behave the same? |
| Accessibility (1) | ARIA snapshot comparison | Are accessibility trees structurally equivalent? |

#### Results Interpretation

**Result:** 96/96 passed (100% pass rate across all browsers)

| Browser | Page Load Time | ARIA Tree Length |
|---------|---------------|-----------------|
| Chromium | 7.1s | 1,095 chars |
| Firefox | 7.1s | 1,095 chars |
| WebKit | 8.5s | 1,068 chars |

WebKit is ~20% slower on page load but functionally identical. The slight ARIA tree length difference (1,068 vs 1,095) reflects minor differences in how WebKit exposes accessibility attributes — structurally the trees are equivalent.

**How to interpret:** Cross-browser testing on a React SPA should yield near-perfect results because React abstracts browser differences. The real value of cross-browser testing appears on sites with CSS Grid edge cases, custom form controls, or Web API usage (IntersectionObserver, ResizeObserver, etc.).

---

### 4.6 test-security — Security Vulnerability Testing

**Command:** `/test-security <url>`
**Test Cases:** 55 defined, ~15 core tests executed
**Agents:** 5 parallel sessions (injection, headers, auth, data, client)
**Site Tested:** Juice Shop (OWASP intentionally vulnerable app)

#### What It Tests

Maps to OWASP Top 10 categories:

| Agent | OWASP Category | Tests |
|-------|---------------|-------|
| **Injection** | A03:2021 | SQL injection on login, reflected XSS in search, template injection, command injection |
| **Headers** | A05:2021 | CSP, HSTS, X-Frame-Options, CORS, Referrer-Policy, Permissions-Policy |
| **Auth** | A07:2021 | Session management, JWT handling, password policy, brute force protection |
| **Data** | A01:2021 | Sensitive file exposure, directory listing, API endpoint enumeration, IDOR |
| **Client** | A03:2021 | DOM XSS, open redirects, clickjacking, mixed content |

#### Results Interpretation

**Result:** 9 confirmed vulnerabilities (1 Critical, 4 High, 3 Medium, 1 Low)

This is the expected outcome for Juice Shop — it's *designed* to be vulnerable. The findings demonstrate the skill's detection capability:

| # | Vulnerability | Severity | Proof |
|---|--------------|----------|-------|
| 1 | **SQL Injection (auth bypass)** | Critical | Payload `' OR 1=1--` logged in as `admin@juice-sh.op`. The `/rest/user/whoami` endpoint confirmed admin access. |
| 2 | **Reflected XSS in search** | High | `<iframe src="javascript:alert(1)">` triggered alert dialog. Playwright confirmed the dialog event. |
| 3 | **Sensitive file exposure** | High | `/ftp` directory listable with confidential documents (acquisitions.md, legal.md). |
| 4 | **Null byte path traversal** | High | Appending `%2500.md` bypasses 403 on `.bak`/`.gg`/`.pyc` files. |
| 5 | **IDOR on baskets/users** | High | Admin JWT accessed other users' baskets (IDs 1-4) and profiles (IDs 1-3). |
| 6 | **Exposed API endpoints** | Medium | 7+ unauthenticated endpoints: `/api/Products`, `/api/Feedbacks`, `/api-docs`, `/metrics`. |
| 7 | **JWT public key exposed** | Medium | RSA key at `/encryptionkeys/jwt.pub` enables algorithm confusion attacks. |
| 8 | **Missing security headers** | Medium | No CSP, no HSTS, no Referrer-Policy. CORS set to `*`. |
| 9 | **Information disclosure** | Low | App version, configuration, and technology stack exposed. |

**How to interpret:** For real applications, any Critical or High finding is a blocker for production deployment. The security skill only tests client-side attack vectors accessible via browser automation — it cannot detect server-side issues like insecure deserialization, SSRF, or database misconfigurations that require network-level testing tools (Burp Suite, OWASP ZAP).

**Disclaimer:** This test was run against an intentionally vulnerable application. Only run security tests against applications you own or have explicit authorization to test.

---

### 4.7 test-perf — Performance & Core Web Vitals

**Command:** `/test-perf <url>`
**Test Cases:** 25
**Agents:** 3 parallel sessions (loading, runtime, assets)
**Site Tested:** Wikipedia

#### What It Tests

| Agent | Metrics | Thresholds |
|-------|---------|-----------|
| **Loading** | TTFB, DCL, Load, FCP, LCP, CLS | TTFB < 800ms, LCP < 2.5s, CLS < 0.1 |
| **Runtime** | DOM element count, DOM depth, JS execution | DOM < 1,500 elements, depth < 15 |
| **Assets** | Page weight, resource count, image optimization, compression, caching | Weight < 2MB, images in WebP/AVIF |

#### Results Interpretation

**Result:** 15 passed, 5 failed, 3 warnings (65% pass rate)

Wikipedia's page is remarkably lightweight (220KB, 7 requests) but the test environment's network latency inflated timing metrics:

| Metric | Measured | Threshold | Verdict |
|--------|----------|-----------|---------|
| TTFB | 1,827ms | < 800ms | Fail (network latency, not server issue) |
| LCP | 8,828ms | < 2,500ms | Fail (correlated with TTFB) |
| CLS | 0.0001 | < 0.1 | Excellent — near-zero layout shift |
| Page Weight | 220KB | < 2MB | Excellent |
| DOM Elements | 1,098 | < 1,500 | Good |
| JS Bundle | 9.9KB | < 300KB | Excellent |
| Repeat Visit | 1,916ms | — | 78.4% faster (effective caching) |

**How to interpret:** Always consider the test environment when reading timing metrics. A headless browser on a residential connection will show worse TTFB than Google's Lighthouse on a datacenter. Focus on metrics you control: page weight, DOM complexity, JS/CSS bundle sizes, and CLS are environment-independent. The resource waterfall JSON shows exactly which resources are slowest and why.

---

### 4.8 test-seo — SEO & Meta Data

**Command:** `/test-seo <url>`
**Test Cases:** 27 defined, 24 executed
**Agents:** 3 parallel sessions (meta, content, technical)
**Site Tested:** Wikipedia

#### What It Tests

| Agent | Checks | Why |
|-------|--------|-----|
| **Meta** | Title (≤ 60 chars), description (≤ 160 chars), viewport, charset, lang, canonical, robots | These tags control how search engines index and display the page |
| **Content** | Heading hierarchy (single H1), image alt text, link audit, hreflang, structured data (JSON-LD) | Structured content helps search engines understand the page |
| **Technical** | HTTPS, HSTS, robots.txt, sitemap, favicon, resource hints, mobile responsiveness, DOCTYPE, URL structure | Technical factors affect crawlability and indexing |

#### Results Interpretation

**Result:** 18 passed, 6 failed (75% pass rate)

Wikipedia has strong SEO fundamentals but some social sharing gaps:

| Finding | Impact | Priority |
|---------|--------|----------|
| Missing canonical URL | Medium | Could cause duplicate content issues across `www.wikipedia.org` and `wikipedia.org` |
| Two H1 tags | Medium | Anniversary banner creates a second H1. Should be H2 or a styled `<div>` |
| Empty `og:url` | Low | Tag is present but value is empty string — breaks social sharing previews |
| Missing Twitter cards | Medium | No `twitter:card`, `twitter:title`, `twitter:description` — content shared on X/Twitter shows raw URL instead of rich preview |
| No JSON-LD structured data | Medium | No schema.org markup means no rich snippets in search results |
| Slow page load | High | 7.4s TTFB — but likely test environment network latency, not Wikipedia's actual performance |

**How to interpret:** SEO tests are most valuable for your own sites where you can act on the findings. The report includes specific HTML snippets to add (canonical tags, OG tags, Twitter cards) and exact character counts for title/description optimization.

---

### 4.9 test-states — UI States & Dynamic Behavior

**Command:** `/test-states <url>`
**Test Cases:** 35 defined, 32 executed
**Agents:** 4 parallel sessions (loading, empty/error, overlays, animation)
**Site Tested:** TodoMVC

#### What It Tests

This skill systematically walks through every UI state the application can reach:

| State | What's Verified |
|-------|----------------|
| Empty (initial) | No items shown, main/footer hidden, placeholder visible |
| Single item | Item appears, correct text, main/footer visible, counter shows "1 item left" |
| Multiple items | Count correct, counter accurate |
| Completed item | `completed` CSS class applied, counter decremented, "Clear completed" button appears |
| Toggle all | All items marked complete, counter shows "0 items left" |
| Mixed state | Correct split between completed and active items |
| Active filter | Only active items visible, filter link highlighted |
| Completed filter | Only completed items visible |
| All filter | All items visible again |
| Edit mode | Double-click activates editing, Enter saves, text updates |
| Clear completed | Removes completed items, hides button when none remain |
| Delete item | Hover reveals destroy button, click removes item |
| Empty again | After deleting all, main/footer hidden |
| Persistence | Items and completed state survive page reload (localStorage) |

#### Results Interpretation

**Result:** 32/32 passed (100% pass rate)

Every state transition was verified with screenshots and accessibility snapshots. 17 screenshots capture the visual state at each step, and 12 accessibility tree snapshots confirm the structural state.

**How to interpret:** 100% on states means every reachable UI state is correct. The 3 test cases that were skipped (modals, toasts, loading spinners) are features TodoMVC doesn't have — not failures. For production apps, pay attention to edge states: what happens with 10,000 items? What about concurrent edits? What if localStorage is full?

---

### 4.10 test-links — Link Integrity & Navigation

**Command:** `/test-links <url>`
**Test Cases:** 23
**Agents:** 3 parallel sessions (internal, external, behavior)
**Site Tested:** Tailwind CSS

#### What It Tests

| Agent | Tests | What's Checked |
|-------|-------|----------------|
| **Internal** (TC-L1-L8) | Link resolution, navigation, CTAs, logo | Do all internal links lead to valid pages? |
| **External** (TC-L9-L13) | `target="_blank"`, `rel="noopener"`, HTTPS, social links | Are external links safe and correctly configured? |
| **Behavior** (TC-L14-L23) | Descriptive text, hover/focus states, anchor scrolling, orphan pages | Do links look and behave correctly? |

#### Results Interpretation

**Result:** 13 passed, 5 failed, 5 skipped (57% pass rate)

The failures reveal real security and UX issues:

| Finding | Severity | Detail |
|---------|----------|--------|
| 15 links missing `rel="noopener"` | Major | Showcase links have `noreferrer` but not `noopener`. Modern browsers add `noopener` implicitly for `target="_blank"`, so this is defense-in-depth, not an active vulnerability. |
| 1 HTTP sponsor link | Major | `http://fin.ai/...` should be `https://fin.ai/...`. Mixed content risk. |
| 15 external links without `target="_blank"` | Minor | Footer/ecosystem links open in same tab. May be intentional for Tailwind-owned properties. |
| No `:visited` link styles | Info | Visited links look identical to unvisited — users can't tell where they've been. |
| 3 orphan pages | Info | `/docs/installation`, `/sponsors`, `/brand` aren't in nav/footer but are reachable via CTAs. |

**How to interpret:** Link testing has inherent false positives from cross-origin restrictions — HEAD requests to external sites may fail due to CORS even though the links work fine in a browser. The report notes which failures may be false positives. Focus on the `noopener` and HTTP issues, which are definitive.

---

### 4.11 test-regression — Visual Regression Detection

**Command:** `/test-regression <url> [--baseline]`
**Test Cases:** 8 scenarios (baseline capture + comparison)
**Agents:** 1 session (sequential baseline → compare)
**Site Tested:** TodoMVC

#### What It Tests

This is a two-phase test:

1. **Baseline capture** (`--baseline` flag): Takes screenshots, DOM snapshots (element structure), and computed style snapshots (CSS properties) for 10 predefined scenarios
2. **Comparison run** (no flag): Repeats the same scenarios and compares against the baseline

For each scenario, three comparisons are made:
- **Screenshot diff** — File size comparison to detect pixel-level changes
- **DOM diff** — Structural comparison of HTML elements
- **Style diff** — Computed CSS property comparison

#### Results Interpretation

**Result:** 9/10 passed (90% pass rate)

| Scenario | Screenshot | DOM | Styles | Verdict |
|----------|-----------|-----|--------|---------|
| 01-empty-state | Match | 0 diffs | 0 diffs | PASS |
| 02-single-todo | Match | 0 diffs | 0 diffs | PASS |
| 03-multiple-todos | Match | 0 diffs | 0 diffs | PASS |
| **04-completed-todo** | **0.03% diff** | **0 diffs** | **0 diffs** | **REGRESSION** |
| 05-active-filter | Match | 0 diffs | 0 diffs | PASS |
| 06-completed-filter | Match | 0 diffs | 0 diffs | PASS |
| 07-all-filter | Match | 0 diffs | 0 diffs | PASS |
| 08-editing-todo | Match | 0 diffs | 0 diffs | PASS |
| 09-hover-state | Match | 0 diffs | 0 diffs | PASS |
| 10-clear-completed | Match | 0 diffs | 0 diffs | PASS |

The single "regression" in scenario 04 is a **false positive** — a 0.03% file size difference with zero DOM or style changes. This is caused by non-deterministic sub-pixel rendering of the strikethrough on completed todos (anti-aliasing varies slightly between renders).

**How to interpret:** Regression testing is most valuable over time — capturing a baseline today and comparing against it after code changes. A true regression will show DOM diffs (elements added/removed) or style diffs (CSS properties changed) alongside the screenshot diff. A screenshot-only diff with no structural changes is typically sub-pixel rendering noise.

---

### 4.12 test-heatmap — Attention & Interaction Prediction

**Command:** `/test-heatmap <url>`
**Test Cases:** 24 defined, 13 executed
**Agents:** 3 parallel sessions (layout, interaction, attention)
**Site Tested:** Tailwind CSS

#### What It Tests

Uses computational analysis (not eye-tracking) to predict user attention:

| Agent | Analysis | Output |
|-------|----------|--------|
| **Layout** | Element positions, sizes, density by page zone | Where are interactive elements clustered? |
| **Interaction** | Click target sizes, CTA placement, touch targets | Can users actually click/tap things? |
| **Attention** | Above-fold content, visual hierarchy, scroll depth | What do users see first? How deep do they scroll? |

The skill generates **visual heatmap overlay images** using canvas injection — color-coded interactive elements overlaid on page screenshots.

#### Results Interpretation

**Result:** 9 passed, 1 failed, 3 warnings (69% pass rate)

Key metrics for Tailwind's homepage:

| Metric | Value | Interpretation |
|--------|-------|----------------|
| Total interactive elements | 108 (106 visible) | Rich interactive surface |
| Above-fold (desktop) | 11 elements | Focused initial viewport |
| Page height | 11,724px (16.28× viewport) | Very long page, requires scrolling |
| Density: Top 25% | 49 elements | Heavy interactive density at top |
| Density: Bottom 25% | 40 elements | Footer/ecosystem links cluster at bottom |
| Middle 50% | 16 elements | Content-heavy with few interactive elements |
| Smallest click target | 10×17px (X/Twitter link) | Below WCAG minimum |

**How to interpret:** The zone density distribution reveals a "barbell" pattern — heavy interaction at top and bottom, sparse in the middle. This suggests the middle section is content-focused (code examples, feature descriptions) while the top (navigation, CTAs) and bottom (footer, ecosystem links) carry the interaction weight. The heatmap overlay images make this immediately visual.

---

### 4.13 test-ux-writing — Micro-Copy & Content Quality

**Command:** `/test-ux-writing <url>`
**Test Cases:** 26
**Agents:** 3 parallel sessions (CTAs, feedback, content)
**Site Tested:** SauceDemo

#### What It Tests

| Agent | Focus | What's Evaluated |
|-------|-------|-----------------|
| **CTAs** (TC-UW1-8) | Button labels | Do CTAs use action verbs? Are they specific? Do destructive actions warn? |
| **Feedback** (TC-UW9-16) | Error/success messages | Do errors explain what's wrong? Do they suggest fixes? Is language plain? |
| **Content** (TC-UW17-26) | Labels, terminology | Are form labels descriptive? Are placeholders format examples? Is terminology consistent? |

#### Results Interpretation

**Result:** 12 passed, 14 failed (46% pass rate — worst of all skills)

SauceDemo has the most UX writing issues of any site tested:

| Finding | Severity | Example |
|---------|----------|---------|
| **No `<label>` elements** | Critical | All form fields use placeholder text as the only label. When users start typing, they lose all context about what field they're in. Screen readers have no labels to announce. |
| **"Epic sadface:" error prefix** | Major | Every error message starts with "Epic sadface:" — e.g., "Epic sadface: Username and password do not match any user in this service". Unprofessional and confusing. |
| **No inline validation** | Major | Errors only appear after submit, in a banner at the top of the form. Users must scroll up to see what's wrong. |
| **No required field indicators** | Major | All checkout fields are required but none show asterisks, "required" labels, or HTML `required` attributes. |
| **No destructive action warnings** | Major | "Remove" from cart and "Reset App State" execute immediately with no confirmation dialog. |
| **Generic CTA text** | Minor | "Login" (should be "Sign In"), "Continue" (should be "Continue to Checkout"), "Finish" (should be "Place Order"). |

**How to interpret:** A 46% pass rate on UX writing indicates significant content design debt. For SauceDemo specifically, many issues are intentional (it's a testing demo). For production apps, the critical findings (missing labels, unhelpful errors) directly impact conversion rates and accessibility compliance.

---

### 4.14 test-consistency — Design System Consistency

**Command:** `/test-consistency <url>`
**Test Cases:** 30
**Agents:** 3 parallel sessions (visual tokens, components, cross-page)
**Site Tested:** Tailwind CSS

#### What It Tests

Extracts computed CSS values from elements across multiple pages and checks for variance:

| Agent | Analysis | Thresholds |
|-------|----------|-----------|
| **Visual Tokens** (TC-DC1-10) | Unique colors, font families, sizes, weights, spacing, border-radius, shadows | Colors ≤ 15, fonts ≤ 3, sizes ≤ 10 |
| **Components** (TC-DC11-20) | Buttons, inputs, cards, nav, footer, headings, links, alerts | Same style for same component type |
| **Cross-Page** (TC-DC21-30) | Layout width, header height, backgrounds, loading patterns, animations | Identical across pages |

#### Results Interpretation

**Result:** 20 passed, 3 failed, 7 warnings (67% pass rate)

The failures are explainable by Tailwind's unique position:

| Finding | Value | Context |
|---------|-------|---------|
| 221 unique colors | Target: ≤ 15 | Tailwind's site *showcases* its color system — the many colors are the color palette demos, not inconsistency in the design system itself |
| 78 unique spacing values | Target: ≤ 20 | Same reason — the site demonstrates Tailwind's spacing utilities |
| 13 border-radius values | Target: ≤ 5 | Code examples and component demos use many radius values |

The cross-page uniformity score was perfect (10/10) — footer, header, backgrounds, and animations are identical across all tested pages.

**How to interpret:** This skill is most useful on *your own* applications, not framework showcase sites. A high unique color count on a business app indicates design token drift. On Tailwind's docs, it's expected. The warnings (13 font sizes, 18 shadow variants, 5 link colors) would be concerning on a simpler site but are appropriate for a CSS framework's marketing page.

---

### 4.15 test-conversion — Conversion & Cognitive Load Analysis

**Command:** `/test-conversion <url>`
**Test Cases:** 30
**Agents:** 3 parallel sessions (friction, cognitive load, trust signals)
**Site Tested:** Tailwind CSS

#### What It Tests

Evaluates how well a page converts visitors into users/customers:

| Agent | What's Measured | Psychology |
|-------|----------------|-----------|
| **Friction** (TC-CV1-10) | Steps to conversion, form field count, guest checkout, error recovery | Every extra step loses ~7% of users |
| **Cognitive Load** (TC-CV11-20) | Elements per viewport, information density, competing CTAs, progressive disclosure | Miller's Law: 7±2 items max |
| **Trust Signals** (TC-CV21-30) | Security badges, social proof, contact info, professional design quality | Users need reassurance before committing |

#### Results Interpretation

**Result:** 18 passed, 1 failed, 4 warnings, 4 skipped, 3 info (60% pass rate)

Conversion scorecard:

| Category | Score | Rating |
|----------|-------|--------|
| Friction | 8/10 | Excellent — clean conversion path, minimal steps |
| Cognitive Load | 7/10 | Good — well-chunked content, 16 headings, progressive disclosure |
| Trust Signals | 6/10 | Good — but limited social proof beyond GitHub stars |

The single failure: 174 visible elements in the initial viewport. This is a minor concern — Tailwind's homepage is content-rich by design.

**How to interpret:** Conversion analysis is qualitative — the scores indicate relative strength, not absolute quality. A friction score of 8/10 means the path from landing to primary action ("Get started") is clean. Compare across pages or competitors to identify relative weak spots.

---

### 4.16 test-all — Full Suite Orchestrator

**Command:** `/test-all <url>`
**Test Cases:** ~482 (all 15 skills combined)
**Agents:** Runs all 15 skills in 5 phased waves
**Site Tested:** TodoMVC

#### What It Does

The orchestrator runs every skill in sequence against a single URL:

| Phase | Skills | Why This Order |
|-------|--------|---------------|
| 1 — Core Functional | forms, a11y, responsive, security, links | Most critical checks first |
| 2 — Extended Functional | flows, cross-browser, states | Deeper functional testing |
| 3 — Performance & SEO | perf, seo | Non-functional quality |
| 4 — UX Quality | heatmap, ux-writing, consistency, conversion | Design quality |
| 5 — Regression | regression | Baseline capture last |

#### Results Interpretation

**Result:** 322 passed, 70 failed, 90 skipped (~482 total)

The high skip count (90) is expected — TodoMVC is a minimal SPA without forms, images, multi-page navigation, authentication, or conversion funnels. The orchestrator correctly identifies these as "not applicable" rather than failures.

The critical findings on TodoMVC:
- Missing `<meta name="viewport">` (Critical)
- Missing `<meta name="description">` (Critical)
- Missing Content-Security-Policy header (Critical)
- Missing `<main>` and `<nav>` landmarks (Critical)

**How to interpret:** The orchestrator's summary report lists all findings sorted by severity. Use it as a prioritized fix list. The report also shows which skills contributed the most findings, helping you decide where to dig deeper.

---

### 4.17 test-generate — Project-Specific Test Generation

**Command:** `/test-generate <url>`
**Test Cases:** Variable (depends on project)
**Agents:** Single agent (codebase analysis + generation)
**Site Tested:** N/A (analyzes your local codebase)

#### What It Tests

Unlike other skills that run pre-written test cases against any URL, `/test-generate` reads your project's source code and generates tailored `.spec.ts` files:

| Phase | What Happens |
|-------|-------------|
| **Assess** | Scans project structure — identifies framework (Next.js, Vite, React, etc.), routes, forms, interactive components, existing tests |
| **Plan** | Presents a test plan for user approval — discovered routes, proposed file organization |
| **Generate** | Writes `.spec.ts` files using Playwright's `test()` and `expect()` API |
| **Configure** | Creates `playwright.config.ts` if missing — auto-detects dev server, browsers, reporters |
| **Verify** | Runs generated tests, enters fix loop if failures occur |
| **Report** | Summarizes files created, test counts, first-run results |

#### Motivation

The existing 16 skills run generic tests against any URL — powerful but not project-specific. Real applications have unique routes, forms, and user flows that deserve custom tests. This skill bridges that gap by analyzing your codebase and producing tests tailored to your actual application.

The generated `.spec.ts` files run natively via `npx playwright test`, so subsequent runs cost zero tokens — unlike the other skills which consume Claude Code context on every run.

#### Results Interpretation

Output includes:
- Number of `.spec.ts` files generated
- Test case count per file (organized by: happy paths, validation, edge cases, accessibility)
- First-run pass/fail results
- Fix loop history (if any tests required repair)
- Suggested additional coverage areas

---

## 5. Test Receipts — How to Read Them

### Per-Skill Report (report.md)

Every skill produces a `report.md` with this structure:

```markdown
# [Skill Name] Test Report

**URL:** ...
**Date:** ...
**Tool:** ...

## Summary
| Metric | Count |
| Passed | N |
| Failed | N |
| Total  | N |

## Failures
### [Test Case ID]: [Description]
**Status:** FAIL
**Severity:** Critical | Major | Minor | Info
**Details:** What was expected vs. what happened
**Evidence:** [screenshot](path) | [snapshot](path)
**Fix Suggestion:** Specific code to fix the issue

## Warnings
(Same format as failures, lower severity)

## Passed
(List of passing tests with brief details)

## Screenshots / Artifacts
(Index of all captured evidence)
```

### Severity Levels

| Level | Meaning | Action |
|-------|---------|--------|
| **Critical** | Blocks core functionality or causes security vulnerability | Fix immediately |
| **Major** | Significant UX or compliance issue | Fix before next release |
| **Minor** | Cosmetic or low-impact issue | Fix when convenient |
| **Info** | Observation or best-practice suggestion | Consider for improvement |

### Master Receipt (TEST-RECEIPT.md)

The master receipt aggregates all skills into a single summary table showing pass/fail counts, pass rates, and key findings per skill. It also includes:
- **Highlights** — Most critical findings, cleanest skills, most findings
- **Evidence index** — Links to each skill's report, screenshots, and traces
- **Sites tested** — Which sites were used and their overall health assessment
- **Execution details** — Platform, browser versions, parallelism, timing

### Artifacts

| Artifact | Format | Purpose |
|----------|--------|---------|
| **Screenshots** | PNG | Visual proof of page state at test time |
| **Snapshots** | YAML/TXT | Playwright accessibility tree — structural representation of what a screen reader sees |
| **Traces** | ZIP | Replayable Playwright traces — step-by-step replay with network, console, and screenshots |
| **JSON results** | JSON | Machine-readable test data for integration with CI/CD |
| **axe-core results** | JSON | Detailed WCAG violation data with HTML elements, ARIA info, and fix suggestions |

---

## 6. Test Scripts Explained

Some skills generate standalone JavaScript test scripts that can be re-run independently. These are saved alongside the test results.

### test-a11y.js

A Playwright test script that:
1. Launches a headless browser and navigates to TodoMVC
2. Injects axe-core via `eval` and runs automated WCAG checks
3. Adds todo items and re-runs axe to test dynamic content
4. Manually checks color contrast ratios, focus indicators, landmarks, and zoom behavior
5. Captures 7 screenshots at different states (initial, with todos, filters, reduced motion, 200% zoom)
6. Writes structured JSON results

### test-heatmap.js

A comprehensive heatmap analysis script that:
1. Opens desktop, tablet, and mobile viewports
2. Uses `eval` to enumerate all interactive elements with their bounding boxes
3. Classifies elements by type (link, button, input, etc.)
4. Computes density by page zone (top/upper-middle/lower-middle/bottom 25%)
5. Injects canvas overlays to create visual heatmap images
6. Checks click target sizes against WCAG AA (24px) and AAA (44px) thresholds
7. Detects CTAs, analyzes hover states, and measures scroll depth

### test-states.js

A state machine walker that:
1. Systematically creates, modifies, and deletes todo items
2. Captures a screenshot and accessibility snapshot at each state transition
3. Verifies counter accuracy, filter behavior, and toggle-all mechanics
4. Tests persistence by reloading the page and comparing before/after states
5. Produces 17 screenshots and 12 accessibility snapshots

### Link Testing Scripts (agent1-internal.js, agent2-external.js, agent3-behavior.js)

Three scripts designed for parallel execution:
- **agent1** — Extracts all internal links, attempts navigation, checks for 404s
- **agent2** — Extracts external links, verifies `target="_blank"` and `rel="noopener"`, does HEAD checks (with CORS-safe timeout handling)
- **agent3** — Tests visual behavior: hover/focus states, `:visited` styles, anchor scrolling, descriptive text

### seo-audit.js

A comprehensive SEO crawler that:
1. Checks all meta tags (title, description, OG, Twitter, canonical, robots)
2. Analyzes heading hierarchy (counts H1-H6, checks for skips)
3. Audits all links (internal/external/nofollow counts)
4. Tests mobile responsiveness by resizing to 375×667
5. Checks HTTP headers (HSTS, CSP, X-Frame-Options)
6. Fetches robots.txt and checks for sitemap references
7. Measures performance metrics (TTFB, DCL, load time)

---

## 7. Results Summary

### Overall Results (14 site-specific skills)

| Skill | Site | Pass | Fail | Skip | Rate | Grade |
|-------|------|------|------|------|------|-------|
| test-forms | DemoQA | 19 | 5 | 3 | 70% | C+ |
| test-a11y | TodoMVC | 7 | 5 | 10 | 32% | F |
| test-responsive | Tailwind | 52 | 16 | 4 | 72% | C+ |
| test-flows | SauceDemo | 10 | 0 | 0 | 100% | A+ |
| test-cross-browser | TodoMVC | 96 | 0 | 0 | 100% | A+ |
| test-security | Juice Shop | 9 vulns | — | — | — | (Expected) |
| test-perf | Wikipedia | 15 | 5 | 3 | 65% | D |
| test-seo | Wikipedia | 18 | 6 | 0 | 75% | B- |
| test-states | TodoMVC | 32 | 0 | 0 | 100% | A+ |
| test-links | Tailwind | 13 | 5 | 5 | 57% | D+ |
| test-regression | TodoMVC | 9 | 1 | 0 | 90% | A- |
| test-heatmap | Tailwind | 9 | 1 | 3 | 69% | C |
| test-ux-writing | SauceDemo | 12 | 14 | 0 | 46% | F |
| test-consistency | Tailwind | 20 | 3 | 7 | 67% | C- |
| test-conversion | Tailwind | 18 | 1 | 7 | 60% | D+ |

### By Site

| Site | Skills | Verdict |
|------|--------|---------|
| **TodoMVC** | Excellent functionality (100% on flows, states, cross-browser), poor accessibility (contrast, labels, landmarks) |
| **SauceDemo** | Perfect user flows, but terrible UX writing (no labels, bad errors, no inline validation) |
| **DemoQA** | Solid form handling, but missing error messages and has a React compatibility bug |
| **Wikipedia** | Great SEO and lightweight pages, but poor timing metrics from test environment |
| **Tailwind CSS** | Strong responsive design and consistency, but touch target issues and missing `noopener` |
| **Juice Shop** | 9 confirmed vulnerabilities as expected for an intentionally vulnerable application |

---

## 8. Comprehensiveness Assessment

### What This Suite Covers Well

| Dimension | Coverage | Confidence |
|-----------|----------|------------|
| **WCAG 2.1 AA accessibility** | High | axe-core + manual keyboard/contrast checks |
| **Cross-browser compatibility** | High | All 3 major engines (Chromium, Firefox, WebKit) |
| **Responsive breakpoints** | High | 4 viewports (320, 768, 1024, 1440) + dark mode + landscape + zoom |
| **Form validation** | High | Happy path, validation, boundary values, XSS/SQLi |
| **End-to-end user flows** | High | Full auth → checkout flow with real credentials |
| **SEO fundamentals** | High | Meta tags, headings, structured data, robots.txt, sitemap |
| **Client-side security** | Medium | XSS, injection, headers, IDOR, exposed endpoints |
| **Visual regression** | Medium | Screenshot + DOM + style comparison |
| **Performance metrics** | Medium | Core Web Vitals + asset analysis |
| **UX writing quality** | Medium | CTAs, error messages, labels, terminology |
| **Design system consistency** | Medium | Token variance, component patterns, cross-page uniformity |
| **Conversion optimization** | Medium | Friction, cognitive load, trust signals |
| **Link integrity** | Medium | Internal/external validation, behavior checks |
| **Attention patterns** | Medium | Computational heatmap (not eye-tracking) |

### What This Suite Does NOT Cover

| Gap | Why | Priority |
|-----|-----|----------|
| **Server-side security** | Browser automation can't test SSRF, deserialization, race conditions | High |
| **Load/stress testing** | Single-user sessions, no concurrent load simulation | High |
| **API testing** | Only tests what's visible in the browser, not REST/GraphQL endpoints directly | High |
| **Authentication depth** | Tests login flow but not session management, token refresh, or password policies | Medium |
| **Internationalization (i18n)** | Tests `lang` attribute but not translation completeness, RTL rendering depth, or locale-specific formatting | Medium |
| **Real eye-tracking** | Heatmap uses computational prediction, not actual user gaze data | Medium |
| **Network resilience** | No offline/slow-network testing, no service worker validation | Medium |
| **Keyboard-only full walkthrough** | Tests tab order but not complete task completion without a mouse | Medium |
| **Screen reader testing** | Tests ARIA tree structure but not actual VoiceOver/NVDA/JAWS output | Medium |
| **Content accuracy** | Tests structure and formatting but not whether the content is factually correct | Low |
| **Animation performance** | Checks for reduced motion but not frame rate, jank, or animation smoothness | Low |
| **Third-party integration** | Tests the page but not interactions with embedded widgets (chat, analytics, ads) | Low |

---

## 9. Gaps and Recommended Future Tests

### High Priority — Add These Skills

| Proposed Skill | Test Cases | Rationale |
|----------------|-----------|-----------|
| **`/test-api`** | ~30 | Test REST/GraphQL endpoints directly: status codes, response schemas, error handling, rate limiting, authentication. Currently only browser-visible behavior is tested. |
| **`/test-load`** | ~15 | Simulate concurrent users: 10, 50, 100 simultaneous sessions. Measure response time degradation, error rates, and resource exhaustion. |
| **`/test-network`** | ~20 | Test behavior under poor network conditions: offline mode, slow 3G, packet loss. Validate service worker caching, retry logic, and error handling. |
| **`/test-auth-deep`** | ~25 | Deep authentication testing: session timeout, token refresh, concurrent sessions, password reset flow, account lockout, CSRF protection. |

### Medium Priority — Enhance Existing Skills

| Enhancement | Skill | What to Add |
|-------------|-------|------------|
| Full keyboard walkthrough | test-a11y | Complete a task (add + edit + delete a todo) using only keyboard. Verify every action is possible without a mouse. |
| Screen reader output validation | test-a11y | Capture actual VoiceOver/NVDA announcements and verify they match expected content (requires platform-specific tools). |
| Lighthouse integration | test-perf | Run Google Lighthouse via Playwright and include its scores alongside custom metrics. Provides industry-standard comparison. |
| Visual diff images | test-regression | Generate side-by-side or overlay diff images highlighting pixel differences, not just file size comparison. |
| Cookie/storage audit | test-security | Enumerate all cookies and localStorage entries, check for `Secure`, `HttpOnly`, `SameSite` attributes, and flag sensitive data in client storage. |
| i18n/L10n validation | test-a11y | Test with multiple languages, verify RTL rendering, check date/number formatting per locale. |

### Low Priority — Nice to Have

| Enhancement | Benefit |
|-------------|---------|
| CI/CD integration | Auto-run test-all on PR merge and post report as PR comment |
| Historical trending | Store results over time and show regression/improvement trends |
| Custom threshold config | Allow users to set their own thresholds (e.g., "our target CLS is < 0.05") |
| PDF report export | Generate PDF versions of reports for stakeholder sharing |
| Slack/email notifications | Alert on critical failures |

---

## 10. New Features (v1.1)

Four features were added in v1.1, inspired by the workflow demonstrated in [Claude Code + Playwright: Test Any App in 10 Mins for $0](https://www.youtube.com/watch?v=O4_0IaIZKFI&t=15s) by Scheffel. Here's what changed and why.

### 10.1 Fix Loop — Automated Test Repair

**Motivation**: The original suite ran tests and reported results, but never attempted self-repair. When a test failed due to a wrong selector, timing issue, or stale baseline, users had to manually diagnose the failure, fix the test, and re-run the entire skill. Scheffel's video demonstrated an automated fix loop as the most impactful differentiator — categorizing failures and iterating until tests pass or are confirmed as real application bugs.

**Implementation**: After test execution, if any tests fail, the skill enters a repair loop (max 3 attempts):

1. Read the failure output
2. Categorize: **test bug** (wrong selector, timing, stale baseline) vs **app bug** (genuinely broken behavior)
3. Test bug → fix the test, re-run only the failed case. App bug → log as confirmed, move on
4. Record each attempt in the report

**Files**: `references/fix-loop.md` (shared reference), plus a `## Fix Loop` section added to all 14 individual test skill SKILL.md files.

**Report change**: A "Fix Attempt History" table is now part of the standard report format (`references/report-format.md`).

### 10.2 Prerequisites Check — Auto-Install

**Motivation**: Running a skill on a fresh machine without Playwright installed produced cryptic errors. There was no guidance on what was missing. The video emphasized that testing should require zero setup beyond having Claude Code.

**Implementation**: Before every skill runs, a 5-step check verifies Node.js, Playwright, axe-core (for a11y), browser binaries, and target URL reachability. Missing dependencies are auto-installed. Bypass with `--skip-prereqs`.

**Files**: `references/prerequisites.md` (shared reference), plus a prerequisites line added to all 16 skill Setup sections.

### 10.3 Headed Mode — Visible Browser

**Motivation**: All test JS files hardcoded `headless: true`. When debugging, seeing the browser interact with the page in real-time is essential. The video highlighted headed/headless toggling as a key user choice for debugging vs. production runs.

**Implementation**: Pass `--headed` to any skill to see browser windows pop up during testing. Default remains headless. For standalone `.js` files, the flag is passed via `HEADED=true` environment variable.

**Files**: `references/common-setup.md` (flag parsing section), plus all 9 standalone test JS files updated to read `process.env.HEADED`.

### 10.4 Test Generation — Project-Specific Tests

**Motivation**: The original suite tests any URL with generic pre-written tests. The video's primary workflow was the opposite: read the user's local codebase (routes, components, forms), generate custom test files tailored to that specific project, and produce `.spec.ts` files that run via `npx playwright test` at zero token cost. This was the single biggest capability gap.

**Implementation**: New `/test-generate` skill with a 6-phase workflow (assess, plan, generate, configure, verify, report). Also added `test-generate.js` as a lightweight runner.

**Files**: `test-generate/SKILL.md` (new skill), `test-generate.js` (new runner).

### 10.5 Future Features (Planned)

Two additional features identified from the video analysis are planned for future releases:

**`playwright.config.ts` Generation** — A standalone utility to generate a `playwright.config.ts` for any project. Currently Phase 4 of `/test-generate`, this could become a separate `/test-config` skill for cases where test files already exist and only a config is needed.

**Test File Persistence (`--persist`)** — A flag to save generated/passing tests into the project's `tests/e2e/` directory with documentation on how to re-run them independently. This would turn one-time test runs into permanent, zero-cost regression suites that live alongside the project code.

---

## 11. Acknowledgements

This project was inspired by:
- [Claude Code + Playwright = INSANE Browser Automations](https://www.youtube.com/watch?v=I9kO6-yPkfM&t=40s) by [Chase AI](https://www.youtube.com/@_chase_ai) — the original inspiration for building a Playwright-powered testing suite for Claude Code.
- [Claude Code + Playwright: Test Any App in 10 Mins for $0](https://www.youtube.com/watch?v=O4_0IaIZKFI&t=15s) by Scheffel — inspired the v1.1 features: automated fix loop, prerequisites checking, headed/headless toggling, and per-project test generation. Scheffel's video demonstrated a practical, opinionated workflow for generating project-specific tests from codebase analysis that directly shaped the `/test-generate` skill and the fix loop process.

---

*This documentation covers the complete Playwright UI Testing Suite as executed on 2026-03-08. For the raw test results, see `test-results/TEST-RECEIPT.md` and individual skill reports. For v1.1 feature testing results, see [V1.1-FEATURE-TESTING.md](V1.1-FEATURE-TESTING.md).*
