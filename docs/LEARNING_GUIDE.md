# Beginner's Full-Stack Learning Guide — NITH Commons

Welcome! This guide explains **why** we made each architectural choice and **how** data flows through the app so you genuinely learn full-stack development while building a portfolio-ready project.

---

## 1. How a Full-Stack App Talks (The Big Picture)

Think of NITH Commons like a restaurant:

| Role | In Our Project | Folder |
|---|---|---|
| **Dining room & menu** (what users see & click) | React + TypeScript + Tailwind CSS | `client/` |
| **Waiter & kitchen** (rules, security, logic) | Node.js + Express + Socket.IO | `server/` |
| **Pantry / storage** (saved forever) | MongoDB + Mongoose | MongoDB Atlas |

When you click **Upvote** on a post:
1. React (`PostCard.tsx`) calls `api.post('/posts/123/vote', { value: 1 })`.
2. Express (`routes/index.js`) runs middleware: rate limit → sanitize input → verify your login cookie (`requireAuth`) → validate `{ value: 1 }` with Zod.
3. Controller (`postController.js`) updates the `Vote` collection (with a **unique index** so you can never double-vote!) and updates the `Post` score.
4. Backend sends back JSON `{ score: 19, userVote: 1 }`.
5. React updates the number on screen instantly.

---

## 2. Why We Separated Frontend (`client/`) & Backend (`server/`)

- **Clear responsibilities**: Beginners can debug UI bugs in `client/` without worrying about database code, and API bugs in `server/` without touching CSS.
- **Independent deployment**:
  - `client/` compiles to static HTML/CSS/JS and deploys to **Vercel** (super fast global CDN).
  - `server/` runs continuously on **Render** so **Socket.IO WebSockets** stay connected for instant chat.
- **Why NOT put Socket.IO on Vercel?** Vercel uses *serverless functions* that wake up for a single request and shut down after a few seconds — so real-time persistent chat sockets get disconnected!

---

## 3. Why We Chose Each Security Feature

### A. Strict Domain Validation (`server/src/utils/email.js`)
A common beginner mistake is writing `email.includes('nith.ac.in')`. An attacker could sign up with `fake.nith.ac.in@gmail.com`! Instead, we split on `@` and require the **exact** domain part to equal `nith.ac.in`.

### B. Password Hashing with Argon2id (`authController.js`)
Never store passwords as plain text. Even if your database were leaked, **Argon2id** turns `"Commons123!"` into a slow, salted one-way hash that resists GPU cracking.

### C. HttpOnly Cookies + JWT (`server/src/utils/jwt.js`)
- After login, the server signs a **JWT** (JSON Web Token) containing your user ID and role.
- We store it inside an **`HttpOnly` cookie**, meaning JavaScript running in the browser cannot steal it (protects against XSS attacks).
- Look inside `jwt.js`: we wrote the HMAC-SHA256 signing using Node's built-in `crypto` module so you can literally read the 3 parts (`header.payload.signature`)!

### D. Privacy Firewall (`server/src/utils/privacy.js`)
For an anonymous campus app, **never return raw MongoDB documents** straight to the frontend!
Every response passes through `serializePublicUser()`, `serializePost()`, or `serializeComment()`. When `isAnonymous` is `true`, we still keep `authorId` in MongoDB (for moderation & delete permission), **but the API strips it out completely** so nobody opening Chrome DevTools can see who wrote a confession.

---

## 4. Database Design Lessons (`server/src/models/`)

1. **Unique Composite Index for Votes (`Vote.js`)**:
   `{ userId: 1, targetType: 1, targetId: 1 }` with `{ unique: true }` guarantees at the *database level* that a user can never spam-upvote the same post 50 times.
2. **Normalized Friendship Pairs (`Friendship.js`)**:
   `normalizePair(id1, id2)` always puts the smaller ID in `userA` and larger ID in `userB`. That way `(Alice, Bob)` and `(Bob, Alice)` can never accidentally create two duplicate rows.
3. **Private Friend Labels (`FriendLabel.js`)**:
   Stored as `{ ownerId, friendId, label }`. Because the label belongs to `ownerId`, marking someone as `"Bestie"` is invisible to them!

---

## 5. How Real-Time Chat Works (`server/src/sockets/socketServer.js`)

HTTP is like sending letters (client asks, server replies). **WebSockets (Socket.IO)** are like a phone call — both sides can push messages immediately!
Our flow guarantees zero lost messages:
1. User connects → server authenticates the JWT cookie on handshake.
2. Client joins a conversation room → **server verifies membership** in MongoDB first (so you can't eavesdrop on someone else's chat ID!).
3. User sends message → server rate-limits it, derives `senderId` from the authenticated socket (never trusting the client!), **saves it to MongoDB first**, and *then* broadcasts `message:new` to the room.

---

## 6. How We Prepared for 100–200 Concurrent Users

For a college launch with 100–200 active students at the same time, you don't need expensive Kubernetes clusters — you just need clean fundamentals:
1. **Connection Pooling (`db.js`)**: Keeps 5–20 reusable MongoDB connections open instead of reconnecting per request.
2. **Database Indexes**: Added indexes on every hot query (feed sorting, post comments, chat history, unread counts) so MongoDB never scans the whole collection.
3. **Pagination**: Feed, comments, messages, and notifications always fetch small pages (12–40 items).
4. **Campus Wi-Fi Rate Limiting**: Generous global per-IP limits (since dozens of hostel students share one public IP via NAT!) paired with stricter limits on login and posting.
5. **Single Aggregation for Unread Counts**: Calculates unread badges for all conversations in one fast query instead of N+1 loops.

---

## 7. Suggested Next Steps to Keep Learning

1. **Try tracing one feature end-to-end**: Open `client/src/pages/HomePage.tsx` alongside `server/src/controllers/postController.js`.
2. **Experiment**: Add a post "Edit" modal or a "Campus Polls" model as your first solo feature on a new Git branch!
3. **Read the tests**: Open `server/tests/core.test.js` and run `npm run test:server` to see how automated unit tests protect your security rules.
