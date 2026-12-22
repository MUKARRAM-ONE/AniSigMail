"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, useSyncExternalStore } from "react";
import { CLEAR_PIXEL } from "@/lib/web/placeholder";
import { buildSignatureHtml } from "@/lib/engine/html";
import { getServerSnapshot, getSnapshot, openSettings, resetDraft, subscribe } from "@/lib/web/draft-store";
import { download } from "@/lib/web/files";
import { useGif } from "@/lib/web/use-gif";
import { Editor } from "./editor";
import { ExportPanel } from "./export-panel";
import { Preview } from "./preview";

function Header({ settings }: { settings: () => void }) {
  const id = useId();
  const [problem, setProblem] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  return (
    <header className="border-b border-line px-6 py-5">
      <Link href="/" className="mb-5 block w-fit">
        <Image src="/logo-animated.svg" alt="anisigmail" width={983} height={161} className="h-7 w-auto" unoptimized loading="eager" />
      </Link>
      <h1 className="text-2xl font-extrabold tracking-tight">Make a signature that moves</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <button type="button" className="button-text" onClick={settings}>
          Save settings
        </button>
        <label htmlFor={id} className="button-text cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pen">
          Open settings
          <input
            id={id}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={async (event) => {
              const input = event.target;
              const file = input.files?.[0];
              if (file) setProblem(openSettings(await file.text()));
              input.value = "";
            }}
          />
        </label>
        {confirming ? (
          <span className="flex items-center gap-3 text-sm">
            Clear your changes?
            <button type="button" className="button-text" onClick={() => { resetDraft(); setConfirming(false); }}>
              Yes, start over
            </button>
            <button type="button" className="button-text" onClick={() => setConfirming(false)}>
              Keep them
            </button>
          </span>
        ) : (
          <button type="button" className="button-text" onClick={() => setConfirming(true)}>
            Start over
          </button>
        )}
      </div>
      {problem && (
        <p role="alert" className="mt-2 text-sm text-alert">
          {problem}
        </p>
      )}
    </header>
  );
}

export function Studio() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const { signature, shown, saved } = snapshot;
  const { gif, error, busy } = useGif(shown);
  // Until a new GIF is ready, keep the arrangement that fits the one on screen.
  const motion = gif?.motion ?? shown.design.motion;
  const { html, warnings } = buildSignatureHtml(
    { ...shown, design: { ...shown.design, motion } },
    { gifSrc: gif?.dataUrl ?? CLEAR_PIXEL, gifSize: gif?.size },
  );

  function saveSettings() {
    download("signature.json", new Blob([JSON.stringify(shown, null, 2)], { type: "application/json" }));
  }

  return (
    <main className="lg:grid lg:h-dvh lg:grid-cols-[minmax(26rem,34rem)_1fr]">
      <div className="lg:order-2 lg:overflow-y-auto bg-stage px-5 py-8 sm:px-10">
        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-lg bg-white shadow-2xl" aria-busy={busy}>
            <div className="border-b border-line px-5 py-3 text-sm text-soft">New message</div>
            <div className="px-5 pt-5 pb-6">
              <p className="mb-5">
                Hi Sam,
                <br />
                Thanks for today. I will send the notes tomorrow.
              </p>
              <Preview html={html} />
            </div>
          </div>
          {(error || warnings.length > 0 || !saved) && (
            <ul role="alert" className="mt-4 space-y-1 text-white">
              {error && <li>{error}</li>}
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
              {!saved && <li>This browser cannot save your work. Use Save settings to keep a copy.</li>}
            </ul>
          )}
          <ExportPanel signature={signature} html={html} gif={gif} ready={!busy && !error && gif !== null} />
        </div>
      </div>
      <div className="lg:order-1 lg:overflow-y-auto bg-white">
        <Header settings={saveSettings} />
        <Editor snapshot={snapshot} />
      </div>
    </main>
  );
}
