const AVATAR_TONES = [
  "bg-indigo-500/15 text-indigo-700 ring-indigo-500/30 dark:bg-indigo-400/20 dark:text-indigo-200 dark:ring-indigo-400/30",
  "bg-cyan-500/15 text-cyan-700 ring-cyan-500/30 dark:bg-cyan-400/20 dark:text-cyan-200 dark:ring-cyan-400/30",
  "bg-emerald-500/15 text-emerald-700 ring-emerald-500/30 dark:bg-emerald-400/20 dark:text-emerald-200 dark:ring-emerald-400/30",
] as const;

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}
