This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

# Pastebin-Lite

## Project Description
Pastebin-Lite is a simple Pastebin-like application where users can create text pastes, get a shareable URL, and view the paste. Each paste have time-based expiry (TTL) and view-count limits.

## Tech Stack & Architecture

### 1. Frontend
- **React** components inside Next.js.
- Handles:
  - Create Paste form
  - Displaying pastes on `/p/[id]`
  - Error messages and UI interactions
- **Rendered as HTML + JS** via Next.js
- Uses **CSS Modules** or **Tailwind CSS** for styling

### 2. Backend
- **Next.js API routes** handle server logic:
  - `POST /api/pastes` → create paste
  - `GET /api/pastes/:id` → fetch paste
  - `GET /api/healthz` → check persistence layer
- Logic enforces:
  - TTL (time-based expiry)
  - Max views
  - Incrementing view counts
- Serverless functions on **Vercel**

### 3. Persistence Layer
- **Upstash Redis / KV storage**
  - Stores `content`, `created_at_ms`, `expires_at_ms`, `views`, `max_views`
  - Survives across serverless invocations
- Accessed via `lib/kv.ts`

### 4. Utilities
- **nanoid** → generates unique paste IDs
- **TypeScript** → type safety
- **nowMs(req)** → deterministic time for testing

### 5. Deployment
- **Vercel** → hosts both frontend & backend
- Environment Variables:
  - `NEXT_PUBLIC_BASE_URL` for frontend fetches
  - `KV_REST_API_URL` & `KV_REST_API_TOKEN` for Redis access


### 6. Flow
1. User creates a paste → POST `/api/pastes`
2. API generates unique ID, stores in Redis with optional TTL/max_views
3. User gets `/p/:id` URL
4. Visiting `/p/:id` fetches paste via API, enforcing TTL & view limit
5. Paste content displayed in React page

## Running Locally

1. Clone the repo:
```bash
git clone <your-repo-url>
cd pastebin-lite

Add .env.local with:
NEXT_PUBLIC_BASE_URL=http://localhost:3000
KV_REST_API_URL=<your-upstash-redis-url>
KV_REST_API_TOKEN=<your-upstash-redis-token>


npm run dev

#Persistence

Uses Upstash Redis / KV storage to store pastes with TTL and view-count limits.

Ensures serverless-safe, persistent storage.

#Notes / Design Decisions

/p/:id page calls the API to enforce TTL and view limits

Single source of truth: API route is the authoritative paste handler

Deterministic testing supported via x-test-now-ms header

