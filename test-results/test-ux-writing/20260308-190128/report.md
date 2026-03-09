# Micro-Copy & Content Quality Test Report

**URL**: https://www.saucedemo.com
**Date**: 2026-03-08 19:01:28
**Duration**: ~5 minutes

## Summary

| Metric | Value |
|--------|-------|
| Total Tests | 26 |
| Passed | 9 |
| Failed | 14 |
| Skipped | 3 |

## UX Writing Scorecard

| Category | Score | Key Issues |
|----------|-------|------------|
| CTAs & Buttons | 5/8 | "Login" lacks action verb clarity; no destructive action warnings; confirmation dialogs missing |
| Feedback Messages | 3/8 | Error messages prefixed with "Epic sadface:"; no fix suggestions; no inline validation; no loading states |
| Content & Labels | 4/10 | No form labels (placeholders only); no required field indicators; inconsistent terminology; technical product name |
| **Overall** | **12/26** | **46% pass rate -- significant UX writing improvements needed** |

---

## 1. CTAs & Buttons (TC-UW1 through TC-UW8)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-UW1 | CTAs use action verbs | PASS | -- | "Add to cart", "Remove", "Continue Shopping", "Checkout" all use clear action verbs |
| TC-UW2 | CTAs are specific | FAIL | Minor | "Login" is generic; "Continue" on checkout is ambiguous. "Finish" is vague for order completion |
| TC-UW3 | Primary CTA text <=4 words | PASS | -- | All CTAs are 1-3 words: "Login", "Add to cart", "Checkout", "Finish", "Continue Shopping" |
| TC-UW4 | Button text matches expected action | PASS | -- | Button labels match their actions. "Add to cart" adds items, "Remove" removes, "Checkout" proceeds to checkout |
| TC-UW5 | Destructive actions have clear warning | FAIL | Major | "Remove" button on cart has no confirmation dialog. "Reset App State" in sidebar menu has no warning about consequences |
| TC-UW6 | Confirmation dialogs explain consequences | SKIP | -- | No confirmation dialogs exist on the site. Destructive actions ("Remove", "Reset App State") execute immediately |
| TC-UW7 | Cancel/dismiss clearly labeled | PASS | -- | "Cancel" button on checkout is clearly labeled with appropriate text |
| TC-UW8 | No double negatives | PASS | -- | No double negatives found in any user-facing text |

### Failed Tests -- Details

### TC-UW2: CTAs are specific
- **Severity**: Minor
- **Current text**: "Login", "Continue", "Finish"
- **Suggested improvement**: "Sign In", "Continue to Checkout", "Place Order"
- **Reasoning**: More specific CTAs set clearer expectations. "Login" is commonly written as two words or replaced with "Sign In". "Continue" does not tell the user what happens next. "Finish" is vague -- "Place Order" confirms the action being taken.

### TC-UW5: Destructive actions have clear warning
- **Severity**: Major
- **Current text**: "Remove" (no warning), "Reset App State" (no warning)
- **Suggested improvement**: Add a confirmation dialog: "Remove Sauce Labs Backpack from cart?" with "Remove" and "Keep" buttons. For "Reset App State": "This will clear your cart and reset all settings. Continue?"
- **Reasoning**: Destructive actions without confirmation can lead to accidental data loss and user frustration, especially on mobile where accidental taps are common.

---

## 2. Feedback Messages (TC-UW9 through TC-UW16)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-UW9 | Error messages explain what went wrong | FAIL | Major | Error messages are prefixed with "Epic sadface:" which is unprofessional. Messages do identify the specific field though. | [screenshot](screenshots/TC-UW9-checkout-error.png) |
| TC-UW10 | Error messages suggest how to fix | FAIL | Major | Error messages only state what is missing but do not suggest how to fix. "Error: First Name is required" provides no format guidance |
| TC-UW11 | Error messages use plain language | FAIL | Major | "Epic sadface:" prefix is informal/confusing. Login error "Username and password do not match any user in this service" uses technical phrasing ("this service") | [screenshot](screenshots/TC-UW9-invalid-creds-error.png) |
| TC-UW12 | Success messages confirm what happened | PASS | -- | "Thank you for your order! Your order has been dispatched, and will arrive just as fast as the pony can get there!" confirms the order, though the pony language is whimsical | [screenshot](screenshots/TC-UW12-checkout-success.png) |
| TC-UW13 | Loading text is specific | SKIP | -- | No loading indicators observed during testing |
| TC-UW14 | Empty states explain + suggest action | SKIP | -- | No empty state screens observed (cart goes to inventory list, not empty state) |
| TC-UW15 | Help text/tooltips are concise | FAIL | Minor | No help text or tooltips exist on the checkout form or login form. Users receive no guidance until they submit |
| TC-UW16 | Inline validation is immediate and clear | FAIL | Major | No inline validation exists. Errors only appear after form submission at the top of the form, not near the relevant field. Error appears in a single banner, not inline | [screenshot](screenshots/TC-UW9-checkout-error.png) |

