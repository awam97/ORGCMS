import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { uploadPath } from '@/lib/admin/media';

const TYPES: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp',
  mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/x-m4v', ogg: 'video/ogg', pdf: 'application/pdf',
};

/** Files uploaded while the site is running: Next.js itself only serves those present when it was built. */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string[] }> }) {
  const full = uploadPath((await params).file.join('/'));
  const type = full && TYPES[path.extname(full).slice(1).toLowerCase()];
  if (!full || !type) return new Response('Not found', { status: 404 });
  try {
    return new Response(new Uint8Array(await readFile(full)), {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
