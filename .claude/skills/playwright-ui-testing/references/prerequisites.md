# Prerequisites Check

## Run Before Every Skill

Before executing any test, verify the environment:

### Step 1: Check Node.js
```bash
node --version
```
If fails → Stop. Tell user to install Node.js.

### Step 2: Check Playwright
```bash
npx playwright --version
```
If fails → Auto-install:
```bash
npm install -D @playwright/test
npx playwright install chromium
```

### Step 3: Check axe-core (for accessibility skills only)
```bash
node -e "require('@axe-core/playwright')"
```
If fails → Auto-install:
```bash
npm install -D @axe-core/playwright
```

### Step 4: Check browser binaries
```bash
npx playwright install --dry-run
```
If browsers missing → Install:
```bash
npx playwright install chromium firefox webkit
```

### Step 5: Verify target URL is reachable
```bash
curl -s -o /dev/null -w "%{http_code}" "$URL"
```
If not reachable → Warn user (don't fail — URL may need dev server started first).

## Skip Prerequisites
If `$ARGUMENTS` contains `--skip-prereqs`, bypass all checks.
