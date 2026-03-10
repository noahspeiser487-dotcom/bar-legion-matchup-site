import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import * as cheerio from "cheerio";

const legionUnitsDir = path.resolve("..", "legion-wiki-src", "src", "pages", "units");
const outFile = path.resolve("src", "data", "units.json");

const ARMADA_CATEGORIES = [
  "armada-bots",
  "armada-vehicles",
  "armada-aircraft",
  "armada-hovercraft",
  "armada-ships",
];

const roleRules = [
  {
    legion: ["raider", "fast", "scout"],
    goodVs: ["constructor", "artillery", "radar", "jammer", "sniper"],
    badVs: ["assault", "anti-swarm", "riot", "heavy", "turret"],
    notes: "Tempo gewinnt Trades gegen Support-Units, verliert aber bei frontalem DPS-Check.",
  },
  {
    legion: ["skirmish", "rocket", "long range", "artillery"],
    goodVs: ["assault", "riot", "slow", "heavy"],
    badVs: ["raider", "fast", "scout", "air superiority"],
    notes: "Range-Control ist stark, aber fragile Skirmisher kippen bei Flanks.",
  },
  {
    legion: ["anti-air", "flak", "interceptor"],
    goodVs: ["gunship", "bomber", "fighter", "air"],
    badVs: ["assault", "tank", "bot"],
    notes: "Reine AA-Units nur bauen, wenn Air wirklich gespielt wird.",
  },
  {
    legion: ["assault", "heavy", "plasma", "tank"],
    goodVs: ["riot", "raider", "light", "skirmish"],
    badVs: ["artillery", "sniper", "rocket", "torpedo bomber"],
    notes: "Tankige Frontline drückt Raum, wird aber von Range und Burst gekitet.",
  },
];

function containsAny(text, words) {
  const t = text.toLowerCase();
  return words.some((w) => t.includes(w));
}

function classifyMatchups(legionUnit, armadaUnits) {
  const desc = `${legionUnit.shortRole} ${legionUnit.weapons} ${legionUnit.description}`.toLowerCase();
  const matched = roleRules.find((r) => containsAny(desc, r.legion));
  if (!matched) {
    return {
      strong: armadaUnits.filter((u) => containsAny(u.role, ["constructor", "radar", "jammer"])) .slice(0, 4),
      weak: armadaUnits.filter((u) => containsAny(u.role, ["assault", "anti-swarm", "heavy"])) .slice(0, 4),
      note: "Solider Generalist: nach Map und Micro entscheiden.",
    };
  }

  const strong = armadaUnits.filter((u) => containsAny(u.role, matched.goodVs)).slice(0, 5);
  const weak = armadaUnits.filter((u) => containsAny(u.role, matched.badVs)).slice(0, 5);

  return { strong, weak, note: matched.notes };
}

async function loadLegionUnits() {
  const files = await fs.readdir(legionUnitsDir);
  const units = [];

  for (const file of files) {
    if (!file.endsWith(".md")) continue;
    const full = path.join(legionUnitsDir, file);
    const raw = await fs.readFile(full, "utf8");
    const { data } = matter(raw);

    if (!data?.title || !data?.shortRole) continue;
    if ((data?.dps ?? 0) <= 0) continue;
    if (!["Bots", "Vehicles", "Aircraft", "Ships", "Hovercraft"].includes(data?.type)) continue;

    units.push({
      name: String(data.title),
      slug: String(data.slug ?? file.replace(/\.md$/, "")),
      type: String(data.type),
      shortRole: String(data.shortRole ?? ""),
      description: String(data.description ?? ""),
      image: String(data.image ?? ""),
      dps: Number(data.dps ?? 0),
      health: Number(data.health ?? 0),
      speed: Number(data.speed ?? 0),
      range: Number(data.weaponRange ?? 0),
      techLevel: Number(data.techLevel ?? 1),
      weapons: String(data.weapons ?? ""),
    });
  }

  return units
    .sort((a, b) => a.techLevel - b.techLevel || a.type.localeCompare(b.type) || a.name.localeCompare(b.name))
    .slice(0, 36);
}

async function parseArmadaPage(url, category, out) {
  const html = await fetch(url).then((r) => r.text());
  const $ = cheerio.load(html);

  $(".flex-unit-grid-item a").each((_, el) => {
    const href = $(el).attr("href") || "";
    if (!href.startsWith("/unit/")) return;
    const slug = href.replace("/unit/", "").trim();
    const texts = $(el).find(".unit-grid-text");
    const name = $(texts[0]).text().trim();
    const role = $(texts[1]).text().trim();
    if (!name || !role) return;
    out.push({ slug, name, role, category: category.replace("armada-", "") });
  });

  const next = $(".w-pagination-next").attr("href");
  return next && next.startsWith("?") ? `${url.split("?")[0]}${next}` : null;
}

async function fetchArmadaUnits() {
  const out = [];
  for (const category of ARMADA_CATEGORIES) {
    let url = `https://www.beyondallreason.info/units/${category}`;
    const seen = new Set();
    while (url && !seen.has(url)) {
      seen.add(url);
      url = await parseArmadaPage(url, category, out);
    }
  }

  const uniq = new Map();
  out.forEach((u) => uniq.set(u.slug, u));
  return [...uniq.values()];
}

async function main() {
  const [legionUnits, armadaUnits] = await Promise.all([loadLegionUnits(), fetchArmadaUnits()]);

  const legionWithCounters = legionUnits.map((unit) => ({
    ...unit,
    counters: classifyMatchups(unit, armadaUnits),
  }));

  await fs.mkdir(path.dirname(outFile), { recursive: true });
  await fs.writeFile(
    outFile,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        source: {
          legionRepo: "yichii/Legion-Wiki",
          armadaSite: "beyondallreason.info",
        },
        armadaUnits,
        legionUnits: legionWithCounters,
      },
      null,
      2,
    ),
  );

  console.log(`Wrote ${outFile} with ${legionWithCounters.length} Legion units and ${armadaUnits.length} Armada units.`);
}

main();