"use client";

import { useState, useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import { SortableKanbanCard } from "@/components/KanbanCard";
import type {
  CardStatus,
  KanbanColumn as KanbanColumnType,
} from "@/types/kanban";

const COLUMN_ACCENTS = [
  {
    bar: "from-slate-400 to-indigo-500",
    dot: "bg-slate-400 dark:bg-slate-400",
    ring: "ring-indigo-500/30 dark:ring-indigo-400/30",
  },
  {
    bar: "from-indigo-500 to-indigo-600",
    dot: "bg-indigo-500",
    ring: "ring-indigo-500/40 dark:ring-indigo-400/40",
  },
  {
    bar: "from-cyan-500 to-indigo-500",
    dot: "bg-cyan-500",
    ring: "ring-cyan-500/40 dark:ring-cyan-400/40",
  },
  {
    bar: "from-indigo-500 to-cyan-500",
    dot: "bg-indigo-400 dark:bg-cyan-400",
    ring: "ring-cyan-500/40 dark:ring-cyan-400/40",
  },
  {
    bar: "from-emerald-500 to-cyan-500",
    dot: "bg-emerald-500",
    ring: "ring-emerald-500/40 dark:ring-emerald-400/40",
  },
] as const;

interface KanbanColumnProps {
  column: KanbanColumnType;
  index: number;
  todayYmd: string;
  onRename: (columnId: string, newTitle: string) => void;
  onOpenAddModal: (columnId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onStatusChange: (cardId: string, status: CardStatus) => void;
}

export function KanbanColumn({
  column,
  index,
  todayYmd,
  onRename,
  onOpenAddModal,
  onDeleteCard,
  onStatusChange,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", column },
  });

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const accent = COLUMN_ACCENTS[index % COLUMN_ACCENTS.length];

  const startEditing = () => {
    setDraftTitle(column.title);
    setIsEditing(true);
  };

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRename(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  };

  const cancelRename = () => {
    setDraftTitle(column.title);
    setIsEditing(false);
  };

  return (
    <section
      data-testid={`kanban-column-${column.id}`}
      aria-label={column.title}
      className={`flex h-full min-h-[420px] min-w-[272px] flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        isOver
          ? `border-indigo-400/70 bg-indigo-50/50 ring-2 ${accent.ring} dark:border-cyan-400/60 dark:bg-slate-900/95`
          : "border-slate-200/80 bg-slate-100/75 dark:border-slate-800/90 dark:bg-slate-900/65"
      }`}
    >
      <div className={`h-1 w-full bg-gradient-to-r ${accent.bar}`} />

      <div className="flex items-center justify-between gap-2 px-3.5 pt-3.5 pb-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`}
          />
          {isEditing ? (
            <input
              ref={inputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              aria-label={`Rename ${column.title} column`}
              maxLength={40}
              className="w-full rounded-lg border border-indigo-400 bg-white px-2 py-0.5 text-sm font-semibold text-slate-900 shadow-xs outline-none ring-2 ring-indigo-500/20 dark:border-cyan-400 dark:bg-slate-950 dark:text-slate-100 dark:ring-cyan-400/20"
            />
          ) : (
            <button
              type="button"
              onClick={startEditing}
              aria-label={`Edit column name ${column.title}`}
              className="group/title flex min-w-0 items-center gap-1.5 rounded-md px-1 py-0.5 text-left transition-colors hover:bg-slate-200/60 dark:hover:bg-slate-800/70"
            >
              <h2 className="truncate text-sm font-semibold tracking-tight text-slate-800 dark:text-slate-100">
                {column.title}
              </h2>
              <Pencil
                aria-hidden="true"
                className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition-opacity group-hover/title:opacity-100 dark:text-slate-500"
              />
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            data-testid={`column-count-${column.id}`}
            className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200/80 px-1.5 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300"
          >
            {column.cards.length}
          </span>
          <button
            type="button"
            onClick={() => onOpenAddModal(column.id)}
            aria-label={`Add card to ${column.title}`}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-indigo-500/10 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-cyan-400/15 dark:hover:text-cyan-300"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        data-testid={`column-dropzone-${column.id}`}
        className="cadence-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto px-3 pb-3 pt-1"
      >
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.map((card) => (
            <SortableKanbanCard
              key={card.id}
              card={card}
              todayYmd={todayYmd}
              onDelete={onDeleteCard}
              onStatusChange={onStatusChange}
            />
          ))}
        </SortableContext>

        {column.cards.length === 0 ? (
          <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/80 p-4 text-center text-xs text-slate-400 dark:border-slate-700/80 dark:text-slate-500">
            Drop a card here
          </div>
        ) : null}
      </div>

      <div className="border-t border-slate-200/60 p-2.5 dark:border-slate-800/80">
        <button
          type="button"
          onClick={() => onOpenAddModal(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-medium text-slate-600 transition-all duration-150 hover:bg-white hover:text-indigo-600 hover:shadow-xs dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-cyan-300"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add card</span>
        </button>
      </div>
    </section>
  );
}
