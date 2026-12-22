import type { Metadata } from "next";
import { EntrancePicker } from "@/components/site/entrance-picker";
import { MovingPicture } from "@/components/site/moving-picture";
import { PageIntro } from "@/components/site/page-intro";
import { UseDesign } from "@/components/site/use-design";
import { ANIMATION_IDS, ANIMATIONS } from "@/lib/engine/animations";

export const metadata: Metadata = {
  title: "Signature animations | AniSigMail",
  description: "Seven ways for signature lines to open and six picture animations. Watch each one and use it.",
};

const PICTURE_ANIMATIONS = ANIMATION_IDS.filter((id) => id !== "none");
const CONTROLS = [
  ["What moves", "Animate the whole signature, or keep the text still and move only the picture."],
  ["Speed", "Slow, normal or fast."],
  ["Repeat", "Play it once, or keep it going."],
] as const;

export default function AnimationsPage() {
  return (
    <>
      <PageIntro title="Seven ways for a line to arrive.">Your lines close and open one after another. Pick a style, watch it, and start with the one you like.</PageIntro>
      <section className="band">
        <div className="wrap">
          <h2 className="sr-only">How each line opens</h2>
          <EntrancePicker />
        </div>
      </section>
      <section className="band bg-tint">
        <div className="wrap">
          <h2 className="headline">Then your picture takes its turn.</h2>
          <p className="lead">It works with your photo, your logo or your initials.</p>
          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-6">
            {PICTURE_ANIMATIONS.map((id) => (
              <li key={id} className="flex flex-col items-center gap-3 text-center">
                <MovingPicture name={`picture-${id}`} alt="" className="size-32 rounded-full" />
                <span className="font-semibold">{ANIMATIONS[id].label}</span>
                <UseDesign design={{ animation: id }}>{`Use ${ANIMATIONS[id].label.toLowerCase()}`}</UseDesign>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="band">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <h2 className="headline">You set the pace.</h2>
          <dl className="facts">
            {CONTROLS.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
