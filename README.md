<div align="center">

<img src="./client/public/logo.jpg" alt="NIT Commons Logo" width="110" style="border-radius: 22%;" />

# NIT Commons

**The Campus Connect Network for Verified Students Across All 31 NITs in India**

Making networking effortless, communication simpler, and peer support pan-India — whether it’s placements, internships, fests, sports, or campus life.

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/atlas)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Deployed on Vercel](https://img.shields.io/badge/Frontend-Vercel-000000?logo=vercel&logoColor=white)](https://vercel.com/)
[![Backend on Render](https://img.shields.io/badge/Backend-Render-46E3B7?logo=render&logoColor=black)](https://render.com/)

[Features](#-key-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Overview](#-api-overview) • [Deployment](#-deployment) • [Learning Guide](./docs/LEARNING_GUIDE.md)

</div>

---

## The Problem We Solve (Campus Connect)

Across India's **31 National Institutes of Technology**, students face the same questions every semester — *placement prep, internship referrals, off-campus projects, inter-NIT fests, sports trials, and hostel life* — yet conversations remain fragmented inside isolated WhatsApp groups and public social apps open to anyone.

**NIT Commons** brings the entire verified NIT student community into one clean, private, campus-first platform where NITians can genuinely connect, share experiences, mentor juniors, and help each other effortlessly.

---

## Overview

**NIT Commons** combines four campus experiences into one verified web platform accessible **strictly** to students with official emails from any of the **31 NITs in India**:

1. **Exclusive Campus Rooms (with Guest Invites)** — Every NIT gets a private campus room (e.g., *NIT Hamirpur Room* for `@nith.ac.in`). Native members can invite verified friends from other NITs as guests!
2. **Inter-NIT Common Pools** — Pan-India spaces where all 31 NITs collaborate on *Fests*, *Sports*, *Placements*, *Internships*, *Hackathons*, *Academics*, *Confessions*, and *Travel & Meetups*.
3. **Personal Friend Rooms** — Create private squad rooms (5–6 friends or up to 25) across **any** NITs for study groups, fest crews, or close circles.
4. **Real-Time Messaging & Friend Labels** — Instant Socket.IO chat, typing indicators, online presence, read receipts, and private contact categories (*Bestie*, *Close Friends*, custom labels).

> **Strict Institutional Access:** Non-NIT emails (Gmail, Yahoo, Outlook, or spoofed domains like `fake.nith.ac.in@gmail.com`) are rejected across registration, email verification, and OTP resend endpoints. Unverified accounts cannot access any protected API.

> **Core Privacy Principle:** Verification strictly proves *which NIT you belong to*. Public profiles never display your real name, roll number, or email — and even your NIT badge is **optional** (toggleable in Settings, and always stripped on anonymous posts!).

> **Disclaimer:** Independent student-built project. Not affiliated with, endorsed by, or an official service of any NIT. Never commit real student data or production credentials to this repository.

---

## Key Features

### Identity & Multi-NIT Architecture
- **All 31 NIT Domains Supported**: Automatic institute detection & strict exact/subdomain verification across every NIT in India ([nitDirectory.js](./server/src/utils/nitDirectory.js)). Rejects spoofs like `fake.nith.ac.in@gmail.com`.
- **Exclusive Campus Rooms**: Each NIT gets a private campus room (e.g. **NIT Hamirpur Room** only for verified `@nith.ac.in` students) strictly enforced on the backend (`403 CAMPUS_ONLY`).
- **Inter-NIT Common Pools**: Open pools where verified students from all 31 NITs connect — *Inter-NIT Fests*, *Inter-NIT Sports*, *Placements*, *Internships*, *Technology & Hackathons*, *Academics*, *Confessions*, *Travel & Meetups*, and more.
- **Optional NIT Institute Badge**: Students choose in **Settings → Privacy** whether to display their verified NIT badge on their public profile and public posts (always hidden on anonymous posts!).
- **Branded No-Reply OTP Emails**: Google/Netflix-style responsive HTML templates with 6 individual OTP digit boxes, instant code subject line, security advisory, and automated `no-reply` / `Auto-Submitted` headers ([email.js](./server/src/utils/email.js)).
- **Strong Authentication**: `Argon2id` password hashing, 6-digit OTP email verification, password reset flow, login lockout after repeated failures, `HttpOnly` cookie sessions with `Bearer` token fallback.
- **Privacy Firewall**: Dedicated serializers ([privacy.js](./server/src/utils/privacy.js)) strip `email`, `passwordHash`, and anonymous `authorId` from every public API response.
- **Abuse Protection**: `Helmet` security headers, custom NoSQL injection sanitizer, `Zod` input validation, and campus-NAT-friendly rate limiting.

### Social & Community Experience
- **Multi-Mode Feeds**: *Latest*, *Trending*, *Popular*, and *Friends* feeds with sorting, 12 inter-NIT common pools, and 31 exclusive campus rooms.
- **Anonymous Posting & Comments**: Toggle anonymity per post or reply while maintaining internal accountability for moderation and ownership.
- **Vote Integrity**: Unique composite database index guarantees one vote per user per post/comment.
- **Nested Discussions**: Threaded replies (up to depth 4), save/bookmark posts, shareable internal links.

### Connections & Real-Time Chat
- **Smart Discovery**: Search exclusively by public username, display name, or interests; receive interest-based friend suggestions.
- **Private Friend Labels**: Organize friends into *Bestie*, *Close Friends*, *Friends*, *Acquaintances*, or custom labels invisible to the other person.
- **Socket.IO Messaging**: Authenticated WebSockets, server-verified room membership, persist-before-emit delivery, multi-tab online presence, typing indicators, read receipts, and REST fallback.
- **Live Notifications**: Instant alerts for friend requests, acceptances, replies, comments, and moderation warnings.

### Safety, Community Voting & Moderation
- **20% Room Vote-to-Remove + 3-Day Ban**: Inside any campus or personal room, members can vote to report/remove a disruptive guest **or** same-NIT member. Once **≥ 20%** of eligible room members vote to remove them, the user is **immediately removed, pending invites are cancelled, and they are banned from the room for 3 days** (after 3 days, a fresh invite is required to rejoin guest/personal rooms!).
- **User Safety Controls**: Instant blocking (cancels friendships/requests and hides visibility) and reporting for posts, comments, users, and messages.
- **Moderation Queue**: Role-protected dashboard for reviewing reports, removing violating content, issuing warnings, and suspending accounts with a full **audit log**.
- **Admin Panel**: Platform metrics, user role management, and dynamic community creation.

### Modern Responsive UI
- **Modern Responsive UI**: Light & dark calm iOS aesthetic with translucent tinted icons, distinct frosted gradient navbar, subtle animated dot-matrix & contour motion background, 3-column desktop layout, mobile drawer, and floating pill tab bar.

---

## Architecture

Designed cleanly to handle **100–200 concurrent campus users** without bottlenecks:

```mermaid
flowchart LR
    U["Verified Students<br/>(Desktop & Mobile)"] --> V["Vercel CDN<br/>React + Vite + TypeScript"]
    V -- "REST API (Axios + HttpOnly Cookie)" --> R["Render Web Service<br/>Node.js + Express 4"]
    V -- "WebSocket (Socket.IO)" --> R
    R -- "Mongoose Pool<br/>(min 5 / max 20 + Indexes)" --> M[("MongoDB Atlas<br/>Managed Database")]
    R -- "OTP Emails (SMTP)" --> E["Email Provider<br/>(Console Fallback in Dev)"]
```

> **Why separate Vercel (Frontend) and Render (Backend)?**  
> Vercel serves static React bundles globally with ultra-low latency, **but serverless functions cannot hold persistent WebSocket connections**. Hosting Express + Socket.IO on Render gives reliable real-time chat, while Vercel keeps the UI blazing fast.

### Scalability & Reliability Highlights (100–200 Concurrent Users)
- **MongoDB Connection Pooling**: 5–20 warm connections reused across concurrent requests.
- **Targeted Indexing**: Compound indexes on feeds, comments, messages, votes, friend requests, and notifications.
- **Bounded Pagination**: Every list endpoint enforces pagination caps (max 50 records).
- **Single-Query Aggregations**: Unread message badges computed in one aggregation query.
- **Campus Wi-Fi Friendly Rate Limits**: Tuned so dozens of hostel students sharing a single NAT IP aren't falsely throttled.
- **Future Scaling Path**: Add `@socket.io/redis-adapter` + Redis presence when scaling beyond ~1,000+ concurrent users across multiple server instances.

---

## Tech Stack

| Layer | Stack |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router v7, TanStack Query, Axios, Socket.IO Client, Lucide Icons, date-fns |
| **Backend** | Node.js 20+, Express 4, Socket.IO 4, Mongoose 8, Argon2id, Zod, Helmet, express-rate-limit, Nodemailer |
| **Database** | MongoDB (Local or MongoDB Atlas) |
| **Testing** | Node.js built-in Test Runner (`node --test`) |
| **Hosting** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

---

## Repository Structure

```text
commons/
├── client/                  # React + TypeScript + Vite frontend (Vercel)
│   ├── src/
│   │   ├── components/      # Layout, UI primitives, posts, moderation modals
│   │   ├── context/         # Auth, Socket.IO, Theme, Toast providers
│   │   ├── pages/           # 19 full-featured application pages
│   │   ├── services/        # Axios API & Socket.IO client wrappers
│   │   ├── types/           # Shared TypeScript interfaces
│   │   └── utils/           # Constants & helpers
│   └── vercel.json          # SPA rewrite & security headers
├── server/                  # Express + Socket.IO + Mongoose backend (Render)
│   ├── src/
│   │   ├── config/          # Env validation (Zod) & pooled DB connection
│   │   ├── controllers/     # Business logic per feature domain
│   │   ├── middleware/      # Auth, RBAC, rate limits, sanitizer, error handler
│   │   ├── models/          # 15 Mongoose schemas (incl. RoomInvite & RoomKickVote)
│   │   ├── routes/          # Versioned REST API (/api/v1)
│   │   ├── sockets/         # Authenticated Socket.IO event handlers
│   │   ├── utils/           # JWT, email OTP, privacy firewall, seed script
│   │   └── validators/      # Zod request schemas
│   └── tests/               # 7 unit tests (31 NITs, JWT, privacy, room bans)
├── docs/
│   ├── LEARNING_GUIDE.md        # Beginner-friendly deep dive (why & how)
│   └── DEPLOYMENT_AND_GITHUB.md # Step-by-step Atlas + Render + Vercel guide
├── render.yaml              # Render Blueprint configuration
└── package.json             # Convenient root scripts
```

---

## Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/Shivansh0072/commons.git
cd commons
```

### 2. Install dependencies
```bash
npm run install:all
```

### 3. Configure environment variables
```bash
# Windows PowerShell
copy server\.env.example server\.env
copy client\.env.example client\.env

# macOS / Linux
cp server/.env.example server/.env
cp client/.env.example client/.env
```
Set `MONGODB_URI` in `server/.env` (local MongoDB or MongoDB Atlas).  
> **Tip:** Leave `SMTP_*` empty while developing locally — 6-digit OTP codes print to the backend terminal and appear in a dev preview banner on the verify screen.

### 4. Seed default communities & demo accounts (optional)
```bash
npm run seed
```
| Role | Username | Email | Password |
|---|---|---|---|
| Student | `@quantumfox` | `quantumfox@nith.ac.in` | `Commons123!` |
| Student | `@mountain_dev` | `mountaindev@nith.ac.in` | `Commons123!` |
| Student | `@pixelwanderer` | `pixelwanderer@nith.ac.in` | `Commons123!` |
| Moderator | `@hill_guardian` | `mod.demo@nith.ac.in` | `Commons123!` |
| Admin | `@commons_admin` | `admin.demo@nith.ac.in` | `Commons123!` |

### 5. Run the development servers
```bash
# Terminal 1 — Backend API & Socket.IO (http://localhost:5000)
npm run dev:server

# Terminal 2 — React Frontend (http://localhost:5173)
npm run dev:client
```

### 6. Run tests & production build
```bash
npm run test:server
npm run build:client
```

---

## API Overview

Base URL: `/api/v1` (Health check: `GET /api/health`)

| Group | Key Endpoints |
|---|---|
| **Institutes** | `GET /institutes` *(list of all 31 supported NITs & official domains)* |
| **Auth** | `POST /auth/register` • `POST /auth/verify-email` • `POST /auth/resend-otp` • `POST /auth/login` • `POST /auth/logout` • `POST /auth/forgot-password` • `POST /auth/reset-password` • `GET /auth/me` |
| **Users** | `GET /users/check-username` • `GET /users/search` • `GET /users/suggestions` • `GET /users/:username` • `PATCH /users/me` • `PATCH /users/me/privacy` • `POST/DELETE /users/:id/block` |
| **Rooms & Pools** | `GET /communities` • `GET /communities/:slug` • `POST /communities/personal` • `GET /communities/invites` • `POST /communities/invites/:id/accept\|reject` • `POST /communities/:slug/invite` • `POST /communities/:slug/vote-remove` • `DELETE /communities/:slug/membership` • `POST /communities` *(admin)* |
| **Posts & Votes** | `GET /posts` • `GET /posts/trending` • `POST /posts` • `GET/PATCH/DELETE /posts/:id` • `POST /posts/:id/vote` • `POST /posts/:id/save` |
| **Comments** | `GET/POST /posts/:id/comments` • `PATCH/DELETE /comments/:id` • `POST /comments/:id/vote` |
| **Friends** | `GET /friends` • `DELETE /friends/:id` • `PATCH /friends/:id/label` • `POST /friends/requests` • `GET /friends/requests/incoming` • `POST /friends/requests/:id/accept\|reject` |
| **Messaging** | `GET/POST /conversations` • `GET/POST /conversations/:id/messages` • `DELETE /conversations/:id` • `DELETE /messages/:id` |
| **Notifications** | `GET /notifications` • `PATCH /notifications/read-all` • `PATCH /notifications/:id/read` • `DELETE /notifications/:id` |
| **Moderation** | `POST /reports` • `GET /moderation/reports` • `PATCH /moderation/reports/:id` • `POST /moderation/posts/:id/remove` • `POST /moderation/users/:id/warn\|suspend` • `GET /moderation/logs` |
| **Admin** | `GET /admin/overview` • `GET /admin/users` • `PATCH /admin/users/:id/role` |

---

## Deployment

Full step-by-step instructions are in [docs/DEPLOYMENT_AND_GITHUB.md](./docs/DEPLOYMENT_AND_GITHUB.md):

1. **Database**: Create a cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your `MONGODB_URI`.
2. **Backend**: Deploy `server/` to [Render](https://render.com) (using the included [render.yaml](./render.yaml) blueprint) with persistent WebSocket support.
3. **Frontend**: Deploy `client/` to [Vercel](https://vercel.com) with `VITE_API_URL` and `VITE_SOCKET_URL` pointing to your Render service.

---

## Screenshots

> *Add screenshots of your live Landing Page, Home Feed, Friends Labels, and Real-Time Chat here after running locally or deploying!*

---

## Roadmap

- [x] Exclusive campus rooms for all 31 NITs with cross-NIT guest invites
- [x] Personal friend rooms (5–6+ friends across any NIT)
- [x] Community 20% vote-to-remove + 3-day room ban
- [ ] Image attachments with cloud object storage & moderation scanning
- [ ] Group real-time chats
- [ ] Anonymous campus polls
- [ ] Campus events calendar
- [ ] Progressive Web App (PWA) install support
- [ ] Redis Socket.IO adapter for multi-instance horizontal scaling

---

## Contributing & Branch Workflow

- `main` — stable production code
- `develop` — integration branch
- `feature/<name>` — new features (e.g., `feature/polls`, `feature/group-chat`)

Contributions are welcome! Never commit `.env` files, API keys, or real student data.

---

## Learning Resources

New to full-stack development? Start with [docs/LEARNING_GUIDE.md](./docs/LEARNING_GUIDE.md) — it explains **why** each design choice was made and traces requests end-to-end from React through Express, Socket.IO, and MongoDB.

---

<div align="center">
Built by students, for NITians across India • <strong>NIT Commons</strong>
</div>
