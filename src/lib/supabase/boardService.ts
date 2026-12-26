import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BoardState,
  CardStatus,
  KanbanCard,
  KanbanColumn,
} from "@/types/kanban";

export interface ColumnRow {
  id: string;
  title: string;
  position: number;
}

export interface CardRow {
  id: string;
  column_id: string;
  title: string;
  details: string;
  assignee: string;
  due_date: string;
  status: CardStatus;
  position: number;
}

export interface CreateCardInput {
  id: string;
  columnId: string;
  title: string;
  details: string;
  assignee: string;
  dueDate: string;
  status: CardStatus;
  position: number;
}

export interface BoardPersistence {
  fetchOrSeedBoard: () => Promise<BoardState>;
  renameColumn: (columnId: string, title: string) => Promise<void>;
  createCard: (input: CreateCardInput) => Promise<void>;
  deleteCard: (cardId: string) => Promise<void>;
  updateCardStatus: (cardId: string, status: CardStatus) => Promise<void>;
  syncBoardCardPositions: (columns: KanbanColumn[]) => Promise<void>;
}

export function mapRowsToBoardState(
  columnRows: ColumnRow[],
  cardRows: CardRow[]
): BoardState {
  const sortedColumns = [...columnRows].sort((a, b) => a.position - b.position);
  const cardsByColumn = new Map<string, KanbanCard[]>();

  for (const col of sortedColumns) {
    cardsByColumn.set(col.id, []);
  }

  const sortedCards = [...cardRows].sort((a, b) => a.position - b.position);
  for (const row of sortedCards) {
    const bucket = cardsByColumn.get(row.column_id);
    if (!bucket) continue;
    bucket.push({
      id: row.id,
      title: row.title,
      details: row.details ?? "",
      assignee: row.assignee,
      dueDate: row.due_date ?? "",
      status: row.status,
    });
  }

  return {
    columns: sortedColumns.map((col) => ({
      id: col.id,
      title: col.title,
      cards: cardsByColumn.get(col.id) ?? [],
    })),
  };
}

export function buildCardPositionUpdates(columns: KanbanColumn[]) {
  const items: { id: string; column_id: string; position: number }[] = [];
  for (const col of columns) {
    col.cards.forEach((card, index) => {
      items.push({
        id: card.id,
        column_id: col.id,
        position: index,
      });
    });
  }
  return items;
}

export function createSupabaseBoardService(
  supabase: SupabaseClient
): BoardPersistence {
  return {
    async fetchOrSeedBoard(): Promise<BoardState> {
      const { data: initialCols, error: colErr } = await supabase
        .from("columns")
        .select("id, title, position")
        .order("position", { ascending: true });

      if (colErr) throw new Error(colErr.message);

      let columnRows = (initialCols ?? []) as ColumnRow[];
      if (columnRows.length === 0) {
        const { error: seedErr } = await supabase.rpc("seed_default_board");
        if (seedErr) throw new Error(seedErr.message);

        const { data: seededCols, error: refetchErr } = await supabase
          .from("columns")
          .select("id, title, position")
          .order("position", { ascending: true });
        if (refetchErr) throw new Error(refetchErr.message);
        columnRows = (seededCols ?? []) as ColumnRow[];
      }

      const { data: cardData, error: cardErr } = await supabase
        .from("cards")
        .select(
          "id, column_id, title, details, assignee, due_date, status, position"
        )
        .order("position", { ascending: true });

      if (cardErr) throw new Error(cardErr.message);

      return mapRowsToBoardState(columnRows, (cardData ?? []) as CardRow[]);
    },

    async renameColumn(columnId: string, title: string): Promise<void> {
      const { error } = await supabase
        .from("columns")
        .update({ title })
        .eq("id", columnId);
      if (error) throw new Error(error.message);
    },

    async createCard(input: CreateCardInput): Promise<void> {
      const { error } = await supabase.from("cards").insert({
        id: input.id,
        column_id: input.columnId,
        title: input.title,
        details: input.details,
        assignee: input.assignee,
        due_date: input.dueDate,
        status: input.status,
        position: input.position,
      });
      if (error) throw new Error(error.message);
    },

    async deleteCard(cardId: string): Promise<void> {
      const { error } = await supabase.from("cards").delete().eq("id", cardId);
      if (error) throw new Error(error.message);
    },

    async updateCardStatus(cardId: string, status: CardStatus): Promise<void> {
      const { error } = await supabase
        .from("cards")
        .update({ status })
        .eq("id", cardId);
      if (error) throw new Error(error.message);
    },

    async syncBoardCardPositions(columns: KanbanColumn[]): Promise<void> {
      const items = buildCardPositionUpdates(columns);
      if (items.length === 0) return;
      const { error } = await supabase.rpc("reorder_cards", { p_items: items });
      if (error) throw new Error(error.message);
    },
  };
}
