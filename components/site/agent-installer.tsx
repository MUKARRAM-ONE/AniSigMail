"use client";

import { useId, useState } from "react";
import { AGENT_GROUPS, installCommand, type Agent } from "@/lib/web/site";
import { CopyPrompt } from "./copy-prompt";

export function AgentInstaller() {
  const group = useId();
  const [agent, setAgent] = useState<Agent>(AGENT_GROUPS[0].agents[0]);
  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
      <fieldset className="min-w-0">
        <legend className="sr-only">Your agent</legend>
        <div className="space-y-6">
          {AGENT_GROUPS.map(({ maker, agents }) => (
            <div key={maker} role="group" aria-label={maker}>
              <h3 className="mb-2 font-bold">{maker}</h3>
              <div className="flex flex-wrap gap-2">
                {agents.map((option) => (
                  <label key={option.id} className="tile flex cursor-pointer items-center bg-white px-4 py-2">
                    <input type="radio" name={group} value={option.id} checked={agent.id === option.id} onChange={() => setAgent(option)} className="sr-only" />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </fieldset>
      <div className="min-w-0">
        <CopyPrompt key={agent.id} text={installCommand(agent.id)} action="Copy command" done="Paste it into a terminal." />
        <p className="mt-5 text-soft">
          Installs the skill for {agent.label} in <code className="text-ink">{agent.folder}</code>.
        </p>
      </div>
    </div>
  );
}
