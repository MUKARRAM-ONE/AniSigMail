import type { Signature } from "./schema";

export const PLACE_IDS = ["role", "contact", "end"] as const;
export type Place = (typeof PLACE_IDS)[number];
export const MAX_EXTRAS = 6;

/** The extra text that belongs to one section, in the order it was added. */
export const extrasIn = ({ extras }: Signature, place: Place) =>
  extras.filter((extra) => extra.place === place).map(({ text }) => text);
