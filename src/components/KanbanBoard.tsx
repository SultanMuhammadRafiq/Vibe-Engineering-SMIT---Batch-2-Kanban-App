"use client";

import {
  useReducer,
  useState,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Layers } from "lucide-react";
import { AddCardModal } from "@/components/AddCardModal";
import { KanbanCardContent } from "@/components/KanbanCard";
import { KanbanColumn } from "@/components/KanbanColumn";
import { ThemeToggle } from "@/components/ThemeToggle";
import { INITIAL_BOARD_STATE } from "@/data/initialBoard";
import { boardReducer } from "@/lib/boardReducer";
import { getTodayYmd } from "@/lib/date";

const subscribeNoop = () => () => {};
const getServerToday = () => "";

export function KanbanBoard() {
  const [state, dispatch] = useReducer(boardReducer, INITIAL_BOARD_STATE);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [modalColumnId, setModalColumnId] = useState<string | null>(null);
  const [isDark, setIsDark] = useState(false);

  const todayYmd = useSyncExternalStore(
    subscribeNoop,
    () => getTodayYmd(),
    getServerToday
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const activeCard = useMemo(() => {
    if (!activeCardId) return null;
    for (const col of state.columns) {
      const found = col.cards.find((card) => card.id === activeCardId);
      if (found) return found;
    }
    return null;
  }, [activeCardId, state.columns]);

  const modalColumn = useMemo(
    () => state.columns.find((col) => col.id === modalColumnId) ?? null,
    [modalColumnId, state.columns]
  );

  const statusCounts = useMemo(() => {
    const counts = { total: 0, pending: 0, incomplete: 0, completed: 0 };
    for (const col of state.columns) {
      for (const card of col.cards) {
        counts.total += 1;
        counts[card.status] += 1;
      }
    }
    return counts;
  }, [state.columns]);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveCardId(String(event.active.id));
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeCol = state.columns.find((c) =>
      c.cards.some((card) => card.id === activeId)
    );
    const overCol =
      state.columns.find((c) => c.id === overId) ??
      state.columns.find((c) => c.cards.some((card) => card.id === overId));

    if (!activeCol || !overCol || activeCol.id === overCol.id) return;

    dispatch({ type: "MOVE_CARD", activeId, overId });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCardId(null);

    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId !== overId) {
      dispatch({ type: "MOVE_CARD", activeId, overId });
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-50 transition-colors duration-300 dark:bg-[#070b14]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_65%_80%_at_20%_-10%,rgba(99,102,241,0.14),transparent),radial-gradient(ellipse_50%_70%_at_80%_-15%,rgba(6,182,212,0.12),transparent)] dark:bg-[radial-gradient(ellipse_65%_80%_at_20%_-10%,rgba(99,102,241,0.22),transparent),radial-gradient(ellipse_50%_70%_at_80%_-15%,rgba(6,182,212,0.16),transparent)]"
      />

      <header className="relative z-10 border-b border-slate-200/80 bg-white/75 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-slate-950/75">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
              <Layers className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-slate-900 dark:text-white">
                  Cadence
                </h1>
                <div
                  data-testid="status-summary"
                  className="hidden items-center gap-1.5 sm:inline-flex"
                >
                  <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:border-indigo-400/25 dark:bg-indigo-400/10 dark:text-indigo-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                    <span>{statusCounts.pending} pending</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                    <span>{statusCounts.incomplete} incomplete</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    <span>{statusCounts.completed} completed</span>
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Single-board delivery workflow ({statusCounts.total} tasks)
              </p>
            </div>
          </div>

          <ThemeToggle
            isDark={isDark}
            onToggle={() => setIsDark((prev) => !prev)}
          />
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-5 sm:px-6">
        <DndContext
          id="cadence-dnd-context"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCardId(null)}
        >
          <div className="cadence-scroll grid flex-1 grid-flow-col auto-cols-[minmax(272px,1fr)] gap-4 overflow-x-auto pb-2 xl:grid-flow-row xl:grid-cols-5">
            {state.columns.map((column, index) => (
              <KanbanColumn
                key={column.id}
                column={column}
                index={index}
                todayYmd={todayYmd}
                onRename={(columnId, title) =>
                  dispatch({ type: "RENAME_COLUMN", columnId, title })
                }
                onOpenAddModal={(columnId) => setModalColumnId(columnId)}
                onDeleteCard={(cardId) =>
                  dispatch({ type: "DELETE_CARD", cardId })
                }
                onStatusChange={(cardId, status) =>
                  dispatch({ type: "SET_CARD_STATUS", cardId, status })
                }
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? (
              <KanbanCardContent
                card={activeCard}
                todayYmd={todayYmd}
                isOverlay
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {modalColumn ? (
        <AddCardModal
          columnTitle={modalColumn.title}
          onClose={() => setModalColumnId(null)}
          onCreate={({ title, details, assignee, dueDate, status }) => {
            dispatch({
              type: "ADD_CARD",
              columnId: modalColumn.id,
              title,
              details,
              assignee,
              dueDate,
              status,
            });
            setModalColumnId(null);
          }}
        />
      ) : null}
    </div>
  );
}
