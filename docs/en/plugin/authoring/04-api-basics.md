---
title: 'main.js — memo.* API'
description: 'Covers the fundamentals of the memo.* API — the argument convention, when registration closes (memo.runtime.ready()), and the .catch rule that keeps failures from going silent.'
---

# main.js — `memo.*` API

`main.js` loads inside an isolated iframe and runs synchronously at the top level. Registration calls (patterns, buttons, and so on) happen at this point; event handlers (`onClick`) are invoked later. Every `memo.*` call is asynchronous — it returns a Promise.

Each call passes only if its matching permission is **declared** (and, for a sensitive permission, **granted**).

## Arguments Are Always a Single Object

```js
memo.settings.set({ key: "greeting", value: "hello" }); // ✅ canonical form
memo.settings.set("greeting", "hello"); // ❌ dies immediately with a synchronous TypeError
```

Every call takes the form `memo.<ns>.<method>(a single object)`. Passing two or more arguments, or a value that isn't an object, causes a **synchronous `TypeError`**. In the past, a second argument was silently dropped and the call tried to save under a `String(undefined)` key — now it's caught immediately. The one exception that accepts a primitive is `memo.runtime.log("message")` — calling it with a plain string feels natural, and since the diagnostic channel is the author's only feedback loop, the host normalizes it to `{ message: "message" }` instead of throwing the message away. `memo.settings.get` is not an exception: the string-shorthand form is rejected with `INVALID_ARGS`, and it only accepts `{ key: "..." }`.

## Registration Closes — `memo.runtime.ready()`

Registration closes at **whichever comes first**: the moment you call `memo.runtime.ready()`, or the bootstrap's quiet-wait fallback (it closes once outstanding bridge calls drop to zero and one more tick passes, with an absolute cap of 3 seconds). The fallback is a convenience, not a contract — if you have asynchronous initialization, call `ready()` explicitly.

```js
memo.settings
  .getAll()
  .then(function (cfg) {
    memo.editor.registerInlinePattern({
      id: "hl",
      open: cfg.mark,
      close: cfg.mark,
    });
    return memo.runtime.ready(); // registration is finalized here
  })
  .catch(function (e) {
    memo.runtime.log({ message: "Boot failed: " + e.code });
  });
```

`memo.runtime.*` **needs no permission** (it exercises no privilege at all). `memo.runtime.info()` returns a snapshot of the runtime environment — `pluginId`, `hostVersion`, `os`, `reason`, and **its own** `declared`/`granted` permissions. Use it to check whether the user turned off a sensitive permission and degrade explicitly, instead of silently half-failing.

- `hostVersion` is the app version, and it's **an empty string when it can't be read** — don't read an empty string as "an old version" (it's for diagnostics and warnings, not for branching feature logic).
- `reason` is **`"reload"` and nothing else.** Install and update also arrive at the host as a single rebuild signal, so there's no way to tell the three apart — which is why the contract doesn't include a value that's never actually observed (the union in `api-reference.d.ts` is likewise just `"reload"`). Don't branch on this field.

## Failures Are Silent — Attach a `.catch`

`window.memo` is a double `Proxy`, so `memo.anything.anything(...)` always returns a function — even a call that doesn't exist (a typo like `memo.notes.currnet()`) is syntactically just a call, and if the bridge rejects it, all you get is **a rejected Promise**. A plugin is a blob script running inside an opaque-origin iframe, so you can't even attach devtools to it.

The rejected `Error` carries a **stable, machine-readable code**. Don't match on the message text (`err.message`) — the wording gets polished over time, but the code doesn't change.

```js
memo.clipboard.write({ text: "hello" }).catch(function (e) {
  // e.code: stable code · e.call: call name ("clipboard.write") · e.message: human-readable text
  if (e.code === "PERMISSION_UNGRANTED") {
    memo.ui.toast({ title: "Please turn on the clipboard permission in Settings" });
  }
  memo.runtime.log({ message: e.call + " → " + e.code });
});
```

<!-- BEGIN GENERATED: errors -->

