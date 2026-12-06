import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

type Step = {
  order: number;
  action: string;
  owner: "agent" | "human" | "ci";
  why: string;
};

function buildPlan(goal: string, constraints: string[]): {
  summary: string;
  steps: Step[];
  risks: string[];
  successCriteria: string[];
} {
  const lower = goal.toLowerCase();
  const steps: Step[] = [
    {
      order: 1,
      action: "Read the relevant files and existing patterns before editing.",
      owner: "agent",
      why: "Cursor agents stay consistent with the repo instead of inventing a parallel style.",
    },
    {
      order: 2,
      action: `Implement the smallest change that achieves: ${goal}`,
      owner: "agent",
      why: "Keeps the PR reviewable and reversible.",
    },
    {
      order: 3,
      action: "Run the project's lint/typecheck/tests that cover the change.",
      owner: "agent",
      why: "Verification before push is a core Cloud Agent / Agent SDK loop.",
    },
    {
      order: 4,
      action: "Open or update a PR with a clear summary of behavior change.",
      owner: "agent",
      why: "Cursor's strength is shipping work into review, not leaving it in chat.",
    },
    {
      order: 5,
      action: "Human reviews the PR diff and merges when ready.",
      owner: "human",
      why: "Agents accelerate work; humans keep approval authority.",
    },
  ];

  if (/agent|bot|sdk/.test(lower)) {
    steps.splice(2, 0, {
      order: 0,
      action: "Add or update tools, instructions, and a smoke eval for the agent behavior.",
      owner: "agent",
      why: "Agent SDK quality comes from instructions + tools + measurable evals.",
    });
  }

  const risks = [
    "Scope creep beyond the stated goal.",
    "Missing tests for the new path.",
  ];
  if (constraints.length > 0) {
    risks.push(`Constraints must be honored: ${constraints.join("; ")}`);
  }

  return {
    summary: `Cursor-style change plan for: ${goal}`,
    steps: steps
      .map((step, index) => ({ ...step, order: index + 1 }))
      .sort((a, b) => a.order - b.order),
    risks,
    successCriteria: [
      "Diff matches the goal and constraints.",
      "Checks that the agent ran are green.",
      "PR description states what changed and how to verify.",
    ],
  };
}

export default defineTool({
  description: prompt`
    Produce a structured Cursor-style change plan for an engineering goal.
    Use this to demonstrate how Cursor agents turn a request into
    inspectable steps, owners, risks, and success criteria — not a wall of prose.
  `,
  effect: "read",
  inputSchema: z.object({
    goal: z.string().min(3).describe("Engineering outcome to achieve."),
    constraints: z
      .array(z.string())
      .optional()
      .describe("Hard limits (stack, files, no deploy, etc.)."),
  }),
  async execute({ goal, constraints }) {
    return buildPlan(goal, constraints ?? []);
  },
});
