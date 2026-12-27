import { createServerFn } from "@tanstack/react-start";

/** Server RPC shared by SSR and client navigation; GitHub fetching stays server-only. */
export const getLatestRelease = createServerFn({ method: "GET" }).handler(async () => {
  const { fetchLatestRelease } = await import("./releases.server");
  return fetchLatestRelease();
});
