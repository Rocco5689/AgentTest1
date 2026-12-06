import { prompt } from "@grok/agent-sdk";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

type ApproachInput = {
  name: string;
  summary: string;
};

function scoreOne(approach: ApproachInput, context: string) {
  const text = `${approach.name} ${approach.summary} ${context}`.toLowerCase();
  let speed = 3;
  let risk = 3;
  let clarity = 3;

  if (/manual|from scratch|rewrite/.test(text)) {
    speed -= 1;
    risk += 1;
  }
  if (/agent|cursor|sdk|eval|tool|mcp/.test(text)) {
    speed += 1;
    clarity += 1;
  }
  if (/chat only|paste|copy.?paste|no test|no eval/.test(text)) {
    risk += 1;
    clarity -= 1;
  }
  if (/pr|ci|playground|hosted/.test(text)) {
    clarity += 1;
  }
  if (/big bang|entire|all at once/.test(text)) {
    risk += 1;
    speed -= 1;
  }

  const clamp = (n: number) => Math.max(1, Math.min(5, n));
  speed = clamp(speed);
  risk = clamp(risk);
  clarity = clamp(clarity);
  // Higher is better: invert risk for overall.
  const overall = Number(((speed + clarity + (6 - risk)) / 3).toFixed(2));

  return {
    name: approach.name,
    summary: approach.summary,
    scores: {
      speed,
      risk,
      clarity,
      overall,
      scale: "1-5; for risk, 5 means more risk",
    },
  };
}

export default defineTool({
  description: prompt`
    Score two or more approaches on speed, risk, and clarity.
    Use this to demonstrate Cursor's preference for structured,
    comparable decisions instead of vague recommendations.
  `,
  effect: "read",
  inputSchema: z.object({
    context: z
      .string()
      .describe("What decision is being made (product or engineering)."),
    approaches: z
      .array(
        z.object({
          name: z.string(),
          summary: z.string(),
        }),
      )
      .min(2)
      .max(5),
  }),
  async execute({ context, approaches }) {
    const scored = approaches.map((approach) => scoreOne(approach, context));
    scored.sort((a, b) => b.scores.overall - a.scores.overall);
    return {
      context,
      ranked: scored,
      recommendation: scored[0]?.name ?? null,
      note: "Heuristic demo scores for the showcase agent — replace with your own rubric in production.",
    };
  },
});
