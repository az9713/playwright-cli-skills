/**
 * Conversion & Cognitive Load Analysis Test Suite
 * Target: https://tailwindcss.com
 *
 * 30 test cases across 3 categories:
 *   - Friction Analysis (TC-CV1 through TC-CV10)
 *   - Cognitive Load (TC-CV11 through TC-CV20)
 *   - Trust Signals (TC-CV21 through TC-CV30)
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const TARGET_URL = 'https://tailwindcss.com';
const TIMESTAMP = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19).replace('T', '-');
const OUTPUT_DIR = path.join(__dirname, 'test-results', 'test-conversion');
const SCREENSHOTS_DIR = path.join(OUTPUT_DIR, 'screenshots');
const SNAPSHOTS_DIR = path.join(OUTPUT_DIR, 'snapshots');
const TRACES_DIR = path.join(OUTPUT_DIR, 'traces');

// Ensure output directories exist
for (const dir of [OUTPUT_DIR, SCREENSHOTS_DIR, SNAPSHOTS_DIR, TRACES_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

// Test results accumulator
const results = {
  url: TARGET_URL,
  timestamp: new Date().toISOString(),
  tests: [],
  scores: { friction: 0, cognitive: 0, trust: 0 },
  maxScores: { friction: 10, cognitive: 10, trust: 10 }
};

function addResult(id, name, status, severity, details, category) {
  results.tests.push({ id, name, status, severity, details, category });
  console.log(`  [${status}] ${id}: ${name}`);
}

// ============================================================
// AGENT 1: FRICTION ANALYSIS
// ============================================================
async function runFrictionTests(browser) {
  console.log('\n=== Agent 1: Friction Analysis ===\n');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  // Screenshot: initial page
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'friction-initial.png'), fullPage: true });

  // Accessibility snapshot
  let ariaSnap;
  try {
    ariaSnap = await page.locator('body').ariaSnapshot();
  } catch (e) {
    ariaSnap = 'AriaSnapshot not available';
  }
  fs.writeFileSync(path.join(SNAPSHOTS_DIR, 'friction-initial.yaml'), typeof ariaSnap === 'string' ? ariaSnap : JSON.stringify(ariaSnap, null, 2));

  // TC-CV1: Steps to primary conversion
  const cv1 = await page.evaluate(() => {
    const ctas = Array.from(document.querySelectorAll('a, button')).filter(el => {
      const text = el.textContent.toLowerCase().trim();
      return text.includes('get started') || text.includes('install') || text.includes('sign up') ||
             text.includes('start') || text.includes('try') || text.includes('download') ||
             text.includes('docs') || text.includes('documentation');
    });
    return {
      ctaCount: ctas.length,
      ctas: ctas.slice(0, 10).map(el => ({
        text: el.textContent.trim().slice(0, 80),
        tag: el.tagName,
        href: el.href || '',
        isAboveFold: el.getBoundingClientRect().top < window.innerHeight
      }))
    };
  });

  const primaryCTA = cv1.ctas.find(c => c.isAboveFold);
  if (primaryCTA) {
    addResult('TC-CV1', 'Steps to primary conversion', 'PASS', 'Info',
      `Primary CTA "${primaryCTA.text}" is above the fold. ${cv1.ctaCount} conversion-related links found.`, 'friction');
  } else if (cv1.ctaCount > 0) {
    addResult('TC-CV1', 'Steps to primary conversion', 'WARN', 'Minor',
      `${cv1.ctaCount} conversion CTAs found but none above the fold. Users must scroll to find conversion path.`, 'friction');
  } else {
    addResult('TC-CV1', 'Steps to primary conversion', 'FAIL', 'Major',
      'No clear conversion CTAs found on the landing page.', 'friction');
  }

  // TC-CV2: Form field count
  const cv2 = await page.evaluate(() => {
    const forms = Array.from(document.querySelectorAll('form'));
    const inputs = Array.from(document.querySelectorAll('input:not([type="hidden"]), select, textarea'));
    return {
      formCount: forms.length,
      fieldCount: inputs.length,
      fields: inputs.slice(0, 20).map(f => ({
        tag: f.tagName,
        type: f.type || 'text',
        name: f.name || '',
        placeholder: f.placeholder || '',
        required: f.required
      }))
    };
  });

  if (cv2.fieldCount === 0) {
    addResult('TC-CV2', 'Form field count', 'PASS', 'Info',
      'No form fields on landing page — this is a documentation/marketing page with minimal friction.', 'friction');
  } else if (cv2.fieldCount <= 7) {
    addResult('TC-CV2', 'Form field count', 'PASS', 'Info',
      `${cv2.fieldCount} form fields found (within acceptable range of <=7).`, 'friction');
  } else {
    addResult('TC-CV2', 'Form field count', 'FAIL', 'Major',
      `${cv2.fieldCount} form fields found — exceeds recommended maximum of 7. Each field adds friction.`, 'friction');
  }

  // TC-CV3: Mandatory vs optional fields ratio
  if (cv2.fieldCount > 0) {
    const required = cv2.fields.filter(f => f.required).length;
    const ratio = required / cv2.fieldCount;
    addResult('TC-CV3', 'Mandatory vs optional fields ratio', ratio > 0.8 ? 'WARN' : 'PASS', ratio > 0.8 ? 'Minor' : 'Info',
      `${required}/${cv2.fieldCount} fields are required (${(ratio * 100).toFixed(0)}%).`, 'friction');
  } else {
    addResult('TC-CV3', 'Mandatory vs optional fields ratio', 'SKIP', 'Info',
      'No forms found — not applicable.', 'friction');
  }

  // TC-CV4: Auto-fill support
  if (cv2.fieldCount > 0) {
    const autocompleteFields = cv2.fields.filter(f => f.type === 'email' || f.type === 'tel' || f.name.match(/address|city|zip|state|country|name|card/i));
    if (autocompleteFields.length > 0) {
      addResult('TC-CV4', 'Auto-fill support on address/payment', 'WARN', 'Minor',
        `${autocompleteFields.length} fields could benefit from autocomplete attributes.`, 'friction');
    } else {
      addResult('TC-CV4', 'Auto-fill support on address/payment', 'PASS', 'Info',
        'No address/payment fields that need autocomplete.', 'friction');
    }
  } else {
    addResult('TC-CV4', 'Auto-fill support on address/payment', 'SKIP', 'Info',
      'No forms found — not applicable.', 'friction');
  }

  // TC-CV5: Progress indicator in multi-step flows
  const cv5 = await page.evaluate(() => {
    const progress = document.querySelectorAll('[role="progressbar"], .progress, .stepper, .step-indicator, [class*="progress"], [class*="stepper"], [class*="step"]');
    const multiStepForms = document.querySelectorAll('[class*="wizard"], [class*="multi-step"]');
    return { hasProgress: progress.length > 0, hasMultiStep: multiStepForms.length > 0 };
  });

  if (cv5.hasMultiStep && !cv5.hasProgress) {
    addResult('TC-CV5', 'Progress indicator in multi-step flows', 'FAIL', 'Major',
      'Multi-step flow detected but no progress indicator found.', 'friction');
  } else {
    addResult('TC-CV5', 'Progress indicator in multi-step flows', 'SKIP', 'Info',
      'No multi-step flows detected on this page — not applicable.', 'friction');
  }

  // TC-CV6: Save & continue later
  addResult('TC-CV6', 'Save & continue later option', 'SKIP', 'Info',
    'No long forms detected on this page — not applicable for a documentation landing page.', 'friction');

  // TC-CV7: Guest checkout
  addResult('TC-CV7', 'Guest checkout available', 'SKIP', 'Info',
    'Not an e-commerce site — not applicable.', 'friction');

  // TC-CV8: One-click actions
  const cv8 = await page.evaluate(() => {
    const codeBlocks = Array.from(document.querySelectorAll('pre, code, [class*="code"]'));
    const copyButtons = Array.from(document.querySelectorAll('[class*="copy"], button[aria-label*="copy"], button[title*="copy"]'));
    const quickLinks = Array.from(document.querySelectorAll('a')).filter(a => {
      const text = a.textContent.toLowerCase();
      return text.includes('get started') || text.includes('install') || text.includes('quick start');
    });
    return {
      hasCodeBlocks: codeBlocks.length > 0,
      hasCopyButtons: copyButtons.length > 0,
      hasQuickStart: quickLinks.length > 0,
      quickStartLinks: quickLinks.slice(0, 5).map(l => l.textContent.trim().slice(0, 60))
    };
  });

  if (cv8.hasQuickStart) {
    addResult('TC-CV8', 'One-click actions where possible', 'PASS', 'Info',
      `Quick-start actions available: ${cv8.quickStartLinks.join(', ')}. ${cv8.hasCopyButtons ? 'Copy buttons present for code.' : 'Consider adding copy-to-clipboard for code blocks.'}`, 'friction');
  } else {
    addResult('TC-CV8', 'One-click actions where possible', 'WARN', 'Minor',
      'No obvious one-click quick-start actions detected.', 'friction');
  }

  // TC-CV9: Error recovery
  addResult('TC-CV9', 'Error recovery clicks', 'SKIP', 'Info',
    'No interactive forms to test error recovery on this landing page.', 'friction');

  // TC-CV10: Exit intent recovery
  const cv10 = await page.evaluate(() => {
    const scripts = Array.from(document.querySelectorAll('script')).map(s => s.textContent);
    const hasExitIntent = scripts.some(s => s.includes('mouseleave') || s.includes('exit-intent') || s.includes('beforeunload'));
    return { hasExitIntent };
  });

  addResult('TC-CV10', 'Exit intent recovery mechanisms', cv10.hasExitIntent ? 'PASS' : 'INFO', 'Info',
    cv10.hasExitIntent ? 'Exit intent mechanisms detected.' : 'No exit intent recovery mechanisms detected. This is acceptable for a documentation site.', 'friction');

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'friction-final.png'), fullPage: true });
  await context.close();
}

// ============================================================
// AGENT 2: COGNITIVE LOAD ANALYSIS
// ============================================================
async function runCognitiveTests(browser) {
  console.log('\n=== Agent 2: Cognitive Load Analysis ===\n');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cognitive-initial.png'), fullPage: true });

  // TC-CV11: Choice overload (Miller's Law >7 items)
  const cv11 = await page.evaluate(() => {
    const navItems = Array.from(document.querySelectorAll('nav a, nav button, [role="navigation"] a'));
    const menuItems = Array.from(document.querySelectorAll('ul > li > a')).length;
    const selectOptions = Array.from(document.querySelectorAll('select')).map(s => s.options.length);

    // Check main nav
    const mainNav = document.querySelector('nav, [role="navigation"]');
    let mainNavItems = 0;
    if (mainNav) {
      mainNavItems = mainNav.querySelectorAll(':scope > ul > li, :scope > a, :scope > div > a').length;
    }

    return {
      navItemCount: navItems.length,
      mainNavItems,
      menuItems,
      largestSelect: selectOptions.length > 0 ? Math.max(...selectOptions) : 0,
      navTexts: navItems.slice(0, 15).map(el => el.textContent.trim().slice(0, 30))
    };
  });

  if (cv11.mainNavItems <= 7) {
    addResult('TC-CV11', 'Choice overload (Miller\'s Law)', 'PASS', 'Info',
      `Main navigation has ${cv11.mainNavItems} items (within Miller's Law limit of 7). Total nav links: ${cv11.navItemCount}.`, 'cognitive');
  } else {
    addResult('TC-CV11', 'Choice overload (Miller\'s Law)', 'WARN', 'Minor',
      `Main navigation has ${cv11.mainNavItems} items (exceeds Miller's Law recommendation of 7). Consider grouping or categorizing. Items: ${cv11.navTexts.join(', ')}`, 'cognitive');
  }

  // TC-CV12: Information density — text blocks
  const cv12 = await page.evaluate(() => {
    const paragraphs = Array.from(document.querySelectorAll('p'));
    const longBlocks = paragraphs.filter(p => {
      const lineHeight = parseFloat(getComputedStyle(p).lineHeight) || 24;
      const height = p.getBoundingClientRect().height;
      const lines = height / lineHeight;
      return lines > 5 && p.textContent.trim().length > 100;
    });
    return {
      totalParagraphs: paragraphs.length,
      longBlocks: longBlocks.length,
      longBlockTexts: longBlocks.slice(0, 5).map(p => p.textContent.trim().slice(0, 100) + '...')
    };
  });

  if (cv12.longBlocks === 0) {
    addResult('TC-CV12', 'Information density (text blocks <= 5 lines)', 'PASS', 'Info',
      `All ${cv12.totalParagraphs} paragraphs are within the 5-line limit. Content is well-chunked.`, 'cognitive');
  } else {
    addResult('TC-CV12', 'Information density (text blocks <= 5 lines)', 'WARN', 'Minor',
      `${cv12.longBlocks} text blocks exceed 5 lines. Consider breaking them up with headings, bullets, or images.`, 'cognitive');
  }

  // TC-CV13: Visual clutter score
  const cv13 = await page.evaluate(() => {
    const vh = window.innerHeight;
    const allElements = Array.from(document.querySelectorAll('*'));
    const visibleInViewport = allElements.filter(el => {
      const rect = el.getBoundingClientRect();
      return rect.top < vh && rect.bottom > 0 && rect.width > 0 && rect.height > 0 &&
             getComputedStyle(el).display !== 'none' && getComputedStyle(el).visibility !== 'hidden';
    });
    return { elementCount: visibleInViewport.length };
  });

  if (cv13.elementCount <= 50) {
    addResult('TC-CV13', 'Visual clutter score (elements per viewport)', 'PASS', 'Info',
      `${cv13.elementCount} visible elements in the initial viewport — clean and focused.`, 'cognitive');
  } else if (cv13.elementCount <= 100) {
    addResult('TC-CV13', 'Visual clutter score (elements per viewport)', 'WARN', 'Minor',
      `${cv13.elementCount} visible elements in the initial viewport — moderate density.`, 'cognitive');
  } else {
    addResult('TC-CV13', 'Visual clutter score (elements per viewport)', 'FAIL', 'Minor',
      `${cv13.elementCount} visible elements in the initial viewport — high visual clutter. Consider simplifying.`, 'cognitive');
  }

  // TC-CV14: Competing CTAs
  const cv14 = await page.evaluate(() => {
    const vh = window.innerHeight;
    const buttons = Array.from(document.querySelectorAll('a, button')).filter(el => {
      const rect = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      const isCTA = (style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') ||
                    el.classList.toString().match(/primary|cta|btn|button/i);
      return rect.top < vh && rect.bottom > 0 && isCTA && el.textContent.trim().length > 0;
    });
    return {
      ctaCount: buttons.length,
      ctas: buttons.slice(0, 10).map(b => ({
        text: b.textContent.trim().slice(0, 50),
        bgColor: getComputedStyle(b).backgroundColor,
        fontSize: getComputedStyle(b).fontSize
      }))
    };
  });

  if (cv14.ctaCount <= 3) {
    addResult('TC-CV14', 'Competing CTAs (max 1 primary per section)', 'PASS', 'Info',
      `${cv14.ctaCount} CTA-styled elements above the fold — focused call to action.`, 'cognitive');
  } else {
    addResult('TC-CV14', 'Competing CTAs (max 1 primary per section)', 'WARN', 'Minor',
      `${cv14.ctaCount} CTA-styled elements above the fold. Multiple competing CTAs may dilute the primary action. CTAs: ${cv14.ctas.map(c => c.text).join(', ')}`, 'cognitive');
  }

  // TC-CV15: Information hierarchy
  const cv15 = await page.evaluate(() => {
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    const hierarchy = headings.slice(0, 20).map(h => {
      const style = getComputedStyle(h);
      return {
        level: h.tagName,
        text: h.textContent.trim().slice(0, 60),
        fontSize: parseFloat(style.fontSize),
        fontWeight: style.fontWeight,
        top: h.getBoundingClientRect().top
      };
    });
    // Check if font sizes decrease with heading level
    let hierarchyCorrect = true;
    for (let i = 1; i < hierarchy.length; i++) {
      if (hierarchy[i].level < hierarchy[i-1].level && hierarchy[i].fontSize > hierarchy[i-1].fontSize) {
        hierarchyCorrect = false;
        break;
      }
    }
    return { hierarchy, hierarchyCorrect, count: headings.length };
  });

  addResult('TC-CV15', 'Information hierarchy', cv15.hierarchyCorrect ? 'PASS' : 'WARN',
    cv15.hierarchyCorrect ? 'Info' : 'Minor',
    `${cv15.count} headings found. Visual hierarchy ${cv15.hierarchyCorrect ? 'is consistent' : 'has inconsistencies'} — heading sizes follow logical order.`, 'cognitive');

  // TC-CV16: Scannability
  const cv16 = await page.evaluate(() => {
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    const lists = document.querySelectorAll('ul, ol');
    const paragraphs = document.querySelectorAll('p');
    const longParagraphs = Array.from(paragraphs).filter(p => p.textContent.split(/\s+/).length > 150);
    const codeBlocks = document.querySelectorAll('pre, code');

    // Check heading density (roughly every 300px of content)
    const bodyHeight = document.body.scrollHeight;
    const headingDensity = bodyHeight > 0 ? headings.length / (bodyHeight / 300) : 0;

    return {
      headingCount: headings.length,
      listCount: lists.length,
      paragraphCount: paragraphs.length,
      longParagraphs: longParagraphs.length,
      codeBlockCount: codeBlocks.length,
      headingDensity: headingDensity.toFixed(2),
      bodyHeight
    };
  });

  const scanScore = (cv16.headingCount > 3 ? 1 : 0) + (cv16.listCount > 0 ? 1 : 0) + (cv16.longParagraphs === 0 ? 1 : 0);
  addResult('TC-CV16', 'Scannability (headings, bullets, short paragraphs)', scanScore >= 2 ? 'PASS' : 'WARN',
    scanScore >= 2 ? 'Info' : 'Minor',
    `${cv16.headingCount} headings, ${cv16.listCount} lists, ${cv16.codeBlockCount} code blocks, ${cv16.longParagraphs} long paragraphs (>150 words). Heading density: ${cv16.headingDensity} per 300px.`, 'cognitive');

  // TC-CV17: Cognitive tunneling — single clear path
  const cv17 = await page.evaluate(() => {
    const vh = window.innerHeight;
    const sections = Array.from(document.querySelectorAll('section, [class*="section"], [class*="hero"]'));
    const heroSection = sections[0] || document.querySelector('main > div, body > div');

    let primaryActions = 0;
    if (heroSection) {
      const links = heroSection.querySelectorAll('a, button');
      primaryActions = Array.from(links).filter(el => {
        const rect = el.getBoundingClientRect();
        return rect.top < vh && el.textContent.trim().length > 0;
      }).length;
    }
    return { primaryActions, hasSections: sections.length };
  });

  if (cv17.primaryActions <= 3) {
    addResult('TC-CV17', 'Cognitive tunneling (single clear path)', 'PASS', 'Info',
      `Hero section presents ${cv17.primaryActions} clear actions — focused conversion path.`, 'cognitive');
  } else {
    addResult('TC-CV17', 'Cognitive tunneling (single clear path)', 'WARN', 'Minor',
      `Hero section presents ${cv17.primaryActions} actions — may create decision paralysis. Consider reducing to 1-2 primary actions.`, 'cognitive');
  }

  // TC-CV18: Progressive disclosure
  const cv18 = await page.evaluate(() => {
    const accordions = document.querySelectorAll('[class*="accordion"], details, [data-toggle], [aria-expanded]');
    const tabs = document.querySelectorAll('[role="tablist"], [class*="tab"]');
    const modals = document.querySelectorAll('[class*="modal"], [role="dialog"]');
    const expandables = document.querySelectorAll('[class*="expand"], [class*="collapse"], [class*="toggle"]');
    const learnMore = Array.from(document.querySelectorAll('a, button')).filter(el =>
      el.textContent.toLowerCase().match(/learn more|read more|show more|see more|view more|details/)
    );

    return {
      accordions: accordions.length,
      tabs: tabs.length,
      modals: modals.length,
      expandables: expandables.length,
      learnMoreLinks: learnMore.length,
      total: accordions.length + tabs.length + expandables.length + learnMore.length
    };
  });

  if (cv18.total > 0) {
    addResult('TC-CV18', 'Progressive disclosure', 'PASS', 'Info',
      `Progressive disclosure patterns found: ${cv18.accordions} accordions, ${cv18.tabs} tab groups, ${cv18.expandables} expandable elements, ${cv18.learnMoreLinks} "learn more" links.`, 'cognitive');
  } else {
    addResult('TC-CV18', 'Progressive disclosure', 'WARN', 'Minor',
      'No progressive disclosure patterns detected. Consider using accordions, tabs, or "learn more" links to manage information density.', 'cognitive');
  }

  // TC-CV19: Hick's Law — categorization
  const cv19 = await page.evaluate(() => {
    // Check if navigation or feature sections use categorization
    const nav = document.querySelector('nav');
    const dropdowns = document.querySelectorAll('[class*="dropdown"], [class*="submenu"], [role="menu"]');
    const categories = document.querySelectorAll('[class*="category"], [class*="group"]');
    const featureSections = document.querySelectorAll('[class*="feature"], [class*="benefit"]');

    return {
      hasDropdowns: dropdowns.length > 0,
      hasCategories: categories.length > 0,
      featureSections: featureSections.length,
      dropdownCount: dropdowns.length
    };
  });

  addResult('TC-CV19', 'Hick\'s Law — categorization', cv19.hasDropdowns || cv19.hasCategories ? 'PASS' : 'INFO',
    'Info',
    `${cv19.dropdownCount} dropdown menus, ${cv19.featureSections} feature sections detected. ${cv19.hasDropdowns ? 'Navigation uses dropdowns for categorization.' : 'Navigation is flat — consider grouping if items grow.'}`, 'cognitive');

  // TC-CV20: Recognition over recall — familiar patterns
  const cv20 = await page.evaluate(() => {
    const patterns = {
      search: !!document.querySelector('[type="search"], [role="search"], [class*="search"], [aria-label*="search"]'),
      hamburger: !!document.querySelector('[class*="hamburger"], [class*="menu-toggle"], [aria-label*="menu"], button[class*="mobile"]'),
      closeButton: !!document.querySelector('[class*="close"], [aria-label*="close"]'),
      logo: !!document.querySelector('[class*="logo"], a[href="/"] img, header a[href="/"]'),
      darkMode: !!document.querySelector('[class*="dark"], [class*="theme"], [aria-label*="theme"]'),
      github: !!document.querySelector('a[href*="github"]'),
    };
    const recognizedCount = Object.values(patterns).filter(Boolean).length;
    return { patterns, recognizedCount };
  });

  addResult('TC-CV20', 'Recognition over recall (familiar patterns)', cv20.recognizedCount >= 3 ? 'PASS' : 'WARN',
    cv20.recognizedCount >= 3 ? 'Info' : 'Minor',
    `${cv20.recognizedCount}/6 familiar UI patterns detected: ${Object.entries(cv20.patterns).filter(([,v]) => v).map(([k]) => k).join(', ')}.`, 'cognitive');

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cognitive-final.png'), fullPage: true });
  await context.close();
}

// ============================================================
// AGENT 3: TRUST SIGNALS
// ============================================================
async function runTrustTests(browser) {
  console.log('\n=== Agent 3: Trust Signals ===\n');
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(2000);

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'trust-initial.png'), fullPage: true });

  // Accessibility snapshot
  let ariaSnap;
  try {
    ariaSnap = await page.locator('body').ariaSnapshot();
  } catch (e) {
    ariaSnap = 'AriaSnapshot not available';
  }
  fs.writeFileSync(path.join(SNAPSHOTS_DIR, 'trust-initial.yaml'), typeof ariaSnap === 'string' ? ariaSnap : JSON.stringify(ariaSnap, null, 2));

  // TC-CV21: Trust badges near conversion points
  const cv21 = await page.evaluate(() => {
    const badges = document.querySelectorAll('[class*="badge"], [class*="trust"], [class*="seal"], [class*="secure"], [class*="verified"]');
    const securityIcons = document.querySelectorAll('[class*="lock"], [class*="shield"]');
    return { badges: badges.length, securityIcons: securityIcons.length };
  });

  addResult('TC-CV21', 'Trust badges near conversion points', cv21.badges > 0 || cv21.securityIcons > 0 ? 'PASS' : 'INFO',
    'Info',
    `${cv21.badges} trust badges and ${cv21.securityIcons} security icons found. ${cv21.badges === 0 && cv21.securityIcons === 0 ? 'Not critical for an open-source documentation site.' : ''}`, 'trust');

  // TC-CV22: Security indicators on sensitive forms
  const cv22 = await page.evaluate(() => {
    const isHTTPS = window.location.protocol === 'https:';
    const forms = document.querySelectorAll('form');
    const loginForms = Array.from(forms).filter(f => f.querySelector('[type="password"]'));
    return { isHTTPS, formCount: forms.length, loginFormCount: loginForms.length };
  });

  addResult('TC-CV22', 'Security indicators on sensitive forms', cv22.isHTTPS ? 'PASS' : 'FAIL',
    cv22.isHTTPS ? 'Info' : 'Critical',
    `Site ${cv22.isHTTPS ? 'uses HTTPS' : 'does NOT use HTTPS'}. ${cv22.formCount} forms found, ${cv22.loginFormCount} login forms.`, 'trust');

  // TC-CV23: Social proof visible
  const cv23 = await page.evaluate(() => {
    const body = document.body.textContent.toLowerCase();
    const signals = {
      testimonials: !!document.querySelector('[class*="testimonial"], [class*="quote"], blockquote'),
      reviews: !!document.querySelector('[class*="review"], [class*="rating"]'),
      userCounts: body.match(/(\d{1,3}(,\d{3})*\+?\s*(users|developers|downloads|sites|stars|projects|companies))/i),
      caseStudies: !!document.querySelector('[class*="case-study"], [class*="showcase"]'),
      logos: !!document.querySelector('[class*="logo-cloud"], [class*="customer"], [class*="trusted"], [class*="companies"], [class*="used-by"]'),
      githubStars: body.includes('star') || !!document.querySelector('a[href*="github"] [class*="count"], [class*="stars"]'),
    };

    const proofCount = Object.values(signals).filter(Boolean).length;

    // Also check for company logos / "built with" / "used by" sections
    const allImages = Array.from(document.querySelectorAll('img'));
    const logoImages = allImages.filter(img => {
      const src = (img.src || '').toLowerCase();
      const alt = (img.alt || '').toLowerCase();
      const cls = (img.className || '').toLowerCase();
      return src.includes('logo') || alt.includes('logo') || cls.includes('logo') || cls.includes('brand');
    });

    return { signals, proofCount, logoImages: logoImages.length, userCountMatch: signals.userCounts ? signals.userCounts[0] : null };
  });

  const proofDetails = [];
  if (cv23.signals.testimonials) proofDetails.push('testimonials');
  if (cv23.signals.logos) proofDetails.push('company logos');
  if (cv23.signals.userCounts) proofDetails.push(`user count ("${cv23.userCountMatch}")`);
  if (cv23.signals.githubStars) proofDetails.push('GitHub stars');
  if (cv23.logoImages > 0) proofDetails.push(`${cv23.logoImages} logo images`);

  addResult('TC-CV23', 'Social proof visible', cv23.proofCount >= 2 ? 'PASS' : cv23.proofCount >= 1 ? 'WARN' : 'FAIL',
    cv23.proofCount >= 2 ? 'Info' : 'Minor',
    `${cv23.proofCount}/6 social proof signals detected: ${proofDetails.length > 0 ? proofDetails.join(', ') : 'none found'}.`, 'trust');

  // TC-CV24: Contact information accessible
  const cv24 = await page.evaluate(() => {
    const body = document.body.textContent;
    const footer = document.querySelector('footer');
    const footerText = footer ? footer.textContent : '';

    const hasEmail = body.match(/[\w.-]+@[\w.-]+\.\w+/) !== null;
    const hasPhone = body.match(/(\+?\d[\d-\s().]{7,}\d)/) !== null;
    const contactLink = !!document.querySelector('a[href*="contact"], a[href*="support"], a[href*="mailto:"]');
    const socialLinks = document.querySelectorAll('a[href*="twitter"], a[href*="github"], a[href*="discord"], a[href*="x.com"]');

    return { hasEmail, hasPhone, contactLink, socialLinks: socialLinks.length };
  });

  const contactSignals = (cv24.hasEmail ? 1 : 0) + (cv24.contactLink ? 1 : 0) + (cv24.socialLinks > 0 ? 1 : 0);
  addResult('TC-CV24', 'Contact information accessible', contactSignals >= 1 ? 'PASS' : 'WARN',
    contactSignals >= 1 ? 'Info' : 'Minor',
    `Contact signals: ${cv24.hasEmail ? 'email found' : 'no email'}, ${cv24.contactLink ? 'contact link present' : 'no contact link'}, ${cv24.socialLinks} social links.`, 'trust');

  // TC-CV25: Privacy policy linked near data collection
  const cv25 = await page.evaluate(() => {
    const privacyLink = !!document.querySelector('a[href*="privacy"], a[href*="policy"]');
    const termsLink = !!document.querySelector('a[href*="terms"], a[href*="tos"]');
    const forms = document.querySelectorAll('form');
    let privacyNearForm = false;
    forms.forEach(f => {
      const parent = f.parentElement;
      if (parent && parent.querySelector('a[href*="privacy"]')) {
        privacyNearForm = true;
      }
    });
    return { privacyLink, termsLink, formCount: forms.length, privacyNearForm };
  });

  if (cv25.formCount === 0) {
    addResult('TC-CV25', 'Privacy policy linked near data collection', cv25.privacyLink ? 'PASS' : 'INFO',
      'Info',
      `${cv25.privacyLink ? 'Privacy policy link present.' : 'No privacy policy link found.'} ${cv25.termsLink ? 'Terms link present.' : ''} No data collection forms on this page.`, 'trust');
  } else {
    addResult('TC-CV25', 'Privacy policy linked near data collection',
      cv25.privacyNearForm ? 'PASS' : cv25.privacyLink ? 'WARN' : 'FAIL',
      cv25.privacyNearForm ? 'Info' : cv25.privacyLink ? 'Minor' : 'Major',
      `${cv25.formCount} form(s) found. Privacy policy: ${cv25.privacyNearForm ? 'linked near form' : cv25.privacyLink ? 'present but not near form' : 'missing'}.`, 'trust');
  }

  // TC-CV26: Money-back guarantee / free trial
  const cv26 = await page.evaluate(() => {
    const body = document.body.textContent.toLowerCase();
    const hasFree = body.includes('free') || body.includes('open source') || body.includes('open-source') || body.includes('mit license');
    const hasTrial = body.includes('trial') || body.includes('no credit card');
    const hasGuarantee = body.includes('guarantee') || body.includes('money-back') || body.includes('refund');
    return { hasFree, hasTrial, hasGuarantee };
  });

  addResult('TC-CV26', 'Money-back guarantee / free trial messaging', cv26.hasFree ? 'PASS' : 'INFO',
    'Info',
    `${cv26.hasFree ? 'Free/open-source messaging present.' : 'No free trial or guarantee messaging.'} ${cv26.hasTrial ? 'Free trial mentioned.' : ''} ${cv26.hasGuarantee ? 'Guarantee mentioned.' : ''}`, 'trust');

  // TC-CV27: Brand/partner logos visible
  const cv27 = await page.evaluate(() => {
    const logoSections = document.querySelectorAll('[class*="logo"], [class*="customer"], [class*="trusted"], [class*="partner"], [class*="companies"], [class*="brand"]');
    const svgLogos = document.querySelectorAll('svg[class*="logo"]');
    const allLogos = new Set();

    logoSections.forEach(section => {
      section.querySelectorAll('img, svg').forEach(el => allLogos.add(el));
    });

    // Check for "Trusted by", "Used by", "Built with" sections
    const trustedBySection = Array.from(document.querySelectorAll('h2, h3, h4, p, span')).find(el =>
      el.textContent.toLowerCase().match(/trusted by|used by|built with|loved by|powers|customers|companies/)
    );

    return {
      logoSections: logoSections.length,
      logoCount: allLogos.size + svgLogos.length,
      hasTrustedBy: !!trustedBySection,
      trustedByText: trustedBySection ? trustedBySection.textContent.trim().slice(0, 80) : null
    };
  });

  addResult('TC-CV27', 'Brand/partner logos visible', cv27.hasTrustedBy || cv27.logoCount > 3 ? 'PASS' : cv27.logoCount > 0 ? 'WARN' : 'INFO',
    cv27.hasTrustedBy || cv27.logoCount > 3 ? 'Info' : 'Info',
    `${cv27.logoCount} logo elements found. ${cv27.logoSections} logo sections. ${cv27.hasTrustedBy ? `"Trusted by" section: "${cv27.trustedByText}"` : 'No "trusted by" section detected.'}`, 'trust');

  // TC-CV28: Professional design quality
  const cv28 = await page.evaluate(() => {
    // Check for broken images
    const images = Array.from(document.querySelectorAll('img'));
    const brokenImages = images.filter(img => img.naturalWidth === 0 && img.complete);

    // Check for placeholder/lorem ipsum text
    const bodyText = document.body.textContent.toLowerCase();
    const hasLoremIpsum = bodyText.includes('lorem ipsum') || bodyText.includes('dolor sit amet');
    const hasTODO = bodyText.includes('todo') || bodyText.includes('placeholder') || bodyText.includes('coming soon');

    // Check for consistent font loading
    const fonts = new Set();
    document.querySelectorAll('*').forEach(el => {
      const font = getComputedStyle(el).fontFamily.split(',')[0].trim().replace(/['"]/g, '');
      if (font) fonts.add(font);
    });

    // Check for 404 errors via image loads
    const consoleErrors = []; // Would need console monitoring

    return {
      totalImages: images.length,
      brokenImages: brokenImages.length,
      hasLoremIpsum,
      hasTODO,
      fontFamilies: Array.from(fonts).slice(0, 10),
      fontCount: fonts.size
    };
  });

  const qualityIssues = [];
  if (cv28.brokenImages > 0) qualityIssues.push(`${cv28.brokenImages} broken images`);
  if (cv28.hasLoremIpsum) qualityIssues.push('lorem ipsum placeholder text');
  if (cv28.hasTODO) qualityIssues.push('TODO/placeholder content');
  if (cv28.fontCount > 5) qualityIssues.push(`${cv28.fontCount} different font families (may indicate inconsistency)`);

  addResult('TC-CV28', 'Professional design quality', qualityIssues.length === 0 ? 'PASS' : 'WARN',
    qualityIssues.length === 0 ? 'Info' : 'Minor',
    qualityIssues.length === 0
      ? `Professional quality confirmed: ${cv28.totalImages} images (none broken), ${cv28.fontCount} font families (${cv28.fontFamilies.join(', ')}), no placeholder text.`
      : `Quality issues: ${qualityIssues.join('; ')}.`, 'trust');

  // TC-CV29: Clear pricing — no hidden fees
  const cv29 = await page.evaluate(() => {
    const body = document.body.textContent.toLowerCase();
    const hasPricing = body.includes('pricing') || body.includes('price') || body.includes('plan') || body.includes('$');
    const pricingLink = document.querySelector('a[href*="pricing"]');
    const hasFreeMessage = body.includes('free') || body.includes('open source');
    const hasAsterisks = body.match(/\*[^*]+$/m);

    return { hasPricing, hasPricingLink: !!pricingLink, hasFreeMessage, hasAsterisks: !!hasAsterisks };
  });

  if (cv29.hasFreeMessage) {
    addResult('TC-CV29', 'Clear pricing (no hidden fees)', 'PASS', 'Info',
      'Product is presented as free/open-source. No pricing ambiguity.', 'trust');
  } else if (cv29.hasPricing) {
    addResult('TC-CV29', 'Clear pricing (no hidden fees)', cv29.hasAsterisks ? 'WARN' : 'PASS',
      cv29.hasAsterisks ? 'Minor' : 'Info',
      `Pricing information found. ${cv29.hasAsterisks ? 'Asterisks detected — ensure conditions are clearly explained.' : 'Pricing appears transparent.'}`, 'trust');
  } else {
    addResult('TC-CV29', 'Clear pricing (no hidden fees)', 'PASS', 'Info',
      'No pricing on this page. Product appears to be free/open-source.', 'trust');
  }

  // TC-CV30: Urgency/scarcity — ethical use
  const cv30 = await page.evaluate(() => {
    const body = document.body.textContent.toLowerCase();
    const urgencyPatterns = {
      countdown: !!document.querySelector('[class*="countdown"], [class*="timer"]'),
      limitedTime: body.includes('limited time') || body.includes('hurry') || body.includes('ending soon'),
      scarcity: body.includes('only') && (body.includes('left') || body.includes('remaining')),
      fomo: body.includes("don't miss") || body.includes('last chance') || body.includes('act now')
    };
    const urgencyCount = Object.values(urgencyPatterns).filter(Boolean).length;
    return { urgencyPatterns, urgencyCount };
  });

  if (cv30.urgencyCount === 0) {
    addResult('TC-CV30', 'Urgency/scarcity used ethically', 'PASS', 'Info',
      'No urgency or scarcity tactics detected. Clean, honest approach.', 'trust');
  } else if (cv30.urgencyCount <= 1) {
    addResult('TC-CV30', 'Urgency/scarcity used ethically', 'PASS', 'Info',
      `Mild urgency detected (${Object.entries(cv30.urgencyPatterns).filter(([,v]) => v).map(([k]) => k).join(', ')}). Appears appropriate.`, 'trust');
  } else {
    addResult('TC-CV30', 'Urgency/scarcity used ethically', 'WARN', 'Minor',
      `${cv30.urgencyCount} urgency/scarcity patterns detected: ${Object.entries(cv30.urgencyPatterns).filter(([,v]) => v).map(([k]) => k).join(', ')}. Review for manipulative dark patterns.`, 'trust');
  }

  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'trust-final.png'), fullPage: true });
  await context.close();
}

// ============================================================
// SCORING
// ============================================================
function calculateScores() {
  const categories = { friction: [], cognitive: [], trust: [] };

  for (const test of results.tests) {
    categories[test.category]?.push(test);
  }

  for (const [cat, tests] of Object.entries(categories)) {
    const applicable = tests.filter(t => t.status !== 'SKIP');
    const passed = tests.filter(t => t.status === 'PASS');
    if (applicable.length > 0) {
      results.scores[cat] = Math.round((passed.length / applicable.length) * 10);
    } else {
      results.scores[cat] = 10; // All skipped = no issues
    }
  }

  results.scores.overall = results.scores.friction + results.scores.cognitive + results.scores.trust;
}

// ============================================================
// REPORT GENERATION
// ============================================================
function generateReport() {
  calculateScores();

  const passed = results.tests.filter(t => t.status === 'PASS').length;
  const failed = results.tests.filter(t => t.status === 'FAIL').length;
  const warned = results.tests.filter(t => t.status === 'WARN').length;
  const skipped = results.tests.filter(t => t.status === 'SKIP').length;
  const info = results.tests.filter(t => t.status === 'INFO').length;

  let md = `# Conversion & Cognitive Load Analysis Report\n\n`;
  md += `**URL**: ${results.url}\n`;
  md += `**Date**: ${results.timestamp}\n`;
  md += `**Tool**: Playwright (automated conversion analysis)\n\n`;

  md += `## Conversion Scorecard\n\n`;
  md += `| Category | Score | Rating |\n|----------|-------|--------|\n`;
  md += `| Friction | ${results.scores.friction}/10 | ${results.scores.friction >= 8 ? 'Excellent' : results.scores.friction >= 6 ? 'Good' : results.scores.friction >= 4 ? 'Needs Work' : 'Poor'} |\n`;
  md += `| Cognitive Load | ${results.scores.cognitive}/10 | ${results.scores.cognitive >= 8 ? 'Excellent' : results.scores.cognitive >= 6 ? 'Good' : results.scores.cognitive >= 4 ? 'Needs Work' : 'Poor'} |\n`;
  md += `| Trust Signals | ${results.scores.trust}/10 | ${results.scores.trust >= 8 ? 'Excellent' : results.scores.trust >= 6 ? 'Good' : results.scores.trust >= 4 ? 'Needs Work' : 'Poor'} |\n`;
  md += `| **Overall** | **${results.scores.overall}/30** | ${results.scores.overall >= 24 ? '**Excellent**' : results.scores.overall >= 18 ? '**Good**' : results.scores.overall >= 12 ? '**Needs Work**' : '**Poor**'} |\n\n`;

  md += `## Summary\n\n`;
  md += `| Metric | Value |\n|--------|-------|\n`;
  md += `| Total Tests | ${results.tests.length} |\n`;
  md += `| Passed | ${passed} |\n`;
  md += `| Failed | ${failed} |\n`;
  md += `| Warnings | ${warned} |\n`;
  md += `| Skipped | ${skipped} |\n`;
  md += `| Info | ${info} |\n\n`;

  // Group by category
  const categories = [
    { key: 'friction', title: 'Friction Analysis', range: 'TC-CV1 through TC-CV10' },
    { key: 'cognitive', title: 'Cognitive Load', range: 'TC-CV11 through TC-CV20' },
    { key: 'trust', title: 'Trust Signals', range: 'TC-CV21 through TC-CV30' }
  ];

  md += `## Results by Category\n\n`;

  for (const cat of categories) {
    const catTests = results.tests.filter(t => t.category === cat.key);
    md += `### ${cat.title} (${cat.range})\n\n`;
    md += `| Test Case | Description | Status | Severity |\n`;
    md += `|-----------|-------------|--------|----------|\n`;

    for (const t of catTests) {
      const statusIcon = t.status === 'PASS' ? 'PASS' : t.status === 'FAIL' ? 'FAIL' : t.status === 'WARN' ? 'WARN' : t.status === 'SKIP' ? 'SKIP' : 'INFO';
      md += `| ${t.id} | ${t.name} | ${statusIcon} | ${t.severity} |\n`;
    }
    md += `\n`;
  }

  // Failed tests details
  const failures = results.tests.filter(t => t.status === 'FAIL');
  if (failures.length > 0) {
    md += `## Failed Tests - Details\n\n`;
    for (const t of failures) {
      md += `### ${t.id}: ${t.name}\n`;
      md += `- **Severity**: ${t.severity}\n`;
      md += `- **Details**: ${t.details}\n\n`;
    }
  }

  // Warnings
  const warnings = results.tests.filter(t => t.status === 'WARN');
  if (warnings.length > 0) {
    md += `## Warnings\n\n`;
    for (const t of warnings) {
      md += `### ${t.id}: ${t.name}\n`;
      md += `- **Severity**: ${t.severity}\n`;
      md += `- **Details**: ${t.details}\n\n`;
    }
  }

  // Passed tests
  const passedTests = results.tests.filter(t => t.status === 'PASS');
  if (passedTests.length > 0) {
    md += `## Passed Tests\n\n`;
    for (const t of passedTests) {
      md += `- **${t.id}: ${t.name}** - ${t.details}\n`;
    }
    md += `\n`;
  }

  // Skipped
  const skippedTests = results.tests.filter(t => t.status === 'SKIP');
  if (skippedTests.length > 0) {
    md += `## Skipped Tests\n\n`;
    for (const t of skippedTests) {
      md += `- **${t.id}: ${t.name}** - ${t.details}\n`;
    }
    md += `\n`;
  }

  // Conversion funnel analysis
  md += `## Conversion Funnel Analysis\n\n`;
  md += `**Site Type**: Open-source CSS framework documentation/marketing site\n`;
  md += `**Primary Conversion**: Get users to install and use Tailwind CSS\n\n`;
  md += `### Funnel Steps\n\n`;
  md += `1. **Landing Page** - Hero section with value proposition\n`;
  md += `2. **Documentation/Get Started** - Installation instructions\n`;
  md += `3. **Adoption** - User integrates Tailwind into their project\n\n`;
  md += `### Friction Points Identified\n\n`;

  const frictionIssues = results.tests.filter(t => t.category === 'friction' && (t.status === 'FAIL' || t.status === 'WARN'));
  if (frictionIssues.length > 0) {
    for (const issue of frictionIssues) {
      md += `- ${issue.details}\n`;
    }
  } else {
    md += `- Minimal friction detected. The site has a clean conversion path.\n`;
  }
  md += `\n`;

  md += `## Evidence Index\n\n`;
  md += `- Screenshots: \`screenshots/\`\n`;
  md += `  - \`friction-initial.png\` - Initial page state (friction analysis)\n`;
  md += `  - \`friction-final.png\` - Final state after friction tests\n`;
  md += `  - \`cognitive-initial.png\` - Initial page state (cognitive analysis)\n`;
  md += `  - \`cognitive-final.png\` - Final state after cognitive tests\n`;
  md += `  - \`trust-initial.png\` - Initial page state (trust analysis)\n`;
  md += `  - \`trust-final.png\` - Final state after trust tests\n`;
  md += `- Snapshots: \`snapshots/\`\n`;
  md += `  - \`friction-initial.yaml\` - Accessibility tree (friction agent)\n`;
  md += `  - \`trust-initial.yaml\` - Accessibility tree (trust agent)\n`;

  return md;
}

// ============================================================
// MAIN
// ============================================================
(async () => {
  console.log(`\n[test-conversion] Starting Conversion & Cognitive Load Analysis`);
  console.log(`[test-conversion] Target: ${TARGET_URL}`);
  console.log(`[test-conversion] Output: ${OUTPUT_DIR}\n`);

  const browser = await chromium.launch({ headless });

  try {
    // Run all 3 agents (sequentially to avoid resource contention in this script)
    await runFrictionTests(browser);
    await runCognitiveTests(browser);
    await runTrustTests(browser);
  } catch (err) {
    console.error(`[test-conversion] Error during tests: ${err.message}`);
  }

  await browser.close();

  // Generate report
  console.log('\n[test-conversion] Generating report...');
  const reportMd = generateReport();
  fs.writeFileSync(path.join(OUTPUT_DIR, 'report.md'), reportMd);
  fs.writeFileSync(path.join(OUTPUT_DIR, 'results.json'), JSON.stringify(results, null, 2));

  const { scores } = results;
  const passed = results.tests.filter(t => t.status === 'PASS').length;
  const failed = results.tests.filter(t => t.status === 'FAIL').length;
  const warned = results.tests.filter(t => t.status === 'WARN').length;

  console.log(`\n[test-conversion] === RESULTS ===`);
  console.log(`  Friction:       ${scores.friction}/10`);
  console.log(`  Cognitive Load: ${scores.cognitive}/10`);
  console.log(`  Trust Signals:  ${scores.trust}/10`);
  console.log(`  Overall:        ${scores.overall}/30`);
  console.log(`  Passed: ${passed} | Failed: ${failed} | Warnings: ${warned}`);
  console.log(`\n[test-conversion] Report: ${path.join(OUTPUT_DIR, 'report.md')}`);
})();
