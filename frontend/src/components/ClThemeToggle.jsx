import { Moon, Sun } from 'lucide-react';
import { useClTheme } from '../lib/clTheme';

export default function ClThemeToggle({ className = '' }) {
  const { isDark, locked, toggleTheme } = useClTheme();
  const label = isDark ? 'Light' : 'Dark';
  const title = locked
    ? 'Theme is managed by your administrator'
    : isDark
      ? 'Switch to Light mode'
      : 'Switch to Dark mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      disabled={locked}
      title={title}
      aria-label={title}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--cl-border)] bg-[var(--cl-surface)] hover:bg-[var(--cl-surface-hover)] text-xs font-medium text-[var(--cl-foreground)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-amber-400" />
      ) : (
        <Moon className="w-3.5 h-3.5 text-[var(--cl-accent)]" />
      )}
      <span>{label}</span>
    </button>
  );
}
