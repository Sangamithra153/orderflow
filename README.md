# OrderFlow – Commerce Order Management Console

> **Thoughtful Commerce. Seamless Fulfilment.**  
> A boutique, production-grade commerce order management console engineered for phone-order retail teams and store fulfilment operations.  
> Built for the **Fynd Full Stack Developer (SDE 1) Hackathon**.

---

## 🏆 Quick Demo Credentials & Guide for Judges & Evaluators

Welcome judges! You can explore the live application immediately without manual configuration or typing credentials.

### 🔑 Pre-Seeded Staff Accounts

The application automatically seeds 4 realistic staff accounts into MySQL. On the **Login Page (`/login`)**, you can click any of the **one-click autofill buttons** in the *"Quick Demo Accounts"* section:

| Role | Staff Name | Email Address | Password | Permissions & Features to Evaluate |
|---|---|---|---|---|
| **Store Manager** ⭐ *(Recommended)* | Sunita Rao | `manager@orderflow.internal` | `manager123` | **Full Store Control**: Access to Dashboard, Operations Center, Analytics, Orders, Inventory, plus the exclusive **Staff Approvals Console** (`/staff`) to approve or reject pending staff registrations. |
| **Operations Staff** | Aarav Patel | `aarav@orderflow.internal` | `ops123` | **Front-of-House**: Taking phone orders, 4-step checkout, tracking delivery places (city/state), search, and CSV export. |
| **Fulfilment Staff** | Vikram Malhotra | `vikram@orderflow.internal` | `fulfil123` | **Warehouse & Packing**: Stepping orders through `PLACED` → `PACKED` → `SHIPPED`, and viewing inventory restock alerts. |
| **Pending Staff** *(New Hire)* | Rohan Verma | `rohan@orderflow.internal` | `rohan123` | **Approval Gate Evaluation**: Signing in with this account immediately triggers the **`403 Forbidden`** security alert (*"Account pending approval from Store Manager"*). Log in as Manager to approve him! |

---

### ⚡ 2-Minute Evaluator Tour (Step-by-Step)

1. **Boutique Storefront (`/`)**: Open `http://localhost:5173/` to view the Hallmark Kiln-inspired landing page with editorial commerce imagery. Click **Get Started** or **Staff Sign In**.
2. **Instant Sign-In (`/login`)**: Under *"Quick Demo Accounts"*, click **Store Manager** and click **Sign In**.
3. **Operations Center (`/operations`)**: Inspect dynamic store telemetry, clickable actionable alerts (e.g. *"3 orders are awaiting packing"*), and the real database audit feed (`operational_activities`).
4. **Phone Order Intake & Catalogue (`/create-order`)**: Browse 6 seeded commerce products. Notice stock indicators (`In Stock`, `Low Stock ≤5`, `Out of Stock`). Add items to the cart (the out-of-stock Wireless Speaker is locked).
5. **4-Step Checkout Wizard (`/checkout`)**:
   - *Step 1*: Review line-item quantities and live subtotals.
   - *Step 2*: Capture Customer Name, Phone, and Delivery Address (City, State, Indian PIN Code).
   - *Step 3*: Pre-submission order summary review.
   - *Step 4*: Successful placement screen with generated reference (e.g., `ORD-261128134237-8941`).
6. **Order Search by Delivery Place (`/orders`)**: 
   - Notice the dedicated **Delivery Place** column displaying City, State, and street address with a terracotta `MapPin`.
   - Search by city (e.g. type `"Bengaluru"` or `"Kolkata"`) to instantly filter orders.
   - Click **Export Orders (CSV)** to download a clean CSV file matching active filters.
7. **Fulfilment Stepper & Safe Cancellation (`/orders/:id`)**:
   - Open any order to see the visual horizontal stepper.
   - Advance from `PLACED` → `Mark Packed` → `Mark Shipped`.
   - Test safe cancellation on a placed/packed order: stock is atomically restored in MySQL, and repeated cancellation is rejected with `HTTP 400`.
8. **Analytics Dashboard (`/analytics`)**:
   - Inspect Net Revenue (`BigDecimal`, strictly excluding cancelled orders), Total Orders, AOV, Units Sold, and Cancellation Rate.
   - Toggle the interactive SVG revenue chart between `Daily`, `Weekly`, and `Monthly`.
   - View the ranked Best-Selling Products leaderboard and click **Export Report (CSV)**.
9. **Smart Inventory Restock Recommendations (`/inventory`)**:
   - Switch to the **Smart Restock Recommendations** tab.
   - Adjust the **Reorder Target** (e.g. 20) or **Low Stock Threshold** (e.g. 5) to see real-time suggested restock units (`Target - Current Stock`) and estimated replenishment costs.
   - Click **Export Inventory (CSV)**.
10. **Staff Approval Workflow (`/staff`)**:
    - As Store Manager, click **Staff Approvals** in the sidebar (alert badge shows pending applicants).
    - Review Rohan Verma's application and click **Approve** (green tick).
    - Sign out and sign in with Rohan's account (`rohan@orderflow.internal` / `rohan123`) – access is now granted!

---

### 🚀 Running the Project in 2 Commands

