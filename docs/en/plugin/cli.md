---
title: memo-plugin CLI
description: A development CLI for building, checking, and running plugins without launching the app — six commands, scaffold, types, run, test, validate, lint.
---

# memo-plugin CLI

`memo-plugin` is an authoring CLI that builds plugin folders without launching the app (scaffold, types), runs them headless to check registrations and calls (run, test), and does static checks (validate, lint). It ships inside the app repository ([note-rang](https://github.com/HaruPlan/note-rang)), and it's also the channel through which an AI agent verifies its own output.

## How to Run It

Clone the app repository, then run it from **the repository root**.

```bash
# Recommended — goes through package.json's plugin script. Don't drop the `--` before the command and its arguments
npm run plugin -- <command> <args> [options]

# Directly, without the npm run banner (Node 22's built-in TS type stripping means no separate build is needed)
node src/cli/memo-plugin/cli.ts <command> <args> [options]

# Help
npm run plugin -- --help
```

::: warning If you parse `--json`, you need `--silent`
`npm run` prints an execution banner (two lines starting with `> memo@0.1.0 plugin`) to stdout first, so parsing it as-is makes `JSON.parse` die with `Unexpected token '>'`. When something is going to read it programmatically, call it as `npm run plugin --silent -- lint <dir> --json`, or use `node src/cli/memo-plugin/cli.ts lint <dir> --json`, which has no banner at all.
:::

## Commands at a Glance

| Command | Arguments | What it does |
| --- | --- | --- |
| [`scaffold`](#scaffold) | `<id>` | Creates a new, working plugin skeleton |
| [`types`](#types) | `<dir>` | Bundles/updates editor-autocomplete type declarations into the folder |
| [`run`](#run) | `<dir>` | Loads it without the app and dumps the registration results |
| [`test`](#test) | `<dir>` + one trigger flag | Fires one click, command, event, menu, tray, or selection action and dumps the resulting call sequence |
| [`validate`](#validate) | `<dir>` | Checks manifest structure, that `entry` exists, and whether generated artifacts are current |
| [`lint`](#lint) | `<dir>` | Checks the code for static authoring mistakes |

`<dir>` is the path to a plugin folder (one containing a `manifest.json`). A relative path is resolved against the current working directory.

## scaffold

Creates a working skeleton in a new folder. It writes `manifest.json`, `main.js`, and `README.md`, and by default also bundles type declarations (`plugin-api.d.ts`, `plugin-manifest.schema.json`, and `settings.d.ts` if there are settings).

```bash
npm run plugin -- scaffold my-plugin --template=toolbar-button --dir=./my-plugin
```

| Option | Meaning |
| --- | --- |
| `--template=<name>` | One of `inline-pattern` · `toolbar-button` · `settings-driven` · `command` (default `toolbar-button`) |
| `--name=<name>` | The display name in `manifest.json` (defaults to the `id` as-is if omitted — change it by hand later) |
| `--dir=<path>` | The output folder (defaults to `./<id>` under the current folder if omitted) |
| `--force` | Overwrites even if the output folder already exists and isn't empty |
| `--no-types` | Skips bundling type declarations and the `main.js` reference comment (bundled by default) |
| `--json` | Machine-parseable JSON output |

::: tip scaffold lints itself right after generating
It doesn't stop at writing files — as a last step it runs the real `lint` against its own output and reports the result alongside. An error here means it's a bug in the template.
:::

See what each of the four templates actually produces at [example-scaffold-output](/en/plugin/examples#example-scaffold-output).

## types

Bundles/updates editor-autocomplete artifacts into the plugin folder. `scaffold` calls the same function internally, so the two commands' results never diverge.

```bash
npm run plugin -- types ./my-plugin
```

It does four things.

1. Copies the canonical type declarations, [api-reference.d.ts](/plugin/api-reference.d.ts), into the folder as `plugin-api.d.ts`.
2. Copies the canonical schema, [manifest.schema.json](/plugin/manifest.schema.json), as `plugin-manifest.schema.json` — the file your manifest's `"$schema"` points to has to be inside the folder for an editor to read it.
3. Generates `settings.d.ts` from the manifest's `settings[]` (skipped if there's no settings schema, or only a `button` field that stores no value).
4. Adds `/// <reference path="./plugin-api.d.ts" />` to the first line of the entry file (leaves it alone if it's already there).

It only writes when a file is missing or its content differs, so with nothing to change it finishes with `(no changes — already up to date)`.

## run

Loads the plugin without the app and dumps **what got registered**. It runs the author's actual `main.js` through the real permission gatekeeper and registration collector.

```bash
npm run plugin -- run ./my-plugin
```

What's in the output:

- Registration counts — buttons, patterns, autocomplete, embeds, commands, subscriptions, menu items, selection actions, status items, tray items
- Whether capabilities were registered — theme, background, font, window control
- Whether `runtime.ready` was called
- Counts of calls, rejections, diagnostics, and exceptions, plus the full text of any messages left with `memo.runtime.log`

| Option | Meaning |
| --- | --- |
| `--settings=<path>` | A JSON file of stored (on-disk) settings values. Uses only the manifest defaults if omitted |
| `--granted=<a,b>` | Overrides the granted permissions (comma-separated). If omitted, every permission declared in the manifest is treated as granted |
| `--stub=<path>` | The path to a JSON **file** of responses for window-scoped/host calls (not inline JSON) |
| `--json` | Machine-parseable JSON output |

The `--stub` file's contents are a "call name → response" map.

```json
{ "notes.current": { "id": "n1", "path": "/notes/오늘.md", "content": "" } }
```

Deliberately leaving out a permission with `--granted` lets you reproduce the rejection path (`PERMISSION_UNGRANTED`) without the app.

## test

Loads the same way as `run`, then **fires one action** and dumps the call sequence that firing produced. Exactly **one** of six trigger flags must be given.

| Flag | What it fires |
| --- | --- |
| `--click=<id>` | A toolbar button click (`onClick`) |
| `--command=<id>` | A command run (`run`) |
| `--event=<name>` | Every subscription `handler` for that event name |
| `--menu=<id>` | A context menu item selection (`run`) |
| `--tray=<id>` | A menu bar tray item click (`run`, no window context or payload) |
| `--selection=<id>` | A selection action run (`run`, evaluated with the same `match` logic as the app) |

It uses `run`'s options (`--settings`, `--granted`, `--stub`, `--json`) as-is, plus `--payload=<JSON string>`. `--payload` is the value carried into the callback, so it has to be valid JSON (otherwise it fails on the spot).

```bash
npm run plugin -- test ./my-plugin --click=copy-path --stub=./stubs.json
npm run plugin -- test ./my-plugin --command=where-am-i
npm run plugin -- test ./my-plugin --event=note:saved --payload='{"path":"x.md"}'
npm run plugin -- test ./my-plugin --menu=bump
npm run plugin -- test ./my-plugin --tray=my-tray-item
npm run plugin -- test ./my-plugin --selection=calc --payload='{"selectedText":"1+1"}'
```

The output appends the trigger result after `run`'s dump — the trigger kind, target, and payload, then each call the trigger produced, listed as either `success` or `rejected (<code>)`.

## validate

Checks whether the manifest is structurally valid. It's not a hand-copied schema — it calls the exact validator the app itself uses (`parseManifest`), so if it passes here, it passes in the app too.

```bash
npm run plugin -- validate ./my-plugin
```

| Code | When |
| --- | --- |
| `MANIFEST_MISSING` | The folder has no `manifest.json` |
| `MANIFEST_JSON_INVALID` | JSON parsing failed |
| `MANIFEST_INVALID` | Structure, field, or permission-name validation failed |
| `ENTRY_MISSING` | The file `entry` points to doesn't exist |
| `ID_DIR_MISMATCH` | The manifest `id` doesn't match the folder name (a condition the app's scan disqualifies) |
| `SETTINGS_DTS_ORPHANED` | Settings were removed but `settings.d.ts` is still there |
| `SETTINGS_DTS_STALE` | `settings[]` changed but `settings.d.ts` is stale |
| `PLUGIN_API_DTS_STALE` | The bundled `plugin-api.d.ts` is older than the canonical version |

The last three go away if you rerun `types`.

## lint

Statically reads the code to catch authoring mistakes. Where `validate` looks only at the manifest, `lint` **cross-checks** the calls `main.js` makes against the manifest's declarations.

```bash
npm run plugin -- lint ./my-plugin
```

What it catches (a partial list of codes):

| Code | What |
| --- | --- |
| `UNKNOWN_CALL` · `REMOVED_CALL` · `RESERVED_CALL` | A `memo.*` call that doesn't exist, was removed, or has no execution path yet |
| `PERMISSION_UNDECLARED` · `UNUSED_PERMISSION` | A permission used but not declared / declared but never used |
| `RENDER_GATE_UNDECLARED` | A render-time gate permission (e.g. `embed:<domain>`) not declared |
| `WRONG_PLUGIN_KIND` | `kind: "action"` but calling a capability-registration call |
| `TOO_MANY_ARGS` | Passing several arguments instead of a single object |
| `MISSING_CATCH` | No `.catch` on a top-level call (warning) |
| `MISSING_RUN` · `MISSING_ONCLICK` · `MISSING_LABEL` · `MISSING_TITLE` | A required field is missing |
| `DUPLICATE_BUTTON_ID` | Registered twice with the same id, replacing the earlier one |
| `INVALID_WHEN` · `UNKNOWN_EVENT_NAME` · `UNKNOWN_SETTING_KEY` · `UNKNOWN_COMMAND_ID` | A `when` key, event name, or settings key outside the closed vocabulary; a settings button pointing at a command id that doesn't exist |
| `UNKNOWN_CONTRIBUTION` · `INVALID_CONTRIBUTION` | An unknown or invalid entry in `contributes` |

## Common Options and Output

| Option | Meaning |
| --- | --- |
| `--json` | Emits machine-parseable JSON to stdout instead of human-readable text |
| `--help` · `-h` | Help |

With no problems, it ends in one line: `✓ <command> <dir> — no problems`. With problems, a header line `N errors, M warnings` is followed by, for each finding, `[error] CODE (file:line:col)` and a message. `--json`'s fixed fields are `command` · `dir` · `ok` · `errorCount` · `warnCount` · `findings`, with `wrote` (scaffold, types), `dump` (run, test), and `action` (test) added per command.

**The exit code** is `1` if there's even one `error`-level finding, `0` otherwise — warnings alone still pass (a rule that isn't 100% certain stays a warning and doesn't block the build). You can use it directly as a failure condition in CI.

## How Far the Checks Go

::: info An honest boundary
`validate`/`lint` do only **static checks** — they don't reproduce execution semantics like registration-close timing or window-context propagation. `run`/`test` reproduce those execution semantics with a headless harness, but iframe/postMessage/CSP isolation itself, and multi-window token routing ("clicked in window A but inserted into window B"), are out of scope — that's what the app's e2e tests cover.
:::

So **the last step is always a real install.** Install that folder through the app's "Settings › Plugins › Local Folder" and check it with your own eyes. While you're iterating, turn on "Load from folder (hot reload)" on the detail screen, and every save re-runs just that one plugin (see [Using Plugins](/en/guide/plugins)).

## Recommended Workflow

```bash
# 1. Skeleton
npm run plugin -- scaffold my-plugin --template=toolbar-button --dir=./my-plugin

# 2. Write the code, then keep the bundled types current
npm run plugin -- types ./my-plugin

# 3. Check registration results without the app → fire one action
npm run plugin -- run  ./my-plugin
npm run plugin -- test ./my-plugin --click=<buttonId>

# 4. Finish with static checks
npm run plugin -- validate ./my-plugin
npm run plugin -- lint     ./my-plugin

# 5. Install it into the app as a local folder and confirm it for real
```

Common mistakes at each step are collected in "Common Pitfalls" in [Authoring for AI](/en/plugin/authoring-for-ai), and the full authoring explanation is in the [Authoring Guide](/en/plugin/authoring/).
