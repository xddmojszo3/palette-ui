import assert from "node:assert/strict";
import { test } from "node:test";
import { groupItems } from "../dist/sections/groupItems.js";

test("sections keep first-appearance order and global indices", () => {
  const groups = groupItems([
    { id: "a", label: "A", section: "Files" },
    { id: "b", label: "B" },
    { id: "c", label: "C", section: "Files" },
    { id: "d", label: "D", section: "Commands" },
  ]);

  assert.deepEqual(
    groups.map((group) => [group.section, group.entries.map(({ item }) => item.id)]),
    [
      ["Files", ["a", "c"]],
      [null, ["b"]],
      ["Commands", ["d"]],
    ],
  );
  assert.deepEqual(
    groups.flatMap((group) => group.entries.map(({ index }) => index)),
    [0, 2, 1, 3],
  );
});

test("blank section values collapse into the null group", () => {
  const groups = groupItems([
    { id: "a", label: "A", section: "   " },
    { id: "b", label: "B" },
  ]);

  assert.equal(groups.length, 1);
  assert.equal(groups[0]?.section, null);
});
