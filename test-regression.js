/**
 * test-regression.js — Visual Regression Testing Skill
 *
 * Usage:
 *   node test-regression.js <url> --baseline    # Capture baseline screenshots & DOM snapshots
 *   node test-regression.js <url>               # Compare current state against baseline
 *
 * Artifacts are saved under test-results/test-regression/
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const headless = process.env.HEADED !== 'true';

const URL_TARGET = process.argv[2];
const IS_BASELINE = process.argv.includes('--baseline');

if (!URL_TARGET) {
  console.error('Usage: node test-regression.js <url> [--baseline]');
  process.exit(1);
}

const BASE_DIR = path.join(__dirname, 'test-results', 'test-regression');
const BASELINE_DIR = path.join(BASE_DIR, 'baseline');
const CURRENT_DIR = path.join(BASE_DIR, 'current');
const DIFFS_DIR = path.join(BASE_DIR, 'diffs');

// Test scenarios to capture
const SCENARIOS = [
  {
    name: '01-empty-state',
    description: 'Initial empty state of the app',
    setup: async (page) => {
      // Just load the page — no interaction
    }
  },
  {
    name: '02-single-todo',
    description: 'After adding one todo item',
    setup: async (page) => {
      const input = page.getByPlaceholder('What needs to be done?');
      await input.fill('Buy groceries');
      await input.press('Enter');
      await page.waitForTimeout(300);
    }
  },
  {
    name: '03-multiple-todos',
    description: 'After adding multiple todo items',
    setup: async (page) => {
      const input = page.getByPlaceholder('What needs to be done?');
      await input.fill('Walk the dog');
      await input.press('Enter');
      await input.fill('Read a book');
      await input.press('Enter');
      await page.waitForTimeout(300);
    }
  },
  {
    name: '04-completed-todo',
    description: 'After completing one todo item',
    setup: async (page) => {
      // Complete the first item
      const toggles = page.locator('.toggle');
      await toggles.first().click();
      await page.waitForTimeout(300);
    }
  },
  {
    name: '05-active-filter',
    description: 'Active filter view',
    setup: async (page) => {
      await page.locator('a', { hasText: 'Active' }).click();
      await page.waitForTimeout(300);
    }
  },
  {
    name: '06-completed-filter',
    description: 'Completed filter view',
    setup: async (page) => {
      await page.locator('a', { hasText: 'Completed' }).click();
      await page.waitForTimeout(300);
    }
  },
  {
    name: '07-all-filter',
    description: 'All filter view (back to default)',
    setup: async (page) => {
      await page.locator('a', { hasText: 'All' }).click();
      await page.waitForTimeout(300);
    }
  },
  {
    name: '08-editing-todo',
    description: 'Editing a todo item (double-click)',
    setup: async (page) => {
      // Double-click the second todo to edit
      const todoLabels = page.locator('.todo-list li label');
      const count = await todoLabels.count();
      if (count >= 2) {
        await todoLabels.nth(1).dblclick();
        await page.waitForTimeout(300);
      }
    }
  },
  {
    name: '09-hover-state',
    description: 'Hover state showing delete button',
    setup: async (page) => {
      // Press Escape to cancel editing first
      await page.keyboard.press('Escape');
      await page.waitForTimeout(200);
      // Hover over a todo item to show the destroy button
      const todoItems = page.locator('.todo-list li');
      const count = await todoItems.count();
      if (count > 0) {
        await todoItems.first().hover();
        await page.waitForTimeout(300);
      }
    }
  },
  {
    name: '10-clear-completed',
    description: 'State after clearing completed items',
    setup: async (page) => {
      const clearBtn = page.locator('button.clear-completed');
      if (await clearBtn.isVisible().catch(() => false)) {
        await clearBtn.click();
        await page.waitForTimeout(300);
      }
    }
  }
];

/**
 * Capture a DOM snapshot (key structural elements, text, attributes)
 */
