---
title: Authoring for AI
description: A condensed plugin-authoring guide for AI agents to load whole into context — the minimal workflow and common pitfalls.
---

# Authoring for AI

**Load this one page whole into context and start from here.** The full human-readable explanation is the [Authoring Guide](/en/plugin/authoring/); the full machine-readable contract (per-call arguments, return values, permissions, error codes, and the manifest's JSON Schema) is [api-reference.json](/plugin/api-reference.json). Every value vocabulary and command written here has been verified by actually running it, and if the three ever disagree, `api-reference.json` is the source of truth (it's generated from code, so it can't lie).

::: tip Commands run from the app repository
The `npm run plugin -- …` commands below run from the root of the app repository ([note-rang](https://github.com/HaruPlan/note-rang)). Full command list: [memo-plugin CLI](/en/plugin/cli).
:::

## Minimal Workflow

The commands below were verified by running them as-is in the app repository.

```bash
# 1. Generate a skeleton — template: inline-pattern | toolbar-button | settings-driven | command
npm run plugin -- scaffold my-plugin --template=toolbar-button --dir=./my-plugin
# → manifest.json · main.js · README.md · plugin-api.d.ts (for autocomplete) · plugin-manifest.schema.json

# 2. Write the code (skim "Common Pitfalls" below first)

# 3. Keep the bundled types current (catches autocomplete typos)
npm run plugin -- types ./my-plugin

# 4. Load without the app and check what got registered
npm run plugin -- run ./my-plugin
# Fire one click/command/event/menu/tray/selection action to see just that call sequence
npm run plugin -- test ./my-plugin --click=<buttonId>
npm run plugin -- test ./my-plugin --command=<commandId>
npm run plugin -- test ./my-plugin --event=note:saved --payload='{"path":"x.md"}'
npm run plugin -- test ./my-plugin --menu=<menuItemId>   # runs a context menu item (for selected text: --payload='{"selectedText":"..."}')
npm run plugin -- test ./my-plugin --tray=<trayItemId>   # runs a menu bar tray item (no window context, no payload)
npm run plugin -- test ./my-plugin --selection=<actionId> --payload='{"selectedText":"1+1"}'  # runs a selection action (match has to pass — the same evaluation as the app)
# To fill in window-scoped call responses, use --stub=<file path> (a JSON file, not inline JSON):
#   --stub=./stubs.json   ← file contents, e.g.: {"notes.current": {"id":"n1", "path":"/a.md"}}

# 5. Finish with static checks
npm run plugin -- validate ./my-plugin   # manifest structure only
npm run plugin -- lint ./my-plugin       # nonexistent calls, undeclared permissions, kind gates, when keys, event names, etc.

# When a machine parses the result, use --json + --silent (without it, the npm banner mixes into the JSON and breaks parsing)
npm run plugin --silent -- lint ./my-plugin --json
```

Last, confirm it for real by installing that folder through the app's "Settings › Plugins › Local Folder." `validate`/`lint` only do static checks — execution semantics like registration-close timing are covered by `run`/`test`, and iframe/postMessage isolation is covered by e2e tests (out of scope here).

## Common Pitfalls

These are mistakes this overhaul's code review actually caught (or was designed to catch). The numbering isn't by severity.

1. **Don't call a reserved call.** A call can have a name and a permission and still have no execution path — those are rejected with `RESERVED_CALL`: `editor.registerWidget` · `clipboard.read` · `vault.read` · `vault.write` · `windows.open`. Check the full list with `calls[].reserved === true` in `api-reference.json` (that list is canonical — `ui.addMenuItem`, `notes.write`, and `network.fetch` had their reserved status lifted in this overhaul and now work normally, so they're not on it). `lint` catches these calls statically.

2. **`kind` is what distinguishes a capability plugin from an action plugin.** Calling `theme.register`, `background.register`, `font.register`, or `window.register` (capability registration) requires `"kind": "capability"` in the manifest. Calling any of them under the default (`"action"`, when omitted) gets rejected with `WRONG_PLUGIN_KIND` **before** the permission check even runs — declaring the permission doesn't help it pass.

3. **The argument is always a single object.** Only `memo.ns.method({ ... })` is valid. Passing two or more arguments, or a non-object value, throws a **synchronous `TypeError`** and fails the whole plugin load (nothing gets registered — this isn't a quiet no-op). There's exactly one exception: `memo.runtime.log("message")`. `memo.settings.get` also accepts **only an object argument** — the string shorthand `get("key")` is rejected with `INVALID_ARGS` (write `{ key: "key" }` instead).

4. **Make window-scoped calls through `memo`, the first argument of the click/event callback.** Calling through the global `window.memo` after `Promise.all`/`Promise.race`/`setTimeout`, or a non-bridge `await` (e.g. `await fetch(...)`), leaks the window token, which then falls back to "the last-clicked window" — with two or more windows open, A's result can show up in B. The token survives through a `.then()`/`.catch()`/`.finally()` chain and through directly `await`-ing a bridge call. Affected calls: `ui.toast` · `ui.pickList` · `ui.prompt` · `editor.getFontDelta` · `editor.setFontDelta` · `editor.insertText` · `clipboard.write` · `notes.current` · `notes.duplicate` · `notes.resetOptions`. With no context, it doesn't error — it resolves to **`null`** (indistinguishable from success) — so always check for it, or pass `requireWindow: true` to turn it into an error. Even a bound token gets rejected on sensitive-permission calls with `CONTEXT_UNAVAILABLE` after **5 minutes idle** (low-risk calls are unaffected).

5. **`when` accepts only a closed set of keys.** A command's (`commands.register`) `when` accepts exactly four: `note.isEmpty` · `platform.macos`/`platform.windows`/`platform.linux` · `plugin.<id>.enabled` · `settings.<a key declared in your own manifest>`. No `&&`/`||`/parentheses/regex — an array is AND, and only a `!` negation prefix is allowed. A key outside the list is rejected at registration time with `INVALID_ARGS` (a made-up key doesn't get silently ignored). **`note.hasSelection` isn't in a command's `when`** (the host can't see the selection there, which would make it a silent always-true, so it was left out of the vocabulary) — if you need a selection condition, use `ui.addMenuItem`'s `when` instead. A menu item's `when`, conversely, accepts **only** the two window-state keys (`note.isEmpty` · `note.hasSelection`): the note window at the moment of the right-click is what evaluates it, and it can't see static keys (`platform.*` · `plugin.<id>.enabled` · `settings.<key>`).

6. **Branch on `err.code` for errors, not on matching `err.message`.** The message wording gets refined over time, but the code is stable. The full code table is in the "Failure Is Silent" section of the [Authoring Guide](/en/plugin/authoring/), or the `errorCodes` field of `api-reference.json`.

7. **Event names are a closed set of six.** `note:opened` · `note:saved` · `note:focused` · `note:blurred` · `note:closed` · `settings:changed`. A name outside the list is rejected with `INVALID_ARGS` when you register it with `events.on`. There's no `off` (unsubscribe) — the sandbox rebuilds entirely on every settings change, and subscriptions are all recreated from scratch at that point.

8. **There's no high-frequency text-change event, and there won't be one.** Don't assume a "content changed" event fires on every keystroke — it's deliberately left out, because a single resident sandbox shared across all windows would multiply broadcast cost by windows × plugins.

9. **No selectors, regex, or raw DOM.** Plugins run in an opaque-origin iframe and can't reach the app/CodeMirror DOM. Inline pattern delimiters (`open`/`close`) match **literally** only (the host escapes regex special characters), and `style`/`styleHover` accept only a camelCase property whitelist plus safe literals or semantic tokens (`accent` · `danger` · `contrast` · `contrast-border` · `contrast-fill`). CSS selectors, raw CSS strings, `url()`, `var()`, and `expression` are silently dropped.

10. **Skip `.catch` and a failure vanishes without a trace.** `lint` flags `MISSING_CATCH` as a warning on top-level calls (registration calls included) — confirmed while verifying this guide. Failures show up under "Settings › Plugins › Recent Errors," or in the diagnostics that `run`/`test` dump.

11. **Registration closes at whichever comes first**: the moment `memo.runtime.ready()` is called, or a quiet-wait fallback (zero pending calls + one tick, capped at an absolute 3 seconds). The fallback is a convenience, not a contract — if you have async initialization (e.g. registering after `settings.getAll()`), call `memo.runtime.ready()` explicitly at the end of that chain.

12. **A `list`-type setting comes back as an array.** `memo.settings.get({ key })` gives you `{ name, body }[]` (not a stored blob string). There's no `raw` escape hatch — passing `{ key, raw: true }` still ignores `raw` and always returns a structured array. The string shorthand `settings.get("key")` is rejected with `INVALID_ARGS` (object argument only).

13. **Don't re-declare settings-form defaults in `main.js`.** When there's no stored value, the host auto-merges the manifest's `default` — the manifest is the source of truth.

14. **Reusing a command/button `id` replaces (upserts), not adds.** Copy-paste an example without changing its `id`, and the second registration replaces the first (logged under "Recent Errors" as a "duplicate registration").

15. **A toolbar button automatically shows up in the context menu too, by name.** Don't also register an action added with `addToolbarButton` through `ui.addMenuItem` — the same action would show up twice in the menu. Use `ui.addMenuItem` only for **menu-only** actions that have no place in the toolbar or a shortcut.

16. **A selection-scoped action is `ui.addSelectionAction`.** It adds a button at the end of the selection formatting bar that appears when you select text (mouse drag or keyboard selection alike), and you can assign it a shortcut too. `match` is a **closed vocabulary, not a regex** (`charClasses` · `singleLine` · `maxLength` — making up a class name gets the registration rejected with `INVALID_ARGS`). `payload.selectedText` is only filled in when `notes:read` is present, and writing back doesn't get a new path — it's the same `memo.editor.insertText` (`notes:write`).

17. **A `note:opened` handler gets called more than once.** The sandbox rebuilds entirely on every settings save or plugin toggle, but an open note window no longer reloads — it now follows along in place. So the window **resends** `note:opened` to tell the new sandbox instance "this note is open" (`note:closed` doesn't fire — the window was never closed). Write your handler to be **idempotent** for the same note (a status item's initial value fill relies on exactly this contract).

## Permissions — Just Enough to Orient

The canonical source is [api-reference.json](/plugin/api-reference.json) and the [Authoring Guide](/en/plugin/authoring/).

| Tier | Permissions |
| --- | --- |
| Low-risk (passes on declaration alone) | `ui` · `editor` · `settings` · `storage` · `commands` · `theme` · `background` · `font` · `window-control` |
| Sensitive (needs approval; works today) | `notes:read` · `notes:all-read` · `notes:write` · `clipboard` · `windows` (its calls are reserved) · `network:<domain>` · `invoke:<target>` (experimental) |
| Sensitive, entirely reserved for now | `vault:read` · `vault:write` (even when granted, every matching call is `RESERVED_CALL`) |
| Render-time gate | `embed:<domain>` — checked not on a call, but only when a block embed renders that domain |

`storage` is private to the plugin's **own** data and can't read notes (it's unrelated to `notes:*`). Don't declare a permission you're not going to use right now — it only weighs down the approval screen.

### Network (`network:<domain>`)

`memo.network.fetch` sends an https request on your behalf, through the host (the sandbox can't reach the network directly). The unit of approval is a **domain**, so you have to declare and grant `network:<host>` separately for every host in a URL (e.g. `network:api.github.com`) — you can't reach a host outside your declarations. https only; the host blocks private/internal IPs and cloud metadata endpoints (`NETWORK_BLOCKED`), doesn't follow redirects, and doesn't carry cookies or auth headers. Branch failures on `err.code` (`NETWORK_BLOCKED` · `NETWORK_TIMEOUT` · `NETWORK_TOO_LARGE` · `NETWORK_SCHEME` · `NETWORK_DNS` · `NETWORK_METHOD`). Both request and response headers are `{ name, value }[]` arrays, and the request body is string-only (`JSON.stringify` an object yourself). Canonical example: [example-network-fetch](/en/plugin/examples#example-network-fetch).

### Cross-Plugin Invocation (`invoke:<target>` — experimental)

`memo.commands.invoke({ pluginId, commandId, args })` calls a command another plugin has **exposed**. It only works with consent on both sides: the target exposes a command id in its manifest's `exposes` (private by default), and the caller declares and gets granted `invoke:<target id>` (a prefix permission, the same shape as domain grants). The two plugins never talk directly — the host relays — and the target's `when` and `destructive` still apply as-is. **There's no return value (always `null`)** — a command's `run` has no return, so treat the result as whatever effect the target produced; `args` is passed as the target `run`'s second argument. Branch failures on `err.code`: target not running/not registered is `INVOKE_NO_TARGET`, not exposed is `INVOKE_NOT_EXPOSED`, missing entitlement is `PERMISSION_UNDECLARED`/`PERMISSION_UNGRANTED`, a cycle is `INVOKE_CYCLE`. **Being experimental, running it leaves a warning under "Recent Errors" and the contract may change.** A full end-to-end example is in the "Cross-Plugin Invocation" section of the [Authoring Guide](/en/plugin/authoring/).

### Menu Bar Tray Item (`ui`)

`memo.ui.addTrayItem({ id, label, run })` registers an item not on a note window, but on the native menu bar (system tray) menu — for app-wide actions. A click has **no window context** — a window-scoped call made through `run`'s `memo` either falls back to the last-used note window or gets `CONTEXT_UNAVAILABLE`. Both `run` and `label` are required (`INVALID_ARGS` without them). The only way to update it is re-registering (upsert) under the same `id` — there's no separate `updateTrayItem`. To fire that `run` and check it without the app, use `npm run plugin -- test ./my-plugin --tray=<id>` (calls back with no window context or payload). A full end-to-end example is in the "Menu Bar Tray Item" section of the [Authoring Guide](/en/plugin/authoring/).

### Selection Action (`ui`)

`memo.ui.addSelectionAction({ id, label, title, match, run })` adds a button at the **far end of the selection formatting bar** that appears when you select text (mouse drag, or keyboard selection like `Shift`+arrow or `Mod-A`), and the same registration also joins "Settings › Shortcuts › Plugin Actions" (two surfaces, one registration). Both `run` and `label` are required (`INVALID_ARGS` without them).

`match` (optional) is a **closed vocabulary, not a regex**: `charClasses` (`digit` · `operator` · `space` · `latin` · `hangul` · `punctuation`) · `singleLine` · `maxLength`. It's evaluated once, **locally inside the window**, at the moment the selection is finalized (on mouse-up for a drag, after the hand stops for keyboard selection) — no round trip, no broadcast (this doesn't break the no-high-frequency-events rule). A value outside the vocabulary, an empty `charClasses`, or a `maxLength` of 0 or less gets rejected at registration time. `payload.selectedText` goes through the same `notes:read` payload gate as `ui.addMenuItem`, and writing back doesn't get a new path either — it's `memo.editor.insertText` (`notes:write`). To check it without the app: `npm run plugin -- test ./my-plugin --selection=<id> --payload='{"selectedText":"..."}'` (the harness runs the same `match` evaluation as the app — a mismatch shows up as a failure). A full end-to-end example is in the "Selection Actions" section of the [Authoring Guide](/en/plugin/authoring/).

## Canonical Examples — Copy From Here

[Examples](/en/plugin/examples) are complete, actually installable plugins that a guard test checks on every commit. **Don't copy the bundled plugins** ([`src/plugin/builtin/plugins`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins)) — they have zero `.catch()` calls and still carry patterns from before the API was improved.

| Example | What it shows |
| --- | --- |
| [example-starter](/en/plugin/examples#example-starter) | The minimal complete plugin — the three-step skeleton: register → `runtime.ready()` → `.catch` |
| [example-toolbar-button](/en/plugin/examples#example-toolbar-button) | A toolbar button + a bound `memo` + settings defaults + surfacing a failure to the user |
| [example-window-calls](/en/plugin/examples#example-window-calls) | Safely sequencing several window-scoped calls (the answer to pitfall #4) |
| [example-settings-button](/en/plugin/examples#example-settings-button) | A settings-form action button (`type:"button"` → `commands.register`) + running with no window |
| [example-note-picker](/en/plugin/examples#example-note-picker) | The canonical usage of `notes:all-read` (`notes.list`/`notes.read`) |
| [example-note-append](/en/plugin/examples#example-note-append) | `notes.write` (append, non-destructive) — appending to the current note |
| [example-network-fetch](/en/plugin/examples#example-network-fetch) | `network.fetch` (`network:<domain>`) — inserting a response the host fetched on your behalf |
| [example-status-menu](/en/plugin/examples#example-status-menu) | `ui.addStatusItem` · `ui.updateStatusItem` · `ui.addMenuItem` (the `ui` permission alone) |
| [example-headless-test](/en/plugin/examples#example-headless-test) | How to verify a button + settings + event subscription with `run`/`test`, without the app |
| [example-scaffold-output](/en/plugin/examples#example-scaffold-output) | The output `scaffold` produces as-is — a walkthrough of the `types`-bundling workflow |

## Don't

- Match against `err.message` (the Korean-language wording) — use `err.code` instead (pitfall #6).
- Use the bundled plugins as few-shot examples — refer only to the canonical examples above.
- Build **behavior** that depends on self-reported manifest fields (`purpose` · `llmContext` · `permissionReasons`) — these values are only **displayed** on the install-approval screen and the "Settings › Plugins" detail screen, as "the plugin's stated reason," "the plugin's own description," and "AI context" — no gate is ever decided by these values.
- Confuse `memo.window.register` (singular — declares the window-control capability) with `memo.windows.open` (plural — a reserved call) — one letter apart in the name, but completely different APIs.
