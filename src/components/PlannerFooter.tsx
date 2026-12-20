import { Cloud, CloudAlert, HardDrive, Loader2 } from 'lucide-react';
import { SPECIAL_DATE_STYLES } from '../data/holidays';
import { CLIENTS, RECORDING_OVERLAY_STYLE } from '../data/plannerConfig';
import type {
  MainSection,
  StorageMode,
  SubViewMode,
  SyncState,
} from '../types/planner';

interface PlannerFooterProps {
  section: MainSection;
  subView: SubViewMode;
  showRecordingsOverlay: boolean;
  showHolidays: boolean;
  storageMode: StorageMode;
  syncState: SyncState;
}

export function PlannerFooter({
  section,
  subView,
  showRecordingsOverlay,
  showHolidays,
  storageMode,
  syncState,
}: PlannerFooterProps) {
  const statusLabel =
    storageMode === 'loading'
      ? 'Conectando ao banco de dados...'
      : storageMode === 'cloud'
        ? syncState === 'saving'
          ? 'Salvando no banco Vercel...'
          : syncState === 'error'
            ? 'Erro ao sincronizar com o banco'
            : 'Sincronizado com banco Vercel (Neon + Blob)'
        : 'Modo local (salvo no navegador)';

  return (
    <footer className="mt-[20px] flex flex-wrap items-center justify-between gap-y-3 gap-x-6 pb-[36px] text-[12px] font-medium text-ink-muted">
      <span className="inline-flex items-center gap-1.5">
        {storageMode === 'loading' || syncState === 'saving' ? (
          <Loader2 className="h-[13px] w-[13px] animate-spin text-brand-primary" />
        ) : syncState === 'error' ? (
          <CloudAlert className="h-[13px] w-[13px] text-[#b5467e]" />
        ) : storageMode === 'cloud' ? (
          <Cloud className="h-[13px] w-[13px] text-[#17604f]" />
        ) : (
          <HardDrive className="h-[13px] w-[13px] text-ink-muted" />
        )}
        <span>{statusLabel}</span>
      </span>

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
        {showHolidays && section !== 'stats' && subView !== 'kanban' && (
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
