"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { KanbanBoard } from "@/components/KanbanBoard";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  createSupabaseBoardService,
  type BoardPersistence,
} from "@/lib/supabase/boardService";
import type { BoardState } from "@/types/kanban";

interface CadenceWorkspaceProps {
  initialUserEmail: string | null;
  supabaseReady: boolean;
}

export function CadenceWorkspace({
  initialUserEmail,
  supabaseReady,
}: CadenceWorkspaceProps) {
  const [userEmail, setUserEmail] = useState<string | null>(initialUserEmail);
  const [boardState, setBoardState] = useState<BoardState | null>(null);
  const [persistence, setPersistence] = useState<BoardPersistence | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(initialUserEmail));
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchAndApplyBoard = useCallback(async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      const {
        data: { user },
        error: userErr,
      } = await supabase.auth.getUser();

      if (userErr || !user) {
        setUserEmail(null);
        setBoardState(null);
        setPersistence(null);
        setLoading(false);
        return;
      }

      setUserEmail(user.email ?? "Signed-in user");
      const service = createSupabaseBoardService(supabase);
      const nextBoard = await service.fetchOrSeedBoard();
      setPersistence(service);
      setBoardState(nextBoard);
      setLoadError(null);
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to load your Cadence board from Supabase."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBoardForCurrentUser = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    await fetchAndApplyBoard();
  }, [fetchAndApplyBoard]);

  useEffect(() => {
    if (!supabaseReady) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    if (initialUserEmail) {
      const service = createSupabaseBoardService(supabase);
      service
        .fetchOrSeedBoard()
        .then((nextBoard) => {
          if (!active) return;
          setPersistence(service);
          setBoardState(nextBoard);
          setLoadError(null);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setLoadError(
            err instanceof Error
              ? err.message
              : "Unable to load your Cadence board from Supabase."
          );
          setLoading(false);
        });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        (event === "SIGNED_IN" ||
          (event === "INITIAL_SESSION" && !initialUserEmail)) &&
        session?.user
      ) {
        setUserEmail(session.user.email ?? "Signed-in user");
        void loadBoardForCurrentUser();
      } else if (event === "SIGNED_OUT") {
        setUserEmail(null);
        setBoardState(null);
        setPersistence(null);
        setLoading(false);
        setLoadError(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabaseReady, initialUserEmail, loadBoardForCurrentUser]);

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setBoardState(null);
    setPersistence(null);
  };

  if (!supabaseReady) {
    return <KanbanBoard />;
  }

  if (!userEmail) {
    return (
      <AuthForm
        onAuthenticated={() => {
          void loadBoardForCurrentUser();
        }}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-600 dark:bg-[#070b14] dark:text-slate-300">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600 dark:text-cyan-400" />
        <p className="text-sm font-medium">Loading your Cadence board...</p>
      </div>
    );
  }

  if (loadError || !boardState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4 dark:bg-[#070b14]">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <h1 className="text-base font-semibold text-slate-900 dark:text-white">
            Database setup required
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {loadError ??
              "Could not load columns from Supabase Postgres. Run supabase/schema.sql in the Supabase SQL Editor, then retry."}
          </p>
          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadBoardForCurrentUser()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:brightness-110"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <KanbanBoard
      initialState={boardState}
      persistence={persistence}
      userEmail={userEmail}
      onSignOut={() => void handleSignOut()}
    />
  );
}
