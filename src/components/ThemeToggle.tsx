"use client";

import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
      aria-pressed={isDark}
      className="group relative inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-xs backdrop-blur-sm transition-all duration-200 hover:border-indigo-300 hover:text-indigo-700 active:scale-[0.98] dark:border-slate-700/80 dark:bg-slate-900/85 dark:text-slate-200 dark:hover:border-cyan-500/50 dark:hover:text-cyan-300"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-600 transition-transform duration-300 group-hover:rotate-12 dark:bg-cyan-400/15 dark:text-cyan-300">
        {isDark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
      <span>{isDark ? "Night" : "Day"}</span>
    </button>
  );
}
