"use client";

import { useEffect, useRef } from "react";
import { EXAMPLE } from "@/lib/web/draft";
import { useMotion } from "@/lib/web/motion";
import { useGif, type Gif } from "@/lib/web/use-gif";
import { MovingPicture } from "./moving-picture";

const LOOK = "h-auto w-full max-w-130";

/** Drawing a GIF on a canvas shows only its first frame, which is the finished signature. */
function StillFrame({ gif, alt }: { gif: Gif; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let current = true;
    void createImageBitmap(gif.blob).then((frame) => {
      if (current && canvas.current) {
        canvas.current.width = frame.width;
        canvas.current.height = frame.height;
        canvas.current.getContext("2d")?.drawImage(frame, 0, 0);
      }
      frame.close();
    });
    return () => {
      current = false;
    };
  }, [gif]);
  return <canvas ref={canvas} role="img" aria-label={alt} className={LOOK} />;
}

/** The example signature with the visitor's name, drawn in their browser. */
export default function LiveSignature({ name }: { name: string }) {
  const { still } = useMotion();
  const { gif } = useGif({ ...EXAMPLE, identity: { ...EXAMPLE.identity, name } });
  const alt = `Signature for ${name}`;
  if (!gif) return <MovingPicture name="hero" alt="Example signature" className={LOOK} eager />;
  if (still) return <StillFrame gif={gif} alt={alt} />;
  // eslint-disable-next-line @next/next/no-img-element -- a picture made in this browser has nothing to optimize
  return <img src={gif.dataUrl} alt={alt} {...gif.size} className={LOOK} />;
}
