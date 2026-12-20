import { MapPin, Plus, Sparkles, Video } from 'lucide-react';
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
  WEEKDAYS_INITIAL,
  WEEKDAYS_SHORT,
  formatIsoDate,
  getEntriesForDate,
  getMondayBasedDay,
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
  const selectedIso = formatIsoDate(selectedDate);
  const selectedSpecialDates = showHolidays ? getSpecialDatesForIso(selectedIso) : [];
  const selectedEntries = getEntriesForDate(
    selectedIso,
    section === 'publications' ? publications : [],
    recordings,
  );
  const selectedHeading = `${WEEKDAYS_FULL[getMondayBasedDay(selectedDate)]}, ${selectedDate.getDate()} ${MONTHS_SHORT[selectedDate.getMonth()]}`;

  return (
    <section
      aria-label={
        section === 'recordings'
          ? 'Calendário mensal de gravações'
          : 'Calendário mensal de publicações'
      }
    >
      {/* MOBILE LAYOUT (< md): Compact month grid + selected day vertical agenda */}
      <div className="space-y-3 md:hidden">
        <div className="overflow-hidden rounded-[12px] border border-border-subtle bg-surface p-2">
          <div className="grid grid-cols-7 pb-1 text-center text-[11px] font-semibold text-ink-muted">
            {WEEKDAYS_INITIAL.map((letter, idx) => (
              <span key={`m-wk-${idx}`} className="py-1">
                {letter}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-1">
            {cells.map((cell) => {
              const isSelected = isSameDay(cell.date, selectedDate);
              const specialDates = showHolidays ? getSpecialDatesForIso(cell.iso) : [];
              const entries = getEntriesForDate(
                cell.iso,
                section === 'publications' ? publications : [],
                recordings,
              );
              const hasHoliday = specialDates.some((sd) => sd.kind === 'holiday');
              const dotColors: string[] = [];

              for (const entry of entries.slice(0, 3)) {
                if (entry.kind === 'recording') {
                  const isOverlay = section === 'publications';
                  dotColors.push(
                    isOverlay
                      ? RECORDING_OVERLAY_STYLE.fg
                      : CLIENTS_BY_ID[entry.item.clientId].fg,
                  );
                } else {
                  dotColors.push(CLIENTS_BY_ID[entry.item.clientId].fg);
                }
              }

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => onSelectDate(cell.date)}
                  className={[
                    'flex h-[46px] flex-col items-center justify-center rounded-[9px] transition-colors',
                    isSelected
                      ? 'bg-brand-primary text-white shadow-xs'
                      : hasHoliday
                        ? 'bg-[#fae6f0]/60 text-[#87345e]'
                        : cell.inCurrentMonth
                          ? 'text-ink-primary hover:bg-page-bg'
                          : 'text-ink-muted/50',
                  ].join(' ')}
                >
                  <span className="text-[13px] font-semibold leading-none">
                    {cell.dayNumber}
                  </span>
                  <span className="mt-1.5 flex h-[5px] items-center gap-[3px]">
                    {dotColors.map((color, i) => (
                      <span
                        key={`${cell.iso}-dot-${i}`}
                        className="h-[5px] w-[5px] rounded-full"
                        style={{ backgroundColor: isSelected ? '#ffffff' : color }}
                      />
                    ))}
                    {dotColors.length === 0 && specialDates.length > 0 && (
                      <span
                        className="h-[4px] w-[4px] rounded-full"
                        style={{
                          backgroundColor: isSelected
                            ? '#ffffff'
                            : SPECIAL_DATE_STYLES[specialDates[0].kind].dot,
                        }}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected day agenda card */}
        <div className="rounded-[12px] border border-border-subtle bg-surface p-3.5">
          <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-2.5">
            <div>
              <h3 className="text-[14px] font-bold text-ink-primary">
                {selectedHeading}
              </h3>
              <p className="text-[11px] font-medium text-ink-muted">
                {selectedEntries.length === 0
                  ? 'Nenhum item agendado'
                  : `${selectedEntries.length} ${selectedEntries.length === 1 ? 'item agendado' : 'itens agendados'}`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onQuickCreate(selectedIso)}
              className="inline-flex h-[32px] items-center gap-1 rounded-[8px] bg-surface-selected px-2.5 text-[12px] font-semibold text-brand-primary transition-colors hover:bg-[#e7d9fb]"
            >
              <Plus className="h-[14px] w-[14px]" />
              Criar
            </button>
          </div>

          {selectedSpecialDates.length > 0 && (
            <div className="mt-2.5 flex flex-col gap-1.5">
              {selectedSpecialDates.map((sd) => {
                const style = SPECIAL_DATE_STYLES[sd.kind];
                return (
                  <button
                    key={sd.id}
                    type="button"
                    onClick={() => onQuickCreate(selectedIso, sd.name)}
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

          {selectedEntries.length > 0 && (
            <div className="mt-3 flex flex-col gap-2">
              {selectedEntries.map((entry) => {
                if (entry.kind === 'recording') {
                  const rec = entry.item;
                  const client = CLIENTS_BY_ID[rec.clientId];
                  const recStatus = RECORDING_STATUS_BY_ID[rec.status ?? 'planejado'];
                  const isOverlay = section === 'publications';
                  const bg = isOverlay ? RECORDING_OVERLAY_STYLE.bg : client.bg;
                  const fg = isOverlay ? RECORDING_OVERLAY_STYLE.fg : client.fg;
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onEditEntry(entry)}
                      className="flex w-full flex-col gap-1 rounded-[9px] p-3 text-left transition-all active:scale-[0.99]"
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
                    </button>
                  );
                }

                const pub = entry.item;
                const client = CLIENTS_BY_ID[pub.clientId];
                const status = STATUS_BY_ID[pub.status];
                return (
                  <button
                    key={pub.id}
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    className="flex w-full flex-col gap-1 rounded-[9px] p-3 text-left transition-all active:scale-[0.99]"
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
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP LAYOUT (md+): Full 7-column Figcraft monthly grid */}
      <div className="hidden overflow-x-auto rounded-[12px] border border-border-subtle bg-surface md:block">
        <div className="min-w-[820px]">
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
                          const recStatus = RECORDING_STATUS_BY_ID[rec.status ?? 'planejado'];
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
                              title={`${rec.time} · Gravação (${rec.tag}) · ${client.name}${rec.unit ? ` · ${rec.unit}` : ''} · ${recStatus.label} — ${rec.theme}`}
                              className="flex w-full items-center gap-[5px] overflow-hidden rounded-[7px] px-[7px] py-[4px] text-left transition-all hover:brightness-[0.96]"
                              style={{ backgroundColor: bg, color: fg }}
                            >
                              {isOverlay ? (
                                <Video className="h-[10px] w-[10px] shrink-0" />
                              ) : (
                                <span
                                  className="h-[6px] w-[6px] shrink-0 rounded-full"
                                  style={{ backgroundColor: recStatus.dot }}
                                  title={`Status: ${recStatus.label}`}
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
      </div>
    </section>
  );
}
