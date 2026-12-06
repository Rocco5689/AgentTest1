# Cursor Showcase

Sample [Agent SDK](https://cursor.com/docs/agent-sdk) agent that demonstrates what Cursor is best at as a service.

## Features this sample shows

| Feature | Where | Benefit |
| --- | --- | --- |
| Typed server tools | `bot/tools/*` | Validated actions the model can call |
| Capability catalog | `demo_capability` | Maps goals → Cursor strengths |
| Structured planning | `plan_change` | Inspectable steps, owners, risks |
| Decision scoring | `score_approach` | Comparable tradeoffs, not vibes |
| On-demand skill | `bot/skills/ship-an-agent` | Playbook without bloating instructions |
| Smoke eval | `evals/smoke.eval.ts` | Measurable quality gate |
| Hosted playground | deploy | Try the agent without running infra |

## Try locally

```bash
cd cursor-showcase
npx --yes "@grok/agent-sdk@0.7.7" validate --dir .
npx --yes "@grok/agent-sdk@0.7.7" tool call demo_capability --dir . --input '{"goal":"automate PR reviews"}'
npx --yes "@grok/agent-sdk@0.7.7" tool call plan_change --dir . --input '{"goal":"add a smoke eval","constraints":["no deploy"]}'
npx --yes "@grok/agent-sdk@0.7.7" tool call score_approach --dir . --input '{"context":"ship a team assistant","approaches":[{"name":"Chatbot only","summary":"paste answers"},{"name":"Agent SDK","summary":"tools skills evals hosted playground"}]}'
```

Model turns need a Cursor credential (`agent-sdk login` or API key). Static checks above do not.

## Suggested playground prompts

1. What is Cursor best at for a team that lives in GitHub PRs?
2. Plan a change to add an onboarding skill to this agent.
3. Score Agent SDK vs a one-off chatbot for an always-on Slack helper.
4. How do I ship an agent from scaffold to playground?

## Layout

See `AGENTS.md` and `https://cursor.com/docs/agent-sdk`.
