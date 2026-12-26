# TripJodo — Storefronts V3.0

A full-stack implementation of the **TripJodo Platform Architecture (Storefronts V3.0)** with a dedicated **Node.js backend (`backend/`)** and a **Next.js App Router frontend (`frontend/`)**, styled in a **Travelling Bluish** coastal editorial theme (`#F2F7FC` ice-mist canvas, `#E4EFFA` sea-mist bands, `#C9DDF0` frost borders, `#0A1D37` twilight navy, `#123962` deep sapphire, `#8FD3FE` coastal sky-blue CTAs, `Libre Caslon Text` display serif & `Archivo` sans-serif).

**Repository:** https://github.com/ahmadalibyteforceITSolution/trip

## Project Structure

```text
├── package.json              # Root scripts to run/build/seed both apps
├── backend/                  # Dedicated Node.js + Express + TypeScript + Prisma (SQLite) API
│   ├── api/index.ts          # Vercel serverless entrypoint exporting Express app
│   ├── vercel.json           # Vercel config routing /api/* -> api/index.ts
│   ├── prisma/
│   │   ├── schema.prisma     # Package, Creator, CreatorPick, Enquiry, Booking
│   │   └── seed.ts           # Seeded packages, creators, picks, enquiries, booking
│   └── src/
│       ├── index.ts          # HTTP server (default port 4000)
│       ├── app.ts            # Express app (CORS, cookies, JSON, routes, error handler)
│       ├── config/env.ts     # Environment variables
│       ├── lib/              # Prisma client, HMAC cookie auth, Zod schemas, refs/CSV
│       └── routes/           # /api/health, /api/auth, /api/storefronts, /api/enquiries, /api/agency
└── frontend/                 # Next.js (App Router, TypeScript, Tailwind CSS)
    ├── next.config.ts        # Proxies /api/* -> BACKEND_URL/api/* when BACKEND_URL is set
    ├── vercel.json           # Vercel Next.js config
    └── src/
        ├── app/              # /, /c/[creator], /c/[creator]/[trip], /agency, /agency/login, /api/[...path]
        ├── components/       # SiteHeader, EnquiryForm, ExternalVideoPlayer, ShareFamilyBar, AgencyWorkspace
        └── lib/              # API client, standalone Vercel fallback store, types, video embed parser
```

## Quick Start (Local)

1. **Setup the shared SQLite database & seed data**
   ```bash
   npm run db:setup
   ```

2. **Run both Node.js Backend (`:4000`) and Next.js Frontend (`:3000`)**
   ```bash
   npm run dev
   ```

3. **Open locally**
   - Hub: `http://localhost:3000`
   - Creator storefronts: `http://localhost:3000/c/maya-patel`, `http://localhost:3000/c/sam-brooks`
   - Holiday package page: `http://localhost:3000/c/maya-patel/amalfi-coast-family-escape`
   - Agency workspace: `http://localhost:3000/agency`
   - Backend API health: `http://localhost:4000/api/health`

## Default Staff Login

- **Email**: `staff@tripjodo.com`
- **Password**: `tripjodo-staff-2026`

*(Change via `AGENCY_STAFF_EMAIL` and `AGENCY_STAFF_PASSWORD` environment variables before production use.)*

## Deploy to Vercel

### Option A — 1-Click Frontend Deploy (Zero Config)
Import `https://github.com/ahmadalibyteforceITSolution/trip` in Vercel with **Root Directory = `frontend`**. When `BACKEND_URL` is not set, Next.js uses its built-in standalone API route (`/api/[...path]`) and seeded store so every page, storefront, enquiry flow, staff login, and CSV export works immediately.

### Option B — Full Two-Project Deploy (Dedicated Node.js Backend + Next.js Frontend)
1. Deploy `backend/` as a Vercel project (Root Directory = `backend`, configure `AUTH_SECRET`, `AGENCY_STAFF_EMAIL`, `AGENCY_STAFF_PASSWORD`, `AGENCY_WHATSAPP_NUMBER`, `FRONTEND_URL`).
2. Deploy `frontend/` as a Vercel project (Root Directory = `frontend`, set `BACKEND_URL` to your deployed backend URL).
