import { ANIMATION_IDS } from "../lib/engine/animations";
import { MOTION_IDS } from "../lib/engine/entrance";
import { PLACE_IDS } from "../lib/engine/extras";
import { ENTRANCE_IDS, FONT_IDS, SHAPE_IDS, SPEED_IDS, TEMPLATE_IDS, type Signature } from "../lib/engine/schema";

const COLOR = "a color such as #0f766e";

/** Every field and choice, read from the code itself so that nobody has to remember them. */
export const OPTIONS = {
  identity: {
    required: ["name", "and at least one of email, phone or website"],
    optional: ["title", "company", "email", "phone", "website", "address"],
  },
  cta: { label: "button text", url: "web address" },
  socials: [{ network: "name shown, such as LinkedIn", url: "web address" }],
  extras: [{ text: "any short text, such as office hours", place: PLACE_IDS }],
  images: { photo: "PNG, JPEG, GIF or WebP file, or public link", logo: "the same" },
  design: {
    template: TEMPLATE_IDS,
    motion: MOTION_IDS,
    entrance: ENTRANCE_IDS,
    animation: ANIMATION_IDS,
    shape: SHAPE_IDS,
    font: FONT_IDS,
    speed: SPEED_IDS,
    accent: COLOR,
    text: COLOR,
    background: COLOR,
    loop: [true, false],
  },
};

const FAKE_ADDRESS = /(^|[@./])example\.(com|org|net)\b|your-?(name|company|domain|site|email)|\/(user-?name|profile)\/?$|[<>[\]{}]/i;
const FAKE_NAME = /^(your|first|full|sample|test)\b.*\bname\b|^(john|jane) (doe|smith)$|lorem ipsum|[<>[\]{}]/i;
const FAKE_PHONE = /555\D*(010\D*)?01\d\d$|1234567|(\d)\1{6}/;

const IDENTITY_FIELDS = ["name", "title", "company", "email", "phone", "website", "address"] as const;

function details(signature: Signature): [field: string, value: string][] {
  const { identity, cta, socials, extras } = signature;
  return [
    ...IDENTITY_FIELDS.map((field) => [`identity.${field}`, identity[field] ?? ""] as [string, string]),
    ["cta.label", cta?.label ?? ""],
    ["cta.url", cta?.url ?? ""],
    ...socials.flatMap(({ network, url }, i): [string, string][] => [
      [`socials.${i}.network`, network],
      [`socials.${i}.url`, url],
    ]),
    ...extras.map(({ text }, i): [string, string] => [`extras.${i}.text`, text]),
  ];
}

/** Lists what recipients will see, and what was not given, so it can be compared with the request. */
export function describeDetails(signature: Signature) {
  const images = (["photo", "logo"] as const).map((name) => [`images.${name}`, signature.images[name] ? "included" : ""]);
  const all = [...details(signature), ...images];
  const missing = all.filter(([field, value]) => !value && !field.startsWith("cta.")).map(([field]) => field);
  return {
    used: Object.fromEntries(all.filter(([, value]) => value)),
    leftOut: [...missing, ...(signature.cta ? [] : ["cta"]), ...(signature.socials.length > 0 ? [] : ["socials"]), ...(signature.extras.length > 0 ? [] : ["extras"])],
  };
}

function looksFake(field: string, value: string): boolean {
  if (field === "identity.phone") return FAKE_PHONE.test(value);
  return FAKE_ADDRESS.test(value) || FAKE_NAME.test(value);
}

export function placeholderWarnings(signature: Signature): string[] {
  return details(signature)
    .filter(([field, value]) => looksFake(field, value))
    .map(([field, value]) => `${field} looks like a placeholder: "${value}". Use the person's real detail or leave it out.`);
}
