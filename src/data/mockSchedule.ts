import type {
  ClientId,
  ClientMeta,
  PublicationItem,
  PublicationStatus,
  PublicationTag,
  RecordingItem,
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

export const STATUS_BY_ID: Record<PublicationStatus, StatusMeta> =
  PUBLICATION_STATUSES.reduce(
    (acc, st) => {
      acc[st.id] = st;
      return acc;
    },
    {} as Record<PublicationStatus, StatusMeta>,
  );

export const RECORDING_OVERLAY_STYLE = {
  bg: '#fff0d5',
  fg: '#805018',
  border: '#f0d8a8',
};

export const DEFAULT_SELECTED_DATE = { year: 2027, month: 0, day: 13 }; // Quarta-feira, 13 jan 2027

export const INITIAL_RECORDINGS: RecordingItem[] = [
  {
    id: 'rec-1',
    date: '2027-01-06',
    time: '10:00',
    clientId: 'omega-super-troca',
    tag: 'Conteúdo',
    unit: 'Vicente Pires',
    theme: 'Bastidores da troca de óleo expressa',
    copy: 'Mostrar passo a passo do atendimento em até 20 minutos, reforçando limpeza da loja e check-up gratuito de 15 itens.',
  },
  {
    id: 'rec-2',
    date: '2027-01-11',
    time: '10:00',
    clientId: 'omega-pneus',
    tag: 'Tráfego',
    unit: 'Asa Norte',
    theme: 'Oferta de alinhamento + balanceamento',
    copy: 'Gancho nos primeiros 3s mostrando desgaste irregular do pneu. CTA direta para agendamento no WhatsApp da unidade.',
  },
  {
    id: 'rec-3',
    date: '2027-01-13',
    time: '11:00',
    clientId: 'supermercado-favorito',
    tag: 'Conteúdo',
    unit: 'Asa Sul',
    theme: 'Tour do hortifrúti fresquinho da quarta',
    copy: 'Captação dinâmica com cortes rápidos nas bancas de frutas e legumes + depoimento curto da gerente destacando ofertas do dia.',
  },
  {
    id: 'rec-4',
    date: '2027-01-19',
    time: '14:00',
    clientId: 'te-levo',
    tag: 'Tráfego',
    unit: 'M Norte',
    theme: 'Criativo de captação de novos motoristas',
    copy: 'Vídeo vertical estilo UGC explicando taxa justa, suporte local e repasse rápido para motoristas parceiros.',
  },
  {
    id: 'rec-5',
    date: '2027-01-22',
    time: '09:00',
    clientId: 'omega-super-troca',
    tag: 'Conteúdo',
    unit: 'Ceilândia',
    theme: 'Mito ou verdade sobre aditivo de radiador',
    copy: 'Mecânico chefe responde às 3 dúvidas mais frequentes dos clientes em formato dinâmico para Reels.',
  },
  {
    id: 'rec-6',
    date: '2027-01-28',
    time: '10:00',
    clientId: 'omega-pneus',
    tag: 'Tráfego',
    unit: 'Aparecida',
    theme: 'Campanha volta às aulas: revisão de pneus',
    copy: 'Foco em segurança familiar na chuva. Encerramento com condição especial de parcelamento sem juros.',
  },
];

export const INITIAL_PUBLICATIONS: PublicationItem[] = [
  {
    id: 'pub-1',
    date: '2027-01-04',
    time: '09:00',
    clientId: 'omega-super-troca',
    tag: 'Carrossel',
    channel: 'instagram',
    status: 'publicado',
    theme: 'Checklist de manutenção para começar o ano',
    copy: 'Comece 2027 com o carro em dia! Arraste para o lado e confira os 5 itens essenciais que evitam dor de cabeça na estrada.',
  },
  {
    id: 'pub-2',
    date: '2027-01-06',
    time: '12:00',
    clientId: 'supermercado-favorito',
    tag: 'Stories',
    channel: 'instagram',
    status: 'publicado',
    theme: 'Quarta Verde: ofertas relâmpago do hortifrúti',
    copy: 'Sequência de 4 stories com enquete de receita saudável e link direto para o encarte digital da semana.',
  },
  {
    id: 'pub-3',
    date: '2027-01-08',
    time: '10:00',
    clientId: 'omega-pneus',
    tag: 'Reels',
    channel: 'instagram',
    status: 'agendado',
    theme: 'Como saber a hora certa de trocar o pneu (TWI)',
    copy: 'Você sabia que existe uma marcação no próprio pneu que avisa a hora da troca? Salve esse vídeo e confira no seu carro hoje!',
  },
  {
    id: 'pub-4',
    date: '2027-01-11',
    time: '09:00',
    clientId: 'te-levo',
    tag: 'Post',
    channel: 'instagram',
    status: 'agendado',
    theme: 'Primeira corrida com cupom de boas-vindas',
    copy: 'Mobilidade rápida, segura e com preço justo na sua região. Baixe o app Te Levo e use o cupom PRIMEIRA10 na sua primeira viagem.',
  },
  {
    id: 'pub-5',
    date: '2027-01-13',
    time: '09:00',
    clientId: 'omega-super-troca',
    tag: 'Reels',
    channel: 'instagram',
    status: 'aprovado',
    theme: 'Dica de manutenção: óleo sintético x semissintético',
    copy: 'Qual é o óleo ideal para o motor do seu carro? Em 45 segundos explicamos a diferença e como evitar desgaste prematuro.',
  },
  {
    id: 'pub-6',
    date: '2027-01-13',
    time: '14:00',
    clientId: 'supermercado-favorito',
    tag: 'Post Duplo',
    channel: 'instagram',
    status: 'em-revisao',
    theme: 'Combo churrasco de fim de semana',
    copy: 'Card 1: cortes selecionados com preço especial. Card 2: acompanhamentos e bebidas geladas para garantir o churrasco completo.',
  },
  {
    id: 'pub-7',
    date: '2027-01-13',
    time: '17:00',
    clientId: 'omega-pneus',
    tag: 'Post',
    channel: 'facebook',
    status: 'agendado',
    theme: 'Pergunta da semana: quando foi seu último alinhamento?',
    copy: 'Volante puxando para o lado ou pneus gastando desigual? Comente aqui há quanto tempo você fez o último alinhamento!',
  },
  {
    id: 'pub-8',
    date: '2027-01-15',
    time: '11:00',
    clientId: 'te-levo',
    tag: 'Stories',
    channel: 'instagram',
    status: 'proposto',
    theme: 'Caixinha: para onde a Te Levo te leva hoje?',
    copy: 'Sequência interativa com caixinha de perguntas + repost de passageiros elogiando a pontualidade dos motoristas.',
  },
  {
    id: 'pub-9',
    date: '2027-01-18',
    time: '09:00',
    clientId: 'omega-super-troca',
    tag: 'Carrossel',
    channel: 'instagram',
    status: 'em-revisao',
    theme: '4 sinais de que o filtro de ar precisa de troca',
    copy: 'Consumo alto de combustível e perda de potência podem ser culpa do filtro sujo. Deslize e veja quando trocar.',
  },
  {
    id: 'pub-10',
    date: '2027-01-20',
    time: '12:00',
    clientId: 'supermercado-favorito',
    tag: 'Reels',
    channel: 'instagram',
    status: 'proposto',
    theme: 'Receita prática em 1 minuto com itens do encarte',
    copy: 'Jantar pronto em 15 minutos usando ingredientes da oferta da semana no Supermercado Favorito. Salve para fazer hoje!',
  },
  {
    id: 'pub-11',
    date: '2027-01-22',
    time: '10:00',
    clientId: 'te-levo',
    tag: 'Post Duplo',
    channel: 'facebook',
    status: 'reprogramado',
    theme: 'Segurança em cada trajeto: compartilhe sua rota',
    copy: 'No app Te Levo você acompanha o motorista em tempo real e compartilha a viagem com quem quiser em um toque.',
  },
  {
    id: 'pub-12',
    date: '2027-01-25',
    time: '14:00',
    clientId: 'omega-pneus',
    tag: 'Post',
    channel: 'facebook',
    status: 'aprovado',
    theme: 'Depoimento de cliente sobre calibragem e rodízio',
    copy: 'Mais quilometragem e segurança para quem roda todo dia. Veja o que nossos clientes dizem sobre o atendimento da Omega Pneus.',
  },
  {
    id: 'pub-13',
    date: '2027-01-27',
    time: '09:00',
    clientId: 'omega-super-troca',
    tag: 'Stories',
    channel: 'instagram',
    status: 'proposto',
    theme: 'Antes e depois: higienização do ar-condicionado',
    copy: 'Mostre a diferença do filtro de cabine novo x usado com enquete: "Faz quanto tempo que você trocou o seu?"',
  },
  {
    id: 'pub-14',
    date: '2027-01-29',
    time: '17:00',
    clientId: 'supermercado-favorito',
    tag: 'Carrossel',
    channel: 'instagram',
    status: 'reprogramado',
    theme: 'Festival de Verão: bebidas e petiscos',
    copy: 'Seleção especial para curtir o fim de semana com economia de verdade. Confira as ofertas válidas até domingo!',
  },
];
