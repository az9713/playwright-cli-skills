# Cross-Browser Test Report

**Target URL:** https://demo.playwright.dev/todomvc
**Date:** 2026-03-09T02:13:27.594Z
**Browsers tested:** Chromium, Firefox, WebKit

## Summary

| Browser | Total | Passed | Failed | Pass Rate | Page Load (ms) |
|---------|-------|--------|--------|-----------|----------------|
| chromium | 32 | 32 | 0 | 100.0% | 7103 |
| firefox | 32 | 32 | 0 | 100.0% | 7101 |
| webkit | 32 | 32 | 0 | 100.0% | 8465 |

## Detailed Results

### Chromium

| Category | Test | Status | Detail |
|----------|------|--------|--------|
| Page Load | HTTP status is OK | PASS | Status: 200 |
| Page Load | Page title contains "TodoMVC" | PASS | Title: "React • TodoMVC" |
| Page Load | H1 heading is visible | PASS | H1: "todos" |
| Page Load | New todo input is visible | PASS |  |
| Adding Todos | Add first todo | PASS | Count: 1 |
| Adding Todos | Add second todo | PASS | Count: 2 |
| Adding Todos | Add third todo | PASS | Count: 3 |
| Adding Todos | Empty input does not add todo | PASS | Count: 3 |
| Adding Todos | Whitespace-only input handled correctly | PASS | Count: 3 |
| Adding Todos | First todo text matches | PASS | Text: "Buy groceries" |
| Adding Todos | Footer shows correct count | PASS | Footer: "3 items left" |
| Completing Todos | First todo marked completed | PASS |  |
| Completing Todos | Counter decrements after completion | PASS | Footer: "2 items left" |
| Completing Todos | Second todo marked completed | PASS |  |
| Completing Todos | Uncomplete a completed todo | PASS |  |
| Completing Todos | Toggle all marks all complete | PASS | Completed: 3/3 |
| Completing Todos | Toggle all back marks all active | PASS | Active: 3/3 |
| Editing Todos | Double-click activates edit mode | PASS | Editing items: 1 |
| Editing Todos | Edit and save with Enter | PASS | Text: "Buy organic groceries" |
| Editing Todos | Escape cancels edit | PASS | Original: "Walk the dog", After: "Walk the dog" |
| Editing Todos | Blur saves edit | PASS | Text: "Read two books" |
| Editing Todos | Empty edit deletes todo | PASS | Before: 3, After: 2 |
| Deleting Todos | Delete todo via destroy button | PASS | Before: 3, After: 2 |
| Deleting Todos | Clear completed button appears | PASS |  |
| Deleting Todos | Clear completed removes completed todos | PASS | Before: 2, After: 1 |
| Filtering Todos | All filter shows all todos | PASS | Visible: 3 |
| Filtering Todos | Active filter shows only active todos | PASS | Visible: 2 |
| Filtering Todos | Completed filter shows only completed todos | PASS | Visible: 1 |
| Persistence | Todos persist after page reload | PASS | Before: 3, After: 3 |
| Persistence | Todo text preserved after reload | PASS | Before: "Active todo 1", After: "Active todo 1" |
| Persistence | Completed state preserved after reload | PASS | Completed: 1 |
| Accessibility | Accessibility tree is non-empty | PASS | Length: 1095 |

### Firefox

