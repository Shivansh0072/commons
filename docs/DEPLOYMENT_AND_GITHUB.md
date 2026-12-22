# GitHub & Deployment Guide (MongoDB Atlas + Render + Vercel)

Follow these exact steps in order to publish NITH Commons live on the internet for **100–200 concurrent students**.

---

## Part 1: Push Your Code to GitHub

1. Create a new **empty** repository on [github.com/new](https://github.com/new) named `nith-commons` (do **not** initialize with README — we already created one).
2. Run these commands inside `d:\Development\Project\NithCommons`:
   ```bash
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/nith-commons.git
   git push -u origin main
   ```
3. Verify that `.env` files are **NOT** on GitHub (`.gitignore` already excludes them).

---

## Part 2: Create the Database (MongoDB Atlas)

1. Sign in at [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a cluster (M0 Free works to start & test; upgrade to Flex/M10 if traffic grows steadily).
2. Under **Database Access**, create a database user with a strong password (letters & numbers only makes the URL simpler).
3. Under **Network Access**, add `0.0.0.0/0` (allows Render's dynamic IPs to connect securely with your username/password).
4. Click **Connect → Drivers** and copy your connection string:
   ```text
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/nith-commons?retryWrites=true&w=majority
   ```

---

## Part 3: Deploy the Backend (Render — Supports Socket.IO!)

1. Go to [render.com](https://render.com) → **New + → Web Service** (or **Blueprint** to auto-read our `render.yaml`!).
2. Connect your GitHub repo `nith-commons`.
3. Configure:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
   - **Instance Type**: Starter (\$7/mo recommended for 100–200 users so it never sleeps). Free tier works for demos/testing, though it sleeps after 15 min idle.
4. Set Environment Variables on Render:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = *(your Atlas string from Part 2)*
   - `JWT_SECRET` = *(generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`) *
   - `ALLOWED_EMAIL_DOMAIN` = `nith.ac.in`
   - `CLIENT_ORIGIN` = `https://YOUR-VERCEL-APP.vercel.app` *(update after Part 4!)*
   - `COOKIE_SECURE` = `true`
   - `COOKIE_SAME_SITE` = `none`
   - `MONGO_MAX_POOL_SIZE` = `20`
   - `MONGO_MIN_POOL_SIZE` = `5`
   - **Email (SMTP)**: Configure Gmail App Password, Brevo, or Resend SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`) so students receive real OTP emails!
5. Deploy and note your live backend URL: `https://nith-commons-api.onrender.com`.
   Visit `https://nith-commons-api.onrender.com/api/health` to confirm `"db": "connected"`.

---

## Part 4: Deploy the Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → **Add New → Project** → import `nith-commons`.
2. **Important settings**:
   - **Framework Preset**: Vite
   - **Root Directory**: `client` *(click Edit and pick `client`!)*
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variables:
   - `VITE_API_URL` = `https://nith-commons-api.onrender.com/api/v1`
   - `VITE_SOCKET_URL` = `https://nith-commons-api.onrender.com`
4. Click **Deploy**!
5. Copy your live Vercel URL (e.g. `https://nith-commons.vercel.app`) and paste it into `CLIENT_ORIGIN` on Render, then redeploy Render.

> **Pro Tip (Safari / Third-Party Cookies):** Our frontend automatically supports both `HttpOnly` cookies AND a Bearer session token header fallback, so login works reliably across Chrome, Edge, Firefox, and Safari!
