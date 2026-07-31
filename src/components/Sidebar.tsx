"use client";

import { Filters, MONTHS, THEMES, Theme, Palette, facets } from "@/lib/data";

type Props = {
  data: ReturnType<typeof facets>;
  f: Filters;
  set: (patch: Partial<Filters>) => void;
  theme: Palette;
  cycleTheme: () => void;
  font: "script" | "type" | "plain";
  setFont: (f: "script" | "type" | "plain") => void;
  open: boolean;
  reset: () => void;
  active: boolean;
};

function Item({
  label,
  count,
  on,
  onClick,
  sub = false,
}: {
  label: string;
  count?: number;
  on: boolean;
  onClick: () => void;
  sub?: boolean;
}) {
  return (
    <button
      className={sub ? "item sub" : "item"}
      aria-pressed={on}
      onClick={onClick}
    >
      <span>{label}</span>
      {count !== undefined && <span className="count">{count}</span>}
    </button>
  );
}

export default function Sidebar(p: Props) {
  const { data, f, set } = p;

  return (
    <aside className="sidebar" data-open={p.open}>
      <h1 className="wordmark">
        <button
          className="wordmark-btn"
          onClick={p.reset}
          aria-label="Clear all filters"
          title={p.active ? "Clear all filters" : "Everything, newest first"}
        >
          quotes..
        </button>
      </h1>

      {/* deliberately small and quiet, per the brief */}
      <div className="controls">
        <button
          className="chip"
          onClick={p.cycleTheme}
          title="Cycle theme: ink -> soft -> coffee"
        >
          {p.theme}
        </button>
        {(["script", "type", "plain"] as const).map((name) => (
          <button
            key={name}
            className="chip"
            aria-pressed={p.font === name}
            onClick={() => p.setFont(name)}
            title={`${name} typeface`}
          >
            {name === "script" ? "Aa" : name === "type" ? "Aa." : "Aa·"}
          </button>
        ))}
      </div>

      <div className="group">
        <p className="group-label">Saved</p>
        <Item
          label="favourites"
          count={data.favorites}
          on={f.favorites}
          onClick={() => set({ favorites: !f.favorites })}
        />
      </div>

      <div className="group">
        <p className="group-label">Theme</p>
        {THEMES.map((t) => (
          <Item
            key={t}
            label={t}
            count={data.themes.get(t as Theme) ?? 0}
            on={f.theme === t}
            onClick={() => set({ theme: f.theme === t ? null : t })}
          />
        ))}
      </div>

      <div className="group">
        <p className="group-label">Source</p>
        <Item
          label="by me"
          count={data.mine}
          on={f.source === "mine"}
          onClick={() =>
            set({ source: f.source === "mine" ? null : "mine", author: null })
          }
        />
        <Item
          label="by others"
          count={data.others}
          on={f.source === "others"}
          onClick={() =>
            set({
              source: f.source === "others" ? null : "others",
              author: null,
            })
          }
        />
        {f.source === "others" &&
          data.authors.map(([a, n]) => (
            <Item
              key={a}
              sub
              label={a}
              count={n}
              on={f.author === a}
              onClick={() => set({ author: f.author === a ? null : a })}
            />
          ))}
      </div>

      <div className="group">
        <p className="group-label">Year</p>
        {data.years.map(([y, n]) => (
          <div key={y}>
            <Item
              label={String(y)}
              count={n}
              on={f.year === y}
              onClick={() =>
                set({ year: f.year === y ? null : y, month: null })
              }
            />
            {f.year === y &&
              data.months.map(([m, mn]) => (
                <Item
                  key={m}
                  sub
                  label={MONTHS[m - 1]}
                  count={mn}
                  on={f.month === m}
                  onClick={() => set({ month: f.month === m ? null : m })}
                />
              ))}
          </div>
        ))}
      </div>
    </aside>
  );
}
