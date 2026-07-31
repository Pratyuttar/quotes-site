import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export type Palette = 'ink' | 'soft' | 'coffee';
export const PALETTES: Palette[] = ['ink', 'soft', 'coffee'];

export type Theme = 'life' | 'funny' | 'existential' | 'romantic';
export const THEMES: Theme[] = ['life', 'funny', 'existential', 'romantic'];

/** How your own quotes are signed. Everything else uses its own attribution. */
export const ME = 'Prati';

export type Quote = {
  id: number;
  body: string;
  author: string | null;   // null == written by you
  themes: Theme[];
  year: number;
  month: number | null;
  day: number | null;
  favorite: boolean;
  created_at: string;
};

export type Filters = {
  year: number | null;
  month: number | null;      // only meaningful with a year selected
  theme: Theme | null;
  source: 'mine' | 'others' | null;
  author: string | null;
  favorites: boolean;
  q: string;
};

export const EMPTY: Filters = {
  year: null, month: null, theme: null,
  source: null, author: null, favorites: false, q: '',
};

export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun',
                       'Jul','Aug','Sep','Oct','Nov','Dec'];

export function dateLabel(q: Quote) {
  const m = q.month ? MONTHS[q.month - 1] : null;
  if (m && q.day) return `${q.day} ${m} ${q.year}`;
  if (m) return `${m} ${q.year}`;
  return String(q.year);
}

/** Sort newest first. Undated entries fall to the back of their own year. */
export function byRecency(a: Quote, b: Quote) {
  return (b.year - a.year)
    || ((b.month ?? 0) - (a.month ?? 0))
    || ((b.day ?? 0) - (a.day ?? 0))
    || (Date.parse(b.created_at) - Date.parse(a.created_at));
}

/** Plain substring match, the way Ctrl+F behaves. No stemming. */
export function apply(quotes: Quote[], f: Filters) {
  const needle = f.q.trim().toLowerCase();
  return quotes.filter((q) => {
    if (f.year !== null && q.year !== f.year) return false;
    if (f.month !== null && q.month !== f.month) return false;
    if (f.theme && !q.themes.includes(f.theme)) return false;
    if (f.source === 'mine' && q.author !== null) return false;
    if (f.source === 'others' && q.author === null) return false;
    if (f.author && q.author !== f.author) return false;
    if (f.favorites && !q.favorite) return false;
    if (needle) {
      const hay = `${q.body} ${q.author ?? ''}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
}

/** Sidebar facets, counted against everything except the facet's own filter. */
export function facets(quotes: Quote[], f: Filters) {
  const without = (k: keyof Filters) => apply(quotes, { ...f, [k]: EMPTY[k] });

  const years = new Map<number, number>();
  for (const q of without('year')) years.set(q.year, (years.get(q.year) ?? 0) + 1);

  const months = new Map<number, number>();
  if (f.year !== null) {
    for (const q of apply(quotes, { ...f, month: null })) {
      if (q.month) months.set(q.month, (months.get(q.month) ?? 0) + 1);
    }
  }

  const themes = new Map<Theme, number>();
  for (const q of without('theme'))
    for (const t of q.themes) themes.set(t, (themes.get(t) ?? 0) + 1);

  const authors = new Map<string, number>();
  for (const q of without('author'))
    if (q.author) authors.set(q.author, (authors.get(q.author) ?? 0) + 1);

  const src = without('source');
  return {
    years: [...years].sort((a, b) => b[0] - a[0]),
    months: [...months].sort((a, b) => b[0] - a[0]),
    themes,
    // "commonly used" == more than one quote. Everything else stays under "by others".
    authors: [...authors].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    mine: src.filter((q) => q.author === null).length,
    others: src.filter((q) => q.author !== null).length,
    favorites: without('favorites').filter((q) => q.favorite).length,
  };
}
