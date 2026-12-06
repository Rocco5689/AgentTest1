---
description: Walk through scaffolding, validating, evaluating, and deploying a Cursor Agent SDK agent from an empty folder to a hosted playground.
---

# Ship an Agent (Cursor Agent SDK)

Use this skill when the user asks how to create, validate, or deploy an agent.

## Steps

1. **Scaffold**
   ```bash
   npx --yes "@grok/agent-sdk@0.7.7" init ./my-agent --json
   ```
2. **Shape**
   - Write `bot/instructions.md` (identity + when to use which tool).
   - Add one tool per file under `bot/tools/` with Zod `inputSchema` and `effect`.
   - Add a skill only for multi-step procedures.
   - Replace the smoke eval when you replace the demo tool.
3. **Validate (no model credential required for these)**
   ```bash
   npx --yes "@grok/agent-sdk@0.7.7" validate --dir ./my-agent
   npx --yes "@grok/agent-sdk@0.7.7" info --dir ./my-agent --json
   npx --yes "@grok/agent-sdk@0.7.7" tool call <tool> --dir ./my-agent --input '{...}'
   npx tsc --noEmit -p ./my-agent
   ```
4. **Commit and push** the agent directory on a branch.
5. **Deploy** with Cursor hosting (`agent-sdk deploy` locally, or Cloud Agent `deploy_agent` after user confirmation).
6. **Try** the returned `playgroundUrl`, then add channels (Slack / GitHub) only when needed.

## What to emphasize

- Instructions + tools + evals beat a giant prompt.
- Server tools own side effects; the model owns wording.
- Evals make quality measurable before you widen scope.
- Hosted deploy gives a playground without operating the runtime.

## Reply shape

Give the user the next command to run, then the expected outcome of that step. Do not dump the entire guide unless they ask for all steps at once.
