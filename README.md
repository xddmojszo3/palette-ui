# palette-ui

A headless command palette for React. You bring the markup and CSS; the hook
handles filtering, ranking, keyboard navigation and the ARIA plumbing. Styled
palettes are easy to replace and easy to get wrong, so the parts that decide
where focus and assistive technology end up live here.

Built for TypeScript, tested against React 18, and shipped without runtime CSS.

## Install

```sh
npm install palette-ui react
```

React 18 or newer is a peer dependency.

## Usage

```tsx
import { useCommandPalette, type PaletteItem } from "palette-ui";

function FileJump({ files, onOpen }: { files: PaletteItem[]; onOpen: (item: PaletteItem) => void }) {
  const palette = useCommandPalette({
    items: files,
    label: "Files",
    onEscape: () => console.log("close the dialog"),
    onSelect: (file) => onOpen(file),
  });

  return (
    <div className="palette">
      <input className="palette__input" placeholder="Jump to a file" {...palette.getInputProps()} />
      {palette.isEmpty ? <p role="status">No matching files</p> : null}
      <ul className="palette__list" {...palette.getListProps()}>
        {palette.items.map((item, index) => (
          <li key={item.id} className="palette__item" {...palette.getItemProps(item, index)}>
            <span>{item.label}</span>
            {item.description ? <small>{item.description}</small> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

Matching is case-insensitive and token based: `npm run` finds "run npm
scripts" even though the words are reversed. Exact labels rank above prefixes,
which rank above word starts and keyword hits.

## Sections

Set `section` on items to group results under headings. Groups keep the order
in which their section first appears, and each entry carries its index in the
full filtered list so `getItemProps` stays correct:

```tsx
{palette.groups.map((group) => (
  <li key={group.section ?? "other"}>
    {group.section ? <div role="presentation">{group.section}</div> : null}
    <ul role="group" aria-label={group.section ?? "Other"}>
      {group.entries.map(({ item, index }) => (
        <li key={item.id} {...palette.getItemProps(item, index)}>{item.label}</li>
      ))}
    </ul>
  </li>
))}
```

Items without a section collect in a single null group. Nesting `role="group"`
elements inside the listbox is valid and keeps screen reader section names.

## Accessibility notes

- Follows the WAI-ARIA combobox with listbox popup pattern. The input is the
  combobox, `aria-activedescendant` follows the active option, and the option
  is reported as selected while focus stays in the input.
- IDs come from `useId`, so several palettes can coexist on one page.
- Disabled items are skipped by arrow keys, Home and End.
- The consumer must keep focus trapped while the palette is open and return
  focus when it closes. `onEscape` exists for that.
- Announce the empty state yourself (see `role="status"` above); the hook only
  exposes `isEmpty`.
- Nothing animates, so `prefers-reduced-motion` needs no special casing.

## API

### `useCommandPalette(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly PaletteItem[]` | required | Items to search. |
| `onSelect` | `(item: PaletteItem) => void` | required | Called on Enter or click for enabled items. |
| `label` | `string` | `"Commands"` | Accessible name for the listbox. |
| `loop` | `boolean` | `true` | Wrap keyboard movement at the ends. |
| `onEscape` | `() => void` | none | Called on Escape, after clearing a non-empty query. |

`PaletteItem` is `{ id: string; label: string; keywords?: string[]; description?: string; section?: string; disabled?: boolean }`.

The return value contains `query`, `setQuery`, `items`, `groups`,
`activeIndex`, `activeItem`, `isEmpty`, `getInputProps`, `getListProps`,
`getItemProps`, `moveNext`, `movePrevious`, `selectActive` and `clear`.

Spread `getInputProps()` onto an `<input>`, `getListProps()` onto the listbox
element, and `getItemProps(item, index)` onto each option. Pass the original
index from `items`, not an index from your own filtered copy.

## Layout

```
src/
  types.ts             public types and option shapes
  matcher.ts           token scoring and filtering
  useCommandPalette.ts state, keyboard handling, ARIA props
  index.ts             public entry point
```

## License

MIT