```powershell
# Terminal 1: Backend (Spring Boot 3 / Java 21)
cd backend
mvn spring-boot:run "-Dspring-boot.run.jvmArguments=-XX:+EnableDynamicAgentLoading"
# API running on http://localhost:8080

# Terminal 2: Frontend (React 18 / Vite 6)
cd frontend
npm install
npm run dev
# Web Console running on http://localhost:5173
```
*Note: MySQL must be running on `localhost:3306` with user `root` and password `root123` (or set `$env:DB_PASSWORD`). All 18 automated tests can be verified at any time with `mvn test`.*

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Complete Feature Matrix](#2-complete-feature-matrix)
3. [Page-by-Page Website & UI Tour](#3-page-by-page-website--ui-tour)
   - [Landing Page (`/`)](#landing-page-)
   - [Authentication & Registration (`/login`)](#authentication--registration-login)
   - [Staff Approval Console (`/staff`)](#staff-approval-console-staff)
   - [Operations Dashboard (`/dashboard`)](#operations-dashboard-dashboard)
   - [Product Catalogue & Order Creation (`/create-order`)](#product-catalogue--order-creation-create-order)
   - [4-Step Checkout Wizard (`/checkout`)](#4-step-checkout-wizard-checkout)
   - [Order Listing & Place Search (`/orders`)](#order-listing--place-search-orders)
   - [Order Details & Fulfilment Stepper (`/orders/:id`)](#order-details--fulfilment-stepper-ordersid)
   - [Inventory Management Console (`/inventory`)](#inventory-management-console-inventory)
4. [Design System & Aesthetics (Hallmark Kiln)](#4-design-system--aesthetics-hallmark-kiln)
5. [Business Logic & Consistency Rules](#5-business-logic--consistency-rules)
   - [Atomic Stock Management & Concurrency Locking](#atomic-stock-management--concurrency-locking)
   - [Fulfilment State Machine](#fulfilment-state-machine)
   - [Safe Cancellation & Exact-Once Restock](#safe-cancellation--exact-once-restock)
   - [Staff Onboarding & Approval Lifecycle](#staff-onboarding--approval-lifecycle)
6. [Technology Stack](#6-technology-stack)
7. [System Architecture & Database Schema](#7-system-architecture--database-schema)
8. [Prerequisites & Environment Setup](#8-prerequisites--environment-setup)
9. [Running the Application](#9-running-the-application)
10. [Default Seed Data & Demo Credentials](#10-default-seed-data--demo-credentials)
11. [REST API Reference](#11-rest-api-reference)
12. [Automated Testing Suite](#12-automated-testing-suite)
13. [Acceptance Scenarios & Verification](#13-acceptance-scenarios--verification)
14. [Troubleshooting & FAQs](#14-troubleshooting--faqs)

---

## 1. Executive Summary

**OrderFlow** bridges the gap between chaotic phone-order spreadsheets and enterprise-level retail fulfilment. In boutique retail environments, operations teams frequently take orders over the phone. Without strict system guardrails, staff accidentally accept orders for unavailable stock, misplace delivery instructions, duplicate order entries, or lose track of packaging and dispatch workflows.

OrderFlow provides a single, cohesive command center that:
- **Prevents Overselling**: Pessimistic database row locks (`PESSIMISTIC_WRITE`) ensure stock cannot be concurrently overallocated. If any line item in a multi-item order is unavailable, the entire order is rejected, preserving stock integrity.
- **Enforces Fulfilment Progression**: Rigid server-side state machines ensure orders strictly follow `PLACED` → `PACKED` → `SHIPPED`. Unauthorised status skipping is rejected on the server.
- **Secures Staff Access**: New staff registrations are placed in a `PENDING_APPROVAL` queue. Only authorized Store Managers can approve or reject new members before they can access store operations.
- **Guarantees Idempotent Cancellation**: Orders can only be cancelled from `PLACED` or `PACKED` stages. Stock is restored exactly once; repeat cancellation attempts are rejected.
- **Preserves Full Historical Context**: Customer profiles, delivery addresses (with city, state, and PIN), order notes, and price snapshots survive restarts in MySQL.

---

## 2. Complete Feature Matrix

| Domain | Feature | Description |
|---|---|---|
| **Public Storefront** | Brand Hero & Navigation | Editorial hero banner with Boska serif typography, value propositions, and live CTAs. |
| **Public Storefront** | Feature Highlights | Four boutique cards showcasing Order Creation, Smart Inventory, Order Tracking, and Fulfilment. |
| **Access Control** | Staff Authentication | Email/password sign-in with instant role detection and local session persistence. |
| **Access Control** | Staff Self-Registration | Self-service sign-up for new employees with role selection (`OPERATIONS_STAFF` or `FULFILMENT_STAFF`). |
| **Access Control** | Manager Approval Gate | New accounts start in `PENDING_APPROVAL`. Store Managers must explicitly review and approve them before sign-in is granted. |
| **Access Control** | Role-Based Navigation | Store Managers see a pending approval badge and have exclusive access to `/staff`. |
| **Catalog & Cart** | Live Stock Indicators | Real-time badges for *In Stock*, *Low Stock (≤5 units)*, and *Out of Stock*. |
| **Catalog & Cart** | Stock-Constrained Cart | Increments are physically clamped by available stock; out-of-stock items cannot be added. |
| **Catalog & Cart** | Slide-Over Cart Drawer | Quick-access slide-out panel accessible from any screen without losing current context. |
| **Checkout** | Step 1: Cart Review | Line-item quantities, subtotal calculations, and item deletion. |
| **Checkout** | Step 2: Customer Capture | Full Name, Phone (10 digits), Email, Address Lines 1 & 2, City, State, PIN code (6 digits), and Delivery Notes. |
| **Checkout** | Step 3: Order Review | Complete pre-submission audit showing shipping details, ordered products, and total price. |
| **Checkout** | Step 4: Confirmation | Live Order Reference generation (`ORD-YYMMDDHHMMSS-XXXX`), recipient summary, and direct links to tracking. |
| **Fulfilment** | Order Status Pipeline | Server-validated progression: `PLACED` → `PACKED` → `SHIPPED`. |
| **Fulfilment** | Safe Order Cancellation | Dedicated cancel action available only in `PLACED` or `PACKED`. Restores stock to catalog atomically. |
| **Order Search** | Multi-Field Search | Search bar queries **Order Reference**, **Customer Name**, and **Delivery City / Place** simultaneously. |
| **Order Search** | Status Filtering | Segment orders instantly by `ALL`, `PLACED`, `PACKED`, `SHIPPED`, or `CANCELLED`. |
| **Order Tracking** | Delivery Place Column | Table view displays the destination city & state with a terracotta MapPin icon and street address. |
| **Order Tracking** | Fulfilment Stepper | Visual vertical & horizontal progress tracker showing stage completion, timestamps, and active state. |
| **Operations Center** | Real-Time Operations Telemetry | Dynamic summary of orders awaiting packing, awaiting shipment, shipped, cancelled, and stock risks. |
| **Operations Center** | Actionable Staff Alerts | Clickable alert cards navigating directly to relevant filtered order queues or inventory lists. |
| **Operations Center** | Activity Audit History | Persistent database log (`operational_activities`) tracking real order creation, packing, dispatch, cancellations, and restocks. |
| **Analytics** | KPI Revenue & Velocity | Real-time Net Revenue (BigDecimal), Total Orders, AOV, Total Units Sold, and Cancellation Rate. |
| **Analytics** | Revenue Velocity Breakdown | Interactive daily, weekly, and monthly revenue performance with time-period selection. |
| **Analytics** | Order Volume Trends | Historical volume breakdown showing intake, packing, dispatch, and cancellation distribution. |
| **Analytics** | Best-Selling Products | Ranked leaderboard of top products by units sold and revenue from valid transactions. |
| **Analytics** | Cancellation Telemetry | Deep cancellation analytics tracking lost revenue, cancellation percentage, and trends. |
| **Inventory Intelligence** | Smart Restock Recommendations | Configurable rule engine (`Reorder Target - Current Stock`) calculating suggested restock quantities and estimated costs without altering stock. |
| **CSV Export** | Orders CSV Export | Export all or active filter-matched orders (Ref, Date, Customer, Phone, Total, Status). |
| **CSV Export** | Inventory CSV Export | Export complete catalog stock breakdown (Name, SKU, Category, Price, Stock, Status). |
| **CSV Export** | Analytics Report Export | Export comprehensive analytics report with financial KPIs and top product velocity. |
| **Inventory** | Live Stock Telemetry | Metrics showing total SKUs, active stock units, low-stock count, and out-of-stock items. |
| **Operations Dashboard** | KPI Executive Cards | High-level metrics for revenue, active orders, packed orders, and inventory risk indicators. |
| **Persistence** | Relational Database | Backed by MySQL 8.x with transactional integrity (`@Transactional`) across all updates. |

---

## 3. Page-by-Page Website & UI Tour

### Landing Page (`/`)
- **Route**: `http://localhost:5173/`
- **Purpose**: Welcoming brand storefront and entry portal.
- **Key Elements**:
  - **Header & Navigation**: OrderFlow wordmark, nav links (*Features*, *Catalogue*, *Console*), and a **Staff Sign In** button.
  - **Hero Section**: 
    - Tagline: *"Thoughtful Commerce. Seamless Fulfilment."*
    - Value proposition: *"A boutique order management and fulfilment console designed for retail teams taking phone orders, managing stock, and delighting customers."*
    - Primary CTA: **Get Started** (routes to `/dashboard` or `/login`).
    - Secondary CTA: **Explore Platform** (smooth scrolls to features).
  - **Hero Editorial Collage**: Premium imagery highlighting boutique retail items (stoneware mugs, organic cotton totes, leather-bound notebooks).
  - **Feature Showcase**: 4 boutique cards:
    1. *Easy Order Creation*: Swift phone-order intake with live stock limits.
    2. *Smart Inventory Management*: Real-time stock counts and low-inventory warnings.
    3. *Order Tracking*: Real-time visibility with destination place details and customer history.
    4. *Seamless Fulfilment*: Rigid progression from packing to shipping without missing a beat.
  - **Footer**: Brand statement, copyright, and direct access links.

---

### Authentication & Registration (`/login`)
- **Route**: `http://localhost:5173/login`
- **Purpose**: Authenticate existing employees and collect onboarding details for new hires.
- **Key Elements**:
  - **Tabbed Interface**: Toggle between **Sign In** and **Register**.
  - **Sign In Tab**:
    - Email address & Password fields.
    - Error banners: Clear feedback if credentials fail or if the account is `PENDING_APPROVAL` or `REJECTED`.
  - **Register Tab**:
    - Full Name, Email, Password, and Role selection (`Operations Staff` vs `Fulfilment Staff`).
    - Clear notice: *"New registrations require approval from a Store Manager before accessing the system."*
  - **Quick Demo Accounts Card**:
    - One-click credential autofill buttons for:
      - **Store Manager** (`manager@orderflow.internal`)
      - **Operations Staff** (`aarav@orderflow.internal`)
      - **Pending Staff** (`rohan@orderflow.internal` - tests approval gate rejection)

---

### Staff Approval Console (`/staff`)
- **Route**: `http://localhost:5173/staff`
- **Access**: **Store Managers Only** (protected route; auto-redirects regular staff to `/dashboard`).
- **Purpose**: Review, verify, and approve or reject newly registered team members.
- **Key Elements**:
  - **Pending Applications Table**:
    - Applicant Full Name & Email.
    - Requested Role badge (`OPERATIONS_STAFF` or `FULFILMENT_STAFF`).
    - Registration Date & Time.
    - Status Badge: `PENDING APPROVAL` in amber terracotta.
    - Quick Actions: **Approve** (green tick) and **Reject** (red cross).
  - **Active Team Roster**: Lists currently approved staff members and store managers.
  - **Live Sidebar Badge**: Shows an alert pill next to *Staff Approvals* in the navigation sidebar indicating how many pending staff await review.

---

### Operations Dashboard (`/dashboard`)
- **Route**: `http://localhost:5173/dashboard`
- **Purpose**: Bird’s-eye operational telemetry for shift managers and store staff.
- **Key Elements**:
  - **Summary Metrics Grid**:
    - *Total Orders*: Overall orders recorded.
    - *Orders Placed*: Orders waiting to be packed.
    - *Orders Packed*: Orders packaged and ready for dispatch.
    - *Orders Shipped*: Completed dispatches.
    - *Low / Out of Stock*: Real-time count of products needing replenishment.
  - **Quick Action Bar**:
    - **+ Create New Order**: Takes staff straight to phone-order catalogue.
    - **View Inventory**: Quick jump to inventory management.
  - **Recent Orders Table**: The 10 most recent orders with Order Ref, Customer, Delivery Place, Status, and Total Amount.

---

### Product Catalogue & Order Creation (`/create-order`)
- **Route**: `http://localhost:5173/create-order`
- **Purpose**: Taking phone orders from customers while viewing live stock levels.
- **Key Elements**:
  - **Real-Time Search Bar**: Filter products instantly by name or SKU.
  - **Product Grid**:
    - High-resolution editorial commerce photography.
    - Product title, SKU badge, and formatted Indian Rupee price.
    - **Stock Badges**:
      - `In Stock` (Forest green badge showing available units).
      - `Low Stock` (Amber badge when units ≤ 5).
      - `Out of Stock` (Muted terracotta badge when units = 0).
    - **Action Controls**:
      - Quantity stepper (`-` / `+`) bounded by available inventory.
      - Disabled *Add to Cart* button for out-of-stock items (`Wireless Speaker`).
  - **Persistent Floating Cart Indicator**: Displays selected item count, running subtotal, and quick link to Checkout.

---

### 4-Step Checkout Wizard (`/checkout`)
- **Route**: `http://localhost:5173/checkout`
- **Purpose**: Bulletproof order capture preventing incomplete or invalid submissions.
- **Steps**:
  1. **Step 1: Cart Review**:
     - Itemized list with thumbnail, product title, unit price, quantity controls, and line subtotal.
     - Option to remove items.
     - Subtotal, tax/shipping indicator, and final order total.
     - Button: **Proceed to Customer Details**.
  2. **Step 2: Customer & Delivery Information**:
     - Customer Name (Required, minimum 2 characters).
     - Phone Number (Required, validated 10-digit format).
     - Email Address (Optional, validated format if provided).
     - Address Line 1 (Required, house/street).
     - Address Line 2 (Optional, landmark/apartment).
     - City (Required).
     - State (Required).
     - PIN Code (Required, validated 6-digit Indian PIN code).
     - Special Delivery Notes (Optional).
     - Button: **Review Order**.
  3. **Step 3: Order Review & Confirmation**:
     - Side-by-side summary of customer info, delivery destination, and ordered items.
     - Button: **Back to Cart** (retains all typed info).
     - Button: **Confirm and Place Order** (dispatches atomic creation request to backend).
  4. **Step 4: Order Confirmation**:
     - Shown strictly on successful HTTP 201 backend response.
     - Generated **Order Reference** pill (e.g. `ORD-261128123526-9247`).
     - Green check badge and confirmation message.
     - Delivery destination summary and itemized receipts.
     - Buttons: **Track in Orders** or **Return to Dashboard**.

---

### Order Listing & Place Search (`/orders`)
- **Route**: `http://localhost:5173/orders`
- **Purpose**: Search, filter, and track all store orders.
- **Key Elements**:
  - **Unified Multi-Field Search**:
    - Matches **Order Reference** (e.g. `ORD-261128`), **Customer Name** (e.g. `Priya`), or **Delivery Place / City** (e.g. `Bengaluru`, `Mumbai`, `Kolkata`).
  - **Status Filter Tabs**:
    - `All Orders`, `Placed`, `Packed`, `Shipped`, `Cancelled`.
  - **Order Table Columns**:
    - **Order Ref**: Monospaced reference with link to details.
    - **Date & Time**: Formatted local timestamp.
    - **Customer**: Full name with phone number.
    - **Delivery Place**: **City, State** accompanied by terracotta MapPin and street address snippet.
    - **Items**: Total item count and breakdown.
    - **Total**: Formatted INR price.
    - **Status**: Color-coded pill (`PLACED`, `PACKED`, `SHIPPED`, `CANCELLED`).
    - **Actions**: Direct *View Details* link.

---

### Order Details & Fulfilment Stepper (`/orders/:id`)
- **Route**: `http://localhost:5173/orders/:id`
- **Purpose**: Fulfilling, tracking, and managing the lifecycle of an individual order.
- **Key Elements**:
  - **Header Row**:
    - Order Reference & Status Pill.
    - **Delivery Destination Badge**: Shows `[MapPin] City, State • PIN Code`.
    - Created & Updated timestamps.
  - **Interactive Fulfilment Stepper**:
    - Visual progression: `Order Placed` → `Order Packed` → `Order Shipped`.
    - Active stage glows in terracotta; completed stages show checkmarks.
  - **Customer & Delivery Cards**:
    - *Customer Card*: Name, Phone, Email.
    - *Delivery Address Card*: Street, Apartment, City, State, PIN, plus highlighted Delivery Notes.
  - **Itemized Items Table**:
    - Product title snapshots, SKU, quantity, unit price, and subtotal.
  - **Action Controls (Strictly Enforced)**:
    - When `PLACED`: Shows **Mark Packed** and **Cancel Order**.
    - When `PACKED`: Shows **Mark Shipped** and **Cancel Order**.
    - When `SHIPPED`: Actions disabled (cannot transition further or cancel).
    - When `CANCELLED`: Alert banner showing cancellation date; stock restored notice.

---

### Inventory Management Console (`/inventory`)
- **Route**: `http://localhost:5173/inventory`
- **Purpose**: Real-time stock audit and stock-level monitoring.
- **Key Elements**:
  - **Summary Banner**: Total SKUs, Total Units In Stock, Low-Stock Alerts, Out-of-Stock Alerts.
  - **Search Bar**: Quick lookup by product title or SKU.
  - **Inventory Table**:
    - Product Image & SKU snapshot.
    - Unit Selling Price.
    - Available Stock Units.
    - Stock Status Badge (*In Stock*, *Low Stock*, *Out of Stock*).
    - Stock Level Bar: Visual percentage bar indicating remaining stock proportion.

---

## 4. Design System & Aesthetics (Hallmark Kiln)

OrderFlow implements the **Ashfield Stoneware – Kiln** design philosophy:

| Token | Value | Application |
|---|---|---|
| **Background / Paper** | `#FBF9F5` / `#F4EFEA` | Warm ivory and cream surfaces; never cold stark white `#FFFFFF`. |
| **Accent / Terracotta** | `#C25E3E` / `#A84A2C` | Primary buttons, active tabs, progress steppers, and focus outlines. |
| **Forest Green** | `#2D6A4F` | In-stock badges, completed fulfilment steps, approved staff states. |
| **Deep Charcoal** | `#1C1917` / `#292524` | Primary high-contrast text and headings. |
| **Muted Stone** | `#78716C` / `#A8A29E` | Secondary captions, timestamps, and border hairlines. |
| **Display Font** | `Boska`, `Playfair Display`, `serif` | Editorial headings, hero banners, and section titles. |
| **Body Font** | `Geist`, `Inter`, `sans-serif` | Clean, crisp interface copy, table cells, and form fields. |
| **Border Styling** | Hairline `1px` solid `#E7DFD5` | Gentle, tactile separation between cards. |
| **Border Radius** | `rounded-2xl` / `rounded-full` | Organic, pebble-inspired rounded corners on cards and pills. |

*Note: All photography represents commercial lifestyle products (ceramic mugs, double-wall bottles, cotton totes, minimal notebooks, desk trays) rather than clay vases or ornamental pottery.*

---

## 5. Business Logic & Consistency Rules

### Atomic Stock Management & Concurrency Locking
- When an order request is received by `OrderService.createOrder`:
  1. The requested product IDs are sorted in ascending order to prevent deadlocks across concurrent threads.
  2. Each product row is fetched from MySQL using `@Lock(LockModeType.PESSIMISTIC_WRITE)`.
  3. The system verifies `product.getStock() >= requestedQuantity` for **every single item**.
  4. If **any** item has insufficient stock:
     - The transaction throws `InsufficientStockException`.
     - The Spring `@Transactional` context rolls back automatically.
     - Zero rows are modified, zero stock is decremented, and no order record is created.
     - The server responds with `400 Bad Request`.
  5. If all items are available:
     - Stock is decremented for each product.
     - An immutable snapshot of the product name, SKU, and unit price is recorded in `OrderItem`.
     - Order status is initialized to `PLACED`.

### Fulfilment State Machine
The lifecycle of an order strictly adheres to a unidirectional state graph:
```
[PLACED] ──────▶ [PACKED] ──────▶ [SHIPPED]
   │                │
   ▼                ▼
[CANCELLED]      [CANCELLED]
```
- **Rules**:
  - `PLACED` can only move to `PACKED` or `CANCELLED`.
  - `PACKED` can only move to `SHIPPED` or `CANCELLED`.
  - `SHIPPED` is a terminal state. Skipping directly from `PLACED` to `SHIPPED` is rejected with `400 Bad Request`.
  - `CANCELLED` is a terminal state. No transitions out of `CANCELLED` are permitted.

### Safe Cancellation & Exact-Once Restock
- Orders can be cancelled if their status is `PLACED` or `PACKED`.
- When `POST /api/orders/{id}/cancel` is invoked:
  1. The order row is locked and validated.
  2. If the order is `SHIPPED`, the call fails (`Cannot cancel a shipped order`).
  3. If the order is already `CANCELLED`, the call fails (`Order is already CANCELLED`).
  4. The quantity of each line item is restored back to the product's available stock.
  5. The order status is transitioned to `CANCELLED`.
  6. Subsequent cancellation calls will return `400 Bad Request` and **never** increase stock a second time.

### Staff Onboarding & Approval Lifecycle
- New staff members register with their name, email, password, and designated role.
- Upon registration:
  - Account status is set to `PENDING_APPROVAL`.
  - The user cannot log in. Attempts to sign in return `403 Forbidden` (`Account pending approval from Store Manager`).
- Store Managers log in, navigate to `/staff`, and can:
  - **Approve**: Transitions staff status to `APPROVED`. The employee can now sign in and take orders.
  - **Reject**: Transitions staff status to `REJECTED`. Login remains blocked.

---

## 6. Technology Stack

### Frontend
- **Framework**: React 18
- **Tooling**: Vite 6
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios (with base URL and centralized error handlers)
- **Icons**: Lucide React
- **State Management**: React Context (`AuthContext`, `CartContext`, `ToastContext`)

### Backend
- **Language**: Java 21 (LTS)
- **Framework**: Spring Boot 3.3.5
- **ORM / Persistence**: Spring Data JPA / Hibernate 6
- **Validation**: Jakarta Bean Validation (`@Valid`, `@NotBlank`, `@Pattern`, `@Min`)
- **Build Tool**: Maven 3.9+

### Database
- **Engine**: MySQL 8.0+
- **Dialect**: `org.hibernate.dialect.MySQLDialect`
- **Connection Pool**: HikariCP

### Automated Testing
- **Unit Testing**: JUnit 5, Mockito
- **Integration Testing**: Spring Boot Test (`@SpringBootTest`), MockMvc
- **In-Memory Test Database**: H2 Database (with H2 MySQL compatibility mode)

---

## 7. System Architecture & Database Schema

```
┌────────────────────────────────┐
│   React 18 + Vite Frontend     │  (Port 5173)
│   (Kiln Design System / UI)    │
└───────────────┬────────────────┘
                │ JSON / HTTP REST
                ▼
┌────────────────────────────────┐
│   Spring Boot 3.3.5 Backend    │  (Port 8080)
│   - Auth & Staff Controller    │
│   - Order & Product Controller │
│   - Pessimistic Locking Logic  │
└───────────────┬────────────────┘
                │ JPA / Hibernate
                ▼
┌────────────────────────────────┐
│       MySQL 8.x Database       │  (Port 3306)
│   - `staff_users`              │
│   - `products`                 │
│   - `orders`                   │
│   - `order_items`              │
└────────────────────────────────┘
```

### Relational Schema

```sql
-- Staff Accounts & Approval
CREATE TABLE staff_users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,            -- STORE_MANAGER, OPERATIONS_STAFF, FULFILMENT_STAFF
    status VARCHAR(50) NOT NULL,          -- APPROVED, PENDING_APPROVAL, REJECTED
    created_at DATETIME NOT NULL
);

-- Products Catalogue
CREATE TABLE products (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL,
    image_url VARCHAR(500),
    created_at DATETIME,
    updated_at DATETIME
);

-- Orders
CREATE TABLE orders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_reference VARCHAR(100) NOT NULL UNIQUE,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) NOT NULL,          -- PLACED, PACKED, SHIPPED, CANCELLED
    customer_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    pin_code VARCHAR(20) NOT NULL,
    order_notes TEXT,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL
);

-- Order Items (Snapshot Architecture)
CREATE TABLE order_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    order_id BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    product_name_snapshot VARCHAR(255) NOT NULL,
    sku_snapshot VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);
```

---

## 8. Prerequisites & Environment Setup

Ensure you have the following installed on your machine:
- **Java Development Kit (JDK) 21** or higher.
- **Node.js (v18+)** and **npm (v9+)**.
- **MySQL Server 8.x** running locally on port `3306`.
- **Git** & **PowerShell** (or Bash).

### MySQL Database Initialization
Open MySQL CLI or Workbench and run:
```sql
CREATE DATABASE IF NOT EXISTS orderflow_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;
```

---

## 9. Running the Application

### 1. Configure Backend Properties
In `backend/src/main/resources/application.properties`, confirm your MySQL password:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/orderflow_db?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true&createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root123
```
*(Replace `root123` with your local MySQL root password if different).*

### 2. Start the Backend Server
```powershell
Set-Location "d:\Fynd hacakthon\backend"
mvn spring-boot:run "-Dspring-boot.run.jvmArguments=-XX:+EnableDynamicAgentLoading"
```
The backend initializes the database schema, seeds default products/staff, and listens on **`http://localhost:8080`**.

### 3. Start the Frontend Client
In a new terminal window:
```powershell
Set-Location "d:\Fynd hacakthon\frontend"
npm install
npm run dev
```
The frontend starts on **`http://localhost:5173`**.

Open your browser and navigate to **`http://localhost:5173`**.

---

## 10. Default Seed Data & Demo Credentials

### Seed Staff Accounts
| Name | Email | Password | Role | Status |
|---|---|---|---|---|
| **Sunita Rao** | `manager@orderflow.internal` | `manager123` | `STORE_MANAGER` | `APPROVED` |
| **Aarav Patel** | `aarav@orderflow.internal` | `ops123` | `OPERATIONS_STAFF` | `APPROVED` |
| **Vikram Malhotra** | `vikram@orderflow.internal` | `fulfil123` | `FULFILMENT_STAFF` | `APPROVED` |
| **Rohan Verma** | `rohan@orderflow.internal` | `rohan123` | `OPERATIONS_STAFF` | `PENDING_APPROVAL` |

> *Tip: Use the one-click credential buttons on `/login` to switch between manager, staff, and pending applicant.*

### Seed Product Catalogue
| Product Name | SKU | Price | Initial Stock | Category / Stock State |
|---|---|---:|---:|---|
| **Ceramic Coffee Mug** | `MUG-001` | ₹450.00 | 15 | In Stock |
| **Classic Water Bottle** | `BOT-002` | ₹650.00 | 10 | In Stock |
| **Cotton Tote Bag** | `BAG-003` | ₹350.00 | 8 | In Stock |
| **Desk Organizer** | `ORG-004` | ₹550.00 | 5 | **Low Stock (≤5)** |
| **Premium Notebook** | `NOTE-005` | ₹250.00 | 20 | In Stock |
| **Wireless Speaker** | `SPEAK-006` | ₹1,499.00 | 0 | **Out of Stock** |

---

## 11. REST API Reference

### Authentication & Staff

#### `POST /api/auth/login`
- **Body**: `{ "email": "manager@orderflow.internal", "password": "manager123" }`
- **Response**: `{ "id": 1, "name": "Sunita Rao", "email": "...", "role": "STORE_MANAGER", "status": "APPROVED", "token": "..." }`
- **Errors**: `401 Unauthorized` for bad credentials; `403 Forbidden` if status is `PENDING_APPROVAL`.

#### `POST /api/auth/register`
- **Body**: `{ "name": "Kavita Sen", "email": "kavita@store.com", "password": "pass", "role": "OPERATIONS_STAFF" }`
- **Response**: `201 Created` with status `PENDING_APPROVAL`.

#### `GET /api/staff/pending`
- **Access**: Store Managers.
- **Response**: Array of staff members waiting for approval.

#### `PATCH /api/staff/{id}/approve`
- **Access**: Store Managers.
- **Response**: Updated staff object with status `APPROVED`.

#### `PATCH /api/staff/{id}/reject`
- **Access**: Store Managers.
- **Response**: Updated staff object with status `REJECTED`.

---

### Products & Inventory

#### `GET /api/products`
- **Query Params**: `?search=` (optional keyword matching name or SKU).
- **Response**: Array of product objects with live stock counts.

#### `GET /api/products/{id}`
- **Response**: Single product object.

#### `GET /api/inventory`
- **Response**: Full inventory list with stock breakdown and risk flags.

---

### Orders & Fulfilment

#### `POST /api/orders`
- **Body**:
  ```json
  {
    "customerName": "Priya Sharma",
    "phoneNumber": "9876543210",
    "email": "priya.sharma@example.com",
    "addressLine1": "Flat 402, Lotus Residency, MG Road",
    "addressLine2": "Near City Mall",
    "city": "Bengaluru",
    "state": "Karnataka",
    "pinCode": "560001",
    "orderNotes": "Please deliver before 5 PM",
    "items": [
      { "productId": 1, "quantity": 2 },
      { "productId": 5, "quantity": 1 }
    ]
  }
  ```
- **Response**: `201 Created` with full order DTO and generated `orderReference`.
- **Errors**: `400 Bad Request` if any item exceeds available stock.

#### `GET /api/orders`
- **Query Params**: 
  - `?status=` (`ALL`, `PLACED`, `PACKED`, `SHIPPED`, `CANCELLED`)
  - `?ref=` (matches Reference, Customer Name, or **City/Place**)
- **Response**: Array of order summaries.

#### `GET /api/orders/{id}`
- **Response**: Detailed order object including line items, snapshot pricing, customer details, and delivery destination.

#### `PATCH /api/orders/{id}/status`
- **Body**: `{ "status": "PACKED" }` or `{ "status": "SHIPPED" }`
- **Response**: Updated order object.
- **Errors**: `400 Bad Request` for invalid transitions.

#### `POST /api/orders/{id}/cancel`
- **Response**: Cancelled order object; restores line-item stock to catalogue.
- **Errors**: `400 Bad Request` if order is already `CANCELLED` or is `SHIPPED`.

---

### Operations Center

#### `GET /api/operations/summary`
- **Response**: Dynamic store operations telemetry including:
  - `ordersAwaitingPacking` (`PLACED` count)
  - `ordersAwaitingShipment` (`PACKED` count)
  - `ordersShipped`, `ordersCancelled`
  - `lowStockProducts`, `outOfStockProducts`
  - `alerts` (array of clickable operational alerts with severity and navigation routes)
  - `recentActivities` (last 25 real database-persisted events: order placed, packed, shipped, cancelled, stock deducted, stock restored)

---

### Analytics & Reports

#### `GET /api/analytics/overview`
- **Response**: Comprehensive financial and operational intelligence:
  - `totalRevenue` (using `BigDecimal`, strictly excluding cancelled orders)
  - `totalOrders`, `averageOrderValue` (AOV), `totalUnitsSold`
  - `cancellationRate` (percentage) and `cancelledOrdersCount`
  - `dailyRevenue`, `weeklyRevenue`, `monthlyRevenue`
  - `orderTrends` (volume trajectory broken down by order status)
  - `topProducts` (ranked by units sold and revenue from valid transactions)
  - `cancellationStats` (deep breakdown of cancellations and lost revenue over time)

---

### Smart Inventory Restock Recommendations

#### `GET /api/products/inventory/recommendations`
- **Query Params**:
  - `?reorderTarget=20` (default target inventory level)
  - `?lowStockThreshold=5` (default low stock boundary)
- **Response**:
  - `totalProducts`, `healthyProducts`, `lowStockProducts`, `outOfStockProducts`, `totalAvailableStock`
  - `recommendations`: list of products needing replenishment (where `currentStock < reorderTarget`) with `suggestedRestockQuantity` (`reorderTarget - currentStock`) and `estimatedRestockCost`.

---

### CSV Export Endpoints

#### `GET /api/export/orders`
- **Query Params**: `?status=` and `?search=`
- **Produces**: `text/csv` attachment (`orders_export_YYYY-MM-DD.csv`).
- **Columns**: `Order Reference,Order Date,Customer Name,Customer Phone,Total Amount,Order Status`.

#### `GET /api/export/inventory`
- **Produces**: `text/csv` attachment (`inventory_export_YYYY-MM-DD.csv`).
- **Columns**: `Product Name,SKU,Category,Unit Price,Current Stock,Stock Status`.

#### `GET /api/export/analytics`
- **Produces**: `text/csv` attachment (`analytics_report_YYYY-MM-DD.csv`).
- **Columns**: Structured report of financial metrics and product sales volume.

---

### Operations Dashboard

#### `GET /api/dashboard/stats`
- **Response**:
  ```json
  {
    "totalOrders": 12,
    "placedOrders": 4,
    "packedOrders": 3,
    "shippedOrders": 4,
    "cancelledOrders": 1,
    "totalProducts": 6,
    "totalStock": 55,
    "lowStockCount": 1,
    "outOfStockCount": 1,
    "recentOrders": [...]
  }
  ```

---

## 12. Automated Testing Suite

The backend includes a comprehensive automated test suite testing unit logic, atomic stock transactions, state machine boundaries, and HTTP integration endpoints.

### Running Backend Tests
```powershell
Set-Location "d:\Fynd hacakthon\backend"
mvn test
```

### Test Coverage Summary: 18 / 18 Tests Pass (`BUILD SUCCESS`)

#### Unit Tests: `OrderServiceTest.java` (11 Tests)
1. `createOrder_SuccessfulStockDeduction()` — Verifies successful order creation, order reference generation, and exact stock decrements.
2. `createOrder_ThrowsException_WhenItemOutOfStock()` — Verifies that an order with a zero-stock item fails with `InsufficientStockException`.
3. `createOrder_AtomicRollback_WhenOneItemInMultiOrderFails()` — Confirms multi-item transaction atomicity: when item 2 lacks stock, item 1's stock is untouched and no order is saved.
4. `transitionStatus_PlacedToPacked_Success()` — Verifies valid transition from `PLACED` to `PACKED`.
5. `transitionStatus_PackedToShipped_Success()` — Verifies valid transition from `PACKED` to `SHIPPED`.
6. `transitionStatus_PlacedToShipped_ThrowsException()` — Verifies illegal skipping from `PLACED` directly to `SHIPPED` is blocked.
7. `transitionStatus_ShippedToPacked_ThrowsException()` — Verifies backward transition is rejected.
8. `cancelOrder_FromPlaced_RestoresStockSuccessfully()` — Verifies cancellation from `PLACED` restores inventory units.
9. `cancelOrder_FromPacked_RestoresStockSuccessfully()` — Verifies cancellation from `PACKED` restores inventory units.
10. `cancelOrder_FromShipped_ThrowsException()` — Verifies cancellation of shipped goods is rejected.
11. `cancelOrder_Twice_ThrowsExceptionAndDoesNotDuplicateRestock()` — Verifies cancellation idempotency: repeat cancel rejected; stock is not double-incremented.

#### Integration Tests: `OrderControllerIntegrationTest.java` (7 Tests)
1. `createOrder_Returns201_AndDeductsStock()` — Full HTTP POST `/api/orders` integration with database verification.
2. `createOrder_Returns400_WhenStockInsufficient()` — Verifies HTTP 400 Bad Request error contract.
3. `cancelOrder_Returns200_AndRestoresStock()` — HTTP POST `/api/orders/{id}/cancel` integration test.
4. `cancelOrder_FailsWhenAlreadyCancelled()` — HTTP 400 rejection for repeated cancellation.
5. `transitionStatus_ValidFlow_Returns200()` — Step-by-step PATCH verification.
6. `transitionStatus_InvalidSkip_Returns400()` — Confirms 400 Bad Request when jumping from `PLACED` to `SHIPPED`.
7. `getOrders_FilterByStatusAndSearch_ReturnsCorrectOrders()` — Verifies search by customer name, order reference, and status filtering.

---

## 13. Acceptance Scenarios & Verification

### Acceptance Scenario 1: Multi-Item Order with Insufficient Stock
- **Scenario**: Product A (Desk Organizer) has 5 units; Product B (Wireless Speaker) has 0 units. Staff attempts to place an order for 2 of A and 1 of B.
- **Expected Result**: Order fails completely. Zero units of A are deducted (remains 5). No order is created.
- **Verification**:
  - Run `mvn test -Dtest=OrderServiceTest#createOrder_AtomicRollback_WhenOneItemInMultiOrderFails`.
  - In UI: Add 2 Desk Organizers and attempt to add Wireless Speaker. The UI blocks adding the speaker, and direct API submission returns `400 Bad Request: Insufficient stock for product: Wireless Speaker`.

### Acceptance Scenario 2: Place Order and Cancel Once vs Repeat
- **Scenario**: Product A has 5 units. Place order for 2 units (stock becomes 3). Cancel order.
- **Expected Result**: Order status becomes `CANCELLED`. Stock of A is restored back to 5. Attempting to cancel again fails with `400 Bad Request`, and stock remains 5.
- **Verification**:
  - Run `mvn test -Dtest=OrderServiceTest#cancelOrder_Twice_ThrowsExceptionAndDoesNotDuplicateRestock`.
  - In UI: Cancel an order from the Order Details page. Status changes to `CANCELLED` and stock updates on `/inventory`. The *Cancel* button is removed; manual API repeat returns `400 Bad Request`.

### Acceptance Scenario 3: State Machine Boundary Enforcement
- **Scenario**: Staff tries to mark a `PLACED` order directly as `SHIPPED`.
- **Expected Result**: Rejected with `400 Bad Request: Invalid status transition from PLACED to SHIPPED`.
- **Verification**:
  - Run `mvn test -Dtest=OrderServiceTest#transitionStatus_PlacedToShipped_ThrowsException`.
  - In UI: The Order Details page only displays **Mark Packed** when an order is in `PLACED` status.

### Acceptance Scenario 4: Multi-Field Search by Delivery Place / City
- **Scenario**: Customer orders are placed for Bengaluru, Kolkata, Mumbai, and Ahmedabad. Staff needs to find all Bengaluru shipments.
- **Expected Result**: Searching `"Bengaluru"` returns all orders with `city = 'Bengaluru'`.
- **Verification**:
  - Query `GET /api/orders?ref=Bengaluru`. Returns all matching orders destined for Bengaluru.

### Acceptance Scenario 5: Staff Registration Approval Gate
- **Scenario**: New employee registers as Operations Staff.
- **Expected Result**: Account is saved with `PENDING_APPROVAL`. Sign-in is blocked (`403 Forbidden`). Store Manager signs in, visits `/staff`, clicks **Approve**. New employee can now sign in successfully.

---

## 14. Troubleshooting & FAQs

### Q: Why do backend runs require `root123`?
The application is pre-configured to connect to MySQL on `localhost:3306` with user `root` and default password `root123`. You can override this at runtime without modifying code by passing environment variables:
```powershell
$env:DB_PASSWORD="your_password"
mvn spring-boot:run
```

### Q: Can stock levels reset when restarting the server?
**No.** Stock and order data are stored in MySQL (`orderflow_db`). On startup, the `DataInitializer` checks if products already exist in the database; if present, it leaves existing stock levels, historical orders, and customer records completely intact.

### Q: What if an order is created without an email?
Customer email is optional to accommodate phone orders where callers decline to provide an email. Full name, phone number (10 digits), street address, city, state, and PIN code (6 digits) remain mandatory.

---

## License & Credits

Built for the **Fynd Full Stack Developer (SDE 1) Hackathon**.  
Designed with inspiration from the **Hallmark Ashfield Stoneware – Kiln** design language.
