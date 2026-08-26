---
title: 'contributes, Inline Patterns & Security'
description: 'Covers declarative registration with just the manifest, no JS (contributes and language packs), the shape, click behavior, and styling of inline patterns, and what the sandbox blocks.'
---

# contributes, Inline Patterns & Security

## Declarative manifest contributions — `contributes`

Registration done with **just the manifest, no JS**.

```jsonc
{
  "id": "my-plugin",
  "entry": "main.js",
  "permissions": ["editor"], // Still needs the permission even when declarative
  "contributes": {
    "inlinePatterns": [
      {
        "id": "hl",
        "open": "==",
        "close": "==",
        "style": { "fontWeight": "700" },
      },
    ],
    "completions": [{ "id": "wiki", "trigger": "[[", "wrap": "[[%]]" }],
    "blockEmbeds": [/* same arguments as editor.registerBlockEmbed */],
    "windowControls": ["transparency"], // window.register({controls}) — window-control + kind:"capability"
  },
}
```

| Kind             | Corresponding call             | Permission needed                       |
| ---------------- | ------------------------------- | ---------------------------------------- |
| `inlinePatterns` | `editor.registerInlinePattern`  | `editor`                                 |
| `completions`    | `editor.registerCompletion`     | `editor`                                 |
| `blockEmbeds`    | `editor.registerBlockEmbed`     | `editor` (+ `embed:<domain>` when it renders) |
| `windowControls` | `window.register`'s `controls`  | `window-control` + `kind: "capability"`  |
| `translations`   | **None** (the core reads it directly) | `i18n` + `kind: "capability"`      |

The first four have arguments and fields **exactly identical** to their corresponding call. `translations` is
different in kind, so it's explained separately below.

- The host registers this data through the **same gatekeeper, same validator** it uses after `main.js` finishes
  running. Without the permission, a declarative registration is rejected the same way a runtime one would be.
- If the same id appears in both the manifest and `main.js`, **the manifest wins** (it's the side that passed static
  validation). The fact that it was overridden is left in the diagnostics channel.
- If every contribution lives here and the `entry` file is empty, the host **doesn't even spin up a sandbox** for it
  (zero boot cost, zero JS timing failure modes).
- An unknown kind, typos included, doesn't get the manifest rejected — it's silently ignored, but diagnostics and
  `npm run plugin -- validate <folder>` surface it.
- **What's excluded, and why**: `background` (first-wins) and `font` (first-registered `stack` wins) depend on
  registration **order** for their merge, and toolbar buttons and commands need a handler function, which can't be
  expressed in JSON.

### Language packs — `contributes.translations`

Supplies the app's UI text (keys from `src/i18n/ko.json`) in another language. **The declaration is the whole
contract — there's no corresponding runtime registration API.** A language pack's substance is dictionary data, not
code, so the core reads the installed manifest directly and supplies it to each window (neither the plugin sandbox
nor the host is in the path — which is why the first screen already renders in that language before anything else
runs).

```jsonc
{
  "id": "language-pack-fr",
  "entry": "main.js", // Leave this empty — there's no code to run
  "kind": "capability",
  "permissions": ["i18n"],
  "contributes": {
    "translations": [
      {
        "locale": "fr", // BCP47 lowercase simple form (fr, pt-br). Uppercase or underscores are rejected
        "label": "Français", // The name shown as-is in the language dropdown
        "entries": { "panel.search.placeholder": "Rechercher" },
      },
    ],
  },
}
```

- **Four conditions must all hold for it to be collected** (if even one is off, it is **silently not collected — no
  error** — so always check first with `npm run plugin -- lint <folder>`): the plugin must be enabled · it must
  support the current OS (`platforms`) · `kind` must be `"capability"` · the `i18n` permission must be declared.
- `entries` is a flat key-to-string map, capped at **256KB** serialized. A key whose value isn't a string is
  dropped — only that key.
