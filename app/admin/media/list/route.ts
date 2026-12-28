import { currentAdmin } from '@/lib/admin/auth';
import { rows } from '@/lib/admin/db';
import { url } from '@/lib/text';

/** Files for the media window. */
export async function GET() {
  if (!(await currentAdmin())) return Response.json({ success: false }, { status: 401 });
  const media = await rows('SELECT * FROM media ORDER BY id DESC');
  return Response.json(media.map((item) => ({ ...item, url: url(item.file_path) })));
}
