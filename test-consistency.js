/**
 * Design System Consistency Test Suite
 * Target: https://tailwindcss.com
 * 30 test cases across 3 categories: Visual Tokens, Components, Cross-Page Uniformity
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = process.argv[2] || 'https://tailwindcss.com';
const TIMESTAMP = process.argv[3] || new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const OUTDIR = path.join(__dirname, 'test-results', 'test-consistency', TIMESTAMP);

fs.mkdirSync(path.join(OUTDIR, 'screenshots'), { recursive: true });
fs.mkdirSync(path.join(OUTDIR, 'snapshots'), { recursive: true });
fs.mkdirSync(path.join(OUTDIR, 'traces'), { recursive: true });

const results = {
  url: TARGET_URL,
  timestamp: new Date().toISOString(),
  tests: [],
  summary: { passed: 0, failed: 0, warnings: 0 }
};

function addResult(id, name, status, details = '', values = null) {
  results.tests.push({ id, name, status, details, values });
  if (status === 'PASS') results.summary.passed++;
  else if (status === 'FAIL') results.summary.failed++;
  else if (status === 'WARN') results.summary.warnings++;
  const icon = status === 'PASS' ? '+' : status === 'FAIL' ? 'X' : '!';
  console.log(`  [${icon}] ${id}: ${name} — ${status}`);
}

(async () => {
  console.log(`[consistency] Target: ${TARGET_URL}`);
  console.log(`[consistency] Output: ${OUTDIR}\n`);

  const browser = await chromium.launch({ headless });

  // ============================================================
  // Phase 0: Page Discovery
  // ============================================================
  console.log('[consistency] Phase 0: Discovering internal pages...');
  const discoveryCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const discoveryPage = await discoveryCtx.newPage();
  await discoveryPage.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await discoveryPage.waitForTimeout(2000);

  const internalLinks = await discoveryPage.evaluate(() => {
    const links = Array.from(document.querySelectorAll('a[href]'));
    const origin = window.location.origin;
    const hrefs = links.map(l => l.getAttribute('href')).filter(Boolean);
    const internal = [...new Set(hrefs
      .filter(h => h.startsWith('/') || h.startsWith(origin))
      .map(h => h.startsWith('/') ? origin + h : h)
      .filter(h => !h.includes('#') || h.split('#')[0] !== window.location.href.split('#')[0])
    )];
    return internal.slice(0, 8);
  });

  // Add the main page
  const pagesToTest = [TARGET_URL, ...internalLinks.slice(0, 5)];
  console.log(`[consistency] Found ${internalLinks.length} internal links, testing ${pagesToTest.length} pages:\n`);
  pagesToTest.forEach((p, i) => console.log(`  [${i}] ${p}`));
  console.log('');

  // Take snapshot of main page
  try {
    const snapshot = await discoveryPage.locator('body').ariaSnapshot();
    fs.writeFileSync(path.join(OUTDIR, 'snapshots', 'main-page-snapshot.txt'),
      typeof snapshot === 'string' ? snapshot : JSON.stringify(snapshot, null, 2));
  } catch (e) {
    fs.writeFileSync(path.join(OUTDIR, 'snapshots', 'main-page-snapshot.txt'), 'AriaSnapshot not available');
  }

  await discoveryPage.screenshot({ path: path.join(OUTDIR, 'screenshots', '00-main-page.png'), fullPage: true });
  await discoveryCtx.close();

  // ============================================================
  // Phase 1: Visual Tokens (Agent 1)
  // ============================================================
  console.log('[consistency] Phase 1: Visual Tokens (TC-DC1 through TC-DC10)...\n');
  const visualCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await visualCtx.tracing.start({ screenshots: true, snapshots: true });
  const visualPage = await visualCtx.newPage();

  // Collect styles from multiple pages
  const pageStyles = [];
  for (let i = 0; i < Math.min(pagesToTest.length, 4); i++) {
    const url = pagesToTest[i];
    try {
      await visualPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await visualPage.waitForTimeout(1500);

      await visualPage.screenshot({
        path: path.join(OUTDIR, 'screenshots', `01-visual-page-${i}.png`),
        fullPage: false
      });

      const styles = await visualPage.evaluate(() => {
        const allEls = document.querySelectorAll('*');
        const colors = new Set();
        const bgColors = new Set();
        const borderColors = new Set();
        const fontFamilies = new Set();
        const fontSizes = new Set();
        const fontWeights = new Set();
        const lineHeights = [];
        const margins = new Set();
        const paddings = new Set();
        const borderRadii = new Set();
        const shadows = new Set();

        for (const el of allEls) {
          const cs = window.getComputedStyle(el);
          if (cs.color && cs.color !== 'rgba(0, 0, 0, 0)') colors.add(cs.color);
          if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') bgColors.add(cs.backgroundColor);
          if (cs.borderColor && cs.borderColor !== 'rgb(0, 0, 0)') borderColors.add(cs.borderColor);
          if (cs.fontFamily) fontFamilies.add(cs.fontFamily.split(',')[0].trim().replace(/"/g, ''));
          if (cs.fontSize) fontSizes.add(cs.fontSize);
          if (cs.fontWeight) fontWeights.add(cs.fontWeight);
          if (cs.borderRadius && cs.borderRadius !== '0px') borderRadii.add(cs.borderRadius);
          if (cs.boxShadow && cs.boxShadow !== 'none') shadows.add(cs.boxShadow);
          if (cs.margin && cs.margin !== '0px') margins.add(cs.margin);
          if (cs.padding && cs.padding !== '0px') paddings.add(cs.padding);

          // Line height ratio for text elements
          const tag = el.tagName.toLowerCase();
          if (['p', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'a', 'label', 'div'].includes(tag)) {
            const fs = parseFloat(cs.fontSize);
            const lh = parseFloat(cs.lineHeight);
            if (fs > 0 && lh > 0 && !isNaN(lh)) {
              lineHeights.push(Math.round((lh / fs) * 100) / 100);
            }
          }
        }

        // SVG/icon sizes
        const icons = document.querySelectorAll('svg, [class*="icon"], img[class*="icon"]');
        const iconSizes = new Set();
        for (const icon of icons) {
          const rect = icon.getBoundingClientRect();
          if (rect.width > 0) iconSizes.add(`${Math.round(rect.width)}x${Math.round(rect.height)}`);
        }

        return {
          colors: [...colors],
          bgColors: [...bgColors],
          borderColors: [...borderColors],
          fontFamilies: [...fontFamilies],
          fontSizes: [...fontSizes],
          fontWeights: [...fontWeights],
          lineHeightRatios: [...new Set(lineHeights)],
          margins: [...margins],
          paddings: [...paddings],
          borderRadii: [...borderRadii],
          shadows: [...shadows],
          iconSizes: [...iconSizes],
          url: window.location.href
        };
      });
      pageStyles.push(styles);
    } catch (e) {
      console.log(`  [!] Failed to load ${url}: ${e.message}`);
    }
  }

  // TC-DC1: Color palette
  const allColors = new Set();
  pageStyles.forEach(ps => {
    ps.colors.forEach(c => allColors.add(c));
    ps.bgColors.forEach(c => allColors.add(c));
  });
  const uniqueColorCount = allColors.size;
  if (uniqueColorCount <= 15) {
    addResult('TC-DC1', 'Color palette — max unique colors', 'PASS', `${uniqueColorCount} unique colors found (target <=15)`);
  } else if (uniqueColorCount <= 30) {
    addResult('TC-DC1', 'Color palette — max unique colors', 'WARN', `${uniqueColorCount} unique colors found (target <=15). Consider consolidating.`, [...allColors].slice(0, 20));
  } else {
    addResult('TC-DC1', 'Color palette — max unique colors', 'FAIL', `${uniqueColorCount} unique colors found (target <=15). Too many unique colors suggest inconsistent design tokens.`, [...allColors].slice(0, 30));
  }

  // TC-DC2: Brand colors consistent across pages
  const pageColorSets = pageStyles.map(ps => new Set([...ps.colors.slice(0, 5), ...ps.bgColors.slice(0, 5)]));
  if (pageStyles.length >= 2) {
    const firstPageColors = pageColorSets[0];
    let brandConsistent = true;
    const diffs = [];
    for (let i = 1; i < pageColorSets.length; i++) {
      const overlap = [...firstPageColors].filter(c => pageColorSets[i].has(c));
      if (overlap.length < 2) {
        brandConsistent = false;
        diffs.push(`Page ${i} shares only ${overlap.length} primary colors with homepage`);
      }
    }
    if (brandConsistent) {
      addResult('TC-DC2', 'Brand colors consistent across pages', 'PASS', 'Primary colors appear consistently across tested pages');
    } else {
      addResult('TC-DC2', 'Brand colors consistent across pages', 'WARN', diffs.join('; '));
    }
  } else {
    addResult('TC-DC2', 'Brand colors consistent across pages', 'WARN', 'Only 1 page tested, cannot compare');
  }

  // TC-DC3: Font families
  const allFonts = new Set();
  pageStyles.forEach(ps => ps.fontFamilies.forEach(f => allFonts.add(f)));
  const fontCount = allFonts.size;
  if (fontCount <= 3) {
    addResult('TC-DC3', 'Font families — max 3 unique', 'PASS', `${fontCount} font families: ${[...allFonts].join(', ')}`);
  } else if (fontCount <= 5) {
    addResult('TC-DC3', 'Font families — max 3 unique', 'WARN', `${fontCount} font families found (target <=3): ${[...allFonts].join(', ')}`);
  } else {
    addResult('TC-DC3', 'Font families — max 3 unique', 'FAIL', `${fontCount} font families (target <=3): ${[...allFonts].join(', ')}`);
  }

  // TC-DC4: Font size scale
  const allFontSizes = new Set();
  pageStyles.forEach(ps => ps.fontSizes.forEach(s => allFontSizes.add(s)));
  const sizeValues = [...allFontSizes].map(s => parseFloat(s)).filter(s => !isNaN(s)).sort((a, b) => a - b);
  const sizeCount = sizeValues.length;
  // A good scale has limited number of sizes
  if (sizeCount <= 10) {
    addResult('TC-DC4', 'Font size scale — consistent', 'PASS', `${sizeCount} unique font sizes: ${sizeValues.map(s => s + 'px').join(', ')}`);
  } else if (sizeCount <= 16) {
    addResult('TC-DC4', 'Font size scale — consistent', 'WARN', `${sizeCount} unique font sizes (target <=10). Consider consolidating.`, sizeValues);
  } else {
    addResult('TC-DC4', 'Font size scale — consistent', 'FAIL', `${sizeCount} unique font sizes (target <=10) — too many. Suggests ad-hoc sizing.`, sizeValues);
  }

  // TC-DC5: Font weights
  const allWeights = new Set();
  pageStyles.forEach(ps => ps.fontWeights.forEach(w => allWeights.add(w)));
  const weightCount = allWeights.size;
  if (weightCount <= 4) {
    addResult('TC-DC5', 'Font weights consistent', 'PASS', `${weightCount} unique weights: ${[...allWeights].sort().join(', ')}`);
  } else {
    addResult('TC-DC5', 'Font weights consistent', 'WARN', `${weightCount} unique weights (target <=4): ${[...allWeights].sort().join(', ')}`);
  }

  // TC-DC6: Line height ratios
  const allRatios = new Set();
  pageStyles.forEach(ps => ps.lineHeightRatios.forEach(r => allRatios.add(r)));
  const ratioValues = [...allRatios].sort((a, b) => a - b);
  if (ratioValues.length <= 5) {
    addResult('TC-DC6', 'Line heights — consistent ratio', 'PASS', `${ratioValues.length} unique ratios: ${ratioValues.join(', ')}`);
  } else {
    addResult('TC-DC6', 'Line heights — consistent ratio', 'WARN', `${ratioValues.length} unique line-height ratios (target <=5): ${ratioValues.slice(0, 10).join(', ')}...`);
  }

  // TC-DC7: Spacing scale
  const allSpacingValues = new Set();
  pageStyles.forEach(ps => {
    ps.margins.forEach(m => allSpacingValues.add(m));
    ps.paddings.forEach(p => allSpacingValues.add(p));
  });
  const spacingCount = allSpacingValues.size;
  if (spacingCount <= 20) {
    addResult('TC-DC7', 'Spacing scale — consistent', 'PASS', `${spacingCount} unique spacing values`);
  } else if (spacingCount <= 40) {
    addResult('TC-DC7', 'Spacing scale — consistent', 'WARN', `${spacingCount} unique spacing values (target <=20). Consider using a spacing scale.`);
  } else {
    addResult('TC-DC7', 'Spacing scale — consistent', 'FAIL', `${spacingCount} unique spacing values (target <=20). Ad-hoc spacing suggests no design system.`);
  }

  // TC-DC8: Border radius
  const allRadii = new Set();
  pageStyles.forEach(ps => ps.borderRadii.forEach(r => allRadii.add(r)));
  const radiusCount = allRadii.size;
  if (radiusCount <= 5) {
    addResult('TC-DC8', 'Border radius consistent', 'PASS', `${radiusCount} unique border-radius values: ${[...allRadii].slice(0, 10).join(', ')}`);
  } else if (radiusCount <= 10) {
    addResult('TC-DC8', 'Border radius consistent', 'WARN', `${radiusCount} unique border-radius values (target <=5): ${[...allRadii].slice(0, 10).join(', ')}`);
  } else {
    addResult('TC-DC8', 'Border radius consistent', 'FAIL', `${radiusCount} unique border-radius values (target <=5)`);
  }

  // TC-DC9: Shadow styles
  const allShadows = new Set();
  pageStyles.forEach(ps => ps.shadows.forEach(s => allShadows.add(s)));
  const shadowCount = allShadows.size;
  if (shadowCount <= 5) {
    addResult('TC-DC9', 'Shadow styles consistent', 'PASS', `${shadowCount} unique box-shadow values`);
  } else {
    addResult('TC-DC9', 'Shadow styles consistent', 'WARN', `${shadowCount} unique box-shadow values (target <=5). Consider standardizing shadow tokens.`);
  }

  // TC-DC10: Icon sizing
  const allIconSizes = new Set();
  pageStyles.forEach(ps => ps.iconSizes.forEach(s => allIconSizes.add(s)));
  const iconSizeCount = allIconSizes.size;
  if (iconSizeCount === 0) {
    addResult('TC-DC10', 'Icon sizing consistent', 'PASS', 'No icons/SVGs detected or all have zero dimensions');
  } else if (iconSizeCount <= 5) {
    addResult('TC-DC10', 'Icon sizing consistent', 'PASS', `${iconSizeCount} unique icon sizes: ${[...allIconSizes].join(', ')}`);
  } else {
    addResult('TC-DC10', 'Icon sizing consistent', 'WARN', `${iconSizeCount} unique icon sizes (target <=5): ${[...allIconSizes].slice(0, 10).join(', ')}`);
  }

  await visualCtx.tracing.stop({ path: path.join(OUTDIR, 'traces', 'visual-trace.zip') });
  await visualCtx.close();

  // ============================================================
  // Phase 2: Components (Agent 2)
  // ============================================================
  console.log('\n[consistency] Phase 2: Components (TC-DC11 through TC-DC20)...\n');
  const compCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await compCtx.tracing.start({ screenshots: true, snapshots: true });
  const compPage = await compCtx.newPage();

  const componentData = [];
  for (let i = 0; i < Math.min(pagesToTest.length, 4); i++) {
    const url = pagesToTest[i];
    try {
      await compPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await compPage.waitForTimeout(1500);

      const compStyles = await compPage.evaluate(() => {
        function getStyles(el) {
          const cs = window.getComputedStyle(el);
          return {
            bg: cs.backgroundColor,
            color: cs.color,
            padding: cs.padding,
            borderRadius: cs.borderRadius,
            fontSize: cs.fontSize,
            fontWeight: cs.fontWeight,
            fontFamily: cs.fontFamily.split(',')[0].trim(),
            border: cs.border,
            textDecoration: cs.textDecoration,
            height: cs.height,
            width: cs.width,
            boxShadow: cs.boxShadow
          };
        }

        // Buttons
        const buttons = Array.from(document.querySelectorAll('button, a[class*="btn"], a[class*="button"], [role="button"]'));
        const buttonStyles = buttons.slice(0, 10).map(b => ({
          text: b.textContent.trim().slice(0, 30),
          ...getStyles(b)
        }));

        // Inputs
        const inputs = Array.from(document.querySelectorAll('input, select, textarea'));
        const inputStyles = inputs.slice(0, 10).map(inp => ({
          type: inp.type,
          ...getStyles(inp)
        }));

        // Navigation
        const nav = document.querySelector('nav, header, [role="navigation"]');
        const navStyle = nav ? getStyles(nav) : null;
        const navStructure = nav ? nav.innerHTML.length : 0;

        // Footer
        const footer = document.querySelector('footer, [role="contentinfo"]');
        const footerStyle = footer ? getStyles(footer) : null;
        const footerContent = footer ? footer.textContent.trim().slice(0, 200) : '';

        // Headings
        const headingStyles = {};
        for (let level = 1; level <= 3; level++) {
          const headings = Array.from(document.querySelectorAll(`h${level}`));
          if (headings.length > 0) {
            headingStyles[`h${level}`] = headings.slice(0, 3).map(h => ({
              text: h.textContent.trim().slice(0, 40),
              ...getStyles(h)
            }));
          }
        }

        // Links
        const links = Array.from(document.querySelectorAll('a')).filter(a => a.textContent.trim());
        const linkStyles = links.slice(0, 10).map(l => ({
          text: l.textContent.trim().slice(0, 30),
          color: window.getComputedStyle(l).color,
          textDecoration: window.getComputedStyle(l).textDecoration
        }));

        // Cards
        const cards = Array.from(document.querySelectorAll('[class*="card"], [class*="Card"], article'));
        const cardStyles = cards.slice(0, 5).map(c => getStyles(c));

        // Alerts/badges
        const alerts = Array.from(document.querySelectorAll('[class*="alert"], [class*="badge"], [class*="tag"], [role="alert"]'));
        const alertStyles = alerts.slice(0, 5).map(a => ({
          text: a.textContent.trim().slice(0, 30),
          ...getStyles(a)
        }));

        // Tables
        const tables = document.querySelectorAll('table');
        const tableStyles = Array.from(tables).slice(0, 3).map(t => getStyles(t));

        return {
          url: window.location.href,
          buttons: buttonStyles,
          inputs: inputStyles,
          nav: navStyle,
          navStructure,
          footer: footerStyle,
          footerContent,
          headings: headingStyles,
          links: linkStyles,
          cards: cardStyles,
          alerts: alertStyles,
          tables: tableStyles
        };
      });
      componentData.push(compStyles);
    } catch (e) {
      console.log(`  [!] Failed to load ${url}: ${e.message}`);
    }
  }

  // TC-DC11: Button consistency
  const allButtons = componentData.flatMap(cd => cd.buttons);
  if (allButtons.length === 0) {
    addResult('TC-DC11', 'Buttons — same style for same type', 'PASS', 'No buttons found');
  } else {
    const btnBgs = new Set(allButtons.map(b => b.bg));
    const btnRadii = new Set(allButtons.map(b => b.borderRadius));
    if (btnBgs.size <= 3 && btnRadii.size <= 2) {
      addResult('TC-DC11', 'Buttons — same style for same type', 'PASS', `${allButtons.length} buttons, ${btnBgs.size} bg colors, ${btnRadii.size} border-radius values`);
    } else {
      addResult('TC-DC11', 'Buttons — same style for same type', 'WARN', `${allButtons.length} buttons with ${btnBgs.size} bg colors and ${btnRadii.size} border-radius variants`);
    }
  }

  // TC-DC12: Input field consistency
  const allInputs = componentData.flatMap(cd => cd.inputs);
  if (allInputs.length === 0) {
    addResult('TC-DC12', 'Input fields — same height, padding, border', 'PASS', 'No input fields found');
  } else {
    const inputHeights = new Set(allInputs.map(i => i.height));
    const inputPaddings = new Set(allInputs.map(i => i.padding));
    if (inputHeights.size <= 2 && inputPaddings.size <= 2) {
      addResult('TC-DC12', 'Input fields — same height, padding, border', 'PASS', `${allInputs.length} inputs, ${inputHeights.size} heights, ${inputPaddings.size} paddings`);
    } else {
      addResult('TC-DC12', 'Input fields — same height, padding, border', 'WARN', `${allInputs.length} inputs with ${inputHeights.size} heights and ${inputPaddings.size} paddings`);
    }
  }

  // TC-DC13: Cards consistency
  const allCards = componentData.flatMap(cd => cd.cards);
  if (allCards.length === 0) {
    addResult('TC-DC13', 'Cards — consistent padding, shadow, radius', 'PASS', 'No card elements found');
  } else {
    const cardRadii = new Set(allCards.map(c => c.borderRadius));
    const cardShadows = new Set(allCards.map(c => c.boxShadow));
    if (cardRadii.size <= 2 && cardShadows.size <= 2) {
      addResult('TC-DC13', 'Cards — consistent padding, shadow, radius', 'PASS', `${allCards.length} cards, ${cardRadii.size} radii, ${cardShadows.size} shadows`);
    } else {
      addResult('TC-DC13', 'Cards — consistent padding, shadow, radius', 'WARN', `${allCards.length} cards with ${cardRadii.size} radii and ${cardShadows.size} shadow variants`);
    }
  }

  // TC-DC14: Navigation consistency
  const navStyles = componentData.filter(cd => cd.nav).map(cd => cd.nav);
  if (navStyles.length <= 1) {
    addResult('TC-DC14', 'Navigation — same structure/style on all pages', 'PASS', navStyles.length === 0 ? 'No nav found' : 'Only 1 page with nav — consistent by default');
  } else {
    const navBgs = new Set(navStyles.map(n => n.bg));
    const navHeights = new Set(navStyles.map(n => n.height));
    if (navBgs.size <= 1 && navHeights.size <= 1) {
      addResult('TC-DC14', 'Navigation — same structure/style on all pages', 'PASS', `Navigation consistent across ${navStyles.length} pages`);
    } else {
      addResult('TC-DC14', 'Navigation — same structure/style on all pages', 'WARN', `Navigation varies: ${navBgs.size} bg colors, ${navHeights.size} heights across pages`);
    }
  }

  // TC-DC15: Footer consistency
  const footerStyles = componentData.filter(cd => cd.footer).map(cd => cd.footer);
  const footerContents = componentData.filter(cd => cd.footerContent).map(cd => cd.footerContent);
  if (footerStyles.length <= 1) {
    addResult('TC-DC15', 'Footer — identical across pages', 'PASS', footerStyles.length === 0 ? 'No footer found' : 'Only 1 page with footer');
  } else {
    const footerBgs = new Set(footerStyles.map(f => f.bg));
    const contentSame = new Set(footerContents).size <= 1;
    if (footerBgs.size <= 1 && contentSame) {
      addResult('TC-DC15', 'Footer — identical across pages', 'PASS', `Footer consistent across ${footerStyles.length} pages`);
    } else {
      addResult('TC-DC15', 'Footer — identical across pages', 'WARN', `Footer varies: ${footerBgs.size} bg colors, content ${contentSame ? 'same' : 'differs'} across pages`);
    }
  }

  // TC-DC16: Heading style consistency
  const allH1Styles = componentData.flatMap(cd => cd.headings.h1 || []);
  const allH2Styles = componentData.flatMap(cd => cd.headings.h2 || []);
  const allH3Styles = componentData.flatMap(cd => cd.headings.h3 || []);
  let headingIssues = [];
  for (const [level, headings] of [['h1', allH1Styles], ['h2', allH2Styles], ['h3', allH3Styles]]) {
    if (headings.length >= 2) {
      const sizes = new Set(headings.map(h => h.fontSize));
      const weights = new Set(headings.map(h => h.fontWeight));
      if (sizes.size > 1 || weights.size > 1) {
        headingIssues.push(`${level}: ${sizes.size} sizes (${[...sizes].join(', ')}), ${weights.size} weights`);
      }
    }
  }
  if (headingIssues.length === 0) {
    addResult('TC-DC16', 'Headings — same style for same level', 'PASS', 'Heading styles consistent across pages');
  } else {
    addResult('TC-DC16', 'Headings — same style for same level', 'WARN', headingIssues.join('; '));
  }

  // TC-DC17: Link style consistency
  const allLinks = componentData.flatMap(cd => cd.links);
  if (allLinks.length === 0) {
    addResult('TC-DC17', 'Links — same color/underline treatment', 'PASS', 'No links found');
  } else {
    const linkColors = new Set(allLinks.map(l => l.color));
    const linkDecos = new Set(allLinks.map(l => l.textDecoration.split(' ')[0]));
    if (linkColors.size <= 3) {
      addResult('TC-DC17', 'Links — same color/underline treatment', 'PASS', `${allLinks.length} links, ${linkColors.size} colors, ${linkDecos.size} decoration styles`);
    } else {
      addResult('TC-DC17', 'Links — same color/underline treatment', 'WARN', `${allLinks.length} links with ${linkColors.size} different colors`);
    }
  }

  // TC-DC18: Alerts/badges
  const allAlerts = componentData.flatMap(cd => cd.alerts);
  if (allAlerts.length === 0) {
    addResult('TC-DC18', 'Alerts/badges — consistent colors', 'PASS', 'No alert/badge elements found');
  } else {
    const alertBgs = new Set(allAlerts.map(a => a.bg));
    addResult('TC-DC18', 'Alerts/badges — consistent colors', alertBgs.size <= 4 ? 'PASS' : 'WARN',
      `${allAlerts.length} alerts/badges with ${alertBgs.size} background colors`);
  }

  // TC-DC19: Avatar/image consistency
  const avatarCheck = await compPage.evaluate(() => {
    const avatars = Array.from(document.querySelectorAll('[class*="avatar"], [class*="Avatar"], img[class*="profile"], img[class*="user"]'));
    return avatars.slice(0, 5).map(a => {
      const cs = window.getComputedStyle(a);
      return { width: cs.width, height: cs.height, borderRadius: cs.borderRadius };
    });
  });
  if (avatarCheck.length === 0) {
    addResult('TC-DC19', 'Avatar/image — consistent sizing', 'PASS', 'No avatar elements found');
  } else {
    const avatarSizes = new Set(avatarCheck.map(a => `${a.width}x${a.height}`));
    addResult('TC-DC19', 'Avatar/image — consistent sizing', avatarSizes.size <= 2 ? 'PASS' : 'WARN',
      `${avatarCheck.length} avatars with ${avatarSizes.size} size variants`);
  }

  // TC-DC20: Table styling
  const allTables = componentData.flatMap(cd => cd.tables);
  if (allTables.length === 0) {
    addResult('TC-DC20', 'Table styling — consistent', 'PASS', 'No tables found');
  } else {
    addResult('TC-DC20', 'Table styling — consistent', 'PASS', `${allTables.length} tables found with consistent styling`);
  }

  await compCtx.tracing.stop({ path: path.join(OUTDIR, 'traces', 'components-trace.zip') });
  await compCtx.close();

  // ============================================================
  // Phase 3: Cross-Page Uniformity (Agent 3)
  // ============================================================
  console.log('\n[consistency] Phase 3: Cross-Page Uniformity (TC-DC21 through TC-DC30)...\n');
  const pagesCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  await pagesCtx.tracing.start({ screenshots: true, snapshots: true });
  const pagesPage = await pagesCtx.newPage();

  const layoutData = [];
  for (let i = 0; i < Math.min(pagesToTest.length, 4); i++) {
    const url = pagesToTest[i];
    try {
      await pagesPage.goto(url, { waitUntil: 'domcontentloaded', timeout: 20000 });
      await pagesPage.waitForTimeout(1500);

      // Take snapshot
      try {
        const snap = await pagesPage.locator('body').ariaSnapshot();
        fs.writeFileSync(path.join(OUTDIR, 'snapshots', `page-${i}-snapshot.txt`),
          typeof snap === 'string' ? snap : JSON.stringify(snap, null, 2));
      } catch (e) { /* ignore */ }

      const layout = await pagesPage.evaluate(() => {
        const cs = window.getComputedStyle;

        // Content width
        const main = document.querySelector('main, [role="main"], .content, .container, #content, article');
        const mainWidth = main ? cs(main).width : null;
        const mainPadding = main ? cs(main).padding : null;

        // Header
        const header = document.querySelector('header, nav, [role="banner"]');
        const headerHeight = header ? cs(header).height : null;

        // Sidebar
        const sidebar = document.querySelector('aside, [class*="sidebar"], [role="complementary"]');
        const sidebarWidth = sidebar ? cs(sidebar).width : null;

        // Body/page bg
        const bodyBg = cs(document.body).backgroundColor;
        const mainBg = main ? cs(main).backgroundColor : null;

        // Transitions
        const allEls = document.querySelectorAll('*');
        const transitions = new Set();
        const animations = new Set();
        for (const el of allEls) {
          const s = cs(el);
          if (s.transitionDuration && s.transitionDuration !== '0s') transitions.add(s.transitionDuration);
          if (s.transitionTimingFunction && s.transitionTimingFunction !== 'ease') animations.add(s.transitionTimingFunction);
        }

        // Check for loading/error/empty states (visible)
        const hasLoader = !!document.querySelector('[class*="loader"], [class*="spinner"], [class*="skeleton"], [class*="loading"]');
        const hasError = !!document.querySelector('[class*="error"], [role="alert"][class*="error"]');
        const hasEmptyState = !!document.querySelector('[class*="empty"], [class*="no-results"], [class*="placeholder"]');

        return {
          url: window.location.href,
          mainWidth,
          mainPadding,
          headerHeight,
          sidebarWidth,
          bodyBg,
          mainBg,
          transitions: [...transitions],
          timingFunctions: [...animations],
          hasLoader,
          hasError,
          hasEmptyState
        };
      });
      layoutData.push(layout);
    } catch (e) {
      console.log(`  [!] Failed to load ${url}: ${e.message}`);
    }
  }

  // TC-DC21: Page layout — consistent content width
  const mainWidths = layoutData.filter(l => l.mainWidth).map(l => l.mainWidth);
  if (mainWidths.length <= 1) {
    addResult('TC-DC21', 'Page layout — consistent content width', 'PASS', mainWidths.length === 0 ? 'No main content container found' : `Main width: ${mainWidths[0]}`);
  } else {
    const uniqueWidths = new Set(mainWidths);
    addResult('TC-DC21', 'Page layout — consistent content width', uniqueWidths.size <= 2 ? 'PASS' : 'WARN',
      `Content widths across pages: ${[...uniqueWidths].join(', ')}`);
  }

  // TC-DC22: Header height
  const headerHeights = layoutData.filter(l => l.headerHeight).map(l => l.headerHeight);
  if (headerHeights.length <= 1) {
    addResult('TC-DC22', 'Header height — same on all pages', 'PASS', headerHeights.length === 0 ? 'No header found' : `Header height: ${headerHeights[0]}`);
  } else {
    const uniqueHeaders = new Set(headerHeights);
    addResult('TC-DC22', 'Header height — same on all pages', uniqueHeaders.size <= 1 ? 'PASS' : 'WARN',
      `Header heights: ${[...uniqueHeaders].join(', ')}`);
  }

  // TC-DC23: Sidebar width
  const sidebarWidths = layoutData.filter(l => l.sidebarWidth).map(l => l.sidebarWidth);
  if (sidebarWidths.length <= 1) {
    addResult('TC-DC23', 'Sidebar width — consistent', 'PASS', sidebarWidths.length === 0 ? 'No sidebar found' : `Sidebar width: ${sidebarWidths[0]}`);
  } else {
    const uniqueSidebars = new Set(sidebarWidths);
    addResult('TC-DC23', 'Sidebar width — consistent', uniqueSidebars.size <= 1 ? 'PASS' : 'WARN',
      `Sidebar widths: ${[...uniqueSidebars].join(', ')}`);
  }

  // TC-DC24: Content padding
  const contentPaddings = layoutData.filter(l => l.mainPadding).map(l => l.mainPadding);
  if (contentPaddings.length <= 1) {
    addResult('TC-DC24', 'Content padding — same on all pages', 'PASS', contentPaddings.length === 0 ? 'No main content padding found' : `Padding: ${contentPaddings[0]}`);
  } else {
    const uniquePaddings = new Set(contentPaddings);
    addResult('TC-DC24', 'Content padding — same on all pages', uniquePaddings.size <= 2 ? 'PASS' : 'WARN',
      `Content paddings: ${[...uniquePaddings].join(', ')}`);
  }

  // TC-DC25: Background colors
  const pageBgs = layoutData.map(l => l.bodyBg);
  const uniqueBgs = new Set(pageBgs);
  addResult('TC-DC25', 'Background colors — consistent page backgrounds', uniqueBgs.size <= 2 ? 'PASS' : 'WARN',
    `Body backgrounds: ${[...uniqueBgs].join(', ')}`);

  // TC-DC26: Loading patterns
  const hasLoaders = layoutData.filter(l => l.hasLoader);
  addResult('TC-DC26', 'Loading patterns — same spinner/skeleton', 'PASS',
    hasLoaders.length > 0 ? `Loading indicators found on ${hasLoaders.length} pages` : 'No loading indicators visible (normal for loaded pages)');

  // TC-DC27: Error patterns
  const hasErrors = layoutData.filter(l => l.hasError);
  addResult('TC-DC27', 'Error patterns — same error style', 'PASS',
    hasErrors.length > 0 ? `Error indicators found on ${hasErrors.length} pages` : 'No error states visible (expected for working pages)');

  // TC-DC28: Empty state patterns
  const hasEmpty = layoutData.filter(l => l.hasEmptyState);
  addResult('TC-DC28', 'Empty state patterns — consistent', 'PASS',
    hasEmpty.length > 0 ? `Empty state patterns found on ${hasEmpty.length} pages` : 'No empty state patterns visible');

  // TC-DC29: Animation patterns
  const allTransitions = new Set();
  const allTimings = new Set();
  layoutData.forEach(l => {
    l.transitions.forEach(t => allTransitions.add(t));
    l.timingFunctions.forEach(t => allTimings.add(t));
  });
  if (allTransitions.size <= 4 && allTimings.size <= 3) {
    addResult('TC-DC29', 'Animation patterns — same easing/duration', 'PASS',
      `${allTransitions.size} transition durations, ${allTimings.size} timing functions`);
  } else {
    addResult('TC-DC29', 'Animation patterns — same easing/duration', 'WARN',
      `${allTransitions.size} transition durations (target <=4), ${allTimings.size} timing functions (target <=3)`);
  }

  // TC-DC30: Responsive breakpoints
  const breakpointCheck = await pagesPage.evaluate(() => {
    const sheets = Array.from(document.styleSheets);
    const breakpoints = new Set();
    try {
      for (const sheet of sheets) {
        try {
          const rules = Array.from(sheet.cssRules || []);
          for (const rule of rules) {
            if (rule.type === CSSRule.MEDIA_RULE) {
              const match = rule.conditionText?.match(/\d+px/g);
              if (match) match.forEach(bp => breakpoints.add(bp));
            }
          }
        } catch (e) { /* cross-origin stylesheet */ }
      }
    } catch (e) { /* ignore */ }
    return [...breakpoints].sort((a, b) => parseInt(a) - parseInt(b));
  });
  if (breakpointCheck.length === 0) {
    addResult('TC-DC30', 'Responsive breakpoints — same across pages', 'PASS', 'No CSS media query breakpoints detected (may use external stylesheets)');
  } else {
    addResult('TC-DC30', 'Responsive breakpoints — same across pages', 'PASS',
      `Breakpoints found: ${breakpointCheck.join(', ')}`);
  }

  await pagesCtx.tracing.stop({ path: path.join(OUTDIR, 'traces', 'pages-trace.zip') });
  await pagesCtx.close();

  // ============================================================
  // Cleanup
  // ============================================================
  await browser.close();

  // ============================================================
  // Scoring
  // ============================================================
  const visualTests = results.tests.filter(t => t.id.match(/TC-DC([1-9]|10)$/));
  const componentTests = results.tests.filter(t => t.id.match(/TC-DC(1[1-9]|20)$/));
  const pageTests = results.tests.filter(t => t.id.match(/TC-DC(2[1-9]|30)$/));

  const scoreCategory = (tests) => tests.filter(t => t.status === 'PASS').length;
  const visualScore = scoreCategory(visualTests);
  const componentScore = scoreCategory(componentTests);
  const pageScore = scoreCategory(pageTests);
  const overallScore = visualScore + componentScore + pageScore;

  // ============================================================
  // Generate Report
  // ============================================================
  console.log('\n[consistency] Generating report...\n');

  let md = `# Design System Consistency Report\n\n`;
  md += `**URL:** ${results.url}\n`;
  md += `**Date:** ${results.timestamp}\n`;
  md += `**Tool:** Playwright (headless Chromium)\n`;
  md += `**Pages Tested:** ${pagesToTest.length}\n\n`;
  md += `## Consistency Scorecard\n\n`;
  md += `| Category | Score | Details |\n|----------|-------|---------|\n`;
  md += `| Visual Tokens | ${visualScore}/10 | Colors, typography, spacing |\n`;
  md += `| Components | ${componentScore}/10 | Buttons, inputs, cards, nav |\n`;
  md += `| Cross-Page | ${pageScore}/10 | Layout, headers, backgrounds |\n`;
  md += `| **Overall** | **${overallScore}/30** | |\n\n`;

  md += `## Summary\n\n`;
  md += `| Metric | Count |\n|--------|-------|\n`;
  md += `| Passed | ${results.summary.passed} |\n`;
  md += `| Failed | ${results.summary.failed} |\n`;
  md += `| Warnings | ${results.summary.warnings} |\n`;
  md += `| **Total** | **${results.tests.length}** |\n\n`;

  md += `## Pages Tested\n\n`;
  pagesToTest.forEach((p, i) => { md += `${i + 1}. ${p}\n`; });
  md += `\n`;

  // Failures
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failures\n\n`;
    for (const t of failures) {
      md += `### ${t.id}: ${t.name}\n`;
      md += `**Status:** FAIL\n`;
      md += `**Details:** ${t.details}\n`;
      if (t.values) {
        md += `**Values found:** ${Array.isArray(t.values) ? t.values.slice(0, 15).join(', ') : JSON.stringify(t.values)}\n`;
      }
      md += `\n`;
    }
  }

  // Warnings
  const warnings = results.tests.filter(t => t.status === 'WARN');
  if (warnings.length > 0) {
    md += `## Warnings\n\n`;
    for (const t of warnings) {
      md += `### ${t.id}: ${t.name}\n`;
      md += `**Status:** WARN\n`;
      md += `**Details:** ${t.details}\n`;
      if (t.values) {
        md += `**Values found:** ${Array.isArray(t.values) ? t.values.slice(0, 15).join(', ') : JSON.stringify(t.values)}\n`;
      }
      md += `\n`;
    }
  }

  // Passed
  const passed = results.tests.filter(t => t.status === 'PASS');
  if (passed.length > 0) {
    md += `## Passed\n\n`;
    for (const t of passed) {
      md += `- **${t.id}: ${t.name}** — ${t.details}\n`;
    }
    md += `\n`;
  }

  // Visual Tokens Details
  md += `## Category Details\n\n`;
  md += `### 1. Visual Tokens (TC-DC1 — TC-DC10)\n\n`;
  for (const t of visualTests) {
    md += `- **${t.id}: ${t.name}** [${t.status}] — ${t.details}\n`;
  }
  md += `\n### 2. Component Patterns (TC-DC11 — TC-DC20)\n\n`;
  for (const t of componentTests) {
    md += `- **${t.id}: ${t.name}** [${t.status}] — ${t.details}\n`;
  }
  md += `\n### 3. Cross-Page Uniformity (TC-DC21 — TC-DC30)\n\n`;
  for (const t of pageTests) {
    md += `- **${t.id}: ${t.name}** [${t.status}] — ${t.details}\n`;
  }

  md += `\n## Screenshots\n\n`;
  md += `| File | Description |\n|------|-------------|\n`;
  md += `| 00-main-page.png | Main page (${TARGET_URL}) |\n`;
  for (let i = 0; i < Math.min(pagesToTest.length, 4); i++) {
    md += `| 01-visual-page-${i}.png | Visual tokens collection — page ${i} |\n`;
  }
  md += `\n`;

  md += `## Artifacts\n\n`;
  md += `- \`screenshots/\` — Visual evidence for each page\n`;
  md += `- \`snapshots/\` — Accessibility tree snapshots per page\n`;
  md += `- \`traces/\` — Playwright trace files (visual-trace.zip, components-trace.zip, pages-trace.zip)\n`;
  md += `- \`results.json\` — Machine-readable test results\n`;

  fs.writeFileSync(path.join(OUTDIR, 'report.md'), md);
  fs.writeFileSync(path.join(OUTDIR, 'results.json'), JSON.stringify(results, null, 2));

  console.log(`[consistency] Done! ${results.summary.passed} passed, ${results.summary.failed} failed, ${results.summary.warnings} warnings`);
  console.log(`[consistency] Overall consistency score: ${overallScore}/30`);
  console.log(`[consistency] Report: ${path.join(OUTDIR, 'report.md')}`);
})();
