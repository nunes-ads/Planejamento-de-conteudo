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
  DAY_HOURS,
  formatIsoDate,
  getEntriesForDate,
  getHourRowKey,
} from '../../utils/calendar';

interface DayViewProps {
  section: MainSection;
  activeDate: Date;
  publications: PublicationItem[];
  recordings: RecordingItem[];
  showHolidays: boolean;
  onEditEntry: (entry: PlannerEntry) => void;
  onQuickCreate: (isoDate: string, time: string, initialTheme?: string) => void;
}

export function DayView({
  section,
  activeDate,
  publications,
  recordings,
  showHolidays,
  onEditEntry,
  onQuickCreate,
}: DayViewProps) {
  const iso = formatIsoDate(activeDate);
  const specialDates = showHolidays ? getSpecialDatesForIso(iso) : [];
  const entries = getEntriesForDate(
    iso,
    section === 'publications' ? publications : [],
    recordings,
  );

  const entriesByHour = new Map<string, PlannerEntry[]>();
  let hasLateEntries = false;
  for (const entry of entries) {
    const key = getHourRowKey(entry.item.time);
    if (key === '19:00' || key === '20:00') hasLateEntries = true;
    const list = entriesByHour.get(key) ?? [];
    list.push(entry);
    entriesByHour.set(key, list);
  }

  const visibleHours = hasLateEntries ? DAY_HOURS : DAY_HOURS.slice(0, 11); // 08:00 - 18:00 default

  return (
    <section
      aria-label={section === 'recordings' ? 'Agenda diária de gravações' : 'Agenda diária de publicações'}
      className="overflow-hidden rounded-[12px] border border-border-subtle bg-surface"
    >
      {/* Holiday / Commemorative Banner */}
      {specialDates.length > 0 && (
        <div className="flex flex-col gap-2 border-b border-border-subtle bg-page-bg px-3 py-3 sm:px-[24px] sm:py-[12px]">
          {specialDates.map((sd) => {
            const style = SPECIAL_DATE_STYLES[sd.kind];
            return (
              <div
                key={sd.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[9px] border px-[12px] py-[8px]"
                style={{
                  backgroundColor: style.bg,
                  color: style.fg,
                  borderColor: style.border,
                }}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Sparkles className="h-[14px] w-[14px] shrink-0" />
                  <span className="text-[13.5px] font-bold">{sd.name}</span>
                  <span className="rounded-[6px] bg-white/80 px-2 py-[2px] text-[11px] font-semibold">
                    {style.label} · {sd.scopeLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onQuickCreate(iso, '09:00', sd.name)}
                  className="inline-flex items-center gap-1 rounded-[7px] bg-white/85 px-2.5 py-1 text-[11.5px] font-semibold transition-colors hover:bg-white"
                  style={{ color: style.fg }}
                >
                  <Plus className="h-[12px] w-[12px]" />
                  Planejar para esta data
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Header Row */}
      <div className="grid h-[44px] sm:h-[47px] grid-cols-[72px_1fr] sm:grid-cols-[140px_1fr] items-center border-b border-border-subtle text-[12.5px] sm:text-[13px] font-semibold text-ink-muted">
        <div className="pl-3 sm:pl-[24px]">Horário</div>
        <div className="pr-3 sm:pr-[24px]">
          {section === 'recordings' ? 'Gravação' : 'Atividade'}
        </div>
      </div>

      {/* Hourly Rows */}
      <div className="divide-y divide-border-subtle">
        {visibleHours.map((hour) => {
          const slotEntries = entriesByHour.get(hour) ?? [];
          return (
            <div
              key={hour}
              className="group grid min-h-[54px] sm:min-h-[56px] grid-cols-[72px_1fr] sm:grid-cols-[140px_1fr] items-center transition-colors hover:bg-[#fcfafe]"
            >
              <div className="flex items-center gap-1 sm:gap-2 pl-3 sm:pl-[24px] text-[12.5px] sm:text-[14px] font-medium text-ink-muted">
                <span>{hour}</span>
                <button
                  type="button"
                  onClick={() => onQuickCreate(iso, hour)}
                  title={`Criar às ${hour}`}
                  aria-label={`Criar item às ${hour}`}
                  className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-[6px] text-ink-muted opacity-70 transition-all hover:bg-track-bg hover:text-brand-primary sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                >
                  <Plus className="h-[13px] w-[13px]" />
                </button>
              </div>

              <div className="flex flex-col gap-[6px] py-[6px] pr-3 sm:pr-[20px]">
                {slotEntries.map((entry) => {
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
                        className="flex min-h-[46px] cursor-pointer flex-wrap items-center justify-between gap-3 rounded-[8px] px-[14px] py-[9px] transition-all hover:brightness-[0.97]"
                        style={{ backgroundColor: bg }}
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2.5">
                          <span
                            className="inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-white/75 px-2 py-[3px] text-[11px] font-semibold"
                            style={{ color: fg }}
                          >
                            <Video className="h-[11px] w-[11px]" />
                            {rec.tag}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-bold leading-tight text-ink-primary">
                              {rec.theme}
                            </p>
                            {rec.copy && (
                              <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                                {rec.copy}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 text-[12px] font-semibold">
                          {rec.driveUrl && (
                            <a
                              href={rec.driveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              title="Abrir link do Drive"
                              className="inline-flex items-center gap-1 rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] text-brand-primary hover:bg-white"
                            >
                              <FolderOpen className="h-[11px] w-[11px]" />
                              Drive
                            </a>
                          )}
                          {rec.images && rec.images.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] text-ink-muted">
                              <ImageIcon className="h-[11px] w-[11px]" />
                              {rec.images.length}
                            </span>
                          )}
                          <span style={{ color: fg }}>{client.name}</span>
                          {rec.unit && (
                            <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/75 px-2 py-[3px] text-[11px] text-ink-muted">
                              <MapPin className="h-[11px] w-[11px]" />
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
                      className="flex min-h-[46px] cursor-pointer flex-wrap items-center justify-between gap-3 rounded-[8px] px-[14px] py-[9px] transition-all hover:brightness-[0.97]"
                      style={{ backgroundColor: client.bg }}
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <span
                          className="inline-flex shrink-0 items-center rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] font-semibold"
                          style={{ color: client.fg }}
                        >
                          {pub.tag}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-bold leading-tight text-ink-primary">
                            {pub.theme}
                          </p>
                          {pub.copy && (
                            <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                              {pub.copy}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2 text-[12px] font-semibold">
                        {pub.driveUrl && (
                          <a
                            href={pub.driveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            title="Abrir link do Drive"
                            className="inline-flex items-center gap-1 rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] text-brand-primary hover:bg-white"
                          >
                            <FolderOpen className="h-[11px] w-[11px]" />
                            Drive
                          </a>
                        )}
                        {pub.images && pub.images.length > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] text-ink-muted">
                            <ImageIcon className="h-[11px] w-[11px]" />
                            {pub.images.length}
                          </span>
                        )}
                        <span style={{ color: client.fg }}>{client.name}</span>
                        <span className="text-ink-muted">· {channel.label}</span>
                        <span
                          className="inline-flex items-center gap-1.5 rounded-[6px] bg-white/80 px-2 py-[3px] text-[11px] font-semibold"
                          style={{ color: status.fg }}
                        >
                          <span
                            className="h-[6px] w-[6px] rounded-full"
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
