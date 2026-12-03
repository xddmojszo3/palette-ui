import type { PaletteItem } from "./types.js";

const WORD_BOUNDARY = /[\s\-_/.]/;

interface RankedItem {
  item: PaletteItem;
  score: number;
  index: number;
}

function scoreToken(token: string, item: PaletteItem): number | null {
  const label = item.label.toLowerCase();

  if (label === token) {
    return 100;
  }
  if (label.startsWith(token)) {
    return 60;
  }

  let index = label.indexOf(token);
  while (index !== -1) {
    const previous = label[index - 1];
    if (index === 0 || (previous !== undefined && WORD_BOUNDARY.test(previous))) {
      return 40;
    }
    index = label.indexOf(token, index + 1);
  }

  for (const keyword of item.keywords ?? []) {
    const normalized = keyword.toLowerCase();
    if (normalized === token) {
      return 30;
    }
    if (normalized.includes(token)) {
      return 20;
    }
  }

  return label.includes(token) ? 10 : null;
}

/**
 * Scores an item against every whitespace-separated token in the query.
 * Returns null when any token fails to match. An empty query scores 0.
 */
export function scoreItem(query: string, item: PaletteItem): number | null {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) {
    return 0;
  }

  let total = 0;
  for (const token of tokens) {
    const score = scoreToken(token, item);
    if (score === null) {
      return null;
    }
    total += score;
  }
  return total;
}

/**
 * Filters items by query and orders them by score. Ties and empty queries
 * preserve the caller's order, so grouping stays predictable.
 */
export function filterItems(items: readonly PaletteItem[], query: string): PaletteItem[] {
  const ranked: RankedItem[] = [];

  for (const [index, item] of items.entries()) {
    const score = scoreItem(query, item);
    if (score !== null) {
      ranked.push({ item, score, index });
    }
  }

  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  return ranked.map(({ item }) => item);
}
