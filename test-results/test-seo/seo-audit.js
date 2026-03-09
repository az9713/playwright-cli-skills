const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname);

async function runSEOAudit() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  const results = {
    url: 'https://www.wikipedia.org',
    timestamp: new Date().toISOString(),
    tests: {}
  };

  // Navigate
  console.log('Navigating to https://www.wikipedia.org ...');
  const response = await page.goto('https://www.wikipedia.org', { waitUntil: 'networkidle' });
  results.httpStatus = response.status();
  results.httpHeaders = response.headers();

  // Screenshot - homepage
  await page.screenshot({ path: path.join(OUTPUT_DIR, 'homepage.png'), fullPage: true });
  console.log('Screenshot saved: homepage.png');

  // ==================== SEO TESTS ====================

  // TEST 1: Title Tag
  const title = await page.title();
  results.tests.titleTag = {
    name: 'Title Tag',
    value: title,
    length: title.length,
    pass: title.length > 0 && title.length <= 60,
    details: title.length === 0 ? 'MISSING title tag' : (title.length > 60 ? `Title too long (${title.length} chars, recommended <= 60)` : 'Good length')
  };

  // TEST 2: Meta Description
  const metaDesc = await page.evaluate(() => document.querySelector('meta[name="description"]')?.content || null);
  results.tests.metaDescription = {
    name: 'Meta Description',
    value: metaDesc,
    length: metaDesc ? metaDesc.length : 0,
    pass: metaDesc !== null && metaDesc.length > 0 && metaDesc.length <= 160,
    details: !metaDesc ? 'MISSING meta description' : (metaDesc.length > 160 ? `Too long (${metaDesc.length} chars)` : 'Good length')
  };

  // TEST 3: Meta Viewport
  const viewport = await page.evaluate(() => document.querySelector('meta[name="viewport"]')?.content || null);
  results.tests.metaViewport = {
    name: 'Meta Viewport',
    value: viewport,
    pass: viewport !== null,
    details: viewport ? 'Present' : 'MISSING - required for mobile responsiveness'
  };

  // TEST 4: Charset
  const charset = await page.evaluate(() => {
    const meta = document.querySelector('meta[charset]');
    if (meta) return meta.getAttribute('charset');
    const httpEquiv = document.querySelector('meta[http-equiv="Content-Type"]');
    if (httpEquiv) return httpEquiv.content;
    return null;
  });
  results.tests.charset = {
    name: 'Character Encoding',
    value: charset,
    pass: charset !== null,
    details: charset ? `Set to: ${charset}` : 'MISSING charset declaration'
  };

  // TEST 5: Language Attribute
  const lang = await page.evaluate(() => document.documentElement.lang || null);
  results.tests.langAttribute = {
    name: 'HTML lang Attribute',
    value: lang,
    pass: lang !== null && lang.length > 0,
    details: lang ? `Set to: ${lang}` : 'MISSING - important for accessibility and SEO'
  };

  // TEST 6: Canonical URL
  const canonical = await page.evaluate(() => document.querySelector('link[rel="canonical"]')?.href || null);
  results.tests.canonical = {
    name: 'Canonical URL',
    value: canonical,
    pass: canonical !== null,
    details: canonical ? `Set to: ${canonical}` : 'MISSING canonical URL'
  };

  // TEST 7: Heading Structure
  const headings = await page.evaluate(() => {
    const result = {};
    for (let i = 1; i <= 6; i++) {
      const els = document.querySelectorAll(`h${i}`);
      result[`h${i}`] = {
        count: els.length,
        texts: Array.from(els).map(e => e.textContent.trim()).slice(0, 5)
      };
    }
    return result;
  });
  results.tests.headingStructure = {
    name: 'Heading Structure',
    value: headings,
    pass: headings.h1.count === 1,
    details: headings.h1.count === 0 ? 'MISSING H1 tag' : (headings.h1.count > 1 ? `Multiple H1 tags found (${headings.h1.count})` : 'Single H1 tag present')
  };

  // TEST 8: Open Graph Tags
  const ogTags = await page.evaluate(() => {
    const tags = {};
    document.querySelectorAll('meta[property^="og:"]').forEach(m => {
      tags[m.getAttribute('property')] = m.content;
    });
    return tags;
  });
  const ogRequired = ['og:title', 'og:description', 'og:image', 'og:url', 'og:type'];
  const ogMissing = ogRequired.filter(k => !ogTags[k]);
  results.tests.openGraph = {
    name: 'Open Graph Tags',
    value: ogTags,
    pass: ogMissing.length === 0,
    details: ogMissing.length === 0 ? 'All required OG tags present' : `Missing: ${ogMissing.join(', ')}`
  };

  // TEST 9: Twitter Card Tags
  const twitterTags = await page.evaluate(() => {
    const tags = {};
    document.querySelectorAll('meta[name^="twitter:"]').forEach(m => {
      tags[m.getAttribute('name')] = m.content;
    });
    return tags;
  });
  const twRequired = ['twitter:card', 'twitter:title', 'twitter:description'];
  const twMissing = twRequired.filter(k => !twitterTags[k]);
  results.tests.twitterCard = {
    name: 'Twitter Card Tags',
    value: twitterTags,
    pass: twMissing.length === 0,
    details: twMissing.length === 0 ? 'All required Twitter tags present' : `Missing: ${twMissing.join(', ')}`
  };

  // TEST 10: Robots Meta
  const robotsMeta = await page.evaluate(() => document.querySelector('meta[name="robots"]')?.content || null);
  results.tests.robotsMeta = {
    name: 'Robots Meta Tag',
    value: robotsMeta,
    pass: true, // Not having a robots meta is fine (defaults to index,follow)
    details: robotsMeta ? `Set to: ${robotsMeta}` : 'Not set (defaults to index, follow)'
  };

  // TEST 11: Images Alt Text
  const imageAudit = await page.evaluate(() => {
    const imgs = document.querySelectorAll('img');
    const total = imgs.length;
    let withAlt = 0;
    let withoutAlt = 0;
    let emptyAlt = 0;
    const missingExamples = [];
    imgs.forEach(img => {
      if (img.hasAttribute('alt')) {
        if (img.alt.trim() === '') emptyAlt++;
        else withAlt++;
      } else {
        withoutAlt++;
        if (missingExamples.length < 5) missingExamples.push(img.src?.substring(0, 100));
      }
    });
    return { total, withAlt, withoutAlt, emptyAlt, missingExamples };
  });
  results.tests.imageAltText = {
    name: 'Image Alt Text',
    value: imageAudit,
    pass: imageAudit.withoutAlt === 0,
    details: imageAudit.withoutAlt === 0 ? 'All images have alt attributes' : `${imageAudit.withoutAlt} images missing alt text`
  };

  // TEST 12: Links Audit
  const linksAudit = await page.evaluate(() => {
    const links = document.querySelectorAll('a[href]');
    let internal = 0, external = 0, nofollow = 0, noText = 0;
    const brokenExamples = [];
    links.forEach(a => {
      const href = a.href;
      if (href.includes('wikipedia.org') || href.startsWith('/') || href.startsWith('#')) internal++;
      else external++;
      if (a.rel && a.rel.includes('nofollow')) nofollow++;
      if (!a.textContent.trim() && !a.querySelector('img') && !a.getAttribute('aria-label')) {
        if (brokenExamples.length < 5) brokenExamples.push(href?.substring(0, 100));
        noText++;
      }
    });
    return { total: links.length, internal, external, nofollow, noText, brokenExamples };
  });
  results.tests.linksAudit = {
    name: 'Links Audit',
    value: linksAudit,
    pass: linksAudit.noText === 0,
    details: `${linksAudit.total} links (${linksAudit.internal} internal, ${linksAudit.external} external). ${linksAudit.noText} links without text.`
  };

  // TEST 13: Hreflang Tags
  const hreflang = await page.evaluate(() => {
    const tags = document.querySelectorAll('link[hreflang]');
    return Array.from(tags).map(t => ({ lang: t.hreflang, href: t.href })).slice(0, 20);
  });
  results.tests.hreflang = {
    name: 'Hreflang Tags',
    value: hreflang,
    count: hreflang.length,
    pass: true, // Informational
    details: hreflang.length > 0 ? `${hreflang.length} hreflang tags found` : 'No hreflang tags (may be OK for homepage portal)'
  };

  // TEST 14: Structured Data (JSON-LD)
  const structuredData = await page.evaluate(() => {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    return Array.from(scripts).map(s => {
      try { return JSON.parse(s.textContent); } catch { return s.textContent.substring(0, 200); }
    });
  });
  results.tests.structuredData = {
    name: 'Structured Data (JSON-LD)',
    value: structuredData,
    pass: structuredData.length > 0,
    details: structuredData.length > 0 ? `${structuredData.length} JSON-LD block(s) found` : 'No structured data found'
  };

  // TEST 15: Favicon
  const favicon = await page.evaluate(() => {
    const icon = document.querySelector('link[rel="icon"], link[rel="shortcut icon"]');
    return icon ? icon.href : null;
  });
  results.tests.favicon = {
    name: 'Favicon',
    value: favicon,
    pass: favicon !== null,
    details: favicon ? 'Favicon found' : 'MISSING favicon'
  };

  // TEST 16: HTTPS
  results.tests.https = {
    name: 'HTTPS',
    value: page.url().startsWith('https'),
    pass: page.url().startsWith('https'),
    details: page.url().startsWith('https') ? 'Page served over HTTPS' : 'NOT using HTTPS'
  };

  // TEST 17: Page Load Performance
  const perfMetrics = await page.evaluate(() => {
    const perf = performance.getEntriesByType('navigation')[0];
    if (!perf) return null;
    return {
      domContentLoaded: Math.round(perf.domContentLoadedEventEnd - perf.startTime),
      loadComplete: Math.round(perf.loadEventEnd - perf.startTime),
      ttfb: Math.round(perf.responseStart - perf.startTime),
      domInteractive: Math.round(perf.domInteractive - perf.startTime),
      transferSize: perf.transferSize,
      encodedBodySize: perf.encodedBodySize,
      decodedBodySize: perf.decodedBodySize
    };
  });
  results.tests.performance = {
    name: 'Page Load Performance',
    value: perfMetrics,
    pass: perfMetrics && perfMetrics.domContentLoaded < 3000,
    details: perfMetrics ? `TTFB: ${perfMetrics.ttfb}ms, DOM Content Loaded: ${perfMetrics.domContentLoaded}ms, Full Load: ${perfMetrics.loadComplete}ms` : 'Could not measure'
  };

  // TEST 18: Resource Hints (preconnect, dns-prefetch)
  const resourceHints = await page.evaluate(() => {
    const preconnect = Array.from(document.querySelectorAll('link[rel="preconnect"]')).map(l => l.href);
    const dnsPrefetch = Array.from(document.querySelectorAll('link[rel="dns-prefetch"]')).map(l => l.href);
    const preload = Array.from(document.querySelectorAll('link[rel="preload"]')).map(l => ({ href: l.href, as: l.as }));
    return { preconnect, dnsPrefetch, preload };
  });
  results.tests.resourceHints = {
    name: 'Resource Hints',
    value: resourceHints,
    pass: true,
    details: `Preconnect: ${resourceHints.preconnect.length}, DNS-Prefetch: ${resourceHints.dnsPrefetch.length}, Preload: ${resourceHints.preload.length}`
  };

  // TEST 19: Mobile Responsiveness Check
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, 'mobile-view.png'), fullPage: true });
  console.log('Screenshot saved: mobile-view.png');

  const mobileOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth;
  });
  results.tests.mobileResponsive = {
    name: 'Mobile Responsiveness',
    value: { hasHorizontalOverflow: mobileOverflow },
    pass: !mobileOverflow,
    details: mobileOverflow ? 'Page has horizontal overflow on mobile' : 'No horizontal overflow on mobile viewport'
  };

  // Reset viewport
  await page.setViewportSize({ width: 1280, height: 720 });

  // TEST 20: Content-Security-Policy and Security Headers
  const secHeaders = {};
  const importantHeaders = ['content-security-policy', 'x-frame-options', 'x-content-type-options', 'strict-transport-security', 'x-xss-protection', 'referrer-policy'];
  const respHeaders = response.headers();
  for (const h of importantHeaders) {
    secHeaders[h] = respHeaders[h] || 'NOT SET';
  }
  results.tests.securityHeaders = {
    name: 'Security Headers (SEO-relevant)',
    value: secHeaders,
    pass: !!respHeaders['strict-transport-security'],
    details: `HSTS: ${respHeaders['strict-transport-security'] ? 'Yes' : 'No'}, X-Frame-Options: ${respHeaders['x-frame-options'] || 'Not set'}`
  };

  // TEST 21: Check for robots.txt
  const robotsPage = await context.newPage();
  let robotsTxt = null;
  try {
    const robotsResp = await robotsPage.goto('https://www.wikipedia.org/robots.txt', { timeout: 10000 });
    if (robotsResp.status() === 200) {
      robotsTxt = await robotsResp.text();
    }
  } catch (e) {}
  await robotsPage.close();
  results.tests.robotsTxt = {
    name: 'robots.txt',
    value: robotsTxt ? robotsTxt.substring(0, 500) : null,
    pass: robotsTxt !== null,
    details: robotsTxt ? 'robots.txt found and accessible' : 'robots.txt not found or inaccessible'
  };

  // TEST 22: Check for sitemap
  const sitemapPage = await context.newPage();
  let sitemapFound = false;
  try {
    const smResp = await sitemapPage.goto('https://www.wikipedia.org/sitemap.xml', { timeout: 10000 });
    sitemapFound = smResp.status() === 200;
  } catch (e) {}
  await sitemapPage.close();

  // Also check robots.txt for sitemap reference
  const sitemapInRobots = robotsTxt ? robotsTxt.toLowerCase().includes('sitemap') : false;
  results.tests.sitemap = {
    name: 'Sitemap',
    value: { sitemapXmlFound: sitemapFound, referencedInRobots: sitemapInRobots },
    pass: sitemapFound || sitemapInRobots,
    details: sitemapFound ? 'sitemap.xml found' : (sitemapInRobots ? 'Sitemap referenced in robots.txt' : 'No sitemap found')
  };

  // TEST 23: DOCTYPE
  const doctype = await page.evaluate(() => {
    const dt = document.doctype;
    if (!dt) return null;
    return dt.name + (dt.publicId ? ` PUBLIC "${dt.publicId}"` : '') + (dt.systemId ? ` "${dt.systemId}"` : '');
  });
  results.tests.doctype = {
    name: 'DOCTYPE',
    value: doctype,
    pass: doctype !== null,
    details: doctype ? `DOCTYPE: ${doctype}` : 'MISSING DOCTYPE'
  };

  // TEST 24: URL structure
  results.tests.urlStructure = {
    name: 'URL Structure',
    value: page.url(),
    pass: !page.url().includes('?') || page.url().split('?')[1].length < 100,
    details: 'Clean URL without excessive parameters'
  };

  // Save raw JSON results
  fs.writeFileSync(path.join(OUTPUT_DIR, 'seo-results.json'), JSON.stringify(results, null, 2));
  console.log('Results saved: seo-results.json');

  // Generate summary
  const testEntries = Object.values(results.tests);
  const passed = testEntries.filter(t => t.pass).length;
  const failed = testEntries.filter(t => !t.pass).length;
  const total = testEntries.length;

  console.log(`\n===== SEO AUDIT SUMMARY =====`);
  console.log(`URL: ${results.url}`);
  console.log(`Total Tests: ${total}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Score: ${Math.round((passed / total) * 100)}%`);
  console.log(`=============================\n`);

  for (const [key, test] of Object.entries(results.tests)) {
    const icon = test.pass ? 'PASS' : 'FAIL';
    console.log(`[${icon}] ${test.name}: ${test.details}`);
  }

  await browser.close();
  return results;
}

runSEOAudit().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
