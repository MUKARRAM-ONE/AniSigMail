"use client";

import { useId, useState } from "react";
import { ENTRANCE_IDS, ENTRANCES, type EntranceId } from "@/lib/engine/entrance";
import { MotionToggle, MovingPicture } from "./moving-picture";
import { UseDesign } from "./use-design";

export function EntrancePicker() {
  const group = useId();
  const [entrance, setEntrance] = useState<EntranceId>("slide");
  const { label } = ENTRANCES[entrance];
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
      <fieldset className="min-w-0">
        <legend className="sr-only">How each line opens</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-1 lg:flex-col">
          {ENTRANCE_IDS.map((id) => (
            <label key={id} className="big-choice">
              <input type="radio" name={group} value={id} checked={entrance === id} onChange={() => setEntrance(id)} className="sr-only" />
              {ENTRANCES[id].label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <div className="paper flex min-h-64 items-center justify-center p-6 sm:min-h-96 sm:p-10">
          <MovingPicture
            key={entrance}
            name={`open-${entrance}`}
            alt={`A florist's signature opening with the ${label} animation`}
            className="h-auto w-full max-w-130"
          />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <UseDesign design={{ entrance, motion: "signature" }} className="button-main button-large">
            Use this animation
          </UseDesign>
          <MotionToggle />
        </div>
      </div>
    </div>
  );
}
