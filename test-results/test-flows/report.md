# Test Flows Report — saucedemo.com

**URL:** https://www.saucedemo.com  
**User:** standard_user  
**Date:** 2026-03-09T02:10:05.582Z  
**Total:** 10 | **Passed:** 10 | **Failed:** 0  
**Total Duration:** 18728ms  

## Summary

| # | Flow | Status | Duration | Details |
|---|------|--------|----------|---------|
| 1 | Flow 1 — Valid Login | PASS | 12638ms | Redirected to /inventory.html |
| 2 | Flow 2 — Invalid Login (negative) | PASS | 1235ms | Error msg: Epic sadface: Username and password do not match any user in this service |
| 3 | Flow 3 — Browse Inventory | PASS | 276ms | Found 6 products (expected 6) |
| 4 | Flow 4 — Add Item to Cart | PASS | 260ms | Cart badge: 1 |
| 5 | Flow 5 — Remove Item from Cart | PASS | 295ms | Badge visible after remove: false |
| 6 | Flow 6 — Full Checkout (E2E Purchase) | PASS | 1023ms | Confirmation: "Thank you for your order!" |
| 7 | Flow 7 — Sort Products (Price low-to-high) | PASS | 732ms | Prices: 7.99, 9.99, 15.99, 15.99, 29.99, 49.99 |
| 8 | Flow 8 — Cart Badge Count (multiple items) | PASS | 976ms | Badge: 3, expected: 3 |
| 9 | Flow 9 — Product Detail Page | PASS | 196ms | Product: "Sauce Labs Onesie" |
| 10 | Flow 10 — Logout | PASS | 1097ms | Returned to login page |

## Screenshots

### 01-login-page
![01-login-page.png](./01-login-page.png)

### 01-login-success
![01-login-success.png](./01-login-success.png)

### 02-invalid-login
![02-invalid-login.png](./02-invalid-login.png)

### 03-inventory
![03-inventory.png](./03-inventory.png)

### 04-add-to-cart
![04-add-to-cart.png](./04-add-to-cart.png)

### 05-remove-from-cart
![05-remove-from-cart.png](./05-remove-from-cart.png)

### 06a-item-added
![06a-item-added.png](./06a-item-added.png)

### 06b-cart
![06b-cart.png](./06b-cart.png)

### 06c-checkout-info
![06c-checkout-info.png](./06c-checkout-info.png)

### 06d-checkout-overview
![06d-checkout-overview.png](./06d-checkout-overview.png)

### 06e-checkout-complete
![06e-checkout-complete.png](./06e-checkout-complete.png)

### 07-sort-lohi
![07-sort-lohi.png](./07-sort-lohi.png)

### 08-badge-count
![08-badge-count.png](./08-badge-count.png)

### 09-product-detail
![09-product-detail.png](./09-product-detail.png)

### 10-logout
![10-logout.png](./10-logout.png)

## HTML Snapshots

- [01-login-page.html](./01-login-page.html)
- [03-inventory.html](./03-inventory.html)
- [06b-cart.html](./06b-cart.html)
- [06d-checkout-overview.html](./06d-checkout-overview.html)
- [06e-checkout-complete.html](./06e-checkout-complete.html)
- [09-product-detail.html](./09-product-detail.html)
