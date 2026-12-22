import { existsSync, statSync } from "node:fs";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { checkClient, CLIENT_IDS, isClientId } from "../lib/engine/clients";
import { fieldProblem, InputError } from "../lib/engine/errors";
import { renderGif } from "../lib/engine/gif";
import { buildSignatureHtml } from "../lib/engine/html";
import { resolveImageLink } from "../lib/engine/links";
import { parseSignature, type Signature } from "../lib/engine/schema";
import { copyPage } from "./copy-page";
import { describeDetails, OPTIONS, placeholderWarnings } from "./details";
import { fetchImage, nodePlatform } from "../lib/platform/node";

const IMAGE_TYPES: Record<string, string> = {
  ".png": "png",
  ".jpg": "jpeg",
  ".jpeg": "jpeg",
  ".gif": "gif",
  ".webp": "webp",
};
type Output = { path: string; content: string | Uint8Array };

const BYTE_ORDER_MARK = /^\uFEFF/;
const USAGE = "Usage: generate <signature.json> [--out <folder>] [--client gmail|outlook|apple-mail], or generate --options";

function readArguments() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { out: { type: "string", default: "signature-output" }, client: { type: "string" }, options: { type: "boolean" } },
  });
  if (values.options) return null;
  if (positionals.length !== 1) throw new InputError(USAGE);
  if (values.client !== undefined && !isClientId(values.client)) {
    throw new InputError(`Unknown client "${values.client}". Choose ${CLIENT_IDS.join(", ")}.`);
  }
  return { file: resolve(positionals[0]), out: resolve(values.out), client: values.client };
}

async function readJson(file: string): Promise<unknown> {
  if (!existsSync(file)) throw new InputError(`File not found: ${file}`);
  try {
    return JSON.parse((await readFile(file, "utf8")).replace(BYTE_ORDER_MARK, ""));
  } catch (cause) {
    throw new InputError(`${file} is not valid JSON: ${cause instanceof Error ? cause.message : cause}`);
  }
}

/** True for "cdn.example.com/me.png", but not for "me.png" or "photos/me.png". */
function looksLikeLink(value: string): boolean {
  if (/^(data|https?):/i.test(value)) return true;
  return /^[^/\\]+\.[^/\\]+\//.test(value) && !value.startsWith(".") && resolveImageLink(value) !== null;
}

/** Local image paths are relative to signature.json and are embedded before validation. */
async function embedImage(name: string, value: unknown, folder: string): Promise<unknown> {
  if (typeof value !== "string" || value.trim() === "") return value;
  const source = value.trim();
  const path = resolve(folder, source);
  if (!existsSync(path)) {
    if (looksLikeLink(source)) return source;
    throw fieldProblem(`images.${name}`, `was not found: ${path}`);
  }
  const type = IMAGE_TYPES[extname(path).toLowerCase()];
  if (!type) throw fieldProblem(`images.${name}`, "must be a PNG, JPEG, GIF or WebP file, or a public link.");
  return `data:image/${type};base64,${(await readFile(path)).toString("base64")}`;
}

async function embedImages(value: unknown, folder: string): Promise<unknown> {
  if (typeof value !== "object" || value === null || !("images" in value)) return value;
  const { images } = value;
  if (typeof images !== "object" || images === null) return value;
  const entries = await Promise.all(
    Object.entries(images).map(async ([field, image]) => [field, await embedImage(field, image, folder)]),
  );
  return { ...value, images: Object.fromEntries(entries) };
}

/** A signature pointing at a link that does not work would reach recipients broken, so stop here. */
async function checkHostedGif({ hostedGifUrl }: Signature): Promise<string[]> {
  if (!hostedGifUrl) return [];
  try {
    await fetchImage(hostedGifUrl, "image/gif");
  } catch (cause) {
    throw fieldProblem("hostedGifUrl", `cannot be used: ${cause instanceof Error ? cause.message : cause}`, cause);
  }
  return ["Deleting or unsharing the hosted GIF breaks signatures you have already sent."];
}

function samePath(a: string, b: string): boolean {
  return process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b;
}

/** Writes every file under a temporary name first, so a failure does not leave half a signature. */
async function writeAll(outputs: Output[]): Promise<void> {
  const blocked = outputs.find(({ path }) => existsSync(path) && statSync(path).isDirectory());
  if (blocked) throw new InputError(`Cannot write ${blocked.path} because a folder has that name.`);
  const pending = outputs.map((output) => ({ ...output, temporary: `${output.path}.${process.pid}.tmp` }));
  try {
    await Promise.all(pending.map(({ temporary, content }) => writeFile(temporary, content)));
    for (const { temporary, path } of pending) await rename(temporary, path);
  } finally {
    await Promise.all(pending.map(({ temporary }) => rm(temporary, { force: true })));
  }
}

async function generate() {
  const request = readArguments();
  if (!request) return { data: OPTIONS, warnings: [] };
  const { file, out, client } = request;
  const source = await embedImages(await readJson(file), dirname(file));
  const parsed = parseSignature(source);
  if (!parsed.success) throw new InputError("Some details need fixing.", parsed.fields);

  const signature = parsed.data;
  const [gif, hostedWarnings] = await Promise.all([renderGif(signature, nodePlatform()), checkHostedGif(signature)]);
  const { html, warnings } = buildSignatureHtml(signature, { gifSrc: "signature.gif", gifSize: gif });
  const gifData = `data:image/gif;base64,${Buffer.from(gif.bytes).toString("base64")}`;
  const { html: embedded } = buildSignatureHtml(signature, { gifSrc: gifData, gifSize: gif });
  const outputs: Output[] = [
    { path: join(out, "signature.html"), content: `<!doctype html><meta charset="utf-8"><title>Signature</title>\n${html}\n` },
    { path: join(out, "copy.html"), content: copyPage(embedded) },
    { path: join(out, "signature.gif"), content: gif.bytes },
    { path: join(out, "signature.json"), content: `${JSON.stringify(signature, null, 2)}\n` },
  ].filter(({ path }) => !samePath(path, file));

  await mkdir(out, { recursive: true });
  await writeAll(outputs);
  return {
    data: {
      files: outputs.map(({ path }) => path),
      gifBytes: gif.bytes.length,
      htmlChars: html.length,
      ...describeDetails(signature),
    },
    warnings: [
      ...placeholderWarnings(signature),
      ...warnings,
      ...hostedWarnings,
      ...(client ? checkClient(client, html, signature.hostedGifUrl !== undefined) : []),
    ],
  };
}

try {
  const { data, warnings } = await generate();
  console.log(JSON.stringify({ success: true, data, warnings, error: null }, null, 2));
} catch (cause) {
  const message = cause instanceof Error ? cause.message : String(cause);
  const fields = cause instanceof InputError ? cause.fields : [];
  console.log(JSON.stringify({ success: false, data: null, warnings: [], error: { message, fields } }, null, 2));
  process.exitCode = 1;
}
