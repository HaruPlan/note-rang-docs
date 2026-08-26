---
title: 'notes · network · Capabilities'
description: 'Covers reading and writing notes, the clipboard, network requests the host sends on your behalf, and registering theme, background, font, and window-control capabilities.'
---

# notes · network · Capabilities

## settings (`settings`) · notes (`notes:read`) · clipboard (`clipboard`)

```js
const tmpl = await memo.settings.get({ key: "template" }); // manifest settings key
await memo.settings.set({ key: "template", value: "{path}" });

// All declared keys at once (a snapshot merged with defaults) — no need to match key names one by one.
const cfg = await memo.settings.getAll(); // { template: "{path}", ... }
// list-type settings come back as an array. Write them back as an array too — the host handles serialization.
const items = await memo.settings.get({ key: "templates" }); // [{ name, body }, ...]
await memo.settings.set({
  key: "templates",
  value: items.concat([{ name: "New", body: "Body" }]),
});

const note = await memo.notes.current(); // { id, path, content } | null   + notes:read
if (note !== null) await memo.clipboard.write({ text: note.path }); // + clipboard

// Duplicates the current note (same content and setting overrides) and opens it as a new note window — the native side performs the duplication/opening.
await memo.notes.duplicate(); // + notes:write   (see the Duplicate plugin)

// Resets this note's own options (background, font size, opacity, pin, etc.) back to the global defaults — the actual reset
// (clearing the override, reapplying it, resyncing the toolbar, and persisting it, plus a confirmation dialog) is performed natively.
// **The name is plural** — there is only `memo.notes.resetOptions()` (the singular `memo.note.resetOptions()` is
// not in the gate and returns UNKNOWN_CALL — see the Reset Options plugin).
await memo.notes.resetOptions(); // + notes:write
```

## Reading all notes (`notes:all-read`)

`notes:read` only opens up "the currently open note plus the full title list." To read the **entire collection**
(full-text search, backlinks, statistics, daily-note-style features), declare the separate sensitive permission
`notes:all-read` — the approval prompt says exactly "Can read the title and content of every note, including hidden
ones," so only ask for it in a plugin that really needs it.

```js
// 1) List — metadata only (no body). This is a host-scoped call, so it needs no window context.
const notes = await memo.notes.list(); // [{ id, title, hidden, createdAt }]
// Hidden notes are included too — filter them out if you want to respect the user's intent to hide them.
const visible = notes.filter(function (n) {
  return !n.hidden;
});

// 2) Body — read one note at a time by id (there's no API that carries the whole collection's bodies at once).
const note = await memo.notes.read({ id: visible[0].id }); // { id, content }
```

- `list` defaults to 500 items and caps at 1000 (a larger request is clamped to 1000). For bigger collections, page
  through with `offset`: `memo.notes.list({ limit: 1000, offset: 1000 })`.
