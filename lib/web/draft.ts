import { z } from "zod";
import example from "@/examples/signature.json";
import type { FieldError } from "../engine/errors";
import { PLACE_IDS } from "../engine/extras";
import { parseSignature, type Signature } from "../engine/schema";

const text = z.string().default("");

/** What is in the form right now, including half-typed values that are not valid yet. */
const draftSchema = z.object({
  identity: z.object({
    name: text,
    title: text,
    company: text,
    email: text,
    phone: text,
    website: text,
    address: text,
  }),
  cta: z.object({ show: z.boolean().default(true), label: text, url: text }),
  socials: z.array(z.object({ network: text, url: text })),
  extras: z.array(z.object({ text, place: z.enum(PLACE_IDS) })).default([]),
  images: z.object({ photo: text, logo: text }),
  design: z.record(z.string(), z.union([z.string(), z.boolean()])),
});

export type Draft = Omit<z.infer<typeof draftSchema>, "design"> & { design: Signature["design"] };
export type IdentityField = keyof Draft["identity"];

function toInput({ identity, cta, socials, extras, images, design }: Draft): unknown {
  return {
    version: 1,
    identity,
    cta: cta.show && (cta.label.trim() || cta.url.trim()) ? { label: cta.label, url: cta.url } : undefined,
    socials: socials.filter(({ network, url }) => network.trim() || url.trim()),
    extras: extras.filter((extra) => extra.text.trim()),
    images,
    design,
  };
}

export function fromSignature({ identity, cta, socials, extras, images, design }: Signature): Draft {
  return {
    identity: {
      name: identity.name,
      title: identity.title ?? "",
      company: identity.company ?? "",
      email: identity.email ?? "",
      phone: identity.phone ?? "",
      website: identity.website ?? "",
      address: identity.address ?? "",
    },
    cta: { show: cta !== undefined, label: cta?.label ?? "", url: cta?.url ?? "" },
    socials,
    extras,
    images: { photo: images.photo ?? "", logo: images.logo ?? "" },
    design,
  };
}

export type Checked = { signature: Signature | null; fields: FieldError[] };

export function checkDraft(draft: Draft): Checked {
  const result = parseSignature(toInput(draft));
  return result.success ? { signature: result.data, fields: [] } : { signature: null, fields: result.fields };
}

function exampleSignature(): Signature {
  const result = parseSignature(example);
  if (!result.success) throw new Error("The built-in example is not valid");
  return result.data;
}

export const EXAMPLE = exampleSignature();
export const EXAMPLE_DRAFT = fromSignature(EXAMPLE);

/** Restores saved work. Returns null when it is from another version or damaged. */
export function readDraft(json: string): Draft | null {
  try {
    const saved = draftSchema.parse(JSON.parse(json));
    const design = parseSignature({ ...example, design: saved.design });
    return design.success ? { ...saved, design: design.data.design } : null;
  } catch {
    return null;
  }
}
