import { describe, expect, it } from "vitest";
import { formatDueDate, getTodayYmd, isCardOverdue } from "@/lib/date";

describe("date helpers", () => {
  it("formats YYYY-MM-DD dates deterministically without timezone drift", () => {
    expect(formatDueDate("2026-12-28")).toBe("Dec 28");
    expect(formatDueDate("2027-01-04")).toBe("Jan 4");
    expect(formatDueDate("")).toBe("");
    expect(formatDueDate("invalid")).toBe("");
  });

  it("formats todayYmd as YYYY-MM-DD", () => {
    expect(getTodayYmd(new Date(2026, 11, 25))).toBe("2026-12-25");
  });

  it("flags overdue dates only for non-completed cards before today", () => {
    expect(isCardOverdue("2026-12-20", "pending", "2026-12-25")).toBe(true);
    expect(isCardOverdue("2026-12-20", "incomplete", "2026-12-25")).toBe(true);
    expect(isCardOverdue("2026-12-20", "completed", "2026-12-25")).toBe(false);
    expect(isCardOverdue("2026-12-25", "pending", "2026-12-25")).toBe(false);
    expect(isCardOverdue("2026-12-29", "pending", "2026-12-25")).toBe(false);
    expect(isCardOverdue("", "pending", "2026-12-25")).toBe(false);
    expect(isCardOverdue("2026-12-20", "pending", "")).toBe(false);
  });
});
