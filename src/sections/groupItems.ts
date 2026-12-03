import type { PaletteGroup, PaletteItem } from "../types.js";

/**
 * Groups filtered items by their section, keeping the first-appearance order of
 * sections and the original index of every item. Items without a section land
 * in a single null group.
 */
export function groupItems(items: readonly PaletteItem[]): PaletteGroup[] {
  const groups = new Map<string, PaletteGroup>();

  for (const [index, item] of items.entries()) {
    const section = item.section?.trim() || null;
    const key = section ?? "";
    const existing = groups.get(key);

    if (existing) {
      existing.entries.push({ item, index });
    } else {
      groups.set(key, { section, entries: [{ item, index }] });
    }
  }

  return [...groups.values()];
}
