import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  RotateCcw,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import {
  CLIENTS,
  CLIENTS_BY_ID,
  PUBLICATION_STATUSES,
  PUBLICATION_TAGS,
  RECORDING_STATUSES,
  RECORDING_TAGS,
} from '../data/plannerConfig';
import type {
  MainSection,
  PlannerFilters,
  PublicationStatus,
  PublicationTag,
  RecordingStatus,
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
  const [clientMenuOpen, setClientMenuOpen] = useState(false);
  const clientDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!clientMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        clientDropdownRef.current &&
        !clientDropdownRef.current.contains(e.target as Node)
      ) {
        setClientMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setClientMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [clientMenuOpen]);

  const selectedClient =
    filters.clientId !== 'all' ? CLIENTS_BY_ID[filters.clientId] : null;

  const hasActiveFilters =
    filters.clientId !== 'all' ||
    (section === 'publications' &&
      (filters.publicationTag !== 'all' ||
        (subView !== 'kanban' && filters.status !== 'all'))) ||
    (section === 'recordings' &&
      (filters.recordingTag !== 'all' ||
        (subView !== 'kanban' && filters.recordingStatus !== 'all')));

  return (
    <div className="mt-[14px] flex flex-wrap items-center justify-between gap-2 rounded-[12px] border border-border-subtle bg-surface px-[12px] py-[8px] lg:flex-nowrap">
      {/* Left group: Client dropdown + Tag + Status + Reset */}
      <div className="flex flex-1 flex-wrap items-center gap-2 lg:flex-nowrap">
        {/* Custom Client Dropdown with color dot */}
        <div ref={clientDropdownRef} className="relative">
          <button
            type="button"
            aria-haspopup="listbox"
            aria-expanded={clientMenuOpen}
            onClick={() => setClientMenuOpen((prev) => !prev)}
            className="inline-flex h-[32px] items-center gap-2 rounded-[8px] border px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors"
            style={
              selectedClient
                ? {
                    backgroundColor: selectedClient.bg,
                    color: selectedClient.fg,
                    borderColor: selectedClient.border,
                  }
                : undefined
            }
          >
            {selectedClient ? (
              <span
                className="h-[7px] w-[7px] shrink-0 rounded-full"
                style={{ backgroundColor: selectedClient.fg }}
                aria-hidden="true"
              />
            ) : (
              <Users className="h-[13px] w-[13px] shrink-0 text-brand-primary" />
            )}
            <span className="max-w-[165px] truncate">
              {selectedClient ? selectedClient.name : 'Todos os clientes'}
            </span>
            <ChevronDown
              className={[
                'h-[13px] w-[13px] shrink-0 opacity-70 transition-transform',
                clientMenuOpen ? 'rotate-180' : '',
              ].join(' ')}
            />
          </button>

          {clientMenuOpen && (
            <div
              role="listbox"
              aria-label="Selecionar cliente"
              className="absolute top-[38px] left-0 z-30 w-[225px] rounded-[11px] border border-border-subtle bg-surface p-1.5 shadow-[0_10px_28px_rgba(36,28,56,0.12)]"
            >
              <button
                type="button"
                role="option"
                aria-selected={filters.clientId === 'all'}
                onClick={() => {
                  onChangeFilters({ ...filters, clientId: 'all' });
                  setClientMenuOpen(false);
                }}
                className={[
                  'flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] font-semibold transition-colors',
                  filters.clientId === 'all'
                    ? 'bg-surface-selected text-brand-primary'
                    : 'text-ink-primary hover:bg-page-bg',
                ].join(' ')}
              >
                <span className="inline-flex items-center gap-2">
                  <Users className="h-[13px] w-[13px] text-ink-muted" />
                  Todos os clientes
                </span>
                {filters.clientId === 'all' && <Check className="h-[14px] w-[14px]" />}
              </button>

              <div className="my-1 h-[1px] bg-border-subtle/70" />

              {CLIENTS.map((client) => {
                const active = filters.clientId === client.id;
                return (
                  <button
                    key={client.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => {
                      onChangeFilters({ ...filters, clientId: client.id });
                      setClientMenuOpen(false);
                    }}
                    className={[
                      'flex w-full items-center justify-between gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] font-semibold transition-colors',
                      active
                        ? 'bg-page-bg'
                        : 'text-ink-primary hover:bg-page-bg',
                    ].join(' ')}
                    style={active ? { backgroundColor: client.bg, color: client.fg } : undefined}
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <span
                        className="h-[8px] w-[8px] shrink-0 rounded-full"
                        style={{ backgroundColor: client.fg }}
                      />
                      <span className="truncate">{client.name}</span>
                    </span>
                    {active && <Check className="h-[14px] w-[14px] shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Tag Select */}
        {section === 'publications' && (
          <select
            id="filter-pub-tag"
            name="publicationTag"
            aria-label="Filtrar por tag de publicação"
            value={filters.publicationTag}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                publicationTag: e.target.value as PublicationTag | 'all',
              })
            }
            className="h-[32px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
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
            id="filter-rec-tag"
            name="recordingTag"
            aria-label="Filtrar por tag de gravação"
            value={filters.recordingTag}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                recordingTag: e.target.value as RecordingTag | 'all',
              })
            }
            className="h-[32px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
          >
            <option value="all">Todas as tags</option>
            {RECORDING_TAGS.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}

        {/* Status Select (Publications calendar views) */}
        {section === 'publications' && subView !== 'kanban' && (
          <select
            id="filter-pub-status"
            name="publicationStatus"
            aria-label="Filtrar por status de publicação"
            value={filters.status}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                status: e.target.value as PublicationStatus | 'all',
              })
            }
            className="h-[32px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
          >
            <option value="all">Todos os status</option>
            {PUBLICATION_STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        )}

        {/* Status Select (Recordings calendar views) */}
        {section === 'recordings' && subView !== 'kanban' && (
          <select
            id="filter-rec-status"
            name="recordingStatus"
            aria-label="Filtrar por status de gravação"
            value={filters.recordingStatus}
            onChange={(e) =>
              onChangeFilters({
                ...filters,
                recordingStatus: e.target.value as RecordingStatus | 'all',
              })
            }
            className="h-[32px] rounded-[8px] border border-border-subtle bg-page-bg px-2.5 text-[12px] font-medium text-ink-primary outline-none transition-colors hover:border-brand-border-active focus:border-brand-primary"
          >
            <option value="all">Todos os status</option>
            {RECORDING_STATUSES.map((st) => (
              <option key={st.id} value={st.id}>
                {st.label}
              </option>
            ))}
          </select>
        )}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-[32px] items-center gap-1 rounded-[8px] px-2 text-[12px] font-semibold whitespace-nowrap text-brand-primary transition-colors hover:bg-surface-selected"
          >
            <RotateCcw className="h-[12px] w-[12px]" />
            <span>Limpar</span>
          </button>
        )}
      </div>

      {/* Right group: Calendar Toggles (single row on desktop) */}
      {section !== 'stats' && subView !== 'kanban' && (
        <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:flex-nowrap">
          {section === 'publications' && (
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
                'inline-flex h-[32px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors',
                filters.showRecordingsInPublications
                  ? 'border-[#f0d8a8] bg-[#fff0d5] text-[#805018]'
                  : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              <Video className="h-[13px] w-[13px] shrink-0" />
              <span>Mostrar gravações</span>
            </button>
          )}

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
              'inline-flex h-[32px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-semibold whitespace-nowrap transition-colors',
              filters.showHolidays
                ? 'border-[#f0c4da] bg-[#fae6f0] text-[#87345e]'
                : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
            ].join(' ')}
          >
            <Sparkles className="h-[13px] w-[13px] shrink-0" />
            <span>Feriados e datas</span>
          </button>
        </div>
      )}
    </div>
  );
}
