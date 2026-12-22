"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { resolveImageLink } from "@/lib/engine/links";
import { ACCEPTED_IMAGES, readPicture } from "@/lib/web/files";
import { EnhancePicture } from "./enhance-picture";
import { TextField } from "./fields";

const THUMBNAIL = 96;

type Props = { label: string; value: string; error?: string; onChange: (value: string) => void };

function Thumbnail({ src, label }: { src: string; label: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <span className="text-sm text-alert">No picture opens at this link.</span>;
  return (
    <Image
      src={src}
      alt={`Your ${label}`}
      width={THUMBNAIL}
      height={THUMBNAIL}
      unoptimized
      className="h-24 w-auto max-w-full rounded object-contain"
      onError={() => setFailed(true)}
    />
  );
}

export function PictureField({ label, value, error, onChange }: Props) {
  const id = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const uploaded = value.startsWith("data:");
  const src = uploaded ? value : resolveImageLink(value)?.url;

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
      <label
        htmlFor={id}
        className="picture-box"
        data-over={over}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          void upload(event.dataTransfer.files[0]);
        }}
      >
        {src && <Thumbnail key={src} src={src} label={label} />}
        <span className="font-bold">{value ? `Replace ${label}` : `Upload ${label}`}</span>
        {!value && <span className="text-sm text-soft">or drop it here</span>}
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
      {src && !error && <EnhancePicture label={label} value={value} onChange={onChange} />}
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
