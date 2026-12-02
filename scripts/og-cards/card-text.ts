/* scripts/og-cards/card-text.ts
 *
 * Single definition of the text on a per-ingredient share card and of the
 * hash that versions it. Bump TEMPLATE_VERSION when generate.py's layout
 * changes, so every card is regenerated and re-versioned.
 */
import { createHash } from "node:crypto";
import type { IngredientData } from "../../client/src/data/ingredients";

export const TEMPLATE_VERSION = "2026-12-02";

export function cardText(ing: IngredientData) {
  return {
    name: ing.name,
    form: ing.whyThisForm?.form ?? "",
    dose: ing.atAGlance?.dose ?? "",
  };
}

export function cardHash(ing: IngredientData): string {
  const t = cardText(ing);
  return createHash("sha256")
    .update([TEMPLATE_VERSION, t.name, t.form, t.dose].join("\n"))
    .digest("hex")
    .slice(0, 10);
}
