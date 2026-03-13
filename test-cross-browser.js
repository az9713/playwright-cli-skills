/**
 * Cross-Browser Test Suite for https://demo.playwright.dev/todomvc
 * Tests across Chromium, Firefox, and WebKit
 *
 * Test categories:
 * 1. Page Load & Rendering
 * 2. Adding Todos
 * 3. Completing Todos
 * 4. Editing Todos
 * 5. Deleting Todos
 * 6. Filtering Todos
 * 7. Persistence (localStorage)
 * 8. Accessibility Snapshot
 */

const { chromium, firefox, webkit } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://demo.playwright.dev/todomvc';
const RESULTS_DIR = path.join(__dirname, 'test-results', 'test-cross-browser');
const SCREENSHOTS_DIR = path.join(RESULTS_DIR, 'screenshots');

const BROWSERS = [
  { name: 'chromium', launcher: chromium },
  { name: 'firefox', launcher: firefox },
  { name: 'webkit', launcher: webkit },
];

// All test results collected here
const allResults = {};
const snapshots = {};
const timings = {};

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runTestsForBrowser(browserDef) {
  const { name, launcher } = browserDef;
  const results = [];
  let browser, context, page;

  function record(category, testName, passed, detail = '') {
    results.push({ category, testName, passed, detail });
  }

  try {
    const startLaunch = Date.now();
    browser = await launcher.launch({ headless });
    context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    page = await context.newPage();
    const launchTime = Date.now() - startLaunch;

    // ============ 1. PAGE LOAD & RENDERING ============
    const startNav = Date.now();
    const response = await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 });
    const loadTime = Date.now() - startNav;
    timings[name] = { launchMs: launchTime, pageLoadMs: loadTime };

    // Test: page loads successfully
    record('Page Load', 'HTTP status is OK', response.ok(), `Status: ${response.status()}`);

    // Test: title
    const title = await page.title();
    record('Page Load', 'Page title contains "TodoMVC"', title.toLowerCase().includes('todomvc') || title.toLowerCase().includes('todo'), `Title: "${title}"`);

    // Test: heading visible
    const heading = await page.locator('h1').textContent().catch(() => null);
    record('Page Load', 'H1 heading is visible', heading !== null, `H1: "${heading}"`);

    // Test: input field exists
    const inputVisible = await page.locator('.new-todo').isVisible().catch(() => false);
    record('Page Load', 'New todo input is visible', inputVisible);

    // Screenshot: initial state
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-01-initial.png`), fullPage: true });

    // ============ 2. ADDING TODOS ============
    const todoInput = page.locator('.new-todo');

    // Add first todo
    await todoInput.fill('Buy groceries');
    await todoInput.press('Enter');
    await sleep(300);
    let todoCount = await page.locator('.todo-list li').count();
    record('Adding Todos', 'Add first todo', todoCount === 1, `Count: ${todoCount}`);

    // Add second todo
    await todoInput.fill('Walk the dog');
    await todoInput.press('Enter');
    await sleep(300);
    todoCount = await page.locator('.todo-list li').count();
    record('Adding Todos', 'Add second todo', todoCount === 2, `Count: ${todoCount}`);

    // Add third todo
    await todoInput.fill('Read a book');
    await todoInput.press('Enter');
    await sleep(300);
    todoCount = await page.locator('.todo-list li').count();
    record('Adding Todos', 'Add third todo', todoCount === 3, `Count: ${todoCount}`);

    // Test: empty input should not add todo
    await todoInput.fill('');
    await todoInput.press('Enter');
    await sleep(300);
    todoCount = await page.locator('.todo-list li').count();
    record('Adding Todos', 'Empty input does not add todo', todoCount === 3, `Count: ${todoCount}`);

    // Test: whitespace-only should not add todo (or should trim)
    await todoInput.fill('   ');
    await todoInput.press('Enter');
    await sleep(300);
    const countAfterWhitespace = await page.locator('.todo-list li').count();
    record('Adding Todos', 'Whitespace-only input handled correctly', countAfterWhitespace === 3, `Count: ${countAfterWhitespace}`);

    // Test: todo text is correct
    const firstTodoText = await page.locator('.todo-list li').nth(0).locator('label').textContent();
    record('Adding Todos', 'First todo text matches', firstTodoText.trim() === 'Buy groceries', `Text: "${firstTodoText}"`);

    // Test: item count in footer
    const countText = await page.locator('.todo-count').textContent().catch(() => '');
    record('Adding Todos', 'Footer shows correct count', countText.includes('3'), `Footer: "${countText}"`);

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-02-todos-added.png`), fullPage: true });

    // ============ 3. COMPLETING TODOS ============
    // Complete first todo
    await page.locator('.todo-list li').nth(0).locator('.toggle').click();
    await sleep(300);
    const firstCompleted = await page.locator('.todo-list li').nth(0).evaluate(el => el.classList.contains('completed'));
    record('Completing Todos', 'First todo marked completed', firstCompleted);

    // Count remaining
    const remainingText = await page.locator('.todo-count').textContent().catch(() => '');
    record('Completing Todos', 'Counter decrements after completion', remainingText.includes('2'), `Footer: "${remainingText}"`);

    // Complete second todo
    await page.locator('.todo-list li').nth(1).locator('.toggle').click();
    await sleep(300);
    const secondCompleted = await page.locator('.todo-list li').nth(1).evaluate(el => el.classList.contains('completed'));
    record('Completing Todos', 'Second todo marked completed', secondCompleted);

    // Uncomplete first todo (toggle back)
    await page.locator('.todo-list li').nth(0).locator('.toggle').click();
    await sleep(300);
    const firstUncompleted = await page.locator('.todo-list li').nth(0).evaluate(el => !el.classList.contains('completed'));
    record('Completing Todos', 'Uncomplete a completed todo', firstUncompleted);

    // Toggle all - check if toggle-all exists
    const toggleAllExists = await page.locator('.toggle-all, #toggle-all, label[for="toggle-all"]').count() > 0;
    if (toggleAllExists) {
      // Try clicking the label or checkbox
      const toggleAllLabel = page.locator('label[for="toggle-all"]');
      const toggleAllCheckbox = page.locator('#toggle-all, .toggle-all');
      if (await toggleAllLabel.count() > 0) {
        await toggleAllLabel.click();
      } else {
        await toggleAllCheckbox.first().click();
      }
      await sleep(300);
      const allCompleted = await page.locator('.todo-list li.completed').count();
      record('Completing Todos', 'Toggle all marks all complete', allCompleted === 3, `Completed: ${allCompleted}/3`);

      // Toggle all back
      if (await toggleAllLabel.count() > 0) {
        await toggleAllLabel.click();
      } else {
        await toggleAllCheckbox.first().click();
      }
      await sleep(300);
      const allActive = await page.locator('.todo-list li:not(.completed)').count();
      record('Completing Todos', 'Toggle all back marks all active', allActive === 3, `Active: ${allActive}/3`);
    } else {
      record('Completing Todos', 'Toggle-all button exists', false, 'Not found');
      record('Completing Todos', 'Toggle all back marks all active', false, 'Skipped - no toggle-all');
    }

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-03-completed.png`), fullPage: true });

    // ============ 4. EDITING TODOS ============
    // Double-click to edit
    const firstLabel = page.locator('.todo-list li').nth(0).locator('label');
    await firstLabel.dblclick();
    await sleep(500);

    // Check if editing class is applied
    const isEditing = await page.locator('.todo-list li.editing').count();
    record('Editing Todos', 'Double-click activates edit mode', isEditing > 0, `Editing items: ${isEditing}`);

    if (isEditing > 0) {
      const editInput = page.locator('.todo-list li.editing .edit');
      await editInput.fill('Buy organic groceries');
      await editInput.press('Enter');
      await sleep(300);
      const editedText = await page.locator('.todo-list li').nth(0).locator('label').textContent();
      record('Editing Todos', 'Edit and save with Enter', editedText.trim() === 'Buy organic groceries', `Text: "${editedText}"`);

      // Edit and cancel with Escape
      const secondLabel = page.locator('.todo-list li').nth(1).locator('label');
      const originalText = await secondLabel.textContent();
      await secondLabel.dblclick();
      await sleep(500);
      const editInput2 = page.locator('.todo-list li.editing .edit');
      if (await editInput2.count() > 0) {
        await editInput2.fill('Something completely different');
        await editInput2.press('Escape');
        await sleep(300);
        const afterEscape = await page.locator('.todo-list li').nth(1).locator('label').textContent();
        record('Editing Todos', 'Escape cancels edit', afterEscape.trim() === originalText.trim(), `Original: "${originalText}", After: "${afterEscape}"`);
      } else {
        record('Editing Todos', 'Escape cancels edit', false, 'Could not enter edit mode');
      }

      // Edit with blur (save on focus loss)
      const thirdLabel = page.locator('.todo-list li').nth(2).locator('label');
      await thirdLabel.dblclick();
      await sleep(500);
      const editInput3 = page.locator('.todo-list li.editing .edit');
      if (await editInput3.count() > 0) {
        await editInput3.fill('Read two books');
        await page.locator('h1').click(); // click away to blur
        await sleep(300);
        const afterBlur = await page.locator('.todo-list li').nth(2).locator('label').textContent();
        record('Editing Todos', 'Blur saves edit', afterBlur.trim() === 'Read two books', `Text: "${afterBlur}"`);
      } else {
        record('Editing Todos', 'Blur saves edit', false, 'Could not enter edit mode');
      }

      // Edit to empty should delete
      const countBefore = await page.locator('.todo-list li').count();
      const lastLabel = page.locator('.todo-list li').last().locator('label');
      await lastLabel.dblclick();
      await sleep(500);
      const editInput4 = page.locator('.todo-list li.editing .edit');
      if (await editInput4.count() > 0) {
        await editInput4.fill('');
        await editInput4.press('Enter');
        await sleep(300);
        const countAfter = await page.locator('.todo-list li').count();
        record('Editing Todos', 'Empty edit deletes todo', countAfter === countBefore - 1, `Before: ${countBefore}, After: ${countAfter}`);
      } else {
        record('Editing Todos', 'Empty edit deletes todo', false, 'Could not enter edit mode');
      }
    } else {
      record('Editing Todos', 'Edit and save with Enter', false, 'Edit mode not activated');
      record('Editing Todos', 'Escape cancels edit', false, 'Edit mode not activated');
      record('Editing Todos', 'Blur saves edit', false, 'Edit mode not activated');
      record('Editing Todos', 'Empty edit deletes todo', false, 'Edit mode not activated');
    }

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-04-edited.png`), fullPage: true });

    // ============ 5. DELETING TODOS ============
    // Re-add todos to have a known state
    const currentCount = await page.locator('.todo-list li').count();
    // Add more if needed
    if (currentCount < 3) {
      for (let i = currentCount; i < 3; i++) {
        await todoInput.fill(`Test todo ${i + 1}`);
        await todoInput.press('Enter');
        await sleep(300);
      }
    }

    const countBeforeDelete = await page.locator('.todo-list li').count();

    // Hover to reveal destroy button and click it
    const firstItem = page.locator('.todo-list li').first();
    await firstItem.hover();
    await sleep(200);
    const destroyBtn = firstItem.locator('.destroy');
    await destroyBtn.click({ force: true });
    await sleep(300);
    const countAfterDelete = await page.locator('.todo-list li').count();
    record('Deleting Todos', 'Delete todo via destroy button', countAfterDelete === countBeforeDelete - 1, `Before: ${countBeforeDelete}, After: ${countAfterDelete}`);

    // Complete a todo and use clear completed
    const remainingCount = await page.locator('.todo-list li').count();
    if (remainingCount > 0) {
      await page.locator('.todo-list li').first().locator('.toggle').click();
      await sleep(300);
      const clearBtn = page.locator('.clear-completed');
      const clearVisible = await clearBtn.isVisible().catch(() => false);
      record('Deleting Todos', 'Clear completed button appears', clearVisible);
      if (clearVisible) {
        const beforeClear = await page.locator('.todo-list li').count();
        await clearBtn.click();
        await sleep(300);
        const afterClear = await page.locator('.todo-list li').count();
        record('Deleting Todos', 'Clear completed removes completed todos', afterClear < beforeClear, `Before: ${beforeClear}, After: ${afterClear}`);
      } else {
        record('Deleting Todos', 'Clear completed removes completed todos', false, 'Button not visible');
      }
    }

    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-05-deleted.png`), fullPage: true });

    // ============ 6. FILTERING TODOS ============
    // Re-setup: add 3 todos and complete one
    // First clear all
    while (await page.locator('.todo-list li').count() > 0) {
      const item = page.locator('.todo-list li').first();
      await item.hover();
      await item.locator('.destroy').click({ force: true });
      await sleep(200);
    }

    await todoInput.fill('Active todo 1');
    await todoInput.press('Enter');
    await todoInput.fill('Completed todo');
    await todoInput.press('Enter');
    await todoInput.fill('Active todo 2');
    await todoInput.press('Enter');
    await sleep(300);

    // Complete the second todo
    await page.locator('.todo-list li').nth(1).locator('.toggle').click();
    await sleep(300);

    // Filter: All
    const allLink = page.locator('.filters a', { hasText: 'All' });
    if (await allLink.count() > 0) {
      await allLink.click();
      await sleep(300);
      const allCount = await page.locator('.todo-list li').count();
      record('Filtering Todos', 'All filter shows all todos', allCount === 3, `Visible: ${allCount}`);
    }

    // Filter: Active
    const activeLink = page.locator('.filters a', { hasText: 'Active' });
    if (await activeLink.count() > 0) {
      await activeLink.click();
      await sleep(300);
      const activeCount = await page.locator('.todo-list li').count();
      record('Filtering Todos', 'Active filter shows only active todos', activeCount === 2, `Visible: ${activeCount}`);

      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-06-filter-active.png`), fullPage: true });
    } else {
      record('Filtering Todos', 'Active filter shows only active todos', false, 'Link not found');
    }

    // Filter: Completed
    const completedLink = page.locator('.filters a', { hasText: 'Completed' });
    if (await completedLink.count() > 0) {
      await completedLink.click();
      await sleep(300);
      const completedCount = await page.locator('.todo-list li').count();
      record('Filtering Todos', 'Completed filter shows only completed todos', completedCount === 1, `Visible: ${completedCount}`);

      await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-07-filter-completed.png`), fullPage: true });
    } else {
      record('Filtering Todos', 'Completed filter shows only completed todos', false, 'Link not found');
    }

    // Back to All
    if (await allLink.count() > 0) {
      await allLink.click();
      await sleep(300);
    }

    // ============ 7. PERSISTENCE (localStorage) ============
    // Get current state
    const todosBeforeReload = await page.locator('.todo-list li').count();
    const todosTextBefore = [];
    for (let i = 0; i < todosBeforeReload; i++) {
      todosTextBefore.push(await page.locator('.todo-list li').nth(i).locator('label').textContent());
    }

    // Reload
    await page.reload({ waitUntil: 'networkidle' });
    await sleep(500);

    const todosAfterReload = await page.locator('.todo-list li').count();
    record('Persistence', 'Todos persist after page reload', todosAfterReload === todosBeforeReload, `Before: ${todosBeforeReload}, After: ${todosAfterReload}`);

    if (todosAfterReload > 0) {
      const firstTextAfter = await page.locator('.todo-list li').nth(0).locator('label').textContent();
      record('Persistence', 'Todo text preserved after reload', todosTextBefore[0]?.trim() === firstTextAfter?.trim(), `Before: "${todosTextBefore[0]}", After: "${firstTextAfter}"`);

      // Check completed state preserved
      const completedAfterReload = await page.locator('.todo-list li.completed').count();
      record('Persistence', 'Completed state preserved after reload', completedAfterReload > 0, `Completed: ${completedAfterReload}`);
    }

    // ============ 8. ACCESSIBILITY SNAPSHOT ============
    let snapshot = '';
    try {
      snapshot = await page.locator(':root').ariaSnapshot();
      const hasContent = snapshot !== null && snapshot.length > 0;
      record('Accessibility', 'Accessibility tree is non-empty', hasContent, `Length: ${snapshot?.length || 0}`);
      snapshots[name] = snapshot || '';
    } catch (e) {
      // Fallback: try older API
      try {
        snapshot = await page.accessibility.snapshot();
        record('Accessibility', 'Accessibility tree is non-empty', snapshot !== null && Object.keys(snapshot).length > 0);
        snapshots[name] = JSON.stringify(snapshot, null, 2);
      } catch (e2) {
        record('Accessibility', 'Accessibility tree is non-empty', false, e2.message);
        snapshots[name] = 'Error: ' + e2.message;
      }
    }

    // Save accessibility snapshot to file
    fs.writeFileSync(
      path.join(RESULTS_DIR, `${name}-accessibility-snapshot.json`),
      snapshots[name],
      'utf8'
    );

    // Final screenshot
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, `${name}-08-final.png`), fullPage: true });

  } catch (err) {
    record('Error', 'Unhandled error during tests', false, err.message);
  } finally {
    if (browser) await browser.close();
  }

  allResults[name] = results;
  return results;
}

function generateReport() {
  let md = `# Cross-Browser Test Report\n\n`;
  md += `**Target URL:** ${TARGET_URL}\n`;
  md += `**Date:** ${new Date().toISOString()}\n`;
  md += `**Browsers tested:** Chromium, Firefox, WebKit\n\n`;

  // Summary table
  md += `## Summary\n\n`;
  md += `| Browser | Total | Passed | Failed | Pass Rate | Page Load (ms) |\n`;
  md += `|---------|-------|--------|--------|-----------|----------------|\n`;

  for (const browserName of ['chromium', 'firefox', 'webkit']) {
    const results = allResults[browserName] || [];
    const total = results.length;
    const passed = results.filter(r => r.passed).length;
    const failed = total - passed;
    const rate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';
    const loadMs = timings[browserName]?.pageLoadMs || 'N/A';
    md += `| ${browserName} | ${total} | ${passed} | ${failed} | ${rate}% | ${loadMs} |\n`;
  }

  md += `\n## Detailed Results\n\n`;

  for (const browserName of ['chromium', 'firefox', 'webkit']) {
    const results = allResults[browserName] || [];
    md += `### ${browserName.charAt(0).toUpperCase() + browserName.slice(1)}\n\n`;
    md += `| Category | Test | Status | Detail |\n`;
    md += `|----------|------|--------|--------|\n`;

    for (const r of results) {
      const status = r.passed ? 'PASS' : 'FAIL';
      const detail = r.detail ? r.detail.replace(/\|/g, '\\|') : '';
      md += `| ${r.category} | ${r.testName} | ${status} | ${detail} |\n`;
    }
    md += `\n`;
  }

  // Cross-browser comparison
  md += `## Cross-Browser Comparison\n\n`;
  // Collect all unique test names
  const allTestNames = new Set();
  for (const results of Object.values(allResults)) {
    for (const r of results) {
      allTestNames.add(`${r.category} :: ${r.testName}`);
    }
  }

  md += `| Test | Chromium | Firefox | WebKit |\n`;
  md += `|------|---------|---------|--------|\n`;
  for (const testKey of allTestNames) {
    const [cat, testName] = testKey.split(' :: ');
    const getStatus = (browser) => {
      const r = (allResults[browser] || []).find(x => x.category === cat && x.testName === testName);
      return r ? (r.passed ? 'PASS' : 'FAIL') : 'N/A';
    };
    md += `| ${testKey} | ${getStatus('chromium')} | ${getStatus('firefox')} | ${getStatus('webkit')} |\n`;
  }

  md += `\n## Performance\n\n`;
  md += `| Browser | Launch (ms) | Page Load (ms) |\n`;
  md += `|---------|-------------|----------------|\n`;
  for (const browserName of ['chromium', 'firefox', 'webkit']) {
    const t = timings[browserName] || {};
    md += `| ${browserName} | ${t.launchMs || 'N/A'} | ${t.pageLoadMs || 'N/A'} |\n`;
  }

  md += `\n## Artifacts\n\n`;
  md += `- Screenshots: \`screenshots/\` directory\n`;
  md += `- Accessibility snapshots: \`*-accessibility-snapshot.json\` files\n`;

  // Failures summary
  const allFailures = [];
  for (const [browser, results] of Object.entries(allResults)) {
    for (const r of results) {
      if (!r.passed) allFailures.push({ browser, ...r });
    }
  }

  if (allFailures.length > 0) {
    md += `\n## Failures\n\n`;
    for (const f of allFailures) {
      md += `- **[${f.browser}]** ${f.category} > ${f.testName}: ${f.detail || 'No detail'}\n`;
    }
  } else {
    md += `\n## All tests passed across all browsers.\n`;
  }

  return md;
}

