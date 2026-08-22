---
name: warn-em-dash
enabled: true
event: file
conditions:
  - field: content
    operator: contains
    pattern: —
action: warn
---

Em dash detected. Per CLAUDE.md style rule: use "." "," or ":" instead.
