import { describe, expect, it } from "vitest";
import { pageHead } from "./seo";
import { SITE_URL } from "./site";

describe("page metadata", () => {
  it("preserves page descriptions, social cards and canonical URLs", () => {
    const head = pageHead({ title: "Install", description: "Install Wormhole", openGraph: { title: "Download" } }, "/docs/installation");
    expect(head.meta).toContainEqual({ title: "Install · Wormhole" });
    expect(head.meta).toContainEqual({ name: "description", content: "Install Wormhole" });
    expect(head.meta).toContainEqual({ property: "og:title", content: "Download" });
    expect(head.meta).toContainEqual({ name: "twitter:description", content: "Install Wormhole" });
    expect(head.links).toContainEqual({ rel: "canonical", href: `${SITE_URL}/docs/installation` });
  });

  it("supports absolute homepage titles and keeps join links out of search", () => {
    expect(pageHead({ title: { absolute: "Wormhole home" } }, "/").meta).toContainEqual({ title: "Wormhole home" });
    const head = pageHead({ robots: "noindex, nofollow" }, "/j/secret");
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex, nofollow" });
    expect(head.links).toEqual([]);
  });
});
