import { rm } from "node:fs/promises";
import { URL } from "node:url";
for (const path of ["../dist", "../.tanstack", "../.wrangler"]) {
  await rm(new URL(path, import.meta.url), { recursive: true, force: true });
}
