"use client";

import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { CardStatus } from "@/types/kanban";

const SUGGESTED_ASSIGNEES = [
  "Elena Vance",
  "Marcus Chen",
  "Priya Nair",
  "David Ross",
  "Sofia Reyes",
];

const STATUS_OPTIONS: { value: CardStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "incomplete", label: "Incomplete" },
  { value: "completed", label: "Completed" },
];

interface AddCardModalProps {
  columnTitle: string;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    details: string;
    assignee: string;
    dueDate: string;
    status: CardStatus;
  }) => void;
}

export function AddCardModal({
  columnTitle,
  onClose,
  onCreate,
}: AddCardModalProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [status, setStatus] = useState<CardStatus>("pending");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const canSubmit = title.trim().length > 0 && assignee.trim().length > 0;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    onCreate({
      title: title.trim(),
      details: details.trim(),
      assignee: assignee.trim(),
      dueDate: dueDate.trim(),
      status,
    });
  };

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-card-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-enter w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/20 dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/50"
      >
        <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-500" />
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2
              id="add-card-modal-title"
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Add card
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Column:{" "}
              <span className="font-medium text-indigo-600 dark:text-cyan-400">
                {columnTitle}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div>
            <label
              htmlFor="card-title-input"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="card-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Implement OAuth callback guard"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950 dark:focus:ring-cyan-400/20"
            />
          </div>

          <div>
            <label
              htmlFor="card-details-input"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Details
            </label>
            <textarea
              id="card-details-input"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Scope, acceptance notes, or context..."
              className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950 dark:focus:ring-cyan-400/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="card-due-date-input"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Due date
              </label>
              <input
                id="card-due-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:focus:border-cyan-400 dark:focus:bg-slate-950 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                Status
              </span>
              <div
                role="radiogroup"
                aria-label="Card status"
                className="grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-slate-50/70 p-1 dark:border-slate-700 dark:bg-slate-950/70"
              >
                {STATUS_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={status === option.value}
                    onClick={() => setStatus(option.value)}
                    className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all ${
                      status === option.value
                        ? "bg-indigo-600 text-white shadow-xs dark:bg-cyan-500 dark:text-slate-950"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="card-assignee-input"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Responsible person
            </label>
            <input
              id="card-assignee-input"
              type="text"
              required
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="Enter team member name"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-slate-950 dark:focus:ring-cyan-400/20"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUGGESTED_ASSIGNEES.map((person) => (
                <button
                  key={person}
                  type="button"
                  onClick={() => setAssignee(person)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                    assignee === person
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-200"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-cyan-500/50 dark:hover:text-cyan-300"
                  }`}
                >
                  {person}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-500/25 transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Create card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
