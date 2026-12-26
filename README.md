# Cadence Frontend

Next.js App Router frontend for the Cadence Kanban MVP, with Supabase authentication and PostgreSQL persistence.

## Supabase setup

1. Create a Supabase project.
2. Open the Supabase SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. Copy `.env.example` to `.env.local` and set:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. Under **Authentication -> URL Configuration -> Redirect URLs**, add:

   ```text
   http://localhost:3000/**
   http://127.0.0.1:3000/**
   ```

## Getting started

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev         # Start development server
npm run build       # Create production build
npm run lint        # Run ESLint
npm run test        # Run Vitest unit tests
npm run test:e2e    # Run Playwright E2E tests
```
