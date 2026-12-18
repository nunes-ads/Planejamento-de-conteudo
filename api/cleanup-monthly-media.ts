import { del } from '@vercel/blob';
import { metric } from '@vercel/functions';
import { handleSchedule } from '@vercel/schedules';
import {
  ensureSchema,
  extractBlobPathnames,
  getSql,
  type MediaAttachmentRecord,
} from './_db.js';

const BLOB_DELETE_BATCH_SIZE = 100;

/**
 * Returns the first day of the current month in America/Sao_Paulo (YYYY-MM-01).
 * All cards with date < cutoff belong to previous months.
 */
function getCurrentMonthStartIso(referenceDate: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(referenceDate);

  const year = parts.find((p) => p.type === 'year')?.value ?? String(referenceDate.getUTCFullYear());
  const month =
    parts.find((p) => p.type === 'month')?.value ??
    String(referenceDate.getUTCMonth() + 1).padStart(2, '0');

  return `${year}-${month}-01`;
}

function parseRawImages(raw: unknown): MediaAttachmentRecord[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as MediaAttachmentRecord[];
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as MediaAttachmentRecord[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Runs automatically on the 5th of every month (03:00 America/Sao_Paulo).
 * Deletes ONLY imported media files stored in Vercel Blob for cards from
 * previous months — preserving 100% of the cards (theme, copy, Drive link,
 * client, tags, status, date, and time).
 */
export const POST = handleSchedule(async (metadata) => {
  const startedAt = performance.now();
  const cutoffIso = getCurrentMonthStartIso(metadata.scheduledAt);

  try {
    await ensureSchema();
    const sql = getSql();

    const [pubRows, recRows] = await Promise.all([
      sql`
        SELECT id, images
        FROM publications
        WHERE date < ${cutoffIso}
          AND jsonb_typeof(images) = 'array'
          AND jsonb_array_length(images) > 0
      `,
      sql`
        SELECT id, images
        FROM recordings
        WHERE date < ${cutoffIso}
          AND jsonb_typeof(images) = 'array'
          AND jsonb_array_length(images) > 0
      `,
    ]);

    const blobPathnames = new Set<string>();
    const pubIds: string[] = [];
    const recIds: string[] = [];

    for (const row of pubRows) {
      const r = row as Record<string, unknown>;
      pubIds.push(String(r.id));
      for (const p of extractBlobPathnames(parseRawImages(r.images))) {
        blobPathnames.add(p);
      }
    }

    for (const row of recRows) {
      const r = row as Record<string, unknown>;
      recIds.push(String(r.id));
      for (const p of extractBlobPathnames(parseRawImages(r.images))) {
        blobPathnames.add(p);
      }
    }

    // Delete imported files from Vercel Blob in batches
    const pathsToDelete = Array.from(blobPathnames);
    for (let i = 0; i < pathsToDelete.length; i += BLOB_DELETE_BATCH_SIZE) {
      const batch = pathsToDelete.slice(i, i + BLOB_DELETE_BATCH_SIZE);
      await del(batch);
    }

    // Clear ONLY the imported `images` column — never delete cards
    if (pubIds.length > 0) {
      await sql`
        UPDATE publications
        SET images = '[]'::jsonb, updated_at = NOW()
        WHERE id = ANY(${pubIds}::text[])
      `;
    }

    if (recIds.length > 0) {
      await sql`
        UPDATE recordings
        SET images = '[]'::jsonb, updated_at = NOW()
        WHERE id = ANY(${recIds}::text[])
      `;
    }

    const totalCardsCleaned = pubIds.length + recIds.length;
    metric('planner.cleanup.blobs_deleted', pathsToDelete.length, { outcome: 'success' });
    metric('planner.cleanup.cards_cleaned', totalCardsCleaned, { outcome: 'success' });

    console.log(
      `[cleanup-monthly-media] execution=${metadata.executionId} cutoff=${cutoffIso} cards_cleaned=${totalCardsCleaned} blobs_deleted=${pathsToDelete.length}`,
    );
  } catch (error) {
    console.error('[cleanup-monthly-media] failed:', error);
    metric('planner.cleanup.blobs_deleted', 0, { outcome: 'error' });
    throw error;
  } finally {
    metric('planner.cleanup.duration_ms', performance.now() - startedAt);
  }
});
