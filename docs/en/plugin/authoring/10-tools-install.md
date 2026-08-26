---
title: 'Tools — CLI Workflow & Install'
description: 'Covers the memo-plugin CLI workflow: scaffold → types → harness → developer mode → validate/lint → install.'
---

# Tools — CLI Workflow & Install

## Tools — CLI workflow (scaffold, types, harness, developer mode)

The `memo-plugin` CLI (`src/cli/memo-plugin/`) bundles six commands for creating a plugin, attaching types, trying
it out, and checking it — all without launching the app. All six reuse the repo's actual validators and runners
as-is (the CLI doesn't keep its own copy of the rules) — so passing here guarantees the same result inside the app.

```
memo-plugin scaffold <id> [options]   creates a working skeleton
memo-plugin types <dir>            bundles/updates plugin-api.d.ts and settings.d.ts
memo-plugin run <dir> [options]        loads it without the app and dumps the registration results
memo-plugin test <dir> --click|--command|--event <value> [options]
                                    loads it, fires one click/command/event, and dumps the resulting call sequence
memo-plugin validate <dir>         validates the manifest structure
memo-plugin lint <dir>             checks for static authoring mistakes (nonexistent calls, undeclared permissions, etc.)
```

`--json` outputs machine-parseable JSON instead of human-readable text (for AI agents/CI). When parsing through
`npm run`, npm's run banner ends up mixed in ahead of stdout, so use `npm run plugin --silent -- …`, or run it
directly with `node src/cli/memo-plugin/cli.ts …` to avoid the banner entirely. See `npm run plugin -- --help` for
the full option list.

Below is the order an author actually works through.

### 1. `scaffold` — start from a skeleton

```
$ npm run plugin -- scaffold demo-plugin --template=settings-driven
✓ scaffold ./demo-plugin — no issues
Created (./demo-plugin):
  - manifest.json
  - main.js
  - README.md
  - plugin-api.d.ts
  - plugin-manifest.schema.json
  - settings.d.ts
  - main.js (reference comment added)
```

There are four templates (`inline-pattern`, `toolbar-button`, `settings-driven`, `command`) — each produces the same
skeleton as the canonical examples in the "Where to Start" section earlier in this guide (register →
`runtime.ready()` → `.catch`). It fills in `$schema` and `kind` automatically, and bundles types by default (turn
that off with `--no-types`). The `settings-driven` template, which has a settings schema, also emits `settings.d.ts`
as shown above (other templates have no settings, so they don't). `minHostVersion` is **left unfilled** — this is
pre-release, so there's no user-facing version policy yet, and the reference point (the app's own version) is still
in flux. **Right after generating, it runs `lint` on itself and reports the result along with it** — the "no issues"
you just saw is the result of that self-check. If it errors, that's a bug in the template itself — there's no author
code yet.

### 2. Write your code — `types` gets you autocomplete

`scaffold` already dropped in `plugin-api.d.ts` (the full `memo.*` contract) and a
`/// <reference path="./plugin-api.d.ts" />` on the first line of `main.js`, so from this point on, an editor with a
TS language server attached (VS Code and others) gives you autocomplete and typo detection after `memo.`.

The `settings-driven` template has a settings schema (`settings[]` in `manifest.json`), so `scaffold` also emitted
`settings.d.ts` (see the file list above). Its types are derived from `greeting` (text) and `style` (select) in the
manifest:

```ts
// settings.d.ts (generated — don't edit by hand)
export interface PluginSettings {
  /** Greeting — shown when the button is clicked. */
  greeting: string;
  /** Tone */
  style: "formal" | "casual";
}
export type PluginSettingKey = keyof PluginSettings;
```

Type-derivation rules: `text`/`textarea` → `string`, `toggle` → `boolean`, `number` → `number`, `list` →
`{ name, body }[]`, `select` → a union of literals from `options[].value` (not the labels). `memo.settings.getAll()`
is shared across every plugin, so it returns `Record<string, unknown>` — narrow it to this plugin's settings type by
going through `unknown` once (the generated `settings.d.ts` header has a snippet you can copy verbatim):

```js
memo.settings.getAll().then(function (cfg) {
  // getAll() gives Record<string, unknown>, so narrow it to this plugin's settings type by going through unknown.
  var s = /** @type {import("./settings.d.ts").PluginSettings} */ (
    /** @type {unknown} */ (cfg)
  );
  // Now s.greeting and s.style are typed, so the editor catches typos (cfg.greetng) and literal typos ("casaul").
});
```

`Record<string, unknown>` doesn't just assign into a narrower type (it needs the double cast through `unknown` —
tsc tells you as much), so the form above is the only one that actually compiles under checkJs. **You no longer have
to hand-match setting keys between the manifest and the code** — a typo is caught here by the editor (it used to
come back as a silent `null` at runtime).

After changing the manifest's settings schema, rerun `types` to refresh `settings.d.ts`. Forget to, and `validate`
flags it for you with a `SETTINGS_DTS_STALE` warning saying the generated file no longer matches the current schema
(see item 2 in the command list above).

### 3. Test with the harness — `run`/`test` without the app

