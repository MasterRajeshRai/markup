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
        className={`h-9 w-9 rounded-xl border border-[#00296b]/12 dark:border-white/15 bg-[#F6F8FC] dark:bg-[#15171c] ${className}`}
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
      className={`relative inline-flex items-center justify-center h-9 w-9 rounded-xl border transition-all duration-300 hover:scale-105 active:scale-95 ${
        isDark
          ? 'bg-[#15171c] border-white/15 text-blue-100 hover:text-white hover:bg-white/10 hover:border-white/30'
          : 'bg-[#F6F8FC] border-[#00296b]/15 text-[#00296b] hover:text-[#003f88] hover:bg-[#E8EFF7] hover:border-[#003f88]/30'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 transition-transform duration-300 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="h-4 w-4 transition-transform duration-300 -rotate-12 hover:rotate-0" />
      )}
    </button>
  );
}
