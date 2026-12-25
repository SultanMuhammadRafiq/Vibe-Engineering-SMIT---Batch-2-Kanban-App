import { arrayMove } from "@dnd-kit/sortable";
import type {
  BoardAction,
  BoardState,
  CardStatus,
  KanbanColumn,
} from "@/types/kanban";

const STATUS_CYCLE: Record<CardStatus, CardStatus> = {
  pending: "incomplete",
  incomplete: "completed",
  completed: "pending",
};

export function getNextCardStatus(status: CardStatus): CardStatus {
  return STATUS_CYCLE[status];
}

function findColumnByCardId(
  columns: KanbanColumn[],
  cardId: string
): KanbanColumn | undefined {
  return columns.find((col) => col.cards.some((card) => card.id === cardId));
}

function findColumnByIdOrCardId(
  columns: KanbanColumn[],
  id: string
): KanbanColumn | undefined {
  return (
    columns.find((col) => col.id === id) ?? findColumnByCardId(columns, id)
  );
}

export function moveCardInColumns(
  columns: KanbanColumn[],
  activeId: string,
  overId: string
): KanbanColumn[] {
  if (activeId === overId) return columns;

  const sourceCol = findColumnByCardId(columns, activeId);
  const targetCol = findColumnByIdOrCardId(columns, overId);

  if (!sourceCol || !targetCol) return columns;

  const activeIndex = sourceCol.cards.findIndex((c) => c.id === activeId);
  if (activeIndex === -1) return columns;

  if (sourceCol.id === targetCol.id) {
    const overIndex = targetCol.cards.findIndex((c) => c.id === overId);
    const nextIndex = overIndex === -1 ? targetCol.cards.length - 1 : overIndex;
    if (activeIndex === nextIndex) return columns;

    return columns.map((col) =>
      col.id === sourceCol.id
        ? { ...col, cards: arrayMove(col.cards, activeIndex, nextIndex) }
        : col
    );
  }

  const movingCard = sourceCol.cards[activeIndex];
  const overCardIndex = targetCol.cards.findIndex((c) => c.id === overId);
  const insertIndex =
    overCardIndex === -1 ? targetCol.cards.length : overCardIndex;

  return columns.map((col) => {
    if (col.id === sourceCol.id) {
      return {
        ...col,
        cards: col.cards.filter((c) => c.id !== activeId),
      };
    }
    if (col.id === targetCol.id) {
      const nextCards = [...col.cards];
      nextCards.splice(insertIndex, 0, movingCard);
      return { ...col, cards: nextCards };
    }
    return col;
  });
}

export function boardReducer(
  state: BoardState,
  action: BoardAction
): BoardState {
  switch (action.type) {
    case "RENAME_COLUMN": {
      const trimmed = action.title.trim();
      if (!trimmed) return state;
      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, title: trimmed } : col
        ),
      };
    }

    case "ADD_CARD": {
      const title = action.title.trim();
      const details = action.details.trim();
      const assignee = action.assignee.trim();
      if (!title || !assignee) return state;

      const id =
        action.id ??
        (typeof crypto !== "undefined" && "randomUUID" in crypto
          ? `card-${crypto.randomUUID()}`
          : `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

      return {
        ...state,
        columns: state.columns.map((col) =>
          col.id === action.columnId
            ? {
                ...col,
                cards: [
                  ...col.cards,
                  {
                    id,
                    title,
                    details,
                    assignee,
                    dueDate: (action.dueDate ?? "").trim(),
                    status: action.status ?? "pending",
                  },
                ],
              }
            : col
        ),
      };
    }

    case "DELETE_CARD": {
      return {
        ...state,
        columns: state.columns.map((col) => ({
          ...col,
          cards: col.cards.filter((card) => card.id !== action.cardId),
        })),
      };
    }

    case "SET_CARD_STATUS": {
      return {
        ...state,
        columns: state.columns.map((col) => ({
          ...col,
          cards: col.cards.map((card) =>
            card.id === action.cardId ? { ...card, status: action.status } : card
          ),
        })),
      };
    }

    case "MOVE_CARD": {
      const nextColumns = moveCardInColumns(
        state.columns,
        action.activeId,
        action.overId
      );
      return nextColumns === state.columns
        ? state
        : { ...state, columns: nextColumns };
    }
  }
}
