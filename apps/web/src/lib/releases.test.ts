import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLatestRelease } from "./releases.server";
import { FALLBACK_RELEASE, desktopAssets, cliAssets, primaryDesktopAsset } from "./releases";

afterEach(() => vi.unstubAllGlobals());

describe("release downloads", () => {
  it("fetches release data with a timeout and five-minute Cloudflare caching", async () => {
    const release = { ...FALLBACK_RELEASE, tag_name: "v9.0.0" };
    const fetcher = vi.fn().mockResolvedValue(Response.json(release));
    vi.stubGlobal("fetch", fetcher);
    expect(await fetchLatestRelease()).toEqual(release);
    expect(fetcher.mock.calls[0][1]).toMatchObject({ cf: { cacheTtl: 300, cacheEverything: true } });
    expect(fetcher.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });

  it.each([
    new Response("rate limited", { status: 403 }),
    Response.json({ assets: [] }),
    Response.json({ tag_name: "bad", html_url: "url", assets: [{}] }),
  ])("uses working fallback downloads for unavailable or malformed releases", async (response) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));
    expect(await fetchLatestRelease()).toEqual(FALLBACK_RELEASE);
  });

  it("recovers from timeouts and network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
    expect(await fetchLatestRelease()).toEqual(FALLBACK_RELEASE);
  });

  it("keeps installers ahead of CLI archives on every platform", () => {
    for (const platform of ["macos", "windows", "linux"] as const) {
      expect(desktopAssets(FALLBACK_RELEASE, platform).length).toBeGreaterThan(0);
      expect(cliAssets(FALLBACK_RELEASE, platform).length).toBeGreaterThan(0);
    }
    expect(primaryDesktopAsset(FALLBACK_RELEASE, "windows")?.name).toContain("-setup.exe");
    expect(primaryDesktopAsset(FALLBACK_RELEASE, "linux")?.name).toMatch(/\.AppImage$/);
  });
});
