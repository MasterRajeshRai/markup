'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  BookOpen,
  Newspaper,
  CheckCircle2,
  Filter,
  ArrowRight,
  Zap,
  List,
  CalendarDays,
  StickyNote,
  Trash2,
  Check,
  Flag,
  RefreshCw,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { ModuleGuard } from '@/components/module-guard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface CalendarEvent {
  id: string;
  title: string;
  slug: string;
  typeSlug: string;
  typeName: string;
  status: 'PUBLISHED' | 'SCHEDULED' | 'IN_REVIEW' | 'DRAFT' | 'APPROVED' | 'ARCHIVED';
  date: string;
  author: string;
  seoScore: number;
}

interface ContentTypeOption {
  slug: string;
  name: string;
}

type NoteCategory = 'NOTE' | 'DEADLINE' | 'CAMPAIGN' | 'MEETING' | 'REMINDER';
type NotePriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
type NoteColor = 'blue' | 'amber' | 'emerald' | 'rose' | 'violet' | 'slate';

interface EditorialNote {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  body: string | null;
  category: NoteCategory;
  color: NoteColor;
  priority: NotePriority;
  entryId: string | null;
  authorName: string | null;
  isCompleted: boolean;
}

interface NoteFormState {
  id?: string;
  date: string;
  title: string;
  body: string;
  category: NoteCategory;
  color: NoteColor;
  priority: NotePriority;
  isCompleted: boolean;
}

const NOTE_COLOR_STYLES: Record<NoteColor, string> = {
  blue: 'border-l-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300',
  amber: 'border-l-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  emerald: 'border-l-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  rose: 'border-l-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  violet: 'border-l-violet-500 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  slate: 'border-l-slate-500 bg-slate-500/10 text-slate-700 dark:text-slate-300',
};

const NOTE_DOT_COLORS: Record<NoteColor, string> = {
  blue: 'bg-blue-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  rose: 'bg-rose-500',
  violet: 'bg-violet-500',
  slate: 'bg-slate-500',
};

const PRIORITY_BADGES: Record<NotePriority, string> = {
  LOW: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
  NORMAL: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  HIGH: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
  URGENT: 'bg-rose-500/15 text-rose-600 border-rose-500/30',
};

