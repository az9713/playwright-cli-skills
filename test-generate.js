/**
 * test-generate.js — Lightweight runner for project-specific generated tests
 *
 * Executes `npx playwright test` and collects results in the standard report format.
 * Used by the test-generate skill after generating .spec.ts files.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const headless = process.env.HEADED !== 'true';

async function runGeneratedTests() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 15);
  const outdir = path.join('test-results', 'test-generate', timestamp);

  console.log(`[test-generate] Running generated tests...`);
  console.log(`[test-generate] Mode: ${headless ? 'headless' : 'headed'}`);
  console.log(`[test-generate] Output: ${outdir}`);

  let result;
  let exitCode = 0;

  try {
    const headedFlag = headless ? '' : ' --headed';
    result = execSync(
      `npx playwright test --reporter=json${headedFlag}`,
      { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'pipe'] }
    );
  } catch (err) {
    result = err.stdout || '';
    exitCode = err.status || 1;
  }

  // Parse JSON results if available
  let report = '# Test Generation — Run Results\n\n';
  try {
    const json = JSON.parse(result);
    const suites = json.suites || [];
    let total = 0, passed = 0, failed = 0, skipped = 0;

    for (const suite of suites) {
      for (const spec of (suite.specs || [])) {
        total++;
        if (spec.ok) passed++;
        else if (spec.tests?.[0]?.status === 'skipped') skipped++;
        else failed++;
      }
    }

    report += `**Date**: ${new Date().toISOString()}\n`;
    report += `**Exit Code**: ${exitCode}\n\n`;
    report += `## Summary\n\n`;
    report += `| Metric | Value |\n|--------|-------|\n`;
    report += `| Total Tests | ${total} |\n`;
    report += `| Passed | ${passed} |\n`;
    report += `| Failed | ${failed} |\n`;
    report += `| Skipped | ${skipped} |\n`;
  } catch {
    report += `**Date**: ${new Date().toISOString()}\n`;
    report += `**Exit Code**: ${exitCode}\n\n`;
    report += `## Raw Output\n\n\`\`\`\n${result}\n\`\`\`\n`;
  }

  fs.mkdirSync(outdir, { recursive: true });
  fs.writeFileSync(path.join(outdir, 'report.md'), report);
  console.log(`[test-generate] Report written to ${outdir}/report.md`);
  return exitCode;
}

runGeneratedTests().then(code => process.exit(code));
