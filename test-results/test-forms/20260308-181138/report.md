# Form Validation & Input Testing Report

**URL**: https://demoqa.com/automation-practice-form
**Date**: 2026-03-08 18:11:38
**Form**: Student Registration Form

---

## Summary

| Metric | Count |
|--------|-------|
| **Total Test Cases** | 27 |
| **Passed** | 19 |
| **Failed** | 5 |
| **Info/Warning** | 3 |

| Category | Passed | Failed | Total |
|----------|--------|--------|-------|
| Happy Path | 6 | 0 | 6 |
| Validation | 5 | 2 | 7 |
| Boundary | 4 | 1 | 5 |
| Advanced | 4 | 2 | 6 |
| Info | - | - | 3 |

---

## Results by Category

### Agent 1: Happy Path (Session: `forms-happy`)

| TC | Test Case | Status | Severity | Evidence |
|----|-----------|--------|----------|----------|
| F01 | Valid form submission with required fields | PASS | - | [screenshot](screenshots/03-happy-path-success-modal.png), [snapshot](snapshots/02-after-submit.yaml) |
| F02 | Success confirmation dialog displayed | PASS | - | [snapshot](snapshots/02-after-submit.yaml) |
| F03 | Submitted data shown correctly in confirmation | PASS | - | [snapshot](snapshots/02-after-submit.yaml) |
| F04 | Close button dismisses confirmation dialog | PASS | - | - |
| F05 | Subjects autocomplete shows suggestions on type | PASS | - | [snapshot](snapshots/08-subjects-autocomplete.yaml) |
| F06 | State/City cascading dropdowns work | PASS | - | [snapshot](snapshots/09-state-dropdown.yaml), [snapshot](snapshots/10-state-selected.yaml) |

**Details**:
- Form correctly accepted all valid inputs (First Name: John, Last Name: Doe, Email: john.doe@example.com, Gender: Male, Mobile: 1234567890, Hobbies: Sports, Address: 123 Test Street, New York, NY 10001).
- Confirmation dialog displayed "Thanks for submitting the form" with a data summary table showing all submitted values.
- Subjects field shows autocomplete results (e.g., typing "Math" shows "Maths" option with accessible live region announcement).
- State dropdown filters on type (typing "NCR" shows NCR option). Selecting a state enables the City dropdown.

---

### Agent 2: Validation (Session: `forms-validation`)

| TC | Test Case | Status | Severity | Evidence |
|----|-----------|--------|----------|----------|
| F07 | Empty form submission blocked | PASS | - | [screenshot](screenshots/04-validation-empty-submit.png), [snapshot](snapshots/04-validation-empty-submit.yaml) |
| F08 | Required fields show red border on empty submit | PASS | - | [screenshot](screenshots/04-validation-empty-submit.png) |
| F09 | Valid input clears red border (turns green) | PASS | - | - |
| F10 | Invalid email format rejected | PASS | - | [screenshot](screenshots/08-validation-invalid-email.png) |
| F11 | Short mobile number (< 10 digits) rejected | PASS | - | [snapshot](snapshots/05-boundary-xss-submit.yaml) |
| F12 | Descriptive error messages shown for invalid fields | **FAIL** | Major | [screenshot](screenshots/04-validation-empty-submit.png) |
| F13 | Real-time validation feedback (on blur or keystroke) | **FAIL** | Minor | - |

**Details**:
- Submitting an empty form adds `was-validated` CSS class to the form. Required fields (First Name, Last Name, Gender, Mobile) display red borders (`rgb(220, 53, 69)`).
- After filling a required field with valid data, the border changes to green (`rgb(25, 135, 84)`), confirming real-time visual feedback on fill.
- Invalid email ("notanemail") correctly shows red border and `checkValidity()` returns false.
- Mobile number "123" (fewer than 10 digits) correctly shows red border.

**Failed test details**:

**F12 - Descriptive error messages** (Major):
- **Expected**: Each invalid field should display a human-readable error message (e.g., "First name is required", "Please enter a valid email address").
- **Actual**: The form uses only CSS border-color changes (red/green) to indicate validity. No visible text error messages are rendered below or near invalid fields. Users must infer what is wrong from color alone.
- **Fix suggestion**: Add `<div class="invalid-feedback">` elements after each required input with descriptive messages:
  ```html
  <input id="firstName" required />
  <div class="invalid-feedback">Please enter your first name.</div>
  ```

