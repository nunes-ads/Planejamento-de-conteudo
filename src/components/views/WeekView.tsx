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
  RECORDING_STATUS_BY_ID,
  STATUS_BY_ID,
} from '../../data/plannerConfig';
import type {
  MainSection,
  PlannerEntry,
  PublicationItem,
  RecordingItem,
} from '../../types/planner';
import {
  MONTHS_SHORT,
  WEEKDAYS_FULL,
  WEEKDAYS_SHORT,
  formatIsoDate,
  getEntriesForDate,
  getMondayBasedDay,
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

  // For mobile single-day focus inside the current week
  const focusedDay =
    weekDays.find((d) => isSameDay(d, selectedDate)) ?? weekDays[0];
  const focusedIso = formatIsoDate(focusedDay);
  const focusedSpecialDates = showHolidays ? getSpecialDatesForIso(focusedIso) : [];
  const focusedEntries = getEntriesForDate(
    focusedIso,
    section === 'publications' ? publications : [],
    recordings,
  );

  return (
    <section
      aria-label={
        section === 'recordings'
          ? 'Calendário semanal de gravações'
          : 'Calendário semanal de publicações'
      }
    >
      {/* MOBILE LAYOUT (< md): 7-day selector strip + vertical cards for focused day */}
      <div className="space-y-3 md:hidden">
        <div className="grid grid-cols-7 gap-1 rounded-[12px] border border-border-subtle bg-surface p-1.5">
          {weekDays.map((day, idx) => {
            const iso = formatIsoDate(day);
            const active = isSameDay(day, focusedDay);
            const dayEntries = getEntriesForDate(
              iso,
              section === 'publications' ? publications : [],
              recordings,
            );
            const special = showHolidays ? getSpecialDatesForIso(iso) : [];

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectDate(day)}
                className={[
                  'flex flex-col items-center justify-center rounded-[9px] py-2 transition-colors',
                  active
                    ? 'bg-brand-primary text-white shadow-xs'
                    : 'text-ink-primary hover:bg-page-bg',
                ].join(' ')}
              >
                <span
                  className={[
                    'text-[10.5px] font-semibold',
                    active ? 'text-white/85' : 'text-ink-muted',
                  ].join(' ')}
                >
                  {WEEKDAYS_SHORT[idx]}
                </span>
                <span className="mt-0.5 text-[15px] font-bold leading-none">
                  {day.getDate()}
                </span>
                <span className="mt-1.5 flex h-[5px] items-center gap-[2px]">
                  {dayEntries.slice(0, 3).map((e) => (
                    <span
                      key={e.item.id}
                      className="h-[4px] w-[4px] rounded-full"
                      style={{
                        backgroundColor: active
                          ? '#ffffff'
                          : CLIENTS_BY_ID[e.item.clientId].fg,
                      }}
                    />
                  ))}
                  {dayEntries.length === 0 && special.length > 0 && (
                    <span
                      className="h-[4px] w-[4px] rounded-full"
                      style={{
                        backgroundColor: active
                          ? '#ffffff'
                          : SPECIAL_DATE_STYLES[special[0].kind].dot,
                      }}
                    />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-surface p-3.5">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <div>
              <h3 className="text-[14px] font-bold text-ink-primary">
                {WEEKDAYS_FULL[getMondayBasedDay(focusedDay)]}, {focusedDay.getDate()}{' '}
                {MONTHS_SHORT[focusedDay.getMonth()]}
              </h3>
              <p className="text-[11px] font-medium text-ink-muted">
                {focusedEntries.length === 0
                  ? 'Nenhum item agendado'
                  : `${focusedEntries.length} ${focusedEntries.length === 1 ? 'item' : 'itens'}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickCreate(focusedIso)}
              className="inline-flex h-[32px] items-center gap-1 rounded-[8px] bg-surface-selected px-2.5 text-[12px] font-semibold text-brand-primary"
            >
              <Plus className="h-[14px] w-[14px]" />
              Criar
            </button>
          </div>

          {focusedSpecialDates.length > 0 && (
            <div className="mt-2.5 flex flex-col gap-1.5">
              {focusedSpecialDates.map((sd) => {
                const style = SPECIAL_DATE_STYLES[sd.kind];
                return (
                  <button
                    key={sd.id}
                    type="button"
                    onClick={() => onQuickCreate(focusedIso, sd.name)}
                    className="flex w-full items-center justify-between gap-2 rounded-[8px] border px-2.5 py-1.5 text-left text-[12px] font-semibold"
                    style={{
                      backgroundColor: style.bg,
                      color: style.fg,
                      borderColor: style.border,
                    }}
                  >
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                      <Sparkles className="h-[12px] w-[12px] shrink-0" />
                      <span className="truncate">{sd.name}</span>
                    </span>
                    <span className="shrink-0 rounded-[5px] bg-white/80 px-1.5 py-0.5 text-[10px] font-bold">
                      {sd.scope}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {focusedEntries.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {focusedEntries.map((entry) => {
                if (entry.kind === 'recording') {
                  const rec = entry.item;
                  const client = CLIENTS_BY_ID[rec.clientId];
                  const recStatus = RECORDING_STATUS_BY_ID[rec.status ?? 'planejado'];
                  const isOverlay = section === 'publications';
                  const bg = isOverlay ? RECORDING_OVERLAY_STYLE.bg : client.bg;
                  const fg = isOverlay ? RECORDING_OVERLAY_STYLE.fg : client.fg;

                  return (
                    <article
                      key={rec.id}
                      onClick={() => onEditEntry(entry)}
                      className="flex cursor-pointer flex-col gap-1 rounded-[9px] p-3"
                      style={{ backgroundColor: bg }}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1" style={{ color: fg }}>
                          <Video className="h-[12px] w-[12px]" />
                          {rec.time} · {rec.tag}
                        </span>
                        <span
                          className="inline-flex items-center gap-1 rounded-[5px] bg-white/80 px-1.5 py-[2px] text-[10px]"
                          style={{ color: recStatus.fg }}
                        >
                          <span
                            className="h-[5px] w-[5px] rounded-full"
                            style={{ backgroundColor: recStatus.dot }}
                          />
                          {recStatus.label}
                        </span>
                      </div>
                      <p className="text-[13px] font-bold text-ink-primary">{rec.theme}</p>
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                        <span style={{ color: fg }}>{client.name}</span>
                        {rec.unit && (
                          <span className="inline-flex items-center gap-1 text-ink-muted">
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
                return (
                  <article
                    key={pub.id}
                    onClick={() => onEditEntry(entry)}
                    className="flex cursor-pointer flex-col gap-1 rounded-[9px] p-3"
                    style={{ backgroundColor: client.bg }}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span style={{ color: client.fg }}>
                        {pub.time} · {pub.tag}
                        {pub.code ? ` · ${pub.code}` : ''}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-[5px] bg-white/80 px-1.5 py-[2px] text-[10px]"
                        style={{ color: status.fg }}
                      >
                        <span
                          className="h-[5px] w-[5px] rounded-full"
                          style={{ backgroundColor: status.dot }}
                        />
                        {status.label}
                      </span>
                    </div>
                    <p className="text-[13px] font-bold text-ink-primary">{pub.theme}</p>
                    <span className="text-[11px] font-semibold" style={{ color: client.fg }}>
                      {client.name}
                    </span>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP LAYOUT (md+): 7-column side-by-side weekly view */}
      <div className="hidden overflow-x-auto rounded-[12px] border border-border-subtle bg-surface md:block">
        <div className="grid min-h-[620px] min-w-[840px] grid-cols-7">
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
                      const recStatus = RECORDING_STATUS_BY_ID[rec.status ?? 'planejado'];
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
                            {rec.unit ? (
                              <span className="inline-flex items-center gap-0.5 text-ink-muted">
                                <MapPin className="h-[10px] w-[10px]" />
                                {rec.unit}
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 rounded-[5px] bg-white/75 px-1.5 py-[2px]"
                                style={{ color: recStatus.fg }}
                              >
                                <span
                                  className="h-[5px] w-[5px] rounded-full"
                                  style={{ backgroundColor: recStatus.dot }}
                                />
                                {recStatus.label}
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
      </div>
    </section>
  );
}
