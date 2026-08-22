---
name: require-triage-before-heavy-workflow
enabled: true
event: all
tool_matcher: Skill
conditions:
  - field: skill
    operator: regex_match
    pattern: ^superpowers:(brainstorming|writing-plans|subagent-driven-development)$
  - field: transcript
    operator: not_contains
    pattern: skill":"task-complexity-triage
action: block
---

**Skipped task-complexity-triage.** You're invoking a heavy workflow skill (brainstorming, writing-plans, or subagent-driven-development) without running `task-complexity-triage` first, which its own description marks as the mandatory first step before this chain.

Two prior incidents ran this full chain on changes that turned out to be ~120-150 lines across 1-2 files with an already-established interface pattern (OpenJarvis, 2026-07-21; beira-rio-agente-wms Teams bot, 2026-07-27): work that should have been implemented directly.

Invoke `task-complexity-triage` first. If it concludes the task is genuinely large, proceed with this skill.
