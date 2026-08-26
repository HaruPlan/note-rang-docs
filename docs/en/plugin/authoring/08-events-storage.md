---
title: 'events · commands · storage'
description: 'Covers subscribing to lifecycle events, buttonless commands and cross-plugin calls, plugin-only storage, cleanup with onDispose, and conditional commands with when.'
---

# events · commands · storage

## events (`settings`) — lifecycle subscriptions

```js
memo.events.on({
  name: "note:saved", // A closed enum — a name outside the list is rejected with INVALID_ARGS
  // The first argument is **the memo bound to the window where the event fired** (the same contract as onClick).
  // The second argument is the payload — no event ever carries the note's body.
  handler: function (memo, e) {
    memo.ui.toast({ title: "Saved", message: e.path }).catch(function () {});
  },
});
```

| Name                | When                                                              | Extra permission |
| ------------------- | ------------------------------------------------------------------ | ----------------- |
| `note:opened`        | When this window's plugin snapshot attaches and becomes observable | `notes:read`      |
| `note:saved`         | After the body is **actually written to the file**                 | `notes:read`      |
| `note:focused`       | When the window gains focus                                        | `notes:read`      |
| `note:blurred`       | When the window loses focus                                        | `notes:read`      |
| `note:closed`        | When the window closes (not fired on a rebuild reload)             | `notes:read`      |
| `settings:changed`   | When one of this plugin's own setting values is saved               | none               |

`events.on`'s baseline permission is `settings` (low risk), and `note:*` events additionally require `notes:read`
(sensitive) on top of that — so a plugin that only wants to hear about its own setting changes doesn't have to ask
for note-read approval.

- **There's no way to unsubscribe (`off`).** The sandbox is torn down and rebuilt whole on every settings-change
  rebuild, and every subscription is created fresh at that point too — there's nothing left to unsubscribe from. If
  you want to ignore an event conditionally, filter for it inside the handler.
- **There's no per-keystroke text-change event, and there never will be.** Don't guess at a name that isn't in the
  list above.
- `settings:changed` carries `key`, `oldValue`, `newValue`, and `origin` (`"form"` = the user, `"plugin"` = your own
  code). **You also get an event for a value your own code writes** — writing again from the handler creates an
  infinite loop, so filter on `origin`. Use `newValue`: when the change came from the form, `settings.get` can still
  return the old value until the rebuild that follows.

> This event is **only a notification — it doesn't replace the rebuild.** A settings change still triggers a full
> rebuild; `settings:changed` is a signal that gives you a moment to clean up before that happens. What a rebuild
> does to a note window is covered right below.

### Rebuild — what an author can expect

