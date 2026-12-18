import { get } from '@vercel/blob';

export async function GET(request: Request): Promise<Response> {
  try {
    const url = new URL(request.url);
    const pathname = url.searchParams.get('pathname');

    if (!pathname || !pathname.startsWith('media/')) {
      return new Response('Not found', { status: 404 });
    }

    const result = await get(pathname, { access: 'private' });
    if (!result || result.statusCode !== 200) {
      return new Response('Not found', { status: 404 });
    }

    return new Response(result.stream, {
      status: 200,
      headers: {
        'Content-Type': result.blob.contentType || 'application/octet-stream',
        'Cache-Control': 'private, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (error) {
    console.error('[api/blob] GET failed:', error);
    return new Response('Failed to load media', { status: 500 });
  }
}
