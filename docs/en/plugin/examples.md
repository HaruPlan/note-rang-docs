---
title: Examples
description: 11 minimal plugin examples you can copy and start from — each shows a single memo.* call.
---

# Examples

Each folder is a **minimal single-API demo** that shows one `memo.*` API (at most two or three) — and doubles as a test fixture for the CLI/harness (the app repository's `src/cli/memo-plugin/cli.test.ts`, `scaffold.test.ts`, and `run-cmd.test.ts` call specific examples by hardcoded reference, and `src/plugin/examples.test.ts` verifies every one of them on every commit).

- `manifest.json` passes the real validator (`parseManifest`)
- Every `memo.*` call `main.js` makes **exists** (isn't reserved) and its permission is declared in the manifest
- No permission is declared and then never used
- Running `main.js` **through the real permission gatekeeper and registration collector** produces the expected registrations and calls

In other words, these examples aren't "code that used to work" — they're **code proven to work right now**. That said, each one only shows how to call a single `memo.*` API; it doesn't show how a real feature weaves together multiple calls, settings, and permissions. The bundled plugins are the real-usage example for that (see [below](#for-real-functionality-look-at-the-bundled-plugins)).

::: info File links on this page
The `manifest.json` and `main.js` links in each section are **original files** copied verbatim from the app repository and served by this site (refreshed by `npm run sync` in the docs repository). To download a whole folder, use the GitHub link.
:::

## Example List

| Example (= folder name = manifest `id`) | What it shows |
| --- | --- |
| [example-starter](#example-starter) | The smallest complete example — the three-step skeleton: register → `runtime.ready()` → `.catch` |
| [example-toolbar-button](#example-toolbar-button) | A toolbar button + bound `memo` + a settings default + surfacing failure to the user |
| [example-window-calls](#example-window-calls) | Safely running several window-scoped calls in sequence (why `Promise.all` + the global is dangerous) |
| [example-settings-button](#example-settings-button) | An action button in a settings form (`type: "button"` → `commands.register`) and the contract for running without a window |
| [example-note-picker](#example-note-picker) | A minimal use of `notes:all-read` (listing and reading every note) |
| [example-headless-test](#example-headless-test) | A button + settings + an event subscription — how to test it without the app, using the headless harness (`memo-plugin run`/`test`) |
| [example-scaffold-output](#example-scaffold-output) | The exact output of `memo-plugin scaffold` — walks through the `memo-plugin types` workflow for bundling type definitions |
| [example-network-fetch](#example-network-fetch) | A minimal use of `memo.network.fetch` — per-domain permissions, https-only, SSRF blocking, and no credentials forwarded |
| [example-note-append](#example-note-append) | A minimal use of `notes.write` (mode: `append`) — non-destructive appending |
| [example-status-menu](#example-status-menu) | A minimal use of `ui.addStatusItem`/`ui.updateStatusItem`/`ui.addMenuItem` |
| [language-pack-en](#language-pack-en) | A minimal use of `contributes.translations` — a declaration-only language pack template |

## How to Use Them

1. Copy the whole folder.
2. Change `id`, `name`, `summary`, and `purpose` in `manifest.json` to your own, and **make the folder name match the `id`** (an installed plugin lives in a folder named after its `id`, and the scan rejects any folder whose name doesn't match). The `id` must be globally unique.
3. **If you register a theme, background, font, or window-control capability, change `kind` to `"capability"`.** Every example that doesn't use a capability is `kind: "action"`; leave it that way and register a capability anyway, and the runtime rejects all of it with `WRONG_PLUGIN_KIND` (`lint` catches this).
4. Editor autocomplete: each example's `manifest.json` and `main.js` point at the source-of-truth specs using **relative paths** that only resolve while the folder sits inside the app repository (`"$schema": "../../manifest.schema.json"`, `/// <reference path="../../api-reference.d.ts" />`). Copying the folder out of the repository breaks those paths, so from the repository root run `npm run plugin -- types <copied-folder>` on your copy — it copies [api-reference.d.ts](/plugin/api-reference.d.ts) and [manifest.schema.json](/plugin/manifest.schema.json) into that folder for real and swaps the reference to a local path (`./plugin-api.d.ts`); this has no effect at runtime.
5. Install that folder into the app from "Settings › Plugins › Community" (Choose Folder…).
6. From the repository root, check your own output with `npm run plugin -- lint <folder>` (calls that don't exist, undeclared permissions, argument counts, the `kind` gate, **render-time-gated permissions**, and more). `validate` only looks at the manifest.

::: warning Parsing `--json`? Use `--silent`
When a machine parses the output (an AI agent, CI), use **`npm run plugin --silent -- lint <folder> --json`** — without `--silent`, npm's run banner (two lines starting with `> memo@0.1.0 plugin`) gets prepended to the JSON and kills `JSON.parse`. To avoid the banner entirely, call `node src/cli/memo-plugin/cli.ts lint <folder> --json` directly.
:::

The full contract (per-call arguments, return values, permissions, error codes) is in [api-reference.json](/plugin/api-reference.json); the human-readable explanation is in the [Authoring Guide](/en/plugin/authoring/).

## example-starter

**Example: Starter** — renders text wrapped in `==emphasis==` with a yellow highlighter style.

`kind: "action"` · permission `editor` · no settings

Shows the three-step skeleton of a memo plugin.

1. **Register** — `memo.editor.registerInlinePattern({ id, open, close, style })`
2. **Declare done** — `memo.runtime.ready()`
3. **Log failure** — `memo.runtime.log` in `.catch`

Why these three steps:

- **Registration is only valid at boot time.** Registration closes at whichever comes **first**: the moment `memo.runtime.ready()` is called, or the bootstrap's quiet-wait fallback (once pending calls hit zero, plus one more tick, capped at 3 seconds). Rely on the fallback and a later async init (`settings.getAll().then(...)`) can silently drop its registration.
- **Without `.catch`, failures vanish.** A plugin is a blob script running in an opaque-origin iframe, so you can't attach devtools. Leave a rejected promise unhandled and nothing shows up in the console either (the host separately logs the bridge rejection and surfaces it under "Recent Errors" on the plugin's detail screen, but narrowing down the cause is still on the author's own message).
- **Style is a structured value.** You can't pass a CSS string or a selector. The host validates the value and injects it under a `.cm-x-<plugin>-<pattern>` rule.

Files: [manifest.json](/plugin/examples/example-starter/manifest.json) · [main.js](/plugin/examples/example-starter/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-starter)

## example-toolbar-button

**Example: Toolbar Button** — adds a 📋 button to the note toolbar. Clicking it copies the current note's file path to the clipboard and confirms it with a toast.

`kind: "action"` · permissions `ui` · `settings` · `notes:read` · `clipboard` · setting `prefix` (text, text to prepend to the path when copying)

- **`onClick(memo)` — the bound bridge.** Multiple note windows are open at once. The host issues an opaque token on every click, and the **`memo` that arrives as `onClick`'s first argument** carries that token in its closure. Naming the argument `memo` shadows the global `memo`, so the rest of the code stays safe without any changes. The global `memo` is only accurate through a `.then`/`.catch`/`.finally` chain and a direct `await` on a bridge call — after `Promise.all`, `setTimeout`, or a non-bridge `await`, it falls back to "the window that was last clicked."
- **Accept `null`.** A window-scoped call ends in `null` with no error when it can't find a context (it doesn't fall back further, to keep it from targeting an arbitrary window). That's indistinguishable from success, so using the return value as-is crashes on `note.path`.
- **Leave the failure in two places.** `ui.toast` for the user, `runtime.log` for the record. `e.code` is a stable, machine-readable code (`PERMISSION_UNGRANTED`, `UNKNOWN_CALL`, etc.) and `e.call` is the call's name. Match on the Korean text (`e.message`) instead, and it breaks silently the moment the wording gets polished.
- **The manifest is the source of truth for defaults.** `settings.getAll()` returns a snapshot with the manifest's `default` already merged in. Re-declare the default in `main.js` too, and the two can drift apart.

Files: [manifest.json](/plugin/examples/example-toolbar-button/manifest.json) · [main.js](/plugin/examples/example-toolbar-button/main.js) · [settings.d.ts](/plugin/examples/example-toolbar-button/settings.d.ts) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-toolbar-button)

## example-window-calls

**Example: Chaining Window-Scoped Calls** — pressing the toolbar's **H** button asks for a heading, inserts `# ` followed by it at the cursor, enlarges the text by 5%, and reports the result.

`kind: "action"` · permissions `ui` · `editor` · `notes:write` · no settings

The canonical form for chaining **four** window-scoped calls (`ui.prompt` → `editor.insertText` → `editor.getFontDelta`/`setFontDelta` → `ui.toast`) in order, within one window.

Why it's hard: the host issues an opaque token on every click to trace back "which window did this call come from," but the **global `memo`** only propagates that token on a best-effort basis. The token gets lost at the following boundaries, and the host falls back to "the window that last clicked this plugin."

- A callback after wrapping in `Promise.all` / `Promise.race` / `Promise.allSettled` / `Promise.resolve(bridge call)`
- A call inside `setTimeout`, `requestAnimationFrame`, or a DOM event callback
- A call **after** awaiting a non-bridge promise (`await new Promise(...)`)

With only one window open, the fallback happens to land right and **the bug stays invisible.** You only find out when you open two windows, click in A, and watch the text land in B.

```js
// ❌ 전역 memo + Promise.all — 콜백 안에서 토큰이 유실된다
onClick: function () {
  Promise.all([memo.ui.prompt({ title: "머리말" }), memo.editor.getFontDelta()])
    .then(function (r) {
      memo.editor.insertText({ text: r[0] }); // 다른 창에 들어갈 수 있다
    });
}
```

```js
// ✅ 정본 — 인자가 전역을 가린다
onClick: function (memo) {
  memo.ui.prompt({ title: "머리말" })
    .then(function (title) {
      if (title === null) return null;        // 취소·컨텍스트 부재
      return memo.editor.insertText({ text: title });
    })
    .catch(function (e) { memo.runtime.log({ message: e.call + " → " + e.code }); });
}
```

Otherwise: `ui.prompt` returns `null` both on cancel and when there's no window context, so you need to check at every step. `setFontDelta` returns the actual clamped value, so the toast has to use the return value, not the requested one, to stay honest. `caret` is an offset inside the inserted text.

Files: [manifest.json](/plugin/examples/example-window-calls/manifest.json) · [main.js](/plugin/examples/example-window-calls/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-window-calls)

## example-settings-button

**Example: An Action Button on the Settings Screen** — places a "Check Current Note" button on this plugin's own "Settings › Tools › [plugin name]" page. Clicking it asks for confirmation once, then reports the current note's path in a toast.

`kind: "action"` · permissions `commands` · `notes:read` · `ui` · setting `whereAmI` (button, `command: "where-am-i"`, has `confirm`)

- **One manifest field + one command.** The settings field's `command` and the `id` passed to `commands.register` must match **literally**. There's no button-only callback API — a settings button and a shortcut run the same command, so the handler, permission gate, and diagnostics are all one set. Get them out of sync and the button shows up but does nothing when clicked; `npm run plugin -- lint <folder>` catches the mismatch as `UNKNOWN_COMMAND_ID`. `button` is **the only field type that doesn't store a value**.
- **The settings window has no note.** Execution that comes through this path has no window context — a window-scoped call goes to the last-used note window if there is one, and returns `null`, not an error, if there isn't. A toast can't show then either, so `memo.runtime.log` is the only outlet, and that line shows up in two places: the **status line under the button** right after the click (the settings window watches for up to 2 seconds after the click), and "Recent Errors" on this plugin's detail screen ("Settings › Plugins" → this plugin). That's why settings buttons suit **actions that don't need a window** best — clearing a cache, recomputing a value, resetting external state.
- **`confirm` instead of `when`/`destructive`.** `when` (a note window's state) and `destructive` (a note window's confirmation popup) have no window to evaluate or display in, so they just end in a rejected run plus diagnostics. If the action is irreversible, get confirmation through the settings field's `confirm` instead — the settings window shows it directly.
- **The settings window doesn't wait for completion.** Click the button and all it says is "Requested. Waiting for the result…" — the form stays live. That means a slow plugin can't hold the settings window hostage, but in exchange, **it's on the plugin to tell the user the result** (a toast, or diagnostics).

Files: [manifest.json](/plugin/examples/example-settings-button/manifest.json) · [main.js](/plugin/examples/example-settings-button/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-settings-button)

## example-note-picker

**Example: Pick a Note and Insert It** — adds a 📚 button to the note toolbar. Clicking it pops up every note's title; pick one, and that note's body is inserted at the cursor position in the current note.

`kind: "action"` · permissions `ui` · `notes:all-read` · `notes:write` · no settings

- **`notes:all-read` — reading the entire note collection (a sensitive permission).** `notes.list()` returns `{ id, title, hidden, createdAt }`, and `notes.read({ id })` returns `{ id, content }`. This is a separate permission from `notes:read` (the currently open note plus the title list). Its permission text says exactly that: it can read **every note, including hidden ones** — to respect the user's intent to hide a note, filter on the `hidden` flag (this example does).
- **The list is metadata only; content comes one note at a time, by id.** `notes.list` doesn't carry content (500 by default, capped at 1000 — page with `offset` beyond that). If the note gets deleted between listing and picking, the call rejects with `e.code === "NOTE_NOT_FOUND"` — branch on the code, not the message.
- **Host-scoped vs. window-scoped.** `notes.list`/`notes.read` are host-scoped, so they need no window context. `ui.pickList` and `editor.insertText`, on the other hand, are window-scoped, so you must call them through the bound `memo` that arrives as `onClick`'s first argument.
- **Cancellation isn't an error.** `ui.pickList` returns `null` on cancel (Esc, clicking outside). End it quietly on the normal-path branch, not in `catch`.

Files: [manifest.json](/plugin/examples/example-note-picker/manifest.json) · [main.js](/plugin/examples/example-note-picker/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-note-picker)

## example-headless-test

**Example: A Headless Test Target** — registers one toolbar button (📌 `stamp-path`) and one event subscription (`note:saved`). Clicking the button prepends the `stamp` setting to the current note's path and copies it to the clipboard; saving a note reports it with a toast.

`kind: "action"` · permissions `ui` · `settings` · `notes:read` · `clipboard` · setting `stamp` (text, default `✓ `)

This example's purpose is to show **how to test a plugin without the app** — the headless harness in the app repository's `src/plugin/test-host.ts` runs the author's real `main.js` **through the actual permission gatekeeper and registration collector**, in the same process, so you can assert button clicks, setting injection, window-scoped calls, and event firing in code.

| What | How |
| --- | --- |
| Query registrations | `plugin.buttons` · `patterns` · `commands` · `subscriptions` · `theme`, etc. |
| Trigger it | `plugin.clickButton(id)` · `runCommand(id)` · `emitEvent(name)` |
| Intercept and assert window-scoped calls | `plugin.calls` · `plugin.callsTo("ui.toast")` · `stub(call, value\|function)` |
| Inject/read settings | `plugin.setSetting(k, v)` · `getSetting(k)` (or the `settings` option at load time) |
| Check rejections and readiness | `plugin.rejections` (permission/argument errors) · `plugin.ready` (whether `runtime.ready` fired) |

::: info What it can't check (an honest boundary)
The harness models a **single window context**. It doesn't reproduce iframe/postMessage/CSP isolation itself, or **multi-window token routing** ("clicked in window A, landed in window B") — that boundary is covered by the app's unit tests (`central-host.test.ts`) and e2e. What the harness does verify is "what got registered, what call sequence a click or event produced, and what got rejected for permissions or arguments."
:::

`events.on`'s `handler` follows the same contract as `onClick` — its first argument is `memo` bound to the window the event fired in. A note event like `note:saved` requires an additional permission tied to its name (`notes:read`).

```js
memo.events.on({
  name: "note:saved", // 닫힌 열거 — 오타는 INVALID_ARGS로 거부된다
  handler: function (memo) {
    memo.ui.toast({ title: "저장됨" });
  },
});
```

Files: [manifest.json](/plugin/examples/example-headless-test/manifest.json) · [main.js](/plugin/examples/example-headless-test/main.js) · [settings.d.ts](/plugin/examples/example-headless-test/settings.d.ts) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-headless-test)

## example-scaffold-output

**Output of `memo-plugin scaffold`** — not a hand-written example; this is exactly what the real command produces (dogfooding).

```bash
npm run plugin -- scaffold example-scaffold-output --template=settings-driven --no-types
```

`kind: "action"` · permissions `ui` · `settings` · setting `greeting` (text, default "안녕하세요" — "Hello") · `style` (select, `formal`/`casual`)

- **scaffold checks itself right after generating.** It doesn't stop at writing files — as a last step it **runs the real `lint` on its own output** and reports the result alongside it. If the template has a bug (a call that doesn't exist, an undeclared permission, a missing `.catch`, and so on), it shows up as an error right there.
- **Bundle types with `memo-plugin types`.** This folder was generated with `--no-types` to keep the same three-file layout as the other examples. To get editor autocomplete, run `npm run plugin -- types docs/plugin/examples/example-scaffold-output` from the repository root. That produces two files.
  - **`settings.d.ts`** — types derived from `manifest.json`'s `settings[]`: `greeting: string`, `style: "formal" | "casual"` (a literal union of the options' **value**s, not their labels). `getAll()` returns `Record<string, unknown>`, so `main.js` narrows through `unknown` down to this type (the generated `settings.d.ts` header has a snippet ready to copy as-is).
  - **`plugin-api.d.ts`** — an exact copy of the app repository's `docs/plugin/api-reference.d.ts`. `main.js`'s first line automatically gets `/// <reference path="./plugin-api.d.ts" />`.
- Why those two files aren't committed to the folder: `plugin-api.d.ts` is a **moving target** that changes right along with the app, so a pinned copy eventually goes stale. `memo-plugin validate` catches that staleness as a `PLUGIN_API_DTS_STALE` warning.

The same command gets you three more templates.

```bash
npm run plugin -- scaffold my-plugin --template=inline-pattern    # 가장 작은 완본(등록 하나)
npm run plugin -- scaffold my-plugin --template=toolbar-button    # 툴바 버튼 + 바인딩된 memo
npm run plugin -- scaffold my-plugin --template=command           # 버튼 없는 명령(단축키 전용)
```

Files: [manifest.json](/plugin/examples/example-scaffold-output/manifest.json) · [main.js](/plugin/examples/example-scaffold-output/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-scaffold-output)

## example-network-fetch

**Example: A Network Request** — registers one toolbar button (🌐). Clicking it sends a GET request to `https://api.github.com/zen` (the host sends it on the plugin's behalf) and inserts the single line it gets back at the cursor position in the current note.

`kind: "action"` · permissions `ui` · `notes:write` · `network:api.github.com` · no settings

- **Network access is a per-domain permission.** You have to declare and be granted `network:api.github.com` to reach only that host — the URL's host is exactly the permission you need.
- **The sandbox can't reach the network directly.** The host (Rust) fetches on its behalf and hands back the response, so the host owns every defense.
  - **https only** — http, file, and the like are rejected with `NETWORK_SCHEME`.
  - **SSRF blocked** — resolving to a private/internal IP, link-local, or cloud metadata address gets `NETWORK_BLOCKED`.
  - **Redirects aren't followed** — a 3xx comes back as-is (following it would bypass the checks). Calling again with the new URL puts that URL through domain approval and the SSRF check too.
  - **No credentials forwarded** — the app's cookies and auth headers aren't attached. The host strips Host, Cookie, Authorization, and the like from the request headers.
  - **Caps** — a 5MiB response (`NETWORK_TOO_LARGE`), a 30-second request (`NETWORK_TIMEOUT`).
- **The response is `{ status, headers, body }`.** `status` comes back as-is even for a 3xx, so check it yourself. `headers` is an array of `{ name, value }` (duplicates preserved), and `body` is a string (up to 5MiB).
- **Branch failures on the code** — `NETWORK_BLOCKED`, `NETWORK_TIMEOUT`, `NETWORK_TOO_LARGE`, `NETWORK_DNS`, `NETWORK_METHOD`, and so on. Don't match on the Korean text (`err.message`).

```js
memo.network.fetch({
  url: "https://api.example.com/v1/x", // https만. 이 호스트의 network:<호스트> 권한 필요
  method: "POST", // 생략하면 GET. GET·POST·PUT·PATCH·DELETE·HEAD만
  headers: [{ name: "Accept", value: "application/json" }], // 응답과 같은 배열 형태
  body: JSON.stringify({ a: 1 }), // 문자열만(객체는 직접 stringify)
});
```

To check it in the app, install this folder from "Settings › Plugins › Community" (Choose Folder…), then approve "api.github.com Network" on the approval screen.

Files: [manifest.json](/plugin/examples/example-network-fetch/manifest.json) · [main.js](/plugin/examples/example-network-fetch/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-network-fetch)

## example-note-append

**Example: Appending to the Current Note** — clicking the toolbar button appends one timestamped line to the end of the currently open note, **non-destructively**.

`kind: "action"` · permissions `ui` · `notes:read` · `notes:write` · no settings

- **`notes.write` append** — appends to the end of the content. It's the low-friction default mode that never loses data (`overwrite` replaces the whole thing, but Rust snapshots the previous content into a recovery slot before it overwrites. This example only uses the safe append).
- **Chaining a host-scoped call with a window-scoped one** — get the target note's id from a window-scoped call (`notes.current`), then write (`notes.write`, host-scoped) using that id. Chain the two inside one `onClick`.
- **Bound `memo`** — use `onClick(memo)`'s first argument to point at the note in "the window that was clicked."
- **Safe for open notes** — if this write changes a note that's open, the host re-reads that window from disk and applies it (so a stale buffer doesn't overwrite this addition on the next autosave).

```bash
npm run plugin -- run   docs/plugin/examples/example-note-append
npm run plugin -- test  docs/plugin/examples/example-note-append --click=append-stamp \
  --stub=<{"notes.current": {"id":"n1","path":"/notes/n1.md","content":""}} 파일>
```

Files: [manifest.json](/plugin/examples/example-note-append/manifest.json) · [main.js](/plugin/examples/example-note-append/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-note-append)

## example-status-menu

**Example: A Status Item + Context Menu** — shows one status item on the toolbar, and bumps a counter each time you click a right-click menu item, updating its value.

`kind: "action"` · permission `ui` (the only one) · no settings

- **`ui.addStatusItem`** — registers a live text item on the toolbar (host-scoped — it's collected into a snapshot and shows up on every window's toolbar).
- **`ui.updateStatusItem`** — updates that item's text. It's **window-scoped**: since the value can differ per window, the update is delegated to whichever window produced it → call it with the **bound `memo`** that `run` receives.
- **`ui.addMenuItem`** — a right-click (context) menu item. `run` is required; its first argument is the bound memo, its second is `payload`. Omit `when` and it always shows; you can narrow it with either of two window-state keys (`note.isEmpty`, `note.hasSelection`).

This example doesn't use `payload.selectedText` (the selected text), so it doesn't declare `notes:read` — to use the selected text, you'd need to declare and be granted `notes:read` for that field to be filled in.

Sideload this example (from "Settings › Plugins › Community", Choose Folder…) and it runs as a community plugin, so the `bump` menu item actually shows up in the note's right-click menu and can be clicked (only the built-in bundled plugins are excluded from that spot).

```bash
npm run plugin -- run   docs/plugin/examples/example-status-menu
npm run plugin -- test  docs/plugin/examples/example-status-menu --menu=bump
```

Files: [manifest.json](/plugin/examples/example-status-menu/manifest.json) · [main.js](/plugin/examples/example-status-menu/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/example-status-menu)

## language-pack-en

**A Language Pack Template (English Example)** — a **declaration-only** example that supplies a locale with a single `contributes.translations`. It's the only plugin in this repository with no JS to run.

`kind: "capability"` · permission `i18n` · `contributes.translations` (just 5 representative keys) · `main.js` is a single blank line

::: warning A documentation-only template
English ships with the app as a **bundled language pack** ([`src/plugin/builtin/language-packs/language-pack-en`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/language-packs/language-pack-en)). This folder isn't that source — it's a **condensed template showing how to build a language pack**, and no test uses it as a fixture. Its `locale` is `"en"`, so installing it in the real app is silently ignored — `ko` (the base language) and the `en` the bundled pack registers are a protected set that third parties can't override.
:::

- **A language pack is a capability.** It's only collected with `kind: "capability"` + `permissions: ["i18n"]` — the same gate as theme, background, font, and window control. Except **getting it wrong doesn't surface an error**: it's the core (Rust), not the bridge gatekeeper, that reads this declaration, and a plugin without the right credentials is simply left out of collection. That's why `lint` is the real safety net here.
- **`main.js` is nothing but one blank line (a newline).** The `entry` field itself is required, so the file has to exist, but if its **content is whitespace only**, the host doesn't spin up this plugin's sandbox (iframe) at all. A file with only comments doesn't count as "whitespace only" and misses this optimization (the check is a shallow one that just trims).
- **Neither the host nor the sandbox touches this data.** The core (Rust) scans installed manifests directly and supplies each window with it, so a window already renders in that language **before** it paints its first frame.
- **Content validation happens at consumption time (each window), not at collection.** Each key in `entries` is checked against that window's ko dictionary: (1) a key that ko doesn't have is silently dropped, and (2) only the specific key whose `{placeholder}` set differs from the ko sentence is rejected — a mistake in one language pack doesn't block the whole load.

### Building Your Own Language Pack

1. Copy the whole folder and change `id`/`name` in `manifest.json` (make the folder name match the `id` too). Change `locale` to your target language (anything but en) too — for French, that's `"fr"`.
2. Fill in `entries` against the app repository's `src/i18n/ko.json` — **keep the keys as they are**, translate only the values. This example's 5 keys are just a starting point; a real language pack needs every key ko.json has, for 100% coverage (a finished example: the bundled English pack).
   - A `{name}`-style placeholder has to match down to the name **exactly** (order doesn't matter). Miss one or typo it, and only that key drops out of registration — the rest survive.
   - Adding a key that ko doesn't have is ignored.
   - Korean-only notation like particle pairing (`…을(를)`) should be rewritten in the target language's natural word order instead.
3. `locale` only accepts a simple lowercase BCP47 form (`en`, `en-us`, `pt-br`). `label` is the display name shown in the language dropdown (can't be an empty string).
4. If you genuinely have no JS to register, leave the file `entry` points to as **whitespace (a single newline) only** — that keeps the sandbox from spinning up.
5. Check it with `npm run plugin -- lint <folder>` from the repository root — per-entry validity in `entries` is checked at runtime consumption (against ko), so lint can't catch that for you. The authoritative way to confirm it actually renders in that language is to launch the app and switch it in the language dropdown on "Settings › Appearance › Theme."

For the full contract, see `contributes.translations` in [manifest.schema.json](/plugin/manifest.schema.json); for the human-readable explanation, see the "Language Packs" section of the [Authoring Guide](/en/plugin/authoring/); for UI string conventions (key format, particle pairing, fallback chain), see [i18n Conventions](/en/contributing/i18n).

Files: [manifest.json](/plugin/examples/language-pack-en/manifest.json) · [main.js](/plugin/examples/language-pack-en/main.js) · [GitHub folder](https://github.com/HaruPlan/note-rang/tree/main/docs/plugin/examples/language-pack-en)

## For Real Functionality, Look at the Bundled Plugins

The examples here show only one API at a time, minimally. **For how multiple calls, settings, and permissions actually wire together, look at the 19 bundled plugins in [`src/plugin/builtin/plugins`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins)** — they're dogfooded (Note Rang itself runs on these plugins) and kept current on every commit by tests and drift guards, making them a **living, real-usage example**.

| What | Bundled plugin |
| --- | --- |
| Inline pattern | `wikilink` · `kbd` |
| Toolbar button + settings | `template` · `copy-ai-prompt` |
| Window control | `transparency` |
| Block embed | `youtube-embed` |
| Status item | `word-count` |

::: warning The bundle isn't a copy-paste skeleton
The bundle serves a different purpose than the examples, so copying it straight has noise mixed in — app-only wiring like platform gates and capability declarations, and not a single `.catch()`, so failures are silent. **Copy the minimal examples above to start from; read the bundle to see how it's really put together** — use the two for different things.
:::

For the user-facing explanation of the bundled plugins, see [Bundled Plugins](/en/guide/bundled-plugins).
