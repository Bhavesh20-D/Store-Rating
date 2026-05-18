# StoreRate — Full-Stack Rating Platform

A complete web application for community store ratings, built with **React**, **Express.js**, and **MySQL**.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v6, Axios |
| Backend | Express.js, JWT Auth, bcryptjs |
| Database | MySQL 8+ via mysql2 |
| Validation | express-validator |

---

## Project Structure

```
store-rating-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js       # MySQL pool + schema init + admin seed
│   │   ├── controllers/
│   │   │   ├── authController.js  # Register, login, password update
│   │   │   ├── adminController.js # Dashboard, users, stores (admin)
│   │   │   └── storeController.js # Store listing, ratings, owner dashboard
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT authenticate + authorize(roles)
│   │   │   └── validation.js      # express-validator rules
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── admin.js
│   │   │   └── stores.js
│   │   └── index.js               # Express entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── common.jsx         # StarDisplay, StarPicker, Modal, Badge, etc.
    │   │   └── Sidebar.jsx        # Role-aware navigation sidebar
    │   ├── context/
    │   │   └── AuthContext.jsx    # Auth state + login/logout
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   ├── AdminUsers.jsx
    │   │   ├── AdminStores.jsx
    │   │   ├── StoresPage.jsx
    │   │   ├── OwnerDashboard.jsx
    │   │   └── ChangePasswordPage.jsx
    │   ├── utils/
    │   │   └── api.js             # Axios instance with JWT interceptors
    │   ├── App.jsx                # Routes + role-based guards
    │   ├── index.css              # Full design system (CSS variables)
    │   └── index.js
    └── package.json
```

---

## Database Schema

### users
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| name | VARCHAR(60) | 20–60 chars |
| email | VARCHAR(255) UNIQUE | |
| password | VARCHAR(255) | bcrypt hashed |
| address | VARCHAR(400) | |
| role | ENUM('admin','user','store_owner') | |
| created_at / updated_at | TIMESTAMP | |

### stores
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| name | VARCHAR(60) | 20–60 chars |
| email | VARCHAR(255) UNIQUE | |
| address | VARCHAR(400) | |
| owner_id | INT FK → users.id | nullable |
| created_at / updated_at | TIMESTAMP | |

### ratings
| Column | Type | Notes |
|---|---|---|
| id | INT PK AUTO_INCREMENT | |
| user_id | INT FK → users.id CASCADE | |
| store_id | INT FK → stores.id CASCADE | |
| rating | TINYINT | 1–5, UNIQUE(user_id, store_id) |
| created_at / updated_at | TIMESTAMP | |

---

## Setup & Installation

### Prerequisites
- Node.js 16+
- MySQL 8+
- npm or yarn

### 1. Clone & Navigate
```bash
cd store-rating-app
```

### 2. Database Setup
```sql
CREATE DATABASE store_rating_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
Tables are **auto-created** on first server start via `initializeDatabase()`.

### 3. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your DB credentials
npm install
npm run dev       # development (nodemon)
# or
npm start         # production
```

**Backend `.env`:**
```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=store_rating_db
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRES_IN=24h
```

### 4. Frontend Setup
```bash
cd frontend
npm install
npm start         # development server on port 3000
```

The `"proxy": "http://localhost:5000"` in `package.json` routes API calls automatically.

---

## Default Admin Account

On first run, a default admin is seeded automatically:

| Field | Value |
|---|---|
| Email | admin@storerating.com |
| Password | Admin@123 |

**⚠️ Change this password immediately after first login.**

---

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login, returns JWT |
| GET | `/me` | Any | Get current user info |
| PUT | `/password` | Any | Update password |

### Admin (`/api/admin`) — requires `admin` role
| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Stats: users, stores, ratings |
| GET | `/users` | List users (filterable, sortable) |
| GET | `/users/:id` | User detail (with store rating if owner) |
| POST | `/users` | Create user |
| GET | `/stores` | List stores (filterable, sortable) |
| POST | `/stores` | Create store |
| GET | `/store-owners` | List available store owners |

### Stores (`/api/stores`)
| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | `user` | Browse stores with user's rating |
| POST | `/:storeId/ratings` | `user` | Submit/update rating |
| GET | `/owner/dashboard` | `store_owner` | Owner stats + raters list |

---

## Form Validations

| Field | Rule |
|---|---|
| Name | Min 20, Max 60 characters |
| Email | Standard email format |
| Password | 8–16 chars, ≥1 uppercase, ≥1 special char |
| Address | Max 400 characters |
| Rating | Integer 1–5 |

---

## User Roles & Access

### 🔑 System Administrator
- Dashboard with platform stats (users, stores, ratings count)
- Add users (any role) and stores
- View/filter/sort all users and stores
- View user details (store owners show their rating)

### 👤 Normal User
- Self-registration via signup form
- Browse all stores with search (name, address)
- Submit and modify ratings (1–5 stars) per store
- See their own submitted rating per store
- Change their password

### 🏪 Store Owner
- Login only (no self-registration)
- Dashboard: average rating, total reviews, list of raters
- Change their password

---

## Features

- **JWT Authentication** — stateless, role-based
- **bcrypt Password Hashing** — 10 salt rounds
- **Role-based Route Guards** — frontend + backend
- **Sortable Tables** — all key columns, asc/desc toggle
- **Filterable Listings** — name, email, address, role filters
- **Responsive Modals** — create user/store, rate/modify rating
- **Interactive Star Picker** — hover + click rating selection
- **Auto DB Init** — tables created on first run
- **Auto Admin Seed** — default admin on empty DB
- **One rating per user per store** — enforced by DB UNIQUE constraint + upsert logic

---

## Production Notes

1. Set `JWT_SECRET` to a long random string (32+ chars)
2. Use environment variables, never commit `.env`
3. Enable HTTPS in production
4. Set `FRONTEND_URL` in backend `.env` for CORS
5. Consider running behind NGINX as a reverse proxy
6. Use `npm run build` in the frontend for a production bundle
