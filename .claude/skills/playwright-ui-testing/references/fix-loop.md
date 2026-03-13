# Fix Loop — Automated Test Repair

## When to Enter the Fix Loop

After test execution, if ANY test cases have status ❌ FAIL, enter the fix loop.

## Fix Loop Process (Max 3 Attempts)

### Attempt N (N = 1, 2, 3):

1. **Read the failure output** — Identify the specific error: selector not found, timeout,
   assertion mismatch, network error, unexpected page state.

2. **Categorize the failure**:
   - **Test Bug** — The test itself is wrong:
     - Wrong selector (element exists but locator doesn't match)
     - Timing issue (element loads after timeout)
     - Incorrect expected value (test expectation doesn't match actual app behavior)
     - Stale baseline (page structure changed legitimately)
   - **App Bug** — The application is broken:
     - Element genuinely missing (broken render)
     - Incorrect behavior (button doesn't navigate, form doesn't submit)
     - Server error (500, network failure)
     - Accessibility violation (missing ARIA, broken focus)

3. **Fix the right thing**:
   - Test bug → Update the test command/assertion, re-run ONLY the failed test case
   - App bug → Log as confirmed bug in report (do NOT modify app code),
     mark as ❌ FAIL (APP BUG) and move on

4. **Re-run failed tests only** — Don't re-run passing tests

5. **Record attempt**: Log attempt number, what was changed, outcome

### Exit Conditions
- All tests pass → exit loop, proceed to report
- Max attempts (3) reached → exit loop, report remaining failures with attempt history
- All remaining failures are confirmed app bugs → exit loop (nothing more to fix)

## Report Integration

Add a "Fix Attempt History" section to the report between "Failed Tests — Details" and "Skipped Tests":

### Fix Attempt History

| Test Case | Status | Fix Attempts | Resolution |
|-----------|--------|-------------|------------|
| TC-XX1 | ✅ PASS (attempt 2) | 1: fixed selector | Auto-fixed test bug |
| TC-XX2 | ❌ FAIL | 3: all failed | App bug — button click doesn't navigate |
| TC-XX3 | ✅ PASS | 0 | Passed first run |
