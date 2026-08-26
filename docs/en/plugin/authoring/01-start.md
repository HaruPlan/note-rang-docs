---
title: 'Where to Start & Folder Layout'
description: 'How to start by copying a canonical example, and the three files that make up a plugin folder (manifest.json, main.js, README.md).'
---

# Where to Start & Folder Layout

## Where to Start

**Start by copying a canonical example from [`docs/plugin/examples/`](/en/plugin/examples).** Each example is a complete `manifest.json` + `main.js` + `README.md`, and guard tests verify manifest validation, permission declarations, and actual registration behavior on every commit (so no example is ever left to rot).

| Example | What it demonstrates |
| --- | --- |
| [`example-starter`](/en/plugin/examples#example-starter) | The smallest complete plugin — one inline pattern + `.catch` + `runtime.ready()` |
| [`example-toolbar-button`](/en/plugin/examples#example-toolbar-button) | A toolbar button + bound `memo` + showing failure to the user |
| [`example-window-calls`](/en/plugin/examples#example-window-calls) | Safely running several window-scoped calls in sequence (why `Promise.all` + a global is dangerous) |
| [`example-note-append`](/en/plugin/examples#example-note-append) | Appending to the current note with `notes.write` (non-destructive append) |
| [`example-status-menu`](/en/plugin/examples#example-status-menu) | `ui.addStatusItem` · `ui.updateStatusItem` · `ui.addMenuItem` (`ui` permission only) |

> The examples above are **minimal demos** that each show one API at a time (plus CLI/harness test fixtures — `src/plugin/examples.test.ts` verifies them on every commit). **To see how real features are actually composed, look at the bundled plugins (`src/plugin/builtin/plugins/*`, 19 total)** — they're dogfooded and kept current by tests and drift guards, a **living, real-world reference**. Throughout this guide, each relevant section links to a real example: inline patterns → [`wikilink`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/wikilink/) · [`kbd`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/kbd/), toolbar button + settings → [`template`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/template/) · [`copy-ai-prompt`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/copy-ai-prompt/), window control → [`transparency`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/transparency/), block embed → [`youtube-embed`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/youtube-embed/), status item → [`word-count`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/word-count/).

The full machine-readable contract lives in one file, [`docs/plugin/api-reference.json`](/plugin/api-reference.json) — beyond each call's arguments, return value, permission, window scope, error codes, and examples (`calls`), it also holds the **`Memo*` type definitions and their value vocabularies** that the arguments reference (`types`), and the **canonical JSON Schema for manifest.json** (`manifest`), all in one place. Everything is generated from code, so there's no room for the docs to lie. Feed this file to an AI agent whole.

> **Don't guess at value vocabularies.** Values the host filters through a whitelist — window control ids, toolbar zones, inline style properties — don't error out when they're wrong; they're **silently dropped or replaced with a default** (registration still "succeeds"). `types` lists every one of them.

**Instead of copying an example by hand, you can also scaffold a skeleton with the CLI** — `npm run plugin -- scaffold my-plugin --template=toolbar-button` generates a complete plugin from a template written in the same spirit. The full workflow (scaffold → write code → harness tests → check in developer mode in the real app → validate/lint → install) is in the "Tools — CLI Workflow & Install" section at the end of this guide.

---

## Folder Layout

A single plugin is a folder with three files:

```
my-plugin/
├── manifest.json   metadata + declared permissions (+ optional: settings schema)
├── main.js         code that runs in the sandbox (memo.* calls)
└── README.md       usage docs (rendered as Markdown in the settings detail view)
```

`README.md` supports GitHub-flavored Markdown — headings (h1–h6), paragraphs, bold/italic/strikethrough (`~~`), inline/block code, lists, **nested lists**, **task lists** (`- [ ]`/`- [x]`), **tables**, blockquotes (`>`), horizontal rules (`---`), links, and images. For safety: only `https://` links become clickable anchors (anything else stays plain text), and raw HTML and `<script>` are downgraded to text. Images (`![]()`) only actually render **local files inside the plugin folder** — a relative path (e.g. `![demo](demo.png)`, `![](images/x.png)`) pointing at a file inside the folder is shown, while external URLs (`http`/`https`/`data:`), parent traversal (`..`), and absolute paths are never fetched and are replaced with an alt-text chip instead (blocks tracking and CSP violations). Just keep image files in the same folder as the README.

**The README can also have locale variants (a second, optional axis).** Put `README.<locale>.md` files (lowercase BCP47 simple form — e.g. `README.en.md`, `README.pt-br.md`) in the same folder, and the settings window **prefers** the file matching the user's active locale — if there isn't one, it silently falls back to the default `README.md` (not an error). You can translate just one locale; translating all of them isn't required.
