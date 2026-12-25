import { describe, expect, it } from "vitest";
import { INITIAL_BOARD_STATE } from "@/data/initialBoard";
import {
  boardReducer,
  getNextCardStatus,
  moveCardInColumns,
} from "@/lib/boardReducer";
import type { BoardState } from "@/types/kanban";

describe("INITIAL_BOARD_STATE", () => {
  it("defines five fixed columns with dummy cards, assignees, due dates, and statuses", () => {
    expect(INITIAL_BOARD_STATE.columns).toHaveLength(5);
    const totalCards = INITIAL_BOARD_STATE.columns.reduce(
      (sum, col) => sum + col.cards.length,
      0
    );
    expect(totalCards).toBeGreaterThan(0);

    for (const column of INITIAL_BOARD_STATE.columns) {
      expect(column.title.trim().length).toBeGreaterThan(0);
      for (const card of column.cards) {
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.assignee.trim().length).toBeGreaterThan(0);
        expect(card.dueDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(["pending", "incomplete", "completed"]).toContain(card.status);
      }
    }
  });
});

describe("boardReducer", () => {
  const sampleState: BoardState = {
    columns: [
      {
        id: "col-1",
        title: "Backlog",
        cards: [
          {
            id: "c-1",
            title: "Task One",
            details: "First detail",
            assignee: "Elena Vance",
            dueDate: "2026-12-28",
            status: "pending",
          },
          {
            id: "c-2",
            title: "Task Two",
            details: "Second detail",
            assignee: "Marcus Chen",
            dueDate: "2026-12-30",
            status: "incomplete",
          },
        ],
      },
      {
        id: "col-2",
        title: "To Do",
        cards: [
          {
            id: "c-3",
            title: "Task Three",
            details: "Third detail",
            assignee: "Priya Nair",
            dueDate: "2027-01-02",
            status: "completed",
          },
        ],
      },
      { id: "col-3", title: "In Progress", cards: [] },
      { id: "col-4", title: "In Review", cards: [] },
      { id: "col-5", title: "Done", cards: [] },
    ],
  };

  it("renames a column and trims whitespace", () => {
    const next = boardReducer(sampleState, {
      type: "RENAME_COLUMN",
      columnId: "col-1",
      title: "  Discovery  ",
    });

    expect(next.columns[0].title).toBe("Discovery");
    expect(next.columns[1].title).toBe("To Do");
  });

  it("ignores empty or whitespace-only column names", () => {
    const next = boardReducer(sampleState, {
      type: "RENAME_COLUMN",
      columnId: "col-1",
      title: "   ",
    });

    expect(next).toBe(sampleState);
  });

  it("adds a card with title, details, assignee, dueDate, and status", () => {
    const next = boardReducer(sampleState, {
      type: "ADD_CARD",
      columnId: "col-3",
      id: "c-new",
      title: "  Ship telemetry  ",
      details: "  Add page latency events  ",
      assignee: "  Sofia Reyes  ",
      dueDate: "2027-01-10",
      status: "incomplete",
    });

    expect(next.columns[2].cards).toEqual([
      {
        id: "c-new",
        title: "Ship telemetry",
        details: "Add page latency events",
        assignee: "Sofia Reyes",
        dueDate: "2027-01-10",
        status: "incomplete",
      },
    ]);
  });

  it("defaults status to pending and dueDate to empty when omitted", () => {
    const next = boardReducer(sampleState, {
      type: "ADD_CARD",
      columnId: "col-3",
      id: "c-default",
      title: "Draft spec",
      details: "Initial outline",
      assignee: "David Ross",
    });

    expect(next.columns[2].cards[0]).toMatchObject({
      dueDate: "",
      status: "pending",
    });
  });

  it("rejects adding a card with missing title or assignee", () => {
    const noTitle = boardReducer(sampleState, {
      type: "ADD_CARD",
      columnId: "col-1",
      title: "   ",
      details: "Has details",
      assignee: "Elena Vance",
    });
    expect(noTitle).toBe(sampleState);

    const noAssignee = boardReducer(sampleState, {
      type: "ADD_CARD",
      columnId: "col-1",
      title: "Valid title",
      details: "Has details",
      assignee: "   ",
    });
    expect(noAssignee).toBe(sampleState);
  });

  it("updates card status and cycles through pending, incomplete, and completed", () => {
    expect(getNextCardStatus("pending")).toBe("incomplete");
    expect(getNextCardStatus("incomplete")).toBe("completed");
    expect(getNextCardStatus("completed")).toBe("pending");

    const next = boardReducer(sampleState, {
      type: "SET_CARD_STATUS",
      cardId: "c-1",
      status: "completed",
    });

    expect(next.columns[0].cards[0].status).toBe("completed");
    expect(next.columns[0].cards[1].status).toBe("incomplete");
  });

  it("deletes a card by id", () => {
    const next = boardReducer(sampleState, {
      type: "DELETE_CARD",
      cardId: "c-1",
    });

    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["c-2"]);
  });

  it("reorders cards within the same column", () => {
    const next = boardReducer(sampleState, {
      type: "MOVE_CARD",
      activeId: "c-1",
      overId: "c-2",
    });

    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["c-2", "c-1"]);
  });

  it("moves a card across columns onto another card", () => {
    const next = boardReducer(sampleState, {
      type: "MOVE_CARD",
      activeId: "c-1",
      overId: "c-3",
    });

    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["c-2"]);
    expect(next.columns[1].cards.map((c) => c.id)).toEqual(["c-1", "c-3"]);
  });

  it("moves a card into an empty column when dropped on column id", () => {
    const next = boardReducer(sampleState, {
      type: "MOVE_CARD",
      activeId: "c-2",
      overId: "col-3",
    });

    expect(next.columns[0].cards.map((c) => c.id)).toEqual(["c-1"]);
    expect(next.columns[2].cards.map((c) => c.id)).toEqual(["c-2"]);
  });

  it("no-ops safely for identical or unknown ids", () => {
    expect(moveCardInColumns(sampleState.columns, "c-1", "c-1")).toBe(
      sampleState.columns
    );
    expect(moveCardInColumns(sampleState.columns, "missing", "col-2")).toBe(
      sampleState.columns
    );
    expect(moveCardInColumns(sampleState.columns, "c-1", "missing")).toBe(
      sampleState.columns
    );
  });
});