**F13 - Real-time validation feedback** (Minor):
- **Expected**: Validation should trigger on blur (when user leaves a field) or on keystroke, not only on form submit.
- **Actual**: Validation styling only appears after the Submit button is clicked (form gets `was-validated` class). Before clicking Submit, no validation feedback is shown regardless of field content.
- **Fix suggestion**: Add `onBlur` handlers to trigger per-field validation, or add the `was-validated` class progressively.

---

### Agent 3: Boundary (Session: `forms-boundary`)

| TC | Test Case | Status | Severity | Evidence |
|----|-----------|--------|----------|----------|
| F14 | XSS payload in text field does not execute | PASS | - | [snapshot](snapshots/05-boundary-xss-submit.yaml) |
| F15 | SQL injection string accepted as plain text | PASS | - | [snapshot](snapshots/06-boundary-valid-submit.yaml) |
| F16 | XSS in email field rejected by validation | PASS | - | [snapshot](snapshots/05-boundary-xss-submit.yaml) |
| F17 | Special characters in name fields handled correctly | PASS | - | [snapshot](snapshots/06-boundary-valid-submit.yaml) |
| F18 | Mobile field accepts only numeric input (maxlength enforcement) | **FAIL** | Minor | - |

**Details**:
- XSS payload `<script>alert("XSS")</script>` entered in First Name was treated as plain text -- no script execution. The page remained stable with 0 console errors related to XSS.
- SQL injection string `' OR 1=1; --` entered in Last Name was accepted as regular text input (client-side only; server-side handling not tested).
- XSS-laden email `test@<script>.com` was correctly rejected by email validation (red border, `checkValidity() = false`).
- After correcting to valid data, the form submitted successfully showing "Rene Mueller" in the confirmation.

**Failed test details**:

**F18 - Mobile field input restriction** (Minor):
- **Expected**: The mobile field should restrict input to numeric characters only and enforce a length of exactly 10 digits.
- **Actual**: The mobile field has `type="text"` (not `type="tel"`) and accepts any character. Length enforcement relies on a pattern/regex check at submit time, not on input restriction.
- **Fix suggestion**: Change the input type and add pattern/maxlength:
  ```html
  <input type="tel" id="userNumber" pattern="[0-9]{10}" maxlength="10"
         inputmode="numeric" />
  ```

---

### Agent 4: Advanced (Session: `forms-advanced`)

| TC | Test Case | Status | Severity | Evidence |
|----|-----------|--------|----------|----------|
| F19 | Enter key submits the form | PASS | - | [screenshot](screenshots/07-advanced-enter-success.png), [snapshot](snapshots/07-advanced-enter-submit.yaml) |
| F20 | Form has proper `<form>` tag | PASS | - | - |
| F21 | Labels are associated with inputs (15 labels, 15 inputs) | PASS | - | - |
| F22 | Console errors during form interaction | **FAIL** | Major | - |
| F23 | Autocomplete attributes set correctly | **FAIL** | Minor | - |
| F24 | Correct input types used for semantic fields | INFO | Minor | - |

**Details**:
- Pressing Enter while focused on a text field successfully submits the form when all required fields are valid. The confirmation dialog appeared correctly.
- The page has a proper `<form>` tag with 15 labels and 15 inputs.

**Failed test details**:

**F22 - Console errors** (Major):
- **Expected**: No JavaScript errors during normal form interaction.
- **Actual**: After closing the success modal, a JavaScript error is thrown:
  ```
  TypeError: Lr.findDOMNode is not a function
      at onClick (https://demoqa.com/assets/index-D_rDx8ml.js:36:57250)
  ```
  This is a React-related error indicating the use of deprecated `findDOMNode` API (removed in React 19). The app appears to be using a library or code pattern incompatible with the current React version.
- **Fix suggestion**: Replace `ReactDOM.findDOMNode()` calls with `useRef()` hooks. This typically occurs in modal/overlay close handlers.

