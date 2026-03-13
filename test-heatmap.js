/**
 * Heatmap Test Suite using Playwright
 * Target: https://tailwindcss.com
 *
 * Analyzes interactive element density, click target sizes, link clusters,
 * viewport engagement zones, and generates a visual heatmap overlay.
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://tailwindcss.com';
const OUTPUT_DIR = path.join(__dirname, 'test-results', 'test-heatmap');

// Ensure output directory exists
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Test results accumulator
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
}

(async () => {
  const browser = await chromium.launch({ headless });

  // ============================================================
  // Desktop viewport (1280x720)
  // ============================================================
  const desktopCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  });
  const page = await desktopCtx.newPage();

  console.log(`[heatmap] Navigating to ${TARGET_URL}...`);
  try {
    await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
  } catch (e) {
    console.log(`[heatmap] Navigation warning: ${e.message}`);
  }

  // ============================================================
  // 1. Full page screenshot (desktop)
  // ============================================================
  console.log('[heatmap] Capturing desktop screenshot...');
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '01-desktop-fullpage.png'),
    fullPage: true
  });

  // ============================================================
  // 2. Above-the-fold screenshot
  // ============================================================
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '02-desktop-above-fold.png'),
    fullPage: false
  });

  // ============================================================
  // 3. Accessibility snapshot
  // ============================================================
  console.log('[heatmap] Capturing accessibility snapshot...');
  let a11ySnapshot;
  try {
    a11ySnapshot = await page.locator('body').ariaSnapshot();
  } catch (e) {
    a11ySnapshot = 'AriaSnapshot not available';
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'accessibility-snapshot.txt'),
    typeof a11ySnapshot === 'string' ? a11ySnapshot : JSON.stringify(a11ySnapshot, null, 2)
  );

  // ============================================================
  // 4. Collect ALL interactive elements with bounding boxes
  // ============================================================
  console.log('[heatmap] Collecting interactive elements...');
  const interactiveData = await page.evaluate(() => {
    const selectors = 'a, button, input, select, textarea, [role="button"], [role="link"], [role="tab"], [tabindex], [onclick], details, summary';
    const elements = Array.from(document.querySelectorAll(selectors));
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const pageH = document.documentElement.scrollHeight;

    const items = [];
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      const scrollY = window.scrollY;
      if (rect.width === 0 && rect.height === 0) continue;
      const tag = el.tagName.toLowerCase();
      const type = el.getAttribute('type') || '';
      const role = el.getAttribute('role') || '';
      const text = (el.textContent || '').trim().substring(0, 80);
      const href = el.getAttribute('href') || '';
      const isVisible = rect.width > 0 && rect.height > 0 &&
        window.getComputedStyle(el).visibility !== 'hidden' &&
        window.getComputedStyle(el).display !== 'none';

      items.push({
        tag, type, role, text, href, isVisible,
        x: Math.round(rect.left),
        y: Math.round(rect.top + scrollY),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        viewportY: Math.round(rect.top),
        area: Math.round(rect.width * rect.height),
        aboveFold: rect.top < viewportH
      });
    }

    return { items, viewportW, viewportH, pageH };
  });

  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'interactive-elements.json'),
    JSON.stringify(interactiveData, null, 2)
  );

  const totalInteractive = interactiveData.items.length;
  const visibleInteractive = interactiveData.items.filter(i => i.isVisible).length;
  const aboveFold = interactiveData.items.filter(i => i.aboveFold && i.isVisible).length;

  addResult(
    'Interactive element count',
    totalInteractive > 0 ? 'PASS' : 'FAIL',
    `Found ${totalInteractive} interactive elements (${visibleInteractive} visible, ${aboveFold} above the fold)`
  );

  // ============================================================
  // 5. Click target size analysis (WCAG 2.5.5 / 2.5.8)
  // ============================================================
  console.log('[heatmap] Analyzing click target sizes...');
  const clickableItems = interactiveData.items.filter(i =>
    i.isVisible && (i.tag === 'a' || i.tag === 'button' || i.role === 'button' || i.role === 'link' || i.role === 'tab')
  );

  const tooSmall44 = clickableItems.filter(i => i.width < 44 || i.height < 44);
  const tooSmall24 = clickableItems.filter(i => i.width < 24 || i.height < 24);

  addResult(
    'Click target size >= 44x44px (WCAG AAA 2.5.5)',
    tooSmall44.length === 0 ? 'PASS' : 'WARN',
    `${tooSmall44.length} of ${clickableItems.length} clickable elements are smaller than 44x44px`
  );

  addResult(
    'Click target size >= 24x24px (WCAG AA 2.5.8)',
    tooSmall24.length === 0 ? 'PASS' : tooSmall24.length <= 3 ? 'WARN' : 'FAIL',
    `${tooSmall24.length} of ${clickableItems.length} clickable elements are smaller than 24x24px`
  );

  // Log worst offenders
  const smallestTargets = [...clickableItems]
    .sort((a, b) => a.area - b.area)
    .slice(0, 5);

  // ============================================================
  // 6. Link density per viewport zone
  // ============================================================
  console.log('[heatmap] Computing link density by zone...');
  const zones = [
    { name: 'Top (0-25%)', minPct: 0, maxPct: 0.25 },
    { name: 'Upper-middle (25-50%)', minPct: 0.25, maxPct: 0.50 },
    { name: 'Lower-middle (50-75%)', minPct: 0.50, maxPct: 0.75 },
    { name: 'Bottom (75-100%)', minPct: 0.75, maxPct: 1.0 }
  ];

  const pageH = interactiveData.pageH;
  const zoneDensity = zones.map(z => {
    const minY = z.minPct * pageH;
    const maxY = z.maxPct * pageH;
    const inZone = interactiveData.items.filter(i =>
      i.isVisible && i.y >= minY && i.y < maxY
    );
    return { ...z, count: inZone.length };
  });

  const maxZone = zoneDensity.reduce((a, b) => a.count > b.count ? a : b);
  addResult(
    'Link/interactive density distribution',
    'PASS',
    `Densest zone: "${maxZone.name}" with ${maxZone.count} elements. Distribution: ${zoneDensity.map(z => `${z.name}: ${z.count}`).join(', ')}`
  );

  // ============================================================
  // 7. Generate heatmap overlay (canvas-based screenshot)
  // ============================================================
  console.log('[heatmap] Generating heatmap overlay...');
  await page.evaluate((items) => {
    // Create a full-page overlay canvas
    const canvas = document.createElement('canvas');
    canvas.id = '__heatmap_overlay';
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '999999';
    canvas.style.pointerEvents = 'none';
    canvas.width = document.documentElement.scrollWidth;
    canvas.height = document.documentElement.scrollHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');

    // Draw semi-transparent red rectangles for each interactive element
    for (const item of items) {
      if (!item.isVisible) continue;
      // Color based on element type
      let color;
      if (item.tag === 'a') color = 'rgba(255, 0, 0, 0.25)';
      else if (item.tag === 'button' || item.role === 'button') color = 'rgba(255, 165, 0, 0.35)';
      else if (item.tag === 'input' || item.tag === 'textarea' || item.tag === 'select') color = 'rgba(0, 0, 255, 0.3)';
      else color = 'rgba(128, 0, 128, 0.2)';

      ctx.fillStyle = color;
      ctx.fillRect(item.x, item.y, item.width, item.height);
      ctx.strokeStyle = color.replace(/[\d.]+\)$/, '0.6)');
      ctx.lineWidth = 2;
      ctx.strokeRect(item.x, item.y, item.width, item.height);
    }

    // Draw legend
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(10, 10, 220, 120);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#fff';
    ctx.fillText('Heatmap Legend', 20, 32);
    ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
    ctx.fillRect(20, 42, 16, 16);
    ctx.fillStyle = '#fff';
    ctx.fillText('Links (a)', 44, 55);
    ctx.fillStyle = 'rgba(255, 165, 0, 0.7)';
    ctx.fillRect(20, 64, 16, 16);
    ctx.fillStyle = '#fff';
    ctx.fillText('Buttons', 44, 77);
    ctx.fillStyle = 'rgba(0, 0, 255, 0.7)';
    ctx.fillRect(20, 86, 16, 16);
    ctx.fillStyle = '#fff';
    ctx.fillText('Inputs', 44, 99);
    ctx.fillStyle = 'rgba(128, 0, 128, 0.5)';
    ctx.fillRect(20, 108, 16, 16);
    ctx.fillStyle = '#fff';
    ctx.fillText('Other interactive', 44, 121);
  }, interactiveData.items);

  await page.screenshot({
    path: path.join(OUTPUT_DIR, '03-heatmap-overlay-fullpage.png'),
    fullPage: true
  });

  // Above-the-fold heatmap
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '04-heatmap-overlay-above-fold.png'),
    fullPage: false
  });

  // Remove overlay
  await page.evaluate(() => {
    const el = document.getElementById('__heatmap_overlay');
    if (el) el.remove();
  });

  // ============================================================
  // 8. Navigation / header analysis
  // ============================================================
  console.log('[heatmap] Analyzing navigation structure...');
  const navData = await page.evaluate(() => {
    const navLinks = Array.from(document.querySelectorAll('nav a, header a, [role="navigation"] a'));
    return {
      count: navLinks.length,
      links: navLinks.map(a => ({
        text: (a.textContent || '').trim().substring(0, 50),
        href: a.getAttribute('href') || '',
        isExternal: (a.getAttribute('href') || '').startsWith('http') && !(a.getAttribute('href') || '').includes(location.hostname)
      }))
    };
  });

  addResult(
    'Navigation link count',
    navData.count > 0 ? 'PASS' : 'WARN',
    `Found ${navData.count} links in navigation/header areas. ${navData.links.filter(l => l.isExternal).length} external links.`
  );

  // ============================================================
  // 9. CTA (Call to Action) detection
  // ============================================================
  console.log('[heatmap] Detecting CTAs...');
  const ctaData = await page.evaluate(() => {
    const ctaKeywords = ['get started', 'sign up', 'try', 'download', 'install', 'start', 'learn more', 'buy', 'subscribe', 'free', 'demo', 'docs'];
    const buttons = Array.from(document.querySelectorAll('a, button, [role="button"]'));
    const ctas = [];

    for (const btn of buttons) {
      const text = (btn.textContent || '').trim().toLowerCase();
      const rect = btn.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      const isCta = ctaKeywords.some(kw => text.includes(kw));
      const style = window.getComputedStyle(btn);
      const bgColor = style.backgroundColor;
      const fontSize = parseFloat(style.fontSize);

      if (isCta) {
        ctas.push({
          text: (btn.textContent || '').trim().substring(0, 60),
          tag: btn.tagName.toLowerCase(),
          href: btn.getAttribute('href') || '',
          x: Math.round(rect.left),
          y: Math.round(rect.top + window.scrollY),
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          aboveFold: rect.top < window.innerHeight,
          bgColor,
          fontSize
        });
      }
    }
    return ctas;
  });

  const ctaAboveFold = ctaData.filter(c => c.aboveFold);
  addResult(
    'CTA presence above the fold',
    ctaAboveFold.length > 0 ? 'PASS' : 'WARN',
    `Found ${ctaData.length} CTAs total, ${ctaAboveFold.length} above the fold. CTAs: ${ctaData.map(c => `"${c.text}"`).join(', ') || 'none detected'}`
  );

  // ============================================================
  // 10. Scroll depth / content length
  // ============================================================
  console.log('[heatmap] Measuring scroll depth...');
  const scrollData = await page.evaluate(() => {
    return {
      pageHeight: document.documentElement.scrollHeight,
      viewportHeight: window.innerHeight,
      scrollRatio: Math.round(document.documentElement.scrollHeight / window.innerHeight * 100) / 100,
      sections: Array.from(document.querySelectorAll('section, [class*="section"], main > div')).length
    };
  });

  addResult(
    'Page scroll depth',
    'PASS',
    `Page is ${scrollData.scrollRatio}x the viewport height (${scrollData.pageHeight}px total). ~${scrollData.sections} content sections detected.`
  );

  // ============================================================
  // 11. Mobile viewport test (375x812)
  // ============================================================
  console.log('[heatmap] Testing mobile viewport...');
  await desktopCtx.close();

  const mobileCtx = await browser.newContext({
    viewport: { width: 375, height: 812 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
  });
  const mobilePage = await mobileCtx.newPage();

  try {
    await mobilePage.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await mobilePage.waitForTimeout(3000);
  } catch (e) {
    console.log(`[heatmap] Mobile navigation warning: ${e.message}`);
  }

  await mobilePage.screenshot({
    path: path.join(OUTPUT_DIR, '05-mobile-fullpage.png'),
    fullPage: true
  });

  await mobilePage.screenshot({
    path: path.join(OUTPUT_DIR, '06-mobile-above-fold.png'),
    fullPage: false
  });

  // Mobile interactive elements
  const mobileInteractive = await mobilePage.evaluate(() => {
    const selectors = 'a, button, input, select, textarea, [role="button"], [role="link"], [role="tab"], [tabindex]';
    const elements = Array.from(document.querySelectorAll(selectors));
    const items = [];
    for (const el of elements) {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const isVisible = rect.width > 0 && rect.height > 0 &&
        window.getComputedStyle(el).visibility !== 'hidden' &&
        window.getComputedStyle(el).display !== 'none';
      if (!isVisible) continue;
      items.push({
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().substring(0, 50),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        x: Math.round(rect.left),
        y: Math.round(rect.top + window.scrollY),
        area: Math.round(rect.width * rect.height),
        aboveFold: rect.top < window.innerHeight
      });
    }
    return items;
  });

  // Mobile heatmap overlay
  await mobilePage.evaluate((items) => {
    const canvas = document.createElement('canvas');
    canvas.id = '__heatmap_overlay';
    canvas.style.position = 'absolute';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '999999';
    canvas.style.pointerEvents = 'none';
    canvas.width = document.documentElement.scrollWidth;
    canvas.height = document.documentElement.scrollHeight;
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    for (const item of items) {
      let color;
      if (item.tag === 'a') color = 'rgba(255, 0, 0, 0.25)';
      else if (item.tag === 'button') color = 'rgba(255, 165, 0, 0.35)';
      else if (['input', 'textarea', 'select'].includes(item.tag)) color = 'rgba(0, 0, 255, 0.3)';
      else color = 'rgba(128, 0, 128, 0.2)';

      ctx.fillStyle = color;
      ctx.fillRect(item.x, item.y, item.width, item.height);
      ctx.strokeStyle = color.replace(/[\d.]+\)$/, '0.6)');
      ctx.lineWidth = 1;
      ctx.strokeRect(item.x, item.y, item.width, item.height);
    }
  }, mobileInteractive);

  await mobilePage.screenshot({
    path: path.join(OUTPUT_DIR, '07-mobile-heatmap-overlay.png'),
    fullPage: true
  });

  const mobileTooSmall48 = mobileInteractive.filter(i =>
    (i.tag === 'a' || i.tag === 'button') && (i.width < 48 || i.height < 48)
  );

  addResult(
    'Mobile tap target size >= 48x48px',
    mobileTooSmall48.length === 0 ? 'PASS' : 'WARN',
    `${mobileTooSmall48.length} of ${mobileInteractive.length} mobile interactive elements are smaller than 48x48px`
  );

  const mobileAboveFold = mobileInteractive.filter(i => i.aboveFold);
  addResult(
    'Mobile above-fold interactive elements',
    mobileAboveFold.length > 0 ? 'PASS' : 'WARN',
    `${mobileAboveFold.length} interactive elements above the fold on mobile`
  );

  // Mobile accessibility snapshot
  let mobileA11ySnapshot;
  try {
    mobileA11ySnapshot = await mobilePage.locator('body').ariaSnapshot();
  } catch (e) {
    mobileA11ySnapshot = 'AriaSnapshot not available';
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'accessibility-snapshot-mobile.txt'),
    typeof mobileA11ySnapshot === 'string' ? mobileA11ySnapshot : JSON.stringify(mobileA11ySnapshot, null, 2)
  );

  await mobileCtx.close();

  // ============================================================
  // 12. Tablet viewport test (768x1024)
  // ============================================================
  console.log('[heatmap] Testing tablet viewport...');
  const tabletCtx = await browser.newContext({
    viewport: { width: 768, height: 1024 }
  });
  const tabletPage = await tabletCtx.newPage();

  try {
    await tabletPage.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await tabletPage.waitForTimeout(3000);
  } catch (e) {
    console.log(`[heatmap] Tablet navigation warning: ${e.message}`);
  }

  await tabletPage.screenshot({
    path: path.join(OUTPUT_DIR, '08-tablet-above-fold.png'),
    fullPage: false
  });

  await tabletCtx.close();

  // ============================================================
  // 13. Hover state detection (desktop)
  // ============================================================
  console.log('[heatmap] Testing hover states...');
  const hoverCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const hoverPage = await hoverCtx.newPage();

  try {
    await hoverPage.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await hoverPage.waitForTimeout(2000);
  } catch (e) {
    console.log(`[heatmap] Hover page warning: ${e.message}`);
  }

  // Find first visible CTA or button and hover it
  const hoverTarget = await hoverPage.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('a, button, [role="button"]'));
    for (const btn of btns) {
      const rect = btn.getBoundingClientRect();
      if (rect.width > 50 && rect.height > 20 && rect.top > 0 && rect.top < window.innerHeight) {
        return { x: Math.round(rect.left + rect.width / 2), y: Math.round(rect.top + rect.height / 2), text: (btn.textContent || '').trim().substring(0, 40) };
      }
    }
    return null;
  });

  if (hoverTarget) {
    await hoverPage.mouse.move(hoverTarget.x, hoverTarget.y);
    await hoverPage.waitForTimeout(500);
    await hoverPage.screenshot({
      path: path.join(OUTPUT_DIR, '09-hover-state.png'),
      fullPage: false
    });
    addResult(
      'Hover state visual feedback',
      'PASS',
      `Captured hover state on "${hoverTarget.text}" at (${hoverTarget.x}, ${hoverTarget.y})`
    );
  } else {
    addResult('Hover state visual feedback', 'WARN', 'No suitable hover target found');
  }

  await hoverCtx.close();

  // ============================================================
  // 14. Scroll-triggered content (lazy load / animation detection)
  // ============================================================
  console.log('[heatmap] Checking scroll-triggered content...');
  const scrollCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const scrollPage = await scrollCtx.newPage();

  try {
    await scrollPage.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await scrollPage.waitForTimeout(2000);
  } catch (e) {
    console.log(`[heatmap] Scroll page warning: ${e.message}`);
  }

  // Count elements before scroll
  const beforeScroll = await scrollPage.evaluate(() => document.querySelectorAll('img, video, iframe, [data-src]').length);

  // Scroll to bottom
  await scrollPage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await scrollPage.waitForTimeout(2000);

  await scrollPage.screenshot({
    path: path.join(OUTPUT_DIR, '10-scrolled-bottom.png'),
    fullPage: false
  });

  const afterScroll = await scrollPage.evaluate(() => document.querySelectorAll('img, video, iframe, [data-src]').length);

  addResult(
    'Lazy-loaded content detection',
    'PASS',
    `Media elements before scroll: ${beforeScroll}, after full scroll: ${afterScroll}. Delta: ${afterScroll - beforeScroll}`
  );

  await scrollCtx.close();

  // ============================================================
  // 15. Element type breakdown
  // ============================================================
  console.log('[heatmap] Computing element type breakdown...');
  const typeBreakdown = {};
  for (const item of interactiveData.items.filter(i => i.isVisible)) {
    const key = item.tag === 'a' ? 'link' :
                item.tag === 'button' || item.role === 'button' ? 'button' :
                item.tag === 'input' ? `input[${item.type || 'text'}]` :
                item.tag === 'select' ? 'select' :
                item.tag === 'textarea' ? 'textarea' :
                item.role ? `role="${item.role}"` : item.tag;
    typeBreakdown[key] = (typeBreakdown[key] || 0) + 1;
  }

  addResult(
    'Interactive element type breakdown',
    'PASS',
    `Types: ${Object.entries(typeBreakdown).map(([k, v]) => `${k}: ${v}`).join(', ')}`
  );

  // ============================================================
  // 16. External vs internal links
  // ============================================================
  const links = interactiveData.items.filter(i => i.tag === 'a' && i.href);
  const externalLinks = links.filter(i => i.href.startsWith('http') && !i.href.includes('tailwindcss.com'));
  const internalLinks = links.filter(i => !i.href.startsWith('http') || i.href.includes('tailwindcss.com'));
  const anchorLinks = links.filter(i => i.href.startsWith('#'));

  addResult(
    'Link destination analysis',
    'PASS',
    `${links.length} total links: ${internalLinks.length} internal, ${externalLinks.length} external, ${anchorLinks.length} anchor links`
  );

  // ============================================================
  // Cleanup
  // ============================================================
  await browser.close();

  // ============================================================
  // Generate report.md
  // ============================================================
  console.log('[heatmap] Generating report...');

  let md = `# Heatmap Test Report\n\n`;
  md += `**URL:** ${results.url}\n`;
  md += `**Date:** ${results.timestamp}\n`;
  md += `**Tool:** Playwright (Chromium, headless)\n`;
  md += `**Viewports tested:** Desktop (1280x720), Tablet (768x1024), Mobile (375x812)\n\n`;

  md += `## Summary\n\n`;
  md += `| Metric | Count |\n|--------|-------|\n`;
  md += `| Passed | ${results.summary.passed} |\n`;
  md += `| Failed | ${results.summary.failed} |\n`;
  md += `| Warnings | ${results.summary.warnings} |\n`;
  md += `| **Total** | **${results.tests.length}** |\n\n`;

  // Page metrics
  md += `## Page Metrics\n\n`;
  md += `| Metric | Value |\n|--------|-------|\n`;
  md += `| Total interactive elements | ${totalInteractive} |\n`;
  md += `| Visible interactive elements | ${visibleInteractive} |\n`;
  md += `| Above-the-fold (desktop) | ${aboveFold} |\n`;
  md += `| Page height | ${interactiveData.pageH}px |\n`;
  md += `| Viewport scroll ratio | ${scrollData.scrollRatio}x |\n`;
  md += `| CTAs detected | ${ctaData.length} |\n`;
  md += `| Navigation links | ${navData.count} |\n\n`;

  // Zone density
  md += `## Interactive Element Density by Zone\n\n`;
  md += `| Zone | Element Count |\n|------|---------------|\n`;
  for (const z of zoneDensity) {
    const bar = '|'.repeat(Math.min(z.count, 50));
    md += `| ${z.name} | ${z.count} ${bar} |\n`;
  }
  md += `\n`;

  // Element type breakdown
  md += `## Element Type Breakdown\n\n`;
  md += `| Type | Count |\n|------|-------|\n`;
  for (const [k, v] of Object.entries(typeBreakdown).sort((a, b) => b[1] - a[1])) {
    md += `| ${k} | ${v} |\n`;
  }
  md += `\n`;

  // CTAs
  if (ctaData.length > 0) {
    md += `## Detected CTAs\n\n`;
    md += `| Text | Position | Above Fold | Size |\n|------|----------|------------|------|\n`;
    for (const c of ctaData) {
      md += `| ${c.text} | (${c.x}, ${c.y}) | ${c.aboveFold ? 'Yes' : 'No'} | ${c.width}x${c.height} |\n`;
    }
    md += `\n`;
  }

  // Smallest click targets
  if (smallestTargets.length > 0) {
    md += `## Smallest Click Targets\n\n`;
    md += `| Element | Text | Size | Area |\n|---------|------|------|------|\n`;
    for (const t of smallestTargets) {
      md += `| ${t.tag} | ${t.text.substring(0, 30)} | ${t.width}x${t.height} | ${t.area}px2 |\n`;
    }
    md += `\n`;
  }

  // Failures
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failures\n\n`;
    for (const t of failures) {
      md += `### ${t.name}\n`;
      md += `**Status:** FAIL\n`;
      md += `**Details:** ${t.details}\n\n`;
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

  md += `## Screenshots & Artifacts\n\n`;
  md += `| File | Description |\n|------|-------------|\n`;
  md += `| 01-desktop-fullpage.png | Full page screenshot (desktop 1280x720) |\n`;
  md += `| 02-desktop-above-fold.png | Above the fold (desktop) |\n`;
  md += `| 03-heatmap-overlay-fullpage.png | Interactive element heatmap overlay (full page) |\n`;
  md += `| 04-heatmap-overlay-above-fold.png | Heatmap overlay (above the fold) |\n`;
  md += `| 05-mobile-fullpage.png | Full page screenshot (mobile 375x812) |\n`;
  md += `| 06-mobile-above-fold.png | Above the fold (mobile) |\n`;
  md += `| 07-mobile-heatmap-overlay.png | Mobile heatmap overlay |\n`;
  md += `| 08-tablet-above-fold.png | Above the fold (tablet 768x1024) |\n`;
  md += `| 09-hover-state.png | Hover state capture |\n`;
  md += `| 10-scrolled-bottom.png | Page bottom after full scroll |\n`;
  md += `| interactive-elements.json | Raw interactive element data with coordinates |\n`;
  md += `| accessibility-snapshot.txt | Playwright ARIA tree (desktop) |\n`;
  md += `| accessibility-snapshot-mobile.txt | Playwright ARIA tree (mobile) |\n`;
  md += `| results.json | Structured test results |\n`;

  fs.writeFileSync(path.join(OUTPUT_DIR, 'report.md'), md);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));

  console.log(`\n[heatmap] Done! Results: ${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.warnings} warnings`);
  console.log(`[heatmap] Report: test-results/test-heatmap/report.md`);
})();
