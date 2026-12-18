import type { HolidayScope, SpecialDateItem, SpecialDateKind } from '../types/planner';
import { addDays, createLocalDate, formatIsoDate } from '../utils/calendar';

export const SPECIAL_DATE_STYLES: Record<
  SpecialDateKind,
  { label: string; bg: string; fg: string; border: string; dot: string }
> = {
  holiday: {
    label: 'Feriado',
    bg: '#fae6f0',
    fg: '#87345e',
    border: '#f0c4da',
    dot: '#b5467e',
  },
  commemorative: {
    label: 'Data comemorativa',
    bg: '#f4effb',
    fg: '#6040a8',
    border: '#ded2f6',
    dot: '#7d5cc6',
  },
};

const SCOPE_LABELS: Record<HolidayScope, string> = {
  BR: 'Nacional',
  DF: 'Brasília · DF',
  GO: 'Goiás · GO',
};

/**
 * Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for Easter Sunday.
 */
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return createLocalDate(year, month - 1, day);
}

/**
 * Returns the Nth occurrence of a weekday (0 = Sun ... 6 = Sat) in a month (0-indexed).
 */
function getNthWeekdayOfMonth(
  year: number,
  month: number,
  weekday: number,
  nth: number,
): Date {
  const first = createLocalDate(year, month, 1);
  const offset = (weekday - first.getDay() + 7) % 7;
  return createLocalDate(year, month, 1 + offset + (nth - 1) * 7);
}

