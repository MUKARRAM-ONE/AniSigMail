/** Packs the generator, its launcher and its fonts into skills/animated-signature. */
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { FONT_STYLES, FONT_WEIGHTS } from "../lib/platform/fonts";
import project from "../package.json";

const root = join(import.meta.dir, "..");
const skill = join(root, "skills/animated-signature");
const CANVAS = "@napi-rs/canvas";

const built = await Bun.build({
  entrypoints: [join(root, "scripts/generate.ts")],
  target: "node",
  format: "esm",
  external: [CANVAS],
});
if (!built.success) throw new AggregateError(built.logs, "The generator could not be packed");

await mkdir(join(skill, "fonts"), { recursive: true });
const fonts = FONT_STYLES.flatMap((style) => FONT_WEIGHTS.map((weight) => `plex-${style}-${weight}.woff2`));
await Promise.all([
  Bun.write(join(skill, "scripts/engine.mjs"), await built.outputs[0].text()),
  copyFile(join(root, "scripts/skill-launcher.mjs"), join(skill, "scripts/generate.mjs")),
  ...[...fonts, "LICENSE.txt"].map((name) => copyFile(join(root, "public/fonts", name), join(skill, "fonts", name))),
  copyFile(join(root, "LICENSE"), join(skill, "LICENSE")),
  Bun.write(
    join(skill, "package.json"),
    `${JSON.stringify(
      {
        name: "animated-signature-skill",
        version: project.version,
        private: true,
        type: "module",
        license: project.license,
        engines: { node: ">=20.6" },
        dependencies: { [CANVAS]: project.dependencies[CANVAS].replace(/^\^/, "") },
      },
      null,
      2,
    )}\n`,
  ),
]);
console.log("Packed skills/animated-signature");
