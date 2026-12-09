// AI-assisted: see AI-ATTRIBUTION.md
// Refreshes the Lambda layer: copies node_modules into layer/nodejs/node_modules.
// dereference: true copies the real files behind symlinks/junctions
// (tweeter-shared is a file: dependency, so npm links it), since SAM can't deploy links.
import { cpSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = `${root}node_modules`;
const dest = `${root}layer/nodejs/node_modules`;

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true, dereference: true });
console.log(`Layer updated: ${dest}`);
