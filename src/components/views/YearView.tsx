import { SPECIAL_DATE_STYLES, getSpecialDatesForYear } from '../../data/holidays';
import { RECORDING_OVERLAY_STYLE } from '../../data/plannerConfig';
import type {
  MainSection,
  PublicationItem,
  RecordingItem,
} from '../../types/planner';
import {
  MONTHS_FULL,
  WEEKDAYS_INITIAL,
  createLocalDate,
  formatIsoDate,
  getDaysInMonth,
  getMondayBasedDay,
} from '../../utils/calendar';

interface YearViewProps {
  section: MainSection;
  activeDate: Date;
  publications: PublicationItem[];
  recordings: RecordingItem[];
  showRecordingsOverlay: boolean;
  showHolidays: boolean;
  onSelectMonth: (year: number, month: number) => void;
  onSelectDay: (date: Date) => void;
}

export function YearView({
  section,
  activeDate,
  publications,
  recordings,
  showRecordingsOverlay,
  showHolidays,
  onSelectMonth,
  onSelectDay,
}: YearViewProps) {
  const year = activeDate.getFullYear();
  const activeMonth = activeDate.getMonth();
  const specialDatesMap = showHolidays ? getSpecialDatesForYear(year) : null;

  const pubDates = new Set(publications.map((p) => p.date));
  const recDates = new Set(recordings.map((r) => r.date));

  const pubCountByMonth = new Array<number>(12).fill(0);
  const storiesCountByMonth = new Array<number>(12).fill(0);
  for (const pub of publications) {
    const [py, pm] = pub.date.split('-').map(Number);
    if (py === year && pm >= 1 && pm <= 12) {
      pubCountByMonth[pm - 1] += 1;
      if (pub.tag === 'Stories') storiesCountByMonth[pm - 1] += 1;
    }
  }

  const recCountByMonth = new Array<number>(12).fill(0);
  const recTrafegoByMonth = new Array<number>(12).fill(0);
  const recConteudoByMonth = new Array<number>(12).fill(0);
  for (const rec of recordings) {
    const [ry, rm] = rec.date.split('-').map(Number);
    if (ry === year && rm >= 1 && rm <= 12) {
      recCountByMonth[rm - 1] += 1;
      if (rec.tag === 'Tráfego') recTrafegoByMonth[rm - 1] += 1;
      if (rec.tag === 'Conteúdo') recConteudoByMonth[rm - 1] += 1;
    }
  }

  return (
    <section
      aria-label={`Planejamento anual de ${year}`}
      className="grid grid-cols-1 gap-[20px] sm:grid-cols-2 lg:grid-cols-4"
    >
      {MONTHS_FULL.map((monthName, monthIdx) => {
        const isCurrentMonth = monthIdx === activeMonth;
        const firstDay = createLocalDate(year, monthIdx, 1);
        const leadingBlanks = getMondayBasedDay(firstDay);
        const daysCount = getDaysInMonth(year, monthIdx);

        const count =
          section === 'recordings'
            ? recCountByMonth[monthIdx]
            : pubCountByMonth[monthIdx];
        const countLabel =
          section === 'recordings'
            ? count === 1
              ? '1 gravação'
              : `${count} gravações`
            : count === 1
              ? '1 publicação'
              : `${count} publicações`;

        const footerText =
          section === 'recordings'
            ? count > 0
              ? `${recTrafegoByMonth[monthIdx]} Tráfego · ${recConteudoByMonth[monthIdx]} Conteúdo`
              : 'Sem gravações agendadas'
            : count > 0
              ? `${storiesCountByMonth[monthIdx]} Stories · ${count - storiesCountByMonth[monthIdx]} Feed / Reels`
              : 'Sem publicações agendadas';

        return (
          <article
            key={monthName}
            className={[
              'flex min-h-[208px] flex-col justify-between rounded-[12px] border bg-surface px-[15px] pt-[11px] pb-[10px] transition-colors',
              isCurrentMonth
                ? 'border-brand-border-active'
                : 'border-border-subtle hover:border-brand-border-active/70',
            ].join(' ')}
          >
            <div>
              {/* Month Header */}
              <div className="flex items-baseline justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectMonth(year, monthIdx)}
                  className={[
                    'text-[15px] font-bold leading-tight transition-colors hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-brand-primary',
                    isCurrentMonth ? 'text-brand-primary' : 'text-ink-primary',
                  ].join(' ')}
                >
                  {monthName}
                </button>

                {count > 0 && (
                  <span className="text-[11px] font-semibold leading-tight text-brand-primary">
                    {countLabel}
                  </span>
                )}
              </div>

              {/* Mini Weekday Headers */}
              <div className="mt-[12px] grid grid-cols-7 text-center text-[11px] font-semibold text-ink-muted">
                {WEEKDAYS_INITIAL.map((letter, idx) => (
                  <span key={`${monthIdx}-wk-${idx}`} className="leading-[13px]">
                    {letter}
                  </span>
                ))}
              </div>

              {/* Mini Days Matrix */}
              <div className="mt-[8px] grid grid-cols-7 gap-y-[2px] text-center">
                {Array.from({ length: leadingBlanks }).map((_, idx) => (
                  <span key={`blank-${idx}`} className="h-[20px]" aria-hidden="true" />
                ))}

                {Array.from({ length: daysCount }, (_, i) => {
                  const day = i + 1;
                  const date = createLocalDate(year, monthIdx, day);
                  const iso = formatIsoDate(date);
                  const hasPrimary =
                    section === 'recordings' ? recDates.has(iso) : pubDates.has(iso);
                  const hasOverlayRec =
                    section === 'publications' &&
                    showRecordingsOverlay &&
                    recDates.has(iso);
                  const specialDates = specialDatesMap?.get(iso) ?? [];
                  const hasHoliday = specialDates.some((sd) => sd.kind === 'holiday');
                  const hasCommemorative = specialDates.some(
                    (sd) => sd.kind === 'commemorative',
                  );
                  const tooltip =
                    specialDates.length > 0
                      ? `${day} de ${monthName} de ${year} — ${specialDates
                          .map((sd) => `${sd.name} (${sd.scope})`)
                          .join(' · ')}`
                      : `${day} de ${monthName} de ${year}`;

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => onSelectDay(date)}
                      title={tooltip}
                      className="relative mx-auto inline-flex h-[20px] w-[26px] items-center justify-center rounded-[6px] text-[11px] leading-none transition-colors hover:bg-track-bg focus-visible:outline-2 focus-visible:outline-brand-primary"
                    >
                      <span
                        className={[
                          'inline-flex h-[20px] w-[23px] items-center justify-center rounded-[6px]',
                          hasPrimary
                            ? 'bg-instagram-year-bg font-bold text-brand-primary'
                            : hasHoliday
                              ? 'bg-[#fae6f0] font-semibold text-[#87345e]'
                              : 'font-normal text-ink-primary',
                        ].join(' ')}
                      >
                        {day}
                      </span>
                      {hasOverlayRec && (
                        <span
                          className="absolute top-[1px] right-[0px] h-[5px] w-[5px] rounded-full"
                          style={{ backgroundColor: RECORDING_OVERLAY_STYLE.fg }}
                          aria-label="Dia com gravação"
                        />
                      )}
                      {hasHoliday && hasPrimary && (
                        <span
                          className="absolute bottom-[1px] left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full"
                          style={{ backgroundColor: SPECIAL_DATE_STYLES.holiday.dot }}
                          aria-label="Feriado"
                        />
                      )}
                      {!hasHoliday && hasCommemorative && (
                        <span
                          className="absolute bottom-[1px] left-1/2 h-[4px] w-[4px] -translate-x-1/2 rounded-full"
                          style={{
                            backgroundColor: SPECIAL_DATE_STYLES.commemorative.dot,
                          }}
                          aria-label="Data comemorativa"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-[10px] text-[11px] font-semibold leading-tight text-ink-muted">
              {footerText}
            </p>
          </article>
        );
      })}
    </section>
  );
}
