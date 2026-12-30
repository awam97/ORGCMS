export { default } from '@/app/(public)/layout';

// The pages in this folder are the public ones, kept in a cache per language. The middleware sends visitors here.
// Each is made at its first visit, and again after a change in the control panel or, at the latest, after an hour.
export const dynamic = 'force-static';
export const revalidate = 3600;
export const generateStaticParams = () => [];
