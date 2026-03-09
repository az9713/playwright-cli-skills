# UI States Test Report

**URL:** https://demo.playwright.dev/todomvc
**Date:** 2026-03-09T02:03:21.110Z
**Tool:** Playwright (headless Chromium)
**Skill:** test-states

## Summary

| Metric | Count |
|--------|-------|
| Passed | 32 |
| Failed | 0 |
| Warnings | 0 |
| **Total** | **32** |

## Passed

- **Empty state: no items displayed** -- Expected 0 items, found 0
- **Empty state: main section hidden** -- Main section correctly hidden
- **Empty state: footer hidden** -- Footer correctly hidden
- **Empty state: input placeholder present** -- Placeholder: "What needs to be done?"
- **Single item: item appears in list** -- Expected 1 item, found 1
- **Single item: correct text** -- Expected "Buy groceries", got "Buy groceries"
- **Single item: main section visible** -- Main section visible
- **Single item: footer visible** -- Footer visible
- **Single item: counter shows "1 item left"** -- Counter text: "1 item left"
- **Multiple items: correct count** -- Expected 4 items, found 4
- **Multiple items: counter shows 4** -- Counter text: "4 items left"
- **Completed item: has completed class** -- First item class: "completed"
- **Completed item: counter decremented** -- Counter text: "3 items left"
- **Completed item: "Clear completed" button visible** -- Button visible
- **Toggle all: all items marked completed** -- Expected 4 completed, found 4
- **Toggle all: counter shows 0** -- Counter text: "0 items left"
- **Mixed state: correct completed count** -- Expected 2 completed, found 2
- **Mixed state: correct active count** -- Expected 2 active, found 2
- **Active filter: shows only active items** -- Expected 2 active items visible, found 2
- **Active filter: filter link highlighted** -- Selected filter: "Active"
- **Completed filter: shows only completed items** -- Expected 2 completed items visible, found 2
- **All filter: shows all items** -- Expected 4 items visible, found 4
- **Edit mode: item has editing class** -- Item class: "editing"
- **Edit mode: text updated after Enter** -- Expected "Walk the cat", got "Walk the cat"
- **Clear completed: items removed** -- Before: 4, Completed: 2, After: 2
- **Clear completed: button hidden after clearing** -- Button correctly hidden
- **Counter accuracy: matches item count** -- Items: 2, Counter: "2 items left"
- **Delete item: item removed** -- Before: 2, After: 1
- **Empty again: main section hidden** -- Main section correctly hidden
- **Empty again: footer hidden** -- Footer correctly hidden
- **Persistence: items survive reload** -- Expected 2 items after reload, found 2
- **Persistence: completed state survives reload** -- Expected 1 completed item after reload, found 1

## Screenshots

| File | Description |
|------|-------------|
| 01-empty-state.png | Initial empty state |
| 02-single-item.png | After adding first todo |
| 03-multiple-items.png | After adding 4 todos |
| 04-item-completed.png | First item marked completed |
| 05-all-completed.png | All items marked completed via toggle-all |
| 06-mixed-state.png | Mixed completed/active state |
| 07-filter-active.png | Active filter view |
| 08-filter-completed.png | Completed filter view |
| 09-filter-all.png | All filter view (returned) |
| 10-edit-mode.png | Todo in edit mode (double-click) |
| 11-after-edit.png | After editing a todo |
| 12-after-clear-completed.png | After clearing completed items |
| 13-hover-delete.png | Hover over item showing delete button |
| 14-after-delete.png | After deleting a single item |
| 15-empty-again.png | Empty state after deleting all items |
| 16-before-reload.png | State before page reload |
| 17-after-reload.png | State after page reload (persistence) |

## Snapshots

| File | Description |
|------|-------------|
| 01-empty-state-snapshot.txt | Accessibility tree: empty state |
| 02-single-item-snapshot.txt | Accessibility tree: single item |
| 03-multiple-items-snapshot.txt | Accessibility tree: multiple items |
| 04-item-completed-snapshot.txt | Accessibility tree: item completed |
| 05-all-completed-snapshot.txt | Accessibility tree: all completed |
| 06-mixed-state-snapshot.txt | Accessibility tree: mixed state |
| 07-filter-active-snapshot.txt | Accessibility tree: active filter |
| 08-filter-completed-snapshot.txt | Accessibility tree: completed filter |
| 10-edit-mode-snapshot.txt | Accessibility tree: edit mode |
| 12-after-clear-completed-snapshot.txt | Accessibility tree: after clearing |
| 15-empty-again-snapshot.txt | Accessibility tree: empty again |
| 17-after-reload-snapshot.txt | Accessibility tree: after reload |
