import type { TemplateId } from "@/lib/engine/templates";

type Box = [x: number, y: number, width: number, height: number];
type Drawing = { picture: [x: number, y: number, radius: number]; lines: Box[]; fill?: Box };

const DRAWINGS: Record<TemplateId, Drawing> = {
  card: { picture: [16, 20, 10], lines: [[32, 10, 26, 4], [32, 18, 20, 2], [32, 24, 22, 2], [32, 30, 16, 2]] },
  divider: { picture: [14, 20, 9], fill: [28, 6, 2, 28], lines: [[35, 10, 24, 4], [35, 18, 18, 2], [35, 24, 20, 2], [35, 30, 14, 2]] },
  mirror: { picture: [48, 20, 10], lines: [[6, 10, 26, 4], [6, 18, 20, 2], [6, 24, 22, 2], [6, 30, 16, 2]] },
  stacked: { picture: [32, 12, 8], lines: [[20, 23, 24, 4], [23, 30, 18, 2], [21, 35, 22, 2]] },
  banner: { picture: [15, 27, 8], fill: [4, 3, 56, 12], lines: [[30, 20, 24, 2], [30, 26, 20, 2], [30, 32, 16, 2]] },
  compact: { picture: [11, 20, 6], lines: [[21, 14, 36, 4], [21, 21, 38, 2], [21, 26, 22, 2]] },
};

export function TemplateArt({ id }: { id: TemplateId }) {
  const { picture, lines, fill } = DRAWINGS[id];
  return (
    <svg viewBox="0 0 64 40" aria-hidden="true" className="w-full max-w-24">
      {fill && <rect x={fill[0]} y={fill[1]} width={fill[2]} height={fill[3]} className="fill-pen" />}
      <circle cx={picture[0]} cy={picture[1]} r={picture[2]} className="fill-pen" />
      {lines.map(([x, y, width, height]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={width} height={height} className="fill-soft" />
      ))}
    </svg>
  );
}
