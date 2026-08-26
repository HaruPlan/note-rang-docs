---
title: Features at a Glance
description: A scannable list of what the Note Rang plugin API can do, organized by permission.
---

# Features at a Glance

This is a scannable list of **what this plugin API can do**. Each entry points to the permission it needs and the matching section of the [Authoring Guide](/en/plugin/authoring/). The canonical source for per-call arguments, return values, and error codes is [api-reference.json](/plugin/api-reference.json) (machine-readable; for a human-readable summary, see [API Reference](/en/plugin/api-reference)), and the canonical source for every manifest field is [manifest.schema.json](/plugin/manifest.schema.json) (human-readable summary: [Manifest Reference](/en/plugin/manifest)).

::: info Permission model, in brief
Low-risk permissions pass on **declaration alone**; sensitive permissions need **declaration + a local grant from the user**. `network:<domain>`, `embed:<domain>`, and `invoke:<target>` are sensitive permissions split per value, matched by prefix. Full rules: the "Permissions" section of the [Authoring Guide](/en/plugin/authoring/).
:::

## UI — Buttons, Menus, Status, Tray, Popups (permission `ui`)

| Feature | Call | In one line |
| --- | --- | --- |
| Toolbar button | `ui.addToolbarButton` | Adds a button to the note window toolbar that runs an action on click. |
| Context menu item | `ui.addMenuItem` | Adds a menu-only item to the note's right-click menu (conditionally shown via `when`; `payload.selectedText` is only filled in when `notes:read` is granted). Shown only for community/sideloaded plugins — built-ins are excluded because they'd duplicate the toolbar button. |
| Selection action | `ui.addSelectionAction` | Adds a button at the far end of the selection formatting bar that appears when you select text (mouse drag or keyboard selection alike) — can also run via a shortcut. The `match` condition isn't a regex but a closed vocabulary (character class, single-line, max length), evaluated locally inside the window. `payload.selectedText` is only filled in when `notes:read` is granted. |
| Status item | `ui.addStatusItem` · `ui.updateStatusItem` | Shows text or a count in the toolbar, updated live per window. |
| Menu bar tray item | `ui.addTrayItem` | Adds an item to the system tray (menu bar on macOS) that runs `run` on click (app-wide). |
| Toast | `ui.toast` | Shows a transient notification in the window. |
| List-pick popup | `ui.pickList` | A popup for picking one item from a list (supports per-item actions). |
| Single-line/form input popup | `ui.prompt` | A popup that collects a value through fields such as text or a toggle. |

Full contract: the "ui" section of the [Authoring Guide](/en/plugin/authoring/).

## Editor — Inline Patterns, Autocomplete, Embeds, Fonts, Insertion (permission `editor`; insertion needs `notes:write`)

