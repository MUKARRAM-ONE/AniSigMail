"use client";

import Image from "next/image";
import { useState } from "react";

type Props = { before: string; after: string; subject: string; width: number; height: number };

/** Two versions of one picture, with a slider that uncovers the second. */
export function Compare({ before, after, subject, width, height }: Props) {
  const [split, setSplit] = useState(50);
  return (
    <div>
      <div className="compare" style={{ aspectRatio: `${width} / ${height}` }}>
        <Image src={before} alt={`${subject} before Make it HD: blurry and noisy`} fill unoptimized draggable={false} />
        <Image src={after} alt={`${subject} after Make it HD: clean and sharp`} fill unoptimized draggable={false} style={{ clipPath: `inset(0 0 0 ${split}%)` }} />
        <span aria-hidden="true" className="compare-line" style={{ left: `${split}%` }} />
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          aria-label={`${subject}: show more of before or after`}
          aria-valuetext={`${split}% before, ${100 - split}% after`}
          onChange={(event) => setSplit(Number(event.target.value))}
        />
      </div>
      <p aria-hidden="true" className="mt-2 flex justify-between font-semibold">
        <span>Before</span>
        <span>After</span>
      </p>
    </div>
  );
}