async function main() {
  console.log('Starting cross-browser tests against:', TARGET_URL);
  console.log('Results will be saved to:', RESULTS_DIR);
  console.log('');

  for (const browserDef of BROWSERS) {
    console.log(`\n=== Testing with ${browserDef.name} ===`);
    try {
      const results = await runTestsForBrowser(browserDef);
      const passed = results.filter(r => r.passed).length;
      const failed = results.filter(r => !r.passed).length;
      console.log(`  ${browserDef.name}: ${passed} passed, ${failed} failed (${results.length} total)`);
    } catch (err) {
      console.error(`  ${browserDef.name}: FATAL ERROR - ${err.message}`);
      allResults[browserDef.name] = [{ category: 'Fatal', testName: 'Browser launch', passed: false, detail: err.message }];
    }
  }

  // Generate report
  const report = generateReport();
  fs.writeFileSync(path.join(RESULTS_DIR, 'report.md'), report, 'utf8');
  console.log('\nReport saved to:', path.join(RESULTS_DIR, 'report.md'));

  // Also save raw JSON results
  fs.writeFileSync(
    path.join(RESULTS_DIR, 'results.json'),
    JSON.stringify({ results: allResults, timings, snapshots: Object.keys(snapshots) }, null, 2),
    'utf8'
  );
  console.log('Raw results saved to:', path.join(RESULTS_DIR, 'results.json'));

  // Print summary
  console.log('\n=== SUMMARY ===');
  for (const [browser, results] of Object.entries(allResults)) {
    const passed = results.filter(r => r.passed).length;
    const total = results.length;
    console.log(`  ${browser}: ${passed}/${total} passed (${((passed/total)*100).toFixed(1)}%)`);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
