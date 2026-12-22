"use client";

import { useEffect, useRef, useState } from "react";
import { enhancePicture } from "@/lib/web/enhance";

type Props = { label: string; value: string; onChange: (value: string) => void };
type State = { step: "idle" | "busy" } | { step: "failed"; message: string } | { step: "done"; before: string; after: string };

export function EnhancePicture({ label, value, onChange }: Props) {
  const [state, setState] = useState<State>({ step: "idle" });
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  async function improve() {
    setState({ step: "busy" });
    try {
      const after = await enhancePicture(value);
      // The person may have replaced or removed the picture in the meantime.
      if (latest.current !== value) return setState({ step: "idle" });
      onChange(after);
      setState({ step: "done", before: value, after });
    } catch (cause) {
      setState({ step: "failed", message: cause instanceof Error ? cause.message : "The picture could not be improved." });
    }
  }

  if (state.step === "done" && state.after === value) {
    return (
      <div>
        <p role="status" className="text-sm">
          Your {label} is now HD. Check faces and small text, because fine details are redrawn.
        </p>
        <button
          type="button"
          className="button-text"
          onClick={() => {
            onChange(state.before);
            setState({ step: "idle" });
          }}
        >
          Use the original {label}
        </button>
      </div>
    );
  }
  const busy = state.step === "busy";
  return (
    <div>
      <button type="button" className="button-quiet" disabled={busy} onClick={() => void improve()}>
        {busy ? "Making it HD…" : `Make ${label} HD`}
      </button>
      <p role="status" className="mt-1 text-sm text-soft">
        {busy ? "This can take several seconds. You can keep editing." : "Clears up blurry or noisy pictures. The first use downloads about 9 MB."}
      </p>
      {state.step === "failed" && (
        <p role="alert" className="mt-1 text-sm text-alert">
          {state.message}
        </p>
      )}
    </div>
  );
}
