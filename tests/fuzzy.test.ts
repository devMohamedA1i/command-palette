import { describe, expect, it } from "vitest";
import { fuzzyScore, groupResults, searchItems } from "../src/fuzzy";

describe("fuzzyScore", () => {
  it("matches subsequences", () => {
    expect(fuzzyScore("gh", "Go home").score).toBeGreaterThanOrEqual(0);
    expect(fuzzyScore("xyz", "Go home").score).toBe(-1);
  });

  it("ranks word starts higher", () => {
    const a = fuzzyScore("of", "open file");
    const b = fuzzyScore("of", "profile");
    expect(a.score).toBeGreaterThan(b.score);
  });
});

describe("searchItems", () => {
  const items = [
    { id: "1", title: "Open file", group: "File" },
    { id: "2", title: "Close file", group: "File" },
    { id: "3", title: "Toggle theme", group: "View", keywords: ["dark"] },
  ];

  it("searches title and keywords and groups", () => {
    const results = searchItems(items, "dark");
    expect(results[0]?.item.id).toBe("3");
    expect(groupResults(results).has("View")).toBe(true);
  });

  it("empty query returns items in order", () => {
    expect(searchItems(items, "").map((r) => r.item.id)).toEqual(["1", "2", "3"]);
  });
});
