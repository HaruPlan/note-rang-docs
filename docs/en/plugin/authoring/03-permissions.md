---
title: 'Permissions & Call Table'
description: 'The full table of low-risk and sensitive permissions, and the full call table with each memo.* call''s permission, scope, return value, and status.'
---

# Permissions & Call Table

## Permissions

Permissions fall into two tiers: **low-risk** (allowed by declaration alone) and **sensitive** (declaration + the user must grant it). A call for a permission not declared in the manifest is blocked by the gatekeeper.

The table below is generated from code (the permission vocabulary in `src/plugin/permissions.ts` + the approval-screen text in `src/settings/install-flow.ts` + the call mapping in `src/plugin/host.ts`) — there's no structural way for just the docs to go stale.

<!-- BEGIN GENERATED: permissions -->

| Permission          | Tier      | What it enables                                                                                                 | Calls it gates                                                                                                                                                                 |
| -------------------- | --------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `commands`         | Low-risk | Can add app commands                                                                                             | `commands.register`                                                                                                                                                           |
| `ui`               | Low-risk | Can add UI elements to the screen                                                                                | `ui.addToolbarButton` · `ui.addStatusItem` · `ui.updateStatusItem` · `ui.toast` · `ui.pickList` · `ui.prompt` · `ui.addMenuItem` · `ui.addSelectionAction` · `ui.addTrayItem` |
| `editor`           | Low-risk | Extends editor behavior (patterns, autocomplete)                                                                 | `editor.registerInlinePattern` · `editor.registerCompletion` · `editor.registerBlockEmbed` · `editor.getFontDelta` · `editor.setFontDelta` · `editor.registerWidget`†         |
| `settings`         | Low-risk | Can add plugin settings fields                                                                                   | `settings.get` · `settings.getAll` · `settings.set` · `events.on`                                                                                                             |
| `storage`          | Low-risk | Can store this plugin's own data on the device (can't read notes)                                                | `storage.get` · `storage.set` · `storage.remove` · `storage.getAll`                                                                                                           |
| `theme`            | Low-risk | Can define theme colors                                                                                          | `theme.register`                                                                                                                                                              |
| `background`       | Low-risk | Provides note background colors                                                                                  | `background.register`                                                                                                                                                         |
| `font`             | Low-risk | Provides font choices                                                                                            | `font.register`                                                                                                                                                               |
| `window-control`   | Low-risk | Provides note window options like transparency and always-on-top                                                 | `window.register`                                                                                                                                                              |
| `i18n`             | Low-risk | Provides UI text in another language                                                                             | —                                                                                                                                                                             |
| `notes:read`       | Sensitive | Can read the currently open note's content and the titles of all notes                                          | `notes.current`                                                                                                                                                               |
| `notes:all-read`   | Sensitive | Can read the title and content of every note, including hidden ones                                             | `notes.list` · `notes.read`                                                                                                                                                   |
| `notes:write`      | Sensitive | Can overwrite note content, including notes that aren't currently open (overwritten content can be restored from "Note Recovery") | `editor.insertText` · `notes.duplicate` · `notes.resetOptions` · `notes.write`                                                                                                |
| `vault:read`       | Sensitive | Can read files in the storage folder **(reserved)**                                                              | `vault.read`†                                                                                                                                                                 |
| `vault:write`      | Sensitive | Can write files to the storage folder **(reserved)**                                                             | `vault.write`†                                                                                                                                                                 |
| `clipboard`        | Sensitive | Can write to the clipboard                                                                                       | `clipboard.write` · `clipboard.read`†                                                                                                                                         |
| `windows`          | Sensitive | Can open a note window when a wikilink is clicked                                                                | `windows.open`†                                                                                                                                                               |
| `browser:open`     | Sensitive | Can open links in your system's default browser                                                                 | `browser.open`                                                                                                                                                                |
| `embed:<domain>`   | Sensitive | Only allows rendering block embeds from that domain (a render-time gate, not a call gate)                        | —                                                                                                                                                                             |
| `network:<domain>` | Sensitive | Only allows `network.fetch` to that host (the host sends the request on your behalf — declared and granted per URL host) | `network.fetch`                                                                                                                                                               |
| `invoke:<pluginId>` | Sensitive | Only allows running commands that plugin exposes via `commands.invoke` (declared and granted per target)         | `commands.invoke`                                                                                                                                                             |

† A reserved call with no execution path yet. A permission marked **(reserved)** has every one of its calls reserved, so approving it has no effect right now.

<!-- END GENERATED: permissions -->

> **(reserved)** means the permission model recognizes it, but the bridge call isn't wired up yet — declaring it now doesn't make the corresponding call work. At approval time, a reserved permission is recorded as "declared, but grant withheld," but **it isn't automatically granted the moment it goes live** (the user has to approve it again). So don't declare a permission you won't use yet — it only adds weight to the approval screen.

Sensitive permissions are surfaced through an approval prompt on install and update, and a permission the user turns off is respected. **The host always has final enforcement** (declared ∩ granted). You can check which permissions the user turned off with `memo.runtime.info().granted` — degrade gracefully instead of silently half-failing.

---

## Call Table (Complete)

Every `memo.*` call, with its permission, scope, return value, and status. **Scope "Window"** means the call is delegated to the note window of the click that produced it (see the "Window Context" section below), and **status "Reserved"** means only the name and permission exist — there's no execution path (calling it is rejected with `RESERVED_CALL`).

