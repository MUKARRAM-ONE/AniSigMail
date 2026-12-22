import { parseSignature, type Signature } from "../engine/schema";
import { checkDraft, EXAMPLE, EXAMPLE_DRAFT, fromSignature, readDraft, type Checked, type Draft } from "./draft";

const STORAGE_KEY = "email-signature-draft";

/** `shown` is the last valid signature, so the preview survives half-typed input. */
export type Snapshot = Checked & { draft: Draft; shown: Signature; saved: boolean };

const INITIAL: Snapshot = { draft: EXAMPLE_DRAFT, shown: EXAMPLE, signature: EXAMPLE, fields: [], saved: true };

let snapshot: Snapshot | null = null;
const listeners = new Set<() => void>();

function next(draft: Draft, previous: Signature, saved: boolean): Snapshot {
  const checked = checkDraft(draft);
  return { ...checked, draft, shown: checked.signature ?? previous, saved };
}

function load(): Snapshot {
  try {
    const draft = readDraft(localStorage.getItem(STORAGE_KEY) ?? "");
    return draft ? next(draft, EXAMPLE, true) : INITIAL;
  } catch {
    return { ...INITIAL, saved: false };
  }
}

function save(draft: Draft): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSnapshot(): Snapshot {
  snapshot ??= load();
  return snapshot;
}

export const getServerSnapshot = (): Snapshot => INITIAL;

export function updateDraft(change: (draft: Draft) => Draft): void {
  const current = getSnapshot();
  const draft = change(current.draft);
  snapshot = next(draft, current.shown, save(draft));
  listeners.forEach((listener) => listener());
}

export const resetDraft = () => updateDraft(() => EXAMPLE_DRAFT);

/** Opens a saved signature.json. Returns what is wrong with it, or null when it worked. */
export function openSettings(json: string): string | null {
  let value: unknown;
  try {
    value = JSON.parse(json.replace(/^\uFEFF/, ""));
  } catch {
    return "That file is not a signature settings file.";
  }
  const result = parseSignature(value);
  if (!result.success) return `That file has a problem with ${result.fields[0].field}: ${result.fields[0].message}`;
  updateDraft(() => fromSignature(result.data));
  return null;
}
