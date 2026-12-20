import { BarChart3, CalendarDays, Kanban, Plus, Video } from 'lucide-react';
import type { MainSection, SubViewMode } from '../types/planner';
import { formatPeriodLabel } from '../utils/calendar';
import type { StatsRangeMode } from './views/StatsView';

interface PlannerHeaderProps {
  section: MainSection;
  subView: SubViewMode;
  activeDate: Date;
  recordingsCount: number;
  publicationsCount: number;
  kanbanShowAllPeriods: boolean;
  statsRangeMode: StatsRangeMode;
  onChangeSection: (section: MainSection) => void;
  onChangeSubView: (subView: SubViewMode) => void;
  onPrevPeriod: () => void;
  onNextPeriod: () => void;
  onGoToday: () => void;
  onToggleKanbanAllPeriods: (showAll: boolean) => void;
  onCreateNew: () => void;
}

const BASE_SUB_TABS: { id: SubViewMode; label: string }[] = [
  { id: 'day', label: 'Dia' },
  { id: 'week', label: 'Semana' },
  { id: 'month', label: 'Mês' },
  { id: 'year', label: 'Ano' },
];

export function PlannerHeader({
  section,
  subView,
  activeDate,
  recordingsCount,
  publicationsCount,
  kanbanShowAllPeriods,
  statsRangeMode,
  onChangeSection,
  onChangeSubView,
  onPrevPeriod,
  onNextPeriod,
  onGoToday,
  onToggleKanbanAllPeriods,
  onCreateNew,
}: PlannerHeaderProps) {
  const isStats = section === 'stats';
  const effectiveLabelView: SubViewMode = isStats
    ? statsRangeMode === 'year'
      ? 'year'
      : 'month'
    : subView;
  const periodLabel = formatPeriodLabel(effectiveLabelView, activeDate);
  const subTabs =
    section === 'publications'
      ? [...BASE_SUB_TABS, { id: 'kanban' as const, label: 'Kanban' }]
      : BASE_SUB_TABS;

  const isKanban = section === 'publications' && subView === 'kanban';
  const hidePeriodArrows =
    (isKanban && kanbanShowAllPeriods) || (isStats && statsRangeMode === 'all');

  return (
    <header className="w-full">
      {/* Row 1: Title, Social Media label, and primary "Criar Novo" button */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-[24px]">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-[26px] sm:text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-ink-primary">
            Planejamento de conteúdo
          </h1>
          <span className="text-[16px] sm:text-[18px] font-semibold text-brand-primary">
            Social Media
          </span>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex h-[40px] items-center gap-2 rounded-[11px] bg-brand-primary px-[18px] text-[14px] font-semibold text-white shadow-[0_2px_8px_rgba(98,61,197,0.22)] transition-all hover:bg-[#5331ae] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          <Plus className="h-[17px] w-[17px] stroke-[2.5]" />
          <span>Criar Novo</span>
        </button>
      </div>

      {/* Row 2: Two Main Tabs — 1st Publicações, 2nd Gravações */}
      <div
        role="tablist"
        aria-label="Abas principais"
        className="mt-[20px] flex items-center gap-6 border-b border-border-subtle"
      >
        <button
          type="button"
          role="tab"
          aria-selected={section === 'publications'}
          onClick={() => onChangeSection('publications')}
          className={[
            'group relative inline-flex items-center gap-2 pb-[12px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary',
            section === 'publications'
              ? 'font-bold text-brand-primary'
              : 'font-medium text-ink-muted hover:text-ink-primary',
          ].join(' ')}
        >
          <CalendarDays className="h-[17px] w-[17px]" />
          <span>Publicações</span>
          <span
            className={[
              'inline-flex h-[20px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
              section === 'publications'
                ? 'bg-surface-selected text-brand-primary'
                : 'bg-track-bg text-ink-muted',
            ].join(' ')}
          >
            {publicationsCount}
          </span>
          {section === 'publications' && (
            <span className="absolute right-0 bottom-[-1px] left-0 h-[2.5px] rounded-full bg-brand-primary" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={section === 'recordings'}
          onClick={() => onChangeSection('recordings')}
          className={[
            'group relative inline-flex items-center gap-2 pb-[12px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary',
            section === 'recordings'
              ? 'font-bold text-brand-primary'
              : 'font-medium text-ink-muted hover:text-ink-primary',
          ].join(' ')}
        >
          <Video className="h-[17px] w-[17px]" />
          <span>Gravações</span>
          <span
            className={[
              'inline-flex h-[20px] min-w-[22px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold',
              section === 'recordings'
                ? 'bg-surface-selected text-brand-primary'
                : 'bg-track-bg text-ink-muted',
            ].join(' ')}
          >
            {recordingsCount}
          </span>
          {section === 'recordings' && (
            <span className="absolute right-0 bottom-[-1px] left-0 h-[2.5px] rounded-full bg-brand-primary" />
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={section === 'stats'}
          onClick={() => onChangeSection('stats')}
          className={[
            'group relative inline-flex items-center gap-2 pb-[12px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-brand-primary',
            section === 'stats'
              ? 'font-bold text-brand-primary'
              : 'font-medium text-ink-muted hover:text-ink-primary',
          ].join(' ')}
        >
          <BarChart3 className="h-[17px] w-[17px]" />
          <span>Estatísticas</span>
          {section === 'stats' && (
            <span className="absolute right-0 bottom-[-1px] left-0 h-[2.5px] rounded-full bg-brand-primary" />
          )}
        </button>
      </div>

      {/* Row 3: Period Controls & Sub-tabs (Dia / Semana / Mês / Ano / Kanban) */}
      <div className="mt-[20px] flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {!hidePeriodArrows && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPrevPeriod}
                aria-label="Período anterior"
                className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[12px] border border-border-subtle bg-surface text-[24px] font-medium leading-none text-brand-primary transition-colors hover:border-brand-border-active hover:bg-surface-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span className="-mt-[2px] select-none">‹</span>
              </button>
              <button
                type="button"
                onClick={onNextPeriod}
                aria-label="Próximo período"
                className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[12px] border border-border-subtle bg-surface text-[24px] font-medium leading-none text-brand-primary transition-colors hover:border-brand-border-active hover:bg-surface-selected focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                <span className="-mt-[2px] select-none">›</span>
              </button>
              <button
                type="button"
                onClick={onGoToday}
                className="inline-flex h-[40px] items-center justify-center rounded-[12px] border border-border-subtle bg-surface px-3 text-[13px] font-semibold text-ink-muted transition-colors hover:border-brand-border-active hover:bg-surface-selected hover:text-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
              >
                Hoje
              </button>
            </div>
          )}

          <h2 className="ml-[6px] text-[22px] sm:text-[26px] font-bold leading-[1.2] tracking-[-0.015em] text-ink-primary">
            {(isKanban && kanbanShowAllPeriods) || (isStats && statsRangeMode === 'all')
              ? 'Todos os períodos'
              : periodLabel}
          </h2>

          {isKanban && (
            <div className="ml-2 inline-flex rounded-[9px] bg-track-bg p-[3px] text-[12px]">
              <button
                type="button"
                onClick={() => onToggleKanbanAllPeriods(false)}
                className={[
                  'rounded-[7px] px-2.5 py-1 transition-all',
                  !kanbanShowAllPeriods
                    ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                    : 'font-medium text-ink-muted hover:text-ink-primary',
                ].join(' ')}
              >
                Mês atual
              </button>
              <button
                type="button"
                onClick={() => onToggleKanbanAllPeriods(true)}
                className={[
                  'rounded-[7px] px-2.5 py-1 transition-all',
                  kanbanShowAllPeriods
                    ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                    : 'font-medium text-ink-muted hover:text-ink-primary',
                ].join(' ')}
              >
                Todos
              </button>
            </div>
          )}
        </div>

        {/* Sub-tabs Segmented Control (hidden in Estatísticas) */}
        {!isStats && (
          <nav
            aria-label="Subabas de visualização"
            className="inline-flex max-w-full overflow-x-auto rounded-[11px] bg-track-bg p-[4px]"
          >
            <div className="inline-flex items-center gap-[2px]">
              {subTabs.map((tab) => {
                const isActive = subView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onChangeSubView(tab.id)}
                    className={[
                      'inline-flex h-[36px] shrink-0 items-center justify-center gap-1.5 rounded-[8px] px-4 text-[14px] transition-all focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-primary',
                      tab.id === 'kanban' ? 'min-w-[104px]' : 'min-w-[82px]',
                      isActive
                        ? 'border border-border-subtle bg-surface font-bold text-brand-primary shadow-[0_1px_2px_rgba(36,28,56,0.04)]'
                        : 'border border-transparent font-medium text-ink-muted hover:text-ink-primary',
                    ].join(' ')}
                  >
                    {tab.id === 'kanban' && <Kanban className="h-[14px] w-[14px]" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
