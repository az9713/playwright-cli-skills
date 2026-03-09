# Accessibility Test Report

**URL:** https://demo.playwright.dev/todomvc
**Date:** 2026-03-09T01:16:54.098Z
**Tool:** Playwright + axe-core (WCAG 2.1 AA + best practices)

## Summary

| Metric | Count |
|--------|-------|
| Passed | 7 |
| Failed | 5 |
| Warnings | 10 |
| **Total** | **22** |

## Failures

### axe: color-contrast
**Status:** FAIL
**Details:** Elements must meet minimum color contrast ratio thresholds (impact: serious) — 6 instance(s)

<details><summary>Violation details (6)</summary>

- **Target:** `h1`
  - HTML: `<h1>todos</h1>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.26 (foreground color: #ebd7d7, background color: #f5f5f5, font size: 75.0pt (100px), font weight: normal). Expected contrast ratio of 3:1

- **Target:** `p:nth-child(1)`
  - HTML: `<p>Double-click to edit a todo</p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(2)`
  - HTML: `<p>Created by <a href="http://github.com/remojansen/">Remo H. Jansen</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="remojansen/"]`
  - HTML: `<a href="http://github.com/remojansen/">Remo H. Jansen</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(3)`
  - HTML: `<p>Part of <a href="http://todomvc.com">TodoMVC</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="todomvc.com"]`
  - HTML: `<a href="http://todomvc.com">TodoMVC</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

</details>

### axe (with todos): color-contrast
**Status:** FAIL
**Details:** Elements must meet minimum color contrast ratio thresholds (impact: serious) — 9 instance(s)

<details><summary>Violation details (9)</summary>

- **Target:** `h1`
  - HTML: `<h1>todos</h1>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.26 (foreground color: #ebd7d7, background color: #f5f5f5, font size: 75.0pt (100px), font weight: normal). Expected contrast ratio of 3:1

- **Target:** `.selected`
  - HTML: `<a href="#/" class="selected">All</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="#/active"]`
  - HTML: `<a href="#/active" class="">Active</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="#/completed"]`
  - HTML: `<a href="#/completed" class="">Completed</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(1)`
  - HTML: `<p>Double-click to edit a todo</p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(2)`
  - HTML: `<p>Created by <a href="http://github.com/remojansen/">Remo H. Jansen</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="remojansen/"]`
  - HTML: `<a href="http://github.com/remojansen/">Remo H. Jansen</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(3)`
  - HTML: `<p>Part of <a href="http://todomvc.com">TodoMVC</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="todomvc.com"]`
  - HTML: `<a href="http://todomvc.com">TodoMVC</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

</details>

### Color contrast (WCAG AA)
**Status:** FAIL
**Details:** 15 contrast violation(s) found.

<details><summary>Violation details (15)</summary>

