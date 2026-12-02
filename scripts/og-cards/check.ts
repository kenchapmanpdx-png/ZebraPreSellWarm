/* scripts/og-cards/check.ts
 *
 * Build gate: every ingredient share card (client/public/images/og/<slug>.jpg
 * and <slug>-600.webp) must have been generated from the ingredient's current
 * name, form and dose. The cards are images, so text scans of the built site
 * cannot see a stale dose on them (2026-12-02 audit: all 26 cards still showed
 * pre-v9.0 doses, e.g. NR 500 mg, vitamin C 1,500 mg, P5P 50 mg).
 *
 * Fails the build when a card is missing or its recorded hash differs from the
 * data. Fix: python3 scripts/og-cards/generate.py (needs Chrome + Pillow),
 * then commit the images and client/src/data/ogCardVersions.ts.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { ingredients } from "../../client/src/data/ingredients";
import { OG_CARD_VERSIONS } from "../../client/src/data/ogCardVersions";
import { cardHash } from "./card-text";

const OG_DIR = resolve("client/public/images/og");
const routes: Array<{ slug: string }> = JSON.parse(
  readFileSync(resolve("scripts/ingredient-routes.json"), "utf8"),
);

const problems: string[] = [];
for (const { slug } of routes) {
  const ing = ingredients[slug];
  if (!ing) { problems.push(`${slug}: no ingredient data`); continue; }
  for (const f of [`${slug}.jpg`, `${slug}-600.webp`]) {
    if (!existsSync(resolve(OG_DIR, f))) problems.push(`${slug}: missing ${f}`);
  }
  const want = cardHash(ing);
  const have = OG_CARD_VERSIONS[slug];
  if (have !== want) problems.push(`${slug}: card text changed (card ${have ?? "none"}, data ${want})`);
}

const live = new Set(routes.map((r) => r.slug));
const orphans = readdirSync(OG_DIR)
  .map((f) => f.replace(/(-600)?\.(jpg|webp)$/, ""))
  .filter((s, i, a) => a.indexOf(s) === i && !live.has(s));
if (orphans.length) console.warn(`[og-cards] orphan card files (no route): ${orphans.join(", ")}`);

if (problems.length) {
  console.error("[og-cards] share cards are out of date with ingredient data:");
  for (const p of problems) console.error(`  - ${p}`);
  console.error("[og-cards] run: python3 scripts/og-cards/generate.py, then commit the images and client/src/data/ogCardVersions.ts");
  process.exit(1);
}
console.log(`[og-cards] ${routes.length} cards match ingredient data`);
