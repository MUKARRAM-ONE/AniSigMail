"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { MotionToggle, MovingPicture } from "./moving-picture";

const MAX_NAME = 80;
const example = <MovingPicture name="hero" alt="Example signature for Maya Okafor, Product Designer" className="h-auto w-full max-w-130" eager />;
// The engine is only needed once someone types.
const LiveSignature = dynamic(() => import("./live-signature"), { loading: () => example });

export function Hero() {
  const id = useId();
  const router = useRouter();
  const [name, setName] = useState("");
  const typed = name.trim();

  async function start() {
    if (typed) {
      const { updateDraft } = await import("@/lib/web/draft-store");
      updateDraft((draft) => ({ ...draft, identity: { ...draft.identity, name: typed } }));
    }
    router.push("/create");
  }

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1 className="display">
          Email signatures that{" "}
          <span className="relative inline-block">
            move.
            <svg viewBox="0 0 200 30" aria-hidden="true" className="pen-stroke" preserveAspectRatio="none">
              <path pathLength="1" d="M4 15c16-14 32-14 48 0s32 14 48 0 32-14 48 0 32 14 48 0" />
            </svg>
          </span>
        </h1>
        <p className="mt-9 max-w-[34rem] text-lg leading-relaxed text-mist lg:text-xl">
          Type your name and watch it sign off. Then add your details, copy your signature and paste it into your email app. It is free, with no account.
        </p>
        <form
          className="mt-8 flex max-w-[34rem] flex-col gap-3 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            void start();
          }}
        >
          <div className="min-w-0 grow">
            <label htmlFor={id} className="mb-1.5 block font-semibold">
              Your name
            </label>
            <input
              id={id}
              value={name}
              maxLength={MAX_NAME}
              autoComplete="name"
              placeholder="Maya Okafor"
              onChange={(event) => setName(event.target.value)}
              className="hero-field"
            />
          </div>
          <button type="submit" className="button-main button-large">
            Make my signature
          </button>
        </form>
      </div>
      <div className="hero-sheet">
        <dl className="sheet-head">
          <div>
            <dt>To</dt>
            <dd>Sam</dd>
          </div>
          <div>
            <dt>Subject</dt>
            <dd>Notes from today</dd>
          </div>
        </dl>
        <div className="flex grow flex-col px-6 pt-7 pb-8 sm:px-10 sm:pt-9">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>Hi Sam,</p>
            <p>Thanks for today. I will send the notes tomorrow, with the two options we liked best.</p>
            <p>Talk soon,</p>
          </div>
          <div className="mt-auto min-h-36 pt-10 sm:min-h-52">{typed ? <LiveSignature name={typed} /> : example}</div>
          <MotionToggle className="w-fit" />
        </div>
      </div>
    </section>
  );
}
