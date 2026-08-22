---
name: require-triage-before-subagent
enabled: true
event: all
tool_matcher: Agent
conditions:
  - field: transcript
    operator: not_contains
    pattern: skill":"task-complexity-triage
action: block
---

**Skipped task-complexity-triage before spawning a subagent.** `task-complexity-triage`'s own description names "spawning subagents" as one of the things it must gate, alongside plan mode and the heavy workflow chain (already covered by the sibling rules).

Invoke `task-complexity-triage` first. If it scores this task as genuinely needing a subagent (independent parallel work, context isolation), proceed with the Agent call.