- **Target:** `h1`
  - HTML: `<h1>todos</h1>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.26 (foreground color: #ebd7d7, background color: #f5f5f5, font size: 75.0pt (100px), font weight: normal). Expected contrast ratio of 3:1

- **Target:** `p:nth-child(1)`
  - HTML: `<p>Double-click to edit a todo</p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(2)`
  - HTML: `<p>Created by <a href="http://github.com/remojansen/">Remo H. Jansen</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="remojansen/"]`
  - HTML: `<a href="http://github.com/remojansen/">Remo H. Jansen</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(3)`
  - HTML: `<p>Part of <a href="http://todomvc.com">TodoMVC</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="todomvc.com"]`
  - HTML: `<a href="http://todomvc.com">TodoMVC</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `h1`
  - HTML: `<h1>todos</h1>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.26 (foreground color: #ebd7d7, background color: #f5f5f5, font size: 75.0pt (100px), font weight: normal). Expected contrast ratio of 3:1

- **Target:** `.selected`
  - HTML: `<a href="#/" class="selected">All</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="#/active"]`
  - HTML: `<a href="#/active" class="">Active</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="#/completed"]`
  - HTML: `<a href="#/completed" class="">Completed</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 4.47 (foreground color: #777777, background color: #ffffff, font size: 10.5pt (14px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(1)`
  - HTML: `<p>Double-click to edit a todo</p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(2)`
  - HTML: `<p>Created by <a href="http://github.com/remojansen/">Remo H. Jansen</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="remojansen/"]`
  - HTML: `<a href="http://github.com/remojansen/">Remo H. Jansen</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `p:nth-child(3)`
  - HTML: `<p>Part of <a href="http://todomvc.com">TodoMVC</a></p>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

- **Target:** `a[href$="todomvc.com"]`
  - HTML: `<a href="http://todomvc.com">TodoMVC</a>`
  - Fix any of the following:
  Element has insufficient color contrast of 1.68 (foreground color: #bfbfbf, background color: #f5f5f5, font size: 7.5pt (10px), font weight: normal). Expected contrast ratio of 4.5:1

</details>

### Form input labels
**Status:** FAIL
**Details:** 1 input(s) missing labels: <INPUT type="text" placeholder="What needs to be done?">

### axe (toggled): color-contrast
**Status:** FAIL
**Details:** Elements must meet minimum color contrast ratio thresholds (impact: serious) — 10 instance(s)

## Warnings

### axe: landmark-one-main
**Status:** WARN
**Details:** Document should have one main landmark (impact: moderate) — 1 instance(s)

<details><summary>Details (1)</summary>

- **Target:** `html`
  - HTML: `<html lang="en" data-framework="typescript">`
  - Fix all of the following:
  Document does not have a main landmark

</details>

### axe: region
**Status:** WARN
**Details:** All page content should be contained by landmarks (impact: moderate) — 2 instance(s)

<details><summary>Details (2)</summary>

- **Target:** `body > div`
  - HTML: `<div style="background-color: #ffee5b; color: #444; padding: 0.75rem 1rem; text-align: center; border-bottom: 1px solid #cc0;">This is just a demo of TodoMVC for testing, not the <a href="https://todomvc.com/">real TodoMVC app.</a></div>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `section`
  - HTML: `<section class="todoapp"><div><header class="header"><h1>todos</h1><input class="new-todo" placeholder="What needs to be done?" style=""></header></div></section>`
  - Fix any of the following:
  Some page content is not contained by landmarks

</details>

### Keyboard: Tab focuses input
**Status:** WARN
**Details:** First Tab landed on <A> class=""

### axe (with todos): landmark-one-main
**Status:** WARN
**Details:** Document should have one main landmark (impact: moderate) — 1 instance(s)

<details><summary>Details (1)</summary>

- **Target:** `html`
  - HTML: `<html lang="en" data-framework="typescript">`
  - Fix all of the following:
  Document does not have a main landmark

</details>

### axe (with todos): region
**Status:** WARN
**Details:** All page content should be contained by landmarks (impact: moderate) — 11 instance(s)

<details><summary>Details (11)</summary>

- **Target:** `body > div`
  - HTML: `<div style="background-color: #ffee5b; color: #444; padding: 0.75rem 1rem; text-align: center; border-bottom: 1px solid #cc0;">This is just a demo of TodoMVC for testing, not the <a href="https://todomvc.com/">real TodoMVC app.</a></div>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `header`
  - HTML: `<header class="header"><h1>todos</h1><input class="new-todo" placeholder="What needs to be done?" style=""></header>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `#toggle-all`
  - HTML: `<input id="toggle-all" class="toggle-all" type="checkbox" style="">`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `label[for="toggle-all"]`
  - HTML: `<label for="toggle-all">Mark all as complete</label>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(1) > .view > .toggle[aria-label="Toggle Todo"][type="checkbox"]`
  - HTML: `<input aria-label="Toggle Todo" class="toggle" type="checkbox" style="">`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(1) > .view > label[data-testid="todo-title"]`
  - HTML: `<label data-testid="todo-title">Buy groceries</label>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(2) > .view > .toggle[aria-label="Toggle Todo"][type="checkbox"]`
  - HTML: `<input aria-label="Toggle Todo" class="toggle" type="checkbox" style="">`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(2) > .view > label[data-testid="todo-title"]`
  - HTML: `<label data-testid="todo-title">Walk the dog</label>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(3) > .view > .toggle[aria-label="Toggle Todo"][type="checkbox"]`
  - HTML: `<input aria-label="Toggle Todo" class="toggle" type="checkbox" style="">`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `li[data-testid="todo-item"]:nth-child(3) > .view > label[data-testid="todo-title"]`
  - HTML: `<label data-testid="todo-title">Read a book</label>`
  - Fix any of the following:
  Some page content is not contained by landmarks

- **Target:** `.footer`
  - HTML: `<footer class="footer"><span data-testid="todo-count" class="todo-count"><strong>3</strong> items left</span><ul class="filters"><li><a href="#/" class="selected">All</a></li> <li><a href="#/active" class="">Active</a></li> <li><a href="#/completed" class="">Completed</a></li></ul></footer>`
  - Fix any of the following:
  Some page content is not contained by landmarks

</details>

### Focus indicator visible
**Status:** WARN
**Details:** No visible focus indicator detected on <INPUT>. outline: rgb(0, 0, 0) none 0px, boxShadow: none

### Main landmark
**Status:** WARN
**Details:** Landmarks found: header, footer

### Skip navigation link
**Status:** WARN
**Details:** No skip navigation link found.

### axe (toggled): landmark-one-main
**Status:** WARN
**Details:** Document should have one main landmark (impact: moderate) — 1 instance(s)

### axe (toggled): region
**Status:** WARN
**Details:** All page content should be contained by landmarks (impact: moderate) — 12 instance(s)

## Passed

- **Document language attribute** — <html lang="en">
- **Single H1 heading** — Found 1 H1: "todos"
- **Heading hierarchy** — Headings: H1
- **Image alt text** — No images on page — not applicable.
- **Filter active state indication** — Selected filter: "Active" (class: selected)
- **Reduced motion support** — 0 element(s) with animations/transitions detected in prefers-reduced-motion mode.
- **Content at 200% zoom** — 0 element(s) with hidden overflow clipping at 200% zoom.

## Screenshots

| File | Description |
|------|-------------|
| 01-initial-page.png | Initial page load |
| 02-with-todos.png | After adding 3 todo items |
| 03-active-filter.png | Active filter selected |
| 04-completed-filter.png | Completed filter selected |
| 05-todo-toggled.png | First todo marked complete |
| 06-reduced-motion.png | Reduced motion mode |
| 07-zoom-200pct.png | Page at 200% zoom |

## Artifacts

- `axe-full-results.json` — Full axe-core results (initial page)
- `axe-with-todos-results.json` — axe-core results after adding todos
- `accessibility-snapshot.txt` — Playwright accessibility tree (initial)
- `accessibility-snapshot-final.txt` — Playwright accessibility tree (final)
