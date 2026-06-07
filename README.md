# Biskiran Technologies — Asset Control Portal

> An internal corporate web portal for tracking company hardware assets, managing employee checkouts and returns, and monitoring asset health over time.

---

## Table of Contents

- [Introduction](#introduction)
- [System Design & Architecture](#system-design--architecture)
- [Frontend Description](#frontend-description)
- [Backend Description & API Endpoints](#backend-description--api-endpoints)

---

## Introduction

The **Biskiran Asset Control Portal** is a full-stack internal tool built for Biskiran Technologies' IT department. It solves a core operational problem: keeping accurate, real-time records of which hardware assets exist in the company, where they are, and what condition they are in.

The system supports two distinct user roles regulated by **Role-Based Access Control (RBAC)**:

- **IT Admin** — full control over the hardware inventory. Admins can add, edit, and delete assets, view high-level metrics across the entire fleet, and monitor all transaction history.
- **Employee** — self-service access to the asset catalog. Employees can browse available hardware, check out up to three items at a time, and return assets with a mandatory condition rating.

Key capabilities at a glance:

- Secure JWT-based authentication with role-aware routing
- Real-time hardware inventory with search and category/department filtering
- Checkout limit enforcement (maximum 3 active holds per employee)
- Condition rating system (1–5 scale) collected on every return
- Admin dashboard with live KPI metrics (total, checked out, available)

---

## System Design & Architecture

The project follows a classic **client/server** separation with a RESTful API layer in between. Both the client and server run as independent processes and communicate over HTTP.

```
┌─────────────────────────────────────────────────────┐
│                     CLIENT (Vite)                   │
│           React SPA — port 5173 (dev)               │
│                                                     │
│  AuthContext → ProtectedRoute → Pages → API layer   │
└───────────────────────┬─────────────────────────────┘
                        │ HTTP / JSON (Axios)
                        │ Bearer <JWT>
┌───────────────────────▼─────────────────────────────┐
│                  SERVER (Express)                   │
│              Node.js — port 5000                    │
│                                                     │
│  server.js → Routes → Middleware → Controllers      │
└───────────────────────┬─────────────────────────────┘
                        │ Mongoose ODM
┌───────────────────────▼─────────────────────────────┐
│                   MongoDB Atlas                     │
│     Collections: users · assets · transactions      │
└─────────────────────────────────────────────────────┘
```

### Data Models

**User**
| Field | Type | Notes |
|-------|------|-------|
| `name` | String | Required |
| `email` | String | Required, unique |
| `password` | String | Bcrypt hashed, `select: false` |
| `role` | String | `admin` or `employee` |

**Asset**
| Field | Type | Notes |
|-------|------|-------|
| `item_name` | String | Required |
| `image` | String | URL |
| `category` | String | Laptop / Monitor / Keyboard / Mouse / Other |
| `serial_number` | String | Required, unique |
| `manufacturer` | String | Required |
| `department` | String | e.g. Engineering, HR, Design |
| `status` | String | `available` or `checked_out` |

**Transaction**
| Field | Type | Notes |
|-------|------|-------|
| `assetId` | ObjectId | ref → Asset |
| `userId` | ObjectId | ref → User |
| `checkout_date` | Date | Auto-set on creation |
| `return_date` | Date | `null` until returned |
| `condition_rating` | Number | Integer 1–5, set on return |

### Key Business Rules

- A `return_date` of `null` indicates an open/active checkout.
- An employee may not hold more than **3 assets** simultaneously. The backend enforces this via `countDocuments({ userId, return_date: null })` before creating a new transaction.
- An asset's `status` field transitions atomically with transaction creation and return.
- An asset with `status: 'checked_out'` cannot be deleted from inventory.
- The `condition_rating` is mandatory on return — the confirm action is disabled until a score is selected.

### Security Layers

| Layer | Implementation |
|-------|---------------|
| Password hashing | bcryptjs hook |
| Authentication | JWT signed tokens  |
| Route protection | `protect` middleware verifies Bearer token |
| Role enforcement | `adminOnly` middleware checks `req.user.role` |
| Ownership checks | All transaction queries scoped to `req.user._id` |
| CORS | Restricted to explicit `CLIENT_URL` origin |

### Directory Layout

```
biskiran/
├── server/                     # Express backend
│   ├── config/
│   │   └── db.js               # Mongoose connection
│   ├── models/
│   │   ├── User.js
│   │   ├── Asset.js
│   │   └── Transaction.js
│   ├── middleware/
│   │   ├── auth.js             # JWT protect
│   │   └── admin.js            # Role guard
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── assetController.js
│   │   └── transactionController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── assets.js
│   │   ├── admin.js
│   │   └── transactions.js
│   ├── utils/
│   │   └── serializeUser.js
│   └── server.js
│
└── client/                     # React frontend
    ├── src/
    │   ├── api/
    │   │   ├── axiosInstance.js
    │   │   ├── authApi.js
    │   │   ├── assetApi.js
    │   │   └── transactionApi.js
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── Component/
    │   │   ├── Nav.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── MetricCard.jsx
    │   │   ├── AssetModal.jsx
    │   │   ├── ReturnModal.jsx
    │   │   └── UserNav.jsx
    │   ├── Page/
    │   │   ├── auth/LoginPage.jsx
    │   │   ├── admin/AdminDashboard.jsx
    │   │   └── employee/EmployeeDashboard.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    └── vite.config.js
```

---

## Frontend Description

### Tools & Libraries

| Tool | Version | Purpose |
|------|---------|---------|
| React | 18 | UI component framework |
| Vite | 5 | Build tool and dev server |
| React Router DOM | 6 | Client-side routing and navigation |
| Tailwind CSS | 3 | Utility-first styling |
| Axios | 1.x | HTTP client with interceptors |
| react-hot-toast | 2.x | Toast notification system |

### Design System

The UI follows a **dark enterprise** aesthetic — deep navy backgrounds, monospaced typography, and electric cyan accents — designed to feel like a precision internal tool rather than a consumer app.

| Token | Value | Usage |
|-------|-------|-------|
| `--navy` | `#0a0f1e` | Page background |
| `--navy-2` | `#0f1628` | Card / surface background |
| `--cyan` | `#00d4ff` | Primary action color |
| `--amber` | `#f59e0b` | Active holds / warnings |
| `--green` | `#10b981` | Available status / success |
| `--red` | `#ef4444` | Destructive actions |
| Font (display) | Syne 800 | Headings and metric values |
| Font (body) | DM Mono | All labels, inputs, and data |

### Page Routing

| Path | Component | Access |
|------|-----------|--------|
| `/` | `RootRedirect` | Redirects by role |
| `/login` | `Login` | Public |
| `/register` | `Register` | Public |
| `/admin/dashboard` | `AdminDashboard` | Admin only |
| `/dashboard` | `EmployeeDashboard` | Employee only |

Any route not matching redirects to `/`. Accessing a route for the wrong role redirects to the correct dashboard.

### State Management

Global auth state is managed via **React Context + useState** (`AuthContext`). On mount, the context validates the stored JWT against `GET /api/auth/me` and restores the user session or clears stale tokens automatically. The JWT is stored in `localStorage` and attached to every outgoing request via an Axios request interceptor. A response interceptor handles `401` errors globally by clearing state and redirecting to `/login`.

### Component Overview

**`ProtectedRoute`** — Wraps pages to enforce authentication and role checks. Shows a loading state while the auth context is resolving.

**`Nav`** — Sticky top bar with the Biskiran logo, current user name, role badge, and logout button.

**`MetricCard`** — Displays a single KPI with a colored top border, large numeric value, and label. Used in the admin dashboard.

**`AssetModal`** — Dual-purpose modal for creating and editing assets. Detects edit mode via the presence of an `asset` prop. Validates required fields client-side before submission.

**`ReturnModal`** — Triggered when an employee clicks "Return Asset". Forces a condition score (1–5) selection before enabling the confirm button. Disabled state is enforced at the component level as well as on the backend.

---

## Backend Description & API Endpoints

### Base URL

```
http://localhost:5000/api
```

### Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

Tokens are returned from the login and register endpoints and expire after **7 days**.

---

### Auth Endpoints

#### `POST /auth/register`
Creates a new employee account. Role is always set to `employee` regardless of input — admin accounts must be seeded directly.

**Body**
```json
{ "name": "Pratik", "email": "pratik@gmail.com", "password": "password" }
```

**Response `201`**
```json
{ "user": { "_id": "...", "name": "Pratik", "email": "...", "role": "employee" }, "token": "..." }
```

---

#### `POST /auth/login`
Authenticates a user and returns a signed JWT.

**Body**
```json
{ "email": "pratik@gmail.com", "password": "password" }
```

**Response `200`**
```json
{ "user": { "_id": "...", "name": "Pratik", "role": "employee" }, "token": "..." }
```

---

#### `POST /auth/logout`
Stateless logout — the client drops the token. Server confirms the request.

**Response `200`** `{ "message": "Logged out successfully" }`

---

#### `GET /auth/me` 
Returns the currently authenticated user's profile. No database call — resolved from the `protect` middleware.

**Response `200`** `{ "_id": "...", "name": "...", "email": "...", "role": "..." }`

---

#### `PUT /auth/me` 
Updates the current user's name or password. Requires `currentPassword` to set a new password.

**Body**
```json
{ "name": "Pratik Thapa", "currentPassword": "password", "newPassword": "new12345" }
```

**Response `200`** — Updated user object (no password field).

---

### Asset Endpoints (Employee + Admin)

#### `GET /assets` 
Returns all assets with `status: 'available'`. Supports optional query parameters for filtering.

**Query Parameters**

| Param | Type | Example |
|-------|------|---------|
| `item_name` | String (regex) | `?item_name=macbook` |
| `category` | String (exact) | `?category=Laptop` |
| `manufacturer` | String (regex) | `?manufacturer=apple` |
| `department` | String (regex) | `?department=engineering` |

**Response `200`** — Array of asset objects.

---

### Admin Endpoints 

All endpoints below require both authentication and `role: 'admin'`.

#### `GET /admin/metrics`
Returns three inventory KPIs computed in a single parallel query.

**Response `200`**
```json
{ "totalAssets": 24, "checkedOut": 9, "available": 15 }
```

---

#### `POST /admin/assets`
Creates a new asset. Rejects duplicate serial numbers.

**Body**
```json
{
  "item_name": "MacBook Pro 14\"",
  "image": "https://example.com/mbp.jpg",
  "category": "Laptop",
  "serial_number": "APL-MBP-2024-0001",
  "manufacturer": "Apple",
  "department": "Engineering"
}
```

**Response `201`** — Created asset object.

---

#### `GET /admin/assets`
Returns all assets regardless of status. Supports the same filters as `GET /assets` plus `status`, with pagination.

**Query Parameters**

| Param | Default | Notes |
|-------|---------|-------|
| `item_name` | — | Regex search |
| `category` | — | Exact match |
| `department` | — | Regex search |
| `status` | — | `available` or `checked_out` |
| `page` | `1` | Pagination page |
| `limit` | `20` | Results per page |

**Response `200`**
```json
{
  "assets": [...],
  "pagination": { "total": 24, "page": 1, "pages": 2, "limit": 20 }
}
```

---

#### `PUT /admin/assets/:id`
Updates an asset's fields. Validates serial number uniqueness if changed. Runs schema validators on update.

**Body** — Any subset of asset fields.

**Response `200`** — Updated asset object. `404` if not found.

---

#### `DELETE /admin/assets/:id`
Deletes an asset. **Blocked** if the asset's `status` is `checked_out` — it must be returned first.

**Response `200`** `{ "message": "Asset deleted successfully", "id": "..." }`

**Response `400`** if asset is currently checked out.

---

### Transaction Endpoints 

#### `POST /transactions/checkout`
Checks out an asset for the authenticated employee.

**Business logic:**
1. Verifies asset exists and is `available`.
2. Counts open transactions for the user (`return_date: null`). Rejects with `400` if count ≥ 3.
3. Creates transaction record and sets asset `status` to `checked_out` atomically.

**Body** `{ "assetId": "<asset_object_id>" }`

**Response `201`** — Populated transaction object.

**Response `400`** — Limit reached: `"Checkout limit reached. You may hold a maximum of 3 assets at a time."`

---

#### `PUT /transactions/return/:id`
Returns an asset and records its condition.

**Business logic:**
1. Validates `condition_rating` is an integer between 1 and 5.
2. Finds the transaction scoped to `req.user._id` with `return_date: null` (ownership check).
3. Sets `return_date` to now, stores `condition_rating`, and sets asset `status` back to `available`.

**Body** `{ "condition_rating": 4 }`

**Response `200`** — Populated and updated transaction object.

**Response `400`** — Missing or invalid rating.

**Response `404`** — Transaction not found or does not belong to the user.

---

#### `GET /transactions/my-active`
Returns all open checkouts (unreturned assets) for the authenticated employee. Populates asset details.

**Response `200`** — Array of transaction objects with `assetId` populated.

---

#### `GET /transactions/history`
Returns the full transaction history for the authenticated employee, including returned items.

**Response `200`** — Array of all transactions with `assetId` populated, sorted newest first.

---

#### `GET /transactions/admin/all` 
Returns the full transaction log across all users. Admin only. Paginated.

**Query Parameters** — `page`, `limit` (default `30`)

**Response `200`**
```json
{
  "transactions": [
    {
      "assetId": { "item_name": "...", "category": "...", "serial_number": "..." },
      "userId": { "name": "...", "email": "..." },
      "checkout_date": "...",
      "return_date": "...",
      "condition_rating": 4
    }
  ],
  "pagination": { "total": 87, "page": 1, "pages": 3 }
}
```

---

### HTTP Status Code Reference

| Code | Meaning |
|------|---------|
| `200` | Success |
| `201` | Created |
| `400` | Bad request / validation failed / business rule violation |
| `401` | Unauthenticated — missing or invalid token |
| `403` | Forbidden — authenticated but wrong role |
| `404` | Resource not found |
| `409` | Conflict — duplicate email or serial number |
| `422` | Unprocessable — input validation failed |
| `500` | Internal server error |

---

### Environment Variables

**Server (`server/.env`)**
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/biskiran
JWT_SECRET=<random_64_char_string>
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Client (`client/.env`)**
```
VITE_API_URL=http://localhost:5000/api
```

---

### Running the Project

```bash
# Install server dependencies
cd server && npm install

# Install client dependencies
cd client && npm install

# Run both concurrently (from root)
cd server && npm start   
cd client && npm run dev  
```
```bash
# Demo link:
https://asset-management-frontend-umber.vercel.app/

#credential for admin
email: admin@gmail.com
pw: admin
```