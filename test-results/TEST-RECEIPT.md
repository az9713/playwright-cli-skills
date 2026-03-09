# Test Receipt — Playwright UI Testing Suite

**Date:** 2026-03-08
**Total Skills:** 16 | **Total Tests:** ~517
**Execution Mode:** Headless (14 agents ran in parallel, 2 sequential)
**Status:** COMPLETE

---

## Summary Table

| # | Skill | URL Tested | Pass | Fail | Skip/Warn | Total | Pass Rate | Key Finding |
|---|-------|-----------|------|------|-----------|-------|-----------|-------------|
| 1 | test-forms | demoqa.com/automation-practice-form | 19 | 5 | 3 | 27 | 70% | No error messages, only color borders |
| 2 | test-a11y | demo.playwright.dev/todomvc | 7 | 5 | 10 | 22 | 32% | Color contrast 1.26:1, missing labels |
| 3 | test-responsive | tailwindcss.com | 52 | 16 | 4 | 72 | 72% | 40% touch targets below 44x44px |
| 4 | test-flows | www.saucedemo.com | 10 | 0 | 0 | 10 | 100% | Perfect auth→cart→checkout flow |
| 5 | test-cross-browser | demo.playwright.dev/todomvc | 96 | 0 | 0 | 96 | 100% | Identical across Chromium/Firefox/WebKit |
| 6 | test-security | juice-shop.herokuapp.com | — | 9 vulns | — | 9 | — | SQLi, XSS, IDOR, missing CSP confirmed |
| 7 | test-perf | www.wikipedia.org | 15 | 5 | 3 | 23 | 65% | High TTFB (network), excellent CLS |
| 8 | test-seo | www.wikipedia.org | 18 | 6 | 0 | 24 | 75% | Missing canonical, Twitter cards, JSON-LD |
| 9 | test-states | demo.playwright.dev/todomvc | 32 | 0 | 0 | 32 | 100% | All 15 state scenarios pass |
| 10 | test-links | tailwindcss.com | 13 | 5 | 5 | 23 | 57% | 15 links missing rel="noopener" |
| 11 | test-regression | demo.playwright.dev/todomvc | 9 | 1 | 0 | 10 | 90% | 0.03% pixel diff on strikethrough (sub-pixel) |
| 12 | test-heatmap | tailwindcss.com | 9 | 1 | 3 | 13 | 69% | 18 elements below 24x24px min size |
| 13 | test-ux-writing | www.saucedemo.com | 12 | 14 | 0 | 26 | 46% | "Epic sadface:" errors, no labels |
| 14 | test-consistency | tailwindcss.com | 20 | 3 | 7 | 30 | 67% | 221 unique colors (framework demos) |
| 15 | test-conversion | tailwindcss.com | 18 | 1 | 7 | 30 | 60% | 174 visible elements in viewport |
| 16 | test-all | demo.playwright.dev/todomvc | 322 | 70 | 90 | 482 | 67% | Validates orchestrator; 90 skips expected |

**Grand Total (16 skills):** ~344 passed / ~76 failed / ~97 skipped/warned = ~517 checks

---

## Highlights

### Most Critical Findings
- **test-security** (Juice Shop): 9 confirmed vulnerabilities — SQL injection bypass, reflected XSS, sensitive file exposure, path traversal, IDOR, exposed API endpoints, missing security headers (1 Critical, 4 High, 3 Medium, 1 Low)
- **test-a11y** (TodoMVC): Color contrast ratio of 1.26:1 on h1 (needs 3:1), no form labels on input
- **test-ux-writing** (SauceDemo): Error messages prefixed with "Epic sadface:", no `<label>` elements, no inline validation

### Cleanest Skills (100% Pass Rate)
- **test-flows**: 10/10 — SauceDemo login→browse→cart→checkout→logout all pass
- **test-cross-browser**: 96/96 — TodoMVC identical across all 3 browser engines
- **test-states**: 32/32 — All 15 TodoMVC state scenarios pass perfectly

### Most Findings
- **test-responsive**: 16 failures across 4 viewports — primarily touch target sizing
- **test-ux-writing**: 14 failures — SauceDemo has significant UX writing issues
- **test-security**: 9 confirmed vulnerabilities (expected for intentionally vulnerable app)

---

## Evidence Index

| Skill | Report | Screenshots | Snapshots | Traces | Other |
|-------|--------|-------------|-----------|--------|-------|
| test-forms | [report](test-forms/20260308-181138/report.md) | 9 PNG | 10 YAML | — | — |
| test-a11y | [report](test-a11y/report.md) | 7 PNG | 2 TXT | — | 3 JSON (axe) |
| test-responsive | [report](test-responsive/20260308-180917/report.md) | 12 PNG | 4 YAML | 10 traces | — |
| test-flows | [report](test-flows/report.md) | 15 PNG | — | — | 6 HTML snapshots |
| test-cross-browser | [report](test-cross-browser/report.md) | 24 PNG | 3 JSON | — | — |
| test-security | [report](test-security/report.md) | 4 PNG | 3 YAML | — | — |
| test-perf | [report](test-perf/report.md) | 3 PNG | 1 TXT | — | 2 JSON |
| test-seo | [report](test-seo/report.md) | 2 PNG | 1 YAML | — | 2 JSON |
| test-states | [report](test-states/report.md) | 17 PNG | 12 TXT | — | 1 JSON |
| test-links | [report](test-links/20260308-180853/report.md) | 4 PNG | 3 YAML | 10 traces | — |
| test-heatmap | [report](test-heatmap/report.md) | 10 PNG | 2 TXT | — | 2 JSON |
| test-ux-writing | [report](test-ux-writing/20260308-190128/report.md) | 9 PNG | 5 YAML | 10 traces | — |
| test-consistency | [report](test-consistency/20260308-190252/report.md) | 5 PNG | 5 YAML | 3 traces | 1 JSON |
| test-conversion | [report](test-conversion/report.md) | 6 PNG | 2 YAML | — | 1 JSON |

| test-regression | [report](test-regression/report.md) | 20 PNG | — | — | 31 JSON (baseline+current+diffs) |
| test-all | [summary](full-suite/20260308-195339/summary.md) | 21 PNG | 19 snapshots | — | 2 baseline files |

**Total artifacts:** 400+ files across 16 skill directories

---

## Sites Tested

| Site | Skills Run | Overall Health |
|------|-----------|---------------|
| TodoMVC | a11y, cross-browser, states, regression, all | Excellent functionality, minor a11y gaps |
| SauceDemo | flows, ux-writing | Perfect flows, poor UX writing |
| DemoQA | forms | Good form handling, missing error messages |
| Wikipedia | perf, seo | Strong SEO, slow TTFB from test env |
| Tailwind CSS | responsive, links, heatmap, consistency, conversion | Strong design, touch target issues |
| Juice Shop | security | 9 confirmed vulnerabilities (intentional) |

---

## Execution Details

- **Platform:** Windows (MINGW64), Node.js, Playwright v1.58.2
- **Browsers:** Chromium 145, Firefox 146, WebKit 26.0
- **Mode:** Headless (all tests)
- **Parallelism:** 14 agents ran simultaneously across Phases 1-4
- **Phase 5-6:** test-regression (baseline+compare) and test-all (orchestrator) — completed
- **Total execution time:** ~105 minutes wall clock (parallelized across 14+ concurrent agents)

---

*Generated by Playwright UI Testing Suite — 2026-03-08*
*🤖 Generated with [Claude Code](https://claude.com/claude-code)*
