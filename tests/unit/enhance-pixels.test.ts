import { expect, test } from "bun:test";
import { alphaAsGray, fromPlanes, hasTransparency, modelSize, shiftColors, toPlanes, withAlpha, type Pixels } from "../../lib/web/enhance-pixels";

const pixels = (...data: number[]): Pixels => ({ data: new Uint8ClampedArray(data), width: data.length / 4, height: 1 });
const picture = pixels(255, 0, 51, 255, 10, 20, 30, 0);

test("small pictures keep their size and large ones shrink in proportion", () => {
  expect(modelSize(96, 40)).toEqual({ width: 96, height: 40 });
  expect(modelSize(448, 448)).toEqual({ width: 224, height: 224 });
  expect(modelSize(5000, 1).height).toBe(1);
  const wide = modelSize(2000, 500);
  expect(wide.width / wide.height).toBeCloseTo(4, 1);
});

test("colors survive the trip through the model's format", () => {
  expect([...fromPlanes(toPlanes(picture), 2, 1).data]).toEqual([255, 0, 51, 255, 10, 20, 30, 255]);
});

test("transparency is found, copied out and put back", () => {
  expect(hasTransparency(picture)).toBe(true);
  expect(hasTransparency(pixels(1, 2, 3, 255))).toBe(false);
  expect([...alphaAsGray(picture).data]).toEqual([255, 255, 255, 255, 0, 0, 0, 255]);
  expect([...withAlpha(picture, alphaAsGray(picture)).data]).toEqual([...picture.data]);
});

test("colors move by the difference and leave transparency alone", () => {
  const moved = shiftColors(pixels(10, 10, 250, 99), pixels(30, 0, 20, 0), pixels(20, 20, 0, 255));
  expect([...moved.data]).toEqual([20, 0, 255, 99]);
});
