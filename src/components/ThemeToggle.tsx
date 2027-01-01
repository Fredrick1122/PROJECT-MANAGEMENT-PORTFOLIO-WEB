import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-[8px] border border-border bg-surface text-ink hover:border-link hover:text-link cursor-pointer shrink-0 transition-colors ${
        compact ? 'w-10 h-10 min-w-[40px] min-h-[40px]' : 'px-3 py-2 min-h-[40px] text-sm font-semibold'
      }`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-highlight shrink-0" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4 text-link shrink-0" aria-hidden="true" />
      )}
      {!compact && (
        <span className="hidden lg:inline">{isDark ? 'Light' : 'Dark'}</span>
      )}
    </button>
  );
}
