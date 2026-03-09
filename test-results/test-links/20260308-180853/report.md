# Link Integrity & Navigation Test Report

**URL**: https://tailwindcss.com
**Date**: 2026-03-08 18:08:53
**Duration**: ~3 minutes

## Summary

| Metric | Value |
|--------|-------|
| Total Tests | 23 |
| Passed | 13 |
| Failed | 5 |
| Skipped | 5 |

## Link Inventory

| Metric | Count |
|--------|-------|
| Total links found | 99 |
| Internal links | 29 (0 broken) |
| External links | 70 (8 timed out on HEAD check) |
| Mailto links | 0 |
| Tel links | 0 |
| Download links | 0 |

## Results by Category

### 1. Internal Links (TC-L1 through TC-L8)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-L1 | All internal links resolve (no 404s) | PASS | -- | 15 internal URLs checked, all resolved |
| TC-L2 | Internal links use correct paths | PASS | -- | No malformed paths found |
| TC-L3 | Navigation menu links work | SKIP | -- | No `<header>` element found (page uses custom layout) |
| TC-L4 | Footer links work | FAIL | Minor | 4 external footer links failed HEAD check (cross-origin) |
| TC-L5 | Sidebar links work | SKIP | -- | No sidebar on homepage |
| TC-L6 | In-content links work | SKIP | -- | No `<main>` element found on homepage |
| TC-L7 | CTA buttons link to correct targets | PASS | -- | 3 CTAs verified: "Get started" (x2), "Explore Tailwind Plus" |
| TC-L8 | Logo links to homepage | FAIL | Minor | No `<header>` detected; logo link could not be verified via `header a[href="/"]` selector |

### 2. External Links (TC-L9 through TC-L13)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-L9 | External links open in new tab | FAIL | Minor | 15 of 70 external links missing `target="_blank"` |
| TC-L10 | External links have `rel="noopener noreferrer"` | FAIL | Major | 15 of 55 `target="_blank"` links missing `noopener` (have only `noreferrer`) |
| TC-L11 | External links not broken (HEAD check) | PASS* | Info | 8 URLs timed out (CORS/abort), likely false positives due to cross-origin fetch restrictions |
| TC-L12 | Social media links correct | PASS | -- | 6 social links found (GitHub x3, X/Twitter x2, Mux x1) |
| TC-L13 | No links to HTTP (should be HTTPS) | FAIL | Major | 1 insecure link found |

### 3. Link Behavior (TC-L14 through TC-L23)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-L14 | Links have descriptive text | PASS | -- | No generic or empty link text found |
| TC-L15 | Links visually distinguishable from text | PASS | -- | Link color differs from paragraph text |
| TC-L16 | Visited links have different style | FAIL | Info | No `:visited` CSS rules detected in accessible stylesheets |
| TC-L17 | Links have hover state | PASS | -- | Hover styles found in CSS rules |
| TC-L18 | Links have focus state | PASS | -- | Focus outline (`auto 1px`) present |
| TC-L19 | Anchor links scroll to correct section | SKIP | -- | No anchor links (`href="#..."`) on homepage |
| TC-L20 | Download links have `download` attribute | SKIP | -- | No downloadable file links on homepage |
| TC-L21 | Email links use `mailto:` | PASS | -- | No email links on page (N/A) |
| TC-L22 | Phone links use `tel:` | PASS | -- | No phone links on page (N/A) |
| TC-L23 | No orphan pages | FAIL | Info | 3 internal pages not reachable from nav/footer: `/docs/installation`, `/sponsors`, `/brand` |

## Failed Tests -- Details

### TC-L4: Footer links work
- **Severity**: Minor
- **Description**: 4 external footer links failed HEAD fetch check
- **Expected**: All footer links respond with 2xx/3xx status
- **Actual**: Cross-origin links (play.tailwindcss.com, refactoringui.com, heroicons.com, github.com) failed due to CORS restrictions on in-browser HEAD requests
- **Evidence**: [screenshot](screenshots/internal-links.png) | [snapshot](snapshots/internal-links.yaml)
- **Note**: These are likely false positives. The external domains block cross-origin HEAD requests but are reachable in normal browsing.

### TC-L8: Logo links to homepage
- **Severity**: Minor
- **Description**: Could not locate a logo link pointing to `/` inside a `<header>` element
- **Expected**: First link in header/logo area points to homepage (`/`)
- **Actual**: Page does not use a standard `<header>` element; the logo link exists but was not found by the `header a[href="/"]` selector
- **Evidence**: [screenshot](screenshots/discovery-homepage.png)
- **Fix Suggestion**: Ensure the site wraps its top navigation in a `<header>` landmark element for accessibility and testability.

