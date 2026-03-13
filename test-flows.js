/**
 * test-flows.js — End-to-end user flow tests for https://www.saucedemo.com
 *
 * Flows tested:
 *   1. Login (valid credentials)
 *   2. Login (invalid credentials — negative case)
 *   3. Browse inventory & verify product listing
 *   4. Add item to cart
 *   5. Remove item from cart
 *   6. Full checkout (end-to-end purchase)
 *   7. Logout
 *   8. Sort products
 *   9. Cart badge count
 *  10. Navigation: product detail page
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

const BASE = 'https://www.saucedemo.com';
const USER = process.argv[2] || 'standard_user';
const PASS = process.argv[3] || 'secret_sauce';
const OUT  = path.join(__dirname, 'test-results', 'test-flows');

// Ensure output dir exists
fs.mkdirSync(OUT, { recursive: true });

const results = [];

async function screenshot(page, name) {
  const fp = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: fp, fullPage: true });
  return fp;
}

async function snapshot(page, name) {
  const fp = path.join(OUT, `${name}.html`);
  const html = await page.content();
  fs.writeFileSync(fp, html, 'utf-8');
  return fp;
}

function record(name, status, details = '', duration = 0) {
  results.push({ name, status, details, duration });
  const icon = status === 'PASS' ? '[PASS]' : '[FAIL]';
  console.log(`${icon} ${name} (${duration}ms) ${details}`);
}

async function run() {
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Playwright test-flows'
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);

  // ─── Flow 1: Valid Login ──────────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 1 — Valid Login';
    try {
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await screenshot(page, '01-login-page');
      await snapshot(page, '01-login-page');

      await page.fill('#user-name', USER);
      await page.fill('#password', PASS);
      await page.click('#login-button');
      await page.waitForURL('**/inventory.html', { timeout: 10000 });

      await screenshot(page, '01-login-success');
      record(name, 'PASS', 'Redirected to /inventory.html', Date.now() - t0);
    } catch (e) {
      await screenshot(page, '01-login-fail');
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 2: Invalid Login ───────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 2 — Invalid Login (negative)';
    try {
      const p2 = await context.newPage();
      await p2.goto(BASE, { waitUntil: 'domcontentloaded' });
      await p2.fill('#user-name', 'bad_user');
      await p2.fill('#password', 'wrong');
      await p2.click('#login-button');
      await p2.waitForSelector('[data-test="error"]', { timeout: 5000 });
      const errText = await p2.textContent('[data-test="error"]');
      await screenshot(p2, '02-invalid-login');
      await p2.close();
      const pass = errText.includes('do not match');
      record(name, pass ? 'PASS' : 'FAIL', `Error msg: ${errText}`, Date.now() - t0);
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 3: Browse Inventory ─────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 3 — Browse Inventory';
    try {
      await page.waitForSelector('.inventory_item', { timeout: 5000 });
      const items = await page.$$('.inventory_item');
      await screenshot(page, '03-inventory');
      await snapshot(page, '03-inventory');
      const pass = items.length === 6;
      record(name, pass ? 'PASS' : 'FAIL', `Found ${items.length} products (expected 6)`, Date.now() - t0);
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 4: Add Item to Cart ─────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 4 — Add Item to Cart';
    try {
      const addBtn = page.locator('.inventory_item').first().locator('button');
      await addBtn.click();
      const badge = await page.textContent('.shopping_cart_badge');
      await screenshot(page, '04-add-to-cart');
      const pass = badge.trim() === '1';
      record(name, pass ? 'PASS' : 'FAIL', `Cart badge: ${badge}`, Date.now() - t0);
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 5: Remove Item from Cart ────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 5 — Remove Item from Cart';
    try {
      const removeBtn = page.locator('.inventory_item').first().locator('button');
      await removeBtn.click();
      const badgeVisible = await page.locator('.shopping_cart_badge').isVisible();
      await screenshot(page, '05-remove-from-cart');
      const pass = !badgeVisible;
      record(name, pass ? 'PASS' : 'FAIL', `Badge visible after remove: ${badgeVisible}`, Date.now() - t0);
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 6: Full Checkout ────────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 6 — Full Checkout (E2E Purchase)';
    try {
      // Add first item
      await page.locator('.inventory_item').first().locator('button').click();
      await screenshot(page, '06a-item-added');

      // Go to cart
      await page.click('.shopping_cart_link');
      await page.waitForURL('**/cart.html');
      await screenshot(page, '06b-cart');
      await snapshot(page, '06b-cart');

      // Checkout
      await page.click('[data-test="checkout"]');
      await page.waitForURL('**/checkout-step-one.html');
      await page.fill('#first-name', 'Test');
      await page.fill('#last-name', 'User');
      await page.fill('#postal-code', '12345');
      await screenshot(page, '06c-checkout-info');
      await page.click('[data-test="continue"]');

      // Overview
      await page.waitForURL('**/checkout-step-two.html');
      await screenshot(page, '06d-checkout-overview');
      await snapshot(page, '06d-checkout-overview');
      await page.click('[data-test="finish"]');

      // Confirmation
      await page.waitForURL('**/checkout-complete.html');
      await screenshot(page, '06e-checkout-complete');
      await snapshot(page, '06e-checkout-complete');

      const header = await page.textContent('.complete-header');
      const pass = header.toLowerCase().includes('thank you');
      record(name, pass ? 'PASS' : 'FAIL', `Confirmation: "${header}"`, Date.now() - t0);

      // Back to products
      await page.click('[data-test="back-to-products"]');
      await page.waitForURL('**/inventory.html');
    } catch (e) {
      await screenshot(page, '06-checkout-fail');
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 7: Sort Products ────────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 7 — Sort Products (Price low-to-high)';
    try {
      await page.selectOption('.product_sort_container', 'lohi');
      await page.waitForTimeout(500);
      const prices = await page.$$eval('.inventory_item_price', els =>
        els.map(el => parseFloat(el.textContent.replace('$', '')))
      );
      await screenshot(page, '07-sort-lohi');
      const sorted = prices.every((v, i, a) => i === 0 || a[i - 1] <= v);
      record(name, sorted ? 'PASS' : 'FAIL', `Prices: ${prices.join(', ')}`, Date.now() - t0);
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 8: Cart Badge Count ─────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 8 — Cart Badge Count (multiple items)';
    try {
      // Add first 3 items
      const addButtons = page.locator('.inventory_item button:has-text("Add to cart")');
      const count = await addButtons.count();
      const toAdd = Math.min(count, 3);
      for (let i = 0; i < toAdd; i++) {
        await addButtons.nth(0).click();
        await page.waitForTimeout(200);
      }
      const badge = await page.textContent('.shopping_cart_badge');
      await screenshot(page, '08-badge-count');
      const pass = parseInt(badge) === toAdd;
      record(name, pass ? 'PASS' : 'FAIL', `Badge: ${badge}, expected: ${toAdd}`, Date.now() - t0);

      // Clean up — remove added items
      const removeButtons = page.locator('.inventory_item button:has-text("Remove")');
      const rCount = await removeButtons.count();
      for (let i = rCount - 1; i >= 0; i--) {
        await removeButtons.nth(0).click();
        await page.waitForTimeout(200);
      }
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 9: Product Detail Page ──────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 9 — Product Detail Page';
    try {
      const productName = await page.textContent('.inventory_item_name');
      await page.click('.inventory_item_name');
      await page.waitForURL('**/inventory-item.html**');
      const detailName = await page.textContent('.inventory_details_name');
      await screenshot(page, '09-product-detail');
      await snapshot(page, '09-product-detail');
      const pass = detailName.trim() === productName.trim();
      record(name, pass ? 'PASS' : 'FAIL', `Product: "${detailName.trim()}"`, Date.now() - t0);
      await page.click('[data-test="back-to-products"]');
      await page.waitForURL('**/inventory.html');
    } catch (e) {
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  // ─── Flow 10: Logout ──────────────────────────────────────────────────
  {
    const t0 = Date.now();
    const name = 'Flow 10 — Logout';
    try {
      await page.click('#react-burger-menu-btn');
      await page.waitForSelector('#logout_sidebar_link', { state: 'visible' });
      await page.click('#logout_sidebar_link');
      await page.waitForURL(BASE + '/', { timeout: 10000 });
      await screenshot(page, '10-logout');
      const loginVisible = await page.locator('#login-button').isVisible();
      record(name, loginVisible ? 'PASS' : 'FAIL', 'Returned to login page', Date.now() - t0);
    } catch (e) {
      await screenshot(page, '10-logout-fail');
      record(name, 'FAIL', e.message, Date.now() - t0);
    }
  }

  await browser.close();

  // ─── Generate Report ──────────────────────────────────────────────────
  const passed = results.filter(r => r.status === 'PASS').length;
  const failed = results.filter(r => r.status === 'FAIL').length;
  const total  = results.length;
  const totalDuration = results.reduce((s, r) => s + r.duration, 0);

  let md = `# Test Flows Report — saucedemo.com\n\n`;
  md += `**URL:** ${BASE}  \n`;
  md += `**User:** ${USER}  \n`;
  md += `**Date:** ${new Date().toISOString()}  \n`;
  md += `**Total:** ${total} | **Passed:** ${passed} | **Failed:** ${failed}  \n`;
  md += `**Total Duration:** ${totalDuration}ms  \n\n`;
  md += `## Summary\n\n`;
  md += `| # | Flow | Status | Duration | Details |\n`;
  md += `|---|------|--------|----------|---------|\n`;
  results.forEach((r, i) => {
    md += `| ${i + 1} | ${r.name} | ${r.status} | ${r.duration}ms | ${r.details} |\n`;
  });

  md += `\n## Screenshots\n\n`;
  const pngs = fs.readdirSync(OUT).filter(f => f.endsWith('.png')).sort();
  pngs.forEach(f => {
    md += `### ${f.replace('.png', '')}\n![${f}](./${f})\n\n`;
  });

  md += `## HTML Snapshots\n\n`;
  const htmls = fs.readdirSync(OUT).filter(f => f.endsWith('.html')).sort();
  htmls.forEach(f => {
    md += `- [${f}](./${f})\n`;
  });

  fs.writeFileSync(path.join(OUT, 'report.md'), md, 'utf-8');
  console.log(`\n=== REPORT ===`);
  console.log(`Total: ${total}  Passed: ${passed}  Failed: ${failed}`);
  console.log(`Report saved to: ${path.join(OUT, 'report.md')}`);
}

run().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
