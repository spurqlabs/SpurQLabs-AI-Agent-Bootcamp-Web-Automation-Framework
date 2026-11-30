# Product Requirements Document: Demoblaze (PRODUCT STORE)

**Application URL:** https://www.demoblaze.com
**Document Type:** Product Requirements Document (PRD) — source for Epics, User Stories & Test Case derivation
**Last Verified:** 2026-11-24 (live exploration via Playwright MCP against production site)
**Scope:** Full functional specification of all pages, modals, user flows, business rules, and data entities, organized to support Epic/User Story/Test Case authoring.

---

## Table of Contents

1. [Product Overview](#1-product-overview)
2. [Goals & Success Criteria](#2-goals--success-criteria)
3. [Target Users / Personas](#3-target-users--personas)
4. [Scope](#4-scope)
5. [Assumptions & Constraints](#5-assumptions--constraints)
6. [Technology Stack & Architecture (Observed)](#6-technology-stack--architecture-observed)
7. [User Roles & Authentication Model](#7-user-roles--authentication-model)
8. [Epics & User Stories](#8-epics--user-stories)
9. [Site Structure & Navigation](#9-site-structure--navigation)
10. [Page Specifications](#10-page-specifications)
11. [Modal Specifications](#11-modal-specifications)
12. [Product Catalog](#12-product-catalog)
13. [Data Model](#13-data-model)
14. [Business Rules & Validation Summary](#14-business-rules--validation-summary)
15. [Known Issues, Risks & Test-Relevant Behaviors](#15-known-issues-risks--test-relevant-behaviors)
16. [Traceability: Epics → Candidate Test Scenarios](#16-traceability-epics--candidate-test-scenarios)
17. [Glossary](#17-glossary)

---

## 1. Product Overview

**Demoblaze** (branded as "PRODUCT STORE") is a publicly hosted demonstration e-commerce web application maintained by BlazeMeter. It simulates a real-world electronics retail site with product browsing, a shopping cart, user registration/login, and an order-placement flow. It is widely used as a stable, intentionally simple test target for UI automation practice (Selenium, Playwright, Cypress) and performance-testing demos.

### 1.1 Brand Identity

| Attribute | Value |
|-----------|-------|
| Brand Name | PRODUCT STORE |
| Parent Company | BlazeMeter |
| Contact Email | demo@blazemeter.com |
| Contact Phone | +440 123456 |
| Address | 2390 El Camino Real |
| Copyright | © Product Store |
| Page Title | STORE (consistent across all pages) |

---

## 2. Goals & Success Criteria

Since this PRD documents an existing third-party demo application (not a product under active internal development), "goals" are framed as the functional contract the application must continue to satisfy for it to remain fit for its purpose as an automation/training target:

| Goal | Success Criteria |
|------|-------------------|
| Guest users can browse the full catalog without friction | All 15 products are discoverable via Home, category filters, and direct product links |
| Guest users can complete a purchase without registering | Add-to-cart → Place Order → Purchase flow succeeds with no login required |
| Returning users can manage an account | Sign up, log in, log out all function and update the navbar state correctly |
| Core flows are automatable end-to-end | Every state-changing action (add to cart, delete, login, sign up, place order, contact) produces a deterministic, detectable confirmation (alert or DOM change) |

---

## 3. Target Users / Personas

| Persona | Description | Primary Goals |
|---------|-------------|----------------|
| **Guest Shopper** | Unauthenticated visitor browsing for electronics | Browse by category, view product details, add to cart, check out as guest |
| **Registered Shopper** | Has created an account | Log in, see personalized "Welcome `<username>`" greeting, shop as logged-in user |
| **Prospective Customer** | Visitor with a question before buying | Use the Contact form to send a message; read About Us content |
| **QA / Automation Engineer** | Uses the site as a stable automation practice target | Needs predictable selectors, deterministic alert/dialog behavior, and documented edge cases |

---

## 4. Scope

### 4.1 In Scope

- Home page: hero carousel, category navigation, paginated product grid
- Product detail page (PDP): product info, image carousel, add-to-cart
- Shopping cart: view, delete, running total, place order
- Checkout: Place Order modal, Purchase action, order confirmation
- Authentication: Sign up, Log in, Log out
- Contact Us (New Message) modal
- About Us (video) modal
- Global footer / pre-footer informational blocks

### 4.2 Out of Scope (not present in the application — confirmed by exploration)

- Product search / search bar
- Wishlist or "save for later"
- Product reviews, ratings, or Q&A on the PDP
- Quantity selector or quantity editing in cart (each "Add to cart" click adds one new line item)
- Order history / "My Orders" for logged-in users
- Password reset / "Forgot password"
- Email verification or OAuth/social login
- Admin or merchandising interface (catalog is static/pre-seeded)
- Multi-currency or tax breakdown (price label says "*includes tax" but no breakdown is shown)

---

## 5. Assumptions & Constraints

- The product catalog is static and pre-seeded; no product create/edit/delete capability is exposed to end users.
- Cart and account data are persisted by the backend (observed as surviving page navigation and reload within the same browser session); the exact persistence mechanism (server session vs. browser storage) was not independently confirmed and should be treated as an implementation detail, not a contractual guarantee.
- The application is a shared public demo instance — data created by one tester (accounts, cart entries) is not isolated from other concurrent users/testers. Automated tests should use unique, randomized usernames to avoid collisions.
- The "Date" field shown on the order confirmation did not match the actual current date during verification (see [§15.6](#156-order-confirmation-date-is-unreliable)) — do not hard-assert exact date values in tests.

---

## 6. Technology Stack & Architecture (Observed)

- **Frontend:** Vanilla HTML5/JavaScript, no SPA framework
- **CSS Framework:** Bootstrap 4 (navbar, grid, buttons, modals)
- **JS Libraries:** jQuery (DOM manipulation, AJAX), video.js (About Us video player)
- **Routing:** Multi-page application — `index.html`, `prod.html`, `cart.html`; product detail uses query parameter `prod.html?idp_=<id>`
- **Modals:** Bootstrap Modal component; all modals (Login, Sign Up, Contact, About Us, Place Order, Purchase confirmation) exist in the DOM simultaneously (`aria-hidden` when inactive) and overlay the current page without a navigation/URL change
- **Data loading:** Product grid and cart contents are populated asynchronously after initial page load — a short delay is observable between navigation and data appearing (relevant for automation wait strategies)
- **Feedback mechanism:** Native browser `alert()` dialogs are used extensively for success/error feedback (add to cart, sign up, login errors, validation errors, contact confirmation) — automation must explicitly handle these

---

## 7. User Roles & Authentication Model

### 7.1 Roles

| Role | Description |
|------|-------------|
| Guest | Unauthenticated visitor. Can browse, view product details, add to cart, and complete a purchase without logging in. |
| Registered User | Authenticated user. Can log in/out. Navbar greets them by username after login. |

### 7.2 Authentication Rules (Verified)

| Rule | Verified Behavior |
|------|--------------------|
| Registration fields | Username + Password only (no email, no confirm-password) |
| Registration required-field validation | **Yes** — submitting empty form shows alert "Please fill out Username and Password." |
| Duplicate username | Blocked — alert "This user already exist." |
| Successful sign up | Alert "Sign up successful." |
| Login fields | Username + Password |
| Login — unknown username | Alert "User does not exist." |
| Login — wrong password | Alert "Wrong password." |
| Login — success | Modal closes silently; navbar updates to show "Welcome `<username>`" and "Log out" in place of "Log in"/"Sign up"; no redirect |
| Logout | "Log out" link reverts navbar to guest state ("Log in"/"Sign up" reappear) |
| Guest checkout | Fully supported — Place Order/Purchase requires no authentication |

---

## 8. Epics & User Stories

Each story includes acceptance criteria written to be directly convertible into test cases.

### Epic 1 — Product Catalog Browsing

**Goal:** Allow any visitor to discover products via the home page, categories, and pagination.

| ID | User Story |
|----|------------|
| E1-US1 | As a guest, I want to see a grid of products on the home page, so that I can browse what's available without creating an account. |
| E1-US2 | As a guest, I want to filter products by category (Phones, Laptops, Monitors), so that I can narrow down to what I'm interested in. |
| E1-US3 | As a guest, I want to page through the product list (Previous/Next), so that I can see all products without an overwhelming single page. |
| E1-US4 | As a guest, I want to see a rotating promotional carousel on the home page, so that I'm aware of featured content. |

**Acceptance Criteria:**
- AC1: On first load of `index.html`, the product grid displays up to 9 products (unfiltered/default view), each showing image, name, price (`$<amount>`), and a truncated description.
- AC2: Clicking "Phones" shows exactly the 7 phone products (IDs 1–7); "Laptops" shows exactly 6 laptop products (IDs 8, 9, 11, 12, 13, 15); "Monitors" shows exactly 2 monitor products (IDs 10, 14). Filtering does not reload the page (no full navigation).
- AC3: On the unfiltered (all-products) view, clicking "Next" reveals the remaining 6 products (page 2 of 15 total); "Next" is unavailable/disabled on the last page; "Previous" is unavailable/disabled on the first page.
- AC4: Each category view (Phones/Laptops/Monitors) shows all of its products on a single page — no further pagination needed since none exceeds 9 items.
- AC5: The carousel auto-advances and exposes Previous/Next controls and 3 clickable slide indicators.

---

### Epic 2 — Product Details

**Goal:** Let users view full information for a single product and add it to their cart.

| ID | User Story |
|----|------------|
| E2-US1 | As a guest, I want to open a product's detail page, so that I can read its full description and price before buying. |
| E2-US2 | As a guest, I want to add a product to my cart from its detail page, so that I can purchase it later. |

**Acceptance Criteria:**
- AC1: Navigating to `prod.html?idp_=<id>` displays the product name (H2), price with "*includes tax" suffix (H3), a "Product description" label, the full description text, and an "Add to cart" action.
- AC2: Clicking "Add to cart" triggers a native `alert()` with the exact text "Product added"; no login is required.
- AC3: There is no quantity selector on the PDP — each click of "Add to cart" adds exactly one line item to the cart.
- AC4: Clicking "Add to cart" multiple times for the same product adds multiple, separate line items (no automatic merge/quantity increment) — see Epic 3, AC3.
- AC5: Navigating to a product detail page with an invalid/non-existent `idp_` value is a candidate exploratory/negative scenario (behavior not fully characterized during this pass — recommend a dedicated exploration before writing test cases for this case).

---

### Epic 3 — Shopping Cart Management

**Goal:** Let users review, adjust, and total the contents of their cart.

| ID | User Story |
|----|------------|
| E3-US1 | As a guest or registered user, I want to view all items I've added to my cart with their prices and a running total, so that I know what I'm about to pay. |
| E3-US2 | As a guest or registered user, I want to delete an individual item from my cart, so that I can remove something I no longer want. |
| E3-US3 | As a guest or registered user, I want my cart to proceed to checkout, so that I can complete my purchase. |

**Acceptance Criteria:**
- AC1: `cart.html` displays a table (`Pic | Title | Price | x`) populated asynchronously; the Total section shows the sum of all line-item prices with no currency symbol prefix.
- AC2: Each cart row has an independent "Delete" link; clicking it removes only that specific line item (even when two rows are the same product) and recalculates the Total. There is a brief (~1–2s) delay before the updated table renders — tests should wait for the row count/total to stabilize rather than asserting immediately.
- AC3: Adding the same product twice from its PDP results in **two separate rows** in the cart table with the same title/price, and the Total reflects both (e.g., two $650 items sum to $1300) — there is no quantity column or consolidation.
- AC4: An empty cart renders the table header with no data rows and a blank/empty Total heading.
- AC5: The "Place Order" button is present and clickable **even when the cart is empty** — see [§15.1](#151-checkout-is-possible-with-an-empty-cart) for the resulting edge-case behavior.

---

### Epic 4 — Checkout & Order Placement

**Goal:** Let a user convert cart contents into a completed order.

| ID | User Story |
|----|------------|
| E4-US1 | As a shopper, I want to enter my order/payment details in a single form, so that I can complete my purchase. |
| E4-US2 | As a shopper, I want to be told which fields are mandatory if I forget them, so that I can correct my submission. |
| E4-US3 | As a shopper, I want to receive a clear confirmation after purchase, so that I know the order succeeded and have a reference ID. |
| E4-US4 | As a shopper, I want my cart cleared after a successful purchase, so that I don't accidentally buy the same items twice. |

**Acceptance Criteria:**
- AC1: Clicking "Place Order" opens a modal pre-displaying "Total: `<amount>`" (read-only) and six input fields: Name, Country, City, Credit card, Month, Year.
- AC2: Clicking "Purchase" with **Name and/or Credit card empty** shows the alert "Please fill out Name and Creditcard." and does **not** complete the order. **Country, City, Month, and Year are not required** — Purchase succeeds even when those four fields are left blank.
- AC3: Clicking "Purchase" with Name and Credit card both populated (regardless of their content — no format/Luhn/date-range validation is applied) completes the order and replaces the modal content with a "Thank you for your purchase!" confirmation showing: Id (generated order ID), Amount, Card Number, Name, and Date.
- AC4: After clicking "OK" on the confirmation, the user is returned to the home page and the cart is empty on subsequent visits to `cart.html`.
- AC5: Month/Year/Country/City accept arbitrary free text with no format, range, or type validation (e.g., a non-numeric "Month" value is accepted).

---

### Epic 5 — User Account Management

**Goal:** Let visitors create an account and authenticate.

| ID | User Story |
|----|------------|
| E5-US1 | As a visitor, I want to create an account with a username and password, so that I can be recognized on return visits. |
| E5-US2 | As a visitor, I want to be prevented from registering a username that's already taken, so that accounts stay unique. |
| E5-US3 | As a registered user, I want to log in with my credentials, so that I can access my account state. |
| E5-US4 | As a registered user, I want clear error feedback for wrong password or unknown username, so that I understand why login failed. |
| E5-US5 | As a logged-in user, I want to log out, so that my session ends and the navbar reflects guest state. |

**Acceptance Criteria:**
- AC1: Sign Up modal has Username and Password fields only; submitting with either blank shows alert "Please fill out Username and Password."
- AC2: Submitting valid, unique Username/Password shows alert "Sign up successful."
- AC3: Submitting a Username that already exists shows alert "This user already exist." (note: non-standard grammar is the actual production copy).
- AC4: Log In modal has Username and Password fields; submitting a username that has never been registered shows "User does not exist."; submitting a registered username with the wrong password shows "Wrong password."
- AC5: Logging in successfully closes the modal (no page redirect) and updates the navbar to show "Welcome `<username>`" and a "Log out" link in place of "Log in"/"Sign up".
- AC6: Clicking "Log out" reverts the navbar to the guest state.

---

### Epic 6 — Customer Contact

**Goal:** Let any visitor send a message to the store.

| ID | User Story |
|----|------------|
| E6-US1 | As a visitor, I want to send a message with my contact details, so that the store can get back to me. |

**Acceptance Criteria:**
- AC1: The Contact modal ("New message") has Contact Email, Contact Name, and Message fields.
- AC2: Clicking "Send message" — **even with all fields left empty** — shows the alert "Thanks for the message!!" (no client- or server-side required-field validation was observed for this form, unlike Sign Up and Purchase).
- AC3: There is no visible record of sent messages anywhere in the UI (no confirmation screen beyond the alert, no message history).

---

### Epic 7 — Informational / Static Content

**Goal:** Provide brand/trust content without requiring navigation away from the current page.

| ID | User Story |
|----|------------|
| E7-US1 | As a visitor, I want to watch an "About Us" video, so that I can learn more about the brand. |
| E7-US2 | As a visitor, I want to see contact/address info in the footer on every page, so that I can reach the company without hunting for a contact page. |

**Acceptance Criteria:**
- AC1: Clicking "About us" opens a modal containing an embedded video player (video.js) with a "Play Video" control.
- AC2: Every page (Home, PDP, Cart) renders an identical pre-footer with three columns: "About Us" blurb, "Get in Touch" (address/phone/email), and the brand name, followed by a one-line copyright footer.

---

## 9. Site Structure & Navigation

### 9.1 Global Navigation Bar (present on every page)

| Element | Type | Target / Behavior |
|---------|------|--------------------|
| PRODUCT STORE logo | Link | `index.html` |
| Home | Nav link | `index.html`, shows `(current)` indicator |
| Contact | Nav link | Opens Contact ("New message") modal |
| About us | Nav link | Opens About Us modal (video player) |
| Cart | Nav link | `cart.html` |
| Log in | Nav link (guest state) | Opens Log In modal |
| Sign up | Nav link (guest state) | Opens Sign Up modal |
| Welcome `<username>` / Log out | Nav links (authenticated state, replace Log in/Sign up area) | Display current user / end session |

### 9.2 Footer / Pre-Footer

Identical on every page:

| Column | Heading | Content |
|--------|---------|---------|
| Left | About Us | "We believe performance needs to be validated at every stage of the software development cycle and our open source compatible, massively scalable platform makes that a reality." |
| Middle | Get in Touch | Address: 2390 El Camino Real / Phone: +440 123456 / Email: demo@blazemeter.com |
| Right | PRODUCT STORE | Brand name |

Final line: `Copyright © Product Store`

---

## 10. Page Specifications

### 10.1 Home Page (`index.html`)

- **Hero carousel:** 3 auto-advancing slides, Previous/Next buttons, 3 clickable indicators.
- **Category sidebar:** "CATEGORIES" header (returns to all-products view) + Phones / Laptops / Monitors links; active category gets a visual "active" state.
- **Product grid:** card per product (image, name as H4 link, price as H5, truncated description); default/unfiltered view paginates 9 then 6 products across two pages.
- **Pagination:** Previous/Next controls below the grid.

### 10.2 Product Detail Page (`prod.html?idp_=<id>`)

- Left: image carousel (3 indicators, Previous/Next).
- Right: Name (H2), Price with tax note (H3), "Product description" label + full text, "Add to cart" action.
- No reviews/ratings/Q&A section exists on this page.

### 10.3 Cart Page (`cart.html`)

- Products table: `Pic | Title | Price | x` (x = Delete link), populated asynchronously.
- Total section (H2 "Total" + dynamic amount) and "Place Order" button.
- Table/]total render empty immediately after navigation, then populate a moment later — automation should wait for content rather than asserting on first paint.

---

## 11. Modal Specifications

All modals are Bootstrap 4 modals that overlay the current page (no URL/navigation change) and coexist in the DOM (inactive ones are `aria-hidden`).

| Modal | Trigger | Fields | Required-field validation |
|-------|---------|--------|----------------------------|
| Log In | "Log in" nav link | Username, Password | Server-side only (wrong user/password → alert) |
| Sign Up | "Sign up" nav link | Username, Password | **Yes** — "Please fill out Username and Password." |
| Contact (New message) | "Contact" nav link | Contact Email, Contact Name, Message | **No** — succeeds even empty |
| About Us | "About us" nav link | — (video player only) | N/A |
| Place Order | "Place Order" button on Cart | Name, Country, City, Credit card, Month, Year | **Partial** — Name & Credit card required ("Please fill out Name and Creditcard."); Country/City/Month/Year optional |
| Purchase confirmation | Successful Purchase submit | Read-only: Id, Amount, Card Number, Name, Date | N/A |

---

## 12. Product Catalog

### 12.1 Phones (7 products)

| ID | Product Name | Price | Key Specs |
|----|-------------|-------|-----------|
| 1 | Samsung galaxy s6 | $360 | 1.5GHz octa-core Exynos 7420, 3GB RAM, 32GB storage (non-expandable) |
| 2 | Nokia lumia 1520 | $820 | 2.2GHz quad-core Snapdragon 800, 2GB RAM |
| 3 | Nexus 6 | $650 | 2.7GHz quad-core Snapdragon 805, 3GB RAM |
| 4 | Samsung galaxy s7 | $800 | 1.6GHz octa-core, 4GB RAM, 32GB storage (expandable to 200GB) |
| 5 | Iphone 6 32gb | $790 | 1GB RAM, 16GB storage, 8MP rear / 1.2MP front camera |
| 6 | Sony xperia z5 | $320 | 5.20" display, 1080×1920, 424 PPI |
| 7 | HTC One M9 | $700 | 1.5GHz octa-core Snapdragon 810, 3GB RAM, 32GB (expandable to 128GB) |

### 12.2 Laptops (6 products)

| ID | Product Name | Price | Key Specs |
|----|-------------|-------|-----------|
| 8 | Sony vaio i5 | $790 | Ultraportable, lighter than 13" MacBook Pro |
| 9 | Sony vaio i7 | $790 | Higher-res display, more storage, Blu-ray drive |
| 11 | MacBook air | $700 | 1.6GHz dual-core i5 (Turbo Boost 2.7GHz), configurable to i7 |
| 12 | Dell i7 8gb | $700 | i7-6500U 2.5GHz, 8GB DDR4, 1TB HDD, 15.6" FHD touch |
| 13 | 2017 Dell 15.6 Inch | $700 | i7-7500U 2.7GHz, 8GB DDR4 2400MHz, 1TB, 360° hinge |
| 15 | MacBook Pro | $1100 | 13"/15" models with Touch Bar |

### 12.3 Monitors (2 products)

| ID | Product Name | Price | Key Specs |
|----|-------------|-------|-----------|
| 10 | Apple monitor 24 | $400 | 27" IPS LCD, 2560×1440, 178° viewing angle, 1000:1 contrast, 12ms response |
| 14 | ASUS Full HD | $230 | ASUS VS247H-P 23.6" Full HD |

**Total catalog size: 15 products.** Note the non-sequential ID scheme: IDs 1–9 = phones + 2 laptops, ID 10 = a monitor, IDs 11–13 = laptops, ID 14 = a monitor, ID 15 = a laptop. No products exist beyond ID 15 in the standard catalog.

---

## 13. Data Model

### 13.1 Product

| Field | Type | Example | Notes |
|-------|------|---------|-------|
| `idp_` | Integer | `1` | URL query parameter; product primary key |
| `name` | String | "Samsung galaxy s6" | H4 on cards, H2 on PDP |
| `price` | Integer | `360` | USD, no decimals |
| `description` | String | "The Samsung Galaxy S6 is powered by..." | |
| `category` | String | phone / notebook / monitor | Drives category filter |

### 13.2 Cart Line Item

| Field | Type | Notes |
|-------|------|-------|
| `product_name` | String | Title column |
| `price` | Integer | Price column, no `$` prefix |
| row identity | — | Each "Add to cart" click creates an independent row, even for the same product |

### 13.3 Order (Place Order submission)

| Field | Required | Validation |
|-------|----------|------------|
| `name` | **Yes** | Non-empty only; no format rule |
| `country` | No | Free text |
| `city` | No | Free text |
| `credit_card` | **Yes** | Non-empty only; no Luhn/format/length check |
| `month` | No | Free text, no numeric/range check |
| `year` | No | Free text, no numeric/range check |
| `total` | N/A | Derived from cart at time of order; read-only |

### 13.4 User Account

| Field | Type | Notes |
|-------|------|-------|
| `username` | String | Unique (enforced); shown in navbar after login |
| `password` | String | No complexity rules observed |

### 13.5 Contact Message

| Field | Required | Notes |
|-------|----------|-------|
| `contact_email` | No | No format validation |
| `contact_name` | No | |
| `message` | No | |

---

## 14. Business Rules & Validation Summary

| Rule | Applies To | Verified Behavior |
|------|-----------|---------------------|
| Required fields | Sign Up | Username + Password both required |
| Required fields | Place Order | Only Name + Credit card required; Country/City/Month/Year optional |
| Required fields | Contact form | None required |
| Required fields | Login | Both fields needed to attempt auth; failure messages differ by cause (unknown user vs. wrong password) |
| Uniqueness | Username | Enforced at sign-up; duplicate blocked with explicit message |
| Quantity model | Cart | No quantity field; repeat "Add to cart" clicks create additional independent rows |
| Cart clearing | Post-purchase | Cart is emptied immediately after a successful Purchase |
| Checkout guard | Empty cart | **Not enforced** — Purchase can succeed with 0 items as long as Name & Credit card are filled, producing a $0 order (see §15.1) |
| Payment validation | Credit card | None — any non-empty string is accepted |
| Session/auth guard | Checkout | None — guest checkout fully supported |

---

## 15. Known Issues, Risks & Test-Relevant Behaviors

### 15.1 Checkout is possible with an empty cart

Clicking "Place Order" on an empty cart still opens the modal (Total shows blank), and submitting Name + Credit card completes a **$0 order** with a valid-looking confirmation (Id, "Amount: 0 USD", Card Number, Name, Date). This is a strong candidate for a negative/boundary test case and a potential product defect if a real order should never be placed with zero line items.

### 15.2 Duplicate cart line items, no quantity consolidation

Adding the same product twice produces two separate table rows rather than a single row with quantity = 2. Any test or report that assumes "distinct product = distinct row" must account for this; conversely, deleting one row of a duplicated product removes only that single unit, not all units of that product (verified — the second unit remained after deleting the first).

### 15.3 Inconsistent validation coverage across forms

Sign Up and Place Order enforce required fields via alert; the Contact form does not. This asymmetry should be called out explicitly in test design (don't assume all forms behave the same way) and is a candidate UX-consistency improvement if this were a live product.

### 15.4 Heavy reliance on native browser `alert()` dialogs

Add to cart, sign up (success/duplicate), login (wrong password/unknown user), place order validation, and contact confirmation all use native `alert()`. Automated tests must register a dialog handler before triggering the action, or the test will hang/time out waiting on the blocked main thread.

### 15.5 Asynchronous rendering delay

Both the home page product grid and the cart table render empty immediately after navigation and populate ~1–2 seconds later via AJAX. Tests should use content-based waits (e.g., wait for a row count or specific text) rather than fixed short timeouts or immediate assertions.

### 15.6 Order confirmation "Date" is unreliable

During verification (actual date 2026-11-24), the order confirmation consistently displayed "Date: 24/10/2026" across two separate purchases. This does not match the real calendar date, suggesting the backend's date source is unreliable or environment-specific. Do not assert an exact expected date in automated tests; if asserting on this field, validate format/presence only.

### 15.7 Non-unique category sidebar IDs

All three category links (Phones/Laptops/Monitors) were observed sharing structurally similar DOM patterns; category filtering should be targeted by link text or the underlying `onclick`/category slug rather than assuming unique element IDs.

### 15.8 No product search, wishlist, or order history

Confirmed absent anywhere in the UI — do not design test cases or stories around these capabilities without a corresponding product decision to add them.

### 15.9 Shared public demo environment

The catalog is shared across all users of the public demoblaze.com site; created accounts and contact messages are not sandboxed per tester. Automated suites should always generate unique usernames (e.g., timestamp/random suffix) to avoid "This user already exist." collisions between parallel test runs.

---

## 16. Traceability: Epics → Candidate Test Scenarios

This section is a starting index for test-case authoring; detailed test cases should be written per story's acceptance criteria.

| Epic | High-value scenarios to cover |
|------|-------------------------------|
| E1 — Catalog Browsing | Default grid count/content; each category's exact product set; pagination boundaries (first/last page); carousel navigation |
| E2 — Product Details | PDP content matches catalog data; add-to-cart alert text and timing; repeated add-to-cart clicks |
| E3 — Cart Management | Running total correctness with 1/N items and duplicates; delete affecting only the targeted row; empty-cart rendering |
| E4 — Checkout | Required-field enforcement (Name/Credit card); optional-field omission still succeeds; confirmation content; cart cleared post-purchase; **empty-cart purchase edge case** |
| E5 — Account Management | Successful sign up; duplicate username rejection; required-field enforcement; login success/wrong password/unknown user; logout reverts navbar |
| E6 — Contact | Message send with and without fields populated (confirming the no-validation behavior) |
| E7 — Informational Content | About Us video opens/plays; footer content consistency across all three pages |

---

## 17. Glossary

| Term | Definition |
|------|-----------|
| `idp_` | URL query parameter identifying a product on the product detail page |
| PDP | Product Detail Page (`prod.html`) |
| Cart | The list of products a user has added, shown on `cart.html`, with an independent row per "Add to cart" action |
| Place Order | The checkout action that opens the order-details form modal |
| Purchase | The final submission button within the Place Order modal that completes the order |
| Guest Checkout | Completing a purchase without being logged in |
| Bootstrap Modal | The Bootstrap 4 overlay component used for Login, Sign Up, Contact, About Us, Place Order, and Purchase confirmation |

---

*End of Document*

**Document stats:**
- Pages covered: 3 (`index.html`, `prod.html`, `cart.html`)
- Modals covered: 6 (Login, Sign Up, Contact, About Us, Place Order, Purchase confirmation)
- Products catalogued: 15 (7 Phones, 6 Laptops, 2 Monitors)
- Epics defined: 7 | User stories: 22
- Known issues / test-relevant behaviors: 9
