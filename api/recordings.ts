import { del } from '@vercel/blob';
import { metric, waitUntil } from '@vercel/functions';
import {
  ensureSchema,
  extractBlobPathnames,
  getSql,
  mapRecordingRow,
  type RecordingRecord,
} from './_db.js';

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, date, time, client_id, tag, status, unit, theme, copy, drive_url, images
      FROM recordings
      ORDER BY date ASC, time ASC, created_at ASC
    `;
    const recordings = rows.map((row) => mapRecordingRow(row as Record<string, unknown>));
    metric('planner.recordings.request', 1, { method: 'GET', outcome: 'success' });
    return Response.json({ recordings });
  } catch (error) {
    console.error('[api/recordings] GET failed:', error);
    metric('planner.recordings.request', 1, { method: 'GET', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao carregar gravações.' },
      { status: 500 },
    );
  } finally {
    metric('planner.recordings.duration_ms', performance.now() - startedAt, {
      method: 'GET',
    });
  }
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const body = (await request.json()) as Partial<RecordingRecord>;

    if (!body.id || !body.date || !body.time || !body.clientId || !body.tag || !body.theme) {
      return Response.json(
        { error: 'Campos obrigatórios ausentes.' },
        { status: 400 },
      );
    }

    const sql = getSql();
    const imagesJson = JSON.stringify(body.images ?? []);
    const rows = await sql`
      INSERT INTO recordings (
        id, date, time, client_id, tag, status, unit, theme, copy, drive_url, images
      )
      VALUES (
        ${body.id},
        ${body.date},
        ${body.time},
        ${body.clientId},
        ${body.tag},
        ${body.status ?? 'planejado'},
        ${body.unit ?? ''},
        ${body.theme},
        ${body.copy ?? ''},
        ${body.driveUrl ?? null},
        ${imagesJson}::jsonb
      )
      ON CONFLICT (id) DO UPDATE SET
        date = EXCLUDED.date,
        time = EXCLUDED.time,
        client_id = EXCLUDED.client_id,
        tag = EXCLUDED.tag,
        status = EXCLUDED.status,
        unit = EXCLUDED.unit,
        theme = EXCLUDED.theme,
        copy = EXCLUDED.copy,
        drive_url = EXCLUDED.drive_url,
        images = EXCLUDED.images,
        updated_at = NOW()
      RETURNING id, date, time, client_id, tag, status, unit, theme, copy, drive_url, images
    `;

    const recording = mapRecordingRow(rows[0] as Record<string, unknown>);
    metric('planner.recordings.request', 1, { method: 'POST', outcome: 'success' });
    return Response.json({ recording }, { status: 201 });
  } catch (error) {
    console.error('[api/recordings] POST failed:', error);
    metric('planner.recordings.request', 1, { method: 'POST', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao criar gravação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.recordings.duration_ms', performance.now() - startedAt, {
      method: 'POST',
    });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const body = (await request.json()) as Partial<RecordingRecord> & { id?: string };
    if (!body.id) {
      return Response.json({ error: 'ID obrigatório.' }, { status: 400 });
    }

    const sql = getSql();
    const existingRows = await sql`
      SELECT id, date, time, client_id, tag, status, unit, theme, copy, drive_url, images
      FROM recordings
      WHERE id = ${body.id}
    `;
    if (existingRows.length === 0) {
      return Response.json({ error: 'Gravação não encontrada.' }, { status: 404 });
    }

    const current = mapRecordingRow(existingRows[0] as Record<string, unknown>);
    const next: RecordingRecord = {
      ...current,
      ...body,
      id: current.id,
      status: body.status ?? current.status ?? 'planejado',
      driveUrl: 'driveUrl' in body ? body.driveUrl : current.driveUrl,
      images: 'images' in body ? body.images : current.images,
    };

    const imagesJson = JSON.stringify(next.images ?? []);
    const rows = await sql`
      UPDATE recordings
      SET
        date = ${next.date},
        time = ${next.time},
        client_id = ${next.clientId},
        tag = ${next.tag},
        status = ${next.status},
        unit = ${next.unit},
        theme = ${next.theme},
        copy = ${next.copy},
        drive_url = ${next.driveUrl ?? null},
        images = ${imagesJson}::jsonb,
        updated_at = NOW()
      WHERE id = ${current.id}
      RETURNING id, date, time, client_id, tag, status, unit, theme, copy, drive_url, images
    `;

    const oldPaths = extractBlobPathnames(current.images);
    const newPaths = new Set(extractBlobPathnames(next.images));
    const removedPaths = oldPaths.filter((p) => !newPaths.has(p));
    if (removedPaths.length > 0) {
      waitUntil(
        del(removedPaths).catch((err) =>
          console.error('[api/recordings] blob cleanup failed:', err),
        ),
      );
    }

    const recording = mapRecordingRow(rows[0] as Record<string, unknown>);
    metric('planner.recordings.request', 1, { method: 'PATCH', outcome: 'success' });
    return Response.json({ recording });
  } catch (error) {
    console.error('[api/recordings] PATCH failed:', error);
    metric('planner.recordings.request', 1, { method: 'PATCH', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao atualizar gravação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.recordings.duration_ms', performance.now() - startedAt, {
      method: 'PATCH',
    });
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return Response.json({ error: 'ID obrigatório.' }, { status: 400 });
    }

    const sql = getSql();
    const rows = await sql`
      DELETE FROM recordings
      WHERE id = ${id}
      RETURNING images
    `;

    if (rows.length > 0) {
      const removed = extractBlobPathnames(
        mapRecordingRow({
          id,
          date: '',
          time: '',
          client_id: '',
          tag: '',
          unit: '',
          theme: '',
          images: (rows[0] as Record<string, unknown>).images,
        }).images,
      );
      if (removed.length > 0) {
        waitUntil(
          del(removed).catch((err) =>
            console.error('[api/recordings] blob cleanup failed:', err),
          ),
        );
      }
    }

    metric('planner.recordings.request', 1, { method: 'DELETE', outcome: 'success' });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('[api/recordings] DELETE failed:', error);
    metric('planner.recordings.request', 1, { method: 'DELETE', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao excluir gravação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.recordings.duration_ms', performance.now() - startedAt, {
      method: 'DELETE',
    });
  }
}
