export type CardStatus = "pending" | "incomplete" | "completed";

export interface KanbanCard {
  id: string;
  title: string;
  details: string;
  assignee: string;
  dueDate: string;
  status: CardStatus;
}

export interface KanbanColumn {
  id: string;
  title: string;
  cards: KanbanCard[];
}

export interface BoardState {
  columns: KanbanColumn[];
}

export type BoardAction =
  | { type: "RENAME_COLUMN"; columnId: string; title: string }
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
      dueDate?: string;
      status?: CardStatus;
      id?: string;
    }
  | { type: "DELETE_CARD"; cardId: string }
  | { type: "SET_CARD_STATUS"; cardId: string; status: CardStatus }
  | { type: "MOVE_CARD"; activeId: string; overId: string };
