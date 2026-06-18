# SupportIQ AI — Customer Support Analytics Platform

A full-stack web app that helps companies analyze customer support tickets using AI.
Upload a CSV of tickets and the app automatically classifies each one by **sentiment**,
**category**, and **priority** using an LLM, then surfaces the results in a live analytics
dashboard.

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | React, Vite, Tailwind CSS, React Router, Axios, Chart.js |
| Backend | Node.js, Express |
| Database | MongoDB Atlas (via Mongoose) |
| Auth | JWT + bcrypt |
| AI | Groq API (Llama 3.3 70B) |
| File upload | Multer (CSV, in-memory) |
| Deployment | Vercel (frontend) + Render (backend) |

## Core features

- Register / login / logout with JWT auth
- CSV ticket upload, parsed and stored in MongoDB
- AI sentiment analysis, category detection, and priority detection per ticket
- Analytics dashboard: sentiment pie chart, category bar chart, priority doughnut chart,
  30-day volume line chart, urgent/negative stat cards
- Search and filter tickets by category, priority, sentiment, free text
- Ticket detail page with full AI summary
- CSV report export (respects active filters)

## Project structure

```
supportiq-ai/
├── backend/              Express API
│   ├── config/db.js
│   ├── models/           User.js, Ticket.js
│   ├── middleware/       auth.js, upload.js
│   ├── routes/           auth.js, tickets.js, analytics.js
│   ├── utils/            groqClient.js, concurrency.js
│   └── server.js
├── frontend/             React app
│   └── src/
│       ├── api/client.js
│       ├── context/AuthContext.jsx
│       ├── components/
│       ├── charts/
│       └── pages/
├── render.yaml           Render blueprint for the backend
└── sample-tickets.csv    Sample data to test the upload feature
```

## API endpoints

All routes are prefixed with `/api`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | — | Create an account |
| POST | `/auth/login` | — | Log in, returns JWT |
| GET | `/auth/me` | ✓ | Get current user |
| POST | `/auth/logout` | ✓ | Logout (stateless ack) |
| POST | `/tickets/upload` | ✓ | Upload + AI-analyze a CSV (`multipart/form-data`, field `file`) |
| GET | `/tickets` | ✓ | List tickets — `search, category, priority, sentiment, status, page, limit` |
| GET | `/tickets/:id` | ✓ | Get one ticket |
| DELETE | `/tickets/:id` | ✓ | Delete a ticket |
| GET | `/tickets/export` | ✓ | Export tickets as CSV (same filters as list) |
| GET | `/analytics` | ✓ | Aggregated counts for the dashboard charts |

## Running locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # fill in MONGO_URI, JWT_SECRET, GROQ_API_KEY
npm run dev               # nodemon, http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # VITE_API_URL=http://localhost:5000
npm run dev                # http://localhost:5173
```

Register an account, then use the "Upload tickets" button on the Dashboard with
`sample-tickets.csv` from the project root to see the AI analysis and charts populate.

---

## Deploying to production (Vercel + Render)

### Step 1 — MongoDB Atlas (free tier)

1. Create a free cluster at https://www.mongodb.com/cloud/atlas/register
2. Database Access → add a database user with a username/password
3. Network Access → add IP `0.0.0.0/0` (allow access from anywhere, needed since Render's
   IP isn't static on the free plan)
4. Get your connection string from "Connect" → "Drivers" → copy the `mongodb+srv://...` URI
   and replace `<password>` with your actual password

### Step 2 — Groq API key (free)

1. Go to https://console.groq.com/keys and create a key
2. Keep it handy for the backend env vars below

### Step 3 — Deploy the backend to Render

1. Push this project to a GitHub repo
2. Go to https://render.com → New → Web Service → connect your GitHub repo
3. Render should detect `render.yaml` automatically (or set these manually):
   - **Root directory:** `backend`
   - **Build command:** `npm install`
   - **Start command:** `npm start`
   - **Runtime:** Node
4. Add environment variables in the Render dashboard:
   - `MONGO_URI` → your Atlas connection string
   - `JWT_SECRET` → any long random string (e.g. generate with `openssl rand -hex 32`)
   - `GROQ_API_KEY` → your Groq key
   - `GROQ_MODEL` → `llama-3.3-70b-versatile`
   - `CLIENT_ORIGIN` → your Vercel URL (set this after Step 4, e.g. `https://supportiq-ai.vercel.app`)
5. Deploy. Render gives you a URL like `https://supportiq-ai-backend.onrender.com`
   — note it for Step 4. Visit `<that-url>/api/health` to confirm it's running.

   Note: Render's free tier spins the service down after inactivity, so the first
   request after idle time can take ~30-50 seconds to "wake up." This is normal.

### Step 4 — Deploy the frontend to Vercel

1. Go to https://vercel.com → Add New → Project → import the same GitHub repo
2. Set **Root Directory** to `frontend`
3. Framework preset: Vite (auto-detected)
4. Add environment variable:
   - `VITE_API_URL` → your Render backend URL from Step 3 (no trailing slash, e.g.
     `https://supportiq-ai-backend.onrender.com`)
5. Deploy. Vercel gives you a URL like `https://supportiq-ai.vercel.app`

### Step 5 — Connect them

1. Go back to Render → your backend service → Environment → update `CLIENT_ORIGIN`
   to your actual Vercel URL from Step 4
2. Render will redeploy automatically. Once it's done, open your Vercel URL, register
   an account, and upload `sample-tickets.csv` to confirm everything is wired up end to end.

### Common deployment issues

- **CORS error in browser console** → `CLIENT_ORIGIN` on Render doesn't match your exact
  Vercel URL (check for trailing slashes / http vs https).
- **"Network Error" on every request** → `VITE_API_URL` on Vercel is wrong, or the Render
  service is still spinning up from idle (wait ~40s and retry).
- **401 right after a successful login** → `JWT_SECRET` differs between what was used to
  sign the token and what's currently set (e.g. you changed it after testing) — log in again.
- **Upload says "AI call failed" for every ticket** → `GROQ_API_KEY` is missing or invalid
  on Render; tickets still save with safe fallback values (Neutral/General/Medium) instead
  of crashing.

## Resume description

> Built an AI-powered customer support analytics platform using React, Node.js, Express,
> MongoDB, and Groq AI. Implemented automated sentiment analysis, ticket categorization,
> priority scoring, dashboard analytics, JWT authentication, CSV bulk uploads, and reporting
> features to help organizations identify trends and improve customer support operations.
