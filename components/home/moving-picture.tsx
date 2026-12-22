"use client";

import Image from "next/image";
import sizes from "@/lib/web/site-media.json";
import { useMotion } from "@/lib/web/motion";

export type MediaName = keyof typeof sizes;
type Props = { name: MediaName; alt: string; className?: string; eager?: boolean };

/** A signature drawn by the engine. It shows its finished first frame when motion is off. */
export function MovingPicture({ name, alt, className, eager }: Props) {
  const { still } = useMotion();
  return (
    <Image
      src={`/site/${name}.${still ? "webp" : "gif"}`}
      alt={alt}
      {...sizes[name]}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      className={className}
    />
  );
}

export function MotionToggle({ className = "" }: { className?: string }) {
  const { still, toggle } = useMotion();
  return (
    <button type="button" className={`button-text ${className}`} onClick={toggle}>
      {still ? "Play animations" : "Pause animations"}
    </button>
  );
}
