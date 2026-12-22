import type { Context2D } from "./platform";

export const SHAPE_IDS = ["circle", "rounded"] as const;
export type ShapeId = (typeof SHAPE_IDS)[number];

type Point = { x: number; y: number };
type Segment = { length: number; at: (share: number) => Point; trace: (ctx: Context2D) => void };
export type Outline = { length: number; at: (share: number) => Point; trace: (ctx: Context2D) => void };

const QUARTER = Math.PI / 2;
const CORNER = 0.44;

function line(from: Point, to: Point): Segment {
  return {
    length: Math.hypot(to.x - from.x, to.y - from.y),
    at: (share) => ({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share }),
    trace: (ctx) => ctx.lineTo(to.x, to.y),
  };
}

function arc(center: Point, radius: number, start: number, turn: number): Segment {
  return {
    length: radius * turn,
    at: (share) => ({
      x: center.x + Math.cos(start + turn * share) * radius,
      y: center.y + Math.sin(start + turn * share) * radius,
    }),
    trace: (ctx) => ctx.arc(center.x, center.y, radius, start, start + turn),
  };
}

function roundedSegments(center: number, radius: number): Segment[] {
  const corner = radius * CORNER;
  const [near, far] = [center - radius, center + radius];
  const [low, high] = [near + corner, far - corner];
  return [
    line({ x: center, y: near }, { x: high, y: near }),
    arc({ x: high, y: low }, corner, -QUARTER, QUARTER),
    line({ x: far, y: low }, { x: far, y: high }),
    arc({ x: high, y: high }, corner, 0, QUARTER),
    line({ x: high, y: far }, { x: low, y: far }),
    arc({ x: low, y: high }, corner, QUARTER, QUARTER),
    line({ x: near, y: high }, { x: near, y: low }),
    arc({ x: low, y: low }, corner, QUARTER * 2, QUARTER),
    line({ x: low, y: near }, { x: center, y: near }),
  ];
}

/** A closed path that starts at the top center and runs clockwise. */
export function outline(shape: ShapeId, center: number, radius: number): Outline {
  const segments =
    shape === "circle"
      ? [arc({ x: center, y: center }, radius, -QUARTER, QUARTER * 4)]
      : roundedSegments(center, radius);
  const length = segments.reduce((sum, segment) => sum + segment.length, 0);
  return {
    length,
    at(share) {
      let remaining = share * length;
      for (const segment of segments) {
        if (remaining <= segment.length) return segment.at(remaining / segment.length);
        remaining -= segment.length;
      }
      return { x: center, y: center - radius };
    },
    trace(ctx) {
      ctx.beginPath();
      ctx.moveTo(center, center - radius);
      segments.forEach((segment) => segment.trace(ctx));
      ctx.closePath();
    },
  };
}
