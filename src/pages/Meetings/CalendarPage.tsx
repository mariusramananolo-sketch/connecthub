import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { AppLayout } from '../../components/layout/AppLayout';
import { useConnectHub } from '../../context/ConnectHubContext';
import { StatusTag } from '../../components/feedback/StatusTag';
import { MeetingFormModal } from '../../components/forms/MeetingFormModal';
import { formatDateFR } from '../../utils/format';
import { Meeting } from '../../types';

const DAYS_FR = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CalendarPage: React.FC = () => {
  const { state } = useConnectHub();

  const [view, setView] = useState<'month' | 'week' | 'list'>('month');
  // Start centered on December 2026 to match mock dates & current date
  const [cursorDate, setCursorDate] = useState(() => new Date(2026, 11, 4));
  const [formOpen, setFormOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('2026-12-08');
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);

  const monthGrid = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7; // Monday = 0
    const startDate = new Date(year, month, 1 - startWeekday);

    const cells: Date[] = [];
    for (let i = 0; i < 42; i++) {
      cells.push(new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i));
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const weekday = (cursorDate.getDay() + 6) % 7;
    const monday = new Date(
      cursorDate.getFullYear(),
      cursorDate.getMonth(),
      cursorDate.getDate() - weekday
    );
    return Array.from({ length: 7 }, (_, i) => {
      return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    });
  }, [cursorDate]);

  const meetingsByDate = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    for (const m of state.meetings) {
      const list = map.get(m.date) ?? [];
      list.push(m);
      map.set(m.date, list);
    }
    return map;
  }, [state.meetings]);

  const sortedAllMeetings = useMemo(
    () =>
      [...state.meetings].sort((a, b) =>
        `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
      ),
    [state.meetings]
  );

  const shiftPeriod = (delta: number) => {
    if (view === 'week') {
      setCursorDate(
        (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta * 7)
      );
    } else {
      setCursorDate((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
    }
  };

  return (
    <AppLayout
      contextualAction={{
        label: 'Planifier',
        onClick: () => {
          setEditingMeeting(null);
          setSelectedDate(toISODate(cursorDate));
          setFormOpen(true);
        },
      }}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div>
            <h1 className="text-xl font-semibold text-[var(--text-primary)] tracking-tight">
              Calendrier des rencontres
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Vue mensuelle, hebdomadaire et chronologique synchronisée avec vos rencontres et événements.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
              {(['month', 'week', 'list'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setView(mode)}
                  className={`px-3 py-1 text-xs rounded-[4px] transition-colors ${
                    view === mode
                      ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {mode === 'month' ? 'Mois' : mode === 'week' ? 'Semaine' : 'Liste'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingMeeting(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-xs font-medium whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Planifier</span>
            </button>
          </div>
        </div>

        {/* Navigation Bar for Month / Week */}
        {view !== 'list' && (
          <div className="flex items-center justify-between bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => shiftPeriod(-1)}
                aria-label="Période précédente"
                className="p-1.5 rounded-[4px] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCursorDate(new Date(2026, 11, 4))}
                className="px-2.5 py-1 text-xs rounded-[4px] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
              >
                Aujourd&apos;hui
              </button>
              <button
                type="button"
                onClick={() => shiftPeriod(1)}
                aria-label="Période suivante"
                className="p-1.5 rounded-[4px] border border-[var(--border-subtle)] hover:bg-[var(--bg-muted)]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {MONTHS_FR[cursorDate.getMonth()]} {cursorDate.getFullYear()}
            </h2>
          </div>
        )}

        {/* Month View */}
        {view === 'month' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] overflow-hidden">
            <div className="grid grid-cols-7 border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]">
              {DAYS_FR.map((d) => (
                <div
                  key={d}
                  className="py-2 px-2 text-center text-[11px] font-semibold text-[var(--text-muted)]"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 divide-x divide-y divide-[var(--border-subtle)]">
              {monthGrid.map((cell) => {
                const iso = toISODate(cell);
                const inMonth = cell.getMonth() === cursorDate.getMonth();
                const isToday = iso === '2026-12-04';
                const dayMeetings = meetingsByDate.get(iso) ?? [];

                return (
                  <div
                    key={iso}
                    onClick={() => {
                      setEditingMeeting(null);
                      setSelectedDate(iso);
                      setFormOpen(true);
                    }}
                    className={`min-h-[96px] p-1.5 cursor-pointer transition-colors hover:bg-[var(--bg-subtle)] ${
                      inMonth ? '' : 'opacity-45 bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-[4px] ${
                          isToday
                            ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold'
                            : 'text-[var(--text-secondary)] font-medium'
                        }`}
                      >
                        {cell.getDate()}
                      </span>
                    </div>
                    <div className="space-y-1">
                      {dayMeetings.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingMeeting(m);
                            setFormOpen(true);
                          }}
                          className={`w-full text-left px-1.5 py-0.5 text-[10px] rounded-[4px] border truncate block ${
                            m.status === 'Annulée'
                              ? 'bg-[var(--bg-muted)] text-[var(--text-muted)] line-through border-[var(--border-subtle)]'
                              : m.status === 'Réalisée'
                              ? 'bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]/25'
                              : 'bg-[var(--accent-soft)] text-[var(--accent)] border-[var(--accent)]/25 font-medium'
                          }`}
                        >
                          {m.time} {m.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Week View */}
        {view === 'week' && (
          <div className="grid grid-cols-1 md:grid-cols-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)]">
            {weekDays.map((day, idx) => {
              const iso = toISODate(day);
              const items = meetingsByDate.get(iso) ?? [];
              return (
                <div key={iso} className="p-2.5 min-h-[260px] space-y-2">
                  <div className="pb-2 border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {DAYS_FR[idx]} {day.getDate()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMeeting(null);
                        setSelectedDate(iso);
                        setFormOpen(true);
                      }}
                      title="Planifier ce jour"
                      className="p-0.5 rounded-[4px] text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {items.length === 0 ? (
                      <p className="text-[11px] text-[var(--text-muted)]">Libre</p>
                    ) : (
                      items.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setEditingMeeting(m);
                            setFormOpen(true);
                          }}
                          className="w-full text-left p-2 rounded-[6px] bg-[var(--bg-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)] space-y-1"
                        >
                          <div className="text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                            {m.time} ({m.durationMinutes} min)
                          </div>
                          <div className="text-xs font-medium text-[var(--text-primary)] leading-snug">
                            {m.title}
                          </div>
                          <div className="text-[10px] text-[var(--text-muted)] truncate">
                            {m.location}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-[8px] divide-y divide-[var(--border-subtle)]">
            {sortedAllMeetings.map((m) => (
              <div
                key={m.id}
                onClick={() => {
                  setEditingMeeting(m);
                  setFormOpen(true);
                }}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--accent)] tabular-nums">
                      {formatDateFR(m.date)} · {m.time}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)]">{m.title}</span>
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {m.type} · {m.location}
                  </div>
                </div>
                <StatusTag label={m.status} />
              </div>
            ))}
          </div>
        )}
      </div>

      <MeetingFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        editingMeeting={editingMeeting}
        defaultDate={selectedDate}
      />
    </AppLayout>
  );
};
