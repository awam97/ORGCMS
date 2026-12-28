import { randomBytes } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, put } from '@vercel/blob';
import { sqlNow } from '../request';

const MB = 1024 * 1024;
const KINDS = [
  { type: /^image\//, extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'], size: 5 * MB },
  { type: /^video\//, extensions: ['mp4', 'webm', 'mov', 'm4v', 'ogg'], size: 25 * MB },
  { type: /^application\/pdf$/, extensions: ['pdf'], size: 10 * MB },
];

export const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');

export type StoredFile = { file_name: string; file_path: string; file_type: string; file_size: number; created_at: string };

/** Saves an upload to Vercel Blob when it is configured, otherwise to public/uploads. Null when it is not allowed or fails. */
export async function storeFile(file: File, folder: string): Promise<StoredFile | null> {
  const extension = path.extname(file.name).slice(1).toLowerCase();
  const type = file.type.toLowerCase();
  const kind = KINDS.find((candidate) => candidate.type.test(type));
  if (!kind || !kind.extensions.includes(extension) || file.size === 0 || file.size > kind.size) return null;

  const name = `${Math.floor(Date.now() / 1000)}_${randomBytes(10).toString('hex')}.${extension}`;
  let filePath = `uploads/${folder}/${name}`;
  try {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      filePath = (await put(filePath, file, { access: 'public', contentType: type })).url;
    } else {
      await mkdir(path.join(UPLOADS_DIR, folder), { recursive: true });
      await writeFile(path.join(UPLOADS_DIR, folder, name), Buffer.from(await file.arrayBuffer()));
    }
  } catch (error) {
    console.error('Upload not stored', error);
    return null;
  }
  return { file_name: file.name, file_path: filePath, file_type: type, file_size: file.size, created_at: sqlNow() };
}

/** What content tables keep: the file name, or the full address of a Blob upload. */
export const storedName = (file: StoredFile) => (/^https:/.test(file.file_path) ? file.file_path : path.basename(file.file_path));

/** Address of a file on disk, or null when the path points outside public/uploads. */
export function uploadPath(relative: string): string | null {
  const full = path.resolve(UPLOADS_DIR, relative);
  return full.startsWith(UPLOADS_DIR + path.sep) ? full : null;
}

export async function deleteFile(filePath: string): Promise<boolean> {
  try {
    if (/^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(filePath)) {
      await del(filePath);
      return true;
    }
    const full = filePath.startsWith('uploads/') ? uploadPath(filePath.slice('uploads/'.length)) : null;
    if (!full) return false;
    await unlink(full);
    return true;
  } catch {
    return false;
  }
}
