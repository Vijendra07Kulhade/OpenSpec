---
name: openspec-lld
description: Draft or review a low-level design (LLD) contract for an approved OpenSpec change. Use when the user requests an LLD or says "openspec lld" or "opsx lld".
allowed-tools: Bash(openspec:*)
license: MIT
compatibility: Requires openspec CLI.
metadata:
  author: openspec
  version: "1.0"
---

Draft or revise a low-level design (LLD) contract for an existing OpenSpec change.

**Store selection:** If the user names a store (a store is a standalone OpenSpec repo registered on this machine) or the work lives in one, run `openspec store list --json` to discover registered store ids, then pass `--store <id>` on the commands that read or write specs and changes (`new change`, `status`, `instructions`, `lifecycle actions`, `list`, `show`, `validate`, `archive`, `doctor`, `context`, `schemas`, `view`). Once selected, treat `--store <id>` as sticky for the rest of the workflow. Every unscoped example of those commands below is shorthand: before running it, append the flag. For example, run `openspec status --change "<name>" --json --store "<id>"`, not the unscoped form shown below. Other commands do not take the flag. Hints printed by commands already carry the flag; keep it on follow-ups. Without a store, commands act on the nearest local project. Use the paths returned by the CLI. Examples use `spec/` for new projects. In an existing `openspec/` project use that directory throughout. If both qualify, stop and preview `openspec consolidate`.

**Project check:** These steps expect a project that already uses OpenSpec. Before the first step that writes anything (`new change`, `archive`, `sync specs`, or authoring an artifact file), confirm the project has a root: run `openspec list --json` (with `--store <id>` when a store is selected). Read the JSON even if the command exits non-zero.

If an OpenSpec JSON error has `recovery: agent`, follow its `fix`, tell the user what you did, and retry the failed command. If recovery fails or requires permissions you don't have, stop and report the error. If `recovery: user`, stop and show the user the error and its fix.

If `root` is an object, continue. If `"root": null`, check the status before assuming the project is uninitialized. Commands such as `openspec new change` can create a root as a side effect.

If `"root": null` and a `status` error message starts with `Declared in` or `Invalid store declaration in` and names this project's `spec/config.yaml` or `openspec/config.yaml` (or `config.yml`), the project uses OpenSpec but its declared store cannot be resolved. Stop before writing and show the user that error's `message` and `fix`. Do not follow the branches below.

Otherwise, with no root, what happens next depends on how this workflow was reached:

- **Auto-selected**: you chose this workflow yourself, without the user naming OpenSpec, naming this skill, or invoking this skill by name. Stop using OpenSpec and answer the request normally, as you would with no OpenSpec installed. Do not ask them to set anything up and do not mention OpenSpec setup.
- **Explicit OpenSpec request**: the user named OpenSpec, named this skill, or invoked this skill by name. Stop before writing and ask how to proceed: set this project up (`openspec init`), target a store they already have (`--store <id>`), or continue without OpenSpec for this request. Wait for their answer.

In both branches, never create the root as a side effect: do not run `openspec init` until the user asks for it, do not hand-create `spec/` or `openspec/` files, and do not let a command create it.

Use the named change or one clearly identified in context. If unclear, show the active changes from `openspec list --json` and ask which to review.

Run `openspec status --change "<name>" --json`. Use `changeRoot` and `artifactPaths` to locate the change and read the approved specification, any proposal, design and existing LLD. If specification approval is unclear, ask before drafting.

Inspect the codebase, callers, tests and migrations. Match current naming, ORM/query conventions, error handling and folder boundaries. Write `lld-contract.md` in `changeRoot`, preserving unrelated content. Omit implementation bodies and boilerplate.

## Mode Selection

- **Greenfield** applies when no existing module, contract or table covers the capability and no existing integration is affected. Produce sections 4–5.
- **Brownfield** applies when the change modifies or interacts with existing code, APIs, events or tables, including a new module that depends on an existing contract. Complete all five sections.

## 1. Existing Contract Audit (Brownfield Only)

- **Current entry points and files** — Identify relevant modules, classes, handlers and jobs by path.
- **Current signatures and schema** — Summarize public interfaces, DTOs, event payloads, table columns and indexes. Link exact paths and line ranges where possible.
- **Blast radius** — Trace direct callers, API clients, background workers and downstream pipelines. Flag shared or external contracts that cannot break silently. Distinguish verified consumers from possible ones.
- **Implicit invariants and quirks** — Identify behaviors callers rely on, including ordering, soft deletes, null semantics, retries and caching. Cite supporting tests or code where available.

## 2. Current Contract Review — Pros and Cons (Brownfield Only)

Assess the current contract against the new requirement. Explain which strengths to preserve and which gaps create risk. Tie each point to concrete evidence, such as a query that no longer matches an index or a consumer that assumes a required field.

## 3. Change Strategy Options — Pros and Cons (Brownfield Only)

Compare two or three realistic options before detailing the delta. Consider extending in place, adding an adapter or versioned contract, introducing a shadow table, or making a targeted refactor.

For each option, summarize benefits, drawbacks and risks in a compact table or bullets. Rate blast radius and migration effort separately as Low, Medium or High. Recommend one option and explain why in one or two sentences.

## 4. Proposed Design Delta (Contracts Only)

Aim for about 150–250 lines total, keeping smaller changes concise. In Brownfield mode, show only changed contracts as diffs or focused deltas. In Greenfield mode, show the proposed contracts in full.

- **File and module plan** — Show a tree of exact repository-relative paths tagged `[NEW]`, `[MODIFY]` or `[DELETE]`. Give each file a one-line responsibility and dependency direction.
- **Type, class and interface signatures** — Use the repository's language for public interfaces, classes, methods, DTOs and error types. Include parameter and return types, optionality and async behavior where relevant. Omit bodies.
- **Data model and storage** — Include concrete DDL or a schema diff with tables, columns, types, nullability, defaults and constraints. Tie primary keys, composite indexes and partitioning or clustering keys to actual queries. Explain compatibility, migration and rollback, including any additive changes, dual writes, backfills or feature flags. If storage is unchanged, say why.
- **Invariants and failure modes** — Identify enforcement points, idempotency keys, transaction boundaries, concurrency and locking, timeouts, retries and dead-letter handling where applicable. Describe observable state and recovery after partial failure.

Cross-check the proposed paths, signatures, schema and failure behavior against each other and the approved specification. Keep DDL and signatures inside the LLD artifact.

## 5. Open Decisions and Human Review Gate

List up to three specific decisions requiring human input. For each, ask a focused question, compare options A and B and recommend one with a reason. If none remain, say so.

**HARD GATE** — Stop after delivering the LLD. Ask for explicit approval of the chosen option and contract delta, or of the proposed Greenfield contract. Do not generate task lists, create branches, modify source files or write migration files before approval. Spec approval alone does not approve the LLD. If edits are requested, revise the LLD and stop for review again. Proceed only with work the user authorizes.
