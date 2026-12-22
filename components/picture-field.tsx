"use client";

import { useId, useState } from "react";
import { ACCEPTED_IMAGES, readPicture } from "@/lib/web/files";
import { TextField } from "./fields";

type Props = { label: string; value: string; error?: string; onChange: (value: string) => void };

export function PictureField({ label, value, error, onChange }: Props) {
  const id = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const uploaded = value.startsWith("data:");

  async function upload(file: File | undefined) {
    if (!file) return;
    try {
      onChange(await readPicture(file));
      setProblem(null);
    } catch (cause) {
      setProblem(cause instanceof Error ? cause.message : "That image could not be read.");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="button-quiet cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pen">
          {uploaded ? `Replace ${label}` : `Upload ${label}`}
          <input
            id={id}
            type="file"
            accept={ACCEPTED_IMAGES}
            className="sr-only"
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </label>
        {value && (
          <button type="button" className="button-text" onClick={() => onChange("")}>
            Remove {label}
          </button>
        )}
      </div>
      {!uploaded && (
        <TextField label={`Or paste a ${label} link`} type="url" placeholder="Google Drive or web link" value={value} error={error} onChange={onChange} />
      )}
      {problem && (
        <p role="alert" className="text-sm text-alert">
          {problem}
        </p>
      )}
    </div>
  );
}
