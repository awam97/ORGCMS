const ENDPOINT = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=';
const LONGEST = 1000;

/** Splits between sentences or words so that each request address stays short enough. */
function pieces(text: string): string[] {
  const parts: string[] = [];
  let rest = text;
  while (rest.length > LONGEST) {
    const window = rest.slice(0, LONGEST);
    const cut = Math.max(window.lastIndexOf('\n'), window.lastIndexOf('.'), window.lastIndexOf('؟')) + 1 || window.lastIndexOf(' ') + 1 || LONGEST;
    parts.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  return [...parts, rest];
}

/** English version of a text typed in Arabic. The Arabic text is kept when the service does not answer. */
export async function translate(input: string): Promise<string> {
  const text = input.trim();
  if (!text) return '';
  try {
    const translated = await Promise.all(
      pieces(text).map(async (piece) => {
        const response = await fetch(ENDPOINT + encodeURIComponent(piece), { signal: AbortSignal.timeout(8000) });
        if (!response.ok) throw new Error(`Translation answered ${response.status}`);
        const [segments] = (await response.json()) as [[string | null][]];
        return segments.map(([segment]) => segment ?? '').join('');
      }),
    );
    return translated.join(' ').trim() || text;
  } catch (error) {
    console.error('Text not translated', error);
    return text;
  }
}

/** Address part made from a title: letters, numbers and dashes. */
export function slugify(title: string): string {
  return title
    .replace(/<[^>]*>/g, '')
    .replace(/&.+?;/g, '')
    .replace(/[^\p{L}\p{N}\p{M}_ -]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .toLowerCase()
    .replace(/^-+|-+$/g, '');
}
