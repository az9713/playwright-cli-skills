/**
 * UI States Test Suite using Playwright
 * Target: https://demo.playwright.dev/todomvc
 *
 * Tests every meaningful visual and functional state of the TodoMVC app:
 *   1.  Empty state (no todos)
 *   2.  Single item state
 *   3.  Multiple items state
 *   4.  Item completed (toggled)
 *   5.  All items completed (toggle-all)
 *   6.  Mixed state (some completed, some active)
 *   7.  Active filter view
 *   8.  Completed filter view
 *   9.  All filter view (after filtering)
 *  10.  Editing a todo (double-click)
 *  11.  Clearing completed items
 *  12.  Counter text accuracy
 *  13.  Delete single item
 *  14.  Empty state after deleting all items
 *  15.  Persistence after page reload
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://demo.playwright.dev/todomvc';
const OUTPUT_DIR = path.join(__dirname, 'test-results', 'test-states');

fs.mkdirSync(OUTPUT_DIR, { recursive: true });

const results = {
  url: TARGET_URL,
  timestamp: new Date().toISOString(),
  tests: [],
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function addResult(name, status, details = '') {
  results.tests.push({ name, status, details });
  if (status === 'PASS') results.summary.passed++;
  else if (status === 'FAIL') results.summary.failed++;
  else if (status === 'WARN') results.summary.warnings++;
  const icon = status === 'PASS' ? '[OK]' : status === 'FAIL' ? '[FAIL]' : '[WARN]';
  console.log(`  ${icon} ${name}`);
}

async function captureSnapshot(page, filename) {
  try {
    const snapshot = await page.locator('body').ariaSnapshot();
    fs.writeFileSync(
      path.join(OUTPUT_DIR, filename),
      typeof snapshot === 'string' ? snapshot : JSON.stringify(snapshot, null, 2)
    );
  } catch (e) {
    fs.writeFileSync(path.join(OUTPUT_DIR, filename), `AriaSnapshot error: ${e.message}`);
  }
}

(async () => {
  console.log(`\n[test-states] Starting UI States test suite`);
  console.log(`[test-states] Target: ${TARGET_URL}\n`);

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  // ============================================================
  // 1. Empty State
  // ============================================================
  console.log('[test-states] 1. Testing empty state...');
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '01-empty-state.png'), fullPage: true });
  await captureSnapshot(page, '01-empty-state-snapshot.txt');

  // Verify no todo list visible
  const todoListEmpty = await page.locator('.todo-list li').count();
  addResult('Empty state: no items displayed', todoListEmpty === 0 ? 'PASS' : 'FAIL',
    `Expected 0 items, found ${todoListEmpty}`);

  // Footer and main section should be hidden when empty
  const mainVisible = await page.locator('.main').isVisible().catch(() => false);
  const footerVisible = await page.locator('.footer').isVisible().catch(() => false);
  addResult('Empty state: main section hidden', !mainVisible ? 'PASS' : 'WARN',
    mainVisible ? 'Main section is visible when empty' : 'Main section correctly hidden');
  addResult('Empty state: footer hidden', !footerVisible ? 'PASS' : 'WARN',
    footerVisible ? 'Footer is visible when empty' : 'Footer correctly hidden');

  // Input placeholder
  const placeholder = await page.locator('.new-todo').getAttribute('placeholder');
  addResult('Empty state: input placeholder present', placeholder ? 'PASS' : 'WARN',
    `Placeholder: "${placeholder || 'none'}"`);

  // ============================================================
  // 2. Single Item State
  // ============================================================
  console.log('[test-states] 2. Testing single item state...');
  await page.locator('.new-todo').fill('Buy groceries');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '02-single-item.png'), fullPage: true });
  await captureSnapshot(page, '02-single-item-snapshot.txt');

  const singleItemCount = await page.locator('.todo-list li').count();
  addResult('Single item: item appears in list', singleItemCount === 1 ? 'PASS' : 'FAIL',
    `Expected 1 item, found ${singleItemCount}`);

  const singleItemText = await page.locator('.todo-list li label').first().textContent();
  addResult('Single item: correct text', singleItemText === 'Buy groceries' ? 'PASS' : 'FAIL',
    `Expected "Buy groceries", got "${singleItemText}"`);

  // Footer and main should now be visible
  const mainVisibleNow = await page.locator('.main').isVisible().catch(() => false);
  const footerVisibleNow = await page.locator('.footer').isVisible().catch(() => false);
  addResult('Single item: main section visible', mainVisibleNow ? 'PASS' : 'FAIL',
    mainVisibleNow ? 'Main section visible' : 'Main section NOT visible');
  addResult('Single item: footer visible', footerVisibleNow ? 'PASS' : 'FAIL',
    footerVisibleNow ? 'Footer visible' : 'Footer NOT visible');

  // Counter
  const counterText1 = await page.locator('.todo-count').textContent();
  addResult('Single item: counter shows "1 item left"',
    counterText1.includes('1') ? 'PASS' : 'FAIL',
    `Counter text: "${counterText1}"`);

  // ============================================================
  // 3. Multiple Items State
  // ============================================================
  console.log('[test-states] 3. Testing multiple items state...');
  const moreTodos = ['Walk the dog', 'Read a book', 'Write tests'];
  for (const todo of moreTodos) {
    await page.locator('.new-todo').fill(todo);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }

  await page.screenshot({ path: path.join(OUTPUT_DIR, '03-multiple-items.png'), fullPage: true });
  await captureSnapshot(page, '03-multiple-items-snapshot.txt');

  const multiItemCount = await page.locator('.todo-list li').count();
  addResult('Multiple items: correct count', multiItemCount === 4 ? 'PASS' : 'FAIL',
    `Expected 4 items, found ${multiItemCount}`);

  const counterText4 = await page.locator('.todo-count').textContent();
  addResult('Multiple items: counter shows 4',
    counterText4.includes('4') ? 'PASS' : 'FAIL',
    `Counter text: "${counterText4}"`);

  // ============================================================
  // 4. Item Completed (toggle single)
  // ============================================================
  console.log('[test-states] 4. Testing single item completion...');
  await page.locator('.todo-list li .toggle').first().click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '04-item-completed.png'), fullPage: true });
  await captureSnapshot(page, '04-item-completed-snapshot.txt');

  const completedClass = await page.locator('.todo-list li').first().getAttribute('class');
  addResult('Completed item: has completed class',
    completedClass && completedClass.includes('completed') ? 'PASS' : 'FAIL',
    `First item class: "${completedClass}"`);

  const counterText3 = await page.locator('.todo-count').textContent();
  addResult('Completed item: counter decremented',
    counterText3.includes('3') ? 'PASS' : 'FAIL',
    `Counter text: "${counterText3}"`);

  // "Clear completed" button should appear
  const clearBtn = await page.locator('.clear-completed').isVisible().catch(() => false);
  addResult('Completed item: "Clear completed" button visible',
    clearBtn ? 'PASS' : 'FAIL',
    clearBtn ? 'Button visible' : 'Button NOT visible');

  // ============================================================
  // 5. All Items Completed (toggle-all)
  // ============================================================
  console.log('[test-states] 5. Testing toggle-all completion...');
  // Use label for toggle-all since the checkbox may be hidden
  const toggleAllLabel = page.locator('label[for="toggle-all"]');
  const toggleAllCheckbox = page.locator('#toggle-all, .toggle-all');
  if (await toggleAllLabel.count() > 0) {
    await toggleAllLabel.click();
  } else if (await toggleAllCheckbox.count() > 0) {
    await toggleAllCheckbox.click();
  }
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '05-all-completed.png'), fullPage: true });
  await captureSnapshot(page, '05-all-completed-snapshot.txt');

  const allCompleted = await page.locator('.todo-list li.completed').count();
  addResult('Toggle all: all items marked completed',
    allCompleted === 4 ? 'PASS' : 'FAIL',
    `Expected 4 completed, found ${allCompleted}`);

  const counterText0 = await page.locator('.todo-count').textContent();
  addResult('Toggle all: counter shows 0',
    counterText0.includes('0') ? 'PASS' : 'FAIL',
    `Counter text: "${counterText0}"`);

  // ============================================================
  // 6. Mixed State (some completed, some active)
  // ============================================================
  console.log('[test-states] 6. Testing mixed state...');
  // Uncheck the second and fourth items
  await page.locator('.todo-list li .toggle').nth(1).click();
  await page.waitForTimeout(200);
  await page.locator('.todo-list li .toggle').nth(3).click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '06-mixed-state.png'), fullPage: true });
  await captureSnapshot(page, '06-mixed-state-snapshot.txt');

  const completedCount = await page.locator('.todo-list li.completed').count();
  const activeCount = await page.locator('.todo-list li:not(.completed)').count();
  addResult('Mixed state: correct completed count', completedCount === 2 ? 'PASS' : 'FAIL',
    `Expected 2 completed, found ${completedCount}`);
  addResult('Mixed state: correct active count', activeCount === 2 ? 'PASS' : 'FAIL',
    `Expected 2 active, found ${activeCount}`);

  // ============================================================
  // 7. Active Filter View
  // ============================================================
  console.log('[test-states] 7. Testing Active filter...');
  await page.locator('.filters a').filter({ hasText: 'Active' }).click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '07-filter-active.png'), fullPage: true });
  await captureSnapshot(page, '07-filter-active-snapshot.txt');

  const activeVisible = await page.locator('.todo-list li').count();
  addResult('Active filter: shows only active items',
    activeVisible === 2 ? 'PASS' : 'FAIL',
    `Expected 2 active items visible, found ${activeVisible}`);

  const activeFilterSelected = await page.locator('.filters a.selected').textContent().catch(() => '');
  addResult('Active filter: filter link highlighted',
    activeFilterSelected === 'Active' ? 'PASS' : 'WARN',
    `Selected filter: "${activeFilterSelected}"`);

  // ============================================================
  // 8. Completed Filter View
  // ============================================================
  console.log('[test-states] 8. Testing Completed filter...');
  await page.locator('.filters a').filter({ hasText: 'Completed' }).click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '08-filter-completed.png'), fullPage: true });
  await captureSnapshot(page, '08-filter-completed-snapshot.txt');

  const completedVisible = await page.locator('.todo-list li').count();
  addResult('Completed filter: shows only completed items',
    completedVisible === 2 ? 'PASS' : 'FAIL',
    `Expected 2 completed items visible, found ${completedVisible}`);

  // ============================================================
  // 9. All Filter View (back to All)
  // ============================================================
  console.log('[test-states] 9. Testing All filter (return)...');
  await page.locator('.filters a').filter({ hasText: 'All' }).click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '09-filter-all.png'), fullPage: true });

  const allVisible = await page.locator('.todo-list li').count();
  addResult('All filter: shows all items',
    allVisible === 4 ? 'PASS' : 'FAIL',
    `Expected 4 items visible, found ${allVisible}`);

  // ============================================================
  // 10. Editing a Todo (double-click)
  // ============================================================
  console.log('[test-states] 10. Testing edit mode...');
  const secondItem = page.locator('.todo-list li').nth(1);
  await secondItem.locator('label').dblclick();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '10-edit-mode.png'), fullPage: true });
  await captureSnapshot(page, '10-edit-mode-snapshot.txt');

  const editingClass = await secondItem.getAttribute('class');
  addResult('Edit mode: item has editing class',
    editingClass && editingClass.includes('editing') ? 'PASS' : 'WARN',
    `Item class: "${editingClass}"`);

  // Modify the text and confirm
  const editInput = secondItem.locator('.edit');
  if (await editInput.count() > 0) {
    await editInput.fill('Walk the cat');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);

    const updatedText = await page.locator('.todo-list li').nth(1).locator('label').textContent();
    addResult('Edit mode: text updated after Enter',
      updatedText === 'Walk the cat' ? 'PASS' : 'FAIL',
      `Expected "Walk the cat", got "${updatedText}"`);
  } else {
    addResult('Edit mode: edit input found', 'WARN', 'Could not find .edit input');
  }

  await page.screenshot({ path: path.join(OUTPUT_DIR, '11-after-edit.png'), fullPage: true });

  // ============================================================
  // 11. Clear Completed Items
  // ============================================================
  console.log('[test-states] 11. Testing clear completed...');
  const beforeClear = await page.locator('.todo-list li').count();
  const completedBeforeClear = await page.locator('.todo-list li.completed').count();
  await page.locator('.clear-completed').click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '12-after-clear-completed.png'), fullPage: true });
  await captureSnapshot(page, '12-after-clear-completed-snapshot.txt');

  const afterClear = await page.locator('.todo-list li').count();
  addResult('Clear completed: items removed',
    afterClear === beforeClear - completedBeforeClear ? 'PASS' : 'FAIL',
    `Before: ${beforeClear}, Completed: ${completedBeforeClear}, After: ${afterClear}`);

  const clearBtnAfter = await page.locator('.clear-completed').isVisible().catch(() => false);
  addResult('Clear completed: button hidden after clearing',
    !clearBtnAfter ? 'PASS' : 'WARN',
    clearBtnAfter ? 'Button still visible' : 'Button correctly hidden');

  // ============================================================
  // 12. Counter Text Accuracy
  // ============================================================
  console.log('[test-states] 12. Verifying counter accuracy...');
  const remainingItems = await page.locator('.todo-list li').count();
  const counterNow = await page.locator('.todo-count').textContent();
  addResult('Counter accuracy: matches item count',
    counterNow.includes(String(remainingItems)) ? 'PASS' : 'FAIL',
    `Items: ${remainingItems}, Counter: "${counterNow}"`);

  // ============================================================
  // 13. Delete Single Item (hover to reveal destroy button)
  // ============================================================
  console.log('[test-states] 13. Testing delete single item...');
  const itemsBefore = await page.locator('.todo-list li').count();
  if (itemsBefore > 0) {
    const firstItem = page.locator('.todo-list li').first();
    await firstItem.hover();
    await page.waitForTimeout(200);

    await page.screenshot({ path: path.join(OUTPUT_DIR, '13-hover-delete.png'), fullPage: true });

    // Click the destroy button
    await firstItem.locator('.destroy').click({ force: true });
    await page.waitForTimeout(300);

    const itemsAfter = await page.locator('.todo-list li').count();
    addResult('Delete item: item removed',
      itemsAfter === itemsBefore - 1 ? 'PASS' : 'FAIL',
      `Before: ${itemsBefore}, After: ${itemsAfter}`);

    await page.screenshot({ path: path.join(OUTPUT_DIR, '14-after-delete.png'), fullPage: true });
  }

  // ============================================================
  // 14. Empty State After Deleting All Items
  // ============================================================
  console.log('[test-states] 14. Testing empty state after deleting all...');
  // Delete remaining items
  let remaining = await page.locator('.todo-list li').count();
  while (remaining > 0) {
    const item = page.locator('.todo-list li').first();
    await item.hover();
    await item.locator('.destroy').click({ force: true });
    await page.waitForTimeout(200);
    remaining = await page.locator('.todo-list li').count();
  }

  await page.screenshot({ path: path.join(OUTPUT_DIR, '15-empty-again.png'), fullPage: true });
  await captureSnapshot(page, '15-empty-again-snapshot.txt');

  const mainHiddenAgain = await page.locator('.main').isVisible().catch(() => true);
  const footerHiddenAgain = await page.locator('.footer').isVisible().catch(() => true);
  addResult('Empty again: main section hidden',
    !mainHiddenAgain ? 'PASS' : 'WARN',
    mainHiddenAgain ? 'Main section still visible' : 'Main section correctly hidden');
  addResult('Empty again: footer hidden',
    !footerHiddenAgain ? 'PASS' : 'WARN',
    footerHiddenAgain ? 'Footer still visible' : 'Footer correctly hidden');

  // ============================================================
  // 15. Persistence After Page Reload
  // ============================================================
  console.log('[test-states] 15. Testing persistence after reload...');
  // Add items, reload, check they persist
  const persistTodos = ['Persistent item 1', 'Persistent item 2'];
  for (const todo of persistTodos) {
    await page.locator('.new-todo').fill(todo);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(200);
  }

  // Complete one item
  await page.locator('.todo-list li .toggle').first().click();
  await page.waitForTimeout(300);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '16-before-reload.png'), fullPage: true });

  // Reload
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  await page.screenshot({ path: path.join(OUTPUT_DIR, '17-after-reload.png'), fullPage: true });
  await captureSnapshot(page, '17-after-reload-snapshot.txt');

  const afterReloadCount = await page.locator('.todo-list li').count();
  addResult('Persistence: items survive reload',
    afterReloadCount === 2 ? 'PASS' : 'FAIL',
    `Expected 2 items after reload, found ${afterReloadCount}`);

  const completedAfterReload = await page.locator('.todo-list li.completed').count();
  addResult('Persistence: completed state survives reload',
    completedAfterReload === 1 ? 'PASS' : 'FAIL',
    `Expected 1 completed item after reload, found ${completedAfterReload}`);

  // ============================================================
  // Cleanup
  // ============================================================
  await browser.close();

  // ============================================================
  // Generate report.md
  // ============================================================
  console.log('\n[test-states] Generating report...');

  let md = `# UI States Test Report\n\n`;
  md += `**URL:** ${results.url}\n`;
  md += `**Date:** ${results.timestamp}\n`;
  md += `**Tool:** Playwright (headless Chromium)\n`;
  md += `**Skill:** test-states\n\n`;
  md += `## Summary\n\n`;
  md += `| Metric | Count |\n|--------|-------|\n`;
  md += `| Passed | ${results.summary.passed} |\n`;
  md += `| Failed | ${results.summary.failed} |\n`;
  md += `| Warnings | ${results.summary.warnings} |\n`;
  md += `| **Total** | **${results.tests.length}** |\n\n`;

  // Failures
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failures\n\n`;
    for (const t of failures) {
      md += `### ${t.name}\n`;
      md += `- **Status:** FAIL\n`;
      md += `- **Details:** ${t.details}\n\n`;
    }
  }

  // Warnings
  const warnings = results.tests.filter(t => t.status === 'WARN');
  if (warnings.length > 0) {
    md += `## Warnings\n\n`;
    for (const t of warnings) {
      md += `### ${t.name}\n`;
      md += `- **Status:** WARN\n`;
      md += `- **Details:** ${t.details}\n\n`;
    }
  }

  // Passed
  const passed = results.tests.filter(t => t.status === 'PASS');
  if (passed.length > 0) {
    md += `## Passed\n\n`;
    for (const t of passed) {
      md += `- **${t.name}** -- ${t.details}\n`;
    }
    md += `\n`;
  }

  md += `## Screenshots\n\n`;
  md += `| File | Description |\n|------|-------------|\n`;
  md += `| 01-empty-state.png | Initial empty state |\n`;
  md += `| 02-single-item.png | After adding first todo |\n`;
  md += `| 03-multiple-items.png | After adding 4 todos |\n`;
  md += `| 04-item-completed.png | First item marked completed |\n`;
  md += `| 05-all-completed.png | All items marked completed via toggle-all |\n`;
  md += `| 06-mixed-state.png | Mixed completed/active state |\n`;
  md += `| 07-filter-active.png | Active filter view |\n`;
  md += `| 08-filter-completed.png | Completed filter view |\n`;
  md += `| 09-filter-all.png | All filter view (returned) |\n`;
  md += `| 10-edit-mode.png | Todo in edit mode (double-click) |\n`;
  md += `| 11-after-edit.png | After editing a todo |\n`;
  md += `| 12-after-clear-completed.png | After clearing completed items |\n`;
  md += `| 13-hover-delete.png | Hover over item showing delete button |\n`;
  md += `| 14-after-delete.png | After deleting a single item |\n`;
  md += `| 15-empty-again.png | Empty state after deleting all items |\n`;
  md += `| 16-before-reload.png | State before page reload |\n`;
  md += `| 17-after-reload.png | State after page reload (persistence) |\n\n`;

  md += `## Snapshots\n\n`;
  md += `| File | Description |\n|------|-------------|\n`;
  md += `| 01-empty-state-snapshot.txt | Accessibility tree: empty state |\n`;
  md += `| 02-single-item-snapshot.txt | Accessibility tree: single item |\n`;
  md += `| 03-multiple-items-snapshot.txt | Accessibility tree: multiple items |\n`;
  md += `| 04-item-completed-snapshot.txt | Accessibility tree: item completed |\n`;
  md += `| 05-all-completed-snapshot.txt | Accessibility tree: all completed |\n`;
  md += `| 06-mixed-state-snapshot.txt | Accessibility tree: mixed state |\n`;
  md += `| 07-filter-active-snapshot.txt | Accessibility tree: active filter |\n`;
  md += `| 08-filter-completed-snapshot.txt | Accessibility tree: completed filter |\n`;
  md += `| 10-edit-mode-snapshot.txt | Accessibility tree: edit mode |\n`;
  md += `| 12-after-clear-completed-snapshot.txt | Accessibility tree: after clearing |\n`;
  md += `| 15-empty-again-snapshot.txt | Accessibility tree: empty again |\n`;
  md += `| 17-after-reload-snapshot.txt | Accessibility tree: after reload |\n`;

  fs.writeFileSync(path.join(OUTPUT_DIR, 'report.md'), md);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));

  console.log(`\n[test-states] Done! Results: ${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.warnings} warnings`);
  console.log(`[test-states] Report saved to: test-results/test-states/report.md`);
})();
