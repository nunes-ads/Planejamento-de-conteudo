import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CopyPlus,
  ExternalLink,
  FolderOpen,
  ImagePlus,
  Trash2,
  Video,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CHANNEL_META,
  CLIENTS,
  PUBLICATION_STATUSES,
  PUBLICATION_TAGS,
  RECORDING_STATUSES,
  RECORDING_TAGS,
  SUGGESTED_UNITS,
} from '../data/plannerConfig';
import type {
  ClientId,
  MainSection,
  MediaAttachment,
  PlannerEntry,
  PublicationItem,
  PublicationStatus,
  PublicationTag,
  RecordingItem,
  RecordingStatus,
  RecordingTag,
  SocialChannel,
} from '../types/planner';
import { normalizeExternalUrl, uploadImageAttachment } from '../utils/imageUpload';

const MAX_IMAGES_PER_ITEM = 10;

export interface DrawerDraft {
  mode: 'create' | 'edit';
  kind: 'recording' | 'publication';
  editingEntry?: PlannerEntry;
  initialDate: string;
  initialTime?: string;
  initialStatus?: PublicationStatus;
  initialRecordingStatus?: RecordingStatus;
  initialClientId?: ClientId;
  initialTheme?: string;
}

interface ItemDrawerProps {
  draft: DrawerDraft | null;
  useCloudUpload: boolean;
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
  useCloudUpload,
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
  const [recordingStatus, setRecordingStatus] = useState<RecordingStatus>('planejado');
  const [unit, setUnit] = useState('');
  const [theme, setTheme] = useState('');
  const [copy, setCopy] = useState('');
  const [code, setCode] = useState('');
  const [artsCount, setArtsCount] = useState(1);
  const [artDirection, setArtDirection] = useState('');
  const [pendingNotes, setPendingNotes] = useState('');
  const [driveUrl, setDriveUrl] = useState('');
  const [images, setImages] = useState<MediaAttachment[]>([]);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!draft) return;
    setError('');
    setUploadError('');
    setCopied(false);
    setConfirmDelete(false);
    setIsDraggingFiles(false);
    setLightboxIndex(null);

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
        setCode(pub.code ?? '');
        setArtsCount(pub.artsCount ?? 1);
        setArtDirection(pub.artDirection ?? '');
        setPendingNotes(pub.pendingNotes ?? '');
        setDriveUrl(pub.driveUrl ?? '');
        setImages(pub.images ?? []);
        setUnit('');
      } else {
        const rec = draft.editingEntry.item;
        setKind('recording');
        setClientId(rec.clientId);
        setDate(rec.date);
        setTime(rec.time);
        setRecTag(rec.tag);
        setRecordingStatus(rec.status ?? 'planejado');
        setUnit(rec.unit);
        setTheme(rec.theme);
        setCopy(rec.copy);
        setCode('');
        setArtsCount(1);
        setArtDirection('');
        setPendingNotes('');
        setDriveUrl(rec.driveUrl ?? '');
        setImages(rec.images ?? []);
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
      setRecordingStatus(draft.initialRecordingStatus ?? 'planejado');
      setUnit('');
      setTheme(draft.initialTheme ?? '');
      setCopy('');
      setCode('');
      setArtsCount(1);
      setArtDirection('');
      setPendingNotes('');
      setDriveUrl('');
      setImages([]);
    }
  }, [draft]);

  useEffect(() => {
    if (!draft) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) {
          setLightboxIndex(null);
        } else {
          onClose();
        }
      }
      if (lightboxIndex !== null && images.length > 1) {
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev - 1 + images.length) % images.length,
          );
        } else if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % images.length,
          );
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [draft, onClose, lightboxIndex, images.length]);

  if (!draft) return null;

  const isEdit = draft.mode === 'edit' && Boolean(draft.editingEntry);
  const editingId = draft.editingEntry?.item.id;
  const normalizedDriveLink = normalizeExternalUrl(driveUrl);

  const handleFilesSelected = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setUploadError('');
    const remainingSlots = MAX_IMAGES_PER_ITEM - images.length;
    if (remainingSlots <= 0) {
      setUploadError(`Limite máximo de ${MAX_IMAGES_PER_ITEM} imagens por item.`);
      return;
    }

    const toProcess = files.slice(0, remainingSlots);
    const ignoredCount = files.length - toProcess.length;

    setIsUploadingImages(true);
    try {
      const processed: MediaAttachment[] = [];
      const errors: string[] = [];

      for (const file of toProcess) {
        try {
          const item = await uploadImageAttachment(file, useCloudUpload);
          processed.push(item);
        } catch (err) {
          errors.push(err instanceof Error ? err.message : `Erro em ${file.name}`);
        }
      }

      if (processed.length > 0) {
        setImages((prev) => [...prev, ...processed]);
      }

      if (errors.length > 0) {
        setUploadError(errors[0]);
      } else if (ignoredCount > 0) {
        setUploadError(
          `Apenas ${remainingSlots} imagem(ns) adicionada(s) — limite de ${MAX_IMAGES_PER_ITEM} por item.`,
        );
      }
    } finally {
      setIsUploadingImages(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
    setUploadError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTheme = theme.trim();
    if (!trimmedTheme) {
      setError('Informe o Tema antes de salvar.');
      return;
    }

    const cleanedDriveUrl = driveUrl.trim() ? normalizedDriveLink : undefined;
    const cleanedImages = images.length > 0 ? images : undefined;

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
          code: code.trim() || undefined,
          artsCount: Number.isFinite(artsCount) && artsCount >= 1 ? Math.round(artsCount) : 1,
          artDirection: artDirection.trim() || undefined,
          pendingNotes: pendingNotes.trim() || undefined,
          driveUrl: cleanedDriveUrl,
          images: cleanedImages,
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
          status: recordingStatus,
          unit: unit.trim(),
          theme: trimmedTheme,
          copy: copy.trim(),
          driveUrl: cleanedDriveUrl,
          images: cleanedImages,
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
        className="flex h-full w-full max-w-[540px] flex-col border-l border-border-subtle bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-border-subtle px-4 py-4 sm:px-[24px] sm:py-[18px]">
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
                ? 'Agende a captação com cliente, tag, tema, roteiro, Drive e referências.'
                : 'Planeje o conteúdo com cliente, formato, status, tema, copy, Drive e artes.'}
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
          <div className="flex-1 space-y-[18px] overflow-y-auto px-4 py-4 sm:px-[24px] sm:py-[20px]">
            {/* Type Switcher (create mode only) */}
            {!isEdit && (
              <div>
                <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                  Tipo de registro
                </span>
                <div className="grid grid-cols-2 gap-2 rounded-[11px] bg-track-bg p-[4px]">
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
                  id="drawer-date"
                  name="date"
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
                  id="drawer-time"
                  name="time"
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

            {/* Recording-only: Kanban Status & Optional Unit / Location */}
            {kind === 'recording' && (
              <>
                <div>
                  <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                    Status (Kanban)
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {RECORDING_STATUSES.map((st) => {
                      const active = recordingStatus === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setRecordingStatus(st.id)}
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

                <div>
                  <label className="block">
                    <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                      Unidade / Local <span className="font-normal">(opcional)</span>
                    </span>
                    <input
                      id="drawer-unit"
                      name="unit"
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
              </>
            )}

            {/* Theme */}
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-ink-muted">
                Tema <span className="text-[#b5467e]">*</span>
              </span>
              <input
                id="drawer-theme"
                name="theme"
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
                <label
                  htmlFor="drawer-copy"
                  className="text-[12px] font-semibold text-ink-muted"
                >
                  Copy {kind === 'recording' && <span className="font-normal">/ Roteiro</span>}
                </label>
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
                id="drawer-copy"
                name="copy"
                rows={4}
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

            {/* Editorial Metadata (Publication-only: Code, Arts Count, Art Direction, Pending Notes) */}
            {kind === 'publication' && (
              <div className="space-y-3 rounded-[10px] border border-border-subtle bg-page-bg/70 p-3.5">
                <span className="block text-[11.5px] font-bold uppercase tracking-wide text-ink-muted">
                  Detalhes de produção (opcional)
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="mb-1 block text-[11.5px] font-semibold text-ink-muted">
                      Código da peça
                    </span>
                    <input
                      id="drawer-code"
                      name="code"
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Ex: O01, O01S"
                      className="h-[34px] w-full rounded-[8px] border border-border-subtle bg-surface px-2.5 text-[12.5px] font-medium text-ink-primary outline-none focus:border-brand-primary"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-[11.5px] font-semibold text-ink-muted">
                      {pubTag === 'Stories' ? 'Telas de stories' : 'Qtd. de artes'}
                    </span>
                    <input
                      id="drawer-arts-count"
                      name="artsCount"
                      type="number"
                      min={1}
                      max={30}
                      value={artsCount}
                      onChange={(e) => setArtsCount(Math.max(1, Number(e.target.value) || 1))}
                      className="h-[34px] w-full rounded-[8px] border border-border-subtle bg-surface px-2.5 text-[12.5px] font-medium text-ink-primary outline-none focus:border-brand-primary"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1 block text-[11.5px] font-semibold text-ink-muted">
                    Direção de arte
                  </span>
                  <textarea
                    id="drawer-art-direction"
                    name="artDirection"
                    rows={2}
                    value={artDirection}
                    onChange={(e) => setArtDirection(e.target.value)}
                    placeholder="Referências visuais, cores, enquadramento, orientações de design..."
                    className="w-full resize-y rounded-[8px] border border-border-subtle bg-surface p-2.5 text-[12.5px] leading-relaxed text-ink-primary outline-none focus:border-brand-primary"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-[11.5px] font-semibold text-ink-muted">
                    Pendências / Dependências
                  </span>
                  <textarea
                    id="drawer-pending-notes"
                    name="pendingNotes"
                    rows={2}
                    value={pendingNotes}
                    onChange={(e) => setPendingNotes(e.target.value)}
                    placeholder="Validações pendentes, aprovações, fotos ou contatos a confirmar..."
                    className="w-full resize-y rounded-[8px] border border-border-subtle bg-surface p-2.5 text-[12.5px] leading-relaxed text-ink-primary outline-none focus:border-brand-primary"
                  />
                </label>
              </div>
            )}

            {/* Google Drive Link */}
            <div>
              <label
                htmlFor="drawer-drive-url"
                className="mb-1.5 flex items-center gap-1.5 text-[12px] font-semibold text-ink-muted"
              >
                <FolderOpen className="h-[13px] w-[13px] text-brand-primary" />
                <span>Link do Drive</span>
                <span className="font-normal">(opcional)</span>
              </label>

              <div className="flex items-center gap-2">
                <input
                  id="drawer-drive-url"
                  name="driveUrl"
                  type="text"
                  inputMode="url"
                  value={driveUrl}
                  onChange={(e) => setDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="h-[38px] min-w-0 flex-1 rounded-[9px] border border-border-subtle bg-page-bg px-3 text-[13px] font-medium text-ink-primary outline-none transition-colors focus:border-brand-primary focus:bg-surface"
                />

                {normalizedDriveLink && (
                  <a
                    href={normalizedDriveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-[38px] shrink-0 items-center gap-1.5 rounded-[9px] border border-brand-border-active bg-surface-selected px-3 text-[12px] font-semibold text-brand-primary transition-colors hover:bg-[#ebe0fb]"
                  >
                    <ExternalLink className="h-[13px] w-[13px]" />
                    Abrir
                  </a>
                )}
              </div>
            </div>

            {/* Import Images */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-ink-muted">
                  <ImagePlus className="h-[13px] w-[13px] text-brand-primary" />
                  <span>Importar imagens</span>
                  <span className="font-normal">(opcional)</span>
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  {images.length}/{MAX_IMAGES_PER_ITEM}
                </span>
              </div>

              <input
                ref={fileInputRef}
                id="drawer-images"
                name="images"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files) {
                    void handleFilesSelected(e.target.files);
                  }
                }}
                className="sr-only"
              />

              {/* Dropzone / Upload Trigger */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingFiles(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setIsDraggingFiles(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDraggingFiles(false);
                  if (e.dataTransfer.files?.length) {
                    void handleFilesSelected(e.dataTransfer.files);
                  }
                }}
                className={[
                  'flex cursor-pointer flex-col items-center justify-center rounded-[10px] border border-dashed px-4 py-4 text-center transition-all',
                  isDraggingFiles
                    ? 'border-brand-primary bg-surface-selected'
                    : 'border-brand-border-active/80 bg-page-bg hover:border-brand-primary hover:bg-surface-selected/50',
                ].join(' ')}
              >
                <div className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-surface text-brand-primary shadow-xs">
                  <ImagePlus className="h-[17px] w-[17px]" />
                </div>
                <p className="mt-2 text-[12.5px] font-semibold text-ink-primary">
                  {isUploadingImages
                    ? 'Processando imagens...'
                    : 'Clique para importar ou arraste imagens aqui'}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-muted">
                  PNG, JPG, WEBP ou GIF · múltiplas imagens (ideal para Carrossel / Referências)
                </p>
              </div>

              {uploadError && (
                <p className="mt-1.5 text-[11.5px] font-medium text-[#b5467e]">
                  {uploadError}
                </p>
              )}

              {/* Image Previews Grid */}
              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {images.map((img, idx) => (
                    <div
                      key={img.id}
                      className="group relative overflow-hidden rounded-[9px] border border-border-subtle bg-page-bg"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="relative block aspect-square w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-brand-primary"
                        title={`Visualizar ${img.name}`}
                      >
                        <img
                          src={img.dataUrl}
                          alt={img.name}
                          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#241c38]/0 text-white opacity-0 transition-all group-hover:bg-[#241c38]/30 group-hover:opacity-100">
                          <ZoomIn className="h-[18px] w-[18px]" />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveImage(img.id)}
                        aria-label={`Remover ${img.name}`}
                        title="Remover imagem"
                        className="absolute top-1.5 right-1.5 inline-flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#241c38]/75 text-white transition-colors hover:bg-[#87345e]"
                      >
                        <X className="h-[12px] w-[12px]" />
                      </button>

                      <div className="flex items-center justify-between gap-1 bg-surface px-2 py-1 text-[10px]">
                        <span className="truncate font-medium text-ink-primary">
                          {img.name}
                        </span>
                        {img.sizeLabel && (
                          <span className="shrink-0 text-ink-muted">
                            {img.sizeLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle bg-page-bg px-4 py-3 sm:px-[24px] sm:py-[14px]">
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
                disabled={isUploadingImages}
                className="inline-flex h-[38px] items-center justify-center rounded-[10px] bg-brand-primary px-5 text-[13px] font-semibold text-white shadow-[0_2px_8px_rgba(98,61,197,0.22)] transition-colors hover:bg-[#5331ae] disabled:opacity-60"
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

      {/* Image Lightbox Preview */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#140e24]/85 p-6 backdrop-blur-xs"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxIndex(null);
          }}
        >
          <div
            className="relative flex max-h-[90vh] max-w-[90vw] flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[lightboxIndex].dataUrl}
              alt={images[lightboxIndex].name}
              className="max-h-[80vh] max-w-[85vw] rounded-[12px] object-contain shadow-2xl"
            />
            <div className="mt-3 flex items-center gap-3 rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-medium text-white backdrop-blur-md">
              <span className="max-w-[260px] truncate">
                {images[lightboxIndex].name}
              </span>
              <span className="text-white/70">
                {lightboxIndex + 1} / {images.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Fechar visualização"
              className="absolute -top-3 -right-3 inline-flex h-[34px] w-[34px] items-center justify-center rounded-full bg-surface text-ink-primary shadow-lg transition-colors hover:bg-track-bg"
            >
              <X className="h-[18px] w-[18px]" />
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + images.length) % images.length,
                    )
                  }
                  aria-label="Imagem anterior"
                  className="absolute top-1/2 left-2 sm:-left-12 inline-flex h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-ink-primary shadow-lg transition-colors hover:bg-surface"
                >
                  <ChevronLeft className="h-[20px] w-[20px]" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % images.length)
                  }
                  aria-label="Próxima imagem"
                  className="absolute top-1/2 right-2 sm:-right-12 inline-flex h-[38px] w-[38px] -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-ink-primary shadow-lg transition-colors hover:bg-surface"
                >
                  <ChevronRight className="h-[20px] w-[20px]" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function defaultKindForSection(section: MainSection): 'recording' | 'publication' {
  return section === 'recordings' ? 'recording' : 'publication';
}
