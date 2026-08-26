---
title: "Contributing Guide"
description: "A contributor overview of the Note Rang development environment, required quality gates, commit/build/release conventions, and overall app architecture."
---

# Contributing Guide

> The canonical version of this page is [CONTRIBUTING.md](https://github.com/HaruPlan/note-rang/blob/main/CONTRIBUTING.md) in the app repository — it's updated together with the code.
> What's here is a copy carried over for the docs site, so fix the app repository first if something needs correcting.

A floating markdown note-taking app (macOS, Windows; Tauri v2 + CodeMirror 6). For detailed
code conventions, see [docs/contributing/style.md](/en/contributing/style).

## Development Environment

- Node 24+ (Active LTS), Rust stable, and each OS's native Tauri build tools (Xcode, or the Microsoft C++ Build Tools).
- Install: `npm install` (frontend + Tauri CLI). Rust dependencies are fetched on the first build.
- Run: `npm run tauri dev`.

## Quality Gates (Required)

Every change must pass the checks below. A pre-commit hook (`lint-staged`) auto-applies
some of them, and CI enforces all of them.

| Area     | Command                                                                                                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Frontend | `npm run check` (format · lint · knip · test)                                                                                                                                                                             |
| E2E      | `npm run test:e2e` (Playwright WebKit)                                                                                                                                                                                    |
| Rust     | `cargo fmt --manifest-path src-tauri/Cargo.toml --check`, `cargo clippy --manifest-path src-tauri/Cargo.toml --all-targets -- -D warnings`, `cargo test --manifest-path src-tauri/Cargo.toml`, `cargo machete src-tauri` |

- **Tests**: every feature merges together with **regression/guard tests**. Tests pin down
  the intended behavior so that a later change that breaks the feature fails immediately.
- **No unused code**: zero dead code and zero unused files/dependencies (knip, cargo-machete, clippy).
- **Function doc comments**: every function states its role and purpose (what it does and why).
- **GUI behavior** (transparency, always-on-top, IME, embeds) can't be unit tested, so
  verify it with a manual checklist/screenshots.

## Commits

- One commit = one logical change. Write messages in the imperative present tense (`add tray menu routing`).
- Don't merge code whose gates aren't green.

## Build / Release

```bash
npm run tauri build                 # .app + .dmg in src-tauri/target/release/bundle/
```

Releases ship via a Homebrew tap. Pushing a `v*` tag runs the
[release workflow](https://github.com/HaruPlan/note-rang/blob/main/.github/workflows/release.yml),
which builds a universal DMG and updater artifacts and uploads them to a release draft. For
the procedure and key management, see the [release guide](/en/contributing/release).

## Architecture

- **One note = one WebviewWindow** (borderless, transparent). `?note=<id>` mounts a note
  window, and `?panel=1` mounts the note list & search panel (`src/main.ts`).
- **Rust (`src-tauri/src/`)** is the single source of truth. It owns note CRUD, atomic
  file I/O, sidecar/settings, display placement, search, the tray, global shortcuts, and
  autostart; the frontend accesses it only through the `src/shared/tauri.ts` IPC wrapper.
- **The frontend (`src/`)** is TypeScript + CodeMirror 6. It's split into `note/` (editor,
  toolbar, window), `panel/`, `theme/`, `plugin/` (sandbox, bridge, permissions, editor API),
  and `shared/`.
- **Plugin security** consists of an isolated realm (iframe `sandbox=allow-scripts`) plus a
  bridge plus a manifest-declared permission gate. Low-risk permissions (ui/editor/commands/settings)
  are allowed on declaration alone; sensitive ones (notes/vault/network/clipboard/windows/`embed:<domain>`)
  require both declaration and a local grant.
- **How a setting change reaches an open window** branches three ways depending on what
  changed — a local apply where the window just re-reads the value, an in-place reconcile
  after the central host rebuilds, or a reload. For the decision rules, where the whitelists
  live, and the checklist for adding a new settings key or surface, see
  [docs/contributing/architecture.md](/en/contributing/architecture).

## Data Layout

```
<vault>/  (defaults to ~/Documents/note-rang, changeable in settings)
  notes/<uuid>.md        # body (plain markdown)
  notes/<uuid>.json      # per-note metadata (window position, overrides, hidden, etc.; atomic writes)
  .memo/shared-settings.json   # synced settings (theme, defaults)
```

Device-specific settings (vault path, autostart, global shortcuts, plugin permission grants)
live separately in the app data directory (`~/Library/Application Support/com.haruplan.note-rang/`).
This avoids a cycle in the vault path and keeps synced permission values untrusted.
