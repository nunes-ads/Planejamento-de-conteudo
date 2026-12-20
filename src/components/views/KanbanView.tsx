import { useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Clock,
  FolderOpen,
  GripVertical,
  Image as ImageIcon,
  Layers,
  Plus,
} from 'lucide-react';
import {
  CHANNEL_META,
  CLIENTS_BY_ID,
  PUBLICATION_STATUSES,
} from '../../data/plannerConfig';
import type {
  PublicationItem,
  PublicationStatus,
} from '../../types/planner';
import { formatShortBrDate } from '../../utils/calendar';

interface KanbanViewProps {
  publications: PublicationItem[];
  onMoveStatus: (id: string, nextStatus: PublicationStatus) => void;
  onEditPublication: (item: PublicationItem) => void;
  onCreateWithStatus: (status: PublicationStatus) => void;
}

export function KanbanView({
  publications,
  onMoveStatus,
  onEditPublication,
  onCreateWithStatus,
}: KanbanViewProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverStatus, setDragOverStatus] = useState<PublicationStatus | null>(null);

  const byStatus = new Map<PublicationStatus, PublicationItem[]>();
  for (const st of PUBLICATION_STATUSES) {
    byStatus.set(st.id, []);
  }
  for (const pub of publications) {
    const list = byStatus.get(pub.status);
    if (list) list.push(pub);
  }
  for (const list of byStatus.values()) {
    list.sort((a, b) =>
      a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date),
    );
  }

  return (
    <section
      aria-label="Kanban de publicações"
      className="snap-x snap-mandatory overflow-x-auto pb-3"
    >
      <div className="flex gap-[12px] xl:grid xl:grid-cols-6">
        {PUBLICATION_STATUSES.map((column) => {
          const cards = byStatus.get(column.id) ?? [];
          const isDropTarget = dragOverStatus === column.id;

          return (
            <div
              key={column.id}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                if (dragOverStatus !== column.id) {
                  setDragOverStatus(column.id);
                }
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setDragOverStatus((prev) => (prev === column.id ? null : prev));
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
                if (droppedId) {
                  onMoveStatus(droppedId, column.id);
                }
                setDraggingId(null);
                setDragOverStatus(null);
              }}
              className={[
                'flex min-h-[460px] w-[82vw] max-w-[310px] shrink-0 snap-center flex-col rounded-[12px] border p-[10px] transition-all sm:w-[270px] xl:min-h-[580px] xl:w-auto xl:max-w-none',
                isDropTarget
                  ? 'border-brand-primary bg-surface-selected/80 ring-2 ring-brand-primary/20'
                  : 'border-border-subtle bg-[#f7f4fb]',
              ].join(' ')}
            >
              {/* Column Header */}
              <div className="mb-[10px] flex items-center justify-between gap-1 px-0.5">
                <div className="flex min-w-0 items-center gap-[5px]">
                  <span
                    className="h-[7px] w-[7px] shrink-0 rounded-full"
                    style={{ backgroundColor: column.dot }}
                    aria-hidden="true"
                  />
                  <h3 className="truncate text-[12px] font-bold tracking-[-0.01em] text-ink-primary">
                    {column.label}
                  </h3>
                  <span
                    className="inline-flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full px-1 text-[10.5px] font-semibold"
                    style={{ backgroundColor: column.bg, color: column.fg }}
                  >
                    {cards.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onCreateWithStatus(column.id)}
                  title={`Nova publicação em ${column.label}`}
                  aria-label={`Nova publicação em ${column.label}`}
                  className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[6px] text-ink-muted transition-colors hover:bg-surface hover:text-brand-primary"
                >
                  <Plus className="h-[13px] w-[13px]" />
                </button>
              </div>

              {/* Cards Stack */}
              <div className="flex flex-1 flex-col gap-[8px]">
                {cards.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-[9px] border border-dashed border-border-subtle bg-surface/50 px-3 py-6 text-center">
                    <p className="text-[11px] font-medium text-ink-muted">
                      Sem publicações
                    </p>
                    <button
                      type="button"
                      onClick={() => onCreateWithStatus(column.id)}
                      className="mt-2 inline-flex items-center gap-1 rounded-[7px] bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand-primary shadow-xs transition-colors hover:bg-surface-selected"
                    >
                      <Plus className="h-[12px] w-[12px]" />
                      Adicionar
                    </button>
                  </div>
                ) : (
                  cards.map((card) => {
                    const client = CLIENTS_BY_ID[card.clientId];
                    const channel = CHANNEL_META[card.channel];
                    const isDragging = draggingId === card.id;

                    return (
                      <article
                        key={card.id}
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.setData('text/plain', card.id);
                          e.dataTransfer.effectAllowed = 'move';
                          setDraggingId(card.id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverStatus(null);
                        }}
                        onClick={() => onEditPublication(card)}
                        className={[
                          'group cursor-pointer rounded-[10px] border border-border-subtle bg-surface p-[10px] shadow-[0_1px_2px_rgba(36,28,56,0.03)] transition-all hover:border-brand-border-active hover:shadow-[0_3px_10px_rgba(98,61,197,0.08)]',
                          isDragging ? 'scale-[0.98] opacity-50' : '',
                        ].join(' ')}
                      >
                        {/* Top badges: Client + Content Tag + Drag Grip */}
                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-[4px]">
                            <span
                              className="inline-flex items-center gap-1 rounded-[6px] px-[6px] py-[2px] text-[10px] font-semibold leading-tight"
                              style={{ backgroundColor: client.bg, color: client.fg }}
                            >
                              <span
                                className="h-[5px] w-[5px] rounded-full"
                                style={{ backgroundColor: client.fg }}
                              />
                              {client.shortName}
                            </span>

                            <span className="inline-flex items-center rounded-[6px] bg-track-bg px-[6px] py-[2px] text-[10px] font-semibold leading-tight text-ink-muted">
                              {card.tag}
                            </span>

                            {card.code && (
                              <span className="inline-flex items-center rounded-[6px] bg-surface-selected px-[5px] py-[2px] text-[9.5px] font-bold leading-tight text-brand-primary">
                                {card.code}
                              </span>
                            )}
                          </div>

                          <GripVertical
                            className="hidden h-[14px] w-[14px] shrink-0 text-ink-muted/40 transition-colors group-hover:text-ink-muted xl:block"
                            aria-hidden="true"
                          />
                        </div>

                        {/* Image thumbnail strip (if attached) */}
                        {card.images && card.images.length > 0 && (
                          <div className="relative mt-[8px] overflow-hidden rounded-[7px] border border-border-subtle bg-page-bg">
                            <img
                              src={card.images[0].dataUrl}
                              alt={card.images[0].name}
                              className="h-[88px] w-full object-cover"
                            />
                            {card.images.length > 1 && (
                              <span className="absolute right-1.5 bottom-1.5 inline-flex items-center gap-1 rounded-[5px] bg-[#241c38]/80 px-1.5 py-[2px] text-[9.5px] font-semibold text-white">
                                <ImageIcon className="h-[10px] w-[10px]" />
                                +{card.images.length - 1}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Theme */}
                        <h4 className="mt-[8px] line-clamp-2 text-[12.5px] font-bold leading-snug text-ink-primary">
                          {card.theme}
                        </h4>

                        {/* Copy preview */}
                        {card.copy && (
                          <p className="mt-[4px] line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                            {card.copy}
                          </p>
                        )}

                        {/* Drive / Attachments / Editorial Badges row */}
                        {(card.driveUrl ||
                          (card.images && card.images.length > 0) ||
                          (card.artsCount && card.artsCount > 1) ||
                          card.pendingNotes) && (
                          <div className="mt-[7px] flex flex-wrap items-center gap-1.5">
                            {card.artsCount && card.artsCount > 1 && (
                              <span className="inline-flex items-center gap-1 rounded-[5px] bg-track-bg px-1.5 py-[2px] text-[10px] font-semibold text-ink-muted">
                                <Layers className="h-[10px] w-[10px]" />
                                {card.artsCount}{' '}
                                {card.tag === 'Stories' ? 'telas' : 'artes'}
                              </span>
                            )}
                            {card.pendingNotes && card.status !== 'publicado' && (
                              <span
                                title={card.pendingNotes}
                                className="inline-flex items-center gap-1 rounded-[5px] bg-[#fff0d5] px-1.5 py-[2px] text-[10px] font-semibold text-[#805018]"
                              >
                                <AlertTriangle className="h-[10px] w-[10px]" />
                                Pendência
                              </span>
                            )}
                            {card.driveUrl && (
                              <a
                                href={card.driveUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title="Abrir pasta/arquivo no Google Drive"
                                className="inline-flex items-center gap-1 rounded-[5px] bg-surface-selected px-1.5 py-[2px] text-[10px] font-semibold text-brand-primary transition-colors hover:bg-[#e7d9fb]"
                              >
                                <FolderOpen className="h-[10px] w-[10px]" />
                                Drive
                              </a>
                            )}
                            {card.images && card.images.length > 0 && (
                              <span className="inline-flex items-center gap-1 rounded-[5px] bg-track-bg px-1.5 py-[2px] text-[10px] font-semibold text-ink-muted">
                                <ImageIcon className="h-[10px] w-[10px]" />
                                {card.images.length}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Card Footer: Date, Time, Channel + Touch status selector on mobile */}
                        <div className="mt-[9px] flex items-center justify-between gap-1.5 border-t border-border-subtle/70 pt-[7px] text-[10px] font-semibold text-ink-muted">
                          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap">
                            <Calendar className="h-[10px] w-[10px] shrink-0" />
                            <span>{formatShortBrDate(card.date)}</span>
                            <Clock className="ml-0.5 h-[10px] w-[10px] shrink-0" />
                            <span>{card.time}</span>
                          </span>

                          <span
                            className="hidden truncate xl:inline"
                            style={{ color: channel.fg }}
                          >
                            {channel.label}
                          </span>

                          <select
                            aria-label="Alterar status da publicação"
                            value={card.status}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              e.stopPropagation();
                              onMoveStatus(card.id, e.target.value as PublicationStatus);
                            }}
                            className="h-[22px] rounded-[5px] border border-border-subtle bg-page-bg px-1 text-[10px] font-semibold text-ink-primary outline-none xl:hidden"
                          >
                            {PUBLICATION_STATUSES.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
