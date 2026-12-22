import type { Metadata } from "next";
import { Compare } from "@/components/site/compare";
import { PageIntro } from "@/components/site/page-intro";

export const metadata: Metadata = {
  title: "Make a blurry logo or photo HD | AniSigMail",
  description: "Clear up small, blurry or noisy pictures for your email signature, on your own device.",
};

const FACTS = [
  ["Private", "It runs in your browser, so your pictures are never uploaded."],
  ["Quick", "Most pictures take a few seconds. The first use downloads about 9 MB."],
  ["True to your brand", "Colors are matched to your original, and see-through backgrounds stay see-through."],
  ["Easy to undo", "One click brings the original back."],
  ["Worth a second look", "It redraws fine detail, so check faces and small text before you use the result."],
] as const;

export default function HdPage() {
  return (
    <>
      <PageIntro title="Only have a blurry logo?">Add it anyway and press Make it HD. An AI model clears up small, noisy photos and logos.</PageIntro>
      <section className="band">
        <div className="wrap">
          <h2 className="headline">Drag to compare.</h2>
          <p className="lead">We shrank these pictures and added noise, then made them HD.</p>
          <div className="mt-12 grid items-center gap-12 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20">
            <Compare before="/site/photo-before.webp" after="/site/photo-after.webp" subject="A flower photo" width={1} height={1} />
            <Compare before="/site/logo-before.webp" after="/site/logo-after.webp" subject="A logo" width={220} height={40} />
          </div>
        </div>
      </section>
      <section className="band bg-tint">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <h2 className="headline">What to expect.</h2>
          <dl className="facts">
            {FACTS.map(([name, text]) => (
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
