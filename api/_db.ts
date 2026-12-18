import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export interface MediaAttachmentRecord {
  id: string;
  name: string;
  dataUrl: string;
  mimeType: string;
  sizeLabel?: string;
  pathname?: string;
}

export interface PublicationRecord {
  id: string;
  date: string;
  time: string;
  clientId: string;
  tag: string;
  channel: string;
  status: string;
  theme: string;
  copy: string;
  driveUrl?: string;
  images?: MediaAttachmentRecord[];
}

export interface RecordingRecord {
  id: string;
  date: string;
  time: string;
  clientId: string;
  tag: string;
  unit: string;
  theme: string;
  copy: string;
  driveUrl?: string;
  images?: MediaAttachmentRecord[];
}

let cachedSql: NeonQueryFunction<false, false> | null = null;
let schemaInitPromise: Promise<void> | null = null;

function resolveDatabaseUrl(): string {
  const url =
    process.env.PAINEL_SOCIAL_MEDIA_DB_DATABASE_URL ??
    process.env.PAINEL_SOCIAL_MEDIA_DB_POSTGRES_URL ??
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL;

  if (!url) {
    throw new Error(
      'Database URL not configured (expected PAINEL_SOCIAL_MEDIA_DB_DATABASE_URL or DATABASE_URL).',
    );
  }
  return url;
}

export function getSql(): NeonQueryFunction<false, false> {
  if (!cachedSql) {
    cachedSql = neon(resolveDatabaseUrl());
  }
  return cachedSql;
}

export async function ensureSchema(): Promise<void> {
  if (!schemaInitPromise) {
    schemaInitPromise = (async () => {
      const sql = getSql();
      await sql`
        CREATE TABLE IF NOT EXISTS publications (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          time TEXT NOT NULL,
          client_id TEXT NOT NULL,
          tag TEXT NOT NULL,
          channel TEXT NOT NULL,
          status TEXT NOT NULL,
          theme TEXT NOT NULL,
          copy TEXT NOT NULL DEFAULT '',
          drive_url TEXT,
          images JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS recordings (
          id TEXT PRIMARY KEY,
          date TEXT NOT NULL,
          time TEXT NOT NULL,
          client_id TEXT NOT NULL,
          tag TEXT NOT NULL,
          unit TEXT NOT NULL DEFAULT '',
          theme TEXT NOT NULL,
          copy TEXT NOT NULL DEFAULT '',
          drive_url TEXT,
          images JSONB NOT NULL DEFAULT '[]'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
    })().catch((err) => {
      schemaInitPromise = null;
      throw err;
    });
  }
  await schemaInitPromise;
}

function parseImages(raw: unknown): MediaAttachmentRecord[] | undefined {
  if (!raw) return undefined;
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? (JSON.parse(raw) as unknown[])
      : [];
  return list.length > 0 ? (list as MediaAttachmentRecord[]) : undefined;
}

export function mapPublicationRow(row: Record<string, unknown>): PublicationRecord {
  return {
    id: String(row.id),
    date: String(row.date),
    time: String(row.time),
    clientId: String(row.client_id),
    tag: String(row.tag),
    channel: String(row.channel),
    status: String(row.status),
    theme: String(row.theme),
    copy: String(row.copy ?? ''),
    driveUrl: row.drive_url ? String(row.drive_url) : undefined,
    images: parseImages(row.images),
  };
}

export function mapRecordingRow(row: Record<string, unknown>): RecordingRecord {
  return {
    id: String(row.id),
    date: String(row.date),
    time: String(row.time),
    clientId: String(row.client_id),
    tag: String(row.tag),
    unit: String(row.unit ?? ''),
    theme: String(row.theme),
    copy: String(row.copy ?? ''),
    driveUrl: row.drive_url ? String(row.drive_url) : undefined,
    images: parseImages(row.images),
  };
}

export function extractBlobPathnames(images?: MediaAttachmentRecord[]): string[] {
  if (!images || images.length === 0) return [];
  return images
    .map((img) => img.pathname)
    .filter((p): p is string => typeof p === 'string' && p.startsWith('media/'));
}
