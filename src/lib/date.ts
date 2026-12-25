import type { CardStatus } from "@/types/kanban";

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function formatDueDate(dueDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate.trim());
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)));
}

export function getTodayYmd(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isCardOverdue(
  dueDate: string,
  status: CardStatus,
  todayYmd: string
): boolean {
  if (!dueDate || !todayYmd || status === "completed") return false;
  return dueDate < todayYmd;
}
