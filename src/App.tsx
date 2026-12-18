import { useMemo, useState } from 'react';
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
import { WeekView } from './components/views/WeekView';
import { YearView } from './components/views/YearView';
import { DEFAULT_SELECTED_DATE } from './data/mockSchedule';
import { usePlannerStore } from './hooks/usePlannerStore';
import type {
  MainSection,
  PlannerEntry,
  PlannerFilters,
  PublicationStatus,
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
  showRecordingsInPublications: false,
  showHolidays: true,
};

export function App() {
  const initialDate = createLocalDate(
    DEFAULT_SELECTED_DATE.year,
    DEFAULT_SELECTED_DATE.month,
    DEFAULT_SELECTED_DATE.day,
  );

  // 1st Main Tab: Publicações (default) | 2nd Main Tab: Gravações
  const [section, setSection] = useState<MainSection>('publications');
  const [subView, setSubView] = useState<SubViewMode>('month');
  const [activeDate, setActiveDate] = useState<Date>(initialDate);
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [kanbanShowAllPeriods, setKanbanShowAllPeriods] = useState<boolean>(false);
  const [filters, setFilters] = useState<PlannerFilters>(INITIAL_FILTERS);
  const [drawerDraft, setDrawerDraft] = useState<DrawerDraft | null>(null);

  const {
    publications,
    recordings,
    addPublication,
    updatePublication,
    movePublicationStatus,
    deletePublication,
    duplicatePublication,
    addRecording,
    updateRecording,
    deleteRecording,
    duplicateRecording,
  } = usePlannerStore();

  const handleChangeSection = (nextSection: MainSection) => {
    setSection(nextSection);
    if (nextSection === 'recordings' && subView === 'kanban') {
      setSubView('month');
    }
  };

  const handlePrevPeriod = () => {
    const next = stepPeriod(subView, activeDate, -1);
    setActiveDate(next);
    if (subView === 'day') setSelectedDate(next);
  };

  const handleNextPeriod = () => {
    const next = stepPeriod(subView, activeDate, 1);
    setActiveDate(next);
    if (subView === 'day') setSelectedDate(next);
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

  // Filtered recordings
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
      return true;
    });
  }, [recordings, filters.clientId, filters.recordingTag, section]);

  // Filtered publications
  const filteredPublications = useMemo(() => {
    return publications.filter((pub) => {
      if (filters.clientId !== 'all' && pub.clientId !== filters.clientId) {
        return false;
      }
      if (filters.publicationTag !== 'all' && pub.tag !== filters.publicationTag) {
        return false;
      }
      if (subView !== 'kanban' && filters.status !== 'all' && pub.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [
    publications,
    filters.clientId,
    filters.publicationTag,
    filters.status,
    subView,
  ]);

  // Kanban items optionally scoped to the active month
  const kanbanPublications = useMemo(() => {
    if (kanbanShowAllPeriods) return filteredPublications;
    const year = activeDate.getFullYear();
    const month = activeDate.getMonth() + 1;
    const prefix = `${year}-${String(month).padStart(2, '0')}-`;
    return filteredPublications.filter((pub) => pub.date.startsWith(prefix));
  }, [filteredPublications, kanbanShowAllPeriods, activeDate]);

  // Which recordings appear in the current calendar view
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
          onChangeSection={handleChangeSection}
          onChangeSubView={setSubView}
          onPrevPeriod={handlePrevPeriod}
          onNextPeriod={handleNextPeriod}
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

        <main className="mt-[16px]">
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
              onQuickCreate={(iso, theme) => handleQuickCreate(iso, undefined, theme)}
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
              onQuickCreate={(iso, theme) => handleQuickCreate(iso, undefined, theme)}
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
        </main>

        <PlannerFooter
          section={section}
          subView={subView}
          showRecordingsOverlay={filters.showRecordingsInPublications}
          showHolidays={filters.showHolidays}
        />
      </div>

      <ItemDrawer
        draft={drawerDraft}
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
