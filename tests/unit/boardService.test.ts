import { describe, expect, it } from "vitest";
import {
  buildCardPositionUpdates,
  mapRowsToBoardState,
} from "@/lib/supabase/boardService";

describe("boardService helpers", () => {
  it("maps and sorts column and card rows into BoardState", () => {
    const state = mapRowsToBoardState(
      [
        { id: "col-2", title: "To Do", position: 1 },
        { id: "col-1", title: "Backlog", position: 0 },
      ],
      [
        {
          id: "card-b",
          column_id: "col-1",
          title: "Second",
          details: "Details B",
          assignee: "Marcus Chen",
          due_date: "2026-12-30",
          status: "incomplete",
          position: 1,
        },
        {
          id: "card-a",
          column_id: "col-1",
          title: "First",
          details: "Details A",
          assignee: "Elena Vance",
          due_date: "2026-12-28",
          status: "pending",
          position: 0,
        },
      ]
    );

    expect(state.columns.map((c) => c.id)).toEqual(["col-1", "col-2"]);
    expect(state.columns[0].cards.map((c) => c.id)).toEqual([
      "card-a",
      "card-b",
    ]);
    expect(state.columns[1].cards).toEqual([]);
  });

  it("builds flattened position updates for reorder_cards RPC", () => {
    const updates = buildCardPositionUpdates([
      {
        id: "col-1",
        title: "Backlog",
        cards: [
          {
            id: "c1",
            title: "One",
            details: "",
            assignee: "Elena Vance",
            dueDate: "",
            status: "pending",
          },
          {
            id: "c2",
            title: "Two",
            details: "",
            assignee: "Marcus Chen",
            dueDate: "",
            status: "completed",
          },
        ],
      },
      {
        id: "col-2",
        title: "To Do",
        cards: [
          {
            id: "c3",
            title: "Three",
            details: "",
            assignee: "Priya Nair",
            dueDate: "",
            status: "incomplete",
          },
        ],
      },
    ]);

    expect(updates).toEqual([
      { id: "c1", column_id: "col-1", position: 0 },
      { id: "c2", column_id: "col-1", position: 1 },
      { id: "c3", column_id: "col-2", position: 0 },
    ]);
  });
});
