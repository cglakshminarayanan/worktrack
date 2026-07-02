const TONES = {
  neutral: "bg-ink-900/5 text-ink-700 dark:bg-white/10 dark:text-ink-200",
  success: "bg-signal-teal/15 text-signal-tealDark dark:text-signal-teal",
  warning: "bg-signal-amberSoft/20 text-amber-700 dark:text-signal-amberSoft",
  danger: "bg-signal-rose/15 text-signal-rose",
  accent: "bg-stamp-500/15 text-stamp-600 dark:text-stamp-400",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${TONES[tone]}`}>
      {children}
    </span>
  );
}