- The id in `read` is the **opaque identifier** `list` returned — not a path — and an id that no longer exists is
  rejected with `code: "NOTE_NOT_FOUND"` (the note you picked may have been deleted in the meantime — read the list
  again). A complete working example: [`docs/plugin/examples/example-note-picker`](/en/plugin/examples#example-note-picker) —
  pick from a list and insert its body at the cursor.

### notes.write — writing to a note that isn't open (`notes:write`)

Unlike `editor.insertText`, which writes to the **cursor of an open window**, `memo.notes.write` writes directly to
**any note by id** found via `notes.list` (a host-scoped call that needs no window context — the same kind as
`notes.list`/`notes.read`). The permission is the **same `notes:write`** as `editor.insertText` (no separate
permission was created for it).

`mode` decides how destructive it is:

- **`append` (the default when omitted)** — appends to the end of the body. Non-destructive, low friction.
- **`overwrite`** — replaces the entire body. Destructive, but the host snapshots the previous body into the app's
  own **recovery slot before overwriting it**, so it can be undone (memo has no undo and no trash, so this snapshot
  is the only safety net — recovery is owned by the app, and no snapshot-access API is exposed to plugins).

`id` must be the **opaque identifier** that `notes.list` gave you — a path-shaped value (containing a separator,
`..`, or `:`) is rejected with `INVALID_ARGS` (path resolution is the host's exclusive job, blocking access outside
the vault). A nonexistent id gets `NOTE_NOT_FOUND`.

```js
// Append one line to the end of a note that isn't open (non-destructive).
await memo.notes.write({
  id: "note-id",
  content: "\nAppended line",
  mode: "append",
});

// Overwrite the whole body — the previous body is snapshotted to the recovery slot before it's overwritten.
await memo.notes.write({
  id: "note-id",
  content: "New full body",
  mode: "overwrite",
});
```

## network (`network:<domain>`) — https requests the host sends on your behalf

`memo.network.fetch` sends an https request to an external server. **The sandbox has no direct network access, so
the host (Rust) makes the request on your behalf and hands back the response.** That's why approval is granted
**per domain**: you must declare and be granted `network:<host>` separately for each host in the URL (e.g.
`network:api.github.com`), and you can't reach a host outside what's declared.

```js
const res = await memo.network.fetch({
  url: "https://api.github.com/zen", // https only. Needs the network:<host> permission for this host
  method: "POST", // GET if omitted. Only GET·POST·PUT·PATCH·DELETE·HEAD
  headers: [{ name: "Accept", value: "application/json" }], // both request and response are { name, value }[]
  body: JSON.stringify({ a: 1 }), // string only (stringify objects yourself)
});
// res = { status, headers: [{ name, value }], body }
// Redirects aren't followed — a 3xx status comes back as-is, with Location in headers.
if (res.status >= 200 && res.status < 300) {
  // res.body is a string (up to 5MiB)
}
```

What the host enforces (a plugin can't work around any of this):

- **https only** (`NETWORK_SCHEME`) · **6 allowed methods** (`NETWORK_METHOD`).
- **SSRF blocking** — an address that resolves to a private/internal IP, a link-local address, or a cloud metadata
  endpoint (e.g. 169.254.169.254) is rejected with `NETWORK_BLOCKED`. The DNS-resolved IP is pinned too, to block
  rebinding.
- **No redirect following** — a 3xx response is returned as-is (following it would bypass the checks). Calling again
  with the new URL runs domain approval and SSRF checks from scratch for that URL as well.
- **No credentials forwarded** — the request goes out fresh, without the app's cookies or auth. The host strips
  `Host`, `Cookie`, `Authorization`, and similar request headers (blocking credential injection and pin bypass).
- **Limits** — 5MiB response (`NETWORK_TOO_LARGE`) · 30-second request timeout (`NETWORK_TIMEOUT`).

Always branch on `err.code` for a failure — never on the message text (which is in Korean). A complete working
example: [`docs/plugin/examples/example-network-fetch`](/en/plugin/examples#example-network-fetch) — inserts one
line from a public API's response at the cursor.

## theme (`theme`) · background (`background`) · font (`font`)

```js
memo.theme.register({
  // Hex only. Semantic colors (accent, danger, warning) take a single value shared by light and dark.
  // Surface colors (surface, card, border, text, panel, panel-text) are given separately for light (`<key>`) and
  // dark (`<key>-dark`), since the chrome follows the system appearance. A token you don't provide falls back to CSS.
  // panel/panel-text are the background/text color for the note list & search panel window only (the settings window
  // uses surface/text).
  tokens: {
    accent: "#37506a",
    danger: "#c0392b",
    warning: "#b7791f",
    surface: "#fbfbf8",
    "surface-dark": "#1f1f1f",
    card: "#ffffff",
    "card-dark": "#2b2b2b",
    border: "#dcdcd6",
    "border-dark": "#454545",
    text: "#1f2328",
    "text-dark": "#ededed",
    panel: "#fbfbf8",
    "panel-dark": "#1f1f1f",
    "panel-text": "#1f2328",
    "panel-text-dark": "#ededed",
  },
});
memo.background.register({
  swatches: ["#e5dbc3", "#fdf6e3"],
  autoTextContrast: true,
});
memo.font.register({
  families: [
    { label: "Serif", stack: "Georgia, 'Times New Roman', serif" }, // stack is a CSS font stack
  ],
  includeSystem: true, // also add fonts installed on the OS as candidates (the host enumerates the list)
});
```

> **Theme sandbox constraint**: a plugin selected as the active theme runs a different, narrower execution path than
> other code plugins — the **only** call available on that path is `theme.register`. Any other call is **rejected**
> with `Theme plugins can only use theme.register: <call name>`, even if you declare the permission in the manifest
> and it passes the gate (`background.register`, `font.register`, `editor.*`, `window.register`, and other
> pure-registration calls are no exception — the theme sandbox is torn down the instant it collects the
> registration, so there's no place for a resident capability to live). This isn't a permission problem, it's a
> structural constraint of the theme execution path — write a theme as pure declarative code that registers only
> color tokens.
>
> If you also want to ship background or font capabilities, **split them into a separate plugin** and turn it on
> from the "Plugins" list — the `background.register`/`font.register` examples above are calls that work on the
> execution path of an ordinary code plugin, not a theme.

A theme is a low-risk code plugin that declares only the `theme` permission (see
[`SJ_D`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/themes/SJ_D/)). Background
([`background`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/background/)) and font
([`font`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/font/)) are optional capability
bundles cut from the same cloth — they supply note background swatches and font-picker candidates in Settings
respectively, and turning the plugin off removes that capability (falling back to a fixed background / the system
font). `font`'s `stack` is filtered for CSS-escape characters (`` ;{}<>` ``) at registration time, blocking style
injection.

Unlike background and window controls, **fonts can be supplied by multiple plugins at once** — candidates form a
union that preserves registration order, and when the same `stack` is registered twice, only the first registration
wins. Even without turning off the bundled "Font" plugin, an external font plugin's candidates are added right
alongside it.

`includeSystem: true` is **a switch, not a list** — scanning the fonts installed on the OS and labeling their origin
(whether it's an installed font, whether it contains Hangul, what its localized name is) is the host's job. That's
what lets the font picker in Settings reliably split fonts into "Default," "Korean," and "Installed Fonts" groups,
without a list of hundreds of entries crossing the sandbox boundary. For the same reason, even if you put `system`,
`korean`, or `alias` directly on an entry, they're **stripped at registration time** (host-owned fields).

An installed font's name uses the font file's English name (the canonical name CSS matches on). Its localized name
is kept separately as `alias` and used **only for search** — so a row that displays as "NanumGothic" also matches a
search for "나눔" ("Nanum").

## window (`window-control`)

```js
// Declares that this plugin "provides" a window control (opacity slider, always-on-top toggle, show-on-all-desktops
// toggle) in the note toolbar. Only the control id is declared here — the actual window control (applying opacity,
// etc.) is performed by the native note window.
memo.window.register({ controls: ["transparency"] }); // transparency | always-on-top | all-desktops
```

> **Don't mix these up**: `memo.window.register` (singular `window`) and `memo.windows.open` (plural `windows`) are
> one letter apart but completely different APIs. `window.register` is a low-risk (`window-control`) declaration
> meaning "I provide this window control," while `windows.open` is a sensitive (`windows`) permission meaning
> "open an arbitrary window," and it's a reserved call not yet wired into the bridge (see the "Status" column in the
> call table above). A typo or an autocomplete slip sends you down the wrong permission-check path, or gets silently
> rejected, so double-check the spelling.

Transparency, always-on-top, and all-desktops are each a **toggleable capability bundle**
([`transparency`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/transparency/) ·
[`always-on-top`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/always-on-top/) ·
[`all-desktops`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/all-desktops/)) — turn
one on and its control appears in the note toolbar; turn it off and the control disappears, with the feature
reverting to its default (the same pattern as background and font). Transparency and all-desktops depend on macOS's
`NSWindow`, so they declare `platforms: ["macos"]` (auto-disabled on other OSes).
