import { InputError } from "../engine/errors";
import { renderGif, type RenderedGif } from "../engine/gif";
import type { Signature } from "../engine/schema";
import { browserPlatform, loadSignatureFont } from "../platform/browser";

export type GifRequest = { id: number; signature: Signature };
export type GifResponse = { id: number; gif: RenderedGif } | { id: number; error: string };

let latest = -1;
const waitingMessages = () => new Promise((resolve) => setTimeout(resolve, 0));

self.addEventListener("message", async ({ data }: MessageEvent<GifRequest>) => {
  const reply = (response: GifResponse) => self.postMessage(response);
  latest = data.id;
  try {
    await loadSignatureFont();
    await waitingMessages();
    // Someone typing quickly only needs the newest version.
    if (data.id !== latest) return reply({ id: data.id, error: "Replaced by a newer change." });
    reply({ id: data.id, gif: await renderGif(data.signature, browserPlatform) });
  } catch (cause) {
    const known = cause instanceof InputError;
    reply({ id: data.id, error: known ? cause.message : "The animation could not be made. Reload the page and try again." });
  }
});
