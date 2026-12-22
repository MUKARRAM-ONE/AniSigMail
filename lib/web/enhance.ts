import type { EnhanceRequest, EnhanceResponse } from "./enhance.worker";
import { MAX_SIDE, toDataUrl } from "./files";

let worker: Worker | undefined;
let nextId = 0;

/** Removes noise and sharpens a picture on this device. The first use downloads the model. */
export async function enhancePicture(source: string): Promise<string> {
  worker ??= new Worker(new URL("./enhance.worker.ts", import.meta.url), { type: "module" });
  const active = worker;
  const id = nextId++;
  const picture = await new Promise<Blob>((resolve, reject) => {
    const stop = () => {
      active.removeEventListener("message", onMessage);
      active.removeEventListener("error", onError);
    };
    const onMessage = ({ data }: MessageEvent<EnhanceResponse>) => {
      if (data.id !== id) return;
      stop();
      if ("error" in data) reject(new Error(data.error));
      else resolve(data.picture);
    };
    const onError = () => {
      stop();
      worker = undefined;
      reject(new Error("The picture could not be improved. Reload the page and try again."));
    };
    active.addEventListener("message", onMessage);
    active.addEventListener("error", onError);
    active.postMessage({ id, source, maxSide: MAX_SIDE } satisfies EnhanceRequest);
  });
  return toDataUrl(picture);
}
