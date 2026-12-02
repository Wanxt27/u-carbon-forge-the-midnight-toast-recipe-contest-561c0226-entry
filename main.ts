// The Midnight Toast Recipe Contest — make.fun entry for @iniwanz.
//
// The program carries one original midnight toast recipe: a single thick
// slice of sourdough, four ordinary pantry ingredients (salted butter,
// honey, one egg, flaky salt), and steps a first-time cook can follow in
// six minutes. Node 22, standard library only; the recipe is written
// verbatim to /output/entry.txt and checked twice, before and after the
// write.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The recipe: one slice, four pantry ingredients, eaten standing up.
const RECIPE =
  "MIDNIGHT TOAST\n" +
  "1 thick slice sourdough, 1 tbsp salted butter, 1 tsp honey, 1 egg, a pinch of flaky salt.\n" +
  "Toast the bread until the edges are deep gold and the centre still gives. Fry the egg in the butter until the white sets and the yolk stays runny. Butter the toast while hot, drizzle the honey, lay the egg on top, finish with flaky salt.\n" +
  "Eat standing up in the dark kitchen, plate in one hand, no phone. The yolk is the sauce; the honey is the surprise. Done in 6 minutes, gone in 2.";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.txt");
const MAX_CHARS = 600;

// The gate the bounty seals: UTF-8 text of 1-600 characters, more than
// whitespace. Characters are counted as code points, the way the sealed
// scorer counts them.
function checkRecipe(text: string, where: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `${where}: recipe must be 1-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error(`${where}: recipe must contain more than whitespace`);
  }
  if (/[^\x00-\x7F]/.test(text)) {
    throw new Error(
      `${where}: recipe must be plain ASCII, so bytes and characters agree`,
    );
  }
  if (!text.startsWith("MIDNIGHT TOAST")) {
    throw new Error(`${where}: recipe must open with its title`);
  }
  if (!text.includes("1 thick slice sourdough")) {
    throw new Error(`${where}: recipe must name its single slice of bread`);
  }
  for (const ingredient of [
    "salted butter",
    "honey",
    "1 egg",
    "flaky salt",
  ]) {
    if (!text.includes(ingredient)) {
      throw new Error(`${where}: recipe must keep its ingredient ${ingredient}`);
    }
  }
  // The strictest judge criterion first: exactly four pantry ingredients
  // on one slice, never five. The ingredient line lists them comma by
  // comma after the bread, so count its segments.
  const ingredientLine = text.split("\n")[1] ?? "";
  const afterBread = ingredientLine.split("sourdough, ")[1] ?? "";
  const listed = afterBread.split(",").map((part) => part.trim());
  if (listed.length !== 4) {
    throw new Error(
      `${where}: recipe must list exactly four pantry ingredients, got ${listed.length}`,
    );
  }
  if (!text.includes("Done in 6 minutes")) {
    throw new Error(`${where}: recipe must stay quick, done in 6 minutes`);
  }
  // The recipe's shape is part of its charm: title, ingredients, method,
  // and the eating note — four lines, each ending in a full stop.
  const lines = text.split("\n");
  if (lines.length !== 4) {
    throw new Error(`${where}: recipe must be exactly four lines, got ${lines.length}`);
  }
  for (const line of lines.slice(1)) {
    if (!line.endsWith(".")) {
      throw new Error(`${where}: every recipe line must end with a full stop`);
    }
  }
}

checkRecipe(RECIPE, "entry");
mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(OUTPUT_PATH, RECIPE, "utf8");

// Gate the bytes that actually landed, so a short or altered write
// can never slip through unnoticed.
const onDisk = readFileSync(OUTPUT_PATH, "utf8");
checkRecipe(onDisk, "written entry");
if (onDisk !== RECIPE) {
  throw new Error("written entry does not match the recipe");
}

console.log(`wrote ${OUTPUT_PATH} (${[...RECIPE].length} characters)`);
