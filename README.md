# SwiftParcel — Courier Booking & Tracking System

**Student:** Vaibhavi Kariya  
**Roll Number:** 24CE053  
**Batch:** C1  
**Subject:** ITUE301 – Advanced Web Development Frameworks  
**Examination:** Set A  
**Report Filename:** `24CE053_SetA_Report.pdf`

---

## 1. Project Introduction

SwiftParcel is a full-stack Courier Booking & Tracking System built with React, Vite, Express.js, and MongoDB. Customers can register, log in, book parcels from operational hubs with live fare estimation, view their shipments filtered by status, and cancel booked parcels. Courier agents can update parcel delivery statuses sequentially and toggle hub operational availability through a lazy-loaded Agent Panel.

---

## 2. Technology Stack

**Frontend**
- React 19 + Vite
- React Router (`react-router-dom`)
- Axios
- React Hooks (`useState`, `useEffect`, `useContext`)
- `React.lazy` & `Suspense`
- Plain CSS

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose
- `bcryptjs` (password hashing)
- `jsonwebtoken` (JWT authentication, 1-hour expiry)
- `dotenv` & `cors`
- `node-cache` (in-memory caching with 60s TTL)
- Node.js `EventEmitter` (asynchronous booking notifications)

---

## 3. Folder Structure

```text
AWF_Final_Practical_Exam/
├── .gitignore
├── README.md
├── backend/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── app.js
│   ├── seed.js
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   └── routes/
│       ├── authRoutes.js
│       ├── hubRoutes.js
│       └── parcelRoutes.js
└── frontend/
    ├── .env
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ParcelCard.jsx
        │   └── ProtectedRoute.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── pages/
        │   ├── AgentPanel.jsx
        │   ├── BookParcelPage.jsx
        │   ├── LoginPage.jsx
        │   ├── MyParcelsPage.jsx
        │   └── RegisterPage.jsx
        └── services/
            └── api.js
```

---

## 4. Installation Commands

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

---

## 5. Frontend Run Instructions

1. Ensure `frontend/.env` contains:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Start the development server:
   ```bash
   cd frontend
   npm run dev
   ```
3. Build for production (to inspect chunk splitting):
   ```bash
   cd frontend
   npm run build
   ```

---

## 6. Backend Run Instructions

1. Ensure `backend/.env` is configured (see `backend/.env.example`):
   ```env
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_here
   PORT=5000
   ```
2. Start the backend server:
   ```bash
   cd backend
   npm start
   ```
   *(Or `node server.js`)*

---

## 7. MongoDB Configuration

1. Start MongoDB locally (or provide a valid MongoDB Atlas URI in `backend/.env`).
2. Seed the initial hubs (includes at least 3 hubs, with 1 hub having `isOperational: false`):
   ```bash
   cd backend
   npm run seed
   ```
3. **Creating an Agent Account:** Public registration always assigns `role: "customer"`. To promote a registered user to an agent, update their document directly in MongoDB (`Customer` collection):
   ```js
   db.Customer.updateOne(
     { email: "agent@example.com" },
     { $set: { role: "agent" } }
   )
   ```

---

## 8. API Endpoints

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Public | Register a new customer (`role` forced to `customer`) |
| `POST` | `/auth/login` | Public | Authenticate user and return 1-hour JWT |
| `GET` | `/hubs` | Public | List all hubs (`node-cache` with `X-Cache: HIT/MISS`) |
| `PATCH` | `/hubs/:id` | Agent | Update hub status and invalidate `hubs:all` cache |
| `POST` | `/parcels` | Customer | Book a parcel, compute charge on server, emit `parcel-booked` |
| `GET` | `/parcels/my` | Customer | Get logged-in customer's parcels (newest first, hub populated) |
| `PATCH` | `/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel |
| `PATCH` | `/parcels/:id/status` | Agent | Advance status (`booked -> in-transit -> out-for-delivery -> delivered`) |

*(Note: `GET /api/v1/parcels` is also available for authenticated agents to load parcels in `AgentPanel`.)*

---

## 9. Richardson Maturity Model

This API reaches **Level 2 (HTTP Verbs and Status Codes)** of the Richardson Maturity Model.  
It models distinct resource URIs (`/hubs`, `/parcels`, `/auth`) and uses standard HTTP methods (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`), without implementing Level 3 HATEOAS hypermedia links.

---

## 10. Bundle-Size Comparison Table

*(To be recorded during the production build & testing phase.)*

| Build Configuration | Main Bundle Size | AgentPanel Chunk Size | Notes |
| :--- | :--- | :--- | :--- |
| Without `React.lazy` (eager) | _Pending measurement_ | N/A | — |
| With `React.lazy` (split) | _Pending measurement_ | _Pending measurement_ | Separate JS chunk generated |

---

## 11. Cache Timing Table (`GET /api/v1/hubs`)

*(To be recorded during Postman / curl testing.)*

| Run # | `X-Cache: MISS` Time (ms) | `X-Cache: HIT` Time (ms) |
| :--- | :--- | :--- |
| 1 | _Pending_ | _Pending_ |
| 2 | _Pending_ | _Pending_ |
| 3 | _Pending_ | _Pending_ |
| **Average** | **_Pending_** | **_Pending_** |

---

## 12. Scaling Analysis

Across three backend instances, local `node-cache` causes stale or inconsistent hub data because each instance maintains an isolated in-memory cache and invalidation on one instance does not clear the others. Similarly, an in-process `EventEmitter` only delivers `parcel-booked` events to listeners inside the same Node.js process, so other instances never observe or process those events. Replacing `node-cache` with **Redis** provides a shared external cache with centralized invalidation across all instances. Replacing `EventEmitter` with **RabbitMQ** introduces a distributed message broker that decouples producers and consumers and guarantees reliable asynchronous delivery. Together, externalizing cache and messaging removes local process state and enables true stateless horizontal scaling.
