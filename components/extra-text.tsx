"use client";

import { useId } from "react";
import { MAX_EXTRAS, PLACE_IDS, type Place } from "@/lib/engine/extras";
import type { Draft } from "@/lib/web/draft";
import { updateDraft } from "@/lib/web/draft-store";
import { Section, TextField } from "./fields";

const PLACES: Record<Place, string> = {
  role: "Under job title",
  contact: "With contact details",
  end: "At the bottom",
};

type Extra = Draft["extras"][number];
const setExtras = (change: (extras: Extra[]) => Extra[]) =>
  updateDraft((draft) => ({ ...draft, extras: change(draft.extras) }));

function PlaceField({ value, onChange }: { value: Place; onChange: (place: Place) => void }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        Where it goes
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(PLACE_IDS.find((place) => place === event.target.value) ?? value)}
        className="control h-[2.625rem] w-full px-2"
      >
        {PLACE_IDS.map((place) => (
          <option key={place} value={place}>
            {PLACES[place]}
          </option>
        ))}
      </select>
    </div>
  );
}

type Props = { extras: Extra[]; errorFor: (field: string) => string | undefined };

export function ExtraText({ extras, errorFor }: Props) {
  const update = (index: number, change: Partial<Extra>) =>
    setExtras((current) => current.map((extra, i) => (i === index ? { ...extra, ...change } : extra)));
  // Blank rows are skipped when checking, so errors count only the filled rows.
  const filledIndex = (index: number) => extras.slice(0, index).filter(({ text }) => text.trim()).length;
  return (
    <Section title="Extra text" hint="Optional. Add pronouns, office hours, a slogan or a legal note.">
      {extras.length > 0 && (
        <ul className="mb-4 space-y-4">
          {extras.map((extra, index) => (
            <li key={index} className="grid grid-cols-1 items-start gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <TextField
                label="Your text"
                value={extra.text}
                error={extra.text.trim() ? errorFor(`extras.${filledIndex(index)}.text`) : undefined}
                onChange={(text) => update(index, { text })}
              />
              <PlaceField value={extra.place} onChange={(place) => update(index, { place })} />
              <button
                type="button"
                className="button-text w-fit sm:mt-7"
                aria-label={`Remove text ${index + 1}`}
                onClick={() => setExtras((current) => current.filter((_, i) => i !== index))}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      {extras.length < MAX_EXTRAS && (
        <button type="button" className="button-quiet" onClick={() => setExtras((current) => [...current, { text: "", place: "contact" }])}>
          Add text
        </button>
      )}
    </Section>
  );
}
