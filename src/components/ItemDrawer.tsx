import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Check,
  Copy,
  CopyPlus,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import {
  CHANNEL_META,
  CLIENTS,
  PUBLICATION_STATUSES,
  PUBLICATION_TAGS,
  RECORDING_TAGS,
  SUGGESTED_UNITS,
} from '../data/mockSchedule';
import type {
  ClientId,
  MainSection,
  PlannerEntry,
  PublicationItem,
  PublicationStatus,
  PublicationTag,
  RecordingItem,
  RecordingTag,
  SocialChannel,
} from '../types/planner';

export interface DrawerDraft {
  mode: 'create' | 'edit';
  kind: 'recording' | 'publication';
  editingEntry?: PlannerEntry;
  initialDate: string;
  initialTime?: string;
  initialStatus?: PublicationStatus;
  initialClientId?: ClientId;
  initialTheme?: string;
}

interface ItemDrawerProps {
  draft: DrawerDraft | null;
  onClose: () => void;
  onSavePublication: (
    data: Omit<PublicationItem, 'id'>,
    editingId?: string,
  ) => void;
  onSaveRecording: (
    data: Omit<RecordingItem, 'id'>,
    editingId?: string,
  ) => void;
  onDeletePublication: (id: string) => void;
  onDeleteRecording: (id: string) => void;
  onDuplicatePublication: (id: string) => void;
  onDuplicateRecording: (id: string) => void;
}

