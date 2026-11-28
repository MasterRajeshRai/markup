'use client';

import * as React from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export interface CalendarPickerProps {
  value?: string; // ISO string or YYYY-MM-DDTHH:mm
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  includeTime?: boolean;
}

export function CalendarPicker({
  value,
  onChange,
  placeholder = 'Pick date & time',
  className,
  includeTime = true,
}: CalendarPickerProps) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  // Parse initial date
  const parsedDate = React.useMemo(() => {
    if (!value) return null;
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }, [value]);

  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => parsedDate || new Date());
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(() => parsedDate);
  const [hour, setHour] = React.useState<number>(() => (parsedDate ? parsedDate.getHours() : new Date().getHours()));
  const [minute, setMinute] = React.useState<number>(() => (parsedDate ? parsedDate.getMinutes() : 0));

  React.useEffect(() => {
    if (parsedDate) {
      setSelectedDate(parsedDate);
      setCurrentMonth(parsedDate);
      setHour(parsedDate.getHours());
      setMinute(parsedDate.getMinutes());
    }
  }, [parsedDate]);

  // Click outside to close
  React.useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // Calendar math
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day, hour, minute);
    setSelectedDate(newDate);
    const iso = newDate.toISOString();
    onChange?.(iso);
    if (!includeTime) {
      setOpen(false);
    }
  };

  const handleTimeChange = (newHour: number, newMin: number) => {
    setHour(newHour);
    setMinute(newMin);
    if (selectedDate) {
      const newDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), newHour, newMin);
      setSelectedDate(newDate);
      onChange?.(newDate.toISOString());
    }
  };

  const setNow = () => {
    const now = new Date();
    setSelectedDate(now);
    setCurrentMonth(now);
    setHour(now.getHours());
    setMinute(now.getMinutes());
    onChange?.(now.toISOString());
    setOpen(false);
  };

  const clearDate = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDate(null);
    onChange?.('');
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const displayString = React.useMemo(() => {
    if (!selectedDate) return '';
    try {
      const y = selectedDate.getFullYear();
      const m = monthNames[selectedDate.getMonth()].slice(0, 3);
      const d = selectedDate.getDate();
      if (!includeTime) return `${m} ${d}, ${y}`;
      const h = selectedDate.getHours();
      const min = String(selectedDate.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      const formattedHour = h % 12 || 12;
      return `${m} ${d}, ${y} at ${formattedHour}:${min} ${ampm}`;
    } catch {
      return '';
    }
  }, [selectedDate, includeTime]);

  return (
    <div ref={containerRef} className={cn('relative inline-block w-full', className)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          'flex h-8 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-1 text-xs ring-offset-background hover:bg-accent/40 focus:outline-none focus:ring-1 focus:ring-ring transition-colors cursor-pointer',
          !selectedDate && 'text-muted-foreground'
        )}
      >
        <span className="flex items-center gap-2 truncate">
          <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="truncate">{displayString || placeholder}</span>
        </span>
        {selectedDate && (
          <span
            onClick={clearDate}
            className="h-4 w-4 rounded-full hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground shrink-0 ml-1"
          >
            <X className="h-3 w-3" />
          </span>
        )}
      </button>

      {open && (
        <div className="absolute z-50 mt-1 min-w-[280px] rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-xl ring-1 ring-black/5 animate-in fade-in-80 zoom-in-95">
          {/* Month & Year Navigation Header */}
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-border">
            <span className="text-xs font-semibold text-foreground">
              {monthNames[month]} {year}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevMonth}
                className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={nextMonth}
                className="h-6 w-6 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-muted-foreground pb-1">
            {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-7 w-7" />
            ))}
            {Array.from({ length: totalDays }).map((_, i) => {
              const day = i + 1;
              const isSelected =
                selectedDate &&
                selectedDate.getDate() === day &&
                selectedDate.getMonth() === month &&
                selectedDate.getFullYear() === year;

              const isToday =
                new Date().getDate() === day &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  onClick={() => handleSelectDay(day)}
                  className={cn(
                    'h-7 w-7 rounded-md flex items-center justify-center text-xs font-medium transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : isToday
                      ? 'border border-primary text-primary font-semibold hover:bg-primary/10'
                      : 'hover:bg-accent text-foreground'
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Time Picker Controls (if includeTime is true) */}
          {includeTime && (
            <div className="mt-3 pt-2.5 border-t border-border flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-muted-foreground text-[11px] font-medium">
                <Clock className="h-3 w-3" /> Time:
              </span>
              <div className="flex items-center gap-1">
                <Select
                  value={String(hour)}
                  onValueChange={(val) => handleTimeChange(parseInt(val, 10), minute)}
                >
                  <SelectTrigger className="h-6 w-[86px] text-[11px] font-mono px-1.5 py-0 border-border bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    {Array.from({ length: 24 }).map((_, h) => (
                      <SelectItem key={h} value={String(h)} className="text-[11px] font-mono">
                        {String(h).padStart(2, '0')}:00 {h >= 12 ? 'PM' : 'AM'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-muted-foreground">:</span>
                <Select
                  value={String(minute)}
                  onValueChange={(val) => handleTimeChange(hour, parseInt(val, 10))}
                >
                  <SelectTrigger className="h-6 w-[56px] text-[11px] font-mono px-1.5 py-0 border-border bg-background">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="max-h-48">
                    {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                      <SelectItem key={m} value={String(m)} className="text-[11px] font-mono">
                        {String(m).padStart(2, '0')}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Quick Actions Footer */}
          <div className="mt-3 pt-2 border-t border-border flex items-center justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
              onClick={setNow}
            >
              Set to Now
            </Button>
            <Button
              type="button"
              size="sm"
              className="h-6 px-3 text-[11px] font-medium cursor-pointer"
              onClick={() => setOpen(false)}
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
