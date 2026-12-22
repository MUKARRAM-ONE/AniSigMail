import type { Metadata } from "next";
import Image from "next/image";
import { PageIntro } from "@/components/site/page-intro";
import { UseDesign } from "@/components/site/use-design";
import { TEMPLATE_IDS, TEMPLATES, type TemplateId } from "@/lib/engine/templates";
import sizes from "@/lib/web/site-media.json";

export const metadata: Metadata = {
  title: "Signature layouts | AniSigMail",
  description: "Six email signature layouts: card, divider, mirror, stacked, banner and compact. Open any of them in the editor.",
};

const ABOUT: Record<TemplateId, string> = {
  card: "Your picture on the left, with your details beside it.",
  divider: "Like Card, with a line in your accent color between the two.",
  mirror: "Your details first, with your picture on the right.",
  stacked: "Everything centered, with a larger picture on top.",
  banner: "Your name and title on a band of your accent color.",
  compact: "A small picture and two short lines, for a light touch.",
};
const CHOICES = [
  ["Colors", "Choose your accent, text and background. If a color is hard to read, the text is adjusted for you."],
  ["Lettering", "Clean, classic or typewriter."],
  ["Picture", "Use a photo, a logo or both, in a circle or a rounded square. Without one, your initials step in."],
  ["Extra text", "Add pronouns, office hours, a slogan or a legal note, and choose where each line goes."],
  ["Links and button", "Add your website, up to eight other links and a button. Leave out what you do not need."],
] as const;

export default function LayoutsPage() {
  return (
    <>
      <PageIntro title="Six layouts, in your colors.">Open any of these in the editor and make it yours. You can switch layouts later without losing your details.</PageIntro>
      <section className="band bg-tint">
        <h2 className="sr-only">Every layout</h2>
        <ul className="wrap grid gap-x-8 gap-y-14 md:grid-cols-2">
          {TEMPLATE_IDS.map((id) => (
            <li key={id} className="flex flex-col">
              <div className="paper flex min-h-72 grow items-center justify-center p-6">
                <Image src={`/site/layout-${id}.webp`} alt={`Example signature in the ${TEMPLATES[id].label} layout`} {...sizes[`layout-${id}`]} unoptimized className="h-auto" />
              </div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight">{TEMPLATES[id].label}</h3>
              <p className="mt-1 leading-relaxed text-soft">{ABOUT[id]}</p>
              <UseDesign design={{ template: id }} className="button-text mt-2 w-fit">{`Use ${TEMPLATES[id].label}`}</UseDesign>
            </li>
          ))}
        </ul>
      </section>
      <section className="band">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <h2 className="headline">Then make it yours.</h2>
          <dl className="facts">
            {CHOICES.map(([name, text]) => (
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
