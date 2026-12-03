import { useCallback, useId, useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import { filterItems } from "./matcher.js";
import { groupItems } from "./sections/groupItems.js";
import type {
  CommandPaletteApi,
  PaletteItem,
  PaletteItemProps,
  UseCommandPaletteOptions,
} from "./types.js";

/**
 * Headless command palette state: filtering, keyboard navigation and ARIA
 * wiring. The consumer owns markup, focus trapping and styling.
 */
export function useCommandPalette(options: UseCommandPaletteOptions): CommandPaletteApi {
  const { items, onSelect, label = "Commands", loop = true, onEscape } = options;
  const baseId = useId();
  const listId = `${baseId}-list`;

  const [query, setQueryState] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => filterItems(items, query), [items, query]);
  const groups = useMemo(() => groupItems(filtered), [filtered]);
  const activeIndexSafe =
    filtered.length === 0 ? -1 : Math.max(0, Math.min(activeIndex, filtered.length - 1));
  const activeItem = activeIndexSafe === -1 ? null : (filtered[activeIndexSafe] ?? null);

  const setQuery = useCallback((value: string) => {
    setQueryState(value);
    setActiveIndex(0);
  }, []);

  const clear = useCallback(() => setQuery(""), [setQuery]);

  const move = useCallback(
    (direction: 1 | -1) => {
      if (filtered.length === 0) {
        return;
      }

      let next = activeIndexSafe;
      for (let attempt = 0; attempt < filtered.length; attempt += 1) {
        next += direction;

        if (next < 0) {
          if (!loop) {
            return;
          }
          next = filtered.length - 1;
        } else if (next > filtered.length - 1) {
          if (!loop) {
            return;
          }
          next = 0;
        }

        if (!filtered[next]?.disabled) {
          setActiveIndex(next);
          return;
        }
      }
    },
    [activeIndexSafe, filtered, loop],
  );

  const select = useCallback(
    (index: number) => {
      const item = index === -1 ? null : filtered[index];
      if (!item || item.disabled) {
        return;
      }
      onSelect(item);
    },
    [filtered, onSelect],
  );

  const selectActive = useCallback(
    () => select(activeIndexSafe),
    [activeIndexSafe, select],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        event.preventDefault();
        move(-1);
        break;
      case "Home": {
        event.preventDefault();
        const first = filtered.findIndex((item) => !item.disabled);
        if (first !== -1) {
          setActiveIndex(first);
        }
        break;
      }
      case "End": {
        event.preventDefault();
        const last = filtered.findLastIndex((item) => !item.disabled);
        if (last !== -1) {
          setActiveIndex(last);
        }
        break;
      }
      case "Enter":
        event.preventDefault();
        select(activeIndexSafe);
        break;
      case "Escape":
        if (query.length > 0) {
          event.preventDefault();
          clear();
        }
        onEscape?.();
        break;
      default:
        break;
    }
  };

  const getItemProps = (item: PaletteItem, index: number): PaletteItemProps => ({
    id: `${baseId}-option-${index}`,
    role: "option",
    tabIndex: -1,
    "aria-selected": index === activeIndexSafe,
    "aria-disabled": item.disabled ? true : undefined,
    "data-active": index === activeIndexSafe ? "" : undefined,
    onClick: () => select(index),
    onPointerMove: () => {
      if (!item.disabled && index !== activeIndexSafe) {
        setActiveIndex(index);
      }
    },
  });

  return {
    query,
    setQuery,
    items: filtered,
    groups,
    activeIndex: activeIndexSafe,
    activeItem,
    isEmpty: filtered.length === 0,
    getInputProps: () => ({
      id: `${baseId}-input`,
      role: "combobox",
      "aria-expanded": true,
      "aria-controls": listId,
      "aria-autocomplete": "list",
      "aria-activedescendant":
        activeItem === null ? undefined : `${baseId}-option-${activeIndexSafe}`,
      autoComplete: "off",
      spellCheck: false,
      value: query,
      onChange: (event) => setQuery(event.target.value),
      onKeyDown: handleKeyDown,
    }),
    getListProps: () => ({
      id: listId,
      role: "listbox",
      "aria-label": label,
    }),
    getItemProps,
    moveNext: () => move(1),
    movePrevious: () => move(-1),
    selectActive,
    clear,
  };
}
