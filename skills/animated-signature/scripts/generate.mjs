/** Starts the packaged generator. The first run installs its one dependency, so people never have to. */
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const DEPENDENCY = "@napi-rs/canvas";
const INSTALL = "npm install --omit=dev --ignore-scripts --no-audit --no-fund --loglevel=error";
const skill = fileURLToPath(new URL("..", import.meta.url));

function isInstalled() {
  try {
    createRequire(import.meta.url).resolve(DEPENDENCY);
    return true;
  } catch {
    return false;
  }
}

function install() {
  console.error("Setting up the signature maker. This happens once.");
  // Installer messages go to stderr, because stdout holds only the JSON result.
  const { status } = spawnSync(INSTALL, { cwd: skill, shell: true, stdio: ["ignore", 2, 2] });
  return status === 0 && isInstalled();
}

if (isInstalled() || install()) {
  await import("./engine.mjs");
} else {
  const message = `The one-time setup did not finish. It needs Node with npm, internet access and permission to write to ${skill}. Allow those, then run the same command again.`;
  console.log(JSON.stringify({ success: false, data: null, warnings: [], error: { message, fields: [] } }, null, 2));
  process.exitCode = 1;
}
