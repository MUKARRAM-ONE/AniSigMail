import Image from "next/image";
import Link from "next/link";
import { ANIMATION_IDS, ANIMATIONS } from "@/lib/engine/animations";
import { TEMPLATE_IDS, TEMPLATES } from "@/lib/engine/templates";
import sizes from "@/lib/web/site-media.json";
import { Compare } from "./compare";
import { CopyPrompt } from "./copy-prompt";
import { EntrancePicker } from "./entrance-picker";
import { MovingPicture } from "./moving-picture";

export const REPOSITORY = "https://github.com/MUKARRAM-ONE/AniSigMail";
const PICTURE_ANIMATIONS = ANIMATION_IDS.filter((id) => id !== "none");
const AGENT_PROMPT = `Install the skill with: npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g -y
Then use it to make my animated email signature.`;

export function Motion() {
  return (
    <section id="animations" className="band">
      <div className="wrap">
        <h2 className="headline max-w-[16ch]">Seven ways for a line to arrive.</h2>
        <p className="lead">Your lines close and open one after another. Pick a style and watch it.</p>
        <div className="mt-12">
          <EntrancePicker />
        </div>
        <h3 className="mt-24 max-w-[24ch] text-3xl font-extrabold tracking-tight text-balance">Then your picture takes its turn.</h3>
        <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {PICTURE_ANIMATIONS.map((id) => (
            <li key={id} className="flex flex-col items-center gap-3 font-semibold">
              <MovingPicture name={`picture-${id}`} alt="" className="size-32" />
              {ANIMATIONS[id].label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Layouts() {
  return (
    <section id="layouts" className="band bg-tint">
      <div className="wrap">
        <h2 className="headline max-w-[18ch]">Six layouts, in your colors.</h2>
        <p className="lead">
          Add a photo, a logo, or both. Without a picture, your initials step in. Pronouns, office hours, links and a button are all optional.
        </p>
        <div className="mt-12 columns-1 gap-6 sm:columns-2 lg:columns-3">
          {TEMPLATE_IDS.map((id) => (
            <figure key={id} className="mb-6 break-inside-avoid">
              <div className="paper flex justify-center px-5 py-7">
                <Image src={`/site/layout-${id}.webp`} alt={`Example signature in the ${TEMPLATES[id].label} layout`} {...sizes[`layout-${id}`]} unoptimized className="h-auto" />
              </div>
              <figcaption className="mt-2 font-semibold">{TEMPLATES[id].label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Sharpen() {
  return (
    <section id="hd" className="band">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-24">
        <div className="max-w-104 space-y-8">
          <Compare before="/site/photo-before.webp" after="/site/photo-after.webp" subject="A flower photo" width={1} height={1} />
          <Compare before="/site/logo-before.webp" after="/site/logo-after.webp" subject="A logo" width={220} height={40} />
        </div>
        <div className="max-lg:order-first">
          <h2 className="headline">Only have a blurry logo?</h2>
          <p className="lead">
            Press <strong className="text-ink">Make it HD</strong>. An AI model clears up small, noisy photos and logos in a few seconds.
          </p>
          <p className="lead">It runs on your own device, so your pictures are never uploaded. If you prefer the original, one click brings it back.</p>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  ["Add your details", "You need a name and one way to reach you. Everything else is optional."],
  ["Choose how it looks and moves", "The preview shows your signature inside an email as you work."],
  ["Copy and paste", "Paste it into your signature settings. The editor lists the steps for Gmail, Outlook and Apple Mail."],
] as const;

export function Steps() {
  return (
    <section className="band bg-tint">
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
      </div>
    </section>
  );
}

export function Agents() {
  return (
    <section id="agents" className="band bg-signal">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="headline">Or ask your AI agent.</h2>
          <p className="mt-6 max-w-[34rem] text-lg leading-relaxed">
            Give Claude Code, Codex, Cursor, GitHub Copilot or Antigravity the AniSigMail skill and it makes the signature for you.
          </p>
          <p className="mt-4 max-w-[34rem] text-lg leading-relaxed">
            The agent runs the same engine as this website, which reports every detail it used and everything it left out, so you can check them.
          </p>
        </div>
        <div className="min-w-0">
          <CopyPrompt text={AGENT_PROMPT} />
          <p className="mt-6">
            Needs Node 22.20 or newer.{" "}
            <a href={`${REPOSITORY}#ai-agent-skill`} className="font-semibold underline underline-offset-4">
              See the command for each agent
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

const QUESTIONS = [
  [
    "Will it move in my email app?",
    "Pasting into Gmail keeps the movement and the links. We are still testing whether Gmail saves it, and have not tested Outlook or Apple Mail yet. Some apps show only the first frame of a moving picture, so the first frame is always your complete signature.",
  ],
  ["Can people click my links?", "Yes. Your email, phone, website, social links and button are real links below the picture."],
  ["Where do my details go?", "Nowhere. Your details and pictures stay in your browser, there is no account, and signatures contain no tracking."],
  ["What does it cost?", "Nothing. AniSigMail is free and open source under the MIT license."],
] as const;

export function Questions() {
  return (
    <section className="band">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <h2 className="headline">Good to know.</h2>
        <div className="border-b border-line">
          {QUESTIONS.map(([question, answer], index) => (
            <details key={question} className="question" open={index === 0}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="bg-stage pt-24 pb-20 text-white lg:pt-32">
      <div className="wrap">
        <h2 className="display max-w-[12ch]">Give your name a better ending.</h2>
        <Link href="/create" className="button-main button-large mt-10 inline-flex">
          Make my signature
        </Link>
      </div>
    </section>
  );
}
