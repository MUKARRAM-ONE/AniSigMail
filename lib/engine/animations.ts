export const ANIMATION_IDS = ["ring", "orbit", "shine", "ripple", "flip", "reveal", "none"] as const;
export type AnimationId = (typeof ANIMATION_IDS)[number];

/** What is visible at one moment. Positions run from 0 to 1, clockwise from the top. */
export type AnimationState = {
  ringStart: number;
  ringEnd: number;
  /** Opacity and position of the dot that travels along the ring. */
  spark: number;
  sparkAt: number;
  /** How far the highlight has crossed the picture; 0 means hidden. */
  shine: number;
  /** How far the ripple has spread; 0 means hidden. */
  ripple: number;
  pictureScale: number;
  pictureWidth: number;
  /** Share of the picture that is uncovered. */
  revealed: number;
};
export type Animation = { label: string; state: (time: number) => AnimationState };

const FINISHED: AnimationState = {
  ringStart: 0,
  ringEnd: 1,
  spark: 0,
  sparkAt: 0,
  shine: 0,
  ripple: 0,
  pictureScale: 1,
  pictureWidth: 1,
  revealed: 1,
};
const RIPPLE_SHRINK = 0.2;

function ease(x: number): number {
  return x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;
}

/** Rises from 0 to 1 and returns to exactly 0. */
const bump = (time: number) => 4 * time * (1 - time);

/** The ring wipes away clockwise, then draws itself back. */
function ring(time: number): AnimationState {
  const leaving = time < 0.5;
  const ringStart = leaving ? ease(time * 2) : 0;
  const ringEnd = leaving ? 1 : ease(time * 2 - 1);
  return { ...FINISHED, ringStart, ringEnd, spark: bump(time), sparkAt: (leaving ? ringStart : ringEnd) % 1 };
}

function reveal(time: number): AnimationState {
  return { ...FINISHED, revealed: time < 0.5 ? 1 - ease(time * 2) : ease(time * 2 - 1) };
}

/** Every animation must show the finished look at time 0 and time 1. */
export const ANIMATIONS: Record<AnimationId, Animation> = {
  ring: { label: "Ring draw", state: ring },
  orbit: {
    label: "Orbit",
    state: (time) => ({ ...FINISHED, spark: Math.min(1, 3 * bump(time)), sparkAt: ease(time) % 1 }),
  },
  shine: { label: "Shine", state: (time) => ({ ...FINISHED, shine: ease(time) % 1 }) },
  ripple: {
    label: "Ripple",
    state: (time) => ({ ...FINISHED, ripple: time % 1, pictureScale: 1 - RIPPLE_SHRINK * bump(time) }),
  },
  flip: { label: "Coin flip", state: (time) => ({ ...FINISHED, pictureWidth: Math.abs(Math.cos(Math.PI * ease(time))) }) },
  reveal: { label: "Blinds", state: reveal },
  none: { label: "No animation", state: () => FINISHED },
};
