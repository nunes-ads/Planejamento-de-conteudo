import { SPECIAL_DATE_STYLES } from '../data/holidays';
import { CLIENTS, RECORDING_OVERLAY_STYLE } from '../data/mockSchedule';
import type { MainSection, SubViewMode } from '../types/planner';

interface PlannerFooterProps {
  section: MainSection;
  subView: SubViewMode;
  showRecordingsOverlay: boolean;
  showHolidays: boolean;
}

export function PlannerFooter({
  section,
  subView,
  showRecordingsOverlay,
  showHolidays,
}: PlannerFooterProps) {
  const caption =
    section === 'recordings'
      ? 'Calendário de gravações · salvo automaticamente no navegador'
      : subView === 'kanban'
        ? 'Arraste os cards entre colunas para atualizar o status · salvo no navegador'
        : 'Calendário de publicações · salvo automaticamente no navegador';

  return (
    <footer className="mt-[20px] flex flex-wrap items-center justify-between gap-y-3 gap-x-6 pb-[36px] text-[12px] font-medium text-ink-muted">
      <span>{caption}</span>

      <ul className="flex flex-wrap items-center gap-x-[24px] gap-y-2">
        {CLIENTS.map((client) => (
          <li key={client.id} className="inline-flex items-center gap-[6px]">
            <span
              className="inline-block h-[8px] w-[8px] shrink-0 rounded-full"
              style={{ backgroundColor: client.fg }}
              aria-hidden="true"
            />
            <span>{client.name}</span>
          </li>
        ))}
        {section === 'publications' && showRecordingsOverlay && subView !== 'kanban' && (
          <li className="inline-flex items-center gap-[6px]">
            <span
              className="inline-block h-[8px] w-[8px] shrink-0 rounded-full"
              style={{ backgroundColor: RECORDING_OVERLAY_STYLE.fg }}
              aria-hidden="true"
            />
            <span>Gravação</span>
          </li>
        )}
        {showHolidays && subView !== 'kanban' && (
          <>
            <li className="inline-flex items-center gap-[6px]">
              <span
                className="inline-block h-[8px] w-[8px] shrink-0 rounded-full"
                style={{ backgroundColor: SPECIAL_DATE_STYLES.holiday.dot }}
                aria-hidden="true"
              />
              <span>Feriado (BR · DF · GO)</span>
            </li>
            <li className="inline-flex items-center gap-[6px]">
              <span
                className="inline-block h-[8px] w-[8px] shrink-0 rounded-full"
                style={{ backgroundColor: SPECIAL_DATE_STYLES.commemorative.dot }}
                aria-hidden="true"
              />
              <span>Data comemorativa</span>
            </li>
          </>
        )}
      </ul>
    </footer>
  );
}
