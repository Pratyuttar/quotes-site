'use client';

import { useState } from 'react';
import { ME, Quote, Theme, THEMES, dateLabel } from '@/lib/data';

type Props = {
  q: Quote;
  owner: boolean;
  onFavorite: (id: number, next: boolean) => void;
  onRetag: (id: number, patch: Partial<Quote>) => void;
};

export default function QuoteCard({ q, owner, onFavorite, onRetag }: Props) {
  const [editing, setEditing] = useState(false);
  const [author, setAuthor] = useState(q.author ?? '');

  const toggleTheme = (t: Theme) => {
    const next = q.themes.includes(t) ? q.themes.filter((x) => x !== t) : [...q.themes, t];
    if (next.length) onRetag(q.id, { themes: next });
  };

  return (
    <article className="quote">
      <p className="body">{q.body}</p>

      <div className="meta">
        <span className="byline">{q.author ?? ME}</span>

        <span>{dateLabel(q)}</span>

        <span className="tags">
          {q.themes.map((t) => <span className="tag" key={t}>{t}</span>)}
        </span>

        <span className="spacer" />

        {owner && (
          <button className="linkish" onClick={() => setEditing((v) => !v)}>
            {editing ? 'done' : 'edit'}
          </button>
        )}

        <button
          className="heart"
          aria-pressed={q.favorite}
          aria-label={q.favorite ? 'Remove from favourites' : 'Add to favourites'}
          disabled={!owner}
          onClick={() => onFavorite(q.id, !q.favorite)}
          title={owner ? undefined : 'Sign in to favourite'}
        >
          {q.favorite ? '♥' : '♡'}
        </button>
      </div>

      {owner && editing && (
        <div className="row" style={{ marginTop: '0.6rem' }}>
          {THEMES.map((t) => (
            <button
              key={t}
              className="chip"
              aria-pressed={q.themes.includes(t)}
              onClick={() => toggleTheme(t)}
            >
              {t}
            </button>
          ))}
          <input
            className="field"
            style={{ width: '14rem' }}
            placeholder="attribution (blank = yours)"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            onBlur={() => onRetag(q.id, { author: author.trim() || null })}
          />
        </div>
      )}
    </article>
  );
}
