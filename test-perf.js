/**
 * Performance Test Suite using Playwright
 * Target: https://www.wikipedia.org
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://www.wikipedia.org';
const OUTPUT_DIR = path.join(__dirname, 'test-results', 'test-perf');

// Ensure output directory exists
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

// Test results accumulator
const results = {
  url: TARGET_URL,
  timestamp: new Date().toISOString(),
  tests: [],
  metrics: {},
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function addResult(name, status, details = '', data = {}) {
  results.tests.push({ name, status, details, data });
  if (status === 'PASS') results.summary.passed++;
  else if (status === 'FAIL') results.summary.failed++;
  else if (status === 'WARN') results.summary.warnings++;
}

(async () => {
  const browser = await chromium.launch({ headless });

  // ============================================================
  // 1. Page Load Performance (Navigation Timing API)
  // ============================================================
  console.log('[perf] === Test 1: Page Load Performance ===');
  const context1 = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context1.newPage();

  // Collect performance entries via CDP
  const client = await page.context().newCDPSession(page);
  await client.send('Performance.enable');

  const loadStart = Date.now();
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  const loadEnd = Date.now();
  const wallClockLoadTime = loadEnd - loadStart;

  await page.waitForTimeout(500);

  // Capture Navigation Timing
  const navTiming = await page.evaluate(() => {
    const perf = performance.getEntriesByType('navigation')[0];
    if (!perf) return null;
    // Use startTime (typically 0) as base; fall back to fetchStart for cross-origin
    const base = perf.startTime || 0;
    return {
      redirectTime: perf.redirectEnd - perf.redirectStart,
      dnsLookup: perf.domainLookupEnd - perf.domainLookupStart,
      tcpConnect: perf.connectEnd - perf.connectStart,
      tlsHandshake: perf.secureConnectionStart > 0 ? perf.connectEnd - perf.secureConnectionStart : 0,
      ttfb: perf.responseStart - perf.requestStart,
      responseTime: perf.responseEnd - perf.responseStart,
      domInteractive: perf.domInteractive - base,
      domContentLoaded: perf.domContentLoadedEventEnd > 0 ? perf.domContentLoadedEventEnd - base : perf.domContentLoadedEventStart - base,
      loadEvent: perf.loadEventEnd > 0 ? perf.loadEventEnd - base : perf.loadEventStart - base,
      transferSize: perf.transferSize,
      encodedBodySize: perf.encodedBodySize,
      decodedBodySize: perf.decodedBodySize
    };
  });

  results.metrics.navigationTiming = navTiming;

  if (navTiming) {
    console.log(`[perf] TTFB: ${navTiming.ttfb.toFixed(0)}ms`);
    console.log(`[perf] DOM Interactive: ${navTiming.domInteractive.toFixed(0)}ms`);
    console.log(`[perf] DOM Content Loaded: ${navTiming.domContentLoaded.toFixed(0)}ms`);
    console.log(`[perf] Load Event: ${navTiming.loadEvent.toFixed(0)}ms`);

    // TTFB threshold: < 800ms PASS, < 1800ms WARN, else FAIL
    const ttfb = navTiming.ttfb;
    addResult('Time to First Byte (TTFB)', ttfb < 800 ? 'PASS' : ttfb < 1800 ? 'WARN' : 'FAIL',
      `${ttfb.toFixed(0)}ms (threshold: <800ms good, <1800ms acceptable)`, { ttfb });

    // DOM Content Loaded: < 2000ms PASS, < 4000ms WARN, else FAIL
    const dcl = navTiming.domContentLoaded;
    addResult('DOM Content Loaded', dcl < 2000 ? 'PASS' : dcl < 4000 ? 'WARN' : 'FAIL',
      `${dcl.toFixed(0)}ms (threshold: <2000ms good, <4000ms acceptable)`, { domContentLoaded: dcl });

    // Load Event: < 3000ms PASS, < 6000ms WARN, else FAIL
    const loadEvt = navTiming.loadEvent;
    addResult('Load Event Complete', loadEvt < 3000 ? 'PASS' : loadEvt < 6000 ? 'WARN' : 'FAIL',
      `${loadEvt.toFixed(0)}ms (threshold: <3000ms good, <6000ms acceptable)`, { loadEvent: loadEvt });
  } else {
    addResult('Navigation Timing', 'WARN', 'Navigation Timing API not available');
  }

  // Screenshot: Initial load
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '01-initial-load.png'),
    fullPage: true
  });

  // ============================================================
  // 2. Core Web Vitals (LCP, CLS)
  // ============================================================
  console.log('[perf] === Test 2: Core Web Vitals ===');

  // Largest Contentful Paint
  const lcp = await page.evaluate(() => {
    return new Promise((resolve) => {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        resolve(lastEntry ? lastEntry.startTime : null);
        observer.disconnect();
      });
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
      // Fallback timeout
      setTimeout(() => resolve(null), 3000);
    });
  });

  if (lcp !== null) {
    results.metrics.lcp = lcp;
    addResult('Largest Contentful Paint (LCP)', lcp < 2500 ? 'PASS' : lcp < 4000 ? 'WARN' : 'FAIL',
      `${lcp.toFixed(0)}ms (threshold: <2500ms good, <4000ms needs improvement)`, { lcp });
  } else {
    addResult('Largest Contentful Paint (LCP)', 'WARN', 'LCP metric not captured (may need page reload or observer was not triggered)');
  }

  // Cumulative Layout Shift
  const cls = await page.evaluate(() => {
    return new Promise((resolve) => {
      let clsValue = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value;
          }
        }
      });
      try {
        observer.observe({ type: 'layout-shift', buffered: true });
      } catch (e) {
        resolve(null);
        return;
      }
      setTimeout(() => {
        observer.disconnect();
        resolve(clsValue);
      }, 2000);
    });
  });

  if (cls !== null) {
    results.metrics.cls = cls;
    addResult('Cumulative Layout Shift (CLS)', cls < 0.1 ? 'PASS' : cls < 0.25 ? 'WARN' : 'FAIL',
      `${cls.toFixed(4)} (threshold: <0.1 good, <0.25 needs improvement)`, { cls });
  } else {
    addResult('Cumulative Layout Shift (CLS)', 'WARN', 'CLS metric not available');
  }

  // ============================================================
  // 3. Resource Loading Analysis
  // ============================================================
  console.log('[perf] === Test 3: Resource Loading Analysis ===');
  const resources = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource');
    const summary = { totalCount: entries.length, totalSize: 0, byType: {} };
    for (const r of entries) {
      const ext = r.name.split('?')[0].split('.').pop().toLowerCase();
      let type = 'other';
      if (['js'].includes(ext)) type = 'javascript';
      else if (['css'].includes(ext)) type = 'css';
      else if (['png', 'jpg', 'jpeg', 'gif', 'svg', 'webp', 'ico', 'avif'].includes(ext)) type = 'image';
      else if (['woff', 'woff2', 'ttf', 'otf', 'eot'].includes(ext)) type = 'font';

      if (!summary.byType[type]) {
        summary.byType[type] = { count: 0, totalSize: 0, totalDuration: 0 };
      }
      summary.byType[type].count++;
      summary.byType[type].totalSize += r.transferSize || 0;
      summary.byType[type].totalDuration += r.duration || 0;
      summary.totalSize += r.transferSize || 0;
    }
    // Get the slowest resources
    const slowest = entries
      .map(r => ({ name: r.name.split('/').pop().split('?')[0] || r.name, duration: r.duration, size: r.transferSize }))
      .sort((a, b) => b.duration - a.duration)
      .slice(0, 10);

    return { summary, slowest };
  });

  results.metrics.resources = resources;

  const totalSizeKB = (resources.summary.totalSize / 1024).toFixed(1);
  const totalSizeMB = (resources.summary.totalSize / (1024 * 1024)).toFixed(2);

  addResult('Total Resources', resources.summary.totalCount < 50 ? 'PASS' : resources.summary.totalCount < 100 ? 'WARN' : 'FAIL',
    `${resources.summary.totalCount} requests, ${totalSizeKB}KB (${totalSizeMB}MB) total transfer size`, { count: resources.summary.totalCount, totalSize: resources.summary.totalSize });

  // Page weight threshold: < 2MB PASS, < 5MB WARN, else FAIL
  const totalBytes = resources.summary.totalSize;
  addResult('Page Weight', totalBytes < 2 * 1024 * 1024 ? 'PASS' : totalBytes < 5 * 1024 * 1024 ? 'WARN' : 'FAIL',
    `${totalSizeMB}MB total transfer (threshold: <2MB good, <5MB acceptable)`, { totalSizeMB });

  // ============================================================
  // 4. JavaScript Execution & DOM Complexity
  // ============================================================
  console.log('[perf] === Test 4: DOM Complexity ===');
  const domStats = await page.evaluate(() => {
    const allElements = document.querySelectorAll('*');
    let maxDepth = 0;
    let maxWidth = 0;

    function getDepth(el) {
      let depth = 0;
      let current = el;
      while (current.parentElement) {
        depth++;
        current = current.parentElement;
      }
      return depth;
    }

    for (const el of allElements) {
      const depth = getDepth(el);
      if (depth > maxDepth) maxDepth = depth;
      const childCount = el.children.length;
      if (childCount > maxWidth) maxWidth = childCount;
    }

    return {
      totalElements: allElements.length,
      maxDepth,
      maxChildrenWidth: maxWidth,
      bodyChildren: document.body.children.length,
      formCount: document.forms.length,
      imageCount: document.images.length,
      scriptCount: document.scripts.length,
      linkCount: document.querySelectorAll('link[rel="stylesheet"]').length,
      iframeCount: document.querySelectorAll('iframe').length
    };
  });

  results.metrics.domStats = domStats;

  // DOM elements: < 1500 PASS, < 3000 WARN, else FAIL
  addResult('DOM Element Count', domStats.totalElements < 1500 ? 'PASS' : domStats.totalElements < 3000 ? 'WARN' : 'FAIL',
    `${domStats.totalElements} elements (threshold: <1500 good, <3000 acceptable)`, domStats);

  // DOM depth: < 15 PASS, < 32 WARN, else FAIL
  addResult('DOM Max Depth', domStats.maxDepth < 15 ? 'PASS' : domStats.maxDepth < 32 ? 'WARN' : 'FAIL',
    `Max depth: ${domStats.maxDepth} levels (threshold: <15 good, <32 acceptable)`, { maxDepth: domStats.maxDepth });

  // ============================================================
  // 5. Render-Blocking Resources
  // ============================================================
  console.log('[perf] === Test 5: Render-Blocking Resources ===');
  const blockingResources = await page.evaluate(() => {
    const blocking = [];
    // Check synchronous scripts in <head>
    const headScripts = document.querySelectorAll('head script[src]:not([async]):not([defer])');
    headScripts.forEach(s => blocking.push({ type: 'script', url: s.src.split('/').pop() }));

    // Check stylesheets without media
    const styleLinks = document.querySelectorAll('link[rel="stylesheet"]:not([media="print"])');
    styleLinks.forEach(l => blocking.push({ type: 'stylesheet', url: l.href.split('/').pop() }));

    return blocking;
  });

  results.metrics.blockingResources = blockingResources;

  addResult('Render-Blocking Resources', blockingResources.length < 3 ? 'PASS' : blockingResources.length < 6 ? 'WARN' : 'FAIL',
    `${blockingResources.length} render-blocking resource(s) found`, { count: blockingResources.length, resources: blockingResources });

  // ============================================================
  // 6. Image Optimization Check
  // ============================================================
  console.log('[perf] === Test 6: Image Optimization ===');
  const imageAnalysis = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll('img'));
    const details = imgs.map(img => {
      const rect = img.getBoundingClientRect();
      return {
        src: (img.src || img.currentSrc || '').split('/').pop().split('?')[0],
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
        displayWidth: Math.round(rect.width),
        displayHeight: Math.round(rect.height),
        loading: img.loading || 'eager',
        hasLazySrc: img.dataset.src !== undefined || img.classList.contains('lazy'),
        hasSrcset: !!img.srcset,
        format: (img.src || '').split('.').pop().split('?')[0].toLowerCase()
      };
    });

    const oversized = details.filter(d =>
      d.naturalWidth > 0 && d.displayWidth > 0 &&
      d.naturalWidth > d.displayWidth * 2
    );

    const eagerAboveFold = details.filter(d => d.loading === 'eager');
    const lazyLoaded = details.filter(d => d.loading === 'lazy' || d.hasLazySrc);
    const modernFormats = details.filter(d => ['webp', 'avif'].includes(d.format));

    return {
      total: details.length,
      oversized: oversized.length,
      eagerCount: eagerAboveFold.length,
      lazyCount: lazyLoaded.length,
      modernFormatCount: modernFormats.length,
      withSrcset: details.filter(d => d.hasSrcset).length,
      details: details.slice(0, 20)
    };
  });

  results.metrics.images = imageAnalysis;

  if (imageAnalysis.total === 0) {
    addResult('Image Optimization', 'PASS', 'No images to optimize.');
  } else {
    addResult('Image Sizing', imageAnalysis.oversized === 0 ? 'PASS' : 'WARN',
      `${imageAnalysis.oversized} of ${imageAnalysis.total} image(s) are oversized (natural size >2x display size)`, imageAnalysis);

    addResult('Lazy Loading', imageAnalysis.lazyCount > 0 || imageAnalysis.total <= 3 ? 'PASS' : 'WARN',
      `${imageAnalysis.lazyCount} of ${imageAnalysis.total} image(s) use lazy loading`);

    addResult('Modern Image Formats', imageAnalysis.modernFormatCount > 0 || imageAnalysis.total === 0 ? 'PASS' : 'WARN',
      `${imageAnalysis.modernFormatCount} of ${imageAnalysis.total} image(s) use modern formats (WebP/AVIF)`);
  }

  // ============================================================
  // 7. Caching Analysis
  // ============================================================
  console.log('[perf] === Test 7: Caching Analysis ===');
  const cacheAnalysis = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource');
    let cachedCount = 0;
    let uncachedCount = 0;
    for (const r of entries) {
      if (r.transferSize === 0 && r.decodedBodySize > 0) {
        cachedCount++;
      } else {
        uncachedCount++;
      }
    }
    return { cachedCount, uncachedCount, total: entries.length };
  });

  results.metrics.caching = cacheAnalysis;
  addResult('Resource Caching', 'PASS',
    `${cacheAnalysis.cachedCount} cached, ${cacheAnalysis.uncachedCount} uncached of ${cacheAnalysis.total} resources (first visit)`, cacheAnalysis);

  // ============================================================
  // 8. Third-Party Scripts Analysis
  // ============================================================
  console.log('[perf] === Test 8: Third-Party Analysis ===');
  const thirdPartyAnalysis = await page.evaluate((targetUrl) => {
    const targetHost = new URL(targetUrl).hostname.replace('www.', '');
    const entries = performance.getEntriesByType('resource');
    const thirdParty = [];
    const firstParty = [];

    for (const r of entries) {
      try {
        const host = new URL(r.name).hostname;
        if (host.includes(targetHost)) {
          firstParty.push({ url: r.name.split('/').pop().split('?')[0], duration: r.duration, size: r.transferSize });
        } else {
          thirdParty.push({ host, url: r.name.split('/').pop().split('?')[0], duration: r.duration, size: r.transferSize });
        }
      } catch (e) { /* ignore */ }
    }

    const thirdPartyByHost = {};
    for (const tp of thirdParty) {
      if (!thirdPartyByHost[tp.host]) {
        thirdPartyByHost[tp.host] = { count: 0, totalSize: 0, totalDuration: 0 };
      }
      thirdPartyByHost[tp.host].count++;
      thirdPartyByHost[tp.host].totalSize += tp.size;
      thirdPartyByHost[tp.host].totalDuration += tp.duration;
    }

    return {
      firstPartyCount: firstParty.length,
      thirdPartyCount: thirdParty.length,
      thirdPartyByHost,
      thirdPartyTotalSize: thirdParty.reduce((s, r) => s + r.size, 0)
    };
  }, TARGET_URL);

  results.metrics.thirdParty = thirdPartyAnalysis;

  addResult('Third-Party Resources', thirdPartyAnalysis.thirdPartyCount < 10 ? 'PASS' : thirdPartyAnalysis.thirdPartyCount < 25 ? 'WARN' : 'FAIL',
    `${thirdPartyAnalysis.thirdPartyCount} third-party requests from ${Object.keys(thirdPartyAnalysis.thirdPartyByHost).length} domain(s), ${(thirdPartyAnalysis.thirdPartyTotalSize / 1024).toFixed(1)}KB total`,
    thirdPartyAnalysis);

  // ============================================================
  // 9. Network Waterfall Snapshot (top 15 slowest)
  // ============================================================
  console.log('[perf] === Test 9: Network Waterfall ===');
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'resource-waterfall.json'),
    JSON.stringify(resources.slowest, null, 2)
  );

  if (resources.slowest.length > 0) {
    const slowestResource = resources.slowest[0];
    addResult('Slowest Resource', slowestResource.duration < 1000 ? 'PASS' : slowestResource.duration < 3000 ? 'WARN' : 'FAIL',
      `"${slowestResource.name}" took ${slowestResource.duration.toFixed(0)}ms (${((slowestResource.size || 0) / 1024).toFixed(1)}KB)`, { slowest: resources.slowest.slice(0, 5) });
  }

  // ============================================================
  // 10. Accessibility Snapshot
  // ============================================================
  console.log('[perf] === Test 10: Accessibility Snapshot ===');
  let ariaSnapshot;
  try {
    ariaSnapshot = await page.locator('body').ariaSnapshot();
  } catch (e) {
    ariaSnapshot = 'AriaSnapshot not available in this Playwright version';
  }
  fs.writeFileSync(
    path.join(OUTPUT_DIR, 'accessibility-snapshot.txt'),
    typeof ariaSnapshot === 'string' ? ariaSnapshot : JSON.stringify(ariaSnapshot, null, 2)
  );

  // ============================================================
  // 11. Mobile Performance Test
  // ============================================================
  console.log('[perf] === Test 11: Mobile Performance ===');
  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 812 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
    isMobile: true
  });
  const mobilePage = await mobileContext.newPage();

  const mobileLoadStart = Date.now();
  await mobilePage.goto(TARGET_URL, { waitUntil: 'networkidle' });
  const mobileLoadTime = Date.now() - mobileLoadStart;

  await mobilePage.waitForTimeout(500);

  await mobilePage.screenshot({
    path: path.join(OUTPUT_DIR, '02-mobile-view.png'),
    fullPage: true
  });

  const mobileNavTiming = await mobilePage.evaluate(() => {
    const perf = performance.getEntriesByType('navigation')[0];
    if (!perf) return null;
    const base = perf.startTime || 0;
    return {
      ttfb: perf.responseStart - perf.requestStart,
      domContentLoaded: perf.domContentLoadedEventEnd > 0 ? perf.domContentLoadedEventEnd - base : perf.domContentLoadedEventStart - base,
      loadEvent: perf.loadEventEnd > 0 ? perf.loadEventEnd - base : perf.loadEventStart - base
    };
  });

  results.metrics.mobile = { loadTime: mobileLoadTime, navTiming: mobileNavTiming };

  if (mobileNavTiming) {
    addResult('Mobile Page Load', mobileNavTiming.loadEvent < 4000 ? 'PASS' : mobileNavTiming.loadEvent < 8000 ? 'WARN' : 'FAIL',
      `Load: ${mobileNavTiming.loadEvent.toFixed(0)}ms, TTFB: ${mobileNavTiming.ttfb.toFixed(0)}ms, DCL: ${mobileNavTiming.domContentLoaded.toFixed(0)}ms`,
      mobileNavTiming);
  }

  // Check viewport meta tag
  const hasViewportMeta = await mobilePage.evaluate(() => {
    const meta = document.querySelector('meta[name="viewport"]');
    return meta ? meta.content : null;
  });

  addResult('Viewport Meta Tag', hasViewportMeta ? 'PASS' : 'FAIL',
    hasViewportMeta ? `viewport: "${hasViewportMeta}"` : 'No viewport meta tag found');

  await mobileContext.close();

  // ============================================================
  // 12. Repeat Visit Performance (Cache)
  // ============================================================
  console.log('[perf] === Test 12: Repeat Visit ===');
  const page2 = await context1.newPage();
  const repeatStart = Date.now();
  await page2.goto(TARGET_URL, { waitUntil: 'networkidle' });
  const repeatLoadTime = Date.now() - repeatStart;

  const repeatNavTiming = await page2.evaluate(() => {
    const perf = performance.getEntriesByType('navigation')[0];
    if (!perf) return null;
    const base = perf.startTime || 0;
    return {
      ttfb: perf.responseStart - perf.requestStart,
      domContentLoaded: perf.domContentLoadedEventEnd > 0 ? perf.domContentLoadedEventEnd - base : perf.domContentLoadedEventStart - base,
      loadEvent: perf.loadEventEnd > 0 ? perf.loadEventEnd - base : perf.loadEventStart - base
    };
  });

  results.metrics.repeatVisit = { loadTime: repeatLoadTime, navTiming: repeatNavTiming };

  if (repeatNavTiming && navTiming) {
    const improvement = ((navTiming.loadEvent - repeatNavTiming.loadEvent) / navTiming.loadEvent * 100).toFixed(1);
    addResult('Repeat Visit Performance', 'PASS',
      `Load: ${repeatNavTiming.loadEvent.toFixed(0)}ms (first visit: ${navTiming.loadEvent.toFixed(0)}ms, ${improvement}% ${parseFloat(improvement) >= 0 ? 'faster' : 'slower'})`,
      { firstVisitLoad: navTiming.loadEvent, repeatVisitLoad: repeatNavTiming.loadEvent, improvement });
  }

  await page2.close();

  // ============================================================
  // 13. JavaScript Execution Time
  // ============================================================
  console.log('[perf] === Test 13: JavaScript Execution ===');
  const jsMetrics = await page.evaluate(() => {
    const scripts = performance.getEntriesByType('resource').filter(r => r.initiatorType === 'script');
    const totalJsSize = scripts.reduce((s, r) => s + (r.transferSize || 0), 0);
    const totalJsDuration = scripts.reduce((s, r) => s + r.duration, 0);
    return {
      scriptCount: scripts.length,
      totalJsSize,
      totalJsDuration,
      scripts: scripts.map(s => ({
        name: s.name.split('/').pop().split('?')[0],
        size: s.transferSize,
        duration: s.duration
      })).sort((a, b) => b.duration - a.duration).slice(0, 5)
    };
  });

  results.metrics.javascript = jsMetrics;

  const jsSizeKB = (jsMetrics.totalJsSize / 1024).toFixed(1);
  addResult('JavaScript Bundle Size', jsMetrics.totalJsSize < 300 * 1024 ? 'PASS' : jsMetrics.totalJsSize < 1024 * 1024 ? 'WARN' : 'FAIL',
    `${jsSizeKB}KB total JS across ${jsMetrics.scriptCount} script(s) (threshold: <300KB good, <1MB acceptable)`, jsMetrics);

  // ============================================================
  // 14. CSS Analysis
  // ============================================================
  console.log('[perf] === Test 14: CSS Analysis ===');
  const cssMetrics = await page.evaluate(() => {
    const stylesheets = performance.getEntriesByType('resource').filter(r =>
      r.initiatorType === 'link' || r.initiatorType === 'css' || r.name.endsWith('.css')
    );
    const totalCssSize = stylesheets.reduce((s, r) => s + (r.transferSize || 0), 0);
    const inlineStyles = document.querySelectorAll('style').length;

    return {
      externalCount: stylesheets.length,
      inlineCount: inlineStyles,
      totalCssSize,
      stylesheets: stylesheets.map(s => ({
        name: s.name.split('/').pop().split('?')[0],
        size: s.transferSize,
        duration: s.duration
      }))
    };
  });

  results.metrics.css = cssMetrics;

  const cssSizeKB = (cssMetrics.totalCssSize / 1024).toFixed(1);
  addResult('CSS Bundle Size', cssMetrics.totalCssSize < 100 * 1024 ? 'PASS' : cssMetrics.totalCssSize < 500 * 1024 ? 'WARN' : 'FAIL',
    `${cssSizeKB}KB total CSS, ${cssMetrics.externalCount} external + ${cssMetrics.inlineCount} inline stylesheet(s)`, cssMetrics);

  // ============================================================
  // 15. Compression Check
  // ============================================================
  console.log('[perf] === Test 15: Compression ===');
  const compressionCheck = await page.evaluate(() => {
    const entries = performance.getEntriesByType('resource');
    let compressedCount = 0;
    let uncompressedCount = 0;
    for (const r of entries) {
      if (r.encodedBodySize > 0 && r.decodedBodySize > 0) {
        if (r.encodedBodySize < r.decodedBodySize * 0.9) {
          compressedCount++;
        } else {
          uncompressedCount++;
        }
      }
    }
    return { compressedCount, uncompressedCount };
  });

  results.metrics.compression = compressionCheck;
  const compressionRate = compressionCheck.compressedCount + compressionCheck.uncompressedCount > 0
    ? ((compressionCheck.compressedCount / (compressionCheck.compressedCount + compressionCheck.uncompressedCount)) * 100).toFixed(0)
    : 'N/A';

  addResult('Resource Compression', compressionCheck.uncompressedCount < 5 ? 'PASS' : 'WARN',
    `${compressionCheck.compressedCount} compressed, ${compressionCheck.uncompressedCount} uncompressed (${compressionRate}% compression rate)`, compressionCheck);

  // ============================================================
  // 16. Security Headers (via meta tags)
  // ============================================================
  console.log('[perf] === Test 16: Performance-Related Headers ===');
  const metaCheck = await page.evaluate(() => {
    const metas = {};
    document.querySelectorAll('meta').forEach(m => {
      const name = m.getAttribute('name') || m.getAttribute('http-equiv') || '';
      if (name) metas[name] = m.content;
    });
    const preloads = document.querySelectorAll('link[rel="preload"], link[rel="preconnect"], link[rel="dns-prefetch"]');
    const hints = Array.from(preloads).map(l => ({ rel: l.rel, href: l.href.split('/').pop() || l.href }));
    return { metas, resourceHints: hints };
  });

  results.metrics.resourceHints = metaCheck.resourceHints;
  addResult('Resource Hints', metaCheck.resourceHints.length > 0 ? 'PASS' : 'WARN',
    `${metaCheck.resourceHints.length} resource hint(s) found (preload/preconnect/dns-prefetch)`,
    { hints: metaCheck.resourceHints });

  // ============================================================
  // 17. Full-page screenshot at end
  // ============================================================
  await page.screenshot({
    path: path.join(OUTPUT_DIR, '03-final-state.png'),
    fullPage: true
  });

  // ============================================================
  // Cleanup
  // ============================================================
  await browser.close();

  // ============================================================
  // Generate report.md
  // ============================================================
  console.log('[perf] Generating report...');

  let md = `# Performance Test Report\n\n`;
  md += `**URL:** ${results.url}\n`;
  md += `**Date:** ${results.timestamp}\n`;
  md += `**Tool:** Playwright Performance Test Suite\n\n`;

  md += `## Summary\n\n`;
  md += `| Metric | Count |\n|--------|-------|\n`;
  md += `| Passed | ${results.summary.passed} |\n`;
  md += `| Failed | ${results.summary.failed} |\n`;
  md += `| Warnings | ${results.summary.warnings} |\n`;
  md += `| **Total Tests** | **${results.tests.length}** |\n\n`;

  // Key Metrics Table
  md += `## Key Performance Metrics\n\n`;
  md += `| Metric | Value | Status |\n|--------|-------|--------|\n`;
  if (navTiming) {
    md += `| TTFB | ${navTiming.ttfb.toFixed(0)}ms | ${navTiming.ttfb < 800 ? 'Good' : navTiming.ttfb < 1800 ? 'Needs Work' : 'Poor'} |\n`;
    md += `| DOM Content Loaded | ${navTiming.domContentLoaded.toFixed(0)}ms | ${navTiming.domContentLoaded < 2000 ? 'Good' : navTiming.domContentLoaded < 4000 ? 'Needs Work' : 'Poor'} |\n`;
    md += `| Load Event | ${navTiming.loadEvent.toFixed(0)}ms | ${navTiming.loadEvent < 3000 ? 'Good' : navTiming.loadEvent < 6000 ? 'Needs Work' : 'Poor'} |\n`;
  }
  if (lcp !== null) {
    md += `| LCP | ${lcp.toFixed(0)}ms | ${lcp < 2500 ? 'Good' : lcp < 4000 ? 'Needs Work' : 'Poor'} |\n`;
  }
  if (cls !== null) {
    md += `| CLS | ${cls.toFixed(4)} | ${cls < 0.1 ? 'Good' : cls < 0.25 ? 'Needs Work' : 'Poor'} |\n`;
  }
  md += `| Total Resources | ${resources.summary.totalCount} | ${resources.summary.totalCount < 50 ? 'Good' : resources.summary.totalCount < 100 ? 'OK' : 'Heavy'} |\n`;
  md += `| Page Weight | ${totalSizeMB}MB | ${totalBytes < 2 * 1024 * 1024 ? 'Good' : totalBytes < 5 * 1024 * 1024 ? 'Needs Work' : 'Poor'} |\n`;
  md += `| DOM Elements | ${domStats.totalElements} | ${domStats.totalElements < 1500 ? 'Good' : domStats.totalElements < 3000 ? 'OK' : 'Heavy'} |\n`;
  md += `| JS Bundle | ${jsSizeKB}KB | ${jsMetrics.totalJsSize < 300 * 1024 ? 'Good' : 'Needs Work'} |\n`;
  md += `| CSS Bundle | ${cssSizeKB}KB | ${cssMetrics.totalCssSize < 100 * 1024 ? 'Good' : 'Needs Work'} |\n`;
  md += `\n`;

  // Resource breakdown
  md += `## Resource Breakdown\n\n`;
  md += `| Type | Count | Size |\n|------|-------|------|\n`;
  for (const [type, data] of Object.entries(resources.summary.byType)) {
    md += `| ${type} | ${data.count} | ${(data.totalSize / 1024).toFixed(1)}KB |\n`;
  }
  md += `| **Total** | **${resources.summary.totalCount}** | **${totalSizeKB}KB** |\n\n`;

  // Slowest resources
  md += `## Slowest Resources\n\n`;
  md += `| Resource | Duration | Size |\n|----------|----------|------|\n`;
  for (const r of resources.slowest.slice(0, 10)) {
    md += `| ${r.name || '(unknown)'} | ${r.duration.toFixed(0)}ms | ${((r.size || 0) / 1024).toFixed(1)}KB |\n`;
  }
  md += `\n`;

  // Third-party breakdown
  if (Object.keys(thirdPartyAnalysis.thirdPartyByHost).length > 0) {
    md += `## Third-Party Domains\n\n`;
    md += `| Domain | Requests | Size | Duration |\n|--------|----------|------|----------|\n`;
    for (const [host, data] of Object.entries(thirdPartyAnalysis.thirdPartyByHost)) {
      md += `| ${host} | ${data.count} | ${(data.totalSize / 1024).toFixed(1)}KB | ${data.totalDuration.toFixed(0)}ms |\n`;
    }
    md += `\n`;
  }

  // All test results
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failures\n\n`;
    for (const t of failures) {
      md += `### ${t.name}\n`;
      md += `**Status:** FAIL\n`;
      md += `**Details:** ${t.details}\n\n`;
    }
  }

  const warnings = results.tests.filter(t => t.status === 'WARN');
  if (warnings.length > 0) {
    md += `## Warnings\n\n`;
    for (const t of warnings) {
      md += `### ${t.name}\n`;
      md += `**Status:** WARN\n`;
      md += `**Details:** ${t.details}\n\n`;
    }
  }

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
  md += `| 01-initial-load.png | Initial page load (desktop 1280x720) |\n`;
  md += `| 02-mobile-view.png | Mobile viewport (375x812) |\n`;
  md += `| 03-final-state.png | Final page state |\n\n`;

  md += `## Artifacts\n\n`;
  md += `- \`resource-waterfall.json\` -- Top 10 slowest resources\n`;
  md += `- \`accessibility-snapshot.txt\` -- Playwright accessibility tree\n`;
  md += `- \`results.json\` -- Full raw test results with all metrics\n`;

  fs.writeFileSync(path.join(OUTPUT_DIR, 'report.md'), md);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));

  console.log(`\n[perf] ========================================`);
  console.log(`[perf] RESULTS: ${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.warnings} warnings`);
  console.log(`[perf] Report: test-results/test-perf/report.md`);
  console.log(`[perf] ========================================`);
})();
