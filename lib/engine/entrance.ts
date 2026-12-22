export const MOTION_IDS = ["signature", "picture"] as const;
export const ENTRANCE_IDS = ["slide", "right", "rise", "drop", "wipe", "zoom", "type"] as const;
export type EntranceId = (typeof ENTRANCE_IDS)[number];

export const ENTRANCES: Record<EntranceId, { label: string }> = {
  slide: { label: "From left" },
  right: { label: "From right" },
  rise: { label: "Rise up" },
  drop: { label: "Drop down" },
  wipe: { label: "Wipe" },
  zoom: { label: "Zoom" },
  type: { label: "Typing" },
};

const OPEN = { stagger: 2, duration: 9 };
const CLOSE = { stagger: 1, duration: 6 };

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const slowDown = (x: number) => 1 - (1 - x) ** 3;
const stepsFor = (items: number, { stagger, duration }: typeof OPEN) => (items - 1) * stagger + duration;

/** How open each item is, from 0 to 1, for every step of closing: the last line leaves first. */
export function closingSteps(items: number): number[][] {
  return Array.from({ length: stepsFor(items, CLOSE) }, (_, step) =>
    Array.from({ length: items }, (_, item) => {
      const elapsed = (step + 1 - (items - 1 - item) * CLOSE.stagger) / CLOSE.duration;
      return 1 - clamp(elapsed) ** 2;
    }),
  );
}

/** The same for opening: items arrive one after another, the first one first. */
export function openingSteps(items: number): number[][] {
  return Array.from({ length: stepsFor(items, OPEN) }, (_, step) =>
    Array.from({ length: items }, (_, item) => slowDown(clamp((step + 1 - item * OPEN.stagger) / OPEN.duration))),
  );
}
