export type MainSection = 'recordings' | 'publications';

export type CalendarViewMode = 'day' | 'week' | 'month' | 'year';

export type RecordingSubView = CalendarViewMode;
export type PublicationSubView = CalendarViewMode | 'kanban';
export type SubViewMode = PublicationSubView;

export type ClientId =
  | 'omega-super-troca'
  | 'omega-pneus'
  | 'supermercado-favorito'
  | 'te-levo';

export type SocialChannel = 'instagram' | 'facebook';

export type PublicationTag =
  | 'Stories'
  | 'Post'
  | 'Post Duplo'
  | 'Carrossel'
  | 'Reels';

export type RecordingTag = 'Tráfego' | 'Conteúdo';

export type PublicationStatus =
  | 'proposto'
  | 'em-revisao'
  | 'aprovado'
  | 'agendado'
  | 'publicado'
  | 'reprogramado';

export interface ClientMeta {
  id: ClientId;
  name: string;
  shortName: string;
  bg: string;
  fg: string;
  border: string;
}

export interface StatusMeta {
  id: PublicationStatus;
  label: string;
  bg: string;
  fg: string;
  dot: string;
}

export interface MediaAttachment {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  sizeLabel?: string;
  pathname?: string;
}

export type StorageMode = 'loading' | 'cloud' | 'local';
export type SyncState = 'idle' | 'saving' | 'error';

export interface PublicationItem {
  id: string;
  /** ISO local date YYYY-MM-DD */
  date: string;
  /** 24h HH:mm */
  time: string;
  clientId: ClientId;
  tag: PublicationTag;
  channel: SocialChannel;
  status: PublicationStatus;
  theme: string;
  copy: string;
  driveUrl?: string;
  images?: MediaAttachment[];
}

export interface RecordingItem {
  id: string;
  /** ISO local date YYYY-MM-DD */
  date: string;
  /** 24h HH:mm */
  time: string;
  clientId: ClientId;
  tag: RecordingTag;
  /** Optional location/unit (e.g., Vicente Pires, Asa Norte) */
  unit: string;
  theme: string;
  copy: string;
  driveUrl?: string;
  images?: MediaAttachment[];
}

export type PlannerEntry =
  | { kind: 'publication'; item: PublicationItem }
  | { kind: 'recording'; item: RecordingItem };

export interface PlannerFilters {
  clientId: ClientId | 'all';
  publicationTag: PublicationTag | 'all';
  recordingTag: RecordingTag | 'all';
  status: PublicationStatus | 'all';
  showRecordingsInPublications: boolean;
  showHolidays: boolean;
}

export type HolidayScope = 'BR' | 'DF' | 'GO';

export type SpecialDateKind = 'holiday' | 'commemorative';

export interface SpecialDateItem {
  id: string;
  /** ISO local date YYYY-MM-DD */
  date: string;
  name: string;
  shortName?: string;
  scope: HolidayScope;
  scopeLabel: string;
  kind: SpecialDateKind;
}
