import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/site/hero";
import { MovingPicture } from "@/components/site/moving-picture";
import { Compare } from "@/components/site/compare";
import sizes from "@/lib/web/site-media.json";

const SHOWN_LAYOUTS = ["mirror", "stacked", "banner"] as const;
const STEPS = [
  ["Add your details", "You need a name and one way to reach you. Everything else is optional."],
  ["Choose how it looks and moves", "The preview shows your signature inside an email as you work."],
  ["Copy and paste", "Paste it into your signature settings. The editor lists the steps for Gmail, Outlook and Apple Mail."],
] as const;

export default function HomePage() {
  return (
    <>
      <Hero />
      <section className="band">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div>
            <h2 className="headline">Every line makes an entrance.</h2>
            <p className="lead">Seven ways for your lines to open, and six animations for your picture.</p>
            <Link href="/animations" className="page-link">
              Try the animations
            </Link>
          </div>
          <div className="paper flex justify-center p-6 sm:p-12">
            <MovingPicture name="open-type" alt="A florist's signature that types itself out" className="h-auto w-full max-w-130" />
          </div>
        </div>
      </section>
      <section className="band bg-tint">
        <div className="wrap">
          <h2 className="headline max-w-[18ch]">Six layouts, in your colors.</h2>
          <div className="mt-12 grid items-center gap-6 md:grid-cols-3">
            {SHOWN_LAYOUTS.map((id) => (
              <div key={id} className="paper flex justify-center px-5 py-8">
                <Image src={`/site/layout-${id}.webp`} alt={`Example signature in the ${id} layout`} {...sizes[`layout-${id}`]} unoptimized className="h-auto" />
              </div>
            ))}
          </div>
          <Link href="/layouts" className="page-link">
            See every layout
          </Link>
        </div>
      </section>
      <section className="grid lg:grid-cols-2">
        <div className="half">
          <h2 className="headline">Only have a blurry logo?</h2>
          <p className="lead">Make it HD clears up small, noisy pictures on your own device.</p>
          <div className="mt-8">
            <Compare before="/site/logo-before.webp" after="/site/logo-after.webp" subject="A logo" width={220} height={40} />
          </div>
          <Link href="/hd" className="page-link">
            See how it works
          </Link>
        </div>
        <div className="half bg-signal">
          <h2 className="headline">Or ask your AI agent.</h2>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">
            Claude Code, Codex, Cursor, GitHub Copilot and Antigravity can make your signature with the AniSigMail skill.
          </p>
          <Link href="/agents" className="page-link text-ink">
            Install the skill
          </Link>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2 className="headline">From blank to signed in three steps.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="border-t-2 border-ink pt-5">
                <span aria-hidden="true" className="text-5xl font-extrabold tracking-tight text-pen">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold">{title}</h3>
                <p className="mt-2 leading-relaxed text-soft">{text}</p>
              </li>
            ))}
          </ol>
          <Link href="/help" className="page-link">
            Read the full guide
          </Link>
        </div>
      </section>
    </>
  );
}
