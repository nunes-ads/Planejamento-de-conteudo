import { Plus, Sparkles, Video } from 'lucide-react';
import { SPECIAL_DATE_STYLES, getSpecialDatesForIso } from '../../data/holidays';
import {
  CHANNEL_META,
  CLIENTS_BY_ID,
  RECORDING_OVERLAY_STYLE,
  STATUS_BY_ID,
} from '../../data/plannerConfig';
import type {
  MainSection,
  PlannerEntry,
  PublicationItem,
  RecordingItem,
} from '../../types/planner';
import {
  WEEKDAYS_SHORT,
  getEntriesForDate,
  getMonthGrid,
  isSameDay,
} from '../../utils/calendar';

interface MonthViewProps {
  section: MainSection;
  activeDate: Date;
  selectedDate: Date;
  publications: PublicationItem[];
  recordings: RecordingItem[];
  showHolidays: boolean;
  onSelectDate: (date: Date) => void;
  onOpenDay: (date: Date) => void;
  onEditEntry: (entry: PlannerEntry) => void;
  onQuickCreate: (isoDate: string, initialTheme?: string) => void;
}

export function MonthView({
  section,
  activeDate,
  selectedDate,
  publications,
  recordings,
  showHolidays,
  onSelectDate,
  onOpenDay,
  onEditEntry,
  onQuickCreate,
}: MonthViewProps) {
  const cells = getMonthGrid(activeDate.getFullYear(), activeDate.getMonth());

  return (
    <section
      aria-label={section === 'recordings' ? 'Calendário mensal de gravações' : 'Calendário mensal de publicações'}
      className="overflow-x-auto rounded-[12px] border border-border-subtle bg-surface"
    >
      <div className="min-w-[880px]">
        {/* Weekday header */}
        <div className="grid h-[44px] grid-cols-7 items-center border-b border-border-subtle bg-surface">
          {WEEKDAYS_SHORT.map((day) => (
            <div
              key={day}
              className="px-[14px] text-[14px] font-semibold text-ink-muted"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7">
          {cells.map((cell, idx) => {
            const isSelected = isSameDay(cell.date, selectedDate);
            const specialDates = showHolidays ? getSpecialDatesForIso(cell.iso) : [];
            const entries = getEntriesForDate(
              cell.iso,
              section === 'publications' ? publications : [],
              recordings,
            );
            const isLastCol = (idx + 1) % 7 === 0;
            const isLastRow = idx >= cells.length - 7;

            let bgClass = 'bg-surface hover:bg-[#fcfafe]';
            if (isSelected) {
              bgClass = 'bg-surface-selected';
            } else if (!cell.inCurrentMonth || (section === 'publications' && cell.isWeekend)) {
              bgClass = 'bg-page-bg hover:bg-[#f7f2fc]';
            }

            return (
              <div
                key={cell.iso}
                onClick={() => onSelectDate(cell.date)}
                onDoubleClick={() => onOpenDay(cell.date)}
                className={[
                  'group relative min-h-[126px] p-[8px] transition-colors',
                  bgClass,
                  !isLastCol ? 'border-r border-border-subtle' : '',
                  !isLastRow ? 'border-b border-border-subtle' : '',
                ].join(' ')}
              >
                {/* Day number + quick add button */}
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={[
                      'inline-flex h-[25px] min-w-[29px] items-center justify-center rounded-[7px] text-[13px] font-semibold leading-none',
                      isSelected
                        ? 'bg-brand-primary text-white'
                        : cell.inCurrentMonth
                          ? 'text-ink-primary'
                          : 'text-ink-muted',
                    ].join(' ')}
                  >
                    {cell.dayNumber}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onQuickCreate(cell.iso);
                    }}
                    title={
                      section === 'recordings'
                        ? 'Nova gravação neste dia'
                        : 'Nova publicação neste dia'
                    }
                    aria-label={`Criar item no dia ${cell.dayNumber}`}
                    className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] text-ink-muted opacity-0 transition-all hover:bg-track-bg hover:text-brand-primary group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <Plus className="h-[13px] w-[13px]" />
                  </button>
                </div>

                {/* Holidays & Commemorative Dates */}
                {specialDates.length > 0 && (
                  <div className="mt-[4px] flex flex-col gap-[2px]">
                    {specialDates.map((sd) => {
                      const style = SPECIAL_DATE_STYLES[sd.kind];
                      return (
                        <button
                          key={sd.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickCreate(cell.iso, sd.name);
                          }}
                          title={`${sd.name} — ${style.label} (${sd.scopeLabel}) · Clique para planejar`}
                          className="flex w-full items-center gap-[4px] overflow-hidden rounded-[6px] border px-[5px] py-[2px] text-left transition-all hover:brightness-[0.96]"
                          style={{
                            backgroundColor: style.bg,
                            color: style.fg,
                            borderColor: style.border,
                          }}
                        >
                          <Sparkles className="h-[9px] w-[9px] shrink-0" />
                          <span className="truncate text-[9.5px] font-semibold leading-tight">
                            {sd.shortName ?? sd.name}
                          </span>
                          <span className="ml-auto shrink-0 rounded-[4px] bg-white/75 px-[3px] py-[0.5px] text-[8.5px] font-bold leading-none">
                            {sd.scope}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Entries */}
                {entries.length > 0 && (
                  <div className="mt-[6px] flex flex-col gap-[3px]">
                    {entries.map((entry) => {
                      if (entry.kind === 'recording') {
                        const rec = entry.item;
                        const client = CLIENTS_BY_ID[rec.clientId];
                        const isOverlay = section === 'publications';
                        const bg = isOverlay ? RECORDING_OVERLAY_STYLE.bg : client.bg;
                        const fg = isOverlay ? RECORDING_OVERLAY_STYLE.fg : client.fg;

                        return (
                          <button
                            key={rec.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditEntry(entry);
                            }}
                            title={`${rec.time} · Gravação (${rec.tag}) · ${client.name}${rec.unit ? ` · ${rec.unit}` : ''} — ${rec.theme}`}
                            className="flex w-full items-center gap-[5px] overflow-hidden rounded-[7px] px-[7px] py-[4px] text-left transition-all hover:brightness-[0.96]"
                            style={{ backgroundColor: bg, color: fg }}
                          >
                            {isOverlay ? (
                              <Video className="h-[10px] w-[10px] shrink-0" />
                            ) : (
                              <span
                                className="h-[6px] w-[6px] shrink-0 rounded-full"
                                style={{ backgroundColor: fg }}
                                aria-hidden="true"
                              />
                            )}
                            <span className="truncate text-[10px] font-semibold leading-tight">
                              {isOverlay
                                ? `Gravação · ${rec.unit || client.shortName}`
                                : `${rec.time} ${rec.unit || client.shortName} · ${rec.tag}`}
                            </span>
                          </button>
                        );
                      }

                      const pub = entry.item;
                      const client = CLIENTS_BY_ID[pub.clientId];
                      const status = STATUS_BY_ID[pub.status];
                      const channel = CHANNEL_META[pub.channel];

                      return (
                        <button
                          key={pub.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditEntry(entry);
                          }}
                          title={`${pub.time} · ${client.name} · ${pub.tag} (${channel.label}) · ${status.label} — ${pub.theme}`}
                          className="flex w-full items-center gap-[5px] overflow-hidden rounded-[7px] px-[7px] py-[4px] text-left transition-all hover:brightness-[0.96]"
                          style={{ backgroundColor: client.bg, color: client.fg }}
                        >
                          <span
                            className="h-[6px] w-[6px] shrink-0 rounded-full"
                            style={{ backgroundColor: status.dot }}
                            title={`Status: ${status.label}`}
                          />
                          <span className="truncate text-[10px] font-semibold leading-tight">
                            {pub.time} {pub.code ? `${pub.code} · ` : `${pub.tag} · `}
                            {pub.theme}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