Saving a setting value, toggling a plugin, installing one, removing one — all of it converges on a **central host
rebuild**. A rebuild disposes every sandbox and runs them all again from scratch — plugin runtime state always
resets to its initial value, and registrations and subscriptions are all created fresh at that point too (which is
why there's no `events.off`). `memo.storage`'s `local` and `session` scopes survive a rebuild (see the table in the
storage section).

**By default, an open note window is no longer reloaded along with the rebuild.** The window diffs the new snapshot
against the old one and patches only the surfaces that changed, in place:

- Toolbar buttons, status items, commands, context-menu entries (patched incrementally, per key)
- CM extensions — inline patterns, autocomplete, block embeds, selection actions, and plugin CSS
- Capabilities — theme, background, font, window controls
- User settings — color overrides, default font size, font, keymap

One thing this changes for authors: **`note:opened` fires again on every rebuild.** Even though the window stays
open the whole time, the sandbox on the other side is a fresh instance, so the window is telling that new instance
"this note is open" all over again (`note:closed` does not fire — the window was never closed). A status item's
initial-value population depends on exactly this contract. Write your handler assuming it **can be called more than
once** — idempotently, for the same note.

A note window can still reload in full in some cases: a language or language-pack change, a "Settings › Appearance
› Toolbar Layout" change, moving the storage folder, restoring a backup, resetting settings, erasing everything, and
installing or removing a plugin that registers no surface at all (a language pack is shaped exactly like this).
When it reloads, that window loses its scroll position, selection, and any IME composition in progress. The rule
that decides this lives in the app's own docs
([`docs/contributing/architecture.md`](/en/contributing/architecture)).

## commands (`commands`) — buttonless commands

An action that doesn't take up a toolbar slot. It surfaces in three places: "Settings › Shortcuts › Plugin Actions"
(where the user assigns a key), the editor's right-click menu (community/sideloaded plugins only — bundled plugins
are left out since they'd just duplicate their own toolbar button), and a manifest settings button
(`type: "button"`).

```js
memo.commands.register({
  id: "upper", // Generated by the host if omitted. Registering again with the same id replaces it (upsert)
  title: "Uppercase Selection", // The name shown on the shortcuts screen — required
  when: ["!note.isEmpty"], // optional — see the `when` section below
  destructive: true, // optional — shows a confirmation popup in that window **before** running
  // The first argument is the memo bound to this run (use it for window-scoped calls).
  run: function (memo) {
    memo.ui.toast({ title: "Ran" }).catch(function () {});
  },
});
```

- Without `title` or `run`, registration is **rejected** with `INVALID_ARGS` (and it won't appear on the shortcuts
  screen either).
- A command is not a permission bypass — only the registration itself is `commands` (low risk); a call made inside
  `run` still goes through its own permission gate.
- There's no command palette (⌘K) yet. For now, shortcuts, menus, and settings buttons are all there is.

## Cross-plugin calls (`invoke:<target>`) — `commands.invoke` (**experimental**)

One plugin calls a command that another plugin has exposed. A call only goes through with **both sides' consent**:

1. **The target** lists the command ids it exposes in its manifest's `exposes` (private by default — if it's not
   listed here, it can't be called).
2. **The caller** declares the `invoke:<target id>` permission (sensitive — a prefixed permission, like
   `network:<domain>`) and gets user approval.

```json
// manifest.json of the target (copy-ai-prompt)
{ "permissions": ["commands"], "exposes": ["copy"] }
```

```js
// Target: registers a command under the exposed id. The caller's args arrive as the second argument to run.
memo.commands.register({
  id: "copy",
  title: "Copy AI Prompt",
  run: function (memo, args) {
    memo.ui
      .toast({ title: "Copied: " + (args && args.note) })
      .catch(function () {});
  },
});
```

```js
// Caller's manifest.json: { "permissions": ["invoke:copy-ai-prompt"] }
// Caller's code:
memo.commands
  .invoke({
    pluginId: "copy-ai-prompt",
    commandId: "copy",
    args: { note: "id-1" },
  })
  .catch(function () {});
```

- The two plugins **never talk to each other directly** — the central host relays the call. The target's `when` and
  `destructive` declarations still apply (the same path as running it from a shortcut).
- **There's no return value (always `null`).** A command's `run` doesn't return anything, so there's nothing to hand
  back — `invoke` **dispatches** the target command and stops there. Confirm what the target did by observing the
  effect it produced (a toast, a note write, etc.).
- Failures come back with distinct codes: a target that isn't running, or a command that isn't registered, is
  `INVOKE_NO_TARGET`; a command that isn't exposed is `INVOKE_NOT_EXPOSED`; missing authorization is
  `PERMISSION_UNDECLARED`/`PERMISSION_UNGRANTED`; a cycle (A→B→A) is `INVOKE_CYCLE`.
- When you call the target, use the **bound memo** you were given — cycle-guard depth tracking follows that token.
- **This is an experimental API.** Running it leaves a warning in "Settings › Plugins › Recent Errors," and its
  arguments, return value, and semantics may change in a future version.

## storage (`storage`) — plugin-only storage

Holds a plugin's own data — the kind not exposed through the settings form.

```js
await memo.storage.set({ key: "draft", value: { at: Date.now() } }); // default scope: "local"
const v = await memo.storage.get({ key: "draft" }); // null if absent
await memo.storage.remove({ key: "draft" });
const all = await memo.storage.getAll({ scope: "session" }); // { key: value, … }
```

| `scope`         | Lives in                        | Gone when                                    |
| ---------------- | -------------------------------- | ---------------------------------------------- |
| `local` (default) | Disk (a per-plugin file)         | Not until the user clears it — **survives a rebuild** |
| `session`         | Host process memory               | The app quits (survives a rebuild)              |
| `window`           | Memory isolated by window token   | That window isn't seen again                    |

How to choose: if it's a value the user edits in a form, use `settings` (the manifest schema); if it needs to
survive to the next run, use `local`; if it's a cache you can recompute, use `session`; if it's state that only
makes sense for this one window, use `window`.

- `window` scope **needs a window context** — without one, instead of an error you get a silent `null` (`{}` for
  `getAll`), with the reason left in diagnostics. Same contract as any other window-scoped call.
- A `window` value is **not** discarded at the exact moment "the window closes" (the host has no channel that
  notifies it when a window closes). In practice, the drawer for a window you haven't touched in a while gets
  evicted once it hits a cap — don't put a value here that absolutely must be cleared when the window closes.
- Bundled and installed plugins don't collide on files even if they share an id.
- Removing a plugin also clears its `local` storage.

## `memo.runtime.onDispose` — cleanup right before teardown

A single settings change destroys the whole sandbox and wipes out its runtime state entirely. This tells you when
that moment arrives.

```js
memo.runtime.onDispose({
  handler: function (memo) {
    // The host waits on the returned Promise — but only up to a **300ms** cap.
    return memo.storage.set({ key: "draft", value: draft });
  },
});
```

- No permission is required, and it never crosses the bridge (the handler stays local to the sandbox).
- **Only cleanup that finishes synchronously is effectively guaranteed.** Past 300ms, the host leaves a diagnostic
  and tears the sandbox down anyway. Save anything that matters as you go, and use this only for a final flush.
- **It doesn't guarantee it runs when the app quits** (it's only reliably called on the rebuild path).

