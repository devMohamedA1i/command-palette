import React, { useEffect, useMemo, useRef, useState } from "react";
import { groupResults, searchItems, type PaletteItem } from "./fuzzy.js";

export function useCommandPaletteHotkey(onToggle: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined;
    function handler(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onToggle();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [enabled, onToggle]);
}

export function CommandPalette({
  open,
  items,
  onClose,
  onSelect,
  placeholder = "Type a command...",
}: {
  open: boolean;
  items: PaletteItem[];
  onClose: () => void;
  onSelect?: (item: PaletteItem) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchItems(items, query, 50), [items, query]);
  const groups = useMemo(() => groupResults(results), [results]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      inputRef.current?.focus();
    }
  }, [open ]);

  if (!open) return null;

  function choose(index: number) {
    const item = results[index]?.item;
    if (!item) return;
    item.action?.();
    onSelect?.(item);
    onClose();
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((prev) => Math.min(results.length - 1, prev + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((prev) => Math.max(0, prev - 1));
    } else if (event.key === "Enter") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape") {
      onClose();
    }
  }

  let flatIndex = -1;
  return (
    <div role="dialog" aria-modal="true" aria-label="Command palette">
      <input
        ref={inputRef}
        value={query}
        placeholder={placeholder}
        onChange={(event) => { setQuery(event.target.value); setActive(0); }}
        onKeyDown={onKeyDown}
      />
      <div>
        {[...groups.entries()].map(([group, groupItems]) => (
          <div key={group}>
            <div>{group}</div>
            {groupItems.map((result) => {
              flatIndex += 1;
              const index = flatIndex;
              return (
                <button
                  key={result.item.id}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(index)}
                  aria-selected={index === active}
                >
                  {result.item.title}
                </button>
              );
            })}
          </div>
        ))}
        {results.length === 0 ? <div>No results</div> : null}
      </div>
    </div>
  );
}
