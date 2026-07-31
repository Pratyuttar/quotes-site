'use client';

import { useState } from 'react';
import { ME, Quote, Theme, THEMES, dateLabel } from '@/lib/data';

type Props = {
  q: Quote;
  owner: boolean;
  onFavorite: (id: number, next: boolean) => void;
  onRetag: (id: number, patch: Partial<Quote>) => void;
  onDelete: (id: number) => void;
};

export default function QuoteCard({ q, owner, onFavorite, onRetag, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(q.body);
  const [author, setAuthor] = useState(q.author ?? '');
  const [armed, setArmed] = useState(false);   // delete takes two clicks

  const dirty = body !== q.body || (author.trim() || null) !== q.author;

  const toggleTheme = (t: Theme) => {
    const next = q.themes.includes(t) ? q.themes.filter((x) => x !== t) : [...q.themes, t];
    if (next.length) onRetag(q.id, { themes: next });
  };

  function open() {
    setBody(q.body);
    setAuthor(q.author ?? '');
    setArmed(false);
    setEditing(true);
  }

  function save() {
    if (!body.trim()) return;
    onRetag(q.id, { body: body.trim(), author: author.trim() || null });
    setEditing(false);
  }

  return (
    <article className="quote">
      {!editing && <p className="body">{q.body}</p>}

      <div className="meta">
        <span className="byline">{q.author ?? ME}</span>
        <span>{dateLabel(q)}</span>

        <span className="tags">
          {q.themes.map((t) => <span className="tag" key={t}>{t}</span>)}
        </span>

        <span className="spacer" />

        {owner && (
          <button className="linkish" onClick={() => (editing ? setEditing(false) : open())}>
            {editing ? 'cancel' : 'edit'}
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
          {q.favorite ? '\u2665' : '\u2661'}
        </button>
      </div>

      {owner && editing && (
        <div className="editor">
          <textarea
            className="field"
            rows={Math.max(3, body.split('\n').length + 1)}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />

          <div className="row">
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
          </div>

          <div className="row">
            <input
              className="field"
              style={{ width: '14rem' }}
              placeholder={`attribution (blank = ${ME})`}
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
            <span className="spacer" />
            <button className="btn" onClick={save} disabled={!dirty || !body.trim()}>
              {dirty ? 'Save' : 'Saved'}
            </button>
            <button
              className="btn danger"
              data-armed={armed}
              onClick={() => (armed ? onDelete(q.id) : setArmed(true))}
              onBlur={() => setArmed(false)}
            >
              {armed ? 'Really delete?' : 'Delete'}
            </button>
          </div>

          <p className="note">
            Theme chips save as you tap them. Text and attribution need Save.
          </p>
        </div>
      )}
    </article>
  );
}
