import { useMemo, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import { FilterBar } from './components/FilterBar';
import {
  ItemDrawer,
  defaultKindForSection,
  type DrawerDraft,
} from './components/ItemDrawer';
import { PlannerFooter } from './components/PlannerFooter';
import { PlannerHeader } from './components/PlannerHeader';
import { DayView } from './components/views/DayView';
import { KanbanView } from './components/views/KanbanView';
import { MonthView } from './components/views/MonthView';
import { RecordingKanbanView } from './components/views/RecordingKanbanView';
import { StatsView, type StatsRangeMode } from './components/views/StatsView';
import { WeekView } from './components/views/WeekView';
import { YearView } from './components/views/YearView';
import { usePlannerStore } from './hooks/usePlannerStore';
import type {
  MainSection,
  PlannerEntry,
  PlannerFilters,
  PublicationStatus,
  RecordingStatus,
  SubViewMode,
} from './types/planner';
import {
  createLocalDate,
  formatIsoDate,
  parseIsoDate,
  stepPeriod,
} from './utils/calendar';

const INITIAL_FILTERS: PlannerFilters = {
  clientId: 'all',
  publicationTag: 'all',
  recordingTag: 'all',
  status: 'all',
  recordingStatus: 'all',
  showRecordingsInPublications: false,
  showHolidays: true,
};

function getTodayLocal(): Date {
  const now = new Date();
  return createLocalDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export function App() {
  const [section, setSection] = useState<MainSection>('publications');
  const [subView, setSubView] = useState<SubViewMode>('month');
  const [activeDate, setActiveDate] = useState<Date>(() => getTodayLocal());
  const [selectedDate, setSelectedDate] = useState<Date>(() => getTodayLocal());
  const [kanbanShowAllPeriods, setKanbanShowAllPeriods] = useState<boolean>(false);
  const [statsRangeMode, setStatsRangeMode] = useState<StatsRangeMode>('month');
  const [filters, setFilters] = useState<PlannerFilters>(INITIAL_FILTERS);
  const [drawerDraft, setDrawerDraft] = useState<DrawerDraft | null>(null);

  const {
    publications,
    recordings,
    storageMode,
    syncState,
    syncError,
    reload,
    addPublication,
    updatePublication,
    movePublicationStatus,
    deletePublication,
    duplicatePublication,
    addRecording,
    updateRecording,
    moveRecordingStatus,
    deleteRecording,
    duplicateRecording,
  } = usePlannerStore();

  const handleChangeSection = (nextSection: MainSection) => {
    setSection(nextSection);
  };

  const handlePrevPeriod = () => {
    const stepTarget: SubViewMode =
      section === 'stats'
        ? statsRangeMode === 'year'
          ? 'year'
          : 'month'
        : subView;
    const next = stepPeriod(stepTarget, activeDate, -1);
    setActiveDate(next);
    if (section !== 'stats' && subView === 'day') setSelectedDate(next);
  };

  const handleNextPeriod = () => {
    const stepTarget: SubViewMode =
      section === 'stats'
        ? statsRangeMode === 'year'
          ? 'year'
          : 'month'
        : subView;
    const next = stepPeriod(stepTarget, activeDate, 1);
    setActiveDate(next);
    if (section !== 'stats' && subView === 'day') setSelectedDate(next);
  };

  const handleGoToday = () => {
    const today = getTodayLocal();
    setActiveDate(today);
    setSelectedDate(today);
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
    setActiveDate(date);
  };

  const handleOpenDay = (date: Date) => {
    setSelectedDate(date);
    setActiveDate(date);
    setSubView('day');
  };

  const handleSelectMonthFromYear = (year: number, month: number) => {
    setActiveDate(createLocalDate(year, month, 1));
    setSubView('month');
  };

  const filteredRecordings = useMemo(() => {
    return recordings.filter((rec) => {
      if (filters.clientId !== 'all' && rec.clientId !== filters.clientId) {
        return false;
      }
      if (
        section === 'recordings' &&
        filters.recordingTag !== 'all' &&
        rec.tag !== filters.recordingTag
      ) {
        return false;
      }
      if (
        section === 'recordings' &&
        subView !== 'kanban' &&
        filters.recordingStatus !== 'all' &&
        (rec.status ?? 'planejado') !== filters.recordingStatus
      ) {
        return false;
      }
      return true;
    });
  }, [
    recordings,
    filters.clientId,
    filters.recordingTag,
    filters.recordingStatus,
    section,
    subView,
  ]);

  const filteredPublications = useMemo(() => {
    return publications.filter((pub) => {
      if (filters.clientId !== 'all' && pub.clientId !== filters.clientId) {
        return false;
      }
      if (
        section === 'publications' &&
        filters.publicationTag !== 'all' &&
        pub.tag !== filters.publicationTag
      ) {
        return false;
      }
      if (
        section === 'publications' &&
        subView !== 'kanban' &&
        filters.status !== 'all' &&
        pub.status !== filters.status
      ) {
        return false;
      }
      return true;
    });
  }, [
    publications,
    filters.clientId,
    filters.publicationTag,
    filters.status,
    section,
    subView,
  ]);

  const kanbanPublications = useMemo(() => {
    if (kanbanShowAllPeriods) return filteredPublications;
    const year = activeDate.getFullYear();
    const month = activeDate.getMonth() + 1;
    const prefix = `${year}-${String(month).padStart(2, '0')}-`;
    return filteredPublications.filter((pub) => pub.date.startsWith(prefix));
  }, [filteredPublications, kanbanShowAllPeriods, activeDate]);

  const kanbanRecordings = useMemo(() => {
    if (kanbanShowAllPeriods) return filteredRecordings;
    const year = activeDate.getFullYear();
    const month = activeDate.getMonth() + 1;
    const prefix = `${year}-${String(month).padStart(2, '0')}-`;
    return filteredRecordings.filter((rec) => rec.date.startsWith(prefix));
  }, [filteredRecordings, kanbanShowAllPeriods, activeDate]);

  const calendarRecordings =
    section === 'recordings'
      ? filteredRecordings
      : filters.showRecordingsInPublications
        ? filteredRecordings
        : [];

  const handleCreateNew = () => {
    setDrawerDraft({
      mode: 'create',
      kind: defaultKindForSection(section),
      initialDate: formatIsoDate(selectedDate),
      initialClientId: filters.clientId !== 'all' ? filters.clientId : undefined,
    });
  };

  const handleQuickCreate = (
    isoDate: string,
    time?: string,
    initialTheme?: string,
  ) => {
    const clicked = parseIsoDate(isoDate);
    setSelectedDate(clicked);
    setDrawerDraft({
      mode: 'create',
      kind: defaultKindForSection(section),
      initialDate: isoDate,
      initialTime: time,
      initialClientId: filters.clientId !== 'all' ? filters.clientId : undefined,
      initialTheme,
    });
  };

  const handleCreateWithStatus = (status: PublicationStatus) => {
    setDrawerDraft({
      mode: 'create',
      kind: 'publication',
      initialDate: formatIsoDate(selectedDate),
      initialStatus: status,
      initialClientId: filters.clientId !== 'all' ? filters.clientId : undefined,
    });
  };

  const handleCreateRecordingWithStatus = (status: RecordingStatus) => {
    setDrawerDraft({
      mode: 'create',
      kind: 'recording',
      initialDate: formatIsoDate(selectedDate),
      initialRecordingStatus: status,
      initialClientId: filters.clientId !== 'all' ? filters.clientId : undefined,
    });
  };

  const handleEditEntry = (entry: PlannerEntry) => {
    setDrawerDraft({
      mode: 'edit',
      kind: entry.kind,
      editingEntry: entry,
      initialDate: entry.item.date,
    });
  };

  return (
    <div className="min-h-screen bg-page-bg text-ink-primary">
      {/* Top 5px brand accent bar */}
      <div className="h-[5px] w-full bg-brand-primary" aria-hidden="true" />

      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-[48px]">
        <PlannerHeader
          section={section}
          subView={subView}
          activeDate={activeDate}
          recordingsCount={filteredRecordings.length}
          publicationsCount={filteredPublications.length}
          kanbanShowAllPeriods={kanbanShowAllPeriods}
          statsRangeMode={statsRangeMode}
          onChangeSection={handleChangeSection}
          onChangeSubView={setSubView}
          onPrevPeriod={handlePrevPeriod}
          onNextPeriod={handleNextPeriod}
          onGoToday={handleGoToday}
          onToggleKanbanAllPeriods={setKanbanShowAllPeriods}
          onCreateNew={handleCreateNew}
        />

        <FilterBar
          section={section}
          subView={subView}
          filters={filters}
          onChangeFilters={setFilters}
          onResetFilters={() =>
            setFilters({
              ...INITIAL_FILTERS,
              showRecordingsInPublications: filters.showRecordingsInPublications,
              showHolidays: filters.showHolidays,
            })
          }
        />

        {syncError && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-[#f0c4da] bg-[#fae6f0] px-3.5 py-2 text-[12.5px] font-medium text-[#87345e]"
          >
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-[15px] w-[15px] shrink-0" />
              <span>{syncError}</span>
            </span>
            <button
              type="button"
              onClick={() => void reload()}
              className="inline-flex items-center gap-1 rounded-[7px] bg-white/85 px-2.5 py-1 text-[11.5px] font-semibold text-[#87345e] transition-colors hover:bg-white"
            >
              <RefreshCw className="h-[12px] w-[12px]" />
              Tentar novamente
            </button>
          </div>
        )}

        <main className="mt-[16px]">
          {storageMode === 'loading' ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-[12px] border border-border-subtle bg-surface text-ink-muted">
              <Loader2 className="h-[24px] w-[24px] animate-spin text-brand-primary" />
              <p className="text-[13.5px] font-medium">
                Carregando planejamento...
              </p>
            </div>
          ) : section === 'stats' ? (
            <StatsView
              activeDate={activeDate}
              rangeMode={statsRangeMode}
              publications={filteredPublications}
              recordings={filteredRecordings}
              onChangeRangeMode={setStatsRangeMode}
              onEditPublication={(pub) =>
                handleEditEntry({ kind: 'publication', item: pub })
              }
            />
          ) : (
            <>
              {subView === 'month' && (
                <MonthView
                  section={section}
                  activeDate={activeDate}
                  selectedDate={selectedDate}
                  publications={filteredPublications}
                  recordings={calendarRecordings}
                  showHolidays={filters.showHolidays}
                  onSelectDate={handleSelectDate}
                  onOpenDay={handleOpenDay}
                  onEditEntry={handleEditEntry}
                  onQuickCreate={(iso, theme) =>
                    handleQuickCreate(iso, undefined, theme)
                  }
                />
              )}

              {subView === 'week' && (
                <WeekView
                  section={section}
                  activeDate={activeDate}
                  selectedDate={selectedDate}
                  publications={filteredPublications}
                  recordings={calendarRecordings}
                  showHolidays={filters.showHolidays}
                  onSelectDate={handleSelectDate}
                  onOpenDay={handleOpenDay}
                  onEditEntry={handleEditEntry}
                  onQuickCreate={(iso, theme) =>
                    handleQuickCreate(iso, undefined, theme)
                  }
                />
              )}

              {subView === 'day' && (
                <DayView
                  section={section}
                  activeDate={activeDate}
                  publications={filteredPublications}
                  recordings={calendarRecordings}
                  showHolidays={filters.showHolidays}
                  onEditEntry={handleEditEntry}
                  onQuickCreate={(iso, time, theme) =>
                    handleQuickCreate(iso, time, theme)
                  }
                />
              )}

              {subView === 'year' && (
                <YearView
                  section={section}
                  activeDate={activeDate}
                  publications={filteredPublications}
                  recordings={calendarRecordings}
                  showRecordingsOverlay={filters.showRecordingsInPublications}
                  showHolidays={filters.showHolidays}
                  onSelectMonth={handleSelectMonthFromYear}
                  onSelectDay={handleOpenDay}
                />
              )}

              {section === 'publications' && subView === 'kanban' && (
                <KanbanView
                  publications={kanbanPublications}
                  onMoveStatus={movePublicationStatus}
                  onEditPublication={(pub) =>
                    handleEditEntry({ kind: 'publication', item: pub })
                  }
                  onCreateWithStatus={handleCreateWithStatus}
                />
              )}

              {section === 'recordings' && subView === 'kanban' && (
                <RecordingKanbanView
                  recordings={kanbanRecordings}
                  onMoveStatus={moveRecordingStatus}
                  onEditRecording={(rec) =>
                    handleEditEntry({ kind: 'recording', item: rec })
                  }
                  onCreateWithStatus={handleCreateRecordingWithStatus}
                />
              )}
            </>
          )}
        </main>

        <PlannerFooter
          section={section}
          subView={subView}
          showRecordingsOverlay={filters.showRecordingsInPublications}
          showHolidays={filters.showHolidays}
          storageMode={storageMode}
          syncState={syncState}
        />
      </div>

      <ItemDrawer
        draft={drawerDraft}
        useCloudUpload={storageMode === 'cloud'}
        onClose={() => setDrawerDraft(null)}
        onSavePublication={(data, editingId) => {
          if (editingId) {
            updatePublication(editingId, data);
          } else {
            addPublication(data);
            setSection('publications');
            const createdDate = parseIsoDate(data.date);
            setActiveDate(createdDate);
            setSelectedDate(createdDate);
          }
        }}
        onSaveRecording={(data, editingId) => {
          if (editingId) {
            updateRecording(editingId, data);
          } else {
            addRecording(data);
            setSection('recordings');
            const createdDate = parseIsoDate(data.date);
            setActiveDate(createdDate);
            setSelectedDate(createdDate);
          }
        }}
        onDeletePublication={deletePublication}
        onDeleteRecording={deleteRecording}
        onDuplicatePublication={duplicatePublication}
        onDuplicateRecording={duplicateRecording}
      />
    </div>
  );
}

export default App;
