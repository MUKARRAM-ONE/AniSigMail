"use client";

import { useRouter } from "next/navigation";
import type { Draft } from "@/lib/web/draft";

type Props = { design: Partial<Draft["design"]>; children: string; className?: string };

/** Opens the editor with one design choice already made. Everything else the person saved is kept. */
export function UseDesign({ design, children, className = "button-text" }: Props) {
  const router = useRouter();
  async function open() {
    const { updateDraft } = await import("@/lib/web/draft-store");
    updateDraft((draft) => ({ ...draft, design: { ...draft.design, ...design } }));
    router.push("/create");
  }
  return (
    <button type="button" className={className} onClick={() => void open()}>
      {children}
    </button>
  );
}
