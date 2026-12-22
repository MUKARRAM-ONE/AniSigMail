"use client";

import { ENTRANCE_IDS, ENTRANCES } from "@/lib/engine/entrance";
import { SHAPE_IDS, type Signature } from "@/lib/engine/schema";
import { TEMPLATE_IDS, TEMPLATES } from "@/lib/engine/templates";
import type { Draft, IdentityField } from "@/lib/web/draft";
import { updateDraft, type Snapshot } from "@/lib/web/draft-store";
import { AnimationPicker } from "./animation-picker";
import { Choice, ColorField, Section, TextField } from "./fields";
import { ExtraText } from "./extra-text";
import { PictureField } from "./picture-field";
import { TemplateArt } from "./template-art";

const MAX_SOCIALS = 8;
const SHAPE_LABELS = { circle: "Circle", rounded: "Rounded square" } as const;
const SPEEDS = [{ id: "slow", label: "Slow" }, { id: "normal", label: "Normal" }, { id: "fast", label: "Fast" }] as const;
const MOTIONS = [{ id: "signature", label: "Whole signature" }, { id: "picture", label: "Picture only" }] as const;
const FONTS = [{ id: "sans", label: "Clean" }, { id: "serif", label: "Classic" }, { id: "mono", label: "Typewriter" }] as const;
const IDENTITY: { id: IdentityField; label: string; type?: "email" | "tel" | "url"; autoComplete?: string }[] = [
  { id: "name", label: "Full name", autoComplete: "name" },
  { id: "title", label: "Job title", autoComplete: "organization-title" },
  { id: "company", label: "Company", autoComplete: "organization" },
  { id: "email", label: "Email", type: "email", autoComplete: "email" },
  { id: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
  { id: "website", label: "Website", type: "url", autoComplete: "url" },
  { id: "address", label: "Address", autoComplete: "street-address" },
];

type Design = Signature["design"];
const setDesign = (change: Partial<Design>) => updateDraft((draft) => ({ ...draft, design: { ...draft.design, ...change } }));
const setImage = (field: keyof Draft["images"]) => (value: string) =>
  updateDraft((draft) => ({ ...draft, images: { ...draft.images, [field]: value } }));

const setCta = (change: Partial<Draft["cta"]>) => updateDraft((draft) => ({ ...draft, cta: { ...draft.cta, ...change } }));

type ErrorFor = (field: string) => string | undefined;

function Details({ draft, errorFor }: { draft: Draft; errorFor: ErrorFor }) {
  const contactError = errorFor("identity");
  return (
    <Section title="Your details" hint="Only a name and one way to reach you are required.">
      <div className="grid gap-4 sm:grid-cols-2">
        {IDENTITY.map(({ id, ...field }) => (
          <TextField
            key={id}
            {...field}
            value={draft.identity[id]}
            error={errorFor(`identity.${id}`)}
            onChange={(value) => updateDraft((current) => ({ ...current, identity: { ...current.identity, [id]: value } }))}
          />
        ))}
      </div>
      {contactError && <p className="mt-3 text-sm text-alert">{contactError}</p>}
    </Section>
  );
}

function Links({ draft, errorFor }: { draft: Draft; errorFor: ErrorFor }) {
  const setSocial = (index: number, change: Partial<Draft["socials"][number]>) =>
    updateDraft((current) => ({
      ...current,
      socials: current.socials.map((social, i) => (i === index ? { ...social, ...change } : social)),
    }));
  // Blank rows are skipped when checking, so errors count only the filled rows.
  const filledIndex = (index: number) =>
    draft.socials.slice(0, index).filter(({ network, url }) => network.trim() || url.trim()).length;
  return (
    <Section title="Links and button" hint="All optional.">
      <ul className="space-y-4">
        {draft.socials.map((social, index) => (
          <li key={index} className="grid grid-cols-[2fr_3fr_auto] items-start gap-2">
            <TextField label="Name" value={social.network} error={errorFor(`socials.${filledIndex(index)}.network`)} onChange={(network) => setSocial(index, { network })} />
            <TextField label="Link" type="url" value={social.url} error={errorFor(`socials.${filledIndex(index)}.url`)} onChange={(url) => setSocial(index, { url })} />
            <button
              type="button"
              className="button-text mt-7"
              aria-label={`Remove link ${social.network || index + 1}`}
              onClick={() => updateDraft((current) => ({ ...current, socials: current.socials.filter((_, i) => i !== index) }))}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      {draft.socials.length < MAX_SOCIALS && (
        <button
          type="button"
          className="button-quiet mt-4"
          onClick={() => updateDraft((current) => ({ ...current, socials: [...current.socials, { network: "", url: "" }] }))}
        >
          Add a link
        </button>
      )}
      <label className="mt-6 flex w-fit cursor-pointer items-center gap-2">
        <input type="checkbox" checked={draft.cta.show} onChange={(event) => setCta({ show: event.target.checked })} className="size-5 accent-pen" />
        Show a button
      </label>
      {draft.cta.show && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <TextField label="Button text" value={draft.cta.label} error={errorFor("cta.label")} onChange={(label) => setCta({ label })} />
          <TextField label="Button link" type="url" value={draft.cta.url} error={errorFor("cta.url")} onChange={(url) => setCta({ url })} />
        </div>
      )}
    </Section>
  );
}

export function Editor({ snapshot }: { snapshot: Snapshot }) {
  const { draft, shown, fields } = snapshot;
  const { design } = draft;
  const errorFor: ErrorFor = (field) => fields.find((problem) => problem.field === field)?.message;
  const preview: Signature = { ...shown, design };
  return (
    <form onSubmit={(event) => event.preventDefault()} aria-label="Signature editor">
      <Details draft={draft} errorFor={errorFor} />
      <ExtraText extras={draft.extras} errorFor={errorFor} />
      <Section title="Picture" hint="Your initials are used until you add one. Uploads stay on this device.">
        <div className="grid gap-6 sm:grid-cols-2">
          <PictureField label="photo" value={draft.images.photo} error={errorFor("images.photo")} onChange={setImage("photo")} />
          <PictureField label="logo" value={draft.images.logo} error={errorFor("images.logo")} onChange={setImage("logo")} />
        </div>
        <div className="mt-5">
          <Choice legend="Shape" options={SHAPE_IDS.map((id) => ({ id, label: SHAPE_LABELS[id] }))} value={design.shape} onChange={(shape) => setDesign({ shape })} columns="grid-cols-2" />
        </div>
      </Section>
      <Section title="Animation">
        <div className="mb-5 space-y-5">
          <Choice legend="What moves" options={MOTIONS} value={design.motion} onChange={(motion) => setDesign({ motion })} columns="grid-cols-2" />
          {design.motion === "signature" && (
            <Choice
              legend="How each line opens"
              options={ENTRANCE_IDS.map((id) => ({ id, label: ENTRANCES[id].label }))}
              value={design.entrance}
              onChange={(entrance) => setDesign({ entrance })}
              columns="grid-cols-3"
            />
          )}
        </div>
        <AnimationPicker signature={preview} onChange={(animation) => setDesign({ animation })} />
        <div className="mt-5">
          <Choice legend="Speed" options={SPEEDS} value={design.speed} onChange={(speed) => setDesign({ speed })} columns="grid-cols-3" />
        </div>
        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2">
          <input type="checkbox" checked={design.loop} onChange={(event) => setDesign({ loop: event.target.checked })} className="size-5 accent-pen" />
          Keep repeating
        </label>
      </Section>
      <Section title="Layout and color">
        <Choice
          legend="Layout"
          hideLegend
          options={TEMPLATE_IDS.map((id) => ({ id, label: TEMPLATES[id].label, art: <TemplateArt id={id} /> }))}
          value={design.template}
          onChange={(template) => setDesign({ template })}
          columns="grid-cols-3"
        />
        <div className="mt-5 grid grid-cols-3 gap-3">
          <ColorField label="Accent" value={design.accent} onChange={(accent) => setDesign({ accent })} />
          <ColorField label="Text" value={design.text} onChange={(text) => setDesign({ text })} />
          <ColorField label="Background" value={design.background} onChange={(background) => setDesign({ background })} />
        </div>
        <div className="mt-5">
          <Choice legend="Lettering" options={FONTS} value={design.font} onChange={(font) => setDesign({ font })} columns="grid-cols-3" />
        </div>
      </Section>
      <Links draft={draft} errorFor={errorFor} />
    </form>
  );
}
