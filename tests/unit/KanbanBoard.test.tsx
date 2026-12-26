import { describe, expect, it, beforeEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "@/components/KanbanBoard";
import { INITIAL_BOARD_STATE } from "@/data/initialBoard";
import type { BoardPersistence } from "@/lib/supabase/boardService";

describe("KanbanBoard component", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it("renders the Cadence header, five columns, status summary, and initial dummy cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Cadence" })).toBeInTheDocument();
    expect(screen.getByTestId("status-summary")).toHaveTextContent("4 pending");
    expect(screen.getByTestId("status-summary")).toHaveTextContent(
      "3 incomplete"
    );
    expect(screen.getByTestId("status-summary")).toHaveTextContent(
      "2 completed"
    );

    for (const column of INITIAL_BOARD_STATE.columns) {
      expect(
        screen.getByTestId(`kanban-column-${column.id}`)
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { name: column.title })
      ).toBeInTheDocument();
    }

    expect(
      screen.getByText("Design telemetry event schema")
    ).toBeInTheDocument();
    expect(screen.getAllByText("Elena Vance").length).toBeGreaterThan(0);
    expect(screen.getByTestId("card-due-card-1")).toHaveTextContent("Jan 4");
  });

  it("renames a column inline and supports cancelling with Escape", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const editBtn = screen.getByRole("button", {
      name: "Edit column name Backlog",
    });
    await user.click(editBtn);

    const input = screen.getByLabelText("Rename Backlog column");
    await user.clear(input);
    await user.type(input, "Triage{Escape}");
    expect(
      screen.getByRole("heading", { name: "Backlog" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Edit column name Backlog" })
    );
    const secondInput = screen.getByLabelText("Rename Backlog column");
    await user.clear(secondInput);
    await user.type(secondInput, "Triage{Enter}");

    expect(screen.getByRole("heading", { name: "Triage" })).toBeInTheDocument();
  });

  it("adds a new card with title, details, due date, status, and responsible person", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Add card to To Do" }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();

    await user.type(
      within(dialog).getByLabelText("Title"),
      "Verify audit log export"
    );
    await user.type(
      within(dialog).getByLabelText("Details"),
      "Ensure CSV columns match compliance spec."
    );
    await user.type(within(dialog).getByLabelText("Due date"), "2027-01-15");
    await user.click(within(dialog).getByRole("radio", { name: "Incomplete" }));
    await user.type(
      within(dialog).getByLabelText("Responsible person"),
      "Alex Mercer"
    );

    await user.click(
      within(dialog).getByRole("button", { name: "Create card" })
    );

    const todoColumn = screen.getByTestId("kanban-column-col-todo");
    expect(
      within(todoColumn).getByText("Verify audit log export")
    ).toBeInTheDocument();
    expect(
      within(todoColumn).getByText("Ensure CSV columns match compliance spec.")
    ).toBeInTheDocument();
    expect(within(todoColumn).getByText("Alex Mercer")).toBeInTheDocument();
    expect(within(todoColumn).getByText("Jan 15")).toBeInTheDocument();
    expect(within(todoColumn).getByText("Incomplete")).toBeInTheDocument();
  });

  it("cycles a card status through pending, incomplete, and completed", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const card = screen.getByTestId("kanban-card-card-1");
    await user.click(
      within(card).getByRole("button", {
        name: "Status Pending for Design telemetry event schema, click to change",
      })
    );
    expect(within(card).getByText("Incomplete")).toBeInTheDocument();

    await user.click(
      within(card).getByRole("button", {
        name: "Status Incomplete for Design telemetry event schema, click to change",
      })
    );
    expect(within(card).getByText("Completed")).toBeInTheDocument();
    expect(screen.getByTestId("status-summary")).toHaveTextContent(
      "3 completed"
    );

    await user.click(
      within(card).getByRole("button", {
        name: "Status Completed for Design telemetry event schema, click to change",
      })
    );
    expect(within(card).getByText("Pending")).toBeInTheDocument();
  });

  it("deletes a card from its column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const targetTitle = "Design telemetry event schema";
    expect(screen.getByText(targetTitle)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: `Delete ${targetTitle}` })
    );

    expect(screen.queryByText(targetTitle)).not.toBeInTheDocument();
  });

  it("toggles between Day and Night mode", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const toggle = screen.getByRole("button", { name: "Switch to night mode" });
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(toggle);
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(
      screen.getByRole("button", { name: "Switch to day mode" })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Switch to day mode" })
    );
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("invokes persistence callbacks and displays user email and sign-out", async () => {
    const user = userEvent.setup();
    const persistence: BoardPersistence = {
      fetchOrSeedBoard: vi.fn(),
      renameColumn: vi.fn().mockResolvedValue(undefined),
      createCard: vi.fn().mockResolvedValue(undefined),
      deleteCard: vi.fn().mockResolvedValue(undefined),
      updateCardStatus: vi.fn().mockResolvedValue(undefined),
      syncBoardCardPositions: vi.fn().mockResolvedValue(undefined),
    };
    const onSignOut = vi.fn();

    render(
      <KanbanBoard
        persistence={persistence}
        userEmail="elena@cadence.dev"
        onSignOut={onSignOut}
      />
    );

    expect(screen.getByTestId("user-email")).toHaveTextContent(
      "elena@cadence.dev"
    );

    await user.click(
      screen.getByRole("button", { name: "Edit column name Backlog" })
    );
    const input = screen.getByLabelText("Rename Backlog column");
    await user.clear(input);
    await user.type(input, "Intake{Enter}");
    expect(persistence.renameColumn).toHaveBeenCalledWith(
      "col-backlog",
      "Intake"
    );

    const card = screen.getByTestId("kanban-card-card-1");
    await user.click(
      within(card).getByRole("button", {
        name: "Status Pending for Design telemetry event schema, click to change",
      })
    );
    expect(persistence.updateCardStatus).toHaveBeenCalledWith(
      "card-1",
      "incomplete"
    );

    await user.click(
      screen.getByRole("button", { name: "Delete Design telemetry event schema" })
    );
    expect(persistence.deleteCard).toHaveBeenCalledWith("card-1");

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