async function captureDOMSnapshot(page) {
  return await page.evaluate(() => {
    function serializeNode(el, depth = 0) {
      if (depth > 10) return null;
      const result = {
        tag: el.tagName?.toLowerCase() || '#text',
        text: el.textContent?.trim().substring(0, 200) || '',
        classes: el.className || '',
        id: el.id || undefined,
        childCount: el.children?.length || 0,
      };
      if (el.children && el.children.length > 0 && el.children.length < 50) {
        result.children = Array.from(el.children).map(c => serializeNode(c, depth + 1)).filter(Boolean);
      }
      return result;
    }
    const app = document.querySelector('.todoapp') || document.body;
    return serializeNode(app);
  });
}

/**
 * Capture computed styles for key elements
 */
async function captureStyleSnapshot(page) {
  return await page.evaluate(() => {
    const selectors = [
      '.todoapp', '.header', '.header h1', '.new-todo',
      '.todo-list', '.todo-list li', '.todo-list li.completed',
      '.footer', '.todo-count', '.filters', '.filters a.selected',
      '.toggle-all', '.clear-completed'
    ];
    const result = {};
    for (const sel of selectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const cs = window.getComputedStyle(el);
      result[sel] = {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        fontSize: cs.fontSize,
        fontFamily: cs.fontFamily,
        fontWeight: cs.fontWeight,
        padding: cs.padding,
        margin: cs.margin,
        border: cs.border,
        textDecoration: cs.textDecoration,
        display: cs.display,
        opacity: cs.opacity,
      };
    }
    return result;
  });
}

/**
 * Compare two snapshots and return differences
 */
function compareSnapshots(baseline, current, label) {
  const diffs = [];

  function compare(base, curr, path = '') {
    if (base === null || base === undefined) {
      if (curr !== null && curr !== undefined) {
        diffs.push({ path, type: 'added', current: curr });
      }
      return;
    }
    if (curr === null || curr === undefined) {
      diffs.push({ path, type: 'removed', baseline: base });
      return;
    }
    if (typeof base !== typeof curr) {
      diffs.push({ path, type: 'type-changed', baseline: typeof base, current: typeof curr });
      return;
    }
    if (typeof base === 'object' && !Array.isArray(base)) {
      const allKeys = new Set([...Object.keys(base), ...Object.keys(curr)]);
      for (const key of allKeys) {
        compare(base[key], curr[key], path ? `${path}.${key}` : key);
      }
    } else if (Array.isArray(base)) {
      const maxLen = Math.max(base.length, curr.length);
      if (base.length !== curr.length) {
        diffs.push({ path: path + '.length', type: 'changed', baseline: base.length, current: curr.length });
      }
      for (let i = 0; i < Math.min(base.length, curr.length); i++) {
        compare(base[i], curr[i], `${path}[${i}]`);
      }
    } else if (base !== curr) {
      diffs.push({ path, type: 'changed', baseline: base, current: curr });
    }
  }

  compare(baseline, current);
  return { label, diffs, hasDifferences: diffs.length > 0 };
}

/**
 * Compare two screenshots pixel-by-pixel (basic comparison via buffer hash)
 */
function compareScreenshots(baselinePath, currentPath) {
  if (!fs.existsSync(baselinePath)) return { match: false, reason: 'Baseline missing' };
  if (!fs.existsSync(currentPath)) return { match: false, reason: 'Current missing' };

  const baseHash = crypto.createHash('md5').update(fs.readFileSync(baselinePath)).digest('hex');
  const currHash = crypto.createHash('md5').update(fs.readFileSync(currentPath)).digest('hex');

  const baseSize = fs.statSync(baselinePath).size;
  const currSize = fs.statSync(currentPath).size;
  const sizeDiffPercent = Math.abs(baseSize - currSize) / Math.max(baseSize, 1) * 100;

  return {
    match: baseHash === currHash,
    baselineHash: baseHash,
    currentHash: currHash,
    baselineSize: baseSize,
    currentSize: currSize,
    sizeDiffPercent: sizeDiffPercent.toFixed(2),
  };
}

