# NITH Commons

> **A Private, Pseudonymous Social Network for Verified NIT Hamirpur Students**

NITH Commons separates **campus eligibility verification** (`@nith.ac.in` email OTP) from **public social identity** (unique pseudonymous username). Verified students can hold anonymous discussions, discover peers across branches, organize friends with private labels, and chat in real time.

> **Disclaimer:** Independent student-built project. Not affiliated with or endorsed by NIT Hamirpur. Do not commit real student data or credentials.

---

## Architecture (Built for 100–200 Concurrent Users)

```text
  [ React + Vite + TS Frontend ]  ──── Vercel (Global Static CDN)
           │          │
    REST (Axios)   Socket.IO (WebSocket)
           │          │
  [ Node.js + Express + Socket.IO ] ── Render (Persistent Web Service)
                 │
         Mongoose Connection Pool
         (min 5 / max 20 + Indexes)
                 │
          [ MongoDB Atlas ]
```

### Why split Vercel (Frontend) + Render (Backend)?
Vercel excels at hosting fast static React frontends on a CDN, **but serverless functions cannot keep persistent WebSocket (Socket.IO) connections open**. Hosting the Express + Socket.IO server on Render (or Railway/Fly.io) while serving the React app on Vercel delivers fast page loads AND reliable real-time chat.

---

## Key Features Implemented (MVP)

- **Verified Institutional Auth**: Strict `@nith.ac.in` domain validation (rejects spoofs like `fake.nith.ac.in@gmail.com`), Argon2id password hashing, 6-digit OTP email verification, password reset, login lockout, HttpOnly cookie sessions + Bearer fallback.
- **Privacy Firewall**: Serializers strictly strip `email`, `passwordHash`, and anonymous `authorId` from public APIs. Real names & roll numbers are never stored or searchable.
- **Anonymous Campus Feed**: Latest / Trending / Popular / Friends feeds, 12 seeded categories, anonymous posting toggle (`Anonymous NITHian` publicly, tracked internally for moderation), upvote/downvote with unique DB vote records, save/bookmark posts, nested replies (up to depth 4) with anonymous comment toggle.
- **Student Discovery & Friends**: Search by username/display name/interests, smart friend suggestions, friend requests (accept/reject/cancel/block), **private friend categories** (`Bestie`, `Close Friends`, `Friends`, `Acquaintances`, + custom labels visible *only* to you).
- **Real-Time Messaging (Socket.IO)**: Instant 1-to-1 chat, online/offline presence (multi-tab safe), typing indicators, delivery & read receipts (respecting privacy settings), unread badges, and REST fallback.
- **Notifications**: Real-time alerts for friend requests, accepted requests, replies, comments, and moderator warnings.
- **Safety, Moderation & Admin**: Report modal for posts/comments/users, instant user blocking, Moderator report queue with logged actions (remove post, warn, 7-day suspend), and Admin panel (metrics, roles, create communities).
- **Modern UI**: Dark-first theme with light mode toggle, responsive 3-column desktop shell, mobile drawer + bottom navigation bar.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Axios, Socket.IO Client, Lucide Icons |
| Backend | Node.js 22+, Express 4, Socket.IO 4, Mongoose 8, Argon2id, Zod, Helmet, express-rate-limit, Nodemailer |
| Database | MongoDB (Local or MongoDB Atlas) |
| Hosting | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Local Setup (Step-by-Step)

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v20+ installed (`node -v`)
- MongoDB running locally **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
```bash
# Windows PowerShell
copy server\.env.example server\.env
copy client\.env.example client\.env
```
Update `MONGODB_URI` in `server/.env` if using MongoDB Atlas.  
*(Optional: Leave `SMTP_*` blank locally — 6-digit OTP codes print directly to the server terminal and preview box in dev mode!)*

### 4. Seed Sample Data (Optional, Recommended)
```bash
npm run seed
```
Demo accounts created (password for all: `Commons123!`):
- Student: `quantumfox` (`quantumfox@nith.ac.in`)
- Student: `mountain_dev` (`mountaindev@nith.ac.in`)
- Student: `pixelwanderer` (`pixelwanderer@nith.ac.in`)
- Moderator: `hill_guardian` (`mod.demo@nith.ac.in`)
- Admin: `commons_admin` (`admin.demo@nith.ac.in`)

### 5. Run Both Servers
Open two terminals:
```bash
# Terminal 1 — Backend API & Socket.IO (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:client
```

### 6. Run Tests & Production Build
```bash
npm run test:server
npm run build:client
```

---

## Guides for Beginners

- **[docs/LEARNING_GUIDE.md](./docs/LEARNING_GUIDE.md)** — Understand *why* and *how* every piece of the full-stack architecture works.
- **[docs/DEPLOYMENT_AND_GITHUB.md](./docs/DEPLOYMENT_AND_GITHUB.md)** — Push to GitHub and deploy to MongoDB Atlas, Render, and Vercel.

---

## Security & Scaling Checklist (100–200 Concurrent Users)

- **Connection Pooling**: Mongoose keeps 5–20 warm connections (`MONGO_MAX_POOL_SIZE=20`).
- **Database Indexes**: Compound indexes on feeds, comments, messages, votes, friend requests, and notifications.
- **Pagination Everywhere**: Every list endpoint caps responses (`max 50 items`).
- **Campus NAT-Friendly Rate Limiting**: Tuned so dozens of students sharing college Wi-Fi aren't accidentally blocked.
- **NoSQL Injection & XSS Protection**: Custom key sanitizer, Zod schema validation, Helmet headers, HttpOnly cookies.
- **Future Scaling Path**: When growing past ~1,000+ concurrent users across multiple server instances, add `@socket.io/redis-adapter` + Redis for shared presence.
