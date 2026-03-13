/**
 * Accessibility Test Suite using Playwright + axe-core
 * Target: https://demo.playwright.dev/todomvc
 */

const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://demo.playwright.dev/todomvc';
const OUTPUT_DIR = path.join(__dirname, 'test-results', 'test-a11y');

// Ensure output directory exists
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Test results accumulator
const results = {
  url: TARGET_URL,
  timestamp: new Date().toISOString(),
  tests: [],
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function addResult(name, status, details = '', violations = []) {
  results.tests.push({ name, status, details, violations });
  if (status === 'PASS') results.summary.passed++;
  else if (status === 'FAIL') results.summary.failed++;
  else if (status === 'WARN') results.summary.warnings++;
}

(async () => {
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  console.log(`[a11y] Navigating to ${TARGET_URL}...`);
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // ============================================================
  // 1. Screenshot: Initial page state
  // ============================================================
  console.log('[a11y] Capturing initial screenshot...');
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '01-initial-page.png'),
    fullPage: true
  });

  // ============================================================
  // 2. Accessibility snapshot (Playwright aria snapshot)
  // ============================================================
  console.log('[a11y] Capturing accessibility snapshot...');
  let a11ySnapshot;
  try {
    a11ySnapshot = await page.locator('body').ariaSnapshot();
  } catch (e) {
    a11ySnapshot = 'AriaSnapshot not available in this Playwright version';
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'accessibility-snapshot.txt'),
    typeof a11ySnapshot === 'string' ? a11ySnapshot : JSON.stringify(a11ySnapshot, null, 2)
  );

  // ============================================================
  // 3. axe-core full page scan
  // ============================================================
  console.log('[a11y] Running axe-core full page scan...');
  const axeResults = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'axe-full-results.json'),
    JSON.stringify(axeResults, null, 2)
  );

  if (axeResults.violations.length === 0) {
    addResult('axe-core full page scan', 'PASS', 'No violations found on initial page load.');
  } else {
    for (const v of axeResults.violations) {
      addResult(
        `axe: ${v.id}`,
        v.impact === 'critical' || v.impact === 'serious' ? 'FAIL' : 'WARN',
        `${v.help} (impact: ${v.impact}) — ${v.nodes.length} instance(s)`,
        v.nodes.map(n => ({ html: n.html, target: n.target.join(', '), failureSummary: n.failureSummary }))
      );
    }
  }

  // ============================================================
  // 4. Keyboard navigation test
  // ============================================================
  console.log('[a11y] Testing keyboard navigation...');
  // Focus should land on the main input
  await page.keyboard.press('Tab');
  const focusedTag1 = await page.evaluate(() => {
    const el = document.activeElement;
    return { tag: el.tagName, className: el.className, placeholder: el.placeholder || '', role: el.getAttribute('role') || '' };
  });

  if (focusedTag1.tag === 'INPUT' || focusedTag1.role === 'textbox') {
    addResult('Keyboard: Tab focuses input', 'PASS', `First Tab lands on <${focusedTag1.tag}> with placeholder "${focusedTag1.placeholder}"`);
  } else {
    addResult('Keyboard: Tab focuses input', 'WARN', `First Tab landed on <${focusedTag1.tag}> class="${focusedTag1.className}"`);
  }

  // ============================================================
  // 5. Add todo items via keyboard and re-scan
  // ============================================================
  console.log('[a11y] Adding todo items...');
  const todos = ['Buy groceries', 'Walk the dog', 'Read a book'];
  for (const todo of todos) {
    await page.locator('.new-todo').fill(todo);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
  }

  await page.screenshot({
    path: path.join(OUTPUT_DIR, '02-with-todos.png'),
    fullPage: true
  });

  // Re-run axe after adding items
  console.log('[a11y] Running axe-core scan after adding todos...');
  const axeWithTodos = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
    .analyze();

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'axe-with-todos-results.json'),
    JSON.stringify(axeWithTodos, null, 2)
  );

  if (axeWithTodos.violations.length === 0) {
    addResult('axe-core scan (with todos)', 'PASS', 'No violations after adding 3 todo items.');
  } else {
    for (const v of axeWithTodos.violations) {
      addResult(
        `axe (with todos): ${v.id}`,
        v.impact === 'critical' || v.impact === 'serious' ? 'FAIL' : 'WARN',
        `${v.help} (impact: ${v.impact}) — ${v.nodes.length} instance(s)`,
        v.nodes.map(n => ({ html: n.html, target: n.target.join(', '), failureSummary: n.failureSummary }))
      );
    }
  }

  // ============================================================
  // 6. Focus visible indicator test
  // ============================================================
  console.log('[a11y] Testing focus visibility...');
  // Tab through the todo items
  await page.locator('.new-todo').focus();
  await page.keyboard.press('Tab');

  const focusVisible = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return { visible: false, tag: 'none' };
    const style = window.getComputedStyle(el);
    const hasOutline = style.outlineStyle !== 'none' && style.outlineWidth !== '0px';
    const hasBoxShadow = style.boxShadow !== 'none';
    const hasBorder = style.borderStyle !== 'none';
    return {
      visible: hasOutline || hasBoxShadow,
      tag: el.tagName,
      outline: style.outline,
      boxShadow: style.boxShadow,
      hasBorder
    };
  });

  if (focusVisible.visible) {
    addResult('Focus indicator visible', 'PASS', `Focus on <${focusVisible.tag}> has outline: ${focusVisible.outline}`);
  } else {
    addResult('Focus indicator visible', 'WARN', `No visible focus indicator detected on <${focusVisible.tag}>. outline: ${focusVisible.outline}, boxShadow: ${focusVisible.boxShadow}`);
  }

  // ============================================================
  // 7. Color contrast (via axe — already captured, summarize)
  // ============================================================
  const contrastViolations = [...axeResults.violations, ...axeWithTodos.violations]
    .filter(v => v.id === 'color-contrast');

  if (contrastViolations.length === 0) {
    addResult('Color contrast (WCAG AA)', 'PASS', 'No color contrast violations detected.');
  } else {
    const totalNodes = contrastViolations.reduce((sum, v) => sum + v.nodes.length, 0);
    addResult('Color contrast (WCAG AA)', 'FAIL', `${totalNodes} contrast violation(s) found.`,
      contrastViolations.flatMap(v => v.nodes.map(n => ({ html: n.html, target: n.target.join(', '), failureSummary: n.failureSummary })))
    );
  }

  // ============================================================
  // 8. ARIA landmarks / page structure
  // ============================================================
  console.log('[a11y] Checking page structure and landmarks...');
  const structure = await page.evaluate(() => {
    const landmarks = [];
    const roles = ['banner', 'navigation', 'main', 'contentinfo', 'complementary', 'search'];
    for (const role of roles) {
      const els = document.querySelectorAll(`[role="${role}"], header, nav, main, footer, aside`);
      els.forEach(el => {
        const r = el.getAttribute('role') || el.tagName.toLowerCase();
        if (!landmarks.find(l => l.role === r)) {
          landmarks.push({ role: r, tag: el.tagName });
        }
      });
    }

    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(h => ({
      level: parseInt(h.tagName[1]),
      text: h.textContent.trim()
    }));

    const h1Count = headings.filter(h => h.level === 1).length;
    const hasSkipLink = !!document.querySelector('a[href^="#main"], a[href="#content"], .skip-link, [class*="skip"]');
    const lang = document.documentElement.lang;

    return { landmarks, headings, h1Count, hasSkipLink, lang };
  });

  // Language attribute
  if (structure.lang) {
    addResult('Document language attribute', 'PASS', `<html lang="${structure.lang}">`);
  } else {
    addResult('Document language attribute', 'FAIL', 'No lang attribute on <html> element.');
  }

  // H1
  if (structure.h1Count === 1) {
    addResult('Single H1 heading', 'PASS', `Found 1 H1: "${structure.headings.find(h => h.level === 1)?.text}"`);
  } else if (structure.h1Count === 0) {
    addResult('Single H1 heading', 'FAIL', 'No H1 heading found on the page.');
  } else {
    addResult('Single H1 heading', 'WARN', `Found ${structure.h1Count} H1 headings — should have exactly one.`);
  }

  // Heading hierarchy
  let hierarchyOk = true;
  for (let i = 1; i < structure.headings.length; i++) {
    if (structure.headings[i].level > structure.headings[i - 1].level + 1) {
      hierarchyOk = false;
      break;
    }
  }
  addResult('Heading hierarchy', hierarchyOk ? 'PASS' : 'WARN',
    `Headings: ${structure.headings.map(h => `H${h.level}`).join(' → ')}`);

  // Landmarks
  const landmarkRoles = structure.landmarks.map(l => l.role);
  const hasMain = landmarkRoles.includes('main');
  addResult('Main landmark', hasMain ? 'PASS' : 'WARN',
    `Landmarks found: ${landmarkRoles.join(', ') || 'none'}`);

  // Skip link
  addResult('Skip navigation link', structure.hasSkipLink ? 'PASS' : 'WARN',
    structure.hasSkipLink ? 'Skip link detected.' : 'No skip navigation link found.');

  // ============================================================
  // 9. Form labels
  // ============================================================
  console.log('[a11y] Checking form labels...');
  const formCheck = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
    const results = [];
    for (const input of inputs) {
      if (input.type === 'hidden') continue;
      const hasLabel = !!input.labels?.length;
      const hasAriaLabel = !!input.getAttribute('aria-label');
      const hasAriaLabelledby = !!input.getAttribute('aria-labelledby');
      const hasPlaceholder = !!input.placeholder;
      const hasTitle = !!input.title;
      results.push({
        tag: input.tagName,
        type: input.type,
        placeholder: input.placeholder || '',
        labeled: hasLabel || hasAriaLabel || hasAriaLabelledby || hasTitle,
        method: hasLabel ? 'label' : hasAriaLabel ? 'aria-label' : hasAriaLabelledby ? 'aria-labelledby' : hasTitle ? 'title' : hasPlaceholder ? 'placeholder-only' : 'none'
      });
    }
    return results;
  });

  const unlabeled = formCheck.filter(f => !f.labeled);
  if (unlabeled.length === 0) {
    addResult('Form input labels', 'PASS', `All ${formCheck.length} input(s) have accessible labels.`);
  } else {
    addResult('Form input labels', 'FAIL',
      `${unlabeled.length} input(s) missing labels: ${unlabeled.map(f => `<${f.tag} type="${f.type}" placeholder="${f.placeholder}">`).join(', ')}`);
  }

  // ============================================================
  // 10. Image alt text
  // ============================================================
  const imgCheck = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const missing = imgs.filter(img => !img.alt && !img.getAttribute('role'));
    return { total: imgs.length, missingAlt: missing.length };
  });

  if (imgCheck.total === 0) {
    addResult('Image alt text', 'PASS', 'No images on page — not applicable.');
  } else if (imgCheck.missingAlt === 0) {
    addResult('Image alt text', 'PASS', `All ${imgCheck.total} image(s) have alt text.`);
  } else {
    addResult('Image alt text', 'FAIL', `${imgCheck.missingAlt} of ${imgCheck.total} image(s) missing alt text.`);
  }

  // ============================================================
  // 11. Interactive elements with filters (All / Active / Completed)
  // ============================================================
  console.log('[a11y] Testing filter controls...');
  const filters = page.locator('.filters a');
  const filterCount = await filters.count();

  if (filterCount > 0) {
    // Click "Active" filter
    await filters.nth(1).click();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '03-active-filter.png'),
      fullPage: true
    });

    // Check that the selected filter has accessible indication
    const selectedFilter = await page.evaluate(() => {
      const selected = document.querySelector('.filters .selected, .filters [aria-current]');
      return selected ? { text: selected.textContent, hasAriaCurrent: !!selected.getAttribute('aria-current'), className: selected.className } : null;
    });

    if (selectedFilter) {
      addResult('Filter active state indication', 'PASS', `Selected filter: "${selectedFilter.text}" (class: ${selectedFilter.className})`);
    } else {
      addResult('Filter active state indication', 'WARN', 'No selected filter state detected.');
    }

    // Click "Completed" filter
    await filters.nth(2).click();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '04-completed-filter.png'),
      fullPage: true
    });

    // Back to All
    await filters.nth(0).click();
    await page.waitForTimeout(300);
  }

  // ============================================================
  // 12. Check / uncheck todo (toggle)
  // ============================================================
  console.log('[a11y] Testing todo toggle...');
  const toggles = page.locator('.toggle');
  if (await toggles.count() > 0) {
    await toggles.first().click();
    await page.waitForTimeout(300);
    await page.screenshot({
      path: path.join(OUTPUT_DIR, '05-todo-toggled.png'),
      fullPage: true
    });

    // axe scan after toggle
    const axeToggled = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();

    if (axeToggled.violations.length === 0) {
      addResult('axe-core scan (after toggle)', 'PASS', 'No violations after toggling a todo.');
    } else {
      for (const v of axeToggled.violations) {
        addResult(
          `axe (toggled): ${v.id}`,
          v.impact === 'critical' || v.impact === 'serious' ? 'FAIL' : 'WARN',
          `${v.help} (impact: ${v.impact}) — ${v.nodes.length} instance(s)`
        );
      }
    }
  }

  // ============================================================
  // 13. Reduced motion / prefers-color-scheme media queries check
  // ============================================================
  console.log('[a11y] Checking reduced motion support...');
  const reducedMotionCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'reduce'
  });
  const rmPage = await reducedMotionCtx.newPage();
  await rmPage.goto(TARGET_URL, { waitUntil: 'networkidle' });

  const rmAnimations = await rmPage.evaluate(() => {
    const allElements = document.querySelectorAll('*');
    let animatedCount = 0;
    for (const el of allElements) {
      const style = window.getComputedStyle(el);
      if (style.animationName !== 'none' || (style.transition && style.transition !== 'all 0s ease 0s' && style.transitionDuration !== '0s')) {
        animatedCount++;
      }
    }
    return animatedCount;
  });

  addResult('Reduced motion support', rmAnimations < 3 ? 'PASS' : 'WARN',
    `${rmAnimations} element(s) with animations/transitions detected in prefers-reduced-motion mode.`);

  await rmPage.screenshot({
    path: path.join(OUTPUT_DIR, '06-reduced-motion.png'),
    fullPage: true
  });
  await reducedMotionCtx.close();

  // ============================================================
  // 14. Zoom / text scaling test (200%)
  // ============================================================
  console.log('[a11y] Testing 200% zoom...');
  await page.evaluate(() => {
    document.body.style.zoom = '2';
  });
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '07-zoom-200pct.png'),
    fullPage: true
  });

  const overflowIssues = await page.evaluate(() => {
    let issues = 0;
    const els = document.querySelectorAll('*');
    for (const el of els) {
      if (el.scrollWidth > el.clientWidth + 5 && window.getComputedStyle(el).overflow === 'hidden') {
        issues++;
      }
    }
    return issues;
  });

  addResult('Content at 200% zoom', overflowIssues === 0 ? 'PASS' : 'WARN',
    `${overflowIssues} element(s) with hidden overflow clipping at 200% zoom.`);

  // Reset zoom
  await page.evaluate(() => { document.body.style.zoom = '1'; });

  // ============================================================
  // 15. Final accessibility snapshot (with todos)
  // ============================================================
  let a11ySnapshotFinal;
  try {
    a11ySnapshotFinal = await page.locator('body').ariaSnapshot();
  } catch (e) {
    a11ySnapshotFinal = 'AriaSnapshot not available in this Playwright version';
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'accessibility-snapshot-final.txt'),
    typeof a11ySnapshotFinal === 'string' ? a11ySnapshotFinal : JSON.stringify(a11ySnapshotFinal, null, 2)
  );

  // ============================================================
  // Cleanup
  // ============================================================
  await browser.close();

  // ============================================================
  // Generate report.md
  // ============================================================
  console.log('[a11y] Generating report...');

  let md = `# Accessibility Test Report\n\n`;
  md += `**URL:** ${results.url}\n`;
  md += `**Date:** ${results.timestamp}\n`;
  md += `**Tool:** Playwright + axe-core (WCAG 2.1 AA + best practices)\n\n`;
  md += `## Summary\n\n`;
  md += `| Metric | Count |\n|--------|-------|\n`;
  md += `| Passed | ${results.summary.passed} |\n`;
  md += `| Failed | ${results.summary.failed} |\n`;
  md += `| Warnings | ${results.summary.warnings} |\n`;
  md += `| **Total** | **${results.tests.length}** |\n\n`;

  // Failures first
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failures\n\n`;
    for (const t of failures) {
      md += `### ${t.name}\n`;
      md += `**Status:** FAIL\n`;
      md += `**Details:** ${t.details}\n\n`;
      if (t.violations.length > 0) {
        md += `<details><summary>Violation details (${t.violations.length})</summary>\n\n`;
        for (const v of t.violations) {
          md += `- **Target:** \`${v.target}\`\n`;
          md += `  - HTML: \`${v.html}\`\n`;
          md += `  - ${v.failureSummary}\n\n`;
        }
        md += `</details>\n\n`;
      }
    }
  }

  // Warnings
  const warnings = results.tests.filter(t => t.status === 'WARN');
  if (warnings.length > 0) {
    md += `## Warnings\n\n`;
    for (const t of warnings) {
      md += `### ${t.name}\n`;
      md += `**Status:** WARN\n`;
      md += `**Details:** ${t.details}\n\n`;
      if (t.violations.length > 0) {
        md += `<details><summary>Details (${t.violations.length})</summary>\n\n`;
        for (const v of t.violations) {
          md += `- **Target:** \`${v.target}\`\n`;
          md += `  - HTML: \`${v.html}\`\n`;
          md += `  - ${v.failureSummary}\n\n`;
        }
        md += `</details>\n\n`;
      }
    }
  }

  // Passed
  const passed = results.tests.filter(t => t.status === 'PASS');
  if (passed.length > 0) {
    md += `## Passed\n\n`;
    for (const t of passed) {
      md += `- **${t.name}** — ${t.details}\n`;
    }
    md += `\n`;
  }

  md += `## Screenshots\n\n`;
  md += `| File | Description |\n|------|-------------|\n`;
  md += `| 01-initial-page.png | Initial page load |\n`;
  md += `| 02-with-todos.png | After adding 3 todo items |\n`;
  md += `| 03-active-filter.png | Active filter selected |\n`;
  md += `| 04-completed-filter.png | Completed filter selected |\n`;
  md += `| 05-todo-toggled.png | First todo marked complete |\n`;
  md += `| 06-reduced-motion.png | Reduced motion mode |\n`;
  md += `| 07-zoom-200pct.png | Page at 200% zoom |\n\n`;

  md += `## Artifacts\n\n`;
  md += `- \`axe-full-results.json\` — Full axe-core results (initial page)\n`;
  md += `- \`axe-with-todos-results.json\` — axe-core results after adding todos\n`;
  md += `- \`accessibility-snapshot.txt\` — Playwright accessibility tree (initial)\n`;
  md += `- \`accessibility-snapshot-final.txt\` — Playwright accessibility tree (final)\n`;

  fs.writeFileSync(path.join(OUTPUT_DIR, 'report.md'), md);

  // Also write raw JSON results
  fs.writeFileSync(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));

  console.log(`\n[a11y] Done! Results: ${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.warnings} warnings`);
  console.log(`[a11y] Report: test-results/test-a11y/report.md`);
})();
