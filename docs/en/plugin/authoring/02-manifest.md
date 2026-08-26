---
title: 'manifest.json'
description: "Covers the manifest's required and optional fields, self-localization (nls), supported OS (platforms), and the settings schema (settings[])."
---

# manifest.json

```jsonc
{
  "id": "my-plugin", // lowercase letters, digits, ._- (must start with a letter/digit). Globally unique
  "name": "My Plugin", // display name
  "version": "1.0.0",
  "entry": "main.js", // code file name (always main.js)
  "permissions": ["editor"], // see the "Permissions" table below
  "settings": [
    // optional — shows a ⚙ form in the settings window when present
    {
      "key": "greeting",
      "label": "Greeting",
      "type": "text",
      "default": "Hello",
      "options": [],
    },
  ],
}
```

The manifest is validated on load — a missing required field, a malformed id, or an **unknown permission** gets it rejected. The canonical source for every field is [`docs/plugin/manifest.schema.json`](/plugin/manifest.schema.json) (JSON Schema 2020-12). Point a single `"$schema"` line at the top of your manifest at that file's (reachable) path and your editor gives you autocomplete and live validation. **Unknown fields are ignored, not rejected** (forward compatibility for an older host reading a newer manifest).

## Other Fields (All Optional)

| Field | What it means | What it does today |
| --- | --- | --- |
| `summary` | One-line subtitle in the plugin list | Row subtitle in the list + subtitle in the detail view |
| `settingsCategory` | The category name this plugin is grouped under in the settings tree | Groups it in the tree |
| `settingsDescription` | Intro text at the top of the settings page | Shown on the settings page |
| `kind` | `"capability"` (registers a theme, background, font, or window-control capability) or `"action"` (everything else, the default) | **Capability gate** — an `action` plugin's capability registrations are rejected |
| `minHostVersion` | The minimum Note Rang app version required (semver) | **Warns on install** (doesn't block) |
| `purpose` | A one-line summary of what this plugin does (80 characters or fewer). Self-reported, so it isn't verified | Format-checked only (no screen shows it yet) |
| `llmContext` | Markdown (2KB or fewer) summarizing exposed capabilities, setting keys, and example calls. Unlike the README, the **only** file that is **always** installed alongside the plugin | Format-checked only (no path shows or exposes it yet) |
| `permissionReasons` | `{ "clipboard": "Used for the copy button" }` — a reason per permission (each value 200 characters or fewer) | Format-checked only (not yet shown alongside the approval screen) |
| `nls` | locale code (+ `"default"`) → {key → string} — see "Plugin Self-Localization (`nls`)" below | Resolves `%key%` once right after parsing and reflects it on screen |

> "Format-checked only" means **installation is rejected if the format is wrong, but it doesn't change behavior yet.** The three fields below are like that right now: `purpose`, `llmContext`, and `permissionReasons` **have no screen that reads them, so they're simply unused for now.** Fill them in now and they'll be used as-is once that behavior is wired up, and they're already useful for a person or an AI trying to understand a plugin from the manifest alone — just **don't write code that depends on behavior that doesn't exist yet.**

Use semver (`major.minor.patch`) for `version` — update/downgrade detection depends on this format.

## Plugin Self-Localization (`nls`) — Optional

Use `nls` when you want strings that **the author writes directly into the manifest** — like the plugin's name or a settings label — to adapt to the user's locale. This is different from `contributes.translations` (a language pack — where **another** plugin translates the app's built-in UI strings): `nls` only covers **this plugin's own** strings, and stays entirely within this manifest.

```jsonc
// manifest.json
{
  "id": "my-plugin",
  "name": "%plugin.name%",
  "settingsDescription": "%plugin.desc%",
  "nls": {
    // "default" is required whenever nls is used — the fallback when %key% isn't found in the active locale.
    "default": { "plugin.name": "내 플러그인", "plugin.desc": "설명" },
    "en": { "plugin.name": "My Plugin", "plugin.desc": "Description" },
  },
}
```

- **Target fields** (only the ones actually rendered on screen): `name`, `summary`, `settingsCategory` (only really matters for a custom category — the 9 identifiers the host already knows get overwritten with its own localized name regardless), `settingsDescription`, and the settings field's `label`, `description`, `placeholder`, `itemLabel`, `itemNamePlaceholder`, `itemBodyPlaceholder`, `confirm`, `hints[].label`, and — only for the **object form** of `options[]` (`{value,label,description}`) — its `label` and `description`. `purpose`, `llmContext`, and `permissionReasons` aren't targets, since as the table above shows, they aren't shown on any screen yet.
- **The string shorthand form of `options` is not a target.** Resolving a shorthand like `["red", "blue"]`, where the value and label are the same, would make the stored user selection itself vary by locale and break — to localize it, use the canonical form `{ "value": "red", "label": "%color.red%" }` instead (`value` is never resolved).
- **Resolution rule**: only a string that's exactly in `%key%` form (starts and ends with `%`) is a target. Lookup order is: the active locale's dictionary → the `default` dictionary → the raw string (`%key%` shown as-is, making the gap visible). A plain string not wrapped in `%`, and a manifest that has no `nls` field at all, are 100% unchanged (backward compatible).
- **When resolution happens**: for an installed (sideloaded) plugin, the list and detail views resolve it once, right after receiving the manifest over IPC (`resolveInstalledPluginNls`). Bundled (built-in) plugins are resolved with the same rule, but the consumption point differs — the bundled list and settings pages in `settings/settings.ts` resolve it using the active locale at call time (`resolveBuiltinPluginNls`/`resolveBuiltinThemeNls`, `src/plugin/builtin/index.ts`). `README.<locale>.md` also works for bundled plugins (`import.meta.glob` collects the variants too).
- If you need to know the current locale in code (e.g. for a conditional branch that's hard to express as `%key%`), use `memo.i18n.locale()` (no permission required) — see the call table below.

## Supported OS (`platforms`) — Optional

If a plugin only works on a specific OS, declare its supported OS like `"platforms": ["macos"]` (values: `macos`, `windows`, `linux`). **If omitted, it's treated as supporting every platform.** If the current OS isn't in the list, the plugin is **automatically disabled** — the central host doesn't run it (it's excluded from the snapshot), and the settings list shows it with a "🍎 macOS only" badge and a locked, grayed-out toggle ("Not available on your device's OS, so it's automatically off"). Its saved active state is preserved — it's restored once the plugin is moved to a supported OS. Example: a feature like window transparency or Show on All Desktops, which depends on macOS's `NSWindow`.

## Settings Fields (`settings[]`)

| Field | Description |
| --- | --- |
| `key` | The storage key for the value (read with `memo.settings.get(key)`) |
| `label` | The UI label |
| `type` | `"text"` · `"textarea"` · `"toggle"` · `"select"` · `"list"` · `"number"` · `"button"` (see the table below) |
| `default` | The default value (text/textarea/list → string, toggle → boolean, number → number, select → an `options` `value`) |
| `options` | The select choices (`[]` for every other type) — `string[]` or `{ value, label?, description? }[]` |
| `description` | Help text below the input (optional) |

Type-specific extra fields (only meaningful for that type — given to another type, they're ignored):

| Field | Used by type | Description |
| --- | --- | --- |
| `placeholder` | text, textarea | Input placeholder (optional) |
| `itemLabel` | list | The singular name for one item — used in the "+ Add {itemLabel}" button and the empty-state text (optional, defaults to "Item") |
| `itemNamePlaceholder` | list | Placeholder for the item name input (optional) |
| `itemBodyPlaceholder` | list | Placeholder for the item body textarea (optional) |
| `hints` | list | `{ token, label? }[]` — keyword chips that can be inserted into the body (clicking inserts `token` at the cursor position, optional) |
| `min` `max` `step` | number | Lower bound, upper bound, and step size (optional). The value is clamped to `min`/`max`, and `min` is the default if `default` isn't set |
| `command` | button | **Required** — the command id to run when clicked (one registered with `memo.commands.register({ id })`). The manifest is rejected if it's missing or empty |
| `confirm` | button | A confirmation message the settings window shows before running (optional). Use it for actions that can't be undone |

> **Substitution preview (no declaration needed).** If a `text` or `textarea` value contains
> `{path}` or `{content}`, the settings form draws a **line with the value substituted in** just
> below the input, redrawn on every keystroke (`This is {path}.` →
> `Preview: This is /Users/me/Memo/notes/note.md.`). These two tokens aren't something a plugin
> invents — they're app concepts (the note's path and body), so the host already knows what they
> mean, and you don't need to declare anything in the manifest. **Unknown tokens are left
> untouched** — if a field contains none of the known tokens, the preview line simply doesn't
> appear, so a field that uses `{foo}` for something else will never show a made-up value. The
> value is an example, not a real note (there's no note in the settings window) — since what
> you're checking is "did I write the variable correctly, and how do line breaks look," an example
> is enough.

`button` is **the only field type with no value**. It places a single button in the settings form,
and pressing it runs the command that `command` points to — there's no separate button-only
callback API. Because the settings button and a keyboard shortcut run the same command, the
handler, permission gate, and diagnostics are all one and the same, and there's no value to read
with `memo.settings.get` (its key never appears in the state file).

```jsonc
// manifest.json — settings[]
{
  "key": "clearCache",
  "type": "button",
  "label": "Clear Cache",
  "command": "clear-cache",
  "confirm": "Are you sure you want to clear it?",
}
```

```js
// main.js
memo.commands.register({ id: "clear-cache", title: "Clear Cache", run: function (memo) { … } });
```

> **The settings window has no note.** A command run through this path has no window context, so
> window-scoped calls (`ui.toast`, `notes.current`, `editor.*`, `clipboard.*`) fall onto a
> fallback contract — if there's a most-recently-used note window, the call goes there; if not,
> it's `null` rather than an error. That fallback also has an idle expiry (see "Window Context"
> below): once 5 minutes have passed since the last activity, **sensitive-permission calls** are
> rejected with `CONTEXT_UNAVAILABLE` (the "fix it and immediately click the button" flow falls
> well within that window). So settings buttons are the best fit for **actions that don't need a
> window** — clearing a cache, recomputing a value, resetting external state.
>
> **Report the result through `memo.runtime.log` — that's the settings button's user-feedback
> channel.** Right after the click, the settings window watches for up to 2 seconds for any
> diagnostic the plugin leaves, and if one arrives, it renders that sentence verbatim in the
> **status line below the button** (if nothing is left, it ends with "no result was left"). A
> toast never reaches the person who clicked from this path — if there's a fallback note window,
> it appears **there**, and otherwise it appears nowhere. So write this line as **one sentence
> meant for a human to read**, not an author's note-to-self (say what it did on success, and what
> to do on failure), and if you have locales, make it a translation target. Don't dump a large
> value like a note body verbatim — trim it to a length or a summary (the diagnostic channel isn't
> where a note body belongs).
>
> `when`'s static keys (`platform.*`, `plugin.<id>.enabled`, `settings.<key>`) are **evaluated
> exactly as normal** from a settings button too — the only one held back is `note.isEmpty`, which
> needs to inspect a note window's state. If a command has even one `note.isEmpty` or
> `destructive: true` (there's no note window to show a confirmation popup in), it won't run from
> a settings button, and the reason is left in the diagnostics — if you need confirmation, use the
> field's `confirm` instead, and don't gate a settings-button command on `note.isEmpty`.
> Canonical example: [`example-settings-button`](/en/plugin/examples#example-settings-button).

`list` lets the user add, edit, and delete several "items" (a name + a body) through a card UI (a
dedicated editor the settings window draws for you). The value a plugin receives is a **`{ name,
body }[]` array** — the host owns the serialization format and parses it at the boundary. Writing
works the same way: just pass the same array back (`memo.settings.set({ key, value: [{ name, body
}] })`), and even if a name has `=` mixed into it, the host sanitizes it, so a plugin has no reason
to guard against header-syntax collisions. The bundled
[`template`](https://github.com/HaruPlan/note-rang/blob/main/src/plugin/builtin/plugins/template/main.js)
plugin is a real example.

> On disk, it's still stored as a single blob — `=== name ===\nbody` blocks joined by blank lines
> (which is why `default` is written as a string in that blob format) — but that serialization
> belongs to the host alone, and a plugin only ever sees the structured `{ name, body }[]`.
>
> **The argument is a single object, and only that (strict).** Only `memo.settings.get({ key:
> "..." })` is valid. The string shorthand `settings.get("key")` is rejected with `INVALID_ARGS`,
> and the `{ key, raw: true }` escape hatch that used to hand back the raw stored blob is gone
> (`raw` is ignored, and you always get the structured array). Plugins that had their own parser
> now also receive the host-parsed `{ name, body }[]`.

`select`'s stored value is **always the `value` from `options`**, while what the user sees is the
`label`. The shorthand `"options": ["A", "B"]` is interpreted as shorthand for `{ value: "A",
label: "A" }`, so existing manifests remain valid as-is. Splitting the label from the value (e.g.
`{ value: "cursor", label: "Cursor position" }`) means you can polish the display text later
without orphaning the stored value. If a stored value falls outside the option list, the host
doesn't discard it — it keeps it as-is (so the user's selection doesn't reset if the schema drifts
briefly during development — data protection). There's no automatic label-to-value migration
(removed in the pre-release strictness pass — there's no legacy data where the stored value was
literally the label).

**The manifest is canonical for defaults.** If there's no stored value, the host merges in
`default` for you, so don't re-declare a default in `main.js`. To read several keys at once,
`memo.settings.getAll()` returns a single snapshot with every declared key filled in.

Settings values are persisted **locally on the device**. When a value changes, the host rebuilds the plugin and note windows refresh.

The settings UI appears as this plugin's own page in the settings window's **left-hand tree** (the
detail view only shows an "Open Settings →" link). Declare a category in the manifest like
`"settingsCategory": "Tools"` and it's automatically grouped under that name in the tree (grouped
under "Plugins" if omitted). A plugin can't touch the DOM — it only declares a schema and a
category, and the host draws the tree and the form for it.
