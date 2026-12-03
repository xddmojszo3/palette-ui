import type { HTMLAttributes, InputHTMLAttributes } from "react";

export interface PaletteItem {
  /** Stable identity, used for React keys and `aria-activedescendant`. */
  id: string;
  /** Visible text. Matching is case-insensitive. */
  label: string;
  /** Extra search terms, e.g. file paths or synonyms. */
  keywords?: string[];
  /** Secondary text rendered by the consumer. */
  description?: string;
  /** Optional grouping label; results with the same section are grouped. */
  section?: string;
  /** Skipped by keyboard navigation and ignored on click. */
  disabled?: boolean;
}

export interface PaletteGroupEntry {
  item: PaletteItem;
  /** Index into the full filtered list, for `getItemProps`. */
  index: number;
}

export interface PaletteGroup {
  /** Null for items without a section. */
  section: string | null;
  entries: PaletteGroupEntry[];
}

export interface UseCommandPaletteOptions {
  items: readonly PaletteItem[];
  /** Called with the item on Enter or click. */
  onSelect: (item: PaletteItem) => void;
  /** Accessible name for the listbox. Defaults to "Commands". */
  label?: string;
  /** Wrap from the last item to the first and vice versa. Defaults to true. */
  loop?: boolean;
  /** Called after Escape clears a non-empty query. */
  onEscape?: () => void;
}

export interface PaletteInputProps extends InputHTMLAttributes<HTMLInputElement> {
  role: "combobox";
}

export interface PaletteListProps extends HTMLAttributes<HTMLElement> {
  role: "listbox";
}

export interface PaletteItemProps extends HTMLAttributes<HTMLElement> {
  role: "option";
  "aria-selected": boolean;
  [dataAttribute: `data-${string}`]: string | undefined;
}

export interface CommandPaletteApi {
  query: string;
  setQuery: (value: string) => void;
  /** Filtered and score-ordered items. */
  items: PaletteItem[];
  /** Filtered items grouped by `section`, in first-appearance order. */
  groups: PaletteGroup[];
  /** Index into `items`, or -1 when nothing matches. */
  activeIndex: number;
  activeItem: PaletteItem | null;
  isEmpty: boolean;
  getInputProps: () => PaletteInputProps;
  getListProps: () => PaletteListProps;
  getItemProps: (item: PaletteItem, index: number) => PaletteItemProps;
  moveNext: () => void;
  movePrevious: () => void;
  selectActive: () => void;
  clear: () => void;
}
