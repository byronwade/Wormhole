import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import originalPaths from "../../scripts/route-paths.json";
import sitemap from "./sitemap";
import { NICHES, SITE_URL } from "./site";

describe("migration route contract", () => {
  it("preserves all 70 original page paths", () => {
    const routes = readdirSync(resolve("src/routes"))
      .filter((file) => file.endsWith(".tsx") && file !== "docs.tsx")
      .map((file) => readFileSync(resolve("src/routes", file), "utf8"))
      .flatMap((source) => [...source.matchAll(/createFileRoute\("([^"]+)"\)/g)].map((match) => match[1].replace(/\/$/, "") || "/"));
    expect(originalPaths).toHaveLength(70);
    expect(routes.sort()).toEqual([...originalPaths].sort());
  });

  it("includes every public page and audience in the sitemap, without join codes", () => {
    const urls = sitemap().map((page) => page.url);
    const publicPaths = originalPaths.filter((path) => !path.includes("$"));
    expect(new Set(urls).size).toBe(urls.length);
    for (const path of [...publicPaths, ...NICHES.map((niche) => `/for/${niche.slug}`)]) {
      expect(urls).toContain(`${SITE_URL}${path === "/" ? "" : path}`);
    }
    expect(urls.some((url) => url.includes("/j/"))).toBe(false);
  });
});