function formatDateKey(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function toDatetimeLocalValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditorialCalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [notes, setNotes] = useState<EditorialNote[]>([]);
  const [contentTypes, setContentTypes] = useState<ContentTypeOption[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [rescheduleValue, setRescheduleValue] = useState('');
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleFeedback, setRescheduleFeedback] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [noteCategoryFilter, setNoteCategoryFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline'>('calendar');

  // Note Modal state
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [noteForm, setNoteForm] = useState<NoteFormState>({
    date: formatDateKey(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()),
    title: '',
    body: '',
    category: 'NOTE',
    color: 'blue',
    priority: 'NORMAL',
    isCompleted: false,
  });
  const [savingNote, setSavingNote] = useState(false);
  const [noteError, setNoteError] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const loadCalendarData = useCallback(async () => {
    setLoading(true);
    try {
      const [contentRes, notesRes, typesRes] = await Promise.all([
        fetch('/api/v1/content?limit=200').then((r) => r.json()).catch(() => ({ data: [] })),
        fetch('/api/v1/calendar/notes').then((r) => r.json()).catch(() => ({ data: [] })),
        fetch('/api/v1/content-types').then((r) => r.json()).catch(() => ({ data: [] })),
      ]);

      const typeMap = new Map<string, string>();
      const rawTypes = Array.isArray(typesRes?.data)
        ? typesRes.data
        : Array.isArray(typesRes?.contentTypes)
        ? typesRes.contentTypes
        : [];
      for (const ct of rawTypes) {
        if (ct?.slug) {
          typeMap.set(ct.slug, ct.name || ct.slug);
        }
      }

      const rawEntries = Array.isArray(contentRes?.data) ? contentRes.data : [];
      const liveEvents: CalendarEvent[] = rawEntries.map((item: any) => {
        const slug =
          typeof item.contentType === 'string'
            ? item.contentType
            : item.contentType?.slug || item.typeSlug || 'articles';
        const name =
          (typeof item.contentType === 'object' && item.contentType?.name) ||
          typeMap.get(slug) ||
          slug.charAt(0).toUpperCase() + slug.slice(1);
        if (!typeMap.has(slug)) typeMap.set(slug, name);

        return {
          id: item.id,
          title: item.title,
          slug: item.slug,
          typeSlug: slug,
          typeName: name,
          status: item.status || 'DRAFT',
          date:
            item.scheduledPublishAt ||
            item.publishedAt ||
            item.updatedAt ||
            item.createdAt ||
            new Date().toISOString(),
          author: item.author?.name || 'Editorial Staff',
          seoScore: item.seoScore ?? 0,
        };
      });

      setEvents(liveEvents);
      setContentTypes(
        Array.from(typeMap.entries()).map(([slug, name]) => ({ slug, name }))
      );
      setNotes(Array.isArray(notesRes?.data) ? notesRes.data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCalendarData();
  }, [loadCalendarData]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => setCurrentDate(new Date());

  const filteredEvents = events.filter((ev) => {
    if (statusFilter !== 'ALL' && ev.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && ev.typeSlug !== typeFilter) return false;
    return true;
  });

  const filteredNotes = notes.filter((n) => {
    if (noteCategoryFilter !== 'ALL' && n.category !== noteCategoryFilter) return false;
    return true;
  });

  const getEventsForDay = (day: number) => {
    return filteredEvents.filter((ev) => {
      const d = new Date(ev.date);
      return d.getFullYear() === year && d.getMonth() === month && d.getDate() === day;
    });
  };

  const getNotesForDay = (day: number) => {
    const key = formatDateKey(year, month, day);
    return filteredNotes.filter((n) => n.date === key);
  };

  const openNewNoteModal = (dateKey?: string) => {
    const today = new Date();
    setNoteForm({
      date: dateKey || formatDateKey(today.getFullYear(), today.getMonth(), today.getDate()),
      title: '',
      body: '',
      category: 'NOTE',
      color: 'blue',
      priority: 'NORMAL',
      isCompleted: false,
    });
    setNoteError(null);
    setIsNoteModalOpen(true);
  };

  const openEditNoteModal = (note: EditorialNote) => {
    setNoteForm({
      id: note.id,
      date: note.date,
      title: note.title,
      body: note.body || '',
      category: note.category,
      color: note.color,
      priority: note.priority,
      isCompleted: note.isCompleted,
    });
    setNoteError(null);
    setIsNoteModalOpen(true);
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteForm.title.trim()) {
      setNoteError('Please enter a note title.');
      return;
    }
    setSavingNote(true);
    setNoteError(null);
    try {
      const isEdit = Boolean(noteForm.id);
      const res = await fetch('/api/v1/calendar/notes', {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(noteForm),
      });
      const json = await res.json();
      if (!res.ok) {
        setNoteError(json.error || 'Failed to save note');
        return;
      }
      setIsNoteModalOpen(false);
      await loadCalendarData();
    } catch (err: any) {
      setNoteError(err.message || 'Network error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleToggleNoteComplete = async (note: EditorialNote) => {
    try {
      const res = await fetch('/api/v1/calendar/notes', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: note.id, isCompleted: !note.isCompleted }),
      });
      if (res.ok) {
        setNotes((prev) =>
          prev.map((n) => (n.id === note.id ? { ...n, isCompleted: !n.isCompleted } : n))
        );
      }
    } catch {
      // ignore
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!confirm('Delete this editorial note?')) return;
    try {
      const res = await fetch(`/api/v1/calendar/notes?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setIsNoteModalOpen(false);
        setNotes((prev) => prev.filter((n) => n.id !== id));
      }
    } catch {
      // ignore
    }
  };

  const openEventModal = (ev: CalendarEvent) => {
    setSelectedEvent(ev);
    const futureDefault = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    setRescheduleValue(
      toDatetimeLocalValue(new Date(ev.date) > new Date() ? ev.date : futureDefault)
    );
    setRescheduleFeedback(null);
  };

  const handleQuickReschedule = async () => {
    if (!selectedEvent || !rescheduleValue) return;
    setRescheduling(true);
    setRescheduleFeedback(null);
    try {
      const iso = new Date(rescheduleValue).toISOString();
      const res = await fetch(`/api/v1/content/${selectedEvent.id}/schedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledPublishAt: iso }),
      });
      const json = await res.json();
      if (!res.ok) {
        setRescheduleFeedback(json.error || 'Failed to reschedule entry');
        return;
      }
      setRescheduleFeedback('Rescheduled successfully!');
      setSelectedEvent((prev) => (prev ? { ...prev, status: 'SCHEDULED', date: iso } : null));
      await loadCalendarData();
    } catch (err: any) {
      setRescheduleFeedback(err.message || 'Failed to reschedule');
    } finally {
      setRescheduling(false);
    }
  };

  const getStatusBadge = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'PUBLISHED':
        return <Badge variant="success" className="text-[10px] font-semibold">Published</Badge>;
      case 'SCHEDULED':
        return (
          <Badge variant="secondary" className="text-[10px] font-semibold bg-blue-500/15 text-blue-500 border-blue-500/30">
            Scheduled
          </Badge>
        );
      case 'IN_REVIEW':
        return <Badge variant="warning" className="text-[10px] font-semibold">In Review</Badge>;
      case 'APPROVED':
        return <Badge variant="secondary" className="text-[10px] font-semibold bg-violet-500/15 text-violet-500">Approved</Badge>;
      case 'ARCHIVED':
        return <Badge variant="outline" className="text-[10px] font-semibold text-muted-foreground">Archived</Badge>;
      case 'DRAFT':
      default:
        return <Badge variant="outline" className="text-[10px] font-semibold">Draft</Badge>;
    }
  };

  const getStatusColor = (status: CalendarEvent['status']) => {
    switch (status) {
      case 'PUBLISHED':
        return 'border-l-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
      case 'SCHEDULED':
        return 'border-l-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300';
      case 'IN_REVIEW':
        return 'border-l-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300';
      case 'DRAFT':
      default:
        return 'border-l-slate-400 bg-slate-500/10 text-slate-700 dark:text-slate-300';
    }
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  };

  const currentMonthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const monthNotes = filteredNotes.filter((n) => n.date.startsWith(currentMonthPrefix));

  return (
    <ModuleGuard moduleId="calendar">
      <div className="w-full space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                <CalendarIcon className="h-6 w-6 text-primary" />
                <span>Editorial Calendar &amp; Notes</span>
              </h1>
              <Badge variant="outline" className="text-[11px] font-mono border-primary/40 text-primary">
                {events.length} entries • {notes.length} notes
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Live publication schedule, editorial deadlines, campaign notes, and quick rescheduling.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center p-1 bg-muted rounded-lg">
              <Button
                size="sm"
                variant={viewMode === 'calendar' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('calendar')}
                className={cn(
                  'h-7.5 px-2.5 text-xs gap-1.5 cursor-pointer',
                  viewMode === 'calendar' && 'bg-background shadow-xs font-semibold'
                )}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Calendar</span>
              </Button>
              <Button
                size="sm"
                variant={viewMode === 'timeline' ? 'secondary' : 'ghost'}
                onClick={() => setViewMode('timeline')}
                className={cn(
                  'h-7.5 px-2.5 text-xs gap-1.5 cursor-pointer',
                  viewMode === 'timeline' && 'bg-background shadow-xs font-semibold'
                )}
              >
                <List className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Timeline</span>
              </Button>
            </div>

            <Button
              size="sm"
              variant="outline"
              onClick={() => openNewNoteModal()}
              className="gap-1.5 h-8 text-xs cursor-pointer"
            >
              <StickyNote className="h-3.5 w-3.5 text-amber-500" />
              <span>+ Add Note</span>
            </Button>

            <Link href="/admin/content/articles/new">
              <Button size="sm" className="gap-1.5 h-8 text-xs shadow-sm cursor-pointer">
                <Plus className="h-4 w-4" />
                <span>New Entry</span>
              </Button>
            </Link>
          </div>
        </div>

        {/* Filter Bar & Month Switcher */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-card rounded-xl border">
          <div className="flex items-center gap-2">
            <Button size="icon" variant="outline" onClick={handlePrevMonth} className="h-8 w-8 rounded-lg cursor-pointer">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="font-bold text-base min-w-[160px] text-center text-foreground">
              {monthNames[month]} {year}
            </span>
            <Button size="icon" variant="outline" onClick={handleNextMonth} className="h-8 w-8 rounded-lg cursor-pointer">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleToday} className="h-8 text-xs font-medium cursor-pointer">
              Today
            </Button>
            <Button
              size="icon"
              variant="ghost"
              onClick={loadCalendarData}
              className="h-8 w-8 cursor-pointer"
              title="Refresh calendar"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', loading && 'animate-spin')} />
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Filter className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Filters:</span>
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 text-xs w-[135px] bg-background">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="IN_REVIEW">In Review</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="h-8 text-xs w-[150px] bg-background">
                <SelectValue placeholder="All Content Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Content Types</SelectItem>
                {contentTypes.map((ct) => (
                  <SelectItem key={ct.slug} value={ct.slug}>
                    {ct.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Main Workspace: Calendar/Timeline + Editorial Notes Sidebar */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-9">
            {viewMode === 'calendar' ? (
              <div className="rounded-xl border bg-card overflow-hidden shadow-xs">
                <div className="grid grid-cols-7 border-b bg-muted/40 text-center text-xs font-semibold text-muted-foreground py-2.5">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>

                <div className="grid grid-cols-7 auto-rows-fr divide-x divide-y divide-border/60">
                  {Array.from({ length: firstDayIndex }).map((_, i) => {
                    const prevDay = daysInPrevMonth - firstDayIndex + i + 1;
                    return (
                      <div
                        key={`prev-${i}`}
                        className="min-h-[120px] p-2 bg-muted/15 text-muted-foreground/40 text-xs font-mono select-none"
                      >
                        {prevDay}
                      </div>
                    );
                  })}

                  {Array.from({ length: daysInMonth }).map((_, i) => {
                    const day = i + 1;
                    const dayKey = formatDateKey(year, month, day);
                    const dayEvents = getEventsForDay(day);
                    const dayNotes = getNotesForDay(day);
                    const today = isToday(day);
                    const totalItems = dayEvents.length + dayNotes.length;

                    return (
                      <div
                        key={`day-${day}`}
                        onClick={() => openNewNoteModal(dayKey)}
                        className={cn(
                          'min-h-[120px] p-2 transition-colors relative flex flex-col justify-between group hover:bg-accent/25 cursor-pointer',
                          today && 'bg-primary/5 ring-1 ring-primary/40'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={cn(
                              'text-xs font-mono font-medium rounded-full h-6 w-6 flex items-center justify-center',
                              today
                                ? 'bg-primary text-primary-foreground font-bold shadow-xs'
                                : 'text-foreground'
                            )}
                          >
                            {day}
                          </span>
                          <div className="flex items-center gap-1">
                            {totalItems > 0 && (
                              <span className="text-[10px] text-muted-foreground font-semibold">
                                {totalItems}
                              </span>
                            )}
                            <span className="opacity-0 group-hover:opacity-100 text-[10px] text-primary font-semibold transition-opacity">
                              +Note
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1 mt-1.5 flex-1">
                          {dayNotes.slice(0, 2).map((note) => (
                            <button
                              key={note.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditNoteModal(note);
                              }}
                              className={cn(
                                'w-full text-left px-1.5 py-1 rounded border-l-2 text-[10px] truncate block font-semibold transition-all hover:scale-[1.01] cursor-pointer',
                                NOTE_COLOR_STYLES[note.color] || NOTE_COLOR_STYLES.blue,
                                note.isCompleted && 'line-through opacity-60'
                              )}
                              title={`[${note.category}] ${note.title}`}
                            >
                              <span className="uppercase text-[8px] opacity-80 mr-1">{note.category}</span>
                              {note.title}
                            </button>
                          ))}

                          {dayEvents.slice(0, 2).map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openEventModal(ev);
                              }}
                              className={cn(
                                'w-full text-left p-1.5 rounded border-l-2 text-[11px] truncate block font-medium transition-all shadow-2xs hover:scale-[1.01] cursor-pointer',
                                getStatusColor(ev.status)
                              )}
                              title={ev.title}
                            >
                              <div className="truncate leading-tight font-semibold">{ev.title}</div>
                              <div className="flex items-center justify-between text-[9px] opacity-75 mt-0.5">
                                <span>{ev.typeName}</span>
                                <span>
                                  {new Date(ev.date).toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                            </button>
                          ))}

                          {totalItems > 4 && (
                            <div className="text-[10px] text-muted-foreground text-center font-medium">
                              +{totalItems - 4} more
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEvents.length === 0 ? (
                  <Card className="p-12 text-center text-muted-foreground text-xs">
                    No content items matching filters for this timeline.
                  </Card>
                ) : (
                  [...filteredEvents]
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((ev) => (
                      <Card
                        key={ev.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-primary/50 transition-all cursor-pointer shadow-xs"
                        onClick={() => openEventModal(ev)}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
                            {ev.typeSlug === 'articles' ? (
                              <BookOpen className="h-5 w-5" />
                            ) : (
                              <Newspaper className="h-5 w-5" />
                            )}
                          </div>
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-semibold text-sm text-foreground truncate">{ev.title}</span>
                              {getStatusBadge(ev.status)}
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span>By {ev.author}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1 font-mono">
                                <Clock className="h-3 w-3" />
                                {new Date(ev.date).toLocaleDateString()} at{' '}
                                {new Date(ev.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          <Link
                            href={`/admin/content/${ev.typeSlug}/${ev.id}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button size="sm" variant="outline" className="h-8 text-xs gap-1.5">
                              <span>Edit</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                        </div>
                      </Card>
                    ))
                )}
              </div>
            )}
          </div>

          {/* Editorial Notes & Deadlines Sidebar */}
          <div className="xl:col-span-3 space-y-4">
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold flex items-center gap-1.5">
                  <StickyNote className="h-4 w-4 text-amber-500" />
                  <span>Notes &amp; Deadlines</span>
                </h2>
                <Button size="sm" variant="ghost" onClick={() => openNewNoteModal()} className="h-7 px-2 text-xs">
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  New
                </Button>
              </div>

              <Select value={noteCategoryFilter} onValueChange={setNoteCategoryFilter}>
                <SelectTrigger className="h-8 text-xs bg-background">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  <SelectItem value="DEADLINE">Deadlines</SelectItem>
                  <SelectItem value="CAMPAIGN">Campaigns</SelectItem>
                  <SelectItem value="MEETING">Meetings</SelectItem>
                  <SelectItem value="REMINDER">Reminders</SelectItem>
                  <SelectItem value="NOTE">General Notes</SelectItem>
                </SelectContent>
              </Select>

              <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
                {monthNotes.length === 0 ? (
                  <div className="py-8 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
                    No notes for {monthNames[month]}. Click any calendar day to add one.
                  </div>
                ) : (
                  monthNotes.map((note) => (
                    <div
                      key={note.id}
                      className={cn(
                        'p-2.5 rounded-lg border border-l-4 transition-colors space-y-1.5',
                        NOTE_COLOR_STYLES[note.color] || NOTE_COLOR_STYLES.blue,
                        note.isCompleted && 'opacity-60'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => openEditNoteModal(note)}
                          className={cn(
                            'text-left text-xs font-bold leading-snug hover:underline cursor-pointer',
                            note.isCompleted && 'line-through'
                          )}
                        >
                          {note.title}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleNoteComplete(note)}
                          className={cn(
                            'h-5 w-5 rounded-full border flex items-center justify-center shrink-0 cursor-pointer',
                            note.isCompleted
                              ? 'bg-emerald-500 border-emerald-500 text-white'
                              : 'border-current/40 hover:bg-background/60'
                          )}
                          title={note.isCompleted ? 'Mark incomplete' : 'Mark complete'}
                        >
                          {note.isCompleted && <Check className="h-3 w-3" />}
                        </button>
                      </div>

                      {note.body && (
                        <p className="text-[11px] opacity-80 line-clamp-2">{note.body}</p>
                      )}

                      <div className="flex items-center justify-between text-[10px] pt-1">
                        <span className="font-mono">{note.date}</span>
                        <div className="flex items-center gap-1">
                          <span className="px-1.5 py-0.5 rounded bg-background/60 font-semibold">
                            {note.category}
                          </span>
                          <span className={cn('px-1.5 py-0.5 rounded border text-[9px] font-bold', PRIORITY_BADGES[note.priority])}>
                            {note.priority}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Entry Detail & Quick Reschedule Modal */}
        {selectedEvent && (
          <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <div className="flex items-center justify-between pb-1">
                  <Badge variant="outline" className="text-[10px] uppercase font-mono">
                    {selectedEvent.typeName}
                  </Badge>
                  {getStatusBadge(selectedEvent.status)}
                </div>
                <DialogTitle className="text-base font-bold leading-tight">
                  {selectedEvent.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Path: /{selectedEvent.typeSlug}/{selectedEvent.slug}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 py-2 text-xs">
                <div className="p-3 rounded-lg bg-muted/40 space-y-2 border">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Current Date:</span>
                    <span className="font-semibold text-foreground">
                      {new Date(selectedEvent.date).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Author:</span>
                    <span className="font-semibold text-foreground">{selectedEvent.author}</span>
                  </div>
                  {selectedEvent.seoScore > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SEO Score:</span>
                      <span className="font-semibold text-emerald-600 flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5 fill-current" /> {selectedEvent.seoScore}/100
                      </span>
                    </div>
                  )}
                </div>

                {/* Quick Reschedule */}
                <div className="p-3 rounded-lg border bg-card space-y-2">
                  <label className="font-semibold text-foreground flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>Quick Reschedule Publication</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="datetime-local"
                      value={rescheduleValue}
                      onChange={(e) => setRescheduleValue(e.target.value)}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border bg-background text-xs"
                    />
                    <Button
                      size="sm"
                      onClick={handleQuickReschedule}
                      disabled={rescheduling || !rescheduleValue}
                      className="h-8 text-xs cursor-pointer"
                    >
                      {rescheduling ? 'Saving...' : 'Schedule'}
                    </Button>
                  </div>
                  {rescheduleFeedback && (
                    <p
                      className={cn(
                        'text-[11px] font-medium',
                        rescheduleFeedback.includes('successfully') ? 'text-emerald-600' : 'text-rose-500'
                      )}
                    >
                      {rescheduleFeedback}
                    </p>
                  )}
                </div>
              </div>

              <DialogFooter className="flex items-center justify-between sm:justify-between gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedEvent(null)} className="text-xs h-8">
                  Close
                </Button>
                <Link href={`/admin/content/${selectedEvent.typeSlug}/${selectedEvent.id}`}>
                  <Button size="sm" className="gap-1.5 text-xs h-8">
                    <span>Open Full Editor</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}

        {/* Editorial Note Create / Edit Modal */}
        <Dialog open={isNoteModalOpen} onOpenChange={setIsNoteModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <StickyNote className="h-4 w-4 text-amber-500" />
                <span>{noteForm.id ? 'Edit Editorial Note' : 'New Editorial Note'}</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Pin deadlines, campaign launches, editorial meetings, or reminders to the calendar.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSaveNote} className="space-y-3 text-xs">
              {noteError && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 text-xs">
                  {noteError}
                </div>
              )}

              <div>
                <label className="font-semibold block mb-1">Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Festive Issue Copy Freeze"
                  value={noteForm.title}
                  onChange={(e) => setNoteForm({ ...noteForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border bg-background"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={noteForm.date}
                    onChange={(e) => setNoteForm({ ...noteForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border bg-background"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Category</label>
                  <select
                    value={noteForm.category}
                    onChange={(e) => setNoteForm({ ...noteForm, category: e.target.value as NoteCategory })}
                    className="w-full px-3 py-2 rounded-lg border bg-background"
                  >
                    <option value="NOTE">Note</option>
                    <option value="DEADLINE">Deadline</option>
                    <option value="CAMPAIGN">Campaign</option>
                    <option value="MEETING">Meeting</option>
                    <option value="REMINDER">Reminder</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold block mb-1 flex items-center gap-1">
                    <Flag className="h-3 w-3" /> Priority
                  </label>
                  <select
                    value={noteForm.priority}
                    onChange={(e) => setNoteForm({ ...noteForm, priority: e.target.value as NotePriority })}
                    className="w-full px-3 py-2 rounded-lg border bg-background"
                  >
                    <option value="LOW">Low</option>
                    <option value="NORMAL">Normal</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Color Tag</label>
                  <div className="flex items-center gap-2 pt-1.5">
                    {(['blue', 'amber', 'emerald', 'rose', 'violet', 'slate'] as NoteColor[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNoteForm({ ...noteForm, color: c })}
                        className={cn(
                          'h-6 w-6 rounded-full cursor-pointer transition-transform',
                          NOTE_DOT_COLORS[c],
                          noteForm.color === c && 'ring-2 ring-offset-2 ring-foreground scale-110'
                        )}
                        title={c}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1">Details / Memo</label>
                <textarea
                  rows={3}
                  placeholder="Optional editorial brief, checklist, or meeting agenda..."
                  value={noteForm.body}
                  onChange={(e) => setNoteForm({ ...noteForm, body: e.target.value })}
                  className="w-full p-2.5 rounded-lg border bg-background"
                />
              </div>

              {noteForm.id && (
                <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                  <input
                    type="checkbox"
                    checked={noteForm.isCompleted}
                    onChange={(e) => setNoteForm({ ...noteForm, isCompleted: e.target.checked })}
                    className="h-4 w-4 rounded"
                  />
                  <span>Mark as completed</span>
                </label>
              )}

              <DialogFooter className="flex items-center justify-between sm:justify-between gap-2 pt-2">
                {noteForm.id ? (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteNote(noteForm.id!)}
                    className="h-8 text-xs gap-1 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                ) : (
                  <div />
                )}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsNoteModalOpen(false)}
                    className="h-8 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={savingNote} className="h-8 text-xs gap-1 cursor-pointer">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {savingNote ? 'Saving...' : noteForm.id ? 'Update Note' : 'Create Note'}
                  </Button>
                </div>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </ModuleGuard>
  );
}
