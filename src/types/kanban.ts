export interface KanbanCard {
  id: string;
  title: string;
  details: string;
  assignee: string;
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
      id?: string;
    }
  | { type: "DELETE_CARD"; cardId: string }
  | { type: "MOVE_CARD"; activeId: string; overId: string };
