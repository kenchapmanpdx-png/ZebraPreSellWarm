/* scripts/og-cards/export-card-data.ts
 *
 * Writes the text drawn on each per-ingredient share card (name, form, dose)
 * to stdout as JSON, in ingredient-route order. Read by generate.py.
 * The same fields feed cardHash() in check.ts, so a card is stale the moment
 * its source text changes.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ingredients } from "../../client/src/data/ingredients";
import { cardHash, cardText } from "./card-text";

const routes: Array<{ slug: string }> = JSON.parse(
  readFileSync(resolve("scripts/ingredient-routes.json"), "utf8"),
);

const out = routes.map(({ slug }) => {
  const ing = ingredients[slug];
  if (!ing) throw new Error(`[og-cards] no ingredient data for route ${slug}`);
  return { slug, ...cardText(ing), hash: cardHash(ing) };
});
process.stdout.write(JSON.stringify(out, null, 1) + "\n");
