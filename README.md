# Flash Cards

Flash Cards is a full-stack interview-prep experience built with TanStack Start on the frontend and Express + Prisma on the backend. It delivers focused flash-card drilling with spaced-repetition ordering, keyboard shortcuts, rich Markdown answers, and tools to manage, import, and export question sets.

## Tech Stack

- **Frontend:** TanStack Start (React 18, TanStack Router, TanStack Query), TypeScript, Tailwind CSS, Zod, react-markdown + rehype-sanitize
- **Backend:** Node.js 18, Express 4, Prisma ORM, SQLite (dev) with optional Postgres
- **Testing:** Vitest + React Testing Library (frontend), Vitest + Supertest (backend)
- **Tooling:** ESLint, Prettier, GitHub Actions CI (lint + type-check + tests)
- **Package manager:** pnpm

## Getting Started

Clone the repository and make sure `pnpm` is available (`corepack enable`). Each app lives in its own workspace (`backend/` and `frontend/`).

### Backend

```bash
cd backend
cp .env.example .env
pnpm install
pnpm prisma:generate
pnpm prisma:migrate
pnpm prisma:seed
pnpm dev
```

By default the API runs on [http://localhost:4000](http://localhost:4000). Configure environment variables in `.env`:

- `DATABASE_URL` – SQLite path or Postgres connection string
- `PORT` – server port (default `4000`)
- `WEB_ORIGIN` – allowed CORS origin (default `http://localhost:3000`)

### Frontend

```bash
cd frontend
pnpm install
pnpm dev
```

The TanStack Start dev server runs on [http://localhost:3000](http://localhost:3000). Configure the API base via `VITE_API_BASE` (defaults to `http://localhost:4000/api`).

### Docker Compose

A simple compose setup is available in `docker/docker-compose.yml`:

```bash
cd docker
docker compose up --build
```

Frontend is exposed on port 3000, backend on port 4000.

## Scripts

Both apps expose common scripts:

| Directory | Script | Description |
|-----------|--------|-------------|
| backend   | `pnpm dev` | Run Express API with TSX watch |
|           | `pnpm build` | TypeScript build |
|           | `pnpm start` | Run compiled server |
|           | `pnpm prisma:*` | Prisma generate/migrate/seed helpers |
|           | `pnpm lint` | ESLint |
|           | `pnpm typecheck` | `tsc --noEmit` |
|           | `pnpm test` | Vitest (unit + integration) |
| frontend  | `pnpm dev` | TanStack Start dev server |
|           | `pnpm build` | Production build |
|           | `pnpm start` | Serve SSR build |
|           | `pnpm lint` | ESLint |
|           | `pnpm typecheck` | TypeScript checks |
|           | `pnpm test` | Vitest + Testing Library |

## API Reference

Base URL: `http://localhost:4000/api`

- `GET /health` – Service heartbeat
- `GET /questions` – List questions (supports filters: `tags`, `difficulty`, `category`, `onlyKnown`, `onlyReview`, `order`, `limit`, `offset`)
- `GET /questions/:id` – Retrieve a question
- `POST /questions` – Create a question
- `PUT /questions/:id` – Update a question
- `DELETE /questions/:id` – Remove a question
- `POST /questions/import` – Upsert an array of questions
- `GET /questions/export` – Export all questions as JSON
- `POST /questions/:id/mark` – Update known/review flags and spaced-repetition score

Requests are validated with Zod and errors share a common structure:

```json
{
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "issues": [/* ... */]
  }
}
```

## Keyboard Shortcuts

Flash mode supports:

- `←` / `→` – Previous / next question
- `Space` – Toggle answer visibility
- `S` – Shuffle deck
- `K` – Mark as known (increments score)
- `R` – Mark for review later

## Import / Export Format

Questions import/export as JSON objects:

```json
[
  {
    "prompt": "Explain React reconciliation",
    "answer": "...Markdown answer...",
    "category": "React Deep Dives",
    "tags": ["react", "rendering"],
    "difficulty": "medium",
    "known": false,
    "reviewLater": true,
    "score": 2
  }
]
```

The backend upserts by prompt. Markdown is sanitized on render via `rehype-sanitize`.

## Study Plan Coverage

Seed data aligns with a comprehensive interview-prep roadmap. Every question is labeled with one of the following categories, and you can filter flash cards by category in the UI:

- Advanced JavaScript and TypeScript
- React Deep Dives
- Frontend Architecture & State Management
- Testing Strategy
- Web Performance & Accessibility
- DevOps and CI/CD
- Browser Internals and Networking
- Security Fundamentals
- Design Systems and UI/UX

## Testing & CI

Run all tests locally:

```bash
pnpm install --recursive
pnpm --filter backend test
pnpm --filter frontend test
```

GitHub Actions executes lint, type-check, and test stages for both apps on every push and pull request.

## Spaced-Repetition Ordering

The backend exposes a `smart` ordering mode that prioritizes:

1. Lowest score first
2. Oldest `lastReviewedAt` (never-reviewed questions come first)
3. Random tiebreaker to keep sessions varied

Combined with keyboard shortcuts and marking actions, this gives a lightweight spaced-repetition workflow.