| Category | Test | Status | Detail |
|----------|------|--------|--------|
| Page Load | HTTP status is OK | PASS | Status: 200 |
| Page Load | Page title contains "TodoMVC" | PASS | Title: "React • TodoMVC" |
| Page Load | H1 heading is visible | PASS | H1: "todos" |
| Page Load | New todo input is visible | PASS |  |
| Adding Todos | Add first todo | PASS | Count: 1 |
| Adding Todos | Add second todo | PASS | Count: 2 |
| Adding Todos | Add third todo | PASS | Count: 3 |
| Adding Todos | Empty input does not add todo | PASS | Count: 3 |
| Adding Todos | Whitespace-only input handled correctly | PASS | Count: 3 |
| Adding Todos | First todo text matches | PASS | Text: "Buy groceries" |
| Adding Todos | Footer shows correct count | PASS | Footer: "3 items left" |
| Completing Todos | First todo marked completed | PASS |  |
| Completing Todos | Counter decrements after completion | PASS | Footer: "2 items left" |
| Completing Todos | Second todo marked completed | PASS |  |
| Completing Todos | Uncomplete a completed todo | PASS |  |
| Completing Todos | Toggle all marks all complete | PASS | Completed: 3/3 |
| Completing Todos | Toggle all back marks all active | PASS | Active: 3/3 |
| Editing Todos | Double-click activates edit mode | PASS | Editing items: 1 |
| Editing Todos | Edit and save with Enter | PASS | Text: "Buy organic groceries" |
| Editing Todos | Escape cancels edit | PASS | Original: "Walk the dog", After: "Walk the dog" |
| Editing Todos | Blur saves edit | PASS | Text: "Read two books" |
| Editing Todos | Empty edit deletes todo | PASS | Before: 3, After: 2 |
| Deleting Todos | Delete todo via destroy button | PASS | Before: 3, After: 2 |
| Deleting Todos | Clear completed button appears | PASS |  |
| Deleting Todos | Clear completed removes completed todos | PASS | Before: 2, After: 1 |
| Filtering Todos | All filter shows all todos | PASS | Visible: 3 |
| Filtering Todos | Active filter shows only active todos | PASS | Visible: 2 |
| Filtering Todos | Completed filter shows only completed todos | PASS | Visible: 1 |
| Persistence | Todos persist after page reload | PASS | Before: 3, After: 3 |
| Persistence | Todo text preserved after reload | PASS | Before: "Active todo 1", After: "Active todo 1" |
| Persistence | Completed state preserved after reload | PASS | Completed: 1 |
| Accessibility | Accessibility tree is non-empty | PASS | Length: 1095 |

### Webkit

| Category | Test | Status | Detail |
|----------|------|--------|--------|
| Page Load | HTTP status is OK | PASS | Status: 200 |
| Page Load | Page title contains "TodoMVC" | PASS | Title: "React • TodoMVC" |
| Page Load | H1 heading is visible | PASS | H1: "todos" |
| Page Load | New todo input is visible | PASS |  |
| Adding Todos | Add first todo | PASS | Count: 1 |
| Adding Todos | Add second todo | PASS | Count: 2 |
| Adding Todos | Add third todo | PASS | Count: 3 |
| Adding Todos | Empty input does not add todo | PASS | Count: 3 |
| Adding Todos | Whitespace-only input handled correctly | PASS | Count: 3 |
| Adding Todos | First todo text matches | PASS | Text: "Buy groceries" |
| Adding Todos | Footer shows correct count | PASS | Footer: "3 items left" |
| Completing Todos | First todo marked completed | PASS |  |
| Completing Todos | Counter decrements after completion | PASS | Footer: "2 items left" |
| Completing Todos | Second todo marked completed | PASS |  |
| Completing Todos | Uncomplete a completed todo | PASS |  |
| Completing Todos | Toggle all marks all complete | PASS | Completed: 3/3 |
| Completing Todos | Toggle all back marks all active | PASS | Active: 3/3 |
| Editing Todos | Double-click activates edit mode | PASS | Editing items: 1 |
| Editing Todos | Edit and save with Enter | PASS | Text: "Buy organic groceries" |
| Editing Todos | Escape cancels edit | PASS | Original: "Walk the dog", After: "Walk the dog" |
| Editing Todos | Blur saves edit | PASS | Text: "Read two books" |
| Editing Todos | Empty edit deletes todo | PASS | Before: 3, After: 2 |
| Deleting Todos | Delete todo via destroy button | PASS | Before: 3, After: 2 |
| Deleting Todos | Clear completed button appears | PASS |  |
| Deleting Todos | Clear completed removes completed todos | PASS | Before: 2, After: 1 |
| Filtering Todos | All filter shows all todos | PASS | Visible: 3 |
| Filtering Todos | Active filter shows only active todos | PASS | Visible: 2 |
| Filtering Todos | Completed filter shows only completed todos | PASS | Visible: 1 |
| Persistence | Todos persist after page reload | PASS | Before: 3, After: 3 |
| Persistence | Todo text preserved after reload | PASS | Before: "Active todo 1", After: "Active todo 1" |
| Persistence | Completed state preserved after reload | PASS | Completed: 1 |
| Accessibility | Accessibility tree is non-empty | PASS | Length: 1068 |