async function runBaseline() {
  console.log('=== BASELINE CAPTURE ===');
  console.log(`Target: ${URL_TARGET}`);
  console.log(`Output: ${BASELINE_DIR}\n`);

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  // Navigate to the target URL
  await page.goto(URL_TARGET, { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Page loaded successfully.\n');

  const manifest = { url: URL_TARGET, timestamp: new Date().toISOString(), scenarios: [] };

  for (const scenario of SCENARIOS) {
    console.log(`Capturing: ${scenario.name} — ${scenario.description}`);

    try {
      await scenario.setup(page);

      // Screenshot
      const screenshotPath = path.join(BASELINE_DIR, `${scenario.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      // DOM snapshot
      const domSnapshot = await captureDOMSnapshot(page);
      const domPath = path.join(BASELINE_DIR, `${scenario.name}-dom.json`);
      fs.writeFileSync(domPath, JSON.stringify(domSnapshot, null, 2));

      // Style snapshot
      const styleSnapshot = await captureStyleSnapshot(page);
      const stylePath = path.join(BASELINE_DIR, `${scenario.name}-styles.json`);
      fs.writeFileSync(stylePath, JSON.stringify(styleSnapshot, null, 2));

      // Page metadata
      const meta = await page.evaluate(() => ({
        title: document.title,
        url: window.location.href,
        todoCount: document.querySelectorAll('.todo-list li').length,
        completedCount: document.querySelectorAll('.todo-list li.completed').length,
        activeFilter: document.querySelector('.filters a.selected')?.textContent || 'none',
      }));

      manifest.scenarios.push({
        name: scenario.name,
        description: scenario.description,
        screenshot: `${scenario.name}.png`,
        domSnapshot: `${scenario.name}-dom.json`,
        styleSnapshot: `${scenario.name}-styles.json`,
        meta,
        status: 'captured',
      });

      console.log(`  [OK] Screenshot + DOM + Styles captured`);
    } catch (err) {
      console.log(`  [ERR] ${err.message}`);
      manifest.scenarios.push({
        name: scenario.name,
        description: scenario.description,
        status: 'error',
        error: err.message,
      });
    }
  }

  // Save manifest
  fs.writeFileSync(path.join(BASELINE_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`\nBaseline manifest saved. ${manifest.scenarios.filter(s => s.status === 'captured').length}/${SCENARIOS.length} scenarios captured.`);

  await browser.close();
  return manifest;
}

async function runComparison() {
  console.log('=== REGRESSION COMPARISON ===');
  console.log(`Target: ${URL_TARGET}`);
  console.log(`Baseline: ${BASELINE_DIR}`);
  console.log(`Current:  ${CURRENT_DIR}\n`);

  // Check baseline exists
  const manifestPath = path.join(BASELINE_DIR, 'manifest.json');
  if (!fs.existsSync(manifestPath)) {
    console.error('ERROR: No baseline found. Run with --baseline first.');
    process.exit(1);
  }
  const baselineManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));

  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  await page.goto(URL_TARGET, { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Page loaded successfully.\n');

  const results = [];
  let totalTests = 0;
  let passed = 0;
  let failed = 0;
  let warnings = 0;

  for (const scenario of SCENARIOS) {
    console.log(`Testing: ${scenario.name} — ${scenario.description}`);
    totalTests++;

    try {
      await scenario.setup(page);

      // Current screenshot
      const screenshotPath = path.join(CURRENT_DIR, `${scenario.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      // Current DOM snapshot
      const currentDOM = await captureDOMSnapshot(page);
      fs.writeFileSync(path.join(CURRENT_DIR, `${scenario.name}-dom.json`), JSON.stringify(currentDOM, null, 2));

      // Current style snapshot
      const currentStyles = await captureStyleSnapshot(page);
      fs.writeFileSync(path.join(CURRENT_DIR, `${scenario.name}-styles.json`), JSON.stringify(currentStyles, null, 2));

      // Compare screenshots
      const screenshotResult = compareScreenshots(
        path.join(BASELINE_DIR, `${scenario.name}.png`),
        screenshotPath
      );

      // Compare DOM
      const baselineDOM = JSON.parse(fs.readFileSync(path.join(BASELINE_DIR, `${scenario.name}-dom.json`), 'utf-8'));
      const domComparison = compareSnapshots(baselineDOM, currentDOM, 'DOM');

      // Compare styles
      const baselineStyles = JSON.parse(fs.readFileSync(path.join(BASELINE_DIR, `${scenario.name}-styles.json`), 'utf-8'));
      const styleComparison = compareSnapshots(baselineStyles, currentStyles, 'Styles');

      // Determine result
      const hasRegression = !screenshotResult.match || domComparison.hasDifferences || styleComparison.hasDifferences;
      const scenarioResult = {
        name: scenario.name,
        description: scenario.description,
        screenshotMatch: screenshotResult.match,
        screenshotDetails: screenshotResult,
        domDifferences: domComparison.diffs.length,
        domDiffs: domComparison.diffs.slice(0, 20), // limit to 20
        styleDifferences: styleComparison.diffs.length,
        styleDiffs: styleComparison.diffs.slice(0, 20),
        status: hasRegression ? 'REGRESSION' : 'PASS',
      };

      results.push(scenarioResult);

      if (hasRegression) {
        failed++;
        console.log(`  [REGRESSION] Screenshot: ${screenshotResult.match ? 'MATCH' : 'DIFF'} | DOM diffs: ${domComparison.diffs.length} | Style diffs: ${styleComparison.diffs.length}`);

        // Save diff details
        if (domComparison.hasDifferences || styleComparison.hasDifferences) {
          const diffDetail = {
            scenario: scenario.name,
            dom: domComparison.diffs,
            styles: styleComparison.diffs,
            screenshot: screenshotResult,
          };
          fs.writeFileSync(path.join(DIFFS_DIR, `${scenario.name}-diff.json`), JSON.stringify(diffDetail, null, 2));
        }
      } else {
        passed++;
        console.log(`  [PASS] No regressions detected`);
      }
    } catch (err) {
      failed++;
      console.log(`  [ERROR] ${err.message}`);
      results.push({
        name: scenario.name,
        description: scenario.description,
        status: 'ERROR',
        error: err.message,
      });
    }
  }

  await browser.close();

  // Generate report
  const report = generateReport(baselineManifest, results, { totalTests, passed, failed, warnings });
  const reportPath = path.join(BASE_DIR, 'report.md');
  fs.writeFileSync(reportPath, report);
  console.log(`\nReport saved to: ${reportPath}`);
  console.log(`\nSummary: ${passed} passed, ${failed} failed out of ${totalTests} scenarios.`);

  // Save JSON results
  fs.writeFileSync(path.join(BASE_DIR, 'results.json'), JSON.stringify({
    url: URL_TARGET,
    timestamp: new Date().toISOString(),
    baselineTimestamp: baselineManifest.timestamp,
    summary: { totalTests, passed, failed, warnings },
    results,
  }, null, 2));

  return { totalTests, passed, failed, warnings, results };
}

function generateReport(baseline, results, summary) {
  const lines = [];
  lines.push('# Visual Regression Test Report');
  lines.push('');
  lines.push(`**Target URL:** ${URL_TARGET}`);
  lines.push(`**Test Date:** ${new Date().toISOString()}`);
  lines.push(`**Baseline Date:** ${baseline.timestamp}`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Summary');
  lines.push('');
  lines.push(`| Metric | Count |`);
  lines.push(`|--------|-------|`);
  lines.push(`| Total Scenarios | ${summary.totalTests} |`);
  lines.push(`| Passed | ${summary.passed} |`);
  lines.push(`| Regressions | ${summary.failed} |`);
  lines.push(`| Pass Rate | ${((summary.passed / summary.totalTests) * 100).toFixed(1)}% |`);
  lines.push('');
  lines.push('---');
  lines.push('');
  lines.push('## Scenario Results');
  lines.push('');
  lines.push('| # | Scenario | Screenshot | DOM Diffs | Style Diffs | Status |');
  lines.push('|---|----------|------------|-----------|-------------|--------|');

  for (const r of results) {
    const status = r.status === 'PASS' ? 'PASS' : r.status === 'ERROR' ? 'ERROR' : 'REGRESSION';
    const ssMatch = r.screenshotMatch === undefined ? 'N/A' : (r.screenshotMatch ? 'Match' : 'Diff');
    lines.push(`| ${r.name} | ${r.description} | ${ssMatch} | ${r.domDifferences ?? 'N/A'} | ${r.styleDifferences ?? 'N/A'} | ${status} |`);
  }

  lines.push('');
  lines.push('---');
  lines.push('');

  // Detail for regressions
  const regressions = results.filter(r => r.status === 'REGRESSION' || r.status === 'ERROR');
  if (regressions.length > 0) {
    lines.push('## Regression Details');
    lines.push('');
    for (const r of regressions) {
      lines.push(`### ${r.name}: ${r.description}`);
      lines.push('');
      if (r.error) {
        lines.push(`**Error:** ${r.error}`);
        lines.push('');
        continue;
      }
      if (!r.screenshotMatch) {
        lines.push(`**Screenshot:** Pixel difference detected (size diff: ${r.screenshotDetails?.sizeDiffPercent || 'N/A'}%)`);
        lines.push('');
      }
      if (r.domDiffs && r.domDiffs.length > 0) {
        lines.push('**DOM Changes:**');
        lines.push('');
        for (const d of r.domDiffs.slice(0, 10)) {
          lines.push(`- \`${d.path}\`: ${d.type} — baseline: \`${JSON.stringify(d.baseline)}\` / current: \`${JSON.stringify(d.current)}\``);
        }
        if (r.domDifferences > 10) {
          lines.push(`- ... and ${r.domDifferences - 10} more`);
        }
        lines.push('');
      }
      if (r.styleDiffs && r.styleDiffs.length > 0) {
        lines.push('**Style Changes:**');
        lines.push('');
        for (const d of r.styleDiffs.slice(0, 10)) {
          lines.push(`- \`${d.path}\`: ${d.type} — baseline: \`${JSON.stringify(d.baseline)}\` / current: \`${JSON.stringify(d.current)}\``);
        }
        if (r.styleDifferences > 10) {
          lines.push(`- ... and ${r.styleDifferences - 10} more`);
        }
        lines.push('');
      }
    }
  } else {
    lines.push('## No Regressions Detected');
    lines.push('');
    lines.push('All scenarios match the baseline. No visual, DOM, or style regressions were found.');
    lines.push('');
  }

  lines.push('---');
  lines.push('');
  lines.push('## Artifacts');
  lines.push('');
  lines.push('| Type | Location |');
  lines.push('|------|----------|');
  lines.push('| Baseline screenshots | `test-results/test-regression/baseline/*.png` |');
  lines.push('| Current screenshots | `test-results/test-regression/current/*.png` |');
  lines.push('| DOM snapshots | `test-results/test-regression/baseline/*-dom.json` |');
  lines.push('| Style snapshots | `test-results/test-regression/baseline/*-styles.json` |');
  lines.push('| Diff details | `test-results/test-regression/diffs/*-diff.json` |');
  lines.push('| JSON results | `test-results/test-regression/results.json` |');
  lines.push('');
  lines.push('---');
  lines.push('*Generated by test-regression skill*');

  return lines.join('\n');
}

// Main
(async () => {
  try {
    if (IS_BASELINE) {
      await runBaseline();
    } else {
      await runComparison();
    }
  } catch (err) {
    console.error('Fatal error:', err);
    process.exit(1);
  }
})();