**F23 - Autocomplete attributes** (Minor):
- **Expected**: Form fields should have appropriate `autocomplete` attributes for browser autofill (e.g., `autocomplete="given-name"` for first name).
- **Actual**: First name field has `autocomplete="off"`, which prevents browser autofill and degrades UX.
- **Fix suggestion**: Set semantic autocomplete values:
  ```html
  <input id="firstName" autocomplete="given-name" />
  <input id="lastName" autocomplete="family-name" />
  <input id="userEmail" autocomplete="email" />
  <input id="userNumber" autocomplete="tel" />
  ```

---

### Informational Findings

| TC | Finding | Severity | Details |
|----|---------|----------|---------|
| F25 | Email field uses `type="text"` instead of `type="email"` | Info | The email field relies on a CSS pattern for validation rather than native `type="email"`. Using `type="email"` provides better mobile keyboards and built-in browser validation. |
| F26 | Mobile field uses `type="text"` instead of `type="tel"` | Info | Using `type="tel"` provides a numeric keypad on mobile devices. |
| F27 | 4 Google Ads deprecation warnings in console | Info | Third-party ad scripts (`googletag`, `SharedId`) produce deprecation warnings. Not a form issue but adds console noise. |

---

## Evidence Index

### Screenshots
| File | Description |
|------|-------------|
| [01-initial-form.png](screenshots/01-initial-form.png) | Initial form state before any interaction |
| [02-happy-path-filled.png](screenshots/02-happy-path-filled.png) | Form filled with valid data before submit |
| [03-happy-path-success-modal.png](screenshots/03-happy-path-success-modal.png) | Success confirmation dialog after valid submit |
| [04-validation-empty-submit.png](screenshots/04-validation-empty-submit.png) | Validation state after submitting empty form |
| [05-boundary-xss-validation.png](screenshots/05-boundary-xss-validation.png) | Boundary values (XSS/SQL) with validation errors |
| [06-boundary-success.png](screenshots/06-boundary-success.png) | Successful submit with corrected boundary data |
| [07-advanced-enter-success.png](screenshots/07-advanced-enter-success.png) | Enter key submit success confirmation |
| [08-validation-invalid-email.png](screenshots/08-validation-invalid-email.png) | Invalid email format validation state |
| [09-state-city-dropdowns.png](screenshots/09-state-city-dropdowns.png) | State/City cascading dropdown interaction |

### Snapshots (Accessibility Tree)
| File | Description |
|------|-------------|
| [01-initial-form.yaml](snapshots/01-initial-form.yaml) | Initial page accessibility tree |
| [02-after-submit.yaml](snapshots/02-after-submit.yaml) | After valid form submission (includes dialog) |
| [03-validation-initial.yaml](snapshots/03-validation-initial.yaml) | Validation session initial state |
| [04-validation-empty-submit.yaml](snapshots/04-validation-empty-submit.yaml) | After empty form submit attempt |
| [05-boundary-xss-submit.yaml](snapshots/05-boundary-xss-submit.yaml) | After XSS/SQL injection submit attempt |
| [06-boundary-valid-submit.yaml](snapshots/06-boundary-valid-submit.yaml) | After corrected boundary submit (success) |
| [07-advanced-enter-submit.yaml](snapshots/07-advanced-enter-submit.yaml) | After Enter key submission (success) |
| [08-subjects-autocomplete.yaml](snapshots/08-subjects-autocomplete.yaml) | Subjects autocomplete dropdown open |
| [09-state-dropdown.yaml](snapshots/09-state-dropdown.yaml) | State dropdown with NCR option |
| [10-state-selected.yaml](snapshots/10-state-selected.yaml) | State selected, City dropdown enabled |

---

## Priority Fixes

1. **Major - No descriptive error messages (F12)**: Users rely solely on border color to understand validation errors. Add visible text messages next to each invalid field.
2. **Major - JavaScript error on modal close (F22)**: `TypeError: Lr.findDOMNode is not a function` indicates a React compatibility issue. Replace deprecated `findDOMNode` with `useRef`.
3. **Minor - No real-time validation (F13)**: Validation only triggers on form submit. Add per-field validation on blur for immediate feedback.
4. **Minor - Missing autocomplete attributes (F23)**: Set semantic `autocomplete` values to improve browser autofill support.
5. **Minor - Incorrect input types (F18, F25, F26)**: Use `type="email"` for email, `type="tel"` for mobile to get better mobile keyboards and native validation.
