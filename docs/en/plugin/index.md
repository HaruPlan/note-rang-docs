---
title: Plugin Development Overview
description: What Note Rang plugins are, and which documents to read in what order.
---

# Plugin Development Overview

Note Rang plugins are small pieces of JavaScript that run in an isolated sandbox. Toolbar buttons, inline syntax, autocomplete, themes, and language packs all sit on the same structure. This chapter is the documentation entry point for **authoring** plugins. For the user-facing side — installing, granting permissions, managing them — see [Using Plugins](/en/guide/plugins).

## What a Plugin Is

A plugin is a single folder, holding at most three files.

| File | Role |
| --- | --- |
| `manifest.json` | Metadata, permission declarations, settings schema. The manifest is the contract. |
| `main.js` | The code that runs in the sandbox. The file name is whatever the manifest's `entry` points to (`main.js` by convention). |
| `README.md` | Optional. Rendered as Markdown in the app's "Settings › Plugins" detail screen. |

The code runs in an iframe without `allow-same-origin` (an opaque origin), so it can't touch the app's DOM, cookies, or files directly. To do anything, it has to send a structured request to the host through the `memo.*` API, and the host only executes it after checking, on every call, whether it's "declared in the manifest × granted by the user." Permissions come in two tiers — **low-risk** (passes on declaration alone) and **sensitive** (declaration + the user grants it on that device).

Themes, backgrounds, fonts, window options, and language packs are all plugins too. They're just a special form that declares `"kind": "capability"` in the manifest and requests the matching permission — installation, activation, and settings flow the same as any other plugin.

## What Order to Read In

There are three documentation entry points.

1. **[Features at a Glance](/en/plugin/features)** — a scannable list of what this API can do. Check here first whether what you want to build is possible.
2. **[Authoring Guide](/en/plugin/authoring/)** — the full human-readable explanation, running from folder structure through per-call contracts, pitfalls, and the security model. If you're handing this off to an AI agent, load the condensed version instead — **[Authoring for AI](/en/plugin/authoring-for-ai)** — as one chapter, in full, into context.
3. **[API Reference](/en/plugin/api-reference)** · **[Manifest Reference](/en/plugin/manifest)** — the canonical source for per-call arguments, return values, error codes, and every manifest field. If the three ever disagree, the reference wins (it's generated from code).

## Code to Copy and Start From — Examples

[Examples](/en/plugin/examples) are 11 minimal, complete plugins, each demonstrating one `memo.*` call. The app repository's guard tests verify every one of them on every commit, so this isn't "code that used to work" — it's code whose behavior is proven right now. The fastest way to start a new plugin is to copy an example folder wholesale.

## A Reference for Real Usage — Bundled Plugins

The app's 19 bundled plugins live at [`src/plugin/builtin/plugins`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins). Since Note Rang itself runs on these plugins, they're a good read for how various calls, settings, and permissions actually wire together in practice. For the user-facing explanation, see [Bundled Plugins](/en/guide/bundled-plugins).

::: warning Don't copy the bundled plugins
The bundled plugins mix in app-only wiring (platform gates, capability declarations), and none of them call `.catch()`, so failures are silent. **Copy examples for a skeleton to start from; read bundled plugins as a reference for how things are wired** — use each for its own purpose.
:::

## Tooling — the memo-plugin CLI

The app repository ships a CLI that scaffolds a skeleton without launching the app (`scaffold`), bundles types (`types`), runs headless to show registration results (`run`, `test`), and runs static checks (`validate`, `lint`). Full usage is at [memo-plugin CLI](/en/plugin/cli).

## References Are Generated from the App Repository

The API type definitions, manifest schema, and examples aren't hand-written docs — they're artifacts generated and maintained in the app repository. This site copies those files as-is and serves them statically.

| File | What it is |
| --- | --- |
| [api-reference.d.ts](/plugin/api-reference.d.ts) | Editor-autocomplete type declarations (every `memo.*` call) |
| [api-reference.json](/plugin/api-reference.json) | The machine-readable source of truth — per-call arguments, return values, permissions, error codes |
| [manifest.schema.json](/plugin/manifest.schema.json) | The manifest's JSON Schema |
| `/plugin/examples/…` | The raw example folders (`manifest.json`, `main.js`) |

Running `npm run sync` in the docs repository copies these files from the app repository's (`note-rang`) `docs/plugin/` back into `docs/public/plugin/`. The source path defaults to a sibling folder; point it elsewhere with an environment variable if you need to.

```bash
# Default: use the docs repo's sibling folder ../memo as the source
npm run sync

# Point at a specific source path
NOTE_RANG_SRC=/path/to/note-rang npm run sync
```

::: info Markdown body text isn't copied automatically
The script only moves generated artifacts (types, schema, example files). The documentation body (`.md`) is carried over by hand, adapted for this site — so this site's prose pages don't read word-for-word identical to the app repository's originals.
:::

## Document Map

| Document | What's in it | When to check it |
| --- | --- | --- |
| [Features at a Glance](/en/plugin/features) | Features and calls, listed by permission | To check first whether what you want to build is possible |
| [Authoring Guide](/en/plugin/authoring/) | Full folder structure, manifest, per-call contracts, and the security model | When you're actually writing code |
| [Authoring for AI](/en/plugin/authoring-for-ai) | A condensed minimal workflow plus common pitfalls | When you're handing this off to an AI agent |
| [Examples](/en/plugin/examples) | 11 minimal, complete plugins to copy and start from | When you're picking a skeleton |
| [Manifest Reference](/en/plugin/manifest) | Every manifest field | To check a field name or format |
| [API Reference](/en/plugin/api-reference) | The canonical source for per-call arguments, return values, and error codes | When a contract is unclear |
| [memo-plugin CLI](/en/plugin/cli) | `scaffold`, `types`, `run`, `test`, `validate`, `lint` | To build and check without the app |
| [Using Plugins](/en/guide/plugins) | Installing, granting permissions, developer mode (from the user's side) | When you're putting what you built into the real app |
