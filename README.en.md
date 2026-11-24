# Memorizer Framework

[日本語](README.md) · Created by **Sasaki (佐々木)** / [sasa-sasa-ki](https://github.com/sasa-sasa-ki).

A Markdown-first, Git-backed continuity framework for AI-assisted development. Preserve goals, verified progress, decisions and safe next actions across chats without relying on model memory or a dedicated server.

See the [Japanese README](README.md) for the complete guide.

1. Create your own private repository from this template.
2. Customize the charter and profile; replace the fictional sample.
3. Connect GitHub to ChatGPT where supported, and ask it to read AGENTS.md, VERSION, the charter and your target session from main.
4. Update the same session at meaningful checkpoints. Use Codex, Git or GitHub's editor to commit when the chat connector is read-only.
5. In a new chat, give the exact session path and reconcile current repository state before resuming.

Based on the author's everyday AI-assisted development workflow: keep the canonical source separate from chat history, use ChatGPT for planning and Codex or local tools for execution, record meaningful checkpoints, and reconcile real repository state before resuming. See [daily workflow (Japanese)](docs/daily-workflow.md).

An optional [skills-only plugin example](examples/skills-only-plugin/) packages instructions, not GitHub access or write permissions. See the [packaging guide](docs/skills-only-plugin.md).

Optional commands (Node.js 22+, no external dependencies): `npm test`, `npm run verify`, `npm run sessions`, `npm run context -- 2026-01-01--example-notes`.

See [contributing](CONTRIBUTING.md), [changelog](CHANGELOG.md), and [release checklist](docs/release-checklist.md).

Keep live personal records in a separate private repository. MIT licensed; not an official OpenAI or GitHub product.