function makeItem(
  date: Date,
  name: string,
  scope: HolidayScope,
  kind: SpecialDateKind,
  shortName?: string,
): SpecialDateItem {
  const iso = formatIsoDate(date);
  return {
    id: `${iso}-${scope}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    date: iso,
    name,
    shortName,
    scope,
    scopeLabel: SCOPE_LABELS[scope],
    kind,
  };
}

const yearCache = new Map<number, Map<string, SpecialDateItem[]>>();

/**
 * Computes all national (BR), Brasília (DF), and Goiás (GO) holidays and
 * key Social Media commemorative dates for a given year.
 */
export function getSpecialDatesForYear(year: number): Map<string, SpecialDateItem[]> {
  const cached = yearCache.get(year);
  if (cached) return cached;

  const easter = getEasterDate(year);
  const carnivalMonday = addDays(easter, -48);
  const carnivalTuesday = addDays(easter, -47);
  const ashWednesday = addDays(easter, -46);
  const goodFriday = addDays(easter, -2);
  const corpusChristi = addDays(easter, 60);
  const mothersDay = getNthWeekdayOfMonth(year, 4, 0, 2); // 2nd Sunday of May
  const fathersDay = getNthWeekdayOfMonth(year, 7, 0, 2); // 2nd Sunday of August
  const thanksgiving = getNthWeekdayOfMonth(year, 10, 4, 4); // 4th Thursday of Nov
  const blackFriday = addDays(thanksgiving, 1);

  const all: SpecialDateItem[] = [
    // === FERIADOS NACIONAIS (BR) ===
    makeItem(createLocalDate(year, 0, 1), 'Confraternização Universal', 'BR', 'holiday', 'Ano Novo'),
    makeItem(carnivalMonday, 'Carnaval (Ponto Facultativo)', 'BR', 'holiday', 'Carnaval'),
    makeItem(carnivalTuesday, 'Carnaval', 'BR', 'holiday', 'Carnaval'),
    makeItem(ashWednesday, 'Quarta-feira de Cinzas', 'BR', 'commemorative', 'Cinzas'),
    makeItem(goodFriday, 'Sexta-Feira Santa', 'BR', 'holiday', 'Sexta-Feira Santa'),
    makeItem(easter, 'Domingo de Páscoa', 'BR', 'commemorative', 'Páscoa'),
    makeItem(createLocalDate(year, 3, 21), 'Tiradentes', 'BR', 'holiday', 'Tiradentes'),
    makeItem(createLocalDate(year, 4, 1), 'Dia do Trabalho', 'BR', 'holiday', 'Dia do Trabalho'),
    makeItem(corpusChristi, 'Corpus Christi', 'BR', 'holiday', 'Corpus Christi'),
    makeItem(createLocalDate(year, 8, 7), 'Independência do Brasil', 'BR', 'holiday', 'Independência'),
    makeItem(createLocalDate(year, 9, 12), 'Nossa Senhora Aparecida', 'BR', 'holiday', 'N. Sra. Aparecida'),
    makeItem(createLocalDate(year, 10, 2), 'Finados', 'BR', 'holiday', 'Finados'),
    makeItem(createLocalDate(year, 10, 15), 'Proclamação da República', 'BR', 'holiday', 'Procl. da República'),
    makeItem(createLocalDate(year, 10, 20), 'Dia da Consciência Negra', 'BR', 'holiday', 'Consciência Negra'),
    makeItem(createLocalDate(year, 11, 25), 'Natal', 'BR', 'holiday', 'Natal'),

    // === FERIADOS DE BRASÍLIA / DF ===
    makeItem(createLocalDate(year, 3, 21), 'Aniversário de Brasília', 'DF', 'holiday', 'Aniv. de Brasília'),
    makeItem(createLocalDate(year, 10, 30), 'Dia do Evangélico (DF)', 'DF', 'holiday', 'Dia do Evangélico'),

    // === FERIADOS E DATAS DE GOIÁS / GO ===
    makeItem(createLocalDate(year, 4, 11), 'Aniversário de Aparecida de Goiânia', 'GO', 'holiday', 'Aniv. Aparecida'),
    makeItem(createLocalDate(year, 4, 24), 'Nossa Senhora Auxiliadora (Goiânia)', 'GO', 'holiday', 'N. Sra. Auxiliadora'),
    makeItem(createLocalDate(year, 6, 26), 'Fundação de Goiás', 'GO', 'commemorative', 'Fundação de Goiás'),
    makeItem(createLocalDate(year, 9, 24), 'Aniversário de Goiânia', 'GO', 'holiday', 'Aniv. de Goiânia'),
    makeItem(createLocalDate(year, 9, 28), 'Dia do Servidor Público', 'GO', 'commemorative', 'Servidor Público'),

    // === DATAS COMEMORATIVAS NACIONAIS (SOCIAL MEDIA) ===
    makeItem(createLocalDate(year, 2, 8), 'Dia Internacional da Mulher', 'BR', 'commemorative', 'Dia da Mulher'),
    makeItem(createLocalDate(year, 2, 15), 'Dia do Consumidor', 'BR', 'commemorative', 'Dia do Consumidor'),
    makeItem(mothersDay, 'Dia das Mães', 'BR', 'commemorative', 'Dia das Mães'),
    makeItem(createLocalDate(year, 5, 12), 'Dia dos Namorados', 'BR', 'commemorative', 'Dia dos Namorados'),
    makeItem(createLocalDate(year, 5, 24), 'Dia de São João', 'BR', 'commemorative', 'São João'),
    makeItem(createLocalDate(year, 6, 25), 'Dia do Motorista', 'BR', 'commemorative', 'Dia do Motorista'),
    makeItem(fathersDay, 'Dia dos Pais', 'BR', 'commemorative', 'Dia dos Pais'),
    makeItem(createLocalDate(year, 8, 15), 'Dia do Cliente', 'BR', 'commemorative', 'Dia do Cliente'),
    makeItem(createLocalDate(year, 8, 25), 'Dia Nacional do Trânsito', 'BR', 'commemorative', 'Dia do Trânsito'),
    makeItem(createLocalDate(year, 9, 12), 'Dia das Crianças', 'BR', 'commemorative', 'Dia das Crianças'),
    makeItem(createLocalDate(year, 9, 15), 'Dia do Professor', 'BR', 'commemorative', 'Dia do Professor'),
    makeItem(createLocalDate(year, 9, 31), 'Halloween', 'BR', 'commemorative', 'Halloween'),
    makeItem(blackFriday, 'Black Friday', 'BR', 'commemorative', 'Black Friday'),
    makeItem(createLocalDate(year, 11, 24), 'Véspera de Natal', 'BR', 'commemorative', 'Véspera de Natal'),
    makeItem(createLocalDate(year, 11, 31), 'Véspera de Ano Novo', 'BR', 'commemorative', 'Réveillon'),
  ];

  const byDate = new Map<string, SpecialDateItem[]>();
  for (const item of all) {
    const list = byDate.get(item.date) ?? [];
    list.push(item);
    byDate.set(item.date, list);
  }

  // Sort each day so holidays appear before commemorative dates, and BR -> DF -> GO
  const scopeOrder: Record<HolidayScope, number> = { BR: 0, DF: 1, GO: 2 };
  for (const list of byDate.values()) {
    list.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'holiday' ? -1 : 1;
      return scopeOrder[a.scope] - scopeOrder[b.scope];
    });
  }

  yearCache.set(year, byDate);
  return byDate;
}

export function getSpecialDatesForIso(isoDate: string): SpecialDateItem[] {
  const year = Number(isoDate.slice(0, 4));
  if (Number.isNaN(year)) return [];
  return getSpecialDatesForYear(year).get(isoDate) ?? [];
}
