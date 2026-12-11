# ts-command-palette

Zero-dependency Cmd+K command palette with fuzzy search, keyboard navigation, and grouped actions.

Built in TypeScript for React and local-first web applications—lightweight, strictly typed, and verified with Vitest.

## Problem

Keyboard-first products need a discoverable command surface that works without a backend search service. This package provides subsequence fuzzy ranking and an accessible React dialog.

## Quickstart

1. Install:

```bash
npm install
```

2. Wire the palette:

```tsx
import { CommandPalette, useCommandPaletteHotkey } from 'ts-command-palette';
import { useState } from 'react';

const [open, setOpen] = useState(false);
useCommandPaletteHotkey(() => setOpen((v) => !v));
<CommandPalette open={open} items={items} onClose={() => setOpen(false)} />
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

`fuzzyScore` finds the best subsequence alignment with gap penalties and word-boundary bonuses. `searchItems` ranks titles, groups, and keywords. The component groups results, tracks an active flat index for ArrowUp/ArrowDown/Enter/Escape, and registers the Cmd/Ctrl+K hotkey.

## Usage

```tsx
<CommandPalette
  open={open}
  items={[{ id: 'save', title: 'Save', group: 'File', action: save }]}
  onClose={() => setOpen(false)}
/>
```

Exports are `CommandPalette`, `useCommandPaletteHotkey`, `fuzzyScore`, `searchItems`, and `groupResults`.

## License

Apache-2.0. See [LICENSE](LICENSE).