### Failed Tests -- Details

### TC-UW9: Error messages explain what went wrong
- **Severity**: Major
- **Current text**: "Epic sadface: Username is required", "Epic sadface: Password is required", "Epic sadface: Sorry, this user has been locked out.", "Epic sadface: Username and password do not match any user in this service"
- **Suggested improvement**: "Please enter your username", "Please enter your password", "This account has been locked. Please contact support for assistance.", "The username or password you entered is incorrect. Please try again."
- **Reasoning**: The "Epic sadface:" prefix is unprofessional and confusing. Error messages should be clear, concise, and helpful without irrelevant prefixes or casual tone in error states.

### TC-UW10: Error messages suggest how to fix
- **Severity**: Major
- **Current text**: "Error: First Name is required", "Error: Last Name is required", "Error: Postal Code is required"
- **Suggested improvement**: "Please enter your first name", "Please enter your last name", "Please enter your zip or postal code (e.g., 12345)"
- **Reasoning**: Error messages should guide users toward resolution. Adding example formats or clearer instructions reduces form abandonment.

### TC-UW11: Error messages use plain language
- **Severity**: Major
- **Current text**: "Epic sadface: Username and password do not match any user in this service"
- **Suggested improvement**: "Incorrect username or password. Please try again."
- **Reasoning**: "this service" is technical jargon. Users should not need to understand system architecture. Keep language conversational and direct.

### TC-UW15: Help text/tooltips are concise
- **Severity**: Minor
- **Current text**: (No help text exists)
- **Suggested improvement**: Add placeholder helper text or tooltips on checkout form fields, e.g., "Enter the name on your shipping address" under First Name
- **Reasoning**: Help text reduces cognitive load and prevents errors before they occur.

### TC-UW16: Inline validation is immediate and clear
- **Severity**: Major
- **Current text**: Error banner at top of form: "Error: First Name is required"
- **Suggested improvement**: Show validation messages immediately below each invalid field, with the field border turning red. Example: a red-bordered input with "First name is required" directly below it.
- **Reasoning**: Inline validation reduces cognitive load by showing errors in context. Users can immediately see which field needs attention without scanning the entire form.

---

## 3. Content & Labels (TC-UW17 through TC-UW26)

| Test Case | Description | Status | Severity | Evidence |
|-----------|-------------|--------|----------|----------|
| TC-UW17 | Form labels are descriptive | FAIL | Critical | **No `<label>` elements exist** on the login or checkout forms. Inputs rely solely on placeholder text for identification | [screenshot](screenshots/cta-login-page.png) |
| TC-UW18 | Placeholder is example format, not label | FAIL | Critical | Placeholders ARE the labels: "Username", "Password", "First Name", "Last Name", "Zip/Postal Code". These disappear when the user starts typing, removing the only field identification | [screenshot](screenshots/cta-checkout.png) |
| TC-UW19 | Required fields indicated clearly | FAIL | Major | No required field indicators at all. No asterisks (*), no "required" text, no `required` HTML attribute, and no legend explaining which fields are mandatory. All checkout fields are effectively required but not marked as such |
| TC-UW20 | Consistent terminology | PASS | -- | Terminology is consistent: "Add to cart" / "Remove" used consistently, "Checkout" used throughout the flow |
| TC-UW21 | No jargon or technical terms | FAIL | Minor | Product name "Test.allTheThings() T-Shirt (Red)" contains programming syntax (parentheses, camelCase). Product description uses "carry.allTheThings()" which is technical jargon |
| TC-UW22 | Numbers formatted for locale | PASS | -- | Prices formatted consistently with dollar sign and two decimal places: "$29.99", "$9.99", etc. Tax and total also properly formatted |
| TC-UW23 | Dates formatted clearly | PASS | -- | Copyright "2026" is the only date displayed and is clear |
| TC-UW24 | Sentence case preferred over ALL CAPS | PASS | -- | No ALL CAPS text found in buttons, headings, or labels. All text uses appropriate sentence or title case |
| TC-UW25 | Links have descriptive text (not bare URLs) | FAIL | Minor | Shopping cart link has empty text (no accessible label). Several product image links have empty text content. Social media links use single-word text ("Twitter", "Facebook", "LinkedIn") without context | [screenshot](screenshots/cta-inventory.png) |
| TC-UW26 | Legal/policy text is accessible | PASS | -- | Footer text "2026 Sauce Labs. All Rights Reserved. Terms of Service | Privacy Policy" at 14px font size, visible in the footer |

