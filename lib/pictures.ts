/**
 * Uploaded pictures are shown through Next.js's image service, which sends a small WebP copy instead of the
 * original. Pictures from other websites, drawings (SVG) and animations (GIF) are shown as they are.
 */
const WIDTHS = [96, 256, 384, 640, 828, 1200, 1920];
export type PictureWidth = 96 | 256 | 384 | 640 | 828 | 1200 | 1920;

/** The site's own public address, also known while pages are prepared without a visitor. */
export function siteHost(): string {
  const address = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.SITE_URL || '';
  return address.replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
}

/** Address of this site's own Blob store, so that no one can have pictures from other stores resized here. */
export function blobHost(): string | null {
  const store = /^vercel_blob_rw_([a-z0-9]+)_/i.exec(process.env.BLOB_READ_WRITE_TOKEN ?? '')?.[1];
  return store ? `${store.toLowerCase()}.public.blob.vercel-storage.com` : null;
}

/** The address to resize, or null when the picture has to be shown as it is. */
function resizable(source: string): string | null {
  if (!/\.(jpe?g|png|webp)$/i.test(source)) return null;
  if (source.startsWith('/uploads/')) return source;
  try {
    const { protocol, host, pathname } = new URL(source);
    if (protocol !== 'https:' || !pathname.startsWith('/uploads/')) return null;
    if (host === siteHost()) return pathname;
    return host === blobHost() ? source : null;
  } catch {
    return null;
  }
}

const resized = (address: string, width: number) => `/_next/image?url=${encodeURIComponent(address)}&w=${width}&q=75`;

/** One size, for pictures that are always shown small and for CSS backgrounds. */
export function picture(source: string, width: PictureWidth): string {
  const address = resizable(source);
  return address ? resized(address, width) : source;
}

/** Several sizes: the browser takes the one that fits the screen. `sizes` tells how wide the picture is shown. */
export function pictureSizes(source: string, largest: PictureWidth, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  const address = resizable(source);
  if (!address) return { src: source };
  const widths = WIDTHS.filter((width) => width >= 384 && width <= largest);
  return { src: resized(address, largest), srcSet: widths.map((width) => `${resized(address, width)} ${width}w`).join(', '), sizes };
}
