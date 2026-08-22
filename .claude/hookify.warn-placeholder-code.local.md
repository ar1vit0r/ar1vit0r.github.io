---
name: warn-placeholder-code
enabled: true
event: file
conditions:
  - field: file_path
    operator: regex_match
    pattern: \.(py|js|ts|tsx|jsx|go|rs|java|rb|sh)$
  - field: content
    operator: regex_match
    pattern: (rest of the code|implement later|to be implemented|left as an exercise|TODO:?\s*implement)
---

Placeholder code detected. Per CLAUDE.md: provide complete, executable code, no "implement later" stand-ins, unless explicitly requested.
