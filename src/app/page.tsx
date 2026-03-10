"use client";

import { useMemo, useState } from "react";
import data from "@/data/units.json";

type ArmadaUnit = {
  slug: string;
  name: string;
  role: string;
  category: string;
};

type LegionUnit = {
  name: string;
  slug: string;
  type: string;
  shortRole: string;
  description: string;
  dps: number;
  health: number;
  speed: number;
  range: number;
  techLevel: number;
  weapons?: string;
  counters: {
    strong: ArmadaUnit[];
    weak: ArmadaUnit[];
    note: string;
  };
};

const allUnits = data.legionUnits as LegionUnit[];

export default function Home() {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("Alle");

  const types = ["Alle", ...new Set(allUnits.map((u) => u.type))];

  const filtered = useMemo(() => {
    return allUnits.filter((u) => {
      const matchesType = type === "Alle" || u.type === type;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.shortRole.toLowerCase().includes(q) ||
        u.weapons?.toLowerCase?.().includes(q);
      return matchesType && matchesQuery;
    });
  }, [query, type]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10 md:px-8">
        <header className="mb-8 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-6">
          <p className="text-sm text-emerald-300">BAR · Legion Matchup Guide</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Legion vs Armada – Counter Planner</h1>
          <p className="mt-3 max-w-3xl text-slate-300">
            Basierend auf dem Legion-Wiki Repo + Armada Unit-Rollen aus der offiziellen BAR-Seite. Die Matchups sind
            bewusst praxisnah (Role-basiert), damit du in Draft/Buildorder schnell entscheiden kannst.
          </p>
        </header>

        <section className="mb-8 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 md:grid-cols-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Unit oder Rolle suchen..."
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 outline-none ring-emerald-400/30 focus:ring"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2"
          >
            {types.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-slate-300">
            {filtered.length} Legion Units · {data.armadaUnits.length} Armada Referenzen
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {filtered.map((u) => (
            <article key={u.slug} className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <div className="mb-3 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">{u.name}</h2>
                  <p className="text-sm text-slate-400">
                    T{u.techLevel} · {u.type} · {u.shortRole}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-300">
                  <div>DPS {u.dps}</div>
                  <div>HP {u.health}</div>
                  <div>Range {u.range}</div>
                </div>
              </div>

              <p className="mb-4 text-sm text-slate-300">{u.description.replace(/\*\*/g, "")}</p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                  <h3 className="mb-2 text-sm font-semibold text-emerald-300">Gut gegen Armada</h3>
                  <ul className="space-y-1 text-sm">
                    {u.counters.strong.map((s) => (
                      <li key={`${u.slug}-${s.slug}`}>
                        <span className="font-medium">{s.name}</span>
                        <span className="text-slate-300"> · {s.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3">
                  <h3 className="mb-2 text-sm font-semibold text-rose-300">Vorsicht gegen</h3>
                  <ul className="space-y-1 text-sm">
                    {u.counters.weak.map((s) => (
                      <li key={`${u.slug}-w-${s.slug}`}>
                        <span className="font-medium">{s.name}</span>
                        <span className="text-slate-300"> · {s.role}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-3 text-xs text-cyan-300">{u.counters.note}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
