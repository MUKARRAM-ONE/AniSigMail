import { z } from "zod";
import { ANIMATION_IDS } from "./animations";
import { ENTRANCE_IDS, MOTION_IDS } from "./entrance";
import type { FieldError } from "./errors";
import { MAX_EXTRAS, PLACE_IDS } from "./extras";
import { normalizeWebUrl, resolveImageLink } from "./links";
import { SHAPE_IDS } from "./outline";
import { TEMPLATE_IDS } from "./templates";

export { ENTRANCE_IDS, SHAPE_IDS, TEMPLATE_IDS };
export const FONT_IDS = ["sans", "serif", "mono"] as const;
export const SPEED_IDS = ["slow", "normal", "fast"] as const;

const MAX_SOCIALS = 8;
const MIN_PHONE_DIGITS = 5;
const IMAGE_DATA = /^data:image\/(png|jpeg|gif|webp);base64,[A-Za-z0-9+/]+=*$/;

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optional = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());
const line = (max: number) => z.string().trim().min(1, "This is required").max(max);

const webUrl = z.string().transform((value, ctx) => {
  const url = normalizeWebUrl(value);
  if (url) return url;
  ctx.addIssue({ code: "custom", message: "Enter a web address such as https://example.com" });
  return z.NEVER;
});

/** Kept as typed so it can be shown that way; the address is normalized when the link is built. */
const website = z
  .string()
  .trim()
  .max(200)
  .refine((value) => normalizeWebUrl(value) !== null, "Enter a web address such as https://example.com");

const imageLink = z.string().transform((value, ctx) => {
  const link = resolveImageLink(value);
  if (link) return link.url;
  ctx.addIssue({
    code: "custom",
    message: "Enter a public image link or a Google Drive file link, not a folder",
  });
  return z.NEVER;
});

const image = z.union([z.string().regex(IMAGE_DATA), imageLink], {
  error: "Use a PNG, JPEG, GIF or WebP image, or a public image link",
});

const phone = z
  .string()
  .trim()
  .max(40)
  .refine(
    (value) => /^[\d\s().+-]+$/.test(value) && value.replace(/\D/g, "").length >= MIN_PHONE_DIGITS,
    "Enter one phone number using digits, spaces and + ( ) - .",
  );

const color = z
  .string()
  .regex(/^#[0-9a-f]{6}$/i, "Use a color such as #0f766e")
  .toLowerCase();

const identity = z
  .strictObject({
    name: line(80),
    title: optional(line(80)),
    company: optional(line(80)),
    email: optional(z.email("Enter a valid email address")),
    phone: optional(phone),
    website: optional(website),
    address: optional(line(160)),
  })
  .refine((value) => value.email || value.phone || value.website, {
    message: "Add at least one of email, phone or website",
  });

const design = z.strictObject({
  template: z.enum(TEMPLATE_IDS).default("card"),
  motion: z.enum(MOTION_IDS).default("signature"),
  entrance: z.enum(ENTRANCE_IDS).default("slide"),
  animation: z.enum(ANIMATION_IDS).default("ring"),
  shape: z.enum(SHAPE_IDS).default("circle"),
  accent: color.default("#0f766e"),
  text: color.default("#1f2937"),
  background: color.default("#ffffff"),
  font: z.enum(FONT_IDS).default("sans"),
  speed: z.enum(SPEED_IDS).default("normal"),
  loop: z.boolean().default(true),
});

const signatureSchema = z.strictObject({
  version: z.literal(1),
  identity,
  cta: z.strictObject({ label: line(40), url: webUrl }).optional(),
  socials: z.array(z.strictObject({ network: line(30), url: webUrl })).max(MAX_SOCIALS).default([]),
  /** Free text, such as pronouns or office hours, and the section it belongs to. */
  extras: z.array(z.strictObject({ text: line(160), place: z.enum(PLACE_IDS) })).max(MAX_EXTRAS).default([]),
  images: z.strictObject({ photo: optional(image), logo: optional(image) }).default({}),
  design: design.prefault({}),
  hostedGifUrl: optional(imageLink),
});

export type Signature = z.infer<typeof signatureSchema>;
export type ParseResult = { success: true; data: Signature } | { success: false; fields: FieldError[] };

export function parseSignature(value: unknown): ParseResult {
  const result = signatureSchema.safeParse(value);
  if (result.success) return { success: true, data: result.data };
  const fields = result.error.issues.map((issue) => ({
    field: issue.path.join(".") || "signature",
    message: issue.message,
  }));
  return { success: false, fields };
}
