'use client';

import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './theme-provider';

interface ThemeToggleProps {
  className?: string;
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div
        className={`h-9 w-9 rounded-xl border border-purple-100 dark:border-blue-900/50 bg-white/80 dark:bg-[#051129] ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      className={`relative inline-flex items-center justify-center h-9 w-9 rounded-xl border transition-all duration-300 shadow-2xs hover:scale-105 active:scale-95 ${
        isDark
          ? 'bg-[#071635] border-purple-700/60 text-amber-300 hover:text-amber-200 hover:bg-[#251859] hover:border-purple-500'
          : 'bg-[#F8F9FE] border-purple-200/80 text-[#3a0ca3] hover:text-[#3f37c9] hover:bg-[#EDE9FE] hover:border-purple-300'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-4.5 w-4.5 transition-transform duration-300 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="h-4.5 w-4.5 transition-transform duration-300 -rotate-12 hover:rotate-0" />
      )}
    </button>
  );
}
