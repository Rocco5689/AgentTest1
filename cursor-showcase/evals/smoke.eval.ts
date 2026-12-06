import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Maps a coding goal to Cursor capabilities via demo_capability.",
  async test(t) {
    await t.send(
      "What Cursor capability should I use to automate PR reviews in GitHub?",
    );
    t.succeeded();
    t.calledTool("demo_capability");
  },
});
