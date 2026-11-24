# Workflow reference

Session path: memory/sessions/YYYY-MM-DD--slug.md (stable start date and ID).

Required frontmatter:
```yaml
---
schema: memorizer.session/v1
id: YYYY-MM-DD--slug
project: none
date: YYYY-MM-DD
updated: YYYY-MM-DD
status: active
---
```

Replace placeholders. project may be an existing project ID. status: active, resumable, complete or superseded.

Required H2 headings: goal, currentFocus, confirmed, unresolved, resumeState, nextSafeAction, checkpoints.

Other destinations: profile/current.md for user-approved durable preferences; projects/<id>/project.md for current project state; memory/inbox/ for unconfirmed notes; memory/decisions/ for adopted decisions. Read the repo's current charter and templates before modifying.

Example prompts: "Resume the session for the note search project"; "Checkpoint this session before I switch chats"; "Prepare a handoff for Codex." If permissions are missing, give the user the proposed Markdown and path, not a claim of successful storage.
