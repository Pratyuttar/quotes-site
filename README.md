# quotes~

A collection of quotes. One page, filtered live. Public read, owner-only write.

## Setup

```bash
npm install
cp .env.local.example .env.local     # fill in both values
npm run dev
```

Both values come from Supabase → Project Settings → API. Both are safe in the
browser — the anon key only ever gets you what the RLS policies allow, which is
read access. Writes need a session.

## Order of operations

1. Run `schema.sql` in the Supabase SQL editor
2. Run `seed.sql`
3. Authentication → Sign In / Providers → Email → turn **off** "Allow new users to sign up"
4. Authentication → Users → Add user — this is your account, the only one
5. Fill in `.env.local`, `npm run dev`

Skip step 3 and anyone who signs up can write.

## Deploying

Push to GitHub, import the repo on Vercel, add the same two environment
variables in the Vercel project settings. That's the whole deploy.

## How it works

Every quote is fetched once on page load and all filtering, search, and
category selection happens in memory. Nothing hits the network as you type.
At ~240 quotes the payload is trivial, and it stays fine into the thousands.

Search is plain case-insensitive substring matching across the quote and its
attribution — it behaves like Ctrl+F, not like a search engine. It matches your
text exactly as written, typos included, so "tierd" won't match "tired".

The feed is served with `revalidate: 30`, so a brand new post shows up
immediately for you (the client updates on the spot) and within thirty seconds
for everyone else.

## Fonts

Drop `biro-script.woff2` and `1942-report.woff2` into `public/fonts/`. Neither
is on Google Fonts, so you'll need to source them and check the licence covers
a public site. Until then the site falls back to a script face and a monospace
face — nothing breaks.

The picker in the sidebar swaps the whole page between the three. If you ever
want the interface chrome to stay readable while only the quotes are in script,
change `--font` on `.body` instead of on `:root` in `globals.css`.

## Layout

```
src/
  app/
    globals.css     all design tokens, both themes, every component style
    layout.tsx
    page.tsx        server-side fetch of every quote
  components/
    QuoteApp.tsx    state, auth, writes, composer
    Sidebar.tsx     year → month, theme, source → author, favourites
    QuoteCard.tsx   one quote, favourite toggle, inline re-tagging
  lib/
    data.ts         types, filtering, facet counts
```

Themes live entirely in CSS custom properties under `[data-theme='ink']` and
`[data-theme='soft']`. Adding a third means adding one block.
