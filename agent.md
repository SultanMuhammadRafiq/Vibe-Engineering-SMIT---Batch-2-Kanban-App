# Kanban project

## Business requirements
- An MVP of a Kanban-style project-management web app.
- One board only. Five fixed columns that can be renamed.
- Each card has a title, details, responsible person, due date, and status (`pending`, `incomplete`, or `completed`).
- Drag-and-drop to move cards between columns.
- Add a card; delete a card; update card status (`pending`, `incomplete`, `completed`). Nothing more — no archive, no search.
- Priority: a slick, professional, gorgeous UI. Open with dummy data.

## Technical details
- A Next.js App Router app at the repository root.
- Supabase Postgres persistence with Row Level Security (`supabase/schema.sql`).
- Supabase Auth (email/password sign-up and sign-in, per-user boards).
- Use popular libraries, as simple as possible, elegant UI.
- Professional & simple UI with extra modern style, smooth effects, animations and transitions.

## Color scheme
- It should use two or three vibrant colors.
- Day and night modes should be available.
- Use professional and elegant colors only.

## Strategy
- Write a plan with success criteria for each phase, to be checked off.
- Scaffold, then rigorous unit testing, then execute the plan.
- Extensive integration testing with Playwright; fix defects.
- Only complete when the MVP is finished and tested, server running.

## Coding standards
- Latest, idiomatic library versions as of today.
- Keep it simple; never over-engineer; always simplify.
- No unnecessary defensive programming. No extra features.
- Be concise. Short READMEs. IMPORTANT: no emojis, ever.
- Follow latest and best practice in coding web app.