## `when` — conditional commands

`commands.register`'s `when` is an AND over a closed array of keys. It's not an expression language — you can't use
`&&`, `||`, parentheses, or regex; the only extra thing allowed is negation with a leading `!`. **A key outside the
list is rejected with `INVALID_ARGS` at registration time** (a made-up key is never silently ignored).

| Key                    | True when                                                              |
| ----------------------- | -------------------------------------------------------------------- |
| `note.isEmpty`           | The target note's body is empty (whitespace-only counts as empty too) |
| `platform.macos`         | The current OS is macOS (`platform.windows`/`platform.linux` work the same way) |
| `plugin.<id>.enabled`    | The plugin with that id is turned on in this build                     |
| `settings.<key>`         | A setting key **declared in your own manifest** is truthy (an empty string is falsy) |

```js
when: ["!note.isEmpty", "platform.macos", "settings.advanced"];
```

- Evaluation happens only on the host, and **the result is never handed back to the plugin** — if the condition is
  false, the command simply doesn't run, and only that fact is left in diagnostics.
- `note.isEmpty` can only be evaluated **by asking the note window**. So a run triggered from a settings-screen
  action button (no window context) is rejected only when `note.isEmpty` is present, with the reason left in
  diagnostics — a `when` made only of static keys (`platform.*`, `plugin.<id>.enabled`, `settings.<key>`) still
  evaluates fine from a settings button.
- `note.hasSelection` **doesn't exist yet** — there's a path that reads the selection (`notes.current`'s
  `selection`), but the `when` evaluator doesn't look at that value yet, so having only that key always evaluates
  true.

## Reading the selection

`memo.notes.current()` gives you the current selection in the **same round trip** as the body (`notes:read`). No
dedicated call (`editor.getSelection`) was created — to avoid opening a second permission path to the same data.

```js
const note = await memo.notes.current();
if (note !== null && !note.selection.empty) {
  // mode defaults to "cursor", which is exactly "replace the selection" (+ notes:write).
  await memo.editor.insertText({ text: note.selection.text.toUpperCase() });
}
// note.selection === { text, from, to, empty, ranges, composing }
```

| Field       | Meaning                                                                       |
| ----------- | ------------------------------------------------------------------------------ |
| `text`      | Text of the primary selection (`""` if the selection is empty)                 |
| `from` `to` | Document character offsets of the primary selection (equal when the selection is empty = the cursor position) |
| `empty`     | Whether it's just a cursor                                                     |
| `ranges`    | Number of selection ranges (2 or more with multiple cursors). **0 means the selection couldn't be read** |
| `composing` | Whether IME composition (Korean input, etc.) is in progress — writing back while this is `true` breaks the composition |

**There's no offset API for writing back.** `from`/`to` are reference values only — the actual replacement goes
through `editor.insertText({ mode: "cursor" })` alone; CodeMirror's transaction handling absorbs any offset
contention. If you try to edit again using `from`/`to` after an async operation, you'll drift out of sync with
whatever the user typed in the meantime. (`mode: "replace"` overwrites the **entire document** — it does not replace
the selection.)
