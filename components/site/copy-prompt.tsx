"use client";

import { useState } from "react";

const COPIED_MS = 2500;

type Props = { text: string; action: string; done: string };

export function CopyPrompt({ text, action, done }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), COPIED_MS);
    } catch {
      setStatus("failed");
    }
  }

  return (
    <div>
      <pre className="prompt">
        <code>{text}</code>
      </pre>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" className="button-ink button-large" onClick={() => void copy()}>
          {status === "copied" ? "Copied" : action}
        </button>
        <span role="status">
          {status === "copied" && done}
          {status === "failed" && "Your browser blocked copying. Select the text above and copy it."}
        </span>
      </div>
    </div>
  );
}
