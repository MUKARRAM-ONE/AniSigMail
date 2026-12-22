"use client";

import { useEffect, useState } from "react";
import type { RenderedGif } from "../engine/gif";
import type { Signature } from "../engine/schema";
import type { GifRequest, GifResponse } from "./gif.worker";

const DEBOUNCE_MS = 200;

type Motion = Signature["design"]["motion"];
export type Gif = { blob: Blob; dataUrl: string; size: { width: number; height: number }; motion: Motion };
type Result = { key: string; gif: Gif | null; error: string | null };

let worker: Worker | undefined;
let nextId = 0;

function requestGif(signature: Signature): Promise<RenderedGif> {
  worker ??= new Worker(new URL("./gif.worker.ts", import.meta.url), { type: "module" });
  const active = worker;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const stop = () => {
      active.removeEventListener("message", onMessage);
      active.removeEventListener("error", onError);
    };
    const onMessage = ({ data }: MessageEvent<GifResponse>) => {
      if (data.id !== id) return;
      stop();
      if ("error" in data) reject(new Error(data.error));
      else resolve(data.gif);
    };
    const onError = () => {
      stop();
      reject(new Error("The animation could not be made. Reload the page and try again."));
    };
    active.addEventListener("message", onMessage);
    active.addEventListener("error", onError);
    active.postMessage({ id, signature } satisfies GifRequest);
  });
}

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("The animation could not be read."));
    reader.readAsDataURL(blob);
  });
}

async function makeGif(signature: Signature): Promise<Gif> {
  const { bytes, width, height } = await requestGif(signature);
  const blob = new Blob([bytes], { type: "image/gif" });
  return { blob, dataUrl: await toDataUrl(blob), size: { width, height }, motion: signature.design.motion };
}

/** Only what the GIF shows, so unrelated edits do not redraw it. */
function pictureKey({ identity, extras, images, design }: Signature): string {
  if (design.motion === "signature") return JSON.stringify([identity, extras, images, design]);
  const { animation, shape, accent, background, speed, loop } = design;
  return JSON.stringify([identity.name, images, animation, shape, accent, background, speed, loop]);
}

export function useGif(signature: Signature): { gif: Gif | null; error: string | null; busy: boolean } {
  const key = pictureKey(signature);
  const [result, setResult] = useState<Result>({ key: "", gif: null, error: null });

  useEffect(() => {
    let current = true;
    const timer = setTimeout(async () => {
      try {
        const gif = await makeGif(signature);
        if (current) setResult({ key, gif, error: null });
      } catch (cause) {
        const error = cause instanceof Error ? cause.message : String(cause);
        if (current) setResult((previous) => ({ key, gif: previous.gif, error }));
      }
    }, DEBOUNCE_MS);
    return () => {
      current = false;
      clearTimeout(timer);
    };
    // The key covers every part of the signature that the picture uses.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { gif: result.gif, error: result.key === key ? result.error : null, busy: result.key !== key };
}