`run` loads the manifest and code into a headless harness (`src/plugin/test-host.ts`), runs it through the real
permission gatekeeper and registration collector, and dumps the result — it isn't a new execution engine, it's the
same code the first-party test suite uses, exposed as a CLI surface.

```
$ npm run plugin -- run ./demo-plugin
✓ run ./demo-plugin — no issues
Registered: 1 button · 0 patterns · 0 completions · 0 embeds · 0 commands · 0 subscriptions
Capabilities: no theme · no background · no font · 0 window controls
runtime.ready called: yes
2 calls · 0 rejections · 0 diagnostics · 0 exceptions
```

`test` goes further and fires a click/command/event, showing the resulting call sequence:

```
$ npm run plugin -- test ./demo-plugin --click=show-path
Fired: click(show-path)
  2 calls this firing produced:
    - notes.current succeeded
    - ui.toast succeeded
```

Options:

| Flag                             | Meaning                                                                                                                    |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `--settings=<path>`               | A JSON file of saved (on-disk) setting values (the manifest's defaults if omitted)                                        |
| `--granted=<a,b>`                 | Overrides which permissions are granted (every permission declared in the manifest if omitted) — used to deliberately test a permission-denied path |
| `--stub=<path>`                   | JSON of responses for window-scoped/host calls (e.g. `{"notes.current": {"id":"n1","path":"/a.md"}}`) — since there's no real note window, this injects the response |
| `--payload=<JSON>`                | `test` only — the payload to send in the reverse call                                                                     |
| `--click`/`--command`/`--event`   | `test` only, exactly one of the three — simulates a button click, a command run, or an event firing, respectively         |

Narrow `--granted` and the exact execution semantics reproduce — for example, drop the permission an event
subscription needs, and that registration gets rejected, right down to `runtime.ready called: no` (since the
`.then` chain falls into `.catch` at that point). **What it can't check — an honest boundary**: the harness models a
single window context. iframe/postMessage/CSP isolation itself, and multi-window token routing like "clicked in
window A, inserted into window B," are out of scope — that's what e2e tests are for.

### 4. Confirm in the real app with Developer Mode

What the harness can't catch — actual rendering, interaction with other plugins — you eventually have to see in the
app. But a code change triggers a **full rebuild**: every bundled and installed plugin's sandbox runs again.
**Developer Mode** removes that cost: it reruns only the one plugin you're currently editing.

1. Sideload the plugin from a local folder ("Settings › Plugins › + Add Plugin," choosing "From a folder on my
   computer"). Developer Mode applies only to a local sideload whose source folder lives on this machine (a
   URL/Git install has no source folder).
2. Open that plugin's details from "Settings › Plugins" and you'll find a "Load from folder (hot reload)" toggle
   under "Developer Mode." Turn it on.
3. Every time you save `main.js`, `manifest.json`, or a style, only this plugin's sandbox reruns, and any open note
   windows patch only this plugin's CM extensions and toolbar entries (buttons, status items, commands, menu items)
   in place — no full `location.reload()`, so scroll position, selection, IME composition, and other plugins' state
   all stay put.
4. If the set of subscriptions changes, or you touch something whose merge depends on registration order — theme,
   background, font, window controls — the single hot-reload path can't be used, and the host falls back to a
   normal rebuild broadcast (the reason is left in "Settings › Plugins › Recent Errors"). Even then, a note window
   still decides for itself whether to reload or patch in place based on the new snapshot, so a fallback isn't
   automatically a reload (see the Rebuild section). Editing buttons, commands, status items, or menu items isn't a
   fallback trigger to begin with — the note window diffs those four by key and patches them in place.
5. Developer Mode is **session-only** — restarting the app turns it off automatically, and it never persists into
   production. You can watch only one plugin at a time; turning it on for another plugin automatically replaces the
   previous watch.

### 5. Finish with `validate`/`lint`

```
$ npm run plugin -- validate ./demo-plugin
✓ validate ./demo-plugin — no issues
$ npm run plugin -- lint ./demo-plugin
✓ lint ./demo-plugin — no issues
```

`validate` checks the manifest's structure (isomorphic to its JSON Schema), that `entry` exists, that the id matches
the folder name, and **generated-file freshness** (a `SETTINGS_DTS_STALE`/`PLUGIN_API_DTS_STALE` warning if
`settings.d.ts`/`plugin-api.d.ts` no longer matches the current manifest/repo contract). `lint` catches static
authoring mistakes — a call that doesn't exist, an undeclared permission, a missing `.catch`, a duplicate
registration id. Neither one reproduces execution semantics (registration-deadline timing, window-context
propagation) — that's what `run`/`test` from step 3 do.

### 6. Install

Once it passes all of the above, sideload or distribute it using the "Install" section below.

---

## Install

Install from the "Plugins" tab in Settings:

- **URL/Git** — an `https://` repository URL. Pin a version with `#tag` or `#commit`.
- **Zip** — an `https://` URL ending in `.zip`.
- **Local** — pick a local folder.

A plugin that declares a sensitive permission goes through an approval prompt. If an update adds a new sensitive
permission, it asks for re-approval.
