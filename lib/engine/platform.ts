export type Context2D = Pick<
  CanvasRenderingContext2D,
  | "save" | "restore" | "beginPath" | "arc" | "clip" | "fill" | "stroke" | "fillRect" | "fillText"
  | "moveTo" | "lineTo" | "closePath" | "rect" | "translate" | "rotate" | "scale" | "setLineDash" | "lineDashOffset"
  | "measureText"
  | "fillStyle" | "strokeStyle" | "lineWidth" | "lineCap" | "globalAlpha" | "font" | "textAlign" | "textBaseline"
> & {
  getImageData(x: number, y: number, width: number, height: number): { data: Uint8ClampedArray };
};

export type LoadedImage = {
  width: number;
  height: number;
  draw(ctx: Context2D, x: number, y: number, width: number, height: number): void;
};

/** What the engine needs from its surroundings, so browsers and the command line share one engine. */
export type FontPair = { regular: string; bold: string };

export type Platform = {
  fonts: Record<"sans" | "serif" | "mono", FontPair>;
  createCanvas(width: number, height: number): { getContext(type: "2d"): Context2D | null };
  loadImage(source: string): Promise<LoadedImage>;
};
