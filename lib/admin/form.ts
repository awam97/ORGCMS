export type Form = {
  /** Trimmed text of a field, or an empty text. */
  text(name: string): string;
  /** Text exactly as typed, for passwords. */
  raw(name: string): string;
  all(name: string): string[];
  /** The chosen file, or null when the field was left empty. */
  file(name: string): File | null;
  /** Typed values to show again when the form has to be corrected. Passwords are left out. */
  typed(): Record<string, string>;
};

export async function readForm(request: Request): Promise<Form> {
  const data = await request.formData().catch(() => new FormData());
  // A switch sends "0" from a hidden field and then "1" when it is on, so the last value counts.
  const raw = (name: string) => {
    const last = data.getAll(name).at(-1);
    return typeof last === 'string' ? last : '';
  };
  return {
    raw,
    text: (name) => raw(name).trim(),
    all: (name) => data.getAll(name).filter((value) => typeof value === 'string'),
    file: (name) => {
      const value = data.get(name);
      return value instanceof File && value.name !== '' ? value : null;
    },
    typed: () =>
      Object.fromEntries([...new Set(data.keys())].filter((name) => !/password|token|code/.test(name) && typeof data.get(name) === 'string').map((name) => [name, raw(name)])),
  };
}

/** The page a form was sent from, on this site only. */
export function previousPage(request: Request, fallback: string): string {
  try {
    const from = new URL(request.headers.get('referer') ?? '');
    return from.pathname.startsWith('/admin') ? from.pathname : fallback;
  } catch {
    return fallback;
  }
}
