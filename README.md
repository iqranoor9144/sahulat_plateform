# Sahulat Platform (FemHack 2026, MWAD Final)

One app for everyday services: customers book home and health services, providers work jobs in real time, admins run the marketplace.
Stack: React + Vite + Tailwind + Redux Toolkit + React Router + Axios + React Hook Form, Node + Express, MongoDB + Mongoose, Socket.IO, JWT + bcrypt, Multer + Cloudinary.

## AI tools declaration
Claude (Anthropic) was used as a coding assistant to generate the first version of this project. Replace this line with your own exact usage before submitting, and make sure you can explain every file.

## Run locally
```bash
# 1) API (needs MongoDB running locally or an Atlas URI)
cd server
cp .env.example .env        # fill MONGO_URI and JWT_SECRET
npm install
npm run seed                # creates one user per role
npm run dev                 # http://localhost:5000

# 2) Client
cd ../client
cp .env.example .env
npm install
npm run dev                 # http://localhost:5173
```
Seeded users (password `Password123`): `admin@sahulat.pk`, `customer@sahulat.pk`, `provider@sahulat.pk` (verified), `provider2@sahulat.pk` (pending).
Admin sign-up page: `/admin-signup`, invite code is `ADMIN_INVITE_CODE` from `server/.env`.
Cloudinary is optional: with empty keys, documents are saved to `server/uploads`.

## Architecture
```mermaid
flowchart LR
  UI[React client<br/>Redux + Router] -- REST + JWT --> API[Express API<br/>auth, RBAC, ownership]
  UI <-- Socket.IO + JWT --> IO[Socket.IO server]
  API --> DB[(MongoDB)]
  IO --> DB
  API -- Multer --> ST[Cloudinary or local uploads]
  API -- emits events --> IO
```

## How each core task is met
| Task | Where |
|---|---|
| Auth + RBAC | `authController`, `authMiddleware` (JWT), `roleMiddleware`, `ownershipMiddleware`; admin sign-up needs invite code |
| Provider management | `providerController`, `uploadMiddleware` (Multer, JPG/PNG/PDF, 5 MB); admin verify/reject; Verified badge |
| Booking lifecycle | `bookingController`: SH-2026-0001 via atomic counter; a transition map decides who may move which status; history is append-only (`$push` only, update hooks reject edits) |
| Real-time | `config/socket.js` (JWT handshake), rooms per user and role; events `booking:update`, `job:new`, `job:taken`, `notification`; notifications stored in MongoDB with unread count and mark-as-read |
| Wallet payment | `paymentController`: `Idempotency-Key` header, unique index on (user, key), conditional balance deduction; receipt endpoint and page |
| Admin dashboard | `adminController`: counts by status, category, area, simulated revenue; searchable/filterable booking table and CSV export |

## Known limits (be honest in your viva)
- Stretch goals not built: QR tracking page, reviews, PDF export, availability calendar (CSV export is included).
- No automated tests. Payments are simulated. Urdu UI is not included (English only).
- MongoDB transactions are not used (so it works on a standalone local MongoDB); atomic conditional updates are used instead.
