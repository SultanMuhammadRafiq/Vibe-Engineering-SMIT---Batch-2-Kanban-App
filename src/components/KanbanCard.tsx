"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  CheckCircle2,
  CircleDot,
  Clock,
  GripVertical,
  Trash2,
} from "lucide-react";
import { getAvatarTone, getInitials } from "@/lib/avatar";
import { getNextCardStatus } from "@/lib/boardReducer";
import { formatDueDate, isCardOverdue } from "@/lib/date";
import type { CardStatus, KanbanCard as KanbanCardType } from "@/types/kanban";

const STATUS_META: Record<
  CardStatus,
  {
    label: string;
    Icon: typeof Clock;
    classes: string;
  }
> = {
  pending: {
    label: "Pending",
    Icon: Clock,
    classes:
      "border-indigo-500/25 bg-indigo-500/10 text-indigo-700 hover:bg-indigo-500/20 dark:border-indigo-400/25 dark:bg-indigo-400/10 dark:text-indigo-300 dark:hover:bg-indigo-400/20",
  },
  incomplete: {
    label: "Incomplete",
    Icon: CircleDot,
    classes:
      "border-cyan-500/25 bg-cyan-500/10 text-cyan-700 hover:bg-cyan-500/20 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300 dark:hover:bg-cyan-400/20",
  },
  completed: {
    label: "Completed",
    Icon: CheckCircle2,
    classes:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300 dark:hover:bg-emerald-400/20",
  },
};

interface KanbanCardContentProps {
  card: KanbanCardType;
  todayYmd?: string;
  isOverlay?: boolean;
  onDelete?: (cardId: string) => void;
  onStatusChange?: (cardId: string, status: CardStatus) => void;
}

export function KanbanCardContent({
  card,
  todayYmd = "",
  isOverlay = false,
  onDelete,
  onStatusChange,
}: KanbanCardContentProps) {
  const initials = getInitials(card.assignee);
  const avatarTone = getAvatarTone(card.assignee);
  const statusMeta = STATUS_META[card.status];
  const StatusIcon = statusMeta.Icon;
  const formattedDue = formatDueDate(card.dueDate);
  const overdue = isCardOverdue(card.dueDate, card.status, todayYmd);

  return (
    <div
      className={`group relative rounded-xl border p-3.5 transition-all duration-200 ${
        isOverlay
          ? "rotate-1 scale-[1.03] border-indigo-400/70 bg-white shadow-2xl shadow-indigo-500/20 ring-2 ring-indigo-500/30 dark:border-cyan-400/60 dark:bg-slate-800 dark:shadow-cyan-500/15 dark:ring-cyan-400/30"
          : "border-slate-200/90 bg-white shadow-xs hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-md hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900/95 dark:hover:border-cyan-500/40 dark:hover:shadow-cyan-500/5"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-1.5">
          <GripVertical
            aria-hidden="true"
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 transition-colors group-hover:text-indigo-400 dark:text-slate-600 dark:group-hover:text-cyan-400"
          />
          <h3
            className={`text-[13.5px] font-semibold leading-snug transition-colors ${
              card.status === "completed"
                ? "text-slate-500 line-through decoration-emerald-500/50 dark:text-slate-400"
                : "text-slate-900 dark:text-slate-100"
            }`}
          >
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pl-5">
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onStatusChange?.(card.id, getNextCardStatus(card.status));
          }}
          disabled={!onStatusChange}
          aria-label={`Status ${statusMeta.label} for ${card.title}, click to change`}
          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors ${statusMeta.classes}`}
        >
          <StatusIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
          <span>{statusMeta.label}</span>
        </button>

        {formattedDue ? (
          <span
            data-testid={`card-due-${card.id}`}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
              overdue
                ? "bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-400/25"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{overdue ? `Overdue ${formattedDue}` : formattedDue}</span>
          </span>
        ) : null}
      </div>

      <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2.5 pl-5 dark:border-slate-800/80">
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
  todayYmd: string;
  onDelete: (cardId: string) => void;
  onStatusChange: (cardId: string, status: CardStatus) => void;
}

export function SortableKanbanCard({
  card,
  todayYmd,
  onDelete,
  onStatusChange,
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
      <KanbanCardContent
        card={card}
        todayYmd={todayYmd}
        onDelete={onDelete}
        onStatusChange={onStatusChange}
      />
    </div>
  );
}
