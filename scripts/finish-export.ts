import { readdirSync, renameSync, rmSync } from "node:fs";
import { join } from "node:path";

/**
 * On Windows, Next.js 16.5 writes `__next.a/b.txt` where its pages ask for `__next.a.b.txt`.
 * This gives those files the right name. Exports made on Linux and macOS are already correct.
 */
export function flattenPreloads(root: string): number {
  const folders = readdirSync(root, { withFileTypes: true, recursive: true }).filter(
    (entry) => entry.isDirectory() && entry.name.startsWith("__next."),
  );
  return folders.reduce((total, { parentPath, name }) => {
    const folder = join(parentPath, name);
    const files = readdirSync(folder, { withFileTypes: true, recursive: true }).filter((entry) => entry.isFile());
    for (const file of files) {
      const source = join(file.parentPath, file.name);
      const inside = source.slice(folder.length + 1).split(/[\\/]/);
      renameSync(source, join(parentPath, [name, ...inside].join(".")));
    }
    rmSync(folder, { recursive: true });
    return total + files.length;
  }, 0);
}

if (import.meta.main) {
  flattenPreloads("out");
  console.log("The finished site is in the out folder. Upload everything inside it to your web host.");
}
