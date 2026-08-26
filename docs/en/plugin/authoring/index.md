---
title: 'Authoring Guide'
description: 'Chapter index for the Note Rang plugin authoring guide — covers the manifest, permissions, the memo.* API, and the CLI workflow in order.'
---

# Authoring Guide

Note Rang's features are extended through **plugins that run in an isolated sandbox**. Plugins can't touch the raw DOM, CSS, or network directly — they can only extend the app through the host-validated **structured API (`memo.*`)**. Permissions are declared in the manifest, and sensitive permissions only take effect once the user approves them on that device.

This document is a reference for third-party plugin authors. **If you're building a plugin with an AI agent**, read
[`docs/plugin/authoring-for-ai.md`](/en/plugin/authoring-for-ai) first (a condensed workflow plus common pitfalls) —
it's a short, condensed version of the closed loop for building and checking without the app.

## Chapters

1. **[Where to Start & Folder Layout](/en/plugin/authoring/01-start)** — how to start by copying a canonical example, and the three files that make up a plugin folder (manifest.json, main.js, README.md).
2. **[manifest.json](/en/plugin/authoring/02-manifest)** — the manifest's required and optional fields, self-localization (nls), supported OS (platforms), and the settings schema (settings[]).
3. **[Permissions & Call Table](/en/plugin/authoring/03-permissions)** — the full table of low-risk and sensitive permissions, and the full call table with each memo.* call's permission, scope, return value, and status.
4. **[main.js — memo.* API](/en/plugin/authoring/04-api-basics)** — argument conventions, closing registration (memo.runtime.ready()), and the .catch rule that keeps failures from failing silently — the basics of the memo.* API.
5. **[editor · ui](/en/plugin/authoring/05-editor-ui)** — inline patterns, autocomplete, and block embeds (editor), and how to register toolbar buttons, toasts, lists, prompts, and status items (ui).
6. **[Menus, Selection Actions & Window Context](/en/plugin/authoring/06-menus-window)** — editor context menus, selection actions, tray items, and why window-scoped calls need the onClick(memo) argument.
7. **[notes · network · Capabilities](/en/plugin/authoring/07-notes-network)** — reading and writing notes, the clipboard, network requests the host sends on your behalf, and registering theme, background, font, and window-control capabilities.
8. **[events · commands · storage](/en/plugin/authoring/08-events-storage)** — subscribing to lifecycle events, buttonless commands and cross-plugin calls, plugin-only storage, cleanup (onDispose), and conditional commands (when).
9. **[contributes, Inline Patterns & Security](/en/plugin/authoring/09-contributes-patterns)** — manifest-only registration with no JS (contributes, language packs), the shape, click behavior, and styling of inline patterns, and what the sandbox blocks.
10. **[Tools — CLI Workflow & Install](/en/plugin/authoring/10-tools-install)** — the memo-plugin CLI workflow from scaffold → types → harness → developer mode → validate/lint → install.

## See Also

- [Features at a Glance](/en/plugin/features) — a summary of what plugins can extend
- [Authoring for AI](/en/plugin/authoring-for-ai) — a condensed workflow plus common pitfalls
- [Examples](/en/plugin/examples) — canonical examples you can copy and start from
- [Manifest Reference](/en/plugin/manifest) · [API Reference](/en/plugin/api-reference) · [memo-plugin CLI](/en/plugin/cli)
