import type { Metadata } from "next";
import { AgentInstaller } from "@/components/site/agent-installer";
import { CopyPrompt } from "@/components/site/copy-prompt";
import { PageIntro } from "@/components/site/page-intro";
import { AGENT_PROMPT, REPOSITORY } from "@/lib/web/site";

export const metadata: Metadata = {
  title: "Animated signature skill for AI agents | AniSigMail",
  description: "Install the AniSigMail skill for Claude Code, Codex, Cursor, GitHub Copilot, Antigravity and more.",
};

const CHECKS = [
  ["It never draws the signature itself", "The agent runs the same engine as this website."],
  ["It shows its work", "The engine reports every detail it used and everything it left out, so you can check them."],
  ["It questions sample details", "Anything that looks like a placeholder gets a warning."],
  ["It refuses mistakes", "Unknown fields and invalid links are rejected, with the reason."],
] as const;

export default function AgentsPage() {
  return (
    <>
      <PageIntro title="Ask your AI agent to sign for you.">Give your agent the AniSigMail skill, tell it your details, and it makes the signature.</PageIntro>
      <section className="band bg-signal">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="headline">Paste this into your agent.</h2>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed">It installs the skill and starts on your signature. There is nothing to clone or copy.</p>
          </div>
          <div className="min-w-0">
            <CopyPrompt text={AGENT_PROMPT} action="Copy for my agent" done="Paste it into your agent's chat." />
          </div>
        </div>
      </section>
      <section className="band bg-tint">
        <div className="wrap">
          <h2 className="headline">Or install it yourself.</h2>
          <p className="lead mb-12">Choose your agent to get its command. You need Node 22.20 or newer.</p>
          <AgentInstaller />
          <p className="mt-12">
            Using something else? The installer supports more than 70 agents.{" "}
            <a href={`${REPOSITORY}#ai-agent-skill`} className="font-semibold text-pen underline underline-offset-4">
              Read the full instructions
            </a>
          </p>
        </div>
      </section>
      <section className="band">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <h2 className="headline">Built to keep agents honest.</h2>
          <dl className="facts">
            {CHECKS.map(([name, text]) => (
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
