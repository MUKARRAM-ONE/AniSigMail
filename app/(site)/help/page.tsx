import type { Metadata } from "next";
import { PageIntro } from "@/components/site/page-intro";
import { CLIENT_IDS, CLIENTS } from "@/lib/engine/clients";

export const metadata: Metadata = {
  title: "Add your signature to Gmail, Outlook or Apple Mail | AniSigMail",
  description: "Steps for pasting an animated signature into Gmail, Outlook and Apple Mail, and answers to common questions.",
};

const QUESTIONS = [
  [
    "Will it move in my email app?",
    "Pasting into Gmail keeps the movement and the links. We are still testing whether Gmail saves it, and have not tested Outlook or Apple Mail yet. Some apps show only the first frame of a moving picture, so the first frame is always your complete signature.",
  ],
  ["Can people click my links?", "Yes. Your email, phone, website, social links and button are real links below the picture."],
  ["Where do my details go?", "Nowhere. Your details and pictures stay in your browser, there is no account, and signatures contain no tracking."],
  ["Can I change my signature later?", "Yes. The editor remembers your work in this browser. Use Save settings to keep a file you can open on another computer."],
  ["Can I host it myself?", "Yes. Run it with Docker, or put the finished files on any web host. The README on GitHub has the steps."],
  ["What does it cost?", "Nothing. AniSigMail is free and open source under the MIT license."],
] as const;

export default function HelpPage() {
  return (
    <>
      <PageIntro title="Put it in your email app.">Press Copy signature in the editor, then follow the steps for your app.</PageIntro>
      <section className="band">
        <h2 className="sr-only">Steps for each app</h2>
        <div className="wrap grid gap-x-16 gap-y-14 md:grid-cols-2">
          {CLIENT_IDS.map((id) => (
            <div key={id} className="border-t-2 border-ink pt-5">
              <h3 className="text-3xl font-extrabold tracking-tight">{id === "other" ? "Any other app" : CLIENTS[id].label}</h3>
              <ol className="mt-5 list-decimal space-y-2.5 pl-5 text-lg leading-relaxed marker:font-bold marker:text-pen">
                {CLIENTS[id].steps.map((step) => (
                  <li key={step} className="pl-1.5">
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
      <section className="band bg-tint">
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
    </>
  );
}
