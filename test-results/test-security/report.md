# Security Test Report: OWASP Juice Shop

**Target:** https://juice-shop.herokuapp.com
**Date:** 2026-03-09
**Tool:** playwright-cli (Playwright browser automation)
**Application Version:** 19.2.1

---

## Executive Summary

Security testing of the OWASP Juice Shop application revealed **9 confirmed vulnerabilities** across multiple OWASP Top 10 categories. Critical findings include SQL injection on the login endpoint, reflected XSS in the search functionality, exposed sensitive files and API endpoints, missing security headers, and broken access control (IDOR) on user and basket resources.

**Overall Risk Rating: CRITICAL**

---

## Findings

### 1. SQL Injection - Authentication Bypass (CRITICAL)

**OWASP Category:** A03:2021 - Injection
**Severity:** Critical
**Status:** CONFIRMED EXPLOITABLE

**Description:**
The login endpoint is vulnerable to SQL injection. Using the payload `' OR 1=1--` in the email field with any password successfully bypasses authentication and logs in as the admin user (`admin@juice-sh.op`).

**Proof:**
- Payload: `' OR 1=1--` in email field, `anything` in password
- Result: Successfully logged in as admin (user ID 1)
- The `/rest/user/whoami` endpoint confirmed: `{"user":{"id":1,"email":"admin@juice-sh.op","profileImage":"assets/public/images/uploads/defaultAdmin.png"}}`
- Juice Shop challenge banners confirmed: "Login Admin" and "Password Strength" challenges solved

**Evidence:** [Screenshot](02-sqli-login-success.png) | [Snapshot](02-sqli-login-result.yaml)

**Remediation:**
- Use parameterized queries / prepared statements
- Implement input validation and sanitization
- Use an ORM with proper escaping

---

### 2. Reflected Cross-Site Scripting (XSS) in Search (HIGH)

**OWASP Category:** A03:2021 - Injection
**Severity:** High
**Status:** CONFIRMED EXPLOITABLE

**Description:**
The search parameter (`q`) is vulnerable to reflected XSS. An iframe with a JavaScript URI successfully executes arbitrary JavaScript code in the user's browser context.

**Proof:**
- URL: `/#/search?q=<iframe src="javascript:alert(1)">`
- Result: An `alert(1)` dialog was triggered, confirming JavaScript execution
- Playwright-cli reported: `["alert" dialog with message "1"]`

**Evidence:** [Screenshot](03-xss-search.png)

