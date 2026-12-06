import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { findCapabilities } from "../lib/capabilities.js";

export default defineTool({
  description: prompt`
    Map a user goal to the Cursor capabilities that fit best.
    Use this when someone asks what Cursor is good for, which
    feature to use, or how this sample agent relates to a use case.
  `,
  effect: "read",
  inputSchema: z.object({
    goal: z
      .string()
      .min(3)
      .describe("What the user wants to accomplish, in plain language."),
  }),
  async execute({ goal }) {
    const matches = findCapabilities(goal);
    return {
      goal,
      matches: matches.map((cap) => ({
        id: cap.id,
        name: cap.name,
        whatItIs: cap.whatItIs,
        benefit: cap.benefit,
        bestFor: cap.bestFor,
        tryNext: cap.demoCue,
      })),
      howToDemo: [
        "Call plan_change with a concrete engineering goal to show structured coding plans.",
        "Call score_approach with two options to show measurable tradeoffs.",
        "Load the ship-an-agent skill when they ask how to go from scaffold to playground.",
      ],
    };
  },
});
