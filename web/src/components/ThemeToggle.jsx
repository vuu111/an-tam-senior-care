import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ variant = 'dashboard', showLabel = false }) {
  const { isDark, toggleTheme } = useTheme();

  if (variant === 'landing') {
    return (
      <button
        type="button"
        className="sq-theme-btn"
        onClick={toggleTheme}
        aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
        title={isDark ? 'Chế độ ngày (Sáng)' : 'Chế độ đêm (Tối)'}
      >
        <span className="sq-theme-icon" key={isDark ? 'sun' : 'moon'}>
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </span>
        {showLabel && <span>{isDark ? 'Ban ngày' : 'Ban đêm'}</span>}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="theme-toggle-btn"
      onClick={toggleTheme}
      aria-label={isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
      title={isDark ? 'Chuyển sang chế độ ban ngày' : 'Chuyển sang chế độ ban đêm'}
    >
      <span className="theme-toggle-icon" key={isDark ? 'sun' : 'moon'}>
        {isDark ? <Sun size={16} /> : <Moon size={16} />}
      </span>
      <span className="theme-toggle-text">{isDark ? 'Ngày' : 'Đêm'}</span>
    </button>
  );
}
