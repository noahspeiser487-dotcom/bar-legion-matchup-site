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
  image?: string;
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

function UnitCard({ u }: { u: LegionUnit }) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
      <div className="mb-3 flex items-start gap-4">
        <img
          src={u.image || "https://placehold.co/96x96/0f172a/94a3b8?text=Unit"}
          alt={u.name}
          className="h-20 w-20 rounded-xl border border-slate-700 object-cover"
        />

        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-tight">{u.name}</h3>
          <p className="text-sm text-slate-400">
            {u.type} · {u.shortRole}
          </p>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-300">
            <span>DPS {u.dps}</span>
            <span>HP {u.health}</span>
            <span>Range {u.range}</span>
            <span>Speed {u.speed}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
          <p className="mb-1 text-xs font-semibold text-emerald-300">Gut gegen</p>
          <ul className="space-y-1 text-xs">
            {u.counters.strong.slice(0, 4).map((s) => (
              <li key={`${u.slug}-${s.slug}`}>
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-300"> · {s.role}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5">
          <p className="mb-1 text-xs font-semibold text-rose-300">Vorsicht gegen</p>
          <ul className="space-y-1 text-xs">
            {u.counters.weak.slice(0, 4).map((s) => (
              <li key={`${u.slug}-w-${s.slug}`}>
                <span className="font-medium">{s.name}</span>
                <span className="text-slate-300"> · {s.role}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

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

  const byTech = useMemo(() => {
    return {
      1: filtered.filter((u) => u.techLevel === 1),
      2: filtered.filter((u) => u.techLevel === 2),
      3: filtered.filter((u) => u.techLevel >= 3),
    };
  }, [filtered]);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <header className="mb-8 rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-cyan-500/10 p-6">
          <p className="text-sm text-emerald-300">BAR · Legion Matchup Guide</p>
          <h1 className="mt-2 text-3xl font-bold md:text-4xl">Legion vs Armada – Counter Planner</h1>
          <p className="mt-3 max-w-3xl text-slate-300">Übersichtlich nach Tech-Level gruppiert (T1 / T2 / T3) inklusive Unit-Bilder.</p>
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

        {[1, 2, 3].map((tech) => {
          const units = byTech[tech as 1 | 2 | 3];
          if (!units.length) return null;
          return (
            <section key={tech} className="mb-8">
              <h2 className="mb-3 text-2xl font-bold text-cyan-300">T{tech}</h2>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {units.map((u) => (
                  <UnitCard key={u.slug} u={u} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
