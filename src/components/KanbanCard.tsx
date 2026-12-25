"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { getAvatarTone, getInitials } from "@/lib/avatar";
import type { KanbanCard as KanbanCardType } from "@/types/kanban";

interface KanbanCardContentProps {
  card: KanbanCardType;
  isOverlay?: boolean;
  onDelete?: (cardId: string) => void;
}

export function KanbanCardContent({
  card,
  isOverlay = false,
  onDelete,
}: KanbanCardContentProps) {
  const initials = getInitials(card.assignee);
  const avatarTone = getAvatarTone(card.assignee);

  return (
    <div
      className={`group relative rounded-xl border p-3.5 transition-all duration-200 ${
        isOverlay
          ? "rotate-1 scale-[1.03] border-indigo-400/70 bg-white shadow-2xl shadow-indigo-500/20 ring-2 ring-indigo-500/30 dark:border-cyan-400/60 dark:bg-slate-800 dark:shadow-cyan-500/15 dark:ring-cyan-400/30"
          : "border-slate-200/90 bg-white shadow-xs hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-md hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-cyan-500/40 dark:hover:shadow-cyan-500/5"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-1.5 min-w-0">
          <GripVertical
            aria-hidden="true"
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-400 dark:text-slate-600 dark:group-hover:text-cyan-400"
          />
          <h3 className="text-[13.5px] font-semibold leading-snug text-slate-900 dark:text-slate-100">
            {card.title}
          </h3>
        </div>
        {onDelete ? (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            aria-label={`Delete ${card.title}`}
            className="shrink-0 rounded-lg p-1 text-slate-400 opacity-70 transition-all duration-150 hover:bg-rose-50 hover:text-rose-600 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {card.details ? (
        <p className="mt-2 pl-5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {card.details}
        </p>
      ) : null}

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 pl-5 dark:border-slate-800/80">
        <span
          aria-hidden="true"
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ring-1 ${avatarTone}`}
        >
          {initials}
        </span>
        <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
          {card.assignee}
        </span>
      </div>
    </div>
  );
}

interface SortableKanbanCardProps {
  card: KanbanCardType;
  onDelete: (cardId: string) => void;
}

export function SortableKanbanCard({
  card,
  onDelete,
}: SortableKanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", card },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      data-testid={`kanban-card-${card.id}`}
      {...attributes}
      role="article"
      {...listeners}
      className={`animate-card-enter cursor-grab touch-none select-none active:cursor-grabbing ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
    >
      <KanbanCardContent card={card} onDelete={onDelete} />
    </div>
  );
}
