# Config-Driven Roofing Estimator & Owner Panel

**Production-Quality Full-Stack Take-Home Project for Northline Roofing & Exteriors** (Hyderabad, Telangana)

Built for Wantace SDE Intern Take-Home Assessment.

---

## Executive Overview

This application is a 100% configuration-driven roofing estimation platform for **Northline Roofing & Exteriors**. The database (MongoDB) is the single source of truth for all estimator questions, question labels, option choices, validation limits, material rates, height/slope multipliers, and global pricing modifiers.

The frontend (`React + Vite + Tailwind CSS`) dynamically renders the estimator form from `/api/config` and contains **zero hardcoded business rules or rates**. All estimate calculations are executed securely on the server (`Node.js + Express`).

The platform includes two distinct surfaces:
1. **Public Estimator (`/`)**: A mobile-responsive, step-by-step customer flow that captures roof parameters and contact details before displaying the calculated price range.
2. **Owner Panel (`/admin`)**: An authenticated admin dashboard for business owners (e.g. Marcus) to update pricing rates, modify question labels, toggle question visibility, and inspect submitted leads.

---

## Key Architectural Principles

- **Zero Frontend Hardcoding**: Questions, options, units, and rates are fetched dynamically from MongoDB.
- **Server-Side Pricing Engine**: Pricing calculations (`calculator.js`) are pure functions executed on the backend to prevent browser tampering.
- **Config Versioning**: Every lead persists the exact `config_version` used during calculation for historical clarity.
- **Instant Configuration Updates**: Changing material rates (e.g., $5.90 to $7.00/sq ft) in the Owner Panel instantly updates future estimates without restarting or redeploying the server.

---

## Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Lucide React icons.
- **Backend**: Node.js, Express.js REST API, Mongoose ODM.
- **Database**: MongoDB (Local or Atlas) with MongoMemoryServer fallback for instant zero-dependency execution.
- **Authentication**: JWT tokens passed via Authorization headers and HTTP-only cookies.

---

## Local Setup & Quick Start

### 1. Prerequisites
- Node.js (v18 or higher)
- Git

### 2. Installation

Clone the repository and install dependencies for both server and client:

```bash
# Install Server Dependencies
cd server
npm install

# Install Client Dependencies
cd ../client
npm install
```

### 3. Database Seeding

Populate the database with initial **Config Version 3** and historical lead records:

```bash
cd server
npm run seed
```

*Note: If local MongoDB is not running on `localhost:27017`, the system automatically initializes an in-memory MongoDB database.*

### 4. Running Locally

Start the backend API server and frontend client concurrently:

**Terminal 1 (Backend API):**
```bash
cd server
npm start
```
*API running at: `http://localhost:5000` (Health check: `http://localhost:5000/health`)*

**Terminal 2 (Frontend Client):**
```bash
cd client
npm run dev
```
*Public Estimator running at: `http://localhost:5173`*

---

## Test Admin Credentials

To access the authenticated Owner Panel at `http://localhost:5173/admin/login`:

- **Username**: `admin`
- **Password**: `password123`

*(Configurable via `.env` variables)*

---

## Environment Variables

Copy `.env.example` to `.env` or set environment variables:

| Variable | Description | Default |
| :--- | :--- | :--- |
| `PORT` | Backend Express server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/northline_roofing` |
| `JWT_SECRET` | Secret key for signing admin JWTs | `wantace_secret_jwt_key_2026_northline` |
| `ADMIN_USERNAME` | Admin login username | `admin` |
| `ADMIN_PASSWORD` | Admin login password | `password123` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |

---

## API Endpoints

### Public
- `GET /api/config`: Returns business info + active questions sorted by order.
- `POST /api/estimate`: Validates submission, calculates server-side estimate, saves lead, returns price range.
- `POST /api/auth/login`: Authenticates admin user and returns JWT.

### Protected Owner Admin (`Authorization: Bearer <token>`)
- `GET /api/admin/config`: Retrieves full active configuration with rates & modifiers.
- `PUT /api/admin/config`: Validates update, increments `config_version`, sets new active config.
- `GET /api/admin/leads`: Retrieves all customer leads (newest first) with submitted answers.

---

## Running Unit Tests

To run the pure server-side calculation engine test suite:

```bash
cd server
npm test
```

---

## Production Deployment Blueprint

- **Frontend**: Deploy `client/` to **Vercel** (Set `VITE_API_BASE_URL` or proxy).
- **Backend**: Deploy `server/` to **Render** / **Railway** (Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`).
- **Database**: **MongoDB Atlas** cluster.
