'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import Sidebar from './Sidebar';
import QuoteCard from './QuoteCard';
import { supabase, Quote, Theme, THEMES, Palette, PALETTES, Filters, EMPTY, apply, facets, byRecency } from '@/lib/data';

export default function QuoteApp({ initial }: { initial: Quote[] }) {
  const [quotes, setQuotes] = useState(initial);
  const [f, setF] = useState<Filters>(EMPTY);
  const [session, setSession] = useState<Session | null>(null);
  const [theme, setTheme] = useState<Palette>('ink');
  const [font, setFont] = useState<'script' | 'type' | 'plain'>('plain');
  const [drawer, setDrawer] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [composing, setComposing] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const owner = !!session;

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // Pick up whatever the boot script already applied, then keep it in sync.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = localStorage.getItem('q.theme');
    const f = localStorage.getItem('q.font');
    if (t === 'soft' || t === 'ink' || t === 'coffee') setTheme(t);
    if (f === 'type' || f === 'plain' || f === 'script') setFont(f);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.setProperty('--font', `var(--f-${font})`);
    localStorage.setItem('q.theme', theme);
    localStorage.setItem('q.font', font);
  }, [theme, font, ready]);

  const set = (patch: Partial<Filters>) => setF((prev) => ({ ...prev, ...patch }));

  const active = JSON.stringify(f) !== JSON.stringify(EMPTY);
  const reset = () => { setF(EMPTY); setDrawer(false); };

  const shown = useMemo(() => apply(quotes, f).sort(byRecency), [quotes, f]);
  const data = useMemo(() => facets(quotes, f), [quotes, f]);

  // --- writes -------------------------------------------------
  async function patch(id: number, values: Partial<Quote>) {
    const before = quotes;
    setQuotes((qs) => qs.map((q) => (q.id === id ? { ...q, ...values } : q)));
    const { error } = await supabase.from('quotes').update(values).eq('id', id);
    if (error) { setQuotes(before); setErr(error.message); }
  }

  async function remove(id: number) {
    const before = quotes;
    setQuotes((qs) => qs.filter((q) => q.id !== id));
    const { error } = await supabase.from('quotes').delete().eq('id', id);
    if (error) { setQuotes(before); setErr(error.message); }
  }

  async function add(body: string, author: string, themes: Theme[]) {
    const now = new Date();
    const row = {
      body,
      author: author.trim() || null,
      themes: themes.length ? themes : (['life'] as Theme[]),
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
    const { data: created, error } = await supabase.from('quotes').insert(row).select().single();
    if (error) { setErr(error.message); return false; }
    setQuotes((qs) => [created as Quote, ...qs]);
    setComposing(false);
    return true;
  }

  return (
    <div className="shell">
      {drawer && <button className="scrim" aria-label="Close menu" onClick={() => setDrawer(false)} />}

      <Sidebar
        data={data} f={f} set={set}
        theme={theme}
        cycleTheme={() => setTheme(PALETTES[(PALETTES.indexOf(theme) + 1) % PALETTES.length])}
        font={font} setFont={setFont}
        open={drawer}
        reset={reset} active={active}
      />

      <main className="main">
        <div className="topbar">
          <button className="chip drawer-toggle" onClick={() => setDrawer((v) => !v)}>
            filters
          </button>
          <input
            className="search"
            placeholder="Search every quote"
            value={f.q}
            onChange={(e) => set({ q: e.target.value })}
            autoComplete="off"
          />
          {owner ? (
            <>
              <button className="chip" onClick={() => setComposing((v) => !v)}>
                {composing ? 'close' : 'new'}
              </button>
              <button className="chip" onClick={() => supabase.auth.signOut()}>out</button>
            </>
          ) : (
            <button className="chip" onClick={() => setSigningIn((v) => !v)}>sign in</button>
          )}
        </div>

        <p className="tally">
          {shown.length} of {quotes.length}
          {f.q && ` matching “${f.q}”`}
        </p>

        {err && <p className="note err">{err}</p>}
        {signingIn && !owner && <SignIn onDone={() => setSigningIn(false)} />}
        {composing && owner && <Composer onAdd={add} />}

        <div className="list">
          {shown.length === 0 ? (
            <p className="empty">
              Nothing here yet. {f.q ? 'Try a shorter search.' : 'Clear a filter to see more.'}
            </p>
          ) : (
            shown.map((q) => (
              <QuoteCard
                key={q.id} q={q} owner={owner}
                onFavorite={(id, next) => patch(id, { favorite: next })}
                onRetag={patch}
                onDelete={remove}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

/* ---------------- sign in ---------------- */
function SignIn({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
    setBusy(false);
    if (error) setMsg(error.message);
    else onDone();
  }

  return (
    <div className="panel">
      <input className="field" placeholder="Email" value={email}
             onChange={(e) => setEmail(e.target.value)} autoComplete="username" />
      <input className="field" type="password" placeholder="Password" value={pw}
             onChange={(e) => setPw(e.target.value)} autoComplete="current-password"
             onKeyDown={(e) => e.key === 'Enter' && go()} />
      <div className="row">
        <button className="btn" onClick={go} disabled={busy || !email || !pw}>
          {busy ? 'Signing in' : 'Sign in'}
        </button>
        {msg && <p className="note err">{msg}</p>}
      </div>
    </div>
  );
}

/* ---------------- composer ---------------- */
function Composer({ onAdd }: { onAdd: (b: string, a: string, t: Theme[]) => Promise<boolean> }) {
  const [body, setBody] = useState('');
  const [author, setAuthor] = useState('');
  const [themes, setThemes] = useState<Theme[]>([]);
  const [busy, setBusy] = useState(false);

  const toggle = (t: Theme) =>
    setThemes((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t]));

  return (
    <div className="panel">
      <textarea
        className="field" rows={4} placeholder="Write it as you'd write it in the notebook"
        value={body} onChange={(e) => setBody(e.target.value)}
      />
      <input
        className="field" placeholder="Attribution — leave blank if it's yours"
        value={author} onChange={(e) => setAuthor(e.target.value)}
      />
      <div className="row">
        {THEMES.map((t) => (
          <button key={t} className="chip" aria-pressed={themes.includes(t)} onClick={() => toggle(t)}>
            {t}
          </button>
        ))}
        <span className="spacer" />
        <button
          className="btn"
          disabled={busy || !body.trim()}
          onClick={async () => {
            setBusy(true);
            const ok = await onAdd(body, author, themes);
            setBusy(false);
            if (ok) { setBody(''); setAuthor(''); setThemes([]); }
          }}
        >
          {busy ? 'Posting' : 'Post'}
        </button>
      </div>
      <p className="note">Today’s date is filled in for you.</p>
    </div>
  );
}
