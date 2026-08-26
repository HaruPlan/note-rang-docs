---
title: 'Menus, Selection Actions & Window Context'
description: 'Covers the editor context menu, selection actions, tray items, and why window-scoped calls need the onClick(memo) argument.'
---

# Menus, Selection Actions & Window Context

## Editor Context Menu

Right-clicking in the note body draws a menu the host builds — below the basic edit items ("Cut", "Copy", "Paste", "Select All") → Insert ("Add Image…", "Add YouTube…", "Add Link…") → App ("New Note", "Open Notes & Search", "Open Settings"), **the buttons, commands, and menu items that community/sideloaded plugins have delivered to this window are listed by name**. Since the toolbar shows only glyphs (the name is just a tooltip), the menu is the only place you pick by name. If the items run taller than the window, the menu folds inside the window and **scrolls internally** — piling several items onto a short sticky window doesn't get them clipped off.

**Bundled plugins' items are not listed in this section** — a bundled plugin already has a toolbar button, so listing the same action again by name would be a duplicate (the host filters automatically by plugin origin — there's nothing for the author to do). For a community/sideloaded plugin's buttons, commands, and menu items, there's nothing for the author to do either — just register with `ui.addToolbarButton` or `commands.register` and it rises there automatically (a button uses `title`, falling back to `label`; a command uses `title`).

> **Don't register an action that's already on the toolbar again in the context menu.** A toolbar
> button (`addToolbarButton`) automatically rises into the menu by name too, so registering the same
> action separately with `ui.addMenuItem` shows the user two identical items. `ui.addMenuItem` is for
> a **menu-only item** — an action that doesn't take up a spot on the toolbar or a shortcut — something
> that fits a selection-scoped action like "Wrap Selected Text."

A **menu-only item** is registered with `memo.ui.addMenuItem` (it takes no spot on the toolbar or a shortcut — it only appears in the right-click menu). `run`'s first argument is the `memo` bound to that window, and the **second argument, `payload.selectedText`**, is the selected text at the moment of the right-click — though that field is only filled in when `notes:read` is declared and granted in the manifest (selected text is part of note content, so this is a payload-level gate that plain `ui` permission doesn't unlock). `when` only accepts **two window-state keys** (`note.isEmpty`, `note.hasSelection`) — unlike a command's `when`, it can't take static keys, because the judge is the note window at render time. An item whose condition is false is left out of the menu, not grayed out. `run` is required (omit it and you get `INVALID_ARGS`).

```js
memo.ui.addMenuItem({
  id: "upper",
  label: "Uppercase Selection",
  when: ["note.hasSelection"], // shows in the menu only when there's a selection
  run: function (memo, payload) {
    // selectedText is only filled in when notes:read is declared and granted.
    if (payload.selectedText)
      memo.editor.insertText({ text: payload.selectedText.toUpperCase() });
  },
});
```

## Selection Actions — `ui.addSelectionAction`

**Selecting** text in the body pops up the selection formatting bar (Bold, Italic, Strikethrough, Code, Highlight, Link, Text color) near the selection — it doesn't matter whether the selection came from a mouse drag or a keyboard selection like Shift+arrow or `Mod-A`. `memo.ui.addSelectionAction` adds one button at the **far end** of that bar (after the color button). Use it for **actions that only make sense when there's a selection** — things like "Evaluate Selected Expression and Replace with Result" or "Uppercase Selection."

**There are two surfaces, but one registration.**

1. **The selection bar** — the moment the selection is made (a drag counts when you release the
   button, a keyboard selection counts once your hand stops moving), the button appears if `match`
   is satisfied, and pressing it runs `run`.
2. **"Settings › Appearance › Shortcuts › Plugin Actions"** — the user can assign a key. Pressing it
   runs `run` only when the selection isn't empty and `match` is satisfied (if the condition isn't
   met, nothing happens quietly — a shortcut for a conditional action being pressed when the condition
   doesn't hold is normal, not an error).

The bar has a limit on how many action buttons it draws at once (5, currently — the formatting buttons already take up space on the narrow floating bar). An action beyond the limit **just isn't drawn — it doesn't become unusable**: the shortcut surface doesn't respect that limit.

The distinction from `ui.addMenuItem`: that one is exclusive to the **right-click menu** and only lists community plugins. A selection action attaches to the **selection gesture** and doesn't care whether the plugin is bundled or community. Register the same action in both and the user sees the same thing in two places — if it's a selection-scoped action, a selection action alone is enough.

### `match` — a Closed Vocabulary, Not a Regex

Omit `match` and it always shows up **whenever there's a selection**. Give it, and the host judges **locally, inside the window** — once, at the moment the selection is finalized (a drag counts when you release the button, a keyboard selection once your hand stops moving), with no sandbox round trip and no broadcast. That's how it can offer conditional display without opening a high-frequency event (a plugin can't subscribe to an event that fires on every keystroke — that principle isn't broken here either).

There are only three axes, and they're all AND'd together. An axis you don't provide isn't checked.

