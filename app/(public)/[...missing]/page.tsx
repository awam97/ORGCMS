import { notFound } from 'next/navigation';

/** Any address without a page shows the site's own 404. */
export default function MissingPage() {
  notFound();
}