export function ItemDrawer({
  draft,
  onClose,
  onSavePublication,
  onSaveRecording,
  onDeletePublication,
  onDeleteRecording,
  onDuplicatePublication,
  onDuplicateRecording,
}: ItemDrawerProps) {
  const [kind, setKind] = useState<'recording' | 'publication'>('publication');
  const [clientId, setClientId] = useState<ClientId>('omega-super-troca');
  const [date, setDate] = useState('2027-01-13');
  const [time, setTime] = useState('09:00');
  const [pubTag, setPubTag] = useState<PublicationTag>('Post');
  const [recTag, setRecTag] = useState<RecordingTag>('Conteúdo');
  const [channel, setChannel] = useState<SocialChannel>('instagram');
  const [status, setStatus] = useState<PublicationStatus>('proposto');
  const [unit, setUnit] = useState('');
  const [theme, setTheme] = useState('');
  const [copy, setCopy] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!draft) return;
    setError('');
    setCopied(false);
    setConfirmDelete(false);

    if (draft.mode === 'edit' && draft.editingEntry) {
      if (draft.editingEntry.kind === 'publication') {
        const pub = draft.editingEntry.item;
        setKind('publication');
        setClientId(pub.clientId);
        setDate(pub.date);
        setTime(pub.time);
        setPubTag(pub.tag);
        setChannel(pub.channel);
        setStatus(pub.status);
        setTheme(pub.theme);
        setCopy(pub.copy);
        setUnit('');
      } else {
        const rec = draft.editingEntry.item;
        setKind('recording');
        setClientId(rec.clientId);
        setDate(rec.date);
        setTime(rec.time);
        setRecTag(rec.tag);
        setUnit(rec.unit);
        setTheme(rec.theme);
        setCopy(rec.copy);
      }
    } else {
      setKind(draft.kind);
      setClientId(draft.initialClientId ?? 'omega-super-troca');
      setDate(draft.initialDate);
      setTime(draft.initialTime ?? '09:00');
      setPubTag('Post');
      setRecTag('Conteúdo');
      setChannel('instagram');
      setStatus(draft.initialStatus ?? 'proposto');
      setUnit('');
      setTheme(draft.initialTheme ?? '');
      setCopy('');
    }
  }, [draft]);

  useEffect(() => {
    if (!draft) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [draft, onClose]);

  if (!draft) return null;

  const isEdit = draft.mode === 'edit' && Boolean(draft.editingEntry);
  const editingId = draft.editingEntry?.item.id;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTheme = theme.trim();
    if (!trimmedTheme) {
      setError('Informe o Tema antes de salvar.');
      return;
    }

    if (kind === 'publication') {
      onSavePublication(
        {
          date,
          time,
          clientId,
          tag: pubTag,
          channel,
          status,
          theme: trimmedTheme,
          copy: copy.trim(),
        },
        isEdit ? editingId : undefined,
      );
    } else {
      onSaveRecording(
        {
          date,
          time,
          clientId,
          tag: recTag,
          unit: unit.trim(),
          theme: trimmedTheme,
          copy: copy.trim(),
        },
        isEdit ? editingId : undefined,
      );
    }
    onClose();
  };

  const handleCopyText = async () => {
    if (!copy.trim()) return;
    try {
      await navigator.clipboard.writeText(copy);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleDelete = () => {
    if (!editingId) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    if (kind === 'publication') {
      onDeletePublication(editingId);
    } else {
      onDeleteRecording(editingId);
    }
    onClose();
  };

  const handleDuplicate = () => {
    if (!editingId) return;
    if (kind === 'publication') {
      onDuplicatePublication(editingId);
    } else {
      onDuplicateRecording(editingId);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#241c38]/25 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={
        isEdit
          ? kind === 'recording'
            ? 'Editar gravação'
            : 'Editar publicação'
          : 'Criar novo item'
      }
    >
      <div
        className="flex h-full w-full max-w-[520px] flex-col border-l border-border-subtle bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-[24px] py-[18px]">
          <div>
            <h2 className="text-[19px] font-bold text-ink-primary">
              {isEdit
                ? kind === 'recording'
                  ? 'Editar gravação'
                  : 'Editar publicação'
                : 'Criar novo'}
            </h2>
            <p className="mt-0.5 text-[12px] text-ink-muted">
              {kind === 'recording'
                ? 'Agende a captação com cliente, tag, tema e roteiro/copy.'
                : 'Planeje o conteúdo com cliente, formato, status, tema e copy.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[10px] border border-border-subtle text-ink-muted transition-colors hover:bg-track-bg hover:text-ink-primary"
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>

        {/* Form Content */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
        >
          <div className="flex-1 space-y-[18px] overflow-y-auto px-[24px] py-[20px]">
            {/* Type Switcher (create mode only) */}
            {!isEdit && (
              <div>
                <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                  Tipo de registro
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-[11px] bg-track-bg p-[4px]">
                  <button
                    type="button"
                    onClick={() => setKind('recording')}
                    className={[
                      'inline-flex h-[36px] items-center justify-center gap-2 rounded-[8px] text-[13px] transition-all',
                      kind === 'recording'
                        ? 'border border-border-subtle bg-surface font-bold text-brand-primary shadow-xs'
                        : 'font-medium text-ink-muted hover:text-ink-primary',
                    ].join(' ')}
                  >
                    <Video className="h-[15px] w-[15px]" />
                    Nova Gravação
                  </button>
                  <button
                    type="button"
                    onClick={() => setKind('publication')}
                    className={[
                      'inline-flex h-[36px] items-center justify-center gap-2 rounded-[8px] text-[13px] transition-all',
                      kind === 'publication'
                        ? 'border border-border-subtle bg-surface font-bold text-brand-primary shadow-xs'
                        : 'font-medium text-ink-muted hover:text-ink-primary',
                    ].join(' ')}
                  >
                    <CalendarDays className="h-[15px] w-[15px]" />
                    Nova Publicação
                  </button>
                </div>
              </div>
            )}

            {/* Client Selection */}
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                Cliente
              </span>
              <div className="grid grid-cols-2 gap-2">
                {CLIENTS.map((client) => {
                  const active = clientId === client.id;
                  return (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => setClientId(client.id)}
                      className={[
                        'inline-flex h-[36px] items-center gap-2 rounded-[9px] border px-3 text-[12.5px] font-semibold transition-all',
                        active
                          ? 'shadow-xs'
                          : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                      ].join(' ')}
                      style={
                        active
                          ? {
                              backgroundColor: client.bg,
                              color: client.fg,
                              borderColor: client.border,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="h-[8px] w-[8px] shrink-0 rounded-full"
                        style={{ backgroundColor: client.fg }}
                      />
                      <span className="truncate">{client.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                  Data
                </span>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-[38px] w-full rounded-[9px] border border-border-subtle bg-page-bg px-3 text-[13px] font-medium text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                  Horário
                </span>
                <input
                  type="time"
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-[38px] w-full rounded-[9px] border border-border-subtle bg-page-bg px-3 text-[13px] font-medium text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
                />
              </label>
            </div>

            {/* Content Tags */}
            <div>
              <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                Tag de conteúdo
              </span>
              {kind === 'publication' ? (
                <div className="flex flex-wrap gap-1.5">
                  {PUBLICATION_TAGS.map((tag) => {
                    const active = pubTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setPubTag(tag)}
                        className={[
                          'h-[32px] rounded-[8px] border px-3 text-[12px] font-semibold transition-all',
                          active
                            ? 'border-brand-primary bg-surface-selected text-brand-primary'
                            : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                        ].join(' ')}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {RECORDING_TAGS.map((tag) => {
                    const active = recTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setRecTag(tag)}
                        className={[
                          'h-[34px] rounded-[8px] border px-4 text-[12.5px] font-semibold transition-all',
                          active
                            ? 'border-brand-primary bg-surface-selected text-brand-primary'
                            : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                        ].join(' ')}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Publication-only: Channel & Status */}
            {kind === 'publication' && (
              <>
                <div>
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                    Canal
                  </span>
                  <div className="flex gap-2">
                    {(['instagram', 'facebook'] as SocialChannel[]).map((ch) => {
                      const meta = CHANNEL_META[ch];
                      const active = channel === ch;
                      return (
                        <button
                          key={ch}
                          type="button"
                          onClick={() => setChannel(ch)}
                          className={[
                            'inline-flex h-[34px] items-center gap-2 rounded-[8px] border px-3.5 text-[12.5px] font-semibold transition-all',
                            active
                              ? 'shadow-xs'
                              : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                          ].join(' ')}
                          style={
                            active
                              ? {
                                  backgroundColor: meta.bg,
                                  color: meta.fg,
                                  borderColor: meta.fg,
                                }
                              : undefined
                          }
                        >
                          <span
                            className="h-[7px] w-[7px] rounded-full"
                            style={{ backgroundColor: meta.fg }}
                          />
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                    Status (Kanban)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {PUBLICATION_STATUSES.map((st) => {
                      const active = status === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setStatus(st.id)}
                          className={[
                            'inline-flex h-[32px] items-center gap-1.5 rounded-[8px] border px-2.5 text-[12px] font-semibold transition-all',
                            active
                              ? 'shadow-xs'
                              : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                          ].join(' ')}
                          style={
                            active
                              ? {
                                  backgroundColor: st.bg,
                                  color: st.fg,
                                  borderColor: st.dot,
                                }
                              : undefined
                          }
                        >
                          <span
                            className="h-[6px] w-[6px] shrink-0 rounded-full"
                            style={{ backgroundColor: st.dot }}
                          />
                          <span className="truncate">{st.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {/* Recording-only: Optional Unit / Location */}
            {kind === 'recording' && (
              <div>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                    Unidade / Local <span className="font-normal">(opcional)</span>
                  </span>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="Ex: Vicente Pires, Asa Norte, Loja Matriz..."
                    className="h-[38px] w-full rounded-[9px] border border-border-subtle bg-page-bg px-3 text-[13px] font-medium text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
                  />
                </label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SUGGESTED_UNITS.map((suggested) => {
                    const active = unit === suggested;
                    return (
                      <button
                        key={suggested}
                        type="button"
                        onClick={() => setUnit(active ? '' : suggested)}
                        className={[
                          'rounded-[6px] border px-2 py-0.5 text-[11px] font-medium transition-colors',
                          active
                            ? 'border-brand-border-active bg-surface-selected text-brand-primary'
                            : 'border-border-subtle bg-surface text-ink-muted hover:text-ink-primary',
                        ].join(' ')}
                      >
                        {suggested}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Theme */}
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                Tema <span className="text-[#b5467e]">*</span>
              </span>
              <input
                type="text"
                value={theme}
                onChange={(e) => {
                  setTheme(e.target.value);
                  if (error) setError('');
                }}
                placeholder={
                  kind === 'recording'
                    ? 'Ex: Criativo oferta de alinhamento + balanceamento'
                    : 'Ex: 4 sinais de que o filtro de ar precisa de troca'
                }
                className="h-[40px] w-full rounded-[9px] border border-border-subtle bg-page-bg px-3 text-[13.5px] font-medium text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
              />
              {error && (
                <span className="mt-1 block text-[11.5px] font-medium text-[#b5467e]">
                  {error}
                </span>
              )}
            </label>

            {/* Copy */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[12px] font-semibold text-ink-muted">
                  Copy {kind === 'recording' && <span className="font-normal">/ Roteiro</span>}
                </span>
                <button
                  type="button"
                  onClick={handleCopyText}
                  disabled={!copy.trim()}
                  className="inline-flex items-center gap-1 rounded-[6px] px-2 py-0.5 text-[11px] font-semibold text-brand-primary transition-colors hover:bg-surface-selected disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copied ? (
                    <>
                      <Check className="h-[12px] w-[12px]" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-[12px] w-[12px]" />
                      Copiar Copy
                    </>
                  )}
                </button>
              </div>
              <textarea
                rows={5}
                value={copy}
                onChange={(e) => setCopy(e.target.value)}
                placeholder={
                  kind === 'recording'
                    ? 'Escreva o roteiro, gancho inicial, pontos de atenção ou CTA da gravação...'
                    : 'Escreva a legenda, gancho, desenvolvimento e CTA da publicação...'
                }
                className="w-full resize-y rounded-[9px] border border-border-subtle bg-page-bg p-3 text-[13px] leading-relaxed text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
              />
              <div className="mt-1 text-right text-[11px] text-ink-muted">
                {copy.length} caracteres
              </div>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-page-bg px-[24px] py-[14px]">
            {isEdit ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleDuplicate}
                  title="Duplicar registro"
                  className="inline-flex h-[36px] items-center gap-1.5 rounded-[9px] border border-border-subtle bg-surface px-3 text-[12.5px] font-semibold text-ink-muted transition-colors hover:text-ink-primary"
                >
                  <CopyPlus className="h-[14px] w-[14px]" />
                  Duplicar
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className={[
                    'inline-flex h-[36px] items-center gap-1.5 rounded-[9px] border px-3 text-[12.5px] font-semibold transition-colors',
                    confirmDelete
                      ? 'border-[#b5467e] bg-[#fae6f0] text-[#87345e]'
                      : 'border-border-subtle bg-surface text-[#87345e] hover:bg-[#fae6f0]',
                  ].join(' ')}
                >
                  <Trash2 className="h-[14px] w-[14px]" />
                  {confirmDelete ? 'Confirmar?' : 'Excluir'}
                </button>
              </div>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-[38px] items-center justify-center rounded-[10px] border border-border-subtle bg-surface px-4 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink-primary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex h-[38px] items-center justify-center rounded-[10px] bg-brand-primary px-5 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(98,61,197,0.22)] transition-colors hover:bg-[#5331ae]"
              >
                {isEdit
                  ? 'Salvar alterações'
                  : kind === 'recording'
                    ? 'Criar Gravação'
                    : 'Criar Publicação'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function defaultKindForSection(section: MainSection): 'recording' | 'publication' {
  return section === 'recordings' ? 'recording' : 'publication';
}