<!-- BEGIN GENERATED: calls -->

| Call                                | Permission          | Scope  | Return                                                           | Status                       |
| ----------------------------------- | ------------------- | ------ | ----------------------------------------------------------------- | ----------------------------- |
| `memo.editor.registerInlinePattern` | `editor`            | Global | `MemoRegistration`                                                | Active                        |
| `memo.editor.registerCompletion`    | `editor`            | Global | `MemoRegistration`                                                | Active                        |
| `memo.editor.registerBlockEmbed`    | `editor`            | Global | `MemoRegistration`                                                | Active                        |
| `memo.editor.getFontDelta`          | `editor`            | Window | `number \| null`                                                  | Active                        |
| `memo.editor.setFontDelta`          | `editor`            | Window | `number \| null`                                                  | Active                        |
| `memo.editor.insertText`            | `notes:write`       | Window | `null`                                                             | Active                        |
| `memo.editor.registerWidget`        | `editor`            | Global | —                                                                  | Reserved (not implemented)    |
| `memo.ui.addToolbarButton`          | `ui`                | Global | `null`                                                             | Active                        |
| `memo.ui.addStatusItem`             | `ui`                | Global | `null`                                                             | Active                        |
| `memo.ui.updateStatusItem`          | `ui`                | Window | `MemoStatusItem \| null`                                          | Active                        |
| `memo.ui.toast`                     | `ui`                | Window | `MemoToast \| null`                                               | Active                        |
| `memo.ui.pickList`                  | `ui`                | Window | `string \| MemoPickResult \| null`                                | Active                        |
| `memo.ui.prompt`                    | `ui`                | Window | `string \| Record<string, string \| number \| boolean> \| null`   | Active                        |
| `memo.ui.addMenuItem`               | `ui`                | Global | `MemoRegistration`                                                | Active                        |
| `memo.ui.addSelectionAction`        | `ui`                | Global | `MemoRegistration`                                                | Active                        |
| `memo.ui.addTrayItem`               | `ui`                | Global | `MemoRegistration`                                                | Active                        |
| `memo.settings.get`                 | `settings`          | Global | `unknown`                                                          | Active                        |
| `memo.settings.getAll`              | `settings`          | Global | `Record<string, unknown>`                                         | Active                        |
| `memo.settings.set`                 | `settings`          | Global | `null`                                                             | Active                        |
| `memo.events.on`                    | `settings`          | Global | `MemoRegistration`                                                | Active                        |
| `memo.commands.register`            | `commands`          | Global | `MemoRegistration`                                                | Active                        |
| `memo.commands.invoke`              | `invoke:<pluginId>` | Global | `null`                                                             | Active (experimental)         |
| `memo.storage.get`                  | `storage`           | Global | `unknown`                                                          | Active                        |
| `memo.storage.set`                  | `storage`           | Global | `null`                                                             | Active                        |
| `memo.storage.remove`               | `storage`           | Global | `null`                                                             | Active                        |
| `memo.storage.getAll`               | `storage`           | Global | `Record<string, unknown>`                                         | Active                        |
| `memo.notes.current`                | `notes:read`        | Window | `MemoCurrentNote \| null`                                         | Active                        |
| `memo.notes.duplicate`              | `notes:write`       | Window | `null`                                                             | Active                        |
| `memo.notes.resetOptions`           | `notes:write`       | Window | `null`                                                             | Active                        |
| `memo.notes.list`                   | `notes:all-read`    | Global | `MemoNoteSummary[]`                                                | Active                        |
| `memo.notes.read`                   | `notes:all-read`    | Global | `MemoNoteContent`                                                  | Active                        |
| `memo.notes.write`                  | `notes:write`       | Global | `null`                                                             | Active                        |
| `memo.clipboard.write`              | `clipboard`         | Window | `null`                                                             | Active                        |
| `memo.clipboard.read`               | `clipboard`         | Global | —                                                                  | Reserved (not implemented)    |
| `memo.theme.register`               | `theme`             | Global | `MemoRegistration`                                                | Active                        |
| `memo.background.register`          | `background`        | Global | `MemoRegistration`                                                | Active                        |
| `memo.font.register`                | `font`              | Global | `MemoRegistration`                                                | Active                        |
| `memo.window.register`              | `window-control`    | Global | `MemoRegistration`                                                | Active                        |
| `memo.i18n.locale`                  | — (no permission)   | Global | `string`                                                           | Active                        |
| `memo.runtime.ready`                | — (no permission)   | Global | `null`                                                             | Active                        |
| `memo.runtime.onDispose`            | — (no permission)   | Global | `null`                                                             | Active                        |
| `memo.runtime.info`                 | — (no permission)   | Global | `MemoRuntimeInfo`                                                  | Active                        |
| `memo.runtime.log`                  | — (no permission)   | Global | `null`                                                             | Active                        |
| `memo.network.fetch`                | `network:<domain>`  | Global | `MemoNetworkResponse`                                              | Active                        |
| `memo.vault.read`                   | `vault:read`        | Global | —                                                                  | Reserved (not implemented)    |
| `memo.vault.write`                  | `vault:write`       | Global | —                                                                  | Reserved (not implemented)    |
| `memo.browser.open`                 | `browser:open`      | Global | `null`                                                             | Active                        |
| `memo.windows.open`                 | `windows`           | Global | —                                                                  | Reserved (not implemented)    |

<!-- END GENERATED: calls -->
