"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ANIMATION_IDS, ANIMATIONS, type AnimationId } from "@/lib/engine/animations";
import { drawFrame, type Pictures } from "@/lib/engine/draw";
import { loadPictures } from "@/lib/engine/gif";
import type { Context2D } from "@/lib/engine/platform";
import type { Signature } from "@/lib/engine/schema";
import { browserPlatform, loadSignatureFont } from "@/lib/platform/browser";
import { Choice } from "./fields";

const PIXELS = 112;
const HOLD_MS = 900;
const MOVE_MS = 1700;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const NO_PICTURES: Pictures = { photo: null, logo: null };

function subscribeMotion(listener: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
}

function usePictures(signature: Signature): Pictures {
  const { photo, logo } = signature.images;
  const [pictures, setPictures] = useState(NO_PICTURES);
  useEffect(() => {
    let current = true;
    loadPictures(signature, browserPlatform)
      // The preview reports pictures that fail to load; the samples fall back to initials.
      .catch(() => NO_PICTURES)
      .then((loaded) => current && setPictures(loaded));
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo, logo]);
  return pictures;
}

type SampleProps = { animation: AnimationId; signature: Signature; pictures: Pictures; still: boolean };

/** Plays the real animation with the person's own picture and colors. */
function Sample({ animation, signature, pictures, still }: SampleProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d") as unknown as Context2D | null;
    if (!ctx) return;
    let frame = 0;
    let stopped = false;
    const draw = (time: number) =>
      drawFrame(ctx, PIXELS, signature, pictures, browserPlatform.fonts.sans.bold, ANIMATIONS[animation].state(time));
    const play = (now: number) => {
      draw(Math.max(0, ((now % (HOLD_MS + MOVE_MS)) - HOLD_MS) / MOVE_MS));
      if (!still && animation !== "none") frame = requestAnimationFrame(play);
    };
    const start = () => {
      if (stopped) return;
      if (still) draw(0);
      else frame = requestAnimationFrame(play);
    };
    loadSignatureFont().then(start, start);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
    };
  }, [animation, signature, pictures, still]);
  return <canvas ref={canvas} width={PIXELS} height={PIXELS} aria-hidden="true" className="size-14" />;
}

export function AnimationPicker({ signature, onChange }: { signature: Signature; onChange: (id: AnimationId) => void }) {
  const pictures = usePictures(signature);
  const still = useReducedMotion();
  const options = ANIMATION_IDS.map((id) => ({
    id,
    label: ANIMATIONS[id].label,
    art: <Sample animation={id} signature={signature} pictures={pictures} still={still} />,
  }));
  return (
    <Choice
      legend="Picture animation"
      options={options}
      value={signature.design.animation}
      onChange={onChange}
      columns="grid-cols-3 sm:grid-cols-4"
    />
  );
}
