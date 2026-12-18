import type {
  PlannerEntry,
  PublicationItem,
  RecordingItem,
  SubViewMode,
} from '../types/planner';

export const WEEKDAYS_SHORT = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const;
export const WEEKDAYS_INITIAL = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'] as const;
export const WEEKDAYS_FULL = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo',
] as const;

export const MONTHS_FULL = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

export const MONTHS_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

export const DAY_HOURS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
] as const;

export function createLocalDate(year: number, month: number, day: number): Date {
  return new Date(year, month, day, 12, 0, 0, 0);
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return createLocalDate(y || 2027, (m || 1) - 1, d || 1);
}

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortBrDate(iso: string): string {
  const date = parseIsoDate(iso);
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS_SHORT[date.getMonth()]}`;
}

/** Returns 0 for Monday ... 6 for Sunday */
export function getMondayBasedDay(date: Date): number {
  return (date.getDay() + 6) % 7;
}

export function isWeekend(date: Date): boolean {
  const idx = getMondayBasedDay(date);
  return idx === 5 || idx === 6;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDays(date: Date, amount: number): Date {
  return createLocalDate(date.getFullYear(), date.getMonth(), date.getDate() + amount);
}

export function addMonths(date: Date, amount: number): Date {
  const targetYear = date.getFullYear();
  const targetMonth = date.getMonth() + amount;
  const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
  const day = Math.min(date.getDate(), maxDay);
  return createLocalDate(targetYear, targetMonth, day);
}

export function addYears(date: Date, amount: number): Date {
  const targetYear = date.getFullYear() + amount;
  const maxDay = new Date(targetYear, date.getMonth() + 1, 0).getDate();
  const day = Math.min(date.getDate(), maxDay);
  return createLocalDate(targetYear, date.getMonth(), day);
}

export function getStartOfWeek(date: Date): Date {
  return addDays(date, -getMondayBasedDay(date));
}

export function getWeekDays(anchorDate: Date): Date[] {
  const monday = getStartOfWeek(anchorDate);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export interface MonthGridCell {
  date: Date;
  iso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isWeekend: boolean;
}

export function getMonthGrid(year: number, month: number): MonthGridCell[] {
  const firstOfMonth = createLocalDate(year, month, 1);
  const lastOfMonth = createLocalDate(year, month + 1, 0);
  const leadingDays = getMondayBasedDay(firstOfMonth);
  const totalDaysInMonth = lastOfMonth.getDate();

  const rawCount = leadingDays + totalDaysInMonth;
  const totalCells = Math.ceil(rawCount / 7) * 7;

  const gridStart = addDays(firstOfMonth, -leadingDays);
  return Array.from({ length: totalCells }, (_, i) => {
    const date = addDays(gridStart, i);
    return {
      date,
      iso: formatIsoDate(date),
      dayNumber: date.getDate(),
      inCurrentMonth: date.getMonth() === month && date.getFullYear() === year,
      isWeekend: isWeekend(date),
    };
  });
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function formatPeriodLabel(subView: SubViewMode, activeDate: Date): string {
  const year = activeDate.getFullYear();
  const month = activeDate.getMonth();

  if (subView === 'year') {
    return String(year);
  }

  if (subView === 'month' || subView === 'kanban') {
    return `${MONTHS_FULL[month]} de ${year}`;
  }

  if (subView === 'week') {
    const week = getWeekDays(activeDate);
    const first = week[0];
    const last = week[6];
    if (first.getMonth() === last.getMonth() && first.getFullYear() === last.getFullYear()) {
      return `${first.getDate()} a ${last.getDate()} ${MONTHS_SHORT[last.getMonth()]} ${last.getFullYear()}`;
    }
    if (first.getFullYear() === last.getFullYear()) {
      return `${first.getDate()} ${MONTHS_SHORT[first.getMonth()]} a ${last.getDate()} ${MONTHS_SHORT[last.getMonth()]} ${last.getFullYear()}`;
    }
    return `${first.getDate()} ${MONTHS_SHORT[first.getMonth()]} ${first.getFullYear()} a ${last.getDate()} ${MONTHS_SHORT[last.getMonth()]} ${last.getFullYear()}`;
  }

  const weekday = WEEKDAYS_FULL[getMondayBasedDay(activeDate)];
  return `${weekday}, ${activeDate.getDate()} ${MONTHS_SHORT[month]} ${year}`;
}

export function stepPeriod(subView: SubViewMode, activeDate: Date, direction: -1 | 1): Date {
  switch (subView) {
    case 'day':
      return addDays(activeDate, direction);
    case 'week':
      return addDays(activeDate, direction * 7);
    case 'month':
    case 'kanban':
      return addMonths(activeDate, direction);
    case 'year':
      return addYears(activeDate, direction);
  }
}

export function getEntriesForDate(
  isoDate: string,
  publications: PublicationItem[],
  recordings: RecordingItem[],
): PlannerEntry[] {
  const entries: PlannerEntry[] = [];

  for (const pub of publications) {
    if (pub.date === isoDate) {
      entries.push({ kind: 'publication', item: pub });
    }
  }
  for (const rec of recordings) {
    if (rec.date === isoDate) {
      entries.push({ kind: 'recording', item: rec });
    }
  }

  return entries.sort((a, b) => a.item.time.localeCompare(b.item.time));
}

export function getHourRowKey(time: string): string {
  const hour = Number(time.slice(0, 2));
  if (Number.isNaN(hour)) return '08:00';
  if (hour <= 8) return '08:00';
  if (hour >= 20) return '20:00';
  return `${String(hour).padStart(2, '0')}:00`;
}
