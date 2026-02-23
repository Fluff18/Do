# Do — Task Tracker

A mobile-first, enterprise-grade weekly task tracker with 4 life categories: **Health**, **Food**, **Mind & Soul**, and **Relationships**.

## Screenshots

| Home | Week | Stats | Manage |
|------|------|-------|--------|
| ![Home](https://github.com/user-attachments/assets/12bed34e-edb6-486a-8e08-ea3c33cd4061) | ![Week](https://github.com/user-attachments/assets/ce576a68-028b-4bcd-ad93-e195cdd8af45) | ![Stats](https://github.com/user-attachments/assets/cd4b170d-5402-4d0e-af1f-eb0dcb6b834c) | _(Manage accordion)_ |

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Vite + TailwindCSS |
| Backend | Node.js + Express + TypeScript |
| ORM | Prisma (SQLite, swappable to Postgres) |
| Data fetching | TanStack Query (React Query v5) |

## Getting Started

### 1. Backend

```bash
cd backend
npm install
npx prisma migrate dev --name init
npx ts-node prisma/seed.ts   # creates Demo User + sample tasks
npm run dev                  # starts on http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                  # starts on http://localhost:5173
```

## Features

- **4 life categories** — Health 💚, Food 🍊, Mind & Soul 🔮, Relationships ❤️
- **Weekly task bars** — 3–5 tasks per category per week, tap to toggle complete
- **Stats tracking** — per-category scores, streak counter, 12-week progress chart
- **Custom subtask templates** — add reusable task templates per category (Manage tab)
- **User selector** — manually create users; no authentication required
- **Mobile-first dark UI** — Inter font, category accent colors, enterprise aesthetic

## API

Base URL: `http://localhost:3001`

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/users` | List users |
| POST | `/api/users` | Create user |
| GET | `/api/users/:id/tasks?week=&year=` | Get tasks for a week |
| POST | `/api/users/:id/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task (complete/rename) |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/users/:id/subtasks?category=` | Get subtask templates |
| POST | `/api/users/:id/subtasks` | Create subtask template |
| GET | `/api/users/:id/stats?weeks=12` | Get weekly stats |
| POST | `/api/users/:id/stats/recalculate` | Recalculate week stats |