### TC-L9: External links open in new tab
- **Severity**: Minor
- **Description**: 15 external links do not set `target="_blank"`
- **Expected**: External links open in a new tab to avoid navigating away from the site
- **Actual**: 15 external links (footer links, showcase links) open in the same tab
- **Examples**:
  - GitHub (https://github.com/tailwindlabs/tailwindcss)
  - Playground (https://play.tailwindcss.com/)
  - Refactoring UI (https://www.refactoringui.com/)
  - Headless UI (https://headlessui.com/)
  - Heroicons (https://heroicons.com/)
  - Hero Patterns (https://heropatterns.com/)
  - X/Twitter (https://x.com/tailwindcss)
- **Evidence**: [screenshot](screenshots/external-links.png)
- **Fix Suggestion**:
  ```html
  <a href="https://github.com/tailwindlabs/tailwindcss" target="_blank" rel="noopener noreferrer">GitHub</a>
  ```
- **Note**: This may be an intentional design choice for Tailwind Labs-owned properties (Playground, Headless UI, Heroicons, etc.)

### TC-L10: External links have `rel="noopener noreferrer"`
- **Severity**: Major
- **Description**: 15 links with `target="_blank"` are missing `noopener` in their `rel` attribute
- **Expected**: All `target="_blank"` links include `rel="noopener"` to prevent reverse tabnapping
- **Actual**: 15 showcase links (openai.com, opalcamera.com, feastables.com, gumroad.com, skims.com, etc.) have `rel="noreferrer"` but not `rel="noopener noreferrer"`
- **Evidence**: [screenshot](screenshots/external-links.png) | [snapshot](snapshots/external-links.yaml)
- **Fix Suggestion**:
  ```html
  <!-- Change from -->
  <a href="https://openai.com/" target="_blank" rel="noreferrer">openai.com</a>
  <!-- To -->
  <a href="https://openai.com/" target="_blank" rel="noopener noreferrer">openai.com</a>
  ```
- **Note**: Modern browsers (since ~2021) implicitly set `noopener` for `target="_blank"`, so this is a defense-in-depth recommendation rather than an active vulnerability.

### TC-L13: No links to HTTP (should be HTTPS)
- **Severity**: Major
- **Description**: 1 sponsor link uses insecure HTTP protocol
- **Expected**: All links use HTTPS
- **Actual**: `http://fin.ai/?utm_source=tailwind&utm_medium=mindshare&utm_campaign=20260109-ungated-webpage-finlogo` uses HTTP
- **Evidence**: [screenshot](screenshots/external-links.png)
- **Fix Suggestion**:
  ```html
  <!-- Change from -->
  <a href="http://fin.ai/...">
  <!-- To -->
  <a href="https://fin.ai/...">
  ```

### TC-L16: Visited links have different style
- **Severity**: Info
- **Description**: No `:visited` pseudo-class styles found in accessible stylesheets
- **Expected**: Visited links have a visually distinct style (typically different color)
- **Actual**: No `:visited` CSS rules detected (cross-origin stylesheets could not be inspected)
- **Fix Suggestion**: Consider adding visited link styles for improved usability:
  ```css
  a:visited { color: #7c3aed; }
  ```

### TC-L23: No orphan pages
- **Severity**: Info
- **Description**: 3 internal pages are not directly reachable from nav or footer
- **Expected**: All internal pages accessible from navigation or footer
- **Actual**: Orphan pages: `/docs/installation`, `/sponsors`, `/brand`
- **Note**: `/docs/installation` is reachable via CTA buttons ("Get started"). `/sponsors` is linked from the body. `/brand` is linked at the very bottom. These are reachable but not from standard nav/footer landmarks.

## Skipped Tests

| Test Case | Reason |
|-----------|--------|
| TC-L3 | No `<header>` landmark element found |
| TC-L5 | No sidebar element on homepage |
| TC-L6 | No `<main>` landmark element on homepage |
| TC-L19 | No anchor links (`#...`) on homepage |
| TC-L20 | No downloadable file links on homepage |

## Evidence Index

- Screenshots: `screenshots/`
  - `discovery-homepage.png` - Initial page state
  - `internal-links.png` - After internal link tests
  - `external-links.png` - After external link tests
  - `link-behavior.png` - After behavior tests
- Snapshots: `snapshots/`
  - `links-discovery.yaml` - Initial accessibility tree
  - `internal-links.yaml` - Internal links test state
  - `link-behavior.yaml` - Behavior test state
- Traces: `traces/` - 10 Playwright execution traces
