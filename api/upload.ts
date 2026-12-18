import { del, put } from '@vercel/blob';
import { metric } from '@vercel/functions';

interface UploadPayload {
  id?: string;
  name?: string;
  dataUrl?: string;
  mimeType?: string;
  sizeLabel?: string;
}

const ALLOWED_MIME_PREFIX = 'image/';
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB safety ceiling

function sanitizeFilename(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80) || 'image.jpg';
}

export async function POST(request: Request): Promise<Response> {
  const startedAt = performance.now();
  try {
    const body = (await request.json()) as UploadPayload;
    if (!body.dataUrl || !body.name || !body.mimeType) {
      return Response.json(
        { error: 'Dados da imagem ausentes.' },
        { status: 400 },
      );
    }

    if (!body.mimeType.startsWith(ALLOWED_MIME_PREFIX)) {
      return Response.json(
        { error: 'Apenas arquivos de imagem são permitidos.' },
        { status: 400 },
      );
    }

    const commaIndex = body.dataUrl.indexOf(',');
    if (commaIndex === -1) {
      return Response.json({ error: 'Formato de imagem inválido.' }, { status: 400 });
    }

    const base64 = body.dataUrl.slice(commaIndex + 1);
    const buffer = Buffer.from(base64, 'base64');

    if (buffer.byteLength > MAX_UPLOAD_BYTES) {
      return Response.json(
        { error: 'Imagem excede o limite máximo de 4 MB.' },
        { status: 413 },
      );
    }

    const safeName = sanitizeFilename(body.name);
    const blob = await put(`media/${safeName}`, buffer, {
      access: 'private',
      contentType: body.mimeType,
      addRandomSuffix: true,
    });

    const proxyUrl = `/api/blob?pathname=${encodeURIComponent(blob.pathname)}`;

    metric('planner.blob.upload', 1, { outcome: 'success' });
    return Response.json(
      {
        attachment: {
          id: body.id ?? `img-${Date.now()}`,
          name: body.name,
          dataUrl: proxyUrl,
          pathname: blob.pathname,
          mimeType: body.mimeType,
          sizeLabel: body.sizeLabel,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('[api/upload] POST failed:', error);
    metric('planner.blob.upload', 1, { outcome: 'error' });
    return Response.json(
      { error: 'Falha ao enviar imagem para o Vercel Blob.' },
      { status: 500 },
    );
  } finally {
    metric('planner.blob.upload_duration_ms', performance.now() - startedAt);
  }
}

export async function DELETE(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const pathname = url.searchParams.get('pathname');
    if (!pathname || !pathname.startsWith('media/')) {
      return Response.json({ error: 'Pathname inválido.' }, { status: 400 });
    }

    await del(pathname);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('[api/upload] DELETE failed:', error);
    return Response.json(
      { error: 'Falha ao remover imagem.' },
      { status: 500 },
    );
  }
}
