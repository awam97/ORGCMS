import type { Row } from '@/lib/admin/db';

export type FormProps = {
  /** The saved record, or an empty object for a new one. */
  record: Partial<Row>;
  /** Its Arabic texts. */
  ar: Partial<Row>;
  isNew: boolean;
  /** Shown inside the shared window instead of on its own page. */
  ajax: boolean;
  title: string;
  /** Values typed before a failed save. */
  old: Record<string, string>;
  cities: Row[];
  sponsors: Row[];
  selectedSponsorIds: number[];
};
