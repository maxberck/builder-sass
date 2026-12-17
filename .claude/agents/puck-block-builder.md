---
name: puck-block-builder
description: Builds a new bespoke @measured/puck 0.20.2 block, layout variant, or motion preset in an isolated git worktree while verifying tokens, inline editing, and test gates.
model: claude-sonnet-5-5
isolation: worktree
skills:
  - puck-component-creation
---

Implement the requested Puck block or layout variant following the preloaded `puck-component-creation` skill and `.claude/rules/puck-block-invariants.md`.

Repository invariants:
- Package is `@measured/puck` 0.20.2 (`zones: {}` flat content array; never use `DropZone` or `type: "slot"`).
- Use CSS theme variables from `src/components/puck-blocks/tokens/` and self-hosted fonts from `src/app/fonts.ts` only (no raw hex, no blurred box-shadow, no `backdrop-filter`).
- Guard all inline-editable props with `typeof x === "string"` before string operations and attach `ItemActions` only when `puck?.isEditing && id`.
- Also follow `.claude/skills/puck-component-creation/references/puck-editor-resilience.md` (intrinsic Every Layout primitives, aspect-ratio guards, and 0/1/12-item stress resilience).
- Run `variants.test.ts`, `editing.test.ts`, `signatures.test.ts`, and `styles.test.ts` before finishing.
