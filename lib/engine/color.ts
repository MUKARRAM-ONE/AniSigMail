const MIN_TEXT_CONTRAST = 4.5;
const MIX_STEPS = 50;

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
}

/** Blends two colors; amount 0 gives the first and 1 gives the second. */
export function mix(from: string, to: string, amount: number): string {
  const target = channels(to);
  const blended = channels(from).map((value, i) => Math.round(value + (target[i] - value) * amount));
  return `#${blended.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

export function readableOn(background: string): string {
  return contrast("#000000", background) >= contrast("#ffffff", background) ? "#000000" : "#ffffff";
}

/** Moves a color toward black or white only as far as text needs to stay readable. */
export function ensureContrast(color: string, background: string): { color: string; adjusted: boolean } {
  if (contrast(color, background) >= MIN_TEXT_CONTRAST) return { color, adjusted: false };
  const target = readableOn(background);
  for (let step = 1; step < MIX_STEPS; step++) {
    const candidate = mix(color, target, step / MIX_STEPS);
    if (contrast(candidate, background) >= MIN_TEXT_CONTRAST) return { color: candidate, adjusted: true };
  }
  return { color: target, adjusted: true };
}