| `err.code`                  | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UNKNOWN_CALL`              | No call by that name exists (a typo, or an API that doesn't exist). The only valid names are the ones in the call table (= `calls` in `api-reference.json`).                                                                                                                                                                                                                                                                                                                                  |
| `RESERVED_CALL`             | The name exists, but it has no execution path yet (reserved). Even with the permission declared and granted, the call is rejected.                                                                                                                                                                                                                                                                                                                                                            |
| `WRONG_PLUGIN_KIND`         | A plugin that isn't `kind: "capability"` called a capability registration (`theme`, `background`, `font`, `window.register`). Registering a capability requires explicitly declaring `kind: "capability"` in the manifest — with `kind: "action"`, or no `kind` at all, filling in the permission (`theme`, etc.) still doesn't make it pass.                                                                                                                                              |
| `PERMISSION_UNKNOWN`        | The host doesn't recognize the permission name the call requires (a bug in the mapping table itself — not something the author caused).                                                                                                                                                                                                                                                                                                                                                       |
| `PERMISSION_UNDECLARED`     | The permission isn't listed in `manifest.json`'s `permissions`. Check the "Permission" column of the call table (= `calls[].permission`) and add it.                                                                                                                                                                                                                                                                                                                                          |
| `PERMISSION_UNGRANTED`      | It's declared, but the user hasn't granted it (a sensitive permission). Fall back to degraded behavior and guide the user to grant it.                                                                                                                                                                                                                                                                                                                                                         |
| `CONTEXT_UNAVAILABLE`       | A window-scoped call had no target window context and the argument set `requireWindow: true` (opt-in — without it, the call just ends quietly in `null`), **or a sensitive-permission call's window context has idle-expired** (more than 5 minutes since the last activity — this one always happens regardless of the opt-in; the same rule applies whether it's a bound `memo`'s token or the "last-clicked window" fallback a tokenless call rides on). Either way it's recorded in the host diagnostics, and the fix is the same: call again with the bound `memo` from a fresh click or event handler. |
| `NOTE_NOT_FOUND`            | No note exists with the id given to `notes.read`. Only ids returned by `notes.list` are valid (the note may have been deleted in the meantime — read the list again).                                                                                                                                                                                                                                                                                                                         |
| `INVALID_ARGS`              | The argument shape is wrong (e.g. `editor.registerBlockEmbed`'s `sources`/`embedTemplate` failed validation).                                                                                                                                                                                                                                                                                                                                                                                  |
| `QUOTA_EXCEEDED`            | `storage.set` exceeded that drawer's capacity limit (256KB regardless of scope). The value was not saved (this isn't a silent truncation) — this is where you remove old keys and retry.                                                                                                                                                                                                                                                                                                     |
| `NETWORK_SCHEME`            | `network.fetch`'s `url` isn't https (http, file, etc.). Only https URLs are allowed.                                                                                                                                                                                                                                                                                                                                                                                                            |
| `NETWORK_INVALID_URL`       | `network.fetch`'s `url` couldn't be parsed as a URL (malformed, or no host).                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `NETWORK_BLOCKED`           | The target resolved to a private, internal, link-local, or cloud metadata range — blocked by SSRF defenses (only public internet addresses are allowed).                                                                                                                                                                                                                                                                                                                                      |
| `NETWORK_DNS`               | `network.fetch`'s host couldn't be resolved to any IP (DNS failure).                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `NETWORK_METHOD`            | An HTTP method outside the allowlist — only GET, POST, PUT, PATCH, DELETE, and HEAD are usable.                                                                                                                                                                                                                                                                                                                                                                                                 |
| `NETWORK_TOO_LARGE`         | The response exceeded the size limit (5MiB). The body isn't returned (this isn't a partial return).                                                                                                                                                                                                                                                                                                                                                                                            |
| `NETWORK_TIMEOUT`           | The connection or transfer didn't finish in time (30-second request limit, 10-second connect limit).                                                                                                                                                                                                                                                                                                                                                                                           |
| `NETWORK_FAILED`            | Any other transfer failure (connection refused, TLS error, etc.) — the remaining transfer errors, distinct from private ranges, timeouts, and size.                                                                                                                                                                                                                                                                                                                                            |
| `NETWORK_TOO_MANY_REQUESTS` | Concurrent `network.fetch` calls exceeded the limit (per-plugin and global). It rejects immediately instead of queuing, so call again after an in-flight request finishes.                                                                                                                                                                                                                                                                                                                    |
| `INVOKE_NO_TARGET`          | `commands.invoke`'s target plugin isn't currently running (off or not installed), or the target exposed the command but never actually registered it with `commands.register`. Check that the target is on and that it actually registers that id.                                                                                                                                                                                                                                          |
| `INVOKE_NOT_EXPOSED`        | `commands.invoke`'s target plugin **didn't expose** that `commandId` through the manifest's `exposes` (private by default). Even if the caller holds the `invoke:<target>` permission, it can't call a command the target hasn't explicitly opened up.                                                                                                                                                                                                                                       |
| `INVOKE_CYCLE`              | `commands.invoke` exceeded the relay depth limit (a guard against A→B→A… cycles and runaway chains). Check whether the target command calls back into the caller — depth tracking follows the bound `memo` the handler received.                                                                                                                                                                                                                                                             |
| `UNKNOWN`                   | A runtime exception that doesn't fall into any of the categories above. The bootstrap fills in this value for any codeless rejection, so `err.code` is always a string.                                                                                                                                                                                                                                                                                                                       |

<!-- END GENERATED: errors -->

The host logs every bridge rejection per plugin, **whether or not the plugin attached a `.catch`**. You can see them under "Settings › Plugins › (the plugin) › Recent Errors", and lines left with `memo.runtime.log({ message })` collect in the same place. Arguments are never logged (to block note content from leaking), so put any value you need directly in the message.

**Failures that happen outside the bridge collect in the same place too.** An exception thrown inside a callback (a toolbar button's `onClick`, etc.) is recorded as a "handler exception," and a promise rejection nobody attached a `.catch` to is recorded as an "unhandled rejection." Since a plugin runs inside an opaque-origin iframe and you can't attach devtools to it, **this is the first place to look when clicking a button does nothing at all**.

> **Type declarations**: this repo ships [`api-reference.d.ts`](/plugin/api-reference.d.ts) — an
> ambient type declaration containing only the `memo.*` calls that are actually wired up (reserved
> calls are deliberately left out, since including them would autocomplete like a working API).
> Copy it into your plugin folder and add one line at the top of `main.js` —
> `/// <reference path="./plugin-api.d.ts" />` — and (in an editor with a TS language server
> attached, like VS Code) you get `memo.*` autocomplete and typo detection. It has no effect on
> running `main.js` as-is — the reference comment is type-only and ignored at runtime. Both this
> file and `api-reference.json` are generated from the code, so they can never drift out of sync
> with the implementation.
