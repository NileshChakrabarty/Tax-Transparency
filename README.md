# Public Money Tracker 🇮🇳

A citizen-facing prototype dashboard that visualises India's government public spending allocations and outcomes. Built for an academic assignment to demonstrate how public money can be made transparent and understandable.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), TailwindCSS, Recharts |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |

---

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** running locally (default port `5432`)

---

## Quick Start

### 1. Clone / navigate to the project

```bash
cd Tax-Transparency
```

### 2. Set up the Database

Create the database in PostgreSQL:

```sql
CREATE DATABASE public_money_tracker;
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma client and push schema to DB
npm run db:generate
npm run db:push

# Seed the database with India / West Bengal / Kolkata demo data
npm run db:seed

# Start the development server (port 4000)
npm run dev
```

> 📝 The default `DATABASE_URL` in `.env` is:  
> `postgresql://postgres:password@localhost:5432/public_money_tracker`  
> Edit `backend/.env` if your credentials differ.

### 4. Frontend Setup (separate terminal)

```bash
cd frontend

# Install dependencies
npm install

# Start the development server (port 3000)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sectors` | Sector spending totals |
| GET | `/api/states?countryId=1` | List of states |
| GET | `/api/cities?stateId=1` | Cities in a state |
| GET | `/api/projects?cityId=&sectorId=&status=&search=` | Filtered project list |
| GET | `/api/projects/:id` | Single project detail |
| GET | `/api/budget-summary` | Yearly budget allocations |
| GET | `/api/health` | Health check |

---

## Demo Scenario (Presentation)

1. Open **Dashboard** — see total budget KPI cards, sector pie chart, budget vs spent bar chart, and yearly trend line.
2. Navigate to **States** — select `India → West Bengal → Kolkata`.
3. See the 5 Kolkata projects with their statuses and funding levels.
4. Click any project (e.g. **Kolkata Metro Expansion**) to see the detail page with animated progress bars for Budgeted / Released / Spent.
5. Navigate to **Projects** — use the search box to filter by name, sector dropdown, or status dropdown.
6. Navigate to **Sectors** — see the full budgeted vs spent breakdown per sector with year-over-year budget trend cards.

---

## Project Structure

```
Tax-Transparency/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # DB schema (7 models)
│   │   └── seed.ts            # Seed data — India demo data
│   └── src/
│       ├── index.ts           # Express entry point
│       └── routes/            # One file per resource
│           ├── sectors.ts
│           ├── states.ts
│           ├── cities.ts
│           ├── projects.ts
│           └── budgets.ts
└── frontend/
    ├── app/
    │   ├── page.tsx           # Dashboard
    │   ├── sectors/page.tsx
    │   ├── states/page.tsx
    │   ├── cities/page.tsx
    │   └── projects/
    │       ├── page.tsx       # Projects list + filters
    │       └── [id]/page.tsx  # Project detail
    ├── components/
    │   ├── Sidebar.tsx
    │   ├── SectorPieChart.tsx
    │   ├── BudgetBarChart.tsx
    │   └── SpendingTrendChart.tsx
    └── lib/
        └── api.ts             # Typed fetch helpers + formatters
```

---

## Seed Data Summary

- **Country**: India
- **States**: West Bengal, Maharashtra, Karnataka, Delhi  
- **Cities**: Kolkata, Howrah, Mumbai, Bengaluru, New Delhi
- **Sectors**: Health, Education, Infrastructure, Defense, Welfare, Transport
- **Projects**: 15 projects across all cities
- **Budgets**: 4 years (2022–2025) per sector

---

*This is a demonstration prototype for academic purposes. Data is illustrative.*
