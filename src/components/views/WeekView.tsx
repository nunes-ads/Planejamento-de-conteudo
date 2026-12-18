import {
  FolderOpen,
  Image as ImageIcon,
  MapPin,
  Plus,
  Sparkles,
  Video,
} from 'lucide-react';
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
  formatIsoDate,
  getEntriesForDate,
  getWeekDays,
  isSameDay,
  isWeekend,
} from '../../utils/calendar';

interface WeekViewProps {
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

export function WeekView({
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
}: WeekViewProps) {
  const weekDays = getWeekDays(activeDate);

  return (
    <section
      aria-label={section === 'recordings' ? 'Calendário semanal de gravações' : 'Calendário semanal de publicações'}
      className="overflow-x-auto rounded-[12px] border border-border-subtle bg-surface"
    >
      <div className="grid min-h-[620px] min-w-[920px] grid-cols-7">
        {weekDays.map((day, idx) => {
          const iso = formatIsoDate(day);
          const isSelected = isSameDay(day, selectedDate);
          const weekend = isWeekend(day);
          const specialDates = showHolidays ? getSpecialDatesForIso(iso) : [];
          const entries = getEntriesForDate(
            iso,
            section === 'publications' ? publications : [],
            recordings,
          );
          const isLastCol = idx === 6;

          const colBg = isSelected
            ? 'bg-surface-selected'
            : section === 'publications' && weekend
              ? 'bg-page-bg'
              : 'bg-surface';

          return (
            <div
              key={iso}
              className={[
                'group flex flex-col',
                colBg,
                !isLastCol ? 'border-r border-border-subtle' : '',
              ].join(' ')}
            >
              {/* Column Header (80px) */}
              <div
                onClick={() => onSelectDate(day)}
                onDoubleClick={() => onOpenDay(day)}
                className="flex h-[80px] w-full cursor-pointer items-center justify-between border-b border-border-subtle px-[13px] transition-colors hover:bg-black/[0.015]"
              >
                <div className="flex flex-col">
                  <span
                    className={[
                      'text-[13px] font-semibold leading-tight',
                      isSelected ? 'text-brand-primary' : 'text-ink-muted',
                    ].join(' ')}
                  >
                    {WEEKDAYS_SHORT[idx]}
                  </span>
                  <span className="mt-[4px] text-[25px] font-bold leading-none text-ink-primary">
                    {day.getDate()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickCreate(iso);
                  }}
                  title="Criar item neste dia"
                  aria-label={`Criar item no dia ${day.getDate()}`}
                  className="inline-flex h-[26px] w-[26px] items-center justify-center rounded-[7px] text-ink-muted opacity-0 transition-all hover:bg-track-bg hover:text-brand-primary group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Plus className="h-[14px] w-[14px]" />
                </button>
              </div>

              {/* Stacked Event Cards */}
              <div className="flex flex-1 flex-col gap-[10px] px-[8px] py-[12px]">
                {specialDates.length > 0 && (
                  <div className="flex flex-col gap-[4px]">
                    {specialDates.map((sd) => {
                      const style = SPECIAL_DATE_STYLES[sd.kind];
                      return (
                        <button
                          key={sd.id}
                          type="button"
                          onClick={() => onQuickCreate(iso, sd.name)}
                          title={`${sd.name} — ${style.label} (${sd.scopeLabel}) · Clique para planejar`}
                          className="flex w-full items-center gap-1.5 rounded-[7px] border px-[8px] py-[6px] text-left transition-all hover:brightness-[0.96]"
                          style={{
                            backgroundColor: style.bg,
                            color: style.fg,
                            borderColor: style.border,
                          }}
                        >
                          <Sparkles className="h-[11px] w-[11px] shrink-0" />
                          <span className="truncate text-[11px] font-semibold leading-tight">
                            {sd.shortName ?? sd.name}
                          </span>
                          <span className="ml-auto shrink-0 rounded-[4px] bg-white/75 px-1 py-[1px] text-[9px] font-bold leading-none">
                            {sd.scope}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {entries.map((entry) => {
                  if (entry.kind === 'recording') {
                    const rec = entry.item;
                    const client = CLIENTS_BY_ID[rec.clientId];
                    const isOverlay = section === 'publications';
                    const bg = isOverlay ? RECORDING_OVERLAY_STYLE.bg : client.bg;
                    const fg = isOverlay ? RECORDING_OVERLAY_STYLE.fg : client.fg;

                    return (
                      <article
                        key={rec.id}
                        onClick={() => onEditEntry(entry)}
                        className="flex cursor-pointer flex-col gap-[5px] rounded-[8px] px-[10px] py-[9px] transition-all hover:brightness-[0.97]"
                        style={{ backgroundColor: bg }}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="inline-flex items-center gap-1 text-[11px] font-semibold leading-tight"
                            style={{ color: fg }}
                          >
                            {isOverlay && <Video className="h-[11px] w-[11px]" />}
                            {rec.time} · {rec.tag}
                          </span>
                          {(rec.driveUrl || (rec.images && rec.images.length > 0)) && (
                            <span className="inline-flex items-center gap-1 text-ink-muted">
                              {rec.driveUrl && <FolderOpen className="h-[10px] w-[10px]" />}
                              {rec.images && rec.images.length > 0 && (
                                <ImageIcon className="h-[10px] w-[10px]" />
                              )}
                            </span>
                          )}
                        </div>
                        <p className="line-clamp-2 text-[12px] font-bold leading-snug text-ink-primary">
                          {rec.theme}
                        </p>
                        <div className="mt-[2px] flex flex-wrap items-center justify-between gap-1 text-[10px] font-semibold">
                          <span style={{ color: fg }}>{client.shortName}</span>
                          {rec.unit && (
                            <span className="inline-flex items-center gap-0.5 text-ink-muted">
                              <MapPin className="h-[10px] w-[10px]" />
                              {rec.unit}
                            </span>
                          )}
                        </div>
                      </article>
                    );
                  }

                  const pub = entry.item;
                  const client = CLIENTS_BY_ID[pub.clientId];
                  const status = STATUS_BY_ID[pub.status];
                  const channel = CHANNEL_META[pub.channel];

                  return (
                    <article
                      key={pub.id}
                      onClick={() => onEditEntry(entry)}
                      className="flex cursor-pointer flex-col gap-[5px] rounded-[8px] px-[10px] py-[9px] transition-all hover:brightness-[0.97]"
                      style={{ backgroundColor: client.bg }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className="truncate text-[11px] font-semibold leading-tight"
                          style={{ color: client.fg }}
                        >
                          {pub.time} · {pub.tag}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-1 text-[10px] font-medium text-ink-muted">
                          {pub.driveUrl && <FolderOpen className="h-[10px] w-[10px]" />}
                          {pub.images && pub.images.length > 0 && (
                            <ImageIcon className="h-[10px] w-[10px]" />
                          )}
                          <span>{channel.label === 'Instagram' ? 'IG' : 'FB'}</span>
                        </span>
                      </div>

                      <p className="line-clamp-2 text-[12px] font-bold leading-snug text-ink-primary">
                        {pub.theme}
                      </p>

                      <div className="mt-[2px] flex items-center justify-between gap-1 text-[10px] font-semibold">
                        <span className="truncate" style={{ color: client.fg }}>
                          {client.shortName}
                        </span>
                        <span
                          className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-white/75 px-1.5 py-[2px]"
                          style={{ color: status.fg }}
                        >
                          <span
                            className="h-[5px] w-[5px] rounded-full"
                            style={{ backgroundColor: status.dot }}
                          />
                          {status.label}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
