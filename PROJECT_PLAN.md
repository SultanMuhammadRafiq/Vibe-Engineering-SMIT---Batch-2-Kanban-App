# Cadence

A sleek, minimalist Kanban project management MVP built with Next.js, TypeScript, Tailwind CSS, and dnd-kit.

## Overview

- **Single Board**: Five fixed, renamable workflow columns per authenticated user, seeded on first sign-in.
- **Authentication**: Supabase Auth (email/password sign-in, sign-up, and sign-out).
- **Persistence**: Supabase Postgres (`columns` and `cards` tables with Row Level Security).
- **Cards**: Title, details, responsible person (with deterministic initials badge), due date, and status (`pending`, `incomplete`, `completed`).
- **Interactions**: Drag-and-drop cards across columns, add cards, delete cards, cycle card status, rename columns inline, and toggle Day/Night mode.
- **Palette**: Vibrant Indigo, Cyan, and Emerald accents over refined Slate neutrals.

## Project Structure

```text
.
├── agent.md
├── README.md
└── frontend/
    ├── src/
    │   ├── app/
    │   ├── components/
    │   ├── data/
    │   ├── lib/
    │   └── types/
    ├── tests/
    │   ├── unit/
    │   └── e2e/
    └── package.json
```

## Execution Plan and Success Criteria

### Phase 1: Project Planning and Scaffolding
- [x] Select project name (**Cadence**) and define architecture.
- [x] Scaffold Next.js TypeScript + Tailwind CSS app inside `frontend/`.
- [x] Install UI, drag-and-drop, unit test, and Playwright dependencies.
- **Success Criteria**: `frontend/` builds cleanly with zero TypeScript or lint errors.

### Phase 2: Core State and Unit Testing
- [x] Define Kanban data types (`KanbanColumn`, `KanbanCard`, `BoardState`) and initial dummy data.
- [x] Implement pure board state reducer/actions (rename column, add card, delete card, move card).
- [x] Write rigorous unit tests covering state transitions, edge cases, and UI components.
- **Success Criteria**: All Vitest unit tests pass (17/17 passing across 3 suites).

### Phase 3: UI, Animations, and Day/Night Theme
- [x] Build responsive single-board layout with vibrant 3-color palette and Day/Night mode toggle.
- [x] Implement inline column renaming across the five fixed columns.
- [x] Implement smooth drag-and-drop with `@dnd-kit`, lifted DragOverlay, and micro-interactions.
- [x] Implement Add Card modal and Delete Card action.
- **Success Criteria**: Production build succeeds and UI renders cleanly in both Day and Night modes.

### Phase 4: Playwright Integration Testing and Defect Resolution
- [x] Configure Playwright against the running Next.js app.
- [x] Write E2E tests for initial dummy state, column renaming, card creation, card deletion, drag-and-drop across columns, and Day/Night toggle.
- [x] Run full Playwright suite across Chromium and resolve defects (DndContext SSR hydration ID and sortable card ARIA role).
- **Success Criteria**: All Playwright integration tests pass (6/6 passing) with zero console or page errors.

### Phase 5: Final Verification and Live Server
- [x] Run unit tests, Playwright suite, ESLint, and production build after final edits.
- [x] Start and verify the live Next.js server.
- **Success Criteria**: All checks green and live app served at `http://localhost:3000`.

### Phase 6: Due Dates and Task Status Tracking
- [x] Update `agent.md` and `README.md` for due dates and card status (`pending`, `incomplete`, `completed`).
- [x] Extend card model, dummy data, and reducer (`SET_CARD_STATUS`, `dueDate`).
- [x] Add due date picker and status selector to `AddCardModal`, plus due date and status badge on cards.
- [x] Update Vitest unit tests (23/23 passing) and Playwright E2E suite (7/7 passing), rebuild production bundle, and restart live server.
- **Success Criteria**: All unit tests, ESLint, Playwright E2E tests, and production build pass with live server running.

### Phase 7: Supabase Auth and Postgres Integration
- [x] Define `supabase/schema.sql` with `columns`, `cards`, RLS policies, `seed_default_board()`, and `reorder_cards()`.
- [x] Configure `@supabase/ssr` client/server helpers, `proxy.ts` session refresh, and `/auth/callback` route.
- [x] Build Supabase Email/Password Sign In and Sign Up UI with Day/Night theme support.
- [x] Persist column renames, card creation, status updates, card deletion, and drag-and-drop moves to Supabase Postgres.
- [x] Update Vitest unit tests (26/26 passing) and Playwright E2E tests (5/5 passing), verify production build, and restart live server.
- **Success Criteria**: Auth flow and board persistence pass unit, E2E, lint, and build checks.

## Getting Started

1. Run [supabase/schema.sql](supabase/schema.sql) in the Supabase Dashboard SQL Editor.
2. Copy `frontend/.env.example` to `frontend/.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Add `http://localhost:3000/**` and `http://127.0.0.1:3000/**` under Supabase **Authentication -> URL Configuration -> Redirect URLs**.
4. Start the app:

```bash
cd frontend
npm install
npm run dev
```

## Testing

```bash
cd frontend
npm run lint        # ESLint
npm run test        # Vitest unit tests
npm run test:e2e    # Playwright integration tests
```