## Cross-Browser Comparison

| Test | Chromium | Firefox | WebKit |
|------|---------|---------|--------|
| Page Load :: HTTP status is OK | PASS | PASS | PASS |
| Page Load :: Page title contains "TodoMVC" | PASS | PASS | PASS |
| Page Load :: H1 heading is visible | PASS | PASS | PASS |
| Page Load :: New todo input is visible | PASS | PASS | PASS |
| Adding Todos :: Add first todo | PASS | PASS | PASS |
| Adding Todos :: Add second todo | PASS | PASS | PASS |
| Adding Todos :: Add third todo | PASS | PASS | PASS |
| Adding Todos :: Empty input does not add todo | PASS | PASS | PASS |
| Adding Todos :: Whitespace-only input handled correctly | PASS | PASS | PASS |
| Adding Todos :: First todo text matches | PASS | PASS | PASS |
| Adding Todos :: Footer shows correct count | PASS | PASS | PASS |
| Completing Todos :: First todo marked completed | PASS | PASS | PASS |
| Completing Todos :: Counter decrements after completion | PASS | PASS | PASS |
| Completing Todos :: Second todo marked completed | PASS | PASS | PASS |
| Completing Todos :: Uncomplete a completed todo | PASS | PASS | PASS |
| Completing Todos :: Toggle all marks all complete | PASS | PASS | PASS |
| Completing Todos :: Toggle all back marks all active | PASS | PASS | PASS |
| Editing Todos :: Double-click activates edit mode | PASS | PASS | PASS |
| Editing Todos :: Edit and save with Enter | PASS | PASS | PASS |
| Editing Todos :: Escape cancels edit | PASS | PASS | PASS |
| Editing Todos :: Blur saves edit | PASS | PASS | PASS |
| Editing Todos :: Empty edit deletes todo | PASS | PASS | PASS |
| Deleting Todos :: Delete todo via destroy button | PASS | PASS | PASS |
| Deleting Todos :: Clear completed button appears | PASS | PASS | PASS |
| Deleting Todos :: Clear completed removes completed todos | PASS | PASS | PASS |
| Filtering Todos :: All filter shows all todos | PASS | PASS | PASS |
| Filtering Todos :: Active filter shows only active todos | PASS | PASS | PASS |
| Filtering Todos :: Completed filter shows only completed todos | PASS | PASS | PASS |
| Persistence :: Todos persist after page reload | PASS | PASS | PASS |
| Persistence :: Todo text preserved after reload | PASS | PASS | PASS |
| Persistence :: Completed state preserved after reload | PASS | PASS | PASS |
| Accessibility :: Accessibility tree is non-empty | PASS | PASS | PASS |

## Performance

| Browser | Launch (ms) | Page Load (ms) |
|---------|-------------|----------------|
| chromium | 2356 | 7103 |
| firefox | 67783 | 7101 |
| webkit | 13305 | 8465 |

## Artifacts

- Screenshots: `screenshots/` directory
- Accessibility snapshots: `*-accessibility-snapshot.json` files

## All tests passed across all browsers.
