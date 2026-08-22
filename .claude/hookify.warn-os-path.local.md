---
name: warn-os-path
enabled: true
event: file
conditions:
  - field: file_path
    operator: ends_with
    pattern: .py
  - field: content
    operator: contains
    pattern: os.path.
---

`os.path` used in new Python code. Per CLAUDE.md style rule: prefer `pathlib` unless there's a specific reason `os.path` is needed here.
