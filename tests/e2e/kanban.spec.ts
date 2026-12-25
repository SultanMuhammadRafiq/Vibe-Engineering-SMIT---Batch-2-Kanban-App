import { expect, test, type Locator, type Page } from "@playwright/test";

async function dragCardToTarget(
  page: Page,
  card: Locator,
  target: Locator
): Promise<void> {
  const cardBox = await card.boundingBox();
  const targetBox = await target.boundingBox();
  if (!cardBox || !targetBox) {
    throw new Error("Unable to resolve bounding boxes for drag-and-drop");
  }

  const startX = cardBox.x + cardBox.width / 2;
  const startY = cardBox.y + cardBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + Math.min(targetBox.height / 2, 120);

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 12, startY + 12, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 18 });
  await page.mouse.up();
}

test.describe("Cadence Kanban MVP", () => {
  test("loads with dummy data, due dates, status summary, and zero console errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Cadence" })).toBeVisible();
    const columns = page.locator('[data-testid^="kanban-column-"]');
    await expect(columns).toHaveCount(5);

    for (const title of [
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]) {
      await expect(page.getByRole("heading", { name: title })).toBeVisible();
    }

    await expect(page.getByTestId("status-summary")).toContainText("4 pending");
    await expect(page.getByTestId("status-summary")).toContainText(
      "3 incomplete"
    );
    await expect(page.getByTestId("status-summary")).toContainText(
      "2 completed"
    );

    await expect(page.getByText("Design telemetry event schema")).toBeVisible();
    await expect(page.getByTestId("card-due-card-1")).toContainText("Jan 4");
    await expect(page.getByTestId("card-due-card-3")).toContainText(
      "Overdue Dec 22"
    );
    await expect(page.getByText("Elena Vance").first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("renames columns inline with Enter, Escape, and blur", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Edit column name Backlog" }).click();
    const backlogInput = page.getByLabel("Rename Backlog column");
    await backlogInput.fill("Intake");
    await backlogInput.press("Enter");
    await expect(page.getByRole("heading", { name: "Intake" })).toBeVisible();

    await page.getByRole("button", { name: "Edit column name Done" }).click();
    const doneInput = page.getByLabel("Rename Done column");
    await doneInput.fill("Shipped");
    await doneInput.press("Escape");
    await expect(page.getByRole("heading", { name: "Done" })).toBeVisible();

    await page.getByRole("button", { name: "Edit column name To Do" }).click();
    const todoInput = page.getByLabel("Rename To Do column");
    await todoInput.fill("Ready");
    await todoInput.blur();
    await expect(page.getByRole("heading", { name: "Ready" })).toBeVisible();
  });

  test("adds a card with due date and status, cycles status, and deletes card", async ({
    page,
  }) => {
    await page.goto("/");

    const reviewCol = page.getByTestId("kanban-column-col-in-review");
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("1");

    await page.getByRole("button", { name: "Add card to In Review" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByLabel("Title").fill("Verify Playwright drag flow");
    await dialog
      .getByLabel("Details")
      .fill("Confirm cross-column drag and drop updates column counters.");
    await dialog.getByLabel("Due date").fill("2027-01-18");
    await dialog.getByRole("radio", { name: "Incomplete" }).click();
    await dialog.getByLabel("Responsible person").fill("Jordan Lee");
    await dialog.getByRole("button", { name: "Create card" }).click();

    await expect(dialog).toBeHidden();
    await expect(reviewCol.getByText("Verify Playwright drag flow")).toBeVisible();
    await expect(
      reviewCol.getByText(
        "Confirm cross-column drag and drop updates column counters."
      )
    ).toBeVisible();
    await expect(reviewCol.getByText("Jordan Lee")).toBeVisible();
    await expect(reviewCol.getByText("Jan 18")).toBeVisible();
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("2");
    await expect(page.getByTestId("status-summary")).toContainText(
      "4 incomplete"
    );

    // Cycle status of newly created card from Incomplete -> Completed -> Pending
    await reviewCol
      .getByRole("button", {
        name: "Status Incomplete for Verify Playwright drag flow, click to change",
      })
      .click();
    await expect(page.getByTestId("status-summary")).toContainText(
      "3 completed"
    );

    await reviewCol
      .getByRole("button", {
        name: "Status Completed for Verify Playwright drag flow, click to change",
      })
      .click();
    await expect(page.getByTestId("status-summary")).toContainText("5 pending");

    await reviewCol
      .getByRole("button", { name: "Delete Verify Playwright drag flow" })
      .click();

    await expect(
      reviewCol.getByText("Verify Playwright drag flow")
    ).toBeHidden();
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("1");
  });

  test("clears overdue warning when an overdue card is marked completed", async ({
    page,
  }) => {
    await page.goto("/");

    const todoCol = page.getByTestId("kanban-column-col-todo");
    const dueBadge = page.getByTestId("card-due-card-3");
    await expect(dueBadge).toContainText("Overdue Dec 22");

    await todoCol
      .getByRole("button", {
        name: "Status Pending for Implement webhook retry queue, click to change",
      })
      .click();
    await todoCol
      .getByRole("button", {
        name: "Status Incomplete for Implement webhook retry queue, click to change",
      })
      .click();

    await expect(dueBadge).toHaveText("Dec 22");
  });

  test("drags and drops cards between columns including an empty column", async ({
    page,
  }) => {
    await page.goto("/");

    const backlogCol = page.getByTestId("kanban-column-col-backlog");
    const reviewCol = page.getByTestId("kanban-column-col-in-review");
    const reviewDropzone = page.getByTestId("column-dropzone-col-in-review");

    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("2");
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("1");

    await dragCardToTarget(
      page,
      page.getByTestId("kanban-card-card-1"),
      reviewDropzone
    );

    await expect(
      reviewCol.getByText("Design telemetry event schema")
    ).toBeVisible();
    await expect(
      backlogCol.getByText("Design telemetry event schema")
    ).toBeHidden();
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("1");
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("2");

    await reviewCol
      .getByRole("button", { name: "Delete Design telemetry event schema" })
      .click();
    await reviewCol
      .getByRole("button", { name: "Delete Standardize API error envelopes" })
      .click();

    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("0");
    await expect(reviewCol.getByText("Drop a card here")).toBeVisible();

    await dragCardToTarget(
      page,
      page.getByTestId("kanban-card-card-2"),
      reviewDropzone
    );

    await expect(
      reviewCol.getByText("Audit keyboard navigation flow")
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-in-review")).toHaveText("1");
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("0");
  });

  test("switches cleanly between Day and Night mode", async ({ page }) => {
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).not.toHaveClass(/\bdark\b/);

    await page.getByRole("button", { name: "Switch to night mode" }).click();
    await expect(html).toHaveClass(/\bdark\b/);
    await expect(
      page.getByRole("button", { name: "Switch to day mode" })
    ).toContainText("Night");

    await page.getByRole("button", { name: "Switch to day mode" }).click();
    await expect(html).not.toHaveClass(/\bdark\b/);
    await expect(
      page.getByRole("button", { name: "Switch to night mode" })
    ).toContainText("Day");
  });

  test("displays all five columns side by side on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const boxes = await Promise.all(
      [
        "col-backlog",
        "col-todo",
        "col-in-progress",
        "col-in-review",
        "col-done",
      ].map((id) => page.getByTestId(`kanban-column-${id}`).boundingBox())
    );

    for (const box of boxes) {
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(1440);
    }
  });
});
