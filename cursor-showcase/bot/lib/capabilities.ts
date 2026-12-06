/** Catalog of what Cursor Agent SDK / Cloud Agents are best at. */

export type CapabilityId =
  | "repo_coding"
  | "tools_and_mcp"
  | "skills"
  | "evals"
  | "deployed_agents"
  | "cloud_agents"
  | "channels";

export type Capability = {
  id: CapabilityId;
  name: string;
  whatItIs: string;
  bestFor: string[];
  benefit: string;
  demoCue: string;
};

export const CAPABILITIES: readonly Capability[] = [
  {
    id: "repo_coding",
    name: "Repo-aware coding agents",
    whatItIs:
      "Agents that read, edit, test, and open PRs against a real codebase with full project context.",
    bestFor: [
      "implementing features from a ticket",
      "fixing bugs with tests",
      "refactors that must stay consistent with existing patterns",
    ],
    benefit:
      "Ships code in the user's repo instead of pasting snippets into chat.",
    demoCue: "Ask for a change plan on a concrete engineering goal.",
  },
  {
    id: "tools_and_mcp",
    name: "Typed tools + MCP",
    whatItIs:
      "Zod-typed server/agent tools and MCP connections so the model acts on real systems with validated inputs.",
    bestFor: [
      "calling internal APIs safely",
      "wiring GitHub, Slack, calendars, and other systems",
      "keeping side effects gated and auditable",
    ],
    benefit:
      "Turns the agent from a chatbot into an operator with clear contracts.",
    demoCue: "Name a workflow that needs a tool call, then map it here.",
  },
  {
    id: "skills",
    name: "On-demand skills",
    whatItIs:
      "SKILL.md procedures the model loads only when the task needs them, keeping the always-on prompt short.",
    bestFor: [
      "multi-step playbooks",
      "team-specific review rubrics",
      "deploy or triage workflows",
    ],
    benefit: "Scales expertise without stuffing every procedure into instructions.",
    demoCue: "Ask how to ship an agent from zero to playground.",
  },
  {
    id: "evals",
    name: "Evals and hillclimbing",
    whatItIs:
      "Filesystem evals that send fixture prompts and gate on tool use, reply shape, and success.",
    bestFor: [
      "smoke checks before deploy",
      "regressions when prompts change",
      "measuring quality over iterations",
    ],
    benefit: "Makes agent quality measurable instead of vibe-based.",
    demoCue: "Ask what a good smoke eval looks like for this demo.",
  },
  {
    id: "deployed_agents",
    name: "Hosted Agent SDK deployments",
    whatItIs:
      "Push a bot/ project to git and deploy to Cursor-managed hosting with a playground URL.",
    bestFor: [
      "always-on assistants",
      "shared team agents",
      "HTTP / Slack / GitHub surfaces",
    ],
    benefit: "Runs production agents without you operating the runtime.",
    demoCue: "Ask for the deploy path after the branch is pushed.",
  },
  {
    id: "cloud_agents",
    name: "Cloud Agents (coding VMs)",
    whatItIs:
      "Background agents that work in a remote environment: branch, implement, test, PR, and iterate on CI.",
    bestFor: [
      "long coding tasks",
      "parallel feature work",
      "CI fix loops on a PR",
    ],
    benefit:
      "Delegates end-to-end engineering work while you review the PR.",
    demoCue: "Contrast Cloud Agents with a small hosted Agent SDK bot.",
  },
  {
    id: "channels",
    name: "Channels where work already happens",
    whatItIs:
      "Playground, HTTP, Slack, Teams, GitHub, webhooks, and schedules as first-class agent surfaces.",
    bestFor: [
      "PR automation in GitHub",
      "standup or triage bots in Slack",
      "scheduled reports",
    ],
    benefit: "Meets the team in existing tools instead of a new inbox.",
    demoCue: "Pick a channel and describe the trigger + outcome.",
  },
] as const;

export function findCapabilities(goal: string): Capability[] {
  const g = goal.toLowerCase();
  const scored = CAPABILITIES.map((cap) => {
    let score = 0;
    const hay = `${cap.name} ${cap.whatItIs} ${cap.bestFor.join(" ")} ${cap.benefit}`.toLowerCase();
    for (const token of g.split(/[^a-z0-9]+/).filter((t) => t.length > 2)) {
      if (hay.includes(token)) score += 1;
    }
    // Lightweight keyword boosts for common intents.
    if (/pr|pull request|review|github/.test(g) && (cap.id === "channels" || cap.id === "repo_coding")) {
      score += 3;
    }
    if (/eval|test|quality|regress/.test(g) && cap.id === "evals") score += 3;
    if (/skill|playbook|procedure|runbook/.test(g) && cap.id === "skills") score += 3;
    if (/mcp|api|tool|integrat/.test(g) && cap.id === "tools_and_mcp") score += 3;
    if (/deploy|host|playground|always.?on/.test(g) && cap.id === "deployed_agents") {
      score += 3;
    }
    if (/cloud|vm|background|implement|feature|bug/.test(g) && (cap.id === "cloud_agents" || cap.id === "repo_coding")) {
      score += 2;
    }
    if (/slack|teams|schedule|webhook|channel/.test(g) && cap.id === "channels") {
      score += 3;
    }
    return { cap, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matches = scored.filter((s) => s.score > 0).map((s) => s.cap);
  return matches.length > 0 ? matches.slice(0, 3) : [...CAPABILITIES].slice(0, 3);
}
