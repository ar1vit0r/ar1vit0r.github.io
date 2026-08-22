---
name: require-triage-before-plan-mode
enabled: true
event: all
tool_matcher: EnterPlanMode
conditions:
  - field: transcript
    operator: not_contains
    pattern: skill":"task-complexity-triage
action: block
---

**Skipped task-complexity-triage before entering plan mode.** `task-complexity-triage`'s own description names plan mode as one of the things it must gate. Run it first to confirm this task actually warrants a formal plan.
