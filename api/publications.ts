import { del } from '@vercel/blob';
import { metric, waitUntil } from '@vercel/functions';
import {
  ensureSchema,
  extractBlobPathnames,
  getSql,
  mapPublicationRow,
  type PublicationRecord,
} from './_db.js';

export async function GET(): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const sql = getSql();
    const rows = await sql`
      SELECT id, date, time, client_id, tag, channel, status, theme, copy, code, arts_count, art_direction, pending_notes, drive_url, images
      FROM publications
      ORDER BY date ASC, time ASC, created_at ASC
    `;
    const publications = rows.map((row) => mapPublicationRow(row as Record<string, unknown>));
    metric('planner.publications.request', 1, { method: 'GET', outcome: 'success' });
    return Response.json({ publications });
  } catch (error) {
    console.error('[api/publications] GET failed:', error);
    metric('planner.publications.request', 1, { method: 'GET', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao carregar publicações.' },
      { status: 500 },
    );
  } finally {
    metric('planner.publications.duration_ms', performance.now() - startedAt, {
      method: 'GET',
    });
  }
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const body = (await request.json()) as Partial<PublicationRecord>;

    if (!body.id || !body.date || !body.time || !body.clientId || !body.tag || !body.theme) {
      return Response.json(
        { error: 'Campos obrigatórios ausentes.' },
        { status: 400 },
      );
    }

    const sql = getSql();
    const imagesJson = JSON.stringify(body.images ?? []);
    const artsCount =
      typeof body.artsCount === 'number' && Number.isFinite(body.artsCount) && body.artsCount >= 1
        ? Math.round(body.artsCount)
        : 1;
    const rows = await sql`
      INSERT INTO publications (
        id, date, time, client_id, tag, channel, status, theme, copy, code, arts_count, art_direction, pending_notes, drive_url, images
      )
      VALUES (
        ${body.id},
        ${body.date},
        ${body.time},
        ${body.clientId},
        ${body.tag},
        ${body.channel ?? 'instagram'},
        ${body.status ?? 'proposto'},
        ${body.theme},
        ${body.copy ?? ''},
        ${body.code ?? null},
        ${artsCount},
        ${body.artDirection ?? null},
        ${body.pendingNotes ?? null},
        ${body.driveUrl ?? null},
        ${imagesJson}::jsonb
      )
      ON CONFLICT (id) DO UPDATE SET
        date = EXCLUDED.date,
        time = EXCLUDED.time,
        client_id = EXCLUDED.client_id,
        tag = EXCLUDED.tag,
        channel = EXCLUDED.channel,
        status = EXCLUDED.status,
        theme = EXCLUDED.theme,
        copy = EXCLUDED.copy,
        code = EXCLUDED.code,
        arts_count = EXCLUDED.arts_count,
        art_direction = EXCLUDED.art_direction,
        pending_notes = EXCLUDED.pending_notes,
        drive_url = EXCLUDED.drive_url,
        images = EXCLUDED.images,
        updated_at = NOW()
      RETURNING id, date, time, client_id, tag, channel, status, theme, copy, code, arts_count, art_direction, pending_notes, drive_url, images
    `;

    const publication = mapPublicationRow(rows[0] as Record<string, unknown>);
    metric('planner.publications.request', 1, { method: 'POST', outcome: 'success' });
    return Response.json({ publication }, { status: 201 });
  } catch (error) {
    console.error('[api/publications] POST failed:', error);
    metric('planner.publications.request', 1, { method: 'POST', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao criar publicação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.publications.duration_ms', performance.now() - startedAt, {
      method: 'POST',
    });
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    await ensureSchema();
    const body = (await request.json()) as Partial<PublicationRecord> & { id?: string };
    if (!body.id) {
      return Response.json({ error: 'ID obrigatório.' }, { status: 400 });
    }

    const sql = getSql();
    const existingRows = await sql`
      SELECT id, date, time, client_id, tag, channel, status, theme, copy, code, arts_count, art_direction, pending_notes, drive_url, images
      FROM publications
      WHERE id = ${body.id}
    `;
    if (existingRows.length === 0) {
      return Response.json({ error: 'Publicação não encontrada.' }, { status: 404 });
    }

    const current = mapPublicationRow(existingRows[0] as Record<string, unknown>);
    const next: PublicationRecord = {
      ...current,
      ...body,
      id: current.id,
      code: 'code' in body ? body.code : current.code,
      artsCount:
        typeof body.artsCount === 'number' && Number.isFinite(body.artsCount) && body.artsCount >= 1
          ? Math.round(body.artsCount)
          : current.artsCount ?? 1,
      artDirection: 'artDirection' in body ? body.artDirection : current.artDirection,
      pendingNotes: 'pendingNotes' in body ? body.pendingNotes : current.pendingNotes,
      driveUrl: 'driveUrl' in body ? body.driveUrl : current.driveUrl,
      images: 'images' in body ? body.images : current.images,
    };

    const imagesJson = JSON.stringify(next.images ?? []);
    const rows = await sql`
      UPDATE publications
      SET
        date = ${next.date},
        time = ${next.time},
        client_id = ${next.clientId},
        tag = ${next.tag},
        channel = ${next.channel},
        status = ${next.status},
        theme = ${next.theme},
        copy = ${next.copy},
        code = ${next.code ?? null},
        arts_count = ${next.artsCount ?? 1},
        art_direction = ${next.artDirection ?? null},
        pending_notes = ${next.pendingNotes ?? null},
        drive_url = ${next.driveUrl ?? null},
        images = ${imagesJson}::jsonb,
        updated_at = NOW()
      WHERE id = ${current.id}
      RETURNING id, date, time, client_id, tag, channel, status, theme, copy, code, arts_count, art_direction, pending_notes, drive_url, images
    `;

    // Clean up any removed private blobs in background
    const oldPaths = extractBlobPathnames(current.images);
    const newPaths = new Set(extractBlobPathnames(next.images));
    const removedPaths = oldPaths.filter((p) => !newPaths.has(p));
    if (removedPaths.length > 0) {
      waitUntil(
        del(removedPaths).catch((err) =>
          console.error('[api/publications] blob cleanup failed:', err),
        ),
      );
    }

    const publication = mapPublicationRow(rows[0] as Record<string, unknown>);
    metric('planner.publications.request', 1, { method: 'PATCH', outcome: 'success' });
    return Response.json({ publication });
  } catch (error) {
    console.error('[api/publications] PATCH failed:', error);
    metric('planner.publications.request', 1, { method: 'PATCH', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao atualizar publicação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.publications.duration_ms', performance.now() - startedAt, {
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
      DELETE FROM publications
      WHERE id = ${id}
      RETURNING images
    `;

    if (rows.length > 0) {
      const removed = extractBlobPathnames(
        mapPublicationRow({
          id,
          date: '',
          time: '',
          client_id: '',
          tag: '',
          channel: '',
          status: '',
          theme: '',
          images: (rows[0] as Record<string, unknown>).images,
        }).images,
      );
      if (removed.length > 0) {
        waitUntil(
          del(removed).catch((err) =>
            console.error('[api/publications] blob cleanup failed:', err),
          ),
        );
      }
    }

    metric('planner.publications.request', 1, { method: 'DELETE', outcome: 'success' });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('[api/publications] DELETE failed:', error);
    metric('planner.publications.request', 1, { method: 'DELETE', outcome: 'error' });
    return Response.json(
      { error: 'Falha ao excluir publicação.' },
      { status: 500 },
    );
  } finally {
    metric('planner.publications.duration_ms', performance.now() - startedAt, {
      method: 'DELETE',
    });
  }
}