| Feature | Call | In one line |
| --- | --- | --- |
| Inline pattern styling | `editor.registerInlinePattern` | Styles the span between delimiters as a semantic token. `mid` lets you express up to three segments (<code v-pre>{{label\|target}}</code>), and `action` picks the click behavior (open note, open in browser, or none). Given a `param`, it captures the value before `close` (the `#f36` in <code v-pre>{{text\|#f36}}</code>) and uses it as **that match's color** — one registration paints any hex value (3 or 6 digits) instead of needing a registration per color. Another pattern that falls entirely inside the span this pattern leaves on screen renders **nested** alongside it (a wikilink inside a color wrapper stays clickable while colored). |
| Autocomplete | `editor.registerCompletion` | Shows a candidate list on a trigger string. |
| Block embed | `editor.registerBlockEmbed` | Replaces a matching block with a rendered view. The actual rendering is separately gated by an `embed:<domain>` permission per final URL domain. |
| Read/write font size | `editor.getFontDelta` · `editor.setFontDelta` | Reads and adjusts the current window's font-size delta. |
| Insert text | `editor.insertText` | Inserts at the cursor (`mode:"cursor"`, replacing the selection if there is one) or overwrites the whole document (`mode:"replace"`). Writes note content, so it needs `notes:write`. |

Full contract: the "editor" section of the [Authoring Guide](/en/plugin/authoring/).

## Reading & Writing Notes (permission `notes:read` · `notes:all-read` · `notes:write`)

| Feature | Call | Permission | In one line |
| --- | --- | --- | --- |
| Read current note | `notes.current` | `notes:read` | Reads the content and metadata of the note in the current window. |
| List/read all notes | `notes.list` · `notes.read` | `notes:all-read` | Reads the title list and content of every note (a separate sensitive permission from reading the current note). |
| Write a note | `notes.write` | `notes:write` | Appends (non-destructive) or overwrites (destructive, saving a recovery snapshot before overwriting) any note. |
| Duplicate a note | `notes.duplicate` | `notes:write` | Duplicates the current note and opens it in a new window. |
| Reset note options | `notes.resetOptions` | `notes:write` | Resets this note's overrides (sidecar metadata) to the global defaults. |

Full contract: the "notes" and "Reading All Notes" sections of the [Authoring Guide](/en/plugin/authoring/).

## Settings & Events (permission `settings`)

| Feature | Call | In one line |
| --- | --- | --- |
| Read a setting value | `settings.get` · `settings.getAll` | Reads the value of a declared settings key (merged with its default). |
| Write a setting value | `settings.set` | Changes a value in this plugin's own settings. |
| Subscribe to lifecycle events | `events.on` | Subscribes to events such as `settings:changed` (no extra permission) and `note:*` (each named event needs `notes:read`). |

Declare settings-form fields with the manifest's `settings[]`, and they render as a card UI on the app's settings screen. Full contract: the "Settings Fields" and "events" sections of the [Authoring Guide](/en/plugin/authoring/).

::: warning A settings change always rebuilds the sandbox
Runtime state resets, and subscriptions and registrations are recreated from scratch. Open note windows, though, no longer reload along with it by default — toolbar items, CodeMirror extensions, and capabilities are reconciled in place, and `note:opened` is resent. For what gets reconciled versus what still reloads, see the "Rebuild" section of the [Authoring Guide](/en/plugin/authoring/).
:::

## Plugin-Private Storage (permission `storage`)

| Feature | Call | In one line |
| --- | --- | --- |
| Read/write/remove/list values | `storage.get` · `storage.set` · `storage.remove` · `storage.getAll` | A key-value store private to that plugin. Choose a lifetime with `scope`: `local` (disk, persistent) · `session` (host memory, until the app quits — survives a rebuild) · `window` (scoped to that window). |

Full contract: the "storage" section of the [Authoring Guide](/en/plugin/authoring/).

## Commands (permission `commands`)

| Feature | Call | In one line |
| --- | --- | --- |
| Buttonless command | `commands.register` | Registers an action that runs via a shortcut without taking up toolbar space. Conditionally enabled via `when`. |
| Cross-plugin invocation (experimental) | `commands.invoke` | Runs another plugin's command. The permission is `invoke:<pluginId>` per target. **experimental** — running it leaves a diagnostic warning, and the argument/return contract may change. |

Full contract: the "commands" and "Cross-Plugin Invocation" sections of the [Authoring Guide](/en/plugin/authoring/).

## Registering Capabilities — Theme, Background, Font, Window, Language Pack (requires `kind: "capability"`)

A capability plugin must declare `kind: "capability"` in its manifest. Each capability merges into one slot of the snapshot.

The "How it's provided" column also tells you **whether it's a call or a declaration** — each capability has a different supply path. Window controls support both (a manifest declaration is mirrored by the host into `window.register` through the same gate and registrar — the result is a union, so either way gives the same outcome), while language packs have no matching call at all: since it's data that needs no code execution, the core (Rust) scans the installed manifest directly and supplies it to each window (neither the plugin sandbox nor the host snapshot is in the path).

| Capability | How it's provided | Permission | In one line |
| --- | --- | --- | --- |
| Theme | call `theme.register` | `theme` | Registers a bundle of color tokens (last registration wins). |
| Background | call `background.register` | `background` | Registers a note background (first registration wins). |
| Font | call `font.register` | `font` | Registers a font (union). |
| Window control | call `window.register` · declaration `contributes.windowControls` | `window-control` | Declares window-control capabilities such as opacity, Always on Top, or show on all desktops (union). |
| Language pack | declaration `contributes.translations` (no matching call — consumed by the core) | `i18n` | Supplies a locale (code, display label, and string dictionary) (union; among packs sharing a code, the later one wins). |

Full contract: the "theme · background · font", "window", and "Language Packs" sections of the [Authoring Guide](/en/plugin/authoring/).

## Network (permission `network:<domain>`)

| Feature | Call | In one line |
| --- | --- | --- |
| Relay an https request | `network.fetch` | An https request the host sends on your behalf. The permission is matched exactly by declared domain as `network:<host>`, and SSRF defenses (private ranges, redirects, etc.) are owned by the backend. |

Full contract: the "Network" section of the [Authoring Guide](/en/plugin/authoring/).

## Opening a Browser (permission `browser:open`)

| Feature | Call | In one line |
| --- | --- | --- |
| Open a link | `browser.open` | Hands a URL to the system's default browser. Only the `http`, `https`, and `mailto` schemes pass (the backend rejects anything else). An inline pattern's `action: "open-url"` uses the same permission. |

Unlike `network:<domain>`, this isn't split per domain — the address being opened usually comes from note content, so it can't be enumerated at grant time. The scheme restriction is the defense.

## Clipboard (permission `clipboard`)

| Feature | Call | In one line |
| --- | --- | --- |
| Write to clipboard | `clipboard.write` | Writes text to the system clipboard. |

## Runtime (no permission needed)

| Feature | Call | In one line |
| --- | --- | --- |
| Close registration | `runtime.ready` | Signals that registration is done (the canonical signal that closes the registration window). |
| Runtime environment | `runtime.info` | Queries the runtime environment, such as the set of permissions granted to itself. |
| Diagnostic log | `runtime.log` | Leaves a diagnostic log entry that shows up under "Recent Errors." |
| Cleanup callback | `runtime.onDispose` | Registers a cleanup callback to run right before the plugin is torn down. |

Full contract: the "main.js — the `memo.*` API" section of the [Authoring Guide](/en/plugin/authoring/).

## Declarative Manifest Contributions

These are contributed through the manifest alone, with no call involved.

| Feature | Field | In one line |
| --- | --- | --- |
| Settings form | `settings[]` | Declares the settings fields rendered on the app's settings screen. |
| Declarative contributions | `contributes` | Registers contribution entries declaratively. |
| Supported OS | `platforms` | Restricts which OS this plugin runs on (optional). |

Full contract: the "Declarative Manifest Contributions" and "manifest.json" sections of the [Authoring Guide](/en/plugin/authoring/).
