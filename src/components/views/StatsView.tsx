import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CLIENTS,
  CLIENTS_BY_ID,
  PUBLICATION_STATUSES,
  PUBLICATION_TAGS,
  STATUS_BY_ID,
} from '../../data/plannerConfig';
import type {
  PublicationItem,
  RecordingItem,
} from '../../types/planner';
import {
  MONTHS_FULL,
  MONTHS_SHORT,
  addMonths,
  createLocalDate,
  formatShortBrDate,
} from '../../utils/calendar';

export type StatsRangeMode = 'month' | 'year' | 'all';

interface StatsViewProps {
  activeDate: Date;
  rangeMode: StatsRangeMode;
  publications: PublicationItem[];
  recordings: RecordingItem[];
  onChangeRangeMode: (mode: StatsRangeMode) => void;
  onEditPublication: (item: PublicationItem) => void;
}

type MonthlyChartMode = 'progress' | 'mix';
type ListFilterMode = 'pending' | 'notes' | 'published';

function getMonthKey(iso: string): string {
  return iso.slice(0, 7); // YYYY-MM
}

function getArtsCount(pub: PublicationItem): number {
  return typeof pub.artsCount === 'number' && pub.artsCount > 0 ? pub.artsCount : 1;
}

export function StatsView({
  activeDate,
  rangeMode,
  publications,
  recordings,
  onChangeRangeMode,
  onEditPublication,
}: StatsViewProps) {
  const [monthlyChartMode, setMonthlyChartMode] = useState<MonthlyChartMode>('mix');
  const [listFilter, setListFilter] = useState<ListFilterMode>('pending');

  const activeYear = activeDate.getFullYear();
  const activeMonth = activeDate.getMonth();
  const activeMonthPrefix = `${activeYear}-${String(activeMonth + 1).padStart(2, '0')}`;
  const activeYearPrefix = `${activeYear}-`;

  // Period-scoped publications & recordings
  const scopedPublications = useMemo(() => {
    if (rangeMode === 'all') return publications;
    if (rangeMode === 'year') {
      return publications.filter((p) => p.date.startsWith(activeYearPrefix));
    }
    return publications.filter((p) => p.date.startsWith(activeMonthPrefix));
  }, [publications, rangeMode, activeMonthPrefix, activeYearPrefix]);

  const scopedRecordings = useMemo(() => {
    if (rangeMode === 'all') return recordings;
    if (rangeMode === 'year') {
      return recordings.filter((r) => r.date.startsWith(activeYearPrefix));
    }
    return recordings.filter((r) => r.date.startsWith(activeMonthPrefix));
  }, [recordings, rangeMode, activeMonthPrefix, activeYearPrefix]);

  // Core KPI metrics (matching & expanding the spreadsheet summary)
  const kpis = useMemo(() => {
    let feedPosts = 0;
    let feedArts = 0;
    let storiesSeqs = 0;
    let storiesScreens = 0;
    let publishedCount = 0;
    let pendingCount = 0;
    let withPendingNotes = 0;

    for (const pub of scopedPublications) {
      const arts = getArtsCount(pub);
      if (pub.tag === 'Stories') {
        storiesSeqs += 1;
        storiesScreens += arts;
      } else {
        feedPosts += 1;
        feedArts += arts;
      }
      if (pub.status === 'publicado') {
        publishedCount += 1;
      } else {
        pendingCount += 1;
      }
      if (pub.pendingNotes && pub.pendingNotes.trim().length > 0 && pub.status !== 'publicado') {
        withPendingNotes += 1;
      }
    }

    const totalPublications = scopedPublications.length;
    const totalArts = feedArts + storiesScreens;
    const completionPct =
      totalPublications > 0 ? Math.round((publishedCount / totalPublications) * 100) : 0;

    const recTrafego = scopedRecordings.filter((r) => r.tag === 'Tráfego').length;
    const recConteudo = scopedRecordings.filter((r) => r.tag === 'Conteúdo').length;

    return {
      feedPosts,
      feedArts,
      storiesSeqs,
      storiesScreens,
      totalPublications,
      totalArts,
      publishedCount,
      pendingCount,
      withPendingNotes,
      completionPct,
      totalRecordings: scopedRecordings.length,
      recTrafego,
      recConteudo,
    };
  }, [scopedPublications, scopedRecordings]);

  // Previous months comparison:
  // - In 'month' mode: trailing 6 months ending at activeDate (to inspect previous months!)
  // - In 'year' or 'all' mode: all 12 months of activeYear
  const monthlySeries = useMemo(() => {
    const months: { key: string; label: string; fullLabel: string }[] = [];
    if (rangeMode === 'month') {
      const anchor = createLocalDate(activeYear, activeMonth, 1);
      for (let offset = -5; offset <= 0; offset += 1) {
        const d = addMonths(anchor, offset);
        const y = d.getFullYear();
        const m = d.getMonth();
        const key = `${y}-${String(m + 1).padStart(2, '0')}`;
        months.push({
          key,
          label: `${MONTHS_SHORT[m]}/${String(y).slice(2)}`,
          fullLabel: `${MONTHS_FULL[m]} de ${y}`,
        });
      }
    } else {
      for (let m = 0; m < 12; m += 1) {
        const key = `${activeYear}-${String(m + 1).padStart(2, '0')}`;
        months.push({
          key,
          label: MONTHS_SHORT[m],
          fullLabel: `${MONTHS_FULL[m]} de ${activeYear}`,
        });
      }
    }

    const map = new Map(
      months.map((item) => [
        item.key,
        {
          ...item,
          feed: 0,
          stories: 0,
          gravacoes: 0,
          publicados: 0,
          pendentes: 0,
          artes: 0,
        },
      ]),
    );

    for (const pub of publications) {
      const bucket = map.get(getMonthKey(pub.date));
      if (!bucket) continue;
      if (pub.tag === 'Stories') bucket.stories += 1;
      else bucket.feed += 1;

      if (pub.status === 'publicado') bucket.publicados += 1;
      else bucket.pendentes += 1;

      bucket.artes += getArtsCount(pub);
    }

    for (const rec of recordings) {
      const bucket = map.get(getMonthKey(rec.date));
      if (!bucket) continue;
      bucket.gravacoes += 1;
    }

    return Array.from(map.values());
  }, [publications, recordings, rangeMode, activeYear, activeMonth]);

  // Status breakdown for Donut chart
  const statusSeries = useMemo(() => {
    const counts = new Map<string, number>();
    for (const st of PUBLICATION_STATUSES) counts.set(st.id, 0);
    for (const pub of scopedPublications) {
      counts.set(pub.status, (counts.get(pub.status) ?? 0) + 1);
    }
    return PUBLICATION_STATUSES.map((st) => ({
      id: st.id,
      name: st.label,
      value: counts.get(st.id) ?? 0,
      color: st.dot,
      bg: st.bg,
      fg: st.fg,
    }));
  }, [scopedPublications]);

  const nonZeroStatusSeries = useMemo(
    () => statusSeries.filter((s) => s.value > 0),
    [statusSeries],
  );

  // Format / Tag breakdown (count + total arts/screens)
  const formatSeries = useMemo(() => {
    return PUBLICATION_TAGS.map((tag) => {
      const matching = scopedPublications.filter((p) => p.tag === tag);
      const arts = matching.reduce((sum, p) => sum + getArtsCount(p), 0);
      return {
        name: tag,
        publicacoes: matching.length,
        artes: arts,
      };
    });
  }, [scopedPublications]);

  // Client comparison breakdown
  const clientBreakdown = useMemo(() => {
    return CLIENTS.map((client) => {
      const pubs = scopedPublications.filter((p) => p.clientId === client.id);
      const recs = scopedRecordings.filter((r) => r.clientId === client.id);
      const done = pubs.filter((p) => p.status === 'publicado').length;
      const pending = pubs.length - done;
      const arts = pubs.reduce((sum, p) => sum + getArtsCount(p), 0);
      const pct = pubs.length > 0 ? Math.round((done / pubs.length) * 100) : 0;
      return {
        client,
        totalPubs: pubs.length,
        done,
        pending,
        arts,
        totalRecs: recs.length,
        pct,
      };
    });
  }, [scopedPublications, scopedRecordings]);

  // Actionable item list (Pending / With Notes / Published)
  const visibleItems = useMemo(() => {
    const sorted = [...scopedPublications].sort((a, b) =>
      a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date),
    );
    if (listFilter === 'published') {
      return sorted.filter((p) => p.status === 'publicado');
    }
    if (listFilter === 'notes') {
      return sorted.filter(
        (p) => p.status !== 'publicado' && Boolean(p.pendingNotes?.trim()),
      );
    }
    return sorted.filter((p) => p.status !== 'publicado');
  }, [scopedPublications, listFilter]);

  const periodCaption =
    rangeMode === 'all'
      ? 'Todo o histórico registrado'
      : rangeMode === 'year'
        ? `Consolidado anual de ${activeYear}`
        : `${MONTHS_FULL[activeMonth]} de ${activeYear}`;

  return (
    <section aria-label="Estatísticas do planejamento" className="space-y-[18px]">
      {/* Scope Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-border-subtle bg-surface px-[18px] py-[12px]">
        <div>
          <h3 className="text-[15px] font-bold text-ink-primary">
            Visão analítica · {periodCaption}
          </h3>
          <p className="text-[12px] text-ink-muted">
            Acompanhe volume de feed, artes, stories, gravações, evolução de meses anteriores e pendências.
          </p>
        </div>

        <div className="inline-flex rounded-[10px] bg-track-bg p-[3px] text-[12.5px]">
          {(
            [
              { id: 'month', label: 'Mês selecionado' },
              { id: 'year', label: `Ano ${activeYear}` },
              { id: 'all', label: 'Todo período' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChangeRangeMode(opt.id)}
              className={[
                'rounded-[8px] px-3 py-1.5 transition-all',
                rangeMode === opt.id
                  ? 'border border-border-subtle bg-surface font-bold text-brand-primary shadow-xs'
                  : 'font-medium text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 gap-[10px] sm:gap-[14px] lg:grid-cols-5">
        <div className="rounded-[12px] border border-border-subtle bg-surface p-[16px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink-muted">
              Publicações de Feed
            </span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-instagram-bg text-instagram-fg">
              <Layers className="h-[15px] w-[15px]" />
            </span>
          </div>
          <p className="mt-2 text-[28px] font-bold leading-none text-ink-primary">
            {kpis.feedPosts}
          </p>
          <p className="mt-1.5 text-[11.5px] font-medium text-ink-muted">
            <strong className="font-semibold text-instagram-fg">{kpis.feedArts}</strong>{' '}
            {kpis.feedArts === 1 ? 'arte de feed' : 'artes de feed'}
          </p>
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-surface p-[16px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink-muted">
              Sequências de Stories
            </span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-stories-bg text-stories-fg">
              <Sparkles className="h-[15px] w-[15px]" />
            </span>
          </div>
          <p className="mt-2 text-[28px] font-bold leading-none text-ink-primary">
            {kpis.storiesSeqs}
          </p>
          <p className="mt-1.5 text-[11.5px] font-medium text-ink-muted">
            <strong className="font-semibold text-stories-fg">{kpis.storiesScreens}</strong>{' '}
            {kpis.storiesScreens === 1 ? 'tela de stories' : 'telas de stories'}
          </p>
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-surface p-[16px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink-muted">
              Já Publicado
            </span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[#e2f5ed] text-[#17604f]">
              <CheckCircle2 className="h-[15px] w-[15px]" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-[28px] font-bold leading-none text-ink-primary">
              {kpis.publishedCount}
            </p>
            <span className="rounded-full bg-[#e2f5ed] px-2 py-0.5 text-[11px] font-bold text-[#17604f]">
              {kpis.completionPct}%
            </span>
          </div>
          <div className="mt-2.5 h-[5px] w-full overflow-hidden rounded-full bg-track-bg">
            <div
              className="h-full rounded-full bg-[#1f8a70] transition-all duration-300"
              style={{ width: `${kpis.completionPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-[12px] border border-border-subtle bg-surface p-[16px]">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink-muted">
              Pendentes / Em Fluxo
            </span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-[#fff0d5] text-[#805018]">
              <Clock className="h-[15px] w-[15px]" />
            </span>
          </div>
          <p className="mt-2 text-[28px] font-bold leading-none text-ink-primary">
            {kpis.pendingCount}
          </p>
          <p className="mt-1.5 text-[11.5px] font-medium text-ink-muted">
            {kpis.withPendingNotes > 0 ? (
              <>
                <strong className="font-semibold text-[#805018]">
                  {kpis.withPendingNotes}
                </strong>{' '}
                com pendências anotadas
              </>
            ) : (
              'Sem pendências anotadas'
            )}
          </p>
        </div>

        <div className="col-span-2 rounded-[12px] border border-border-subtle bg-surface p-[16px] lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold text-ink-muted">
              Gravações
            </span>
            <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[8px] bg-facebook-bg text-facebook-fg">
              <Video className="h-[15px] w-[15px]" />
            </span>
          </div>
          <p className="mt-2 text-[28px] font-bold leading-none text-ink-primary">
            {kpis.totalRecordings}
          </p>
          <p className="mt-1.5 text-[11.5px] font-medium text-ink-muted">
            {kpis.recTrafego} Tráfego · {kpis.recConteudo} Conteúdo
          </p>
        </div>
      </div>

      {/* Charts Row 1: Monthly Evolution + Status Donut */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-12">
        {/* Monthly Evolution BarChart */}
        <article className="rounded-[12px] border border-border-subtle bg-surface p-[20px] lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[15px] font-bold text-ink-primary">
                {rangeMode === 'month'
                  ? 'Evolução dos últimos 6 meses'
                  : `Evolução mensal de ${activeYear}`}
              </h4>
              <p className="text-[12px] text-ink-muted">
                Compare o ritmo entre meses anteriores e o mês selecionado
              </p>
            </div>

            <div className="inline-flex rounded-[9px] bg-track-bg p-[3px] text-[11.5px]">
              <button
                type="button"
                onClick={() => setMonthlyChartMode('mix')}
                className={[
                  'rounded-[7px] px-2.5 py-1 transition-all',
                  monthlyChartMode === 'mix'
                    ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                    : 'font-medium text-ink-muted hover:text-ink-primary',
                ].join(' ')}
              >
                Feed · Stories · Gravações
              </button>
              <button
                type="button"
                onClick={() => setMonthlyChartMode('progress')}
                className={[
                  'rounded-[7px] px-2.5 py-1 transition-all',
                  monthlyChartMode === 'progress'
                    ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                    : 'font-medium text-ink-muted hover:text-ink-primary',
                ].join(' ')}
              >
                Publicado × Pendente
              </button>
            </div>
          </div>

          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlySeries}
                margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e0ee" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#60576f', fontSize: 11, fontWeight: 500 }}
                  axisLine={{ stroke: '#e6e0ee' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#60576f', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f6effd' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e6e0ee',
                    fontSize: 12,
                    boxShadow: '0 6px 20px rgba(36,28,56,0.08)',
                  }}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload as { fullLabel?: string } | undefined)?.fullLabel ?? ''
                  }
                />

                {monthlyChartMode === 'mix' ? (
                  <>
                    <Bar
                      dataKey="feed"
                      name="Feed"
                      fill="#623dc5"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={26}
                    />
                    <Bar
                      dataKey="stories"
                      name="Stories"
                      fill="#d26c9e"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={26}
                    />
                    <Bar
                      dataKey="gravacoes"
                      name="Gravações"
                      fill="#d4933b"
                      radius={[5, 5, 0, 0]}
                      maxBarSize={26}
                    />
                  </>
                ) : (
                  <>
                    <Bar
                      dataKey="publicados"
                      name="Publicado"
                      stackId="status"
                      fill="#1f8a70"
                      radius={[0, 0, 0, 0]}
                      maxBarSize={32}
                    />
                    <Bar
                      dataKey="pendentes"
                      name="Pendente"
                      stackId="status"
                      fill="#bca7ec"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={32}
                    />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-5 text-[11.5px] font-medium text-ink-muted">
            {monthlyChartMode === 'mix' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#623dc5]" />
                  Feed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#d26c9e]" />
                  Stories
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#d4933b]" />
                  Gravações
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#1f8a70]" />
                  Publicado
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-[8px] w-[8px] rounded-full bg-[#bca7ec]" />
                  Pendente / Em produção
                </span>
              </>
            )}
          </div>
        </article>

        {/* Status Donut Chart */}
        <article className="flex flex-col justify-between rounded-[12px] border border-border-subtle bg-surface p-[20px] lg:col-span-5">
          <div>
            <h4 className="text-[15px] font-bold text-ink-primary">
              Status do Kanban
            </h4>
            <p className="text-[12px] text-ink-muted">
              Distribuição entre etapas do fluxo editorial
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
            <div className="relative h-[200px] w-full">
              {nonZeroStatusSeries.length === 0 ? (
                <div className="flex h-full items-center justify-center rounded-full border border-dashed border-border-subtle text-[12px] text-ink-muted">
                  Sem dados no período
                </div>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={nonZeroStatusSeries}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={56}
                        outerRadius={82}
                        paddingAngle={2}
                        strokeWidth={0}
                      >
                        {nonZeroStatusSeries.map((entry) => (
                          <Cell key={entry.id} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: 10,
                          border: '1px solid #e6e0ee',
                          fontSize: 12,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[24px] font-bold leading-none text-ink-primary">
                      {kpis.completionPct}%
                    </span>
                    <span className="mt-1 text-[10.5px] font-semibold text-ink-muted">
                      publicado
                    </span>
                  </div>
                </>
              )}
            </div>

            <ul className="space-y-2">
              {statusSeries.map((st) => {
                const pct =
                  kpis.totalPublications > 0
                    ? Math.round((st.value / kpis.totalPublications) * 100)
                    : 0;
                return (
                  <li
                    key={st.id}
                    className="flex items-center justify-between gap-2 text-[12px]"
                  >
                    <span className="inline-flex items-center gap-2 font-medium text-ink-primary">
                      <span
                        className="h-[8px] w-[8px] shrink-0 rounded-full"
                        style={{ backgroundColor: st.color }}
                      />
                      {st.name}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink-muted">
                      <strong className="text-ink-primary">{st.value}</strong>
                      <span className="w-[32px] text-right text-[11px]">({pct}%)</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-4 rounded-[9px] bg-page-bg px-3 py-2 text-[11.5px] font-medium text-ink-muted">
            Total no período:{' '}
            <strong className="text-ink-primary">{kpis.totalPublications}</strong>{' '}
            publicações somando{' '}
            <strong className="text-brand-primary">{kpis.totalArts}</strong> artes/telas.
          </div>
        </article>
      </div>

      {/* Charts Row 2: Formats & Arts + Clients Breakdown */}
      <div className="grid grid-cols-1 gap-[18px] lg:grid-cols-2">
        {/* Formats & Arts Volume */}
        <article className="rounded-[12px] border border-border-subtle bg-surface p-[20px]">
          <div className="mb-4">
            <h4 className="text-[15px] font-bold text-ink-primary">
              Formatos e volume de artes / telas
            </h4>
            <p className="text-[12px] text-ink-muted">
              Quantidade de publicações e peças visuais por tag de conteúdo
            </p>
          </div>

          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={formatSeries}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 6, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e6e0ee" horizontal={false} />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: '#60576f', fontSize: 11 }}
                  axisLine={{ stroke: '#e6e0ee' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={80}
                  tick={{ fill: '#241c38', fontSize: 12, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#f6effd' }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e6e0ee',
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="publicacoes"
                  name="Publicações"
                  fill="#623dc5"
                  radius={[0, 5, 5, 0]}
                  barSize={12}
                />
                <Bar
                  dataKey="artes"
                  name="Artes / Telas"
                  fill="#bca7ec"
                  radius={[0, 5, 5, 0]}
                  barSize={12}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 flex items-center gap-5 text-[11.5px] font-medium text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[8px] w-[8px] rounded-full bg-[#623dc5]" />
              Publicações
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-[8px] w-[8px] rounded-full bg-[#bca7ec]" />
              Artes / Telas produzidas
            </span>
          </div>
        </article>

        {/* Client Breakdown */}
        <article className="rounded-[12px] border border-border-subtle bg-surface p-[20px]">
          <div className="mb-4">
            <h4 className="text-[15px] font-bold text-ink-primary">
              Produção por cliente
            </h4>
            <p className="text-[12px] text-ink-muted">
              Progresso de entregas, volume de artes e gravações por conta
            </p>
          </div>

          <div className="space-y-3.5">
            {clientBreakdown.map((row) => (
              <div
                key={row.client.id}
                className="rounded-[10px] border border-border-subtle bg-page-bg/60 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[13px] font-bold text-ink-primary">
                    <span
                      className="h-[9px] w-[9px] rounded-full"
                      style={{ backgroundColor: row.client.fg }}
                    />
                    {row.client.name}
                  </span>

                  <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-semibold text-ink-muted">
                    <span>
                      <strong className="text-ink-primary">{row.totalPubs}</strong> pubs
                    </span>
                    <span>·</span>
                    <span>
                      <strong className="text-ink-primary">{row.arts}</strong> artes
                    </span>
                    <span>·</span>
                    <span>
                      <strong className="text-ink-primary">{row.totalRecs}</strong> grav.
                    </span>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-3">
                  <div className="h-[7px] flex-1 overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${row.pct}%`,
                        backgroundColor: row.client.fg,
                      }}
                    />
                  </div>
                  <span className="w-[115px] text-right text-[11px] font-semibold text-ink-muted">
                    {row.done} feito · {row.pending} pend.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>

      {/* Actionable Pending & Production Table */}
      <article className="rounded-[12px] border border-border-subtle bg-surface p-[20px]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 className="text-[15px] font-bold text-ink-primary">
              Radar de entregas e pendências
            </h4>
            <p className="text-[12px] text-ink-muted">
              Clique em qualquer item para abrir, atualizar o status ou resolver pendências
            </p>
          </div>

          <div className="inline-flex rounded-[9px] bg-track-bg p-[3px] text-[12px]">
            <button
              type="button"
              onClick={() => setListFilter('pending')}
              className={[
                'rounded-[7px] px-3 py-1 transition-all',
                listFilter === 'pending'
                  ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                  : 'font-medium text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              Pendentes ({kpis.pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setListFilter('notes')}
              className={[
                'rounded-[7px] px-3 py-1 transition-all',
                listFilter === 'notes'
                  ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                  : 'font-medium text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              Com pendências ({kpis.withPendingNotes})
            </button>
            <button
              type="button"
              onClick={() => setListFilter('published')}
              className={[
                'rounded-[7px] px-3 py-1 transition-all',
                listFilter === 'published'
                  ? 'bg-surface font-semibold text-brand-primary shadow-xs'
                  : 'font-medium text-ink-muted hover:text-ink-primary',
              ].join(' ')}
            >
              Publicados ({kpis.publishedCount})
            </button>
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[10px] border border-dashed border-border-subtle bg-page-bg py-10 text-center">
            <FileText className="h-[22px] w-[22px] text-ink-muted/60" />
            <p className="mt-2 text-[13px] font-semibold text-ink-primary">
              Nenhum item nesta categoria
            </p>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              Altere o período acima ou selecione outro filtro para explorar o histórico.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile cards list (< md) */}
            <div className="flex flex-col gap-2.5 md:hidden">
              {visibleItems.map((pub) => {
                const client = CLIENTS_BY_ID[pub.clientId];
                const status = STATUS_BY_ID[pub.status];
                const arts = getArtsCount(pub);
                return (
                  <button
                    key={pub.id}
                    type="button"
                    onClick={() => onEditPublication(pub)}
                    className="flex w-full flex-col gap-1.5 rounded-[10px] border border-border-subtle bg-page-bg/60 p-3 text-left transition-colors active:bg-surface-selected"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                      <span className="text-ink-muted">
                        {formatShortBrDate(pub.date)} · {pub.time}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-[5px] px-2 py-0.5 text-[10.5px]"
                        style={{ backgroundColor: status.bg, color: status.fg }}
                      >
                        <span
                          className="h-[5px] w-[5px] rounded-full"
                          style={{ backgroundColor: status.dot }}
                        />
                        {status.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {pub.code && (
                        <span className="shrink-0 rounded-[5px] bg-track-bg px-1.5 py-0.5 text-[10px] font-bold text-brand-primary">
                          {pub.code}
                        </span>
                      )}
                      <span className="text-[13px] font-bold text-ink-primary">
                        {pub.theme}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span
                        className="inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5"
                        style={{ backgroundColor: client.bg, color: client.fg }}
                      >
                        {client.shortName}
                      </span>
                      <span className="text-ink-muted">
                        {pub.tag} ({arts}{' '}
                        {pub.tag === 'Stories'
                          ? arts === 1
                            ? 'tela'
                            : 'telas'
                          : arts === 1
                            ? 'arte'
                            : 'artes'}
                        )
                      </span>
                    </div>

                    {pub.pendingNotes && (
                      <p className="inline-flex items-start gap-1 text-[11px] text-[#805018]">
                        <AlertTriangle className="mt-0.5 h-[11px] w-[11px] shrink-0" />
                        <span className="line-clamp-2">{pub.pendingNotes}</span>
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Desktop table (md+) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[760px] border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-border-subtle text-[11.5px] font-semibold text-ink-muted">
                  <th className="py-2.5 pr-3">Data</th>
                  <th className="py-2.5 pr-3">Peça / Tema</th>
                  <th className="py-2.5 pr-3">Cliente</th>
                  <th className="py-2.5 pr-3">Formato</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Pendências</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/70">
                {visibleItems.map((pub) => {
                  const client = CLIENTS_BY_ID[pub.clientId];
                  const status = STATUS_BY_ID[pub.status];
                  const arts = getArtsCount(pub);

                  return (
                    <tr
                      key={pub.id}
                      onClick={() => onEditPublication(pub)}
                      className="cursor-pointer transition-colors hover:bg-surface-selected/50"
                    >
                      <td className="py-2.5 pr-3 whitespace-nowrap font-semibold text-ink-muted">
                        {formatShortBrDate(pub.date)} · {pub.time}
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="flex items-center gap-2">
                          {pub.code && (
                            <span className="shrink-0 rounded-[5px] bg-track-bg px-1.5 py-0.5 text-[10.5px] font-bold text-brand-primary">
                              {pub.code}
                            </span>
                          )}
                          <span className="font-semibold text-ink-primary">
                            {pub.theme}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: client.bg, color: client.fg }}
                        >
                          <span
                            className="h-[5px] w-[5px] rounded-full"
                            style={{ backgroundColor: client.fg }}
                          />
                          {client.shortName}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap font-medium text-ink-muted">
                        {pub.tag}{' '}
                        <span className="text-[11px]">
                          ({arts} {pub.tag === 'Stories' ? (arts === 1 ? 'tela' : 'telas') : arts === 1 ? 'arte' : 'artes'})
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap">
                        <span
                          className="inline-flex items-center gap-1.5 rounded-[6px] px-2 py-0.5 text-[11px] font-semibold"
                          style={{ backgroundColor: status.bg, color: status.fg }}
                        >
                          <span
                            className="h-[6px] w-[6px] rounded-full"
                            style={{ backgroundColor: status.dot }}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="max-w-[280px] py-2.5">
                        {pub.pendingNotes ? (
                          <span
                            title={pub.pendingNotes}
                            className="inline-flex items-start gap-1 text-[11.5px] text-[#805018]"
                          >
                            <AlertTriangle className="mt-0.5 h-[12px] w-[12px] shrink-0" />
                            <span className="line-clamp-1">{pub.pendingNotes}</span>
                          </span>
                        ) : (
                          <span className="text-[11.5px] text-ink-muted/60">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </article>
    </section>
  );
}
