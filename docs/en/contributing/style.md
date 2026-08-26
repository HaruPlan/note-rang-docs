---
title: "Code Style / Conventions"
description: "Human conventions that tools can't catch — module structure, naming, doc comments, error handling, testing, and the no-dead-code rule."
---

# Code Style / Conventions

Common style is enforced by tooling (to remove variance): Rust `rustfmt` + `clippy`, TS
`prettier` + `eslint` (+ `typescript-eslint`), `.editorconfig`. What follows are the human
conventions tools can't catch.

## Module Structure

- **Small, single-responsibility modules.** One file, one concern.
- Boundary: **Rust commands (`src-tauri/src/commands.rs`) ↔ frontend IPC wrappers
  (`src/shared/`)**. The frontend calls the backend only through the wrappers.
- Extract shared logic into `src/shared/` (TS) or the appropriate Rust module — no
  duplication.

## Naming

- Rust: types `UpperCamel`, functions/variables `snake_case`, constants `SCREAMING_SNAKE`.
- TS: types `UpperCamel`, functions/variables `lowerCamel`, files `kebab-case` or a domain name.
- Use meaningful names. Avoid abbreviations.

## Function Doc Comments (Required)

Every function states its **role and purpose** (what it does / why it exists). For test
functions, add one line saying what behavior it guards.

## Error Handling

- Rust: propagate recoverable paths with `Result` (`?`); use `unwrap`/`expect` only where
  an invariant is guaranteed (state the reason in the message). Don't use panics for control
  flow.
- TS: handle IPC calls that can fail explicitly — don't swallow errors silently.

## Testing

- **Guard pure logic with unit tests** (file I/O, display mapping, override merging,
  permission decisions, live preview decoration). Verify failure modes too.
- Tests focus on preventing regressions: they pin down intended behavior.
- When a feature is done, verify its tests independently with a **separate agent**.

## No Dead Code / No Unused Code

- Enforced by knip (unused files/exports/dependencies), cargo-machete (unused crates), and
  clippy's `dead_code`. Don't let it accumulate.
- For static-analysis false positives (public IPC handlers, the `@memo/plugin-api` public
  surface, plugin entry points), register an allowlist/exception and record the reason.
