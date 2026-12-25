import type { BoardState } from "@/types/kanban";

export const INITIAL_BOARD_STATE: BoardState = {
  columns: [
    {
      id: "col-backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Design telemetry event schema",
          details:
            "Define structured event payloads for page views, latency metrics, and error boundaries.",
          assignee: "Elena Vance",
        },
        {
          id: "card-2",
          title: "Audit keyboard navigation flow",
          details:
            "Verify tab order, focus rings, and screen reader labels across primary workspace views.",
          assignee: "Marcus Chen",
        },
      ],
    },
    {
      id: "col-todo",
      title: "To Do",
      cards: [
        {
          id: "card-3",
          title: "Implement webhook retry queue",
          details:
            "Add exponential backoff with jitter and dead-letter logging for failed outbound hooks.",
          assignee: "Priya Nair",
        },
        {
          id: "card-4",
          title: "Refine mobile breakpoint spacing",
          details:
            "Tighten card padding and horizontal scroll snapping on viewports below 768px.",
          assignee: "Sofia Reyes",
        },
      ],
    },
    {
      id: "col-in-progress",
      title: "In Progress",
      cards: [
        {
          id: "card-5",
          title: "Optimize Edge caching headers",
          details:
            "Configure stale-while-revalidate directives for static assets and regional CDN nodes.",
          assignee: "David Ross",
        },
        {
          id: "card-6",
          title: "Build release readiness checklist",
          details:
            "Consolidate smoke tests, bundle budgets, and rollback procedures for Q1 launch.",
          assignee: "Elena Vance",
        },
      ],
    },
    {
      id: "col-in-review",
      title: "In Review",
      cards: [
        {
          id: "card-7",
          title: "Standardize API error envelopes",
          details:
            "Align validation error codes and correlation IDs across public REST endpoints.",
          assignee: "Marcus Chen",
        },
      ],
    },
    {
      id: "col-done",
      title: "Done",
      cards: [
        {
          id: "card-8",
          title: "Upgrade design token palette",
          details:
            "Roll out Indigo, Cyan, and Emerald contrast tokens for both Day and Night themes.",
          assignee: "Sofia Reyes",
        },
        {
          id: "card-9",
          title: "Configure automated E2E runner",
          details:
            "Set up headless Chromium test suite to validate critical user workflows before merge.",
          assignee: "Priya Nair",
        },
      ],
    },
  ],
};
