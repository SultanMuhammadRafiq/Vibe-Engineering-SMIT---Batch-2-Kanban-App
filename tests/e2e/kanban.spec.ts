import { expect, test, type Locator, type Page } from "@playwright/test";

interface MockColumn {
  id: string;
  title: string;
  position: number;
}

interface MockCard {
  id: string;
  column_id: string;
  title: string;
  details: string;
  assignee: string;
  due_date: string;
  status: "pending" | "incomplete" | "completed";
  position: number;
}

function createMockStore() {
  const columns: MockColumn[] = [
    { id: "col-backlog", title: "Backlog", position: 0 },
    { id: "col-todo", title: "To Do", position: 1 },
    { id: "col-in-progress", title: "In Progress", position: 2 },
    { id: "col-in-review", title: "In Review", position: 3 },
    { id: "col-done", title: "Done", position: 4 },
  ];

  let cards: MockCard[] = [
    {
      id: "card-1",
      column_id: "col-backlog",
      title: "Design telemetry event schema",
      details:
        "Define structured event payloads for page views, latency metrics, and error boundaries.",
      assignee: "Elena Vance",
      due_date: "2027-01-04",
      status: "pending",
      position: 0,
    },
    {
      id: "card-2",
      column_id: "col-backlog",
      title: "Audit keyboard navigation flow",
      details:
        "Verify tab order, focus rings, and screen reader labels across primary workspace views.",
      assignee: "Marcus Chen",
      due_date: "2027-01-06",
      status: "pending",
      position: 1,
    },
    {
      id: "card-3",
      column_id: "col-todo",
      title: "Implement webhook retry queue",
      details:
        "Add exponential backoff with jitter and dead-letter logging for failed outbound hooks.",
      assignee: "Priya Nair",
      due_date: "2026-12-22",
      status: "pending",
      position: 0,
    },
    {
      id: "card-4",
      column_id: "col-todo",
      title: "Refine mobile breakpoint spacing",
      details:
        "Tighten card padding and horizontal scroll snapping on viewports below 768px.",
      assignee: "Sofia Reyes",
      due_date: "2026-12-29",
      status: "pending",
      position: 1,
    },
    {
      id: "card-5",
      column_id: "col-in-progress",
      title: "Optimize Edge caching headers",
      details:
        "Configure stale-while-revalidate directives for static assets and regional CDN nodes.",
      assignee: "David Ross",
      due_date: "2026-12-27",
      status: "incomplete",
      position: 0,
    },
    {
      id: "card-6",
      column_id: "col-in-progress",
      title: "Build release readiness checklist",
      details:
        "Consolidate smoke tests, bundle budgets, and rollback procedures for Q1 launch.",
      assignee: "Elena Vance",
      due_date: "2026-12-30",
      status: "incomplete",
      position: 1,
    },
    {
      id: "card-7",
      column_id: "col-in-review",
      title: "Standardize API error envelopes",
      details:
        "Align validation error codes and correlation IDs across public REST endpoints.",
      assignee: "Marcus Chen",
      due_date: "2026-12-26",
      status: "incomplete",
      position: 0,
    },
    {
      id: "card-8",
      column_id: "col-done",
      title: "Upgrade design token palette",
      details:
        "Roll out Indigo, Cyan, and Emerald contrast tokens for both Day and Night themes.",
      assignee: "Sofia Reyes",
      due_date: "2026-12-20",
      status: "completed",
      position: 0,
    },
    {
      id: "card-9",
      column_id: "col-done",
      title: "Configure automated E2E runner",
      details:
        "Set up headless Chromium test suite to validate critical user workflows before merge.",
      assignee: "Priya Nair",
      due_date: "2026-12-21",
      status: "completed",
      position: 1,
    },
  ];

  return {
    getColumns: () => columns,
    getCards: () => cards,
    setCards: (next: MockCard[]) => {
      cards = next;
    },
  };
}

async function setupSupabaseMocks(page: Page) {
  const store = createMockStore();
  const fakeUser = {
    id: "user-123",
    aud: "authenticated",
    role: "authenticated",
    email: "elena@cadence.dev",
  };

  const fakeSession = {
    access_token: "header.payload.signature",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    refresh_token: "mock-refresh-token",
    user: fakeUser,
  };

  await page.route("**/auth/v1/**", async (route) => {
    const req = route.request();
    const url = req.url();
    const method = req.method();

    if (url.includes("/auth/v1/token") && method === "POST") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fakeSession),
      });
      return;
    }

    if (url.includes("/auth/v1/user") && method === "GET") {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(fakeUser),
      });
      return;
    }

    if (url.includes("/auth/v1/logout") && method === "POST") {
      await route.fulfill({ status: 204, body: "" });
      return;
    }

    await route.continue();
  });

  await page.route("**/rest/v1/**", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const method = req.method();

    if (url.pathname.endsWith("/columns")) {
      if (method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(store.getColumns()),
        });
        return;
      }
      if (method === "PATCH") {
        const idParam = url.searchParams.get("id")?.replace("eq.", "");
        const body = req.postDataJSON() as { title?: string };
        const target = store.getColumns().find((c) => c.id === idParam);
        if (target && body.title) {
          target.title = body.title;
        }
        await route.fulfill({ status: 204, body: "" });
        return;
      }
    }

    if (url.pathname.endsWith("/cards")) {
      if (method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(store.getCards()),
        });
        return;
      }
      if (method === "POST") {
        const body = req.postDataJSON() as MockCard;
        store.setCards([...store.getCards(), body]);
        await route.fulfill({ status: 201, body: "" });
        return;
      }
      if (method === "PATCH") {
        const idParam = url.searchParams.get("id")?.replace("eq.", "");
        const body = req.postDataJSON() as Partial<MockCard>;
        store.setCards(
          store.getCards().map((c) => (c.id === idParam ? { ...c, ...body } : c))
        );
        await route.fulfill({ status: 204, body: "" });
        return;
      }
      if (method === "DELETE") {
        const idParam = url.searchParams.get("id")?.replace("eq.", "");
        store.setCards(store.getCards().filter((c) => c.id !== idParam));
        await route.fulfill({ status: 204, body: "" });
        return;
      }
    }

    if (url.pathname.endsWith("/rpc/reorder_cards") && method === "POST") {
      const body = req.postDataJSON() as {
        p_items: { id: string; column_id: string; position: number }[];
      };
      const updates = new Map(body.p_items.map((i) => [i.id, i]));
      store.setCards(
        store.getCards().map((c) => {
          const hit = updates.get(c.id);
          return hit
            ? { ...c, column_id: hit.column_id, position: hit.position }
            : c;
        })
      );
      await route.fulfill({ status: 204, body: "" });
      return;
    }

    await route.continue();
  });

  return store;
}

