# Admin Back-office — Real Estate (Stage 2: Frontend Application)

Internal back-office web application built with **Next.js (App Router)**, **React**, **Tailwind CSS**, and **Prisma** for a property rental and resale agency (**UrbanKey Realty**). Staff can search and filter property listings with server-side pagination, create or edit properties, perform bulk actions with confirmation modals, and inspect a full audit history trail.

---

## Features Implemented

- **Server-Side Paginated Properties Table (`/`)**
  - Search by property code (`PROP-101`), title, city, locality, agent, or owner (debounced `300ms`).
  - Filter by Status (`Available`, `Under Offer`, `Rented`, `Sold`, `Archived`), Listing Type (`Rent` / `Sale`), Property Type (`Apartment`, `Villa`, `Commercial`, `Plot`), and City.
  - Sort by newest, price (high/low), area size, or property code.
  - Server-side pagination (`page` and `pageSize` `5/8/10/20`) returning only the requested slice and total counts.
  - Accessible **Loading** skeleton rows, **Error** retry banner, and **Empty** state with quick filter reset.
- **Add & Edit Property Modal**
  - Zod-validated `POST /api/properties` and `PATCH /api/properties/[id]` forms with automatic field-level audit logging.
- **Bulk Actions with Confirmation**
  - Select individual rows or all rows on the current page.
  - Change status, archive, or delete multiple listings in one transaction via `POST /api/properties/bulk`, guarded by a confirmation modal showing affected listings.
- **Audit History View (`/audit-history` & Per-Property Modal)**
  - Dedicated searchable, filterable, paginated Audit History view (`GET /api/audit-logs`) plus a per-property **History** modal displaying `Before → After` field diffs, actor, action badge, and timestamp.

---

## Project Structure

```text
task-2-admin-backoffice-real-estate/
├── prisma/
│   ├── schema.prisma                # Property & AuditLog models
│   ├── seed.js                      # 24 sample properties + initial audit logs
│   └── migrations/                  # Prisma database migrations
├── src/
│   ├── app/
│   │   ├── page.js                  # Properties back-office page
│   │   ├── audit-history/page.js    # Full Audit History page
│   │   └── api/
│   │       ├── properties/route.js       # GET (paginated/filtered) & POST
│   │       ├── properties/[id]/route.js  # GET (with logs), PATCH, DELETE
│   │       ├── properties/bulk/route.js  # POST bulk status/archive/delete
│   │       └── audit-logs/route.js       # GET paginated audit logs
│   ├── components/
│   │   ├── layout/AdminShell.jsx    # Responsive sidebar + mobile drawer
│   │   ├── properties/              # Stats, filters, table, modals, bulk bar
│   │   ├── audit/AuditHistoryView.jsx
│   │   └── ui/                      # Accessible Button, Badge, Modal, FormControls
│   └── lib/
│       ├── prisma.js                # PrismaClient singleton
│       ├── validators.js            # Zod schemas
│       ├── apiResponse.js           # Standardized JSON & error helpers
│       └── formatters.js            # INR price, area & date formatting
├── tests/e2e/
│   ├── start-e2e-server.js          # Isolated SQLite test DB + Next.js server
│   └── backoffice-journey.spec.js   # Playwright full user-journey test
└── playwright.config.js
```

---

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env
```

Default `.env.example`:
```env
DATABASE_URL="file:./dev.db"
```

### 3. Generate Prisma Client, Run Migrations & Seed Demo Data
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

### 4. Start the App
```bash
npm run dev      # Development server at http://localhost:3000
npm run build    # Production build
npm start        # Production server
```

---

## End-to-End Tests (Playwright)

```bash
npm run test:e2e
```

Playwright boots an isolated SQLite database (`prisma/test-e2e.db`), runs migrations + seeding, starts Next.js on `http://127.0.0.1:4020`, and tests the complete browser journey:
1. Server-side pagination (`Page 1` -> `Page 2` -> `Page 1`)
2. Search filtering and empty-state recovery
3. Creating a new property listing
4. Multi-row selection + Bulk Status Update with confirmation modal
5. Inspecting per-property Audit Trail diff
6. Viewing and filtering entries on `/audit-history`

---

## Deploying a Live Preview (Vercel + PostgreSQL)

SQLite (`file:./dev.db`) is ideal for local development, while serverless hosts like Vercel require a hosted database such as **Neon PostgreSQL**:
1. Connect your GitHub repository in **Vercel** and add a **Neon Postgres** database integration (sets `DATABASE_URL`).
2. Update `provider = "postgresql"` in `prisma/schema.prisma`.
3. Set Vercel's Build Command to:
   ```bash
   npx prisma generate && npx prisma db push && node prisma/seed.js && npm run build
   ```
4. Deploy to receive your live preview URL.