- **Content validation happens at consumption time**: each window checks against the baseline (ko) dictionary, and a
  sentence whose `{placeholder}` set differs from ko's, or a key ko doesn't have, is **silently dropped — only that
  key** (one bad sentence doesn't kill the whole pack). If one entry — one element of `translations[]` — is
  malformed, only that entry is skipped.
- **Codes that can't be overridden**: `ko` (the baseline language), and the code of any bundled language pack that's
  currently **enabled** (e.g. `en`). If the user turns a bundled pack off, its code frees up, and a community pack
  can fill it in instead.
- If multiple packs supply the same code, later ones **overwrite earlier ones key by key**, ordered by plugin id
  alphabetically (last-wins).
- The source of truth for the key list is the app repo's `src/i18n/ko.json`, and a working example lives at
  `docs/plugin/examples/language-pack-en/`.

---

## Inline patterns — shape and click behavior

A pattern is **two segments** (`open`…`close`) by default; give it `mid` and it becomes **three segments**
(`open`…`mid`…`close`), producing two captures. This is how you express a shape like `[text](url)`, where the text
to display and the click target sit in different segments.

| Field    | Meaning                                                                 |
| -------- | ------------------------------------------------------------------------ |
| `mid`    | Middle delimiter (optional). Provide it and the pattern becomes three segments. |
| `label`  | Which segment stays on screen (`"first"` by default). The rest hides along with the delimiters. |
| `target` | Which segment is the click target (`"second"` by default with three segments, `"first"` with two). |
| `action` | Click behavior (`"open-note"` by default, `"open-url"`, or `"none"`).   |

**Each action needs a different permission.** `"open-note"` needs `notes:read` + `windows` (opens the note whose
title matches the target segment — a wikilink), `"open-url"` needs `browser:open` (opens it in the system's default
browser), and `"none"` needs no permission and only applies styling.

> **Without the permission, that pattern's action quietly becomes `"none"`** — registration still succeeds and the
> style still applies, but the link affordance (pointer cursor, clickability) doesn't attach. This is so you never
> end up with a fake link that does nothing when clicked. If "the style shows up but clicking doesn't do anything,"
> check the permission grant first.

A delimiter must be a non-empty string of 8 characters or fewer, and can't contain a newline. Break either rule and
registration is rejected with `INVALID_ARGS` — which field, and why, is left in the error message and diagnostics.
Using `"second"` for `label`/`target` without providing `mid` is rejected the same way.

::: v-pre
**A pattern inside a pattern gets drawn too (nesting).** Another match that falls **entirely inside** the segment
(`label`) that the winning match leaves on screen isn't discarded — it renders right along with it. The wikilink
inside `{{See [[Title]]\|#3a5}}` stays colored and stays clickable (its inner delimiters hide too). The
overlap-resolution rule itself doesn't change: when two matches start at the same spot, the more specific pattern
wins, and a match that only **partially** overlaps — starting inside and closing outside — is still discarded.
Nesting resolves up to two levels below the top level.
:::

You could register the Markdown link shape as-is with `open: "["`, `mid: "]("`, `close: ")"`, but **the core's live
preview already renders Markdown links in the body** (it's syntax-tree based, so it correctly excludes code fences
and `[[wikilinks]]`). If two things decorate the same span, it's hard to predict which one gets the click, so a
plugin is better off using its own delimiters.

---

## Inline pattern styling

`registerInlinePattern`'s `style`/`styleHover` are a **structured whitelist** — you can't pass a raw CSS string or a
selector. The host validates the values and injects them into the note window as a `.cm-x-<plugin>-<pattern>` rule.

**Color-value properties** (`color`, `backgroundColor`, `borderColor`) accept a safe literal (hex, numeric
`rgb()`/`rgba()`) or a **semantic token**. The host resolves a token to an app variable, so it tracks the theme and
stays legible against the background:

| Token                                | Resolves to                              |
| ------------------------------------- | ------------------------------------------ |
| `accent` / `danger`                   | The active theme's accent/danger color      |
| `contrast`                            | An opaque color contrasting with the background |
| `contrast-border` / `contrast-fill`   | A low-opacity contrast color (for a border/fill) |

**Allowed properties** (camelCase): `color` · `backgroundColor` · `borderColor` · `borderWidth` · `borderStyle` ·
`borderRadius` · `padding` · `textDecoration` · `textUnderlineOffset` · `verticalAlign` · `fontSize` · `fontWeight` ·
`fontStyle` · `fontFamily` · `filter` (`none`, `blur()`) · `transition` · `cursor` · `opacity`.

A property outside the whitelist, `url()`, `expression`, a raw `var()`, and the like are silently dropped. See
[`kbd`](https://github.com/HaruPlan/note-rang/blob/main/src/plugin/builtin/plugins/kbd/main.js) (contrast token) ·
[`wikilink`](https://github.com/HaruPlan/note-rang/blob/main/src/plugin/builtin/plugins/wikilink/main.js) (theme
accent color) for examples.

---

## Security model — what a plugin can't do

- **No direct reach into the app** — an opaque-origin iframe, so it can't touch the note DOM, app data, or files.
  Extending the app goes only through structured `memo.*` calls.
- **Can't target a selector** — styling applies only to the plugin's own decoration (no hijacking app/CodeMirror
  classes).
- **Undeclared or ungranted calls are blocked** — the gatekeeper inspects every call, and only lets it through once
  it passes.
- **Can't supply a regex** — an inline pattern only takes a delimiter (open/close); the host escapes it as a literal
  (blocking ReDoS).
- **Embed domain gate** — a block embed renders only when its final URL's domain matches a granted
  `embed:<domain>`.

For the full rationale, see the "Plugin Security" section of
[`README.md`](https://github.com/HaruPlan/note-rang/blob/main/README.md).
