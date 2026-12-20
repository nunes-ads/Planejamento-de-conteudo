import { RotateCcw, Sparkles, Video } from 'lucide-react';
import {
  CLIENTS,
  PUBLICATION_STATUSES,
  PUBLICATION_TAGS,
  RECORDING_TAGS,
} from '../data/plannerConfig';
import type {
  MainSection,
  PlannerFilters,
  PublicationStatus,
  PublicationTag,
  RecordingTag,
  SubViewMode,
} from '../types/planner';

interface FilterBarProps {
  section: MainSection;
  subView: SubViewMode;
  filters: PlannerFilters;
  onChangeFilters: (next: PlannerFilters) => void;
  onResetFilters: () => void;
}

export function FilterBar({
  section,
  subView,
  filters,
  onChangeFilters,
  onResetFilters,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.clientId !== 'all' ||
    (section === 'publications' &&
      (filters.publicationTag !== 'all' ||
        (subView !== 'kanban' && filters.status !== 'all'))) ||
    (section === 'recordings' && filters.recordingTag !== 'all');

  return (
    <div className="mt-[16px] flex flex-wrap items-center justify-between gap-y-2.5 gap-x-4 rounded-[12px] border border-border-subtle bg-surface px-[14px] py-[10px]">
      {/* Client Tag Pills */}
      <div className="flex flex-wrap items-center gap-[6px]">
        <button
          type="button"
          onClick={() => onChangeFilters({ ...filters, clientId: 'all' })}
          className={[
            'inline-flex h-[30px] items-center rounded-[8px] border px-2.5 text-[12px] font-semibold transition-colors',
            filters.clientId === 'all'
              ? 'border-brand-border-active bg-surface-selected text-brand-primary'
              : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
          ].join(' ')}
        >
          Todos os clientes
        </button>

        {CLIENTS.map((client) => {
          const isSelected = filters.clientId === client.id;
          return (
            <button
              key={client.id}
              type="button"
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  clientId: isSelected ? 'all' : client.id,
                })
              }
              className={[
                'inline-flex h-[30px] items-center gap-[6px] rounded-[8px] border px-2.5 text-[12px] font-semibold transition-all',
                isSelected
                  ? 'shadow-[0_1px_2px_rgba(36,28,56,0.06)]'
                  : 'border-border-subtle bg-surface text-ink-muted hover:border-brand-border-active/60 hover:text-ink-primary',
              ].join(' ')}
              style={
                isSelected
                  ? {
                      backgroundColor: client.bg,
                      color: client.fg,
                      borderColor: client.border,
                    }
                  : undefined
              }
            >
              <span
                className="h-[7px] w-[7px] shrink-0 rounded-full"
                style={{ backgroundColor: client.fg }}
                aria-hidden="true"
              />
              <span>{client.name}</span>
            </button>
          );
        })}
      </div>

      {/* Right Controls: Tag Filter, Status Filter, Recordings Overlay Toggle */}
      <div className="flex flex-wrap items-center gap-2">
        {section === 'publications' && (
          <select
            aria-label="Filtrar por tag de publicação"
            value={filters.publicationTag}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                publicationTag: e.target.value as PublicationTag | 'all',
              })
            }
            className="h-[30px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
          >
            <option value="all">Todas as tags</option>
            {PUBLICATION_TAGS.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}

        {section === 'recordings' && (
          <select
            aria-label="Filtrar por tag de gravação"
            value={filters.recordingTag}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                recordingTag: e.target.value as RecordingTag | 'all',
              })
            }
            className="h-[30px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
          >
            <option value="all">Todas as tags</option>
            {RECORDING_TAGS.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}

        {section === 'publications' && subView !== 'kanban' && (
          <>
            <select
              aria-label="Filtrar por status"
              value={filters.status}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  status: e.target.value as PublicationStatus | 'all',
                })
              }
              className="h-[30px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
            >
              <option value="all">Todos os status</option>
              {PUBLICATION_STATUSES.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              role="switch"
              aria-checked={filters.showRecordingsInPublications}
              onClick={() =>
                onChangeFilters({
                  ...filters,
                  showRecordingsInPublications: !filters.showRecordingsInPublications,
                })
              }
              className={[
                'inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-semibold transition-colors',
                filters.showRecordingsInPublications
                  ? 'border-[#f0d8a8] bg-[#fff0d5] text-[#805018]'
                  : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              <Video className="h-[13px] w-[13px]" />
              <span>Mostrar gravações</span>
            </button>
          </>
        )}

        {section !== 'stats' && subView !== 'kanban' && (
          <button
            type="button"
            role="switch"
            aria-checked={filters.showHolidays}
            onClick={() =>
              onChangeFilters({
                ...filters,
                showHolidays: !filters.showHolidays,
              })
            }
            className={[
              'inline-flex h-[30px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-semibold transition-colors',
              filters.showHolidays
                ? 'border-[#f0c4da] bg-[#fae6f0] text-[#87345e]'
                : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
            ].join(' ')}
          >
            <Sparkles className="h-[13px] w-[13px]" />
            <span>Feriados e datas</span>
          </button>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-[30px] items-center gap-1 rounded-[8px] px-2 text-[12px] font-semibold text-brand-primary transition-colors hover:bg-surface-selected"
          >
            <RotateCcw className="h-[12px] w-[12px]" />
            <span>Limpar</span>
          </button>
        )}
      </div>
    </div>
  );
}