### Failed Tests -- Details

### TC-UW17: Form labels are descriptive
- **Severity**: Critical
- **Current text**: (No labels exist)
- **Suggested improvement**:
  ```html
  <label for="user-name">Username</label>
  <input id="user-name" type="text" placeholder="e.g., standard_user" />
  ```
- **Reasoning**: Labels are essential for accessibility (screen readers), usability (click-to-focus), and form comprehension. Without labels, users with assistive technology cannot identify form fields.

### TC-UW18: Placeholder is example format, not label
- **Severity**: Critical
- **Current text**: placeholder="Username", placeholder="Password", placeholder="First Name"
- **Suggested improvement**: Use proper labels AND example-format placeholders:
  ```html
  <label for="first-name">First Name</label>
  <input id="first-name" placeholder="e.g., John" />
  ```
- **Reasoning**: Placeholders disappear on input, leaving users unable to recall what information is requested. Placeholders should supplement labels with format examples, not replace them.

### TC-UW19: Required fields indicated clearly
- **Severity**: Major
- **Current text**: No required indicators
- **Suggested improvement**: Add asterisks to required field labels and a legend:
  ```html
  <p class="required-legend">* Required field</p>
  <label for="first-name">First Name *</label>
  ```
  Also add `required` attribute to input elements.
- **Reasoning**: Users should know upfront which fields are mandatory to avoid unnecessary form submission errors and frustration.

### TC-UW21: No jargon or technical terms
- **Severity**: Minor
- **Current text**: "Test.allTheThings() T-Shirt (Red)", "carry.allTheThings()"
- **Suggested improvement**: "All-Purpose T-Shirt (Red)", "carry everything you need"
- **Reasoning**: While this is a demo site for testing, the product names with programming syntax (parentheses, camelCase) may confuse non-technical users.

### TC-UW25: Links have descriptive text
- **Severity**: Minor
- **Current text**: Empty link text on shopping cart icon, empty text on product image links
- **Suggested improvement**:
  ```html
  <a class="shopping_cart_link" aria-label="Shopping cart, 1 item">
  <a aria-label="View Sauce Labs Backpack">
  ```
- **Reasoning**: Links with empty or non-descriptive text are inaccessible to screen reader users and fail WCAG 2.4.4 (Link Purpose).

---

## Skipped Tests

| Test Case | Reason |
|-----------|--------|
| TC-UW6 | No confirmation dialogs exist on the site |
| TC-UW13 | No loading indicators observed |
| TC-UW14 | No empty state screens encountered |

---

## Evidence Index

- Screenshots: `screenshots/`
  - `cta-login-page.png` -- Login page initial state
  - `cta-inventory.png` -- Product inventory page
  - `cta-cart.png` -- Shopping cart page
  - `cta-checkout.png` -- Checkout form page
  - `content-inventory.png` -- Inventory page content
  - `TC-UW9-empty-form-error.png` -- Empty form submission error
  - `TC-UW9-invalid-creds-error.png` -- Invalid credentials error
  - `TC-UW9-checkout-error.png` -- Checkout form validation error
  - `TC-UW12-checkout-success.png` -- Order completion success message
- Snapshots: `snapshots/`
  - `cta-initial.yaml` -- Login page accessibility tree
  - `cta-inventory.yaml` -- Inventory page accessibility tree
  - `cta-checkout-step-one.yaml` -- Checkout form accessibility tree
  - `content-initial.yaml` -- Login page content tree
  - `content-inventory.yaml` -- Inventory page content tree
- Traces: `traces/`
  - 10 trace files with corresponding network logs
