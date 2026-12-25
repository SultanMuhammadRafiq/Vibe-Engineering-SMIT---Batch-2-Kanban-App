import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "@/components/KanbanBoard";
import { INITIAL_BOARD_STATE } from "@/data/initialBoard";

describe("KanbanBoard component", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it("renders the Cadence header, five columns, and initial dummy cards", () => {
    render(<KanbanBoard />);

    expect(screen.getByRole("heading", { name: "Cadence" })).toBeInTheDocument();

    for (const column of INITIAL_BOARD_STATE.columns) {
      expect(screen.getByTestId(`kanban-column-${column.id}`)).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: column.title })).toBeInTheDocument();
    }

    expect(screen.getByText("Design telemetry event schema")).toBeInTheDocument();
    expect(screen.getAllByText("Elena Vance").length).toBeGreaterThan(0);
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
    expect(screen.getByRole("heading", { name: "Backlog" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Edit column name Backlog" }));
    const secondInput = screen.getByLabelText("Rename Backlog column");
    await user.clear(secondInput);
    await user.type(secondInput, "Triage{Enter}");

    expect(screen.getByRole("heading", { name: "Triage" })).toBeInTheDocument();
  });

  it("adds a new card with title, details, and responsible person", async () => {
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
    await user.type(
      within(dialog).getByLabelText("Responsible person"),
      "Alex Mercer"
    );

    await user.click(within(dialog).getByRole("button", { name: "Create card" }));

    const todoColumn = screen.getByTestId("kanban-column-col-todo");
    expect(within(todoColumn).getByText("Verify audit log export")).toBeInTheDocument();
    expect(
      within(todoColumn).getByText("Ensure CSV columns match compliance spec.")
    ).toBeInTheDocument();
    expect(within(todoColumn).getByText("Alex Mercer")).toBeInTheDocument();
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

    await user.click(screen.getByRole("button", { name: "Switch to day mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
