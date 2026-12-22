export const REPOSITORY = "https://github.com/MUKARRAM-ONE/AniSigMail";

export const PAGES = [
  { href: "/animations", label: "Animations" },
  { href: "/layouts", label: "Layouts" },
  { href: "/hd", label: "Make it HD" },
  { href: "/agents", label: "AI agents" },
  { href: "/help", label: "Help" },
] as const;

const SKILL = "npx skills add MUKARRAM-ONE/AniSigMail --skill animated-signature -g";
export const AGENT_PROMPT = `Install the skill with: ${SKILL} -y
Then use it to make my animated email signature.`;

export const AGENT_GROUPS = [
  { maker: "Claude", agents: [{ id: "claude-code", label: "Claude Code", folder: "~/.claude/skills" }] },
  { maker: "OpenAI", agents: [{ id: "codex", label: "Codex", folder: "~/.agents/skills" }] },
  {
    maker: "Google",
    agents: [
      { id: "antigravity", label: "Antigravity", folder: "~/.gemini/config/skills" },
      { id: "antigravity-cli", label: "Antigravity CLI (agy)", folder: "~/.agents/skills" },
      { id: "gemini-cli", label: "Gemini CLI", folder: "~/.agents/skills" },
    ],
  },
  {
    maker: "Editors and others",
    agents: [
      { id: "cursor", label: "Cursor", folder: "~/.agents/skills" },
      { id: "github-copilot", label: "GitHub Copilot", folder: "~/.agents/skills" },
      { id: "opencode", label: "OpenCode", folder: "~/.agents/skills" },
    ],
  },
] as const;
export type Agent = (typeof AGENT_GROUPS)[number]["agents"][number];
export const installCommand = (agent: string) => `${SKILL} -a ${agent}`;
