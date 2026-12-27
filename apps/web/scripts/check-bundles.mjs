import assert from "node:assert/strict";
import { log } from "node:console";
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath, URL } from "node:url";
import { gzipSync } from "node:zlib";

const client = new URL("../dist/client/", import.meta.url);
const manifest = JSON.parse(await readFile(new URL(".vite/manifest.json", client), "utf8"));
const scene = Object.keys(manifest).find((key) => key.includes("/three/WormholeScene"));
assert.ok(scene, "Expected the preserved scene as a separate dynamic chunk");
const entries = Object.keys(manifest).filter((key) => manifest[key].isEntry);
assert.ok(entries.length, "Missing client entry");

function closure(keys, seen = new Set()) {
  for (const key of keys) {
    if (seen.has(key)) continue;
    seen.add(key);
    closure(manifest[key].imports ?? [], seen);
  }
  return seen;
}

async function size(keys) {
  const files = [...new Set([...keys].map((key) => manifest[key].file))];
  const buffers = await Promise.all(files.map((file) => readFile(new URL(file, client))));
  return { files: files.length, bytes: buffers.reduce((n, b) => n + b.length, 0), gzipBytes: buffers.reduce((n, b) => n + gzipSync(b).length, 0) };
}

const routes = Object.keys(manifest).filter((key) => key.startsWith("src/routes/"));
for (const route of routes) {
  const dependencies = closure([...entries, route]);
  assert.ok(!dependencies.has(scene), `${route} eagerly loads Three.js`);
}
const workerAssets = new URL("../dist/server/assets/", import.meta.url);
assert.ok(!(await readdir(workerAssets)).some((file) => file.startsWith("WormholeScene")), "Worker includes the browser-only scene");
const entry = await size(closure(entries));
const sceneSize = await stat(new URL(manifest[scene].file, client));
const sceneGzipBytes = gzipSync(await readFile(new URL(manifest[scene].file, client))).length;
assert.ok(entry.gzipBytes <= 140 * 1024, "Shared entry exceeds the 140 KiB gzip budget");
assert.ok(sceneGzipBytes <= 256 * 1024, "Optional scene exceeds the 256 KiB gzip budget");
const report = {
  clientEntry: entry,
  homepage: await size(closure([...entries, ...routes.filter((key) => key.startsWith("src/routes/index.tsx"))])),
  docs: await size(closure([...entries, ...routes.filter((key) => /^src\/routes\/docs(?:\.index)?\.tsx/.test(key))])),
  isolatedScene: { file: manifest[scene].file, bytes: sceneSize.size, gzipBytes: sceneGzipBytes },
  routesChecked: routes.length,
  sceneInInitialRouteGraphs: false,
  sceneInWorker: false,
};
log(JSON.stringify(report, null, 2));
log(`PASS: ${routes.length} route chunks exclude 3D from their static imports (${fileURLToPath(client)}).`);
