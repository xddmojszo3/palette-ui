import assert from "node:assert/strict";
import { test } from "node:test";
import { filterItems } from "../dist/index.js";

const items = [
  { id: "run", label: "Run" },
  { id: "scripts", label: "Run npm scripts", keywords: ["task"] },
  { id: "terminal", label: "Open terminal" },
  { id: "tab", label: "Close tab" },
];

test("exact label ranks above a prefix match", () => {
  assert.deepEqual(
    filterItems(items, "run").map((item) => item.id),
    ["run", "scripts"],
  );
});

test("tokens match in any order across label and keywords", () => {
  assert.deepEqual(filterItems(items, "npm task").map((item) => item.id), ["scripts"]);
  assert.deepEqual(filterItems(items, "task npm").map((item) => item.id), ["scripts"]);
});

test("empty query preserves caller order", () => {
  assert.deepEqual(
    filterItems(items, "  ").map((item) => item.id),
    ["run", "scripts", "terminal", "tab"],
  );
});

test("unmatched query returns nothing", () => {
  assert.deepEqual(filterItems(items, "zzz"), []);
});
