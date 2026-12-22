"use client";

import { useState } from "react";

const COPIED_MS = 2500;

export function CopyPrompt({ text }: { text: string }) {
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
          {status === "copied" ? "Copied" : "Copy for my agent"}
        </button>
        <span role="status">
          {status === "copied" && "Paste it into your agent's chat."}
          {status === "failed" && "Your browser blocked copying. Select the text above and copy it."}
        </span>
      </div>
    </div>
  );
}