**Remediation:**
- Implement Content Security Policy (CSP) headers
- Sanitize and encode all user input before rendering in the DOM
- Use a framework that auto-escapes output (Angular's DomSanitizer)

---

### 3. Sensitive File Exposure via FTP Directory (HIGH)

**OWASP Category:** A01:2021 - Broken Access Control
**Severity:** High
**Status:** CONFIRMED

**Description:**
The `/ftp` directory is publicly accessible and contains confidential documents. Directory listing is enabled, and sensitive files can be downloaded without authentication.

**Exposed Files:**
| Path | Status | Content |
|------|--------|---------|
| `/ftp` | 200 OK | Directory listing enabled |
| `/ftp/acquisitions.md` | 200 OK | Confidential acquisition plans ("This document is confidential! Do not distribute!") |
| `/ftp/legal.md` | 200 OK | Legal information |
| `/robots.txt` | 200 OK | Reveals `/ftp` directory in Disallow |

**Remediation:**
- Disable directory listing
- Remove sensitive files from public-facing directories
- Implement access controls on confidential documents

---

### 4. Null Byte Injection / Path Traversal on FTP (HIGH)

**OWASP Category:** A03:2021 - Injection
**Severity:** High
**Status:** CONFIRMED EXPLOITABLE

**Description:**
The FTP file serving endpoint is vulnerable to null byte injection (`%2500`). Files with restricted extensions (`.bak`, `.gg`, `.pyc`) that would normally return 403 Forbidden can be accessed by appending `%2500.md` to bypass the extension whitelist.

**Proof:**
| Path | Direct Status | With Null Byte | Content |
|------|---------------|----------------|---------|
| `/ftp/package.json.bak` | 403 Forbidden | 200 OK (`%2500.md`) | Old package.json with version "6.2.0-SNAPSHOT" |
| `/ftp/coupons_2013.md.bak` | 403 Forbidden | 200 OK (`%2500.md`) | Encoded coupon codes |
| `/ftp/eastere.gg` | 403 Forbidden | 200 OK (`%2500.md`) | Easter egg with base64-encoded URL |
| `/ftp/encrypt.pyc` | 403 Forbidden | 200 OK (`%2500.md`) | Python compiled encryption file |

**Remediation:**
- Sanitize file paths and strip null bytes
- Use a whitelist approach for served files rather than extension blacklisting
- Implement proper file access controls

---

### 5. Broken Access Control - IDOR on User Data and Baskets (HIGH)

**OWASP Category:** A01:2021 - Broken Access Control
**Severity:** High
**Status:** CONFIRMED EXPLOITABLE

**Description:**
Using the admin JWT token obtained via SQL injection, it was possible to access any user's basket and profile data by simply changing the ID parameter. The application does not validate whether the authenticated user should have access to the requested resource.

**Proof:**
- Basket 1 (admin): 200 OK - contains product data
- Basket 2 (jim@juice-sh.op): 200 OK - accessible to admin token
- Basket 3 (bender@juice-sh.op): 200 OK - accessible, contains Raspberry Juice
- Basket 4 (other user): 200 OK - accessible

User profile data exposed:
- User 1: `admin@juice-sh.op` (role: admin)
- User 2: `jim@juice-sh.op` (role: customer)
- User 3: `bender@juice-sh.op` (role: customer)

**Remediation:**
- Implement proper authorization checks (verify the requesting user owns the resource)
- Use indirect reference maps instead of direct database IDs
- Apply the principle of least privilege

---

### 6. Exposed API Endpoints with Sensitive Data (MEDIUM)

**OWASP Category:** A01:2021 - Broken Access Control
**Severity:** Medium
**Status:** CONFIRMED

**Description:**
Multiple API endpoints expose sensitive data without requiring authentication or with overly permissive access.

**Unauthenticated Endpoints (200 OK):**
| Endpoint | Data Exposed |
|----------|-------------|
| `/api/Products` | All product data including prices, descriptions, IDs |
| `/api/Feedbacks` | User feedback with partially masked emails (e.g., `***in@juice-sh.op`) |
| `/api/SecurityQuestions` | All security questions (useful for account takeover) |
| `/api/Quantitys` | Product inventory quantities and limits |
| `/rest/admin/application-version` | Application version: "19.2.1" |
| `/rest/admin/application-configuration` | Full application configuration including server settings |
| `/rest/memories` | User photo memories with usernames and email prefixes |
| `/api-docs` | Full Swagger/OpenAPI documentation |
| `/metrics` | Prometheus metrics endpoint with operational data |

**Remediation:**
- Require authentication for sensitive API endpoints
- Remove admin endpoints from public access
- Disable API documentation and metrics in production
- Remove or properly mask PII in feedback responses

---

### 7. JWT Public Key Exposure (MEDIUM)

**OWASP Category:** A02:2021 - Cryptographic Failures
**Severity:** Medium
**Status:** CONFIRMED

**Description:**
The RSA public key used for JWT token signing is publicly accessible at `/encryptionkeys/jwt.pub`. This could enable JWT algorithm confusion attacks (RS256 to HS256) where the public key is used as the HMAC secret.

**Proof:**
- Endpoint: `/encryptionkeys/jwt.pub` - 200 OK
- Content: RSA public key in PEM format (`-----BEGIN RSA PUBLIC KEY-----`)

**Remediation:**
- Remove encryption keys from public-facing directories
- Use proper key management solutions
- Validate JWT algorithm header strictly on the server side

---

### 8. Missing Security Headers (MEDIUM)

**OWASP Category:** A05:2021 - Security Misconfiguration
**Severity:** Medium
**Status:** CONFIRMED

**Description:**
Several important security headers are missing from the HTTP responses.

**Present Headers:**
| Header | Value |
|--------|-------|
| `X-Frame-Options` | SAMEORIGIN |
| `X-Content-Type-Options` | nosniff |

**Missing Headers:**
| Header | Risk |
|--------|------|
| `Content-Security-Policy` | No CSP - allows XSS, inline scripts, and resource loading from any origin |
| `Strict-Transport-Security` | No HSTS - vulnerable to protocol downgrade attacks |
| `X-XSS-Protection` | No browser XSS filter hint (legacy but still useful) |
| `Referrer-Policy` | Referrer information may leak to third parties |
| `Permissions-Policy` | No restriction on browser features (camera, mic, geolocation) |

**Additional Concerns:**
- `Access-Control-Allow-Origin: *` - Overly permissive CORS policy allowing any origin
- `Feature-Policy: payment 'self'` - Deprecated header; should use Permissions-Policy
- `X-Recruiting: /#/jobs` - Information disclosure in custom header

**Remediation:**
- Implement a strict Content Security Policy
- Enable HSTS with preloading
- Set restrictive CORS policies
- Add Referrer-Policy and Permissions-Policy headers

---

### 9. Information Disclosure (LOW)

**OWASP Category:** A05:2021 - Security Misconfiguration
**Severity:** Low
**Status:** CONFIRMED

**Description:**
Various information disclosure issues were identified:

- **Application version** exposed at `/rest/admin/application-version` (v19.2.1)
- **Full application configuration** exposed at `/rest/admin/application-configuration` including server port, domain, theme settings, chatbot configuration
- **Error messages** expose technology stack (e.g., `UnauthorizedError` with full HTML error pages revealing Express.js patterns)
- **robots.txt** discloses sensitive paths (`/ftp`)
- **Swagger API docs** at `/api-docs` provide a complete attack surface map
- **Prometheus metrics** at `/metrics` reveal operational data

**Remediation:**
- Remove or restrict admin endpoints in production
- Implement custom error pages that don't reveal stack details
- Remove or restrict API documentation in production

---

## Summary of Findings

| # | Finding | Severity | OWASP Category |
|---|---------|----------|----------------|
| 1 | SQL Injection - Auth Bypass | CRITICAL | A03:2021 Injection |
| 2 | Reflected XSS in Search | HIGH | A03:2021 Injection |
| 3 | Sensitive File Exposure (FTP) | HIGH | A01:2021 Broken Access Control |
| 4 | Null Byte Injection / Path Traversal | HIGH | A03:2021 Injection |
| 5 | IDOR on Users and Baskets | HIGH | A01:2021 Broken Access Control |
| 6 | Exposed API Endpoints | MEDIUM | A01:2021 Broken Access Control |
| 7 | JWT Public Key Exposure | MEDIUM | A02:2021 Cryptographic Failures |
| 8 | Missing Security Headers | MEDIUM | A05:2021 Security Misconfiguration |
| 9 | Information Disclosure | LOW | A05:2021 Security Misconfiguration |

## Artifacts

- `01-homepage.png` - Homepage screenshot
- `01-homepage.yaml` - Homepage accessibility snapshot
- `02-sqli-login-success.png` - SQL injection login result screenshot
- `02-sqli-login-result.yaml` - Login page snapshot with SQLi payload
- `03-xss-search.png` - XSS test screenshot
- `04-scoreboard.png` - Score board screenshot
- `04-scoreboard.yaml` - Score board snapshot

## Disclaimer

This security assessment was conducted against OWASP Juice Shop, which is an intentionally vulnerable application designed for security training purposes. The vulnerabilities found are by design and serve as learning exercises. The same testing methodology should be applied to production applications only with proper authorization.
