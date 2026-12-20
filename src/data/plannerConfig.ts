import type {
  ClientId,
  ClientMeta,
  PublicationStatus,
  PublicationTag,
  RecordingStatus,
  RecordingTag,
  SocialChannel,
  StatusMeta,
} from '../types/planner';

export const CLIENTS: ClientMeta[] = [
  {
    id: 'omega-super-troca',
    name: 'Omega Super Troca',
    shortName: 'Omega Troca',
    bg: '#f1e8fb',
    fg: '#64379d',
    border: '#d8c5f5',
  },
  {
    id: 'omega-pneus',
    name: 'Omega Pneus',
    shortName: 'Omega Pneus',
    bg: '#e5eefd',
    fg: '#2356a3',
    border: '#bfd5fa',
  },
  {
    id: 'supermercado-favorito',
    name: 'Supermercado Favorito',
    shortName: 'Favorito',
    bg: '#e2f5ed',
    fg: '#17604f',
    border: '#b5e3d0',
  },
  {
    id: 'te-levo',
    name: 'Te Levo',
    shortName: 'Te Levo',
    bg: '#faeae4',
    fg: '#8a4533',
    border: '#f0cbbd',
  },
];

export const CLIENTS_BY_ID: Record<ClientId, ClientMeta> = CLIENTS.reduce(
  (acc, client) => {
    acc[client.id] = client;
    return acc;
  },
  {} as Record<ClientId, ClientMeta>,
);

export const PUBLICATION_TAGS: PublicationTag[] = [
  'Stories',
  'Post',
  'Post Duplo',
  'Carrossel',
  'Reels',
];

export const RECORDING_TAGS: RecordingTag[] = ['Tráfego', 'Conteúdo'];

export const SUGGESTED_UNITS: string[] = [
  'Vicente Pires',
  'Asa Norte',
  'Asa Sul',
  'M Norte',
  'Ceilândia',
  'Aparecida',
];

export const CHANNEL_META: Record<
  SocialChannel,
  { id: SocialChannel; label: string; bg: string; fg: string }
> = {
  instagram: {
    id: 'instagram',
    label: 'Instagram',
    bg: '#f1e8fb',
    fg: '#64379d',
  },
  facebook: {
    id: 'facebook',
    label: 'Facebook',
    bg: '#e5eefd',
    fg: '#2356a3',
  },
};

export const PUBLICATION_STATUSES: StatusMeta[] = [
  {
    id: 'proposto',
    label: 'Proposto',
    bg: '#f0ebf6',
    fg: '#60576f',
    dot: '#7b6f91',
  },
  {
    id: 'em-revisao',
    label: 'Em Revisão',
    bg: '#fff0d5',
    fg: '#805018',
    dot: '#b8721d',
  },
  {
    id: 'aprovado',
    label: 'Aprovado',
    bg: '#e2f5ed',
    fg: '#17604f',
    dot: '#1f8a70',
  },
  {
    id: 'agendado',
    label: 'Agendado',
    bg: '#e5eefd',
    fg: '#2356a3',
    dot: '#2f6cc7',
  },
  {
    id: 'publicado',
    label: 'Publicado',
    bg: '#f1e8fb',
    fg: '#623dc5',
    dot: '#623dc5',
  },
  {
    id: 'reprogramado',
    label: 'Reprogramado',
    bg: '#fae6f0',
    fg: '#87345e',
    dot: '#b5467e',
  },
];

export const STATUS_BY_ID: Record<PublicationStatus, StatusMeta<PublicationStatus>> =
  PUBLICATION_STATUSES.reduce(
    (acc, st) => {
      acc[st.id] = st;
      return acc;
    },
    {} as Record<PublicationStatus, StatusMeta<PublicationStatus>>,
  );

export const RECORDING_STATUSES: StatusMeta<RecordingStatus>[] = [
  {
    id: 'planejado',
    label: 'Planejado',
    bg: '#f0ebf6',
    fg: '#60576f',
    dot: '#7b6f91',
  },
  {
    id: 'agendado',
    label: 'Agendado',
    bg: '#e5eefd',
    fg: '#2356a3',
    dot: '#2f6cc7',
  },
  {
    id: 'gravado',
    label: 'Gravado',
    bg: '#fff0d5',
    fg: '#805018',
    dot: '#b8721d',
  },
  {
    id: 'em-edicao',
    label: 'Em Edição',
    bg: '#fae6f0',
    fg: '#87345e',
    dot: '#b5467e',
  },
  {
    id: 'aprovado',
    label: 'Aprovado',
    bg: '#e2f5ed',
    fg: '#17604f',
    dot: '#1f8a70',
  },
  {
    id: 'concluido',
    label: 'Concluído',
    bg: '#f1e8fb',
    fg: '#623dc5',
    dot: '#623dc5',
  },
];

export const RECORDING_STATUS_BY_ID: Record<RecordingStatus, StatusMeta<RecordingStatus>> =
  RECORDING_STATUSES.reduce(
    (acc, st) => {
      acc[st.id] = st;
      return acc;
    },
    {} as Record<RecordingStatus, StatusMeta<RecordingStatus>>,
  );

export const RECORDING_OVERLAY_STYLE = {
  bg: '#fff0d5',
  fg: '#805018',
  border: '#f0d8a8',
};