| Axis          | Meaning                                                          |
| ------------- | ----------------------------------------------------------------- |
| `charClasses` | **Every** character in the selection must belong to at least one of these classes. |
| `singleLine`  | If true, doesn't show up for a selection that contains a line break. |
| `maxLength`   | Upper limit on the selection's character count (by code point — an emoji doesn't count as two). |

Character classes are a closed enum (`digit`, `operator`, `space`, `latin`, `hangul`, `punctuation` — the character set for each class is tabulated in `MemoCharClass` in `api-reference.json`). The classes **aren't mutually exclusive** (e.g. `.` is both `operator` and `punctuation`) — since the judgment is "does every character belong to at least one of the classes picked," overlap is harmless.

Why it doesn't accept a regex: **the same reason** an inline pattern's delimiters only accept a literal. If the host ran a plugin-supplied regex against user text, it would open the door to ReDoS, and the host (the window) is the judge either way. A value outside the vocabulary (an unrecognized class name, an empty `charClasses`, a `maxLength` of 0 or less) isn't silently ignored — it's rejected at registration time with `INVALID_ARGS`, because discarding it would widen the condition (= a button that shows up for any selection) into a silent failure that never tells you about the typo.

### Permissions — Reads Are Gated, Writes Use Existing Paths

Registration and rendering themselves are low-risk `ui`. **`payload.selectedText` is only filled in when `notes:read` is declared and granted** — the exact same contract, word for word, as `ui.addMenuItem` (selected text is part of note content, so this is a payload-level gate that plain `ui` doesn't unlock). Without the permission, the call still works — only `payload.selectedText` stays `undefined` forever.

The write-back path **opens nothing new**: to put the result back into the body, use `memo.editor.insertText` (`notes:write`) inside `run`, exactly as before. Since it replaces the selection when there is one, "read → transform → write back" is completed with two calls you already have.

```js
memo.ui.addSelectionAction({
  id: "upper",
  label: "A", // the character/emoji shown on the narrow bar (required — rendered as plain text, not markup)
  title: "Uppercase Selection", // the tooltip, and the name shown on the shortcuts screen
  // Omit it and it always shows up when there's a selection. Give it, and the host judges locally inside the window.
  match: { charClasses: ["latin", "space"], singleLine: true, maxLength: 200 },
  run: function (memo, payload) {
    // selectedText is only filled in when notes:read is declared and granted (same contract as addMenuItem).
    if (!payload.selectedText) return;
    // Writing back uses the existing path as-is — insertText replaces the selection when there is one (notes:write).
    memo.editor.insertText({ text: payload.selectedText.toUpperCase() });
  },
});
```

`id` is the **persistent key the user's shortcut assignment attaches to** — omit it and the host generates one for you (which can then shift on every reinstall or rebuild), so it's better to supply it yourself. Registering again with the same `id` replaces rather than adds (an upsert), and it's recorded in diagnostics as "Duplicate registration" (the same contract as other registrations). Registration closes at the same deadline (`runtime.ready()`) as any other registration.

## Menu Bar Tray Items — `ui.addTrayItem`

`memo.ui.addTrayItem` registers an item not on a note window but on the **native menu bar (system tray) menu** — use it for app-wide actions that span every note (a global toggle, an alternative way to open Settings, and so on). It closes at the same deadline (`runtime.ready()`) as any other registration, and calling it again with the same `id` replaces it (an upsert) — if the label needs to change, just register again with the same `id` (there's no separate update call).

**Because it's host-scoped, the click carries no window context.** The tray is an app-wide resource unrelated to any particular note window, so a window-scoped call (`ui.toast`, `editor.insertText`, `notes.current`, etc.) on the `memo` that arrives as `run`'s first argument either **falls back to the last-used note window**, or, if there isn't one either, ends in `CONTEXT_UNAVAILABLE` plus a diagnostic entry (the same contract as a settings-screen action button). If an action needs to reach a specific window reliably, a toolbar button (`ui.addToolbarButton`) is the right choice over the tray. Both `run` and `label` are required (omit either and you get `INVALID_ARGS`). Since the tray is drawn natively, the label goes out as plain text only (no markup, no styling).

```js
memo.ui.addTrayItem({
  id: "hide-all",
  label: "Hide All Notes",
  run: function (memo) {
    // This memo's window-scoped calls fall back to the last-used note window (see above).
    memo.ui.toast({ title: "Hidden" });
  },
});
```

## Window Context — Use the `onClick(memo)` Argument

Multiple note windows are open at once. So a **window-scoped call** (the ones whose Scope is "Window" in the call table above — `ui.toast`, `ui.pickList`, `ui.prompt`, `editor.getFontDelta`, `editor.setFontDelta`, `editor.insertText`, `clipboard.write`, `notes.current`, `notes.duplicate`, `notes.resetOptions`) needs the host to know "which window's click did this come from." The host issues an opaque token per click, and the sandbox carries that token along with the call. Registration calls (`editor.register*`, capability registrations) and `settings.*`/`runtime.*` have nothing to do with any window.

The **canonical way not to lose the token is to use the `memo` that arrives as `onClick`'s first argument**. This argument is a bridge fixed-bound to that click, so the token lives in the closure and survives crossing any asynchronous boundary (`Promise.all`, `setTimeout`, a non-bridge `await`, an event callback).

```js
// Recommended: the memo received as the argument shadows the global (the body code stays as-is).
onClick: function (memo) {
  Promise.all([memo.notes.current(), memo.settings.get({ key: "template" })])
    .then(function (r) {
      var note = r[0];
      if (note === null) return null; // null comes back with no window context — always check for it.
      return memo.clipboard.write({ text: note.path }).then(function () {
        return memo.ui.toast({ title: "Copied" }); // always shows in that same clicked window
      });
    })
    .catch(function (e) {
      memo.runtime.log({ message: e.call + " → " + e.code });
    });
}
```

The global `window.memo` also propagates the token on a best-effort basis — it's accurate through a **`.then()`/`.catch()`/`.finally()` chain and directly `await`ing a bridge call** (`await memo.ui.pickList(...)` → the next line). Across any other boundary, **the token is lost**, and the host falls back to "the window that last clicked this plugin" — with two or more windows open, a result from a press in A can show up in B. This fallback also rides the **idle-expiration rule** below exactly as-is (so pulling the token out isn't a way to dodge expiration). Cases where the token is lost:

- A callback after wrapping in `Promise.all`/`Promise.race`/`Promise.allSettled`/`Promise.resolve(bridge call)`
- A call inside `setTimeout`, `requestAnimationFrame`, or a DOM event callback
- A call **after** awaiting a non-bridge promise (`await new Promise(...)`, `await fetch(...)`)

A bound `memo`'s token keeps pointing at that window even after the click that produced it is over, but **it has an idle expiration**: call a **sensitive-permission call** (`editor.insertText`, `clipboard.write`, `notes.current`, etc. — the ones whose permission tier is sensitive in the call table) with a token that's more than **5 minutes** past its last activity (a call that carried that token, a completed wait for the window's response, or an event delivered to that window), and instead of a quiet `null` it's rejected with `code: "CONTEXT_UNAVAILABLE"` (also recorded in diagnostics). **The same rule applies to the "last-clicked window" fallback for a tokenless call** — a sensitive call to a fallback that's more than 5 minutes past its last click or use is rejected the same way. Low-risk calls (`ui.toast`, etc.) work as usual regardless of the path, unaffected by expiration.

Legitimate delayed use doesn't run into the expiration — a chain **where calls keep happening during** a long-running task (updating a progress toast, etc.) counts as activity, and an interactive popup (`pickList`/`prompt`, up to a 10-minute wait) doesn't expire while waiting for a response, and since the completed response counts as activity, **a subsequent insert is safe too**. What expiration blocks is "a delayed call with no causal link to the click" (holding onto a bound memo for a long time and later targeting old windows with it) — don't rely on this token for that kind of pattern in the first place.

## When Do You Get `null`?

A window-scoped call that can't find a window context ends in **`null`, not an error** — it's indistinguishable from success. That's why every window-scoped call's return type is nullable (the call table above), and you have to check it before using the value.

| Situation                                        | Result                                                                                                                    |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| No token (a call at boot time)                   | `null` — no window has clicked this plugin yet                                                                  |
| Unrecognized token (host rebuild)                  | `null` — a settings change or similar has invalidated the previous build's context entirely                                                     |
| Someone else's token                                   | `null` — blocks targeting an arbitrary window (no fallback)                                                           |
| Idle-expired context (token or fallback) + a sensitive call | reject(`CONTEXT_UNAVAILABLE`) — more than 5 minutes since the last activity. Call again with the memo from a fresh click or event (low-risk calls keep working) |
| Window closed or unresponsive                            | reject(`Window did not respond`) — fails if there's no reply within 5 seconds (10 minutes for an interactive popup)                                |

A call neutralized into `null` is **recorded by the host as a diagnostic** too — it shows up under "Settings › Plugins › Recent Errors" as "Nothing happened because there was no window context," so the user can paste that text back to you verbatim.

## Getting an Error Instead of `null` — `requireWindow: true`

To turn a silent failure into a **testable failure**, give a window-scoped call `requireWindow: true`. With no context, it's rejected with `code: "CONTEXT_UNAVAILABLE"` instead of `null` (this applies only to the three rows above — a window that doesn't respond was already a rejection anyway).

```js
try {
  const note = await memo.notes.current({ requireWindow: true });
  await memo.clipboard.write({ text: note.path, requireWindow: true });
} catch (e) {
  if (e.code === "CONTEXT_UNAVAILABLE") {
    // This call didn't derive from a click — the onClick(memo) argument wasn't used.
  }
}
```

The default is `false` (opt-in — the default behavior is to end quietly in `null` rather than throw when there's no context). For new code, if a call is one where you actually need the value, we recommend turning it on.

One-line summary: **make window-scoped calls through the `onClick(memo)` argument.** Registration calls (patterns, buttons, themes, etc.) and `settings.*`/`runtime.*` have nothing to do with any window, so the global `memo` is safe for those too.