async function signInThroughForm(page: Page) {
  await page.goto("/");
  await page.getByLabel("Email address").fill("elena@cadence.dev");
  await page.getByLabel("Password").fill("supersecret1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByTestId("user-email")).toHaveText("elena@cadence.dev");
}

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

test.describe("Cadence Kanban with Supabase Auth & Persistence", () => {
  test("renders Supabase sign-in screen when unauthenticated and supports tab & theme toggles", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Sign in to Cadence" })
    ).toBeVisible();
    await expect(page.getByLabel("Email address")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();

    await page.getByRole("tab", { name: "Create account" }).click();
    await expect(
      page.getByRole("heading", { name: "Create your Cadence board" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Switch to night mode" }).click();
    await expect(page.locator("html")).toHaveClass(/\bdark\b/);

    expect(errors).toEqual([]);
  });

  test("signs in, loads persisted columns, due dates, status summary, and signs out", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await setupSupabaseMocks(page);
    await signInThroughForm(page);

    const columns = page.locator('[data-testid^="kanban-column-"]');
    await expect(columns).toHaveCount(5);

    await expect(page.getByTestId("status-summary")).toContainText("4 pending");
    await expect(page.getByTestId("status-summary")).toContainText(
      "3 incomplete"
    );
    await expect(page.getByTestId("status-summary")).toContainText(
      "2 completed"
    );
    await expect(page.getByTestId("card-due-card-1")).toContainText("Jan 4");
    await expect(page.getByTestId("card-due-card-3")).toContainText(
      "Overdue Dec 22"
    );

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByRole("heading", { name: "Sign in to Cadence" })
    ).toBeVisible();

    expect(errors).toEqual([]);
  });

  test("persists column renames, new cards, status changes, and deletions across reload", async ({
    page,
  }) => {
    await setupSupabaseMocks(page);
    await signInThroughForm(page);

    await page.getByRole("button", { name: "Edit column name Backlog" }).click();
    const backlogInput = page.getByLabel("Rename Backlog column");
    await backlogInput.fill("Intake");
    await backlogInput.press("Enter");
    await expect(page.getByRole("heading", { name: "Intake" })).toBeVisible();

    await page.getByRole("button", { name: "Add card to In Review" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Title").fill("Verify Supabase persistence");
    await dialog
      .getByLabel("Details")
      .fill("Ensure mutations survive full page reload.");
    await dialog.getByLabel("Due date").fill("2027-01-18");
    await dialog.getByRole("radio", { name: "Incomplete" }).click();
    await dialog.getByLabel("Responsible person").fill("Jordan Lee");
    await dialog.getByRole("button", { name: "Create card" }).click();

    const reviewCol = page.getByTestId("kanban-column-col-in-review");
    await expect(reviewCol.getByText("Verify Supabase persistence")).toBeVisible();

    await reviewCol
      .getByRole("button", {
        name: "Status Incomplete for Verify Supabase persistence, click to change",
      })
      .click();
    await expect(
      reviewCol.getByRole("button", {
        name: "Status Completed for Verify Supabase persistence, click to change",
      })
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Intake" })).toBeVisible();
    await expect(
      page
        .getByTestId("kanban-column-col-in-review")
        .getByText("Verify Supabase persistence")
    ).toBeVisible();
    await expect(
      page
        .getByTestId("kanban-column-col-in-review")
        .getByRole("button", {
          name: "Status Completed for Verify Supabase persistence, click to change",
        })
    ).toBeVisible();

    await page
      .getByTestId("kanban-column-col-in-review")
      .getByRole("button", { name: "Delete Verify Supabase persistence" })
      .click();
    await expect(
      page.getByText("Verify Supabase persistence")
    ).toBeHidden();
  });

  test("drags and drops cards between columns including an empty column", async ({
    page,
  }) => {
    await setupSupabaseMocks(page);
    await signInThroughForm(page);

    const backlogCol = page.getByTestId("kanban-column-col-backlog");
    const reviewCol = page.getByTestId("kanban-column-col-in-review");
    const reviewDropzone = page.getByTestId("column-dropzone-col-in-review");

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

    await reviewCol
      .getByRole("button", { name: "Delete Design telemetry event schema" })
      .click();
    await reviewCol
      .getByRole("button", { name: "Delete Standardize API error envelopes" })
      .click();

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

  test("displays all five columns side by side on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await setupSupabaseMocks(page);
    await signInThroughForm(page);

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
