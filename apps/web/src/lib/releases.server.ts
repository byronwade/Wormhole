import { FALLBACK_RELEASE, RELEASES_API, type GitHubRelease } from "./releases";

export async function fetchLatestRelease(): Promise<GitHubRelease> {
  try {
    const options: RequestInit & { cf: { cacheTtl: number; cacheEverything: boolean } } = {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "Wormhole-Web" },
      signal: AbortSignal.timeout(3000),
      cf: { cacheTtl: 300, cacheEverything: true },
    };
    const response = await fetch(RELEASES_API, options);
    if (!response.ok) return FALLBACK_RELEASE;
    const data = await response.json() as Partial<GitHubRelease>;
    if (typeof data.tag_name !== "string" || typeof data.html_url !== "string" || !Array.isArray(data.assets) || !data.assets.length ||
      !data.assets.every((asset) => typeof asset.name === "string" && typeof asset.browser_download_url === "string" && typeof asset.size === "number")) return FALLBACK_RELEASE;
    return data as GitHubRelease;
  } catch {
    return FALLBACK_RELEASE;
  }
}
