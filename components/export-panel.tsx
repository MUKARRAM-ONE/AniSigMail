"use client";

import { useState } from "react";
import { CLIENT_IDS, CLIENTS, type ClientId } from "@/lib/engine/clients";
import type { Signature } from "@/lib/engine/schema";
import { copySignature, plainText } from "@/lib/web/copy";
import { download } from "@/lib/web/files";
import type { Gif } from "@/lib/web/use-gif";

type Props = { signature: Signature | null; html: string; gif: Gif | null; ready: boolean };
type Status = { html: string; copied: boolean };

function statusText(status: Status | null, html: string, signature: Signature | null): string {
  if (!signature) return "Fix the marked fields to copy.";
  if (!status || status.html !== html) return "";
  return status.copied ? "Copied. Now paste it into your email app." : "Copying was blocked. Allow clipboard access and try again.";
}

export function ExportPanel({ signature, html, gif, ready }: Props) {
  const [client, setClient] = useState<ClientId>("gmail");
  const [status, setStatus] = useState<Status | null>(null);
  const { label, steps, animation } = CLIENTS[client];

  async function copy() {
    if (signature) setStatus({ html, copied: await copySignature(html, plainText(signature)) });
  }

  return (
    <div className="mt-6 text-white">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={copy} disabled={!ready || !signature} className="button-main">
          Copy signature
        </button>
        <button type="button" disabled={!gif || !ready} onClick={() => gif && download("signature.gif", gif.blob)} className="button-stage">
          Download GIF
        </button>
      </div>
      <p role="status" className="mt-3 min-h-6">
        {statusText(status, html, signature)}
      </p>
      <div className="mt-4 border-t border-white/25 pt-5">
        <label className="flex flex-wrap items-center gap-3 font-bold">
          Where to paste it in
          <select value={client} onChange={(event) => setClient(event.target.value as ClientId)} className="control px-3 py-2 font-normal text-ink">
            {CLIENT_IDS.map((id) => (
              <option key={id} value={id}>
                {CLIENTS[id].label}
              </option>
            ))}
          </select>
        </label>
        <ol className="mt-3 max-w-prose list-decimal space-y-1 pl-5">
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        {animation === "varies" && (
          <p className="mt-3 max-w-prose">
            {client === "other" ? "Some email apps" : `Some ${label} versions`} show a still picture. It is always the finished design.
          </p>
        )}
      </div>
    </div>
  );
}
