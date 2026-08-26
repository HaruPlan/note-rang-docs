---
title: 'editor · ui'
description: 'How to register inline patterns, autocomplete, and block embeds (editor), and toolbar buttons, toasts, lists, prompts, and status items (ui).'
---

# editor · ui

## editor (`editor`)

```js
// Inline pattern — styles the text between the open/close delimiters (+ optional click behavior)
memo.editor.registerInlinePattern({
  id: "hl",
  open: "==",
  close: "==",
  style: { backgroundColor: "rgba(250,204,21,0.35)", borderRadius: "2px" },
  styleHover: {/* :hover state (optional) */},
});

// Three-segment pattern — giving `mid` produces two captures. `label` picks the segment shown,
// and `target` picks the segment used for the click (`{{Google|https://google.com}}` → only "Google" shows, and the URL opens)
memo.editor.registerInlinePattern({
  id: "link",
  open: "{{",
  mid: "|",
  close: "}}",
  label: "first",
  target: "second",
  action: "open-url", // requires browser:open
  style: { color: "accent", textDecoration: "underline", cursor: "pointer" },
});

// Autocomplete — suggests note titles as you type `trigger`; picking one replaces every `%` in `wrap` with the title.
// `trigger` is an arbitrary string ("[[", "@", "#", …). The host matches it literally, not as a regex.
memo.editor.registerCompletion({ id: "wiki", trigger: "[[", wrap: "[[%]]" }); // + notes:read

// Block embed — turns a URL inside a code fence into a widget (the host validates structure and domain)
memo.editor.registerBlockEmbed({
  id: "yt",
  fence: "youtube",
  sources: [{ host: "www.youtube.com", queryParam: "v" }],
  embedTemplate: "https://www.youtube-nocookie.com/embed/{id}",
}); // + embed:www.youtube-nocookie.com

// Read/write the per-note font delta (%) — the host applies and persists the effective size (global + delta).
// Window-scoped, so you get null with no context (see "Window Context" below).
const cur = await memo.editor.getFontDelta();
if (cur !== null) await memo.editor.setFontDelta({ value: cur + 10 });

// Insert text at the cursor (or at the end of / replacing the whole document) — for templates, etc. mode=cursor|append|replace,
// caret = the final cursor offset within the inserted text (optional). Writes note content, so it's gated by notes:write.
await memo.editor.insertText({ text: "content to insert", mode: "cursor", caret: 3 }); // + notes:write
```

Declare **`notes:read` + `windows`** together on an inline pattern, and clicking that pattern opens the note whose title matches the enclosed text (wikilink behavior). The host wires this up with no extra call needed. This behavior is the actual implementation behind the bundled [`wikilink`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/wikilink/) plugin, and for plain styling with no click, look at the bundled [`kbd`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/kbd/) plugin (dogfooding). A real-world example of a block embed is the bundled [`youtube-embed`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/youtube-embed/) plugin.

Editor and capability registrations return `{ id }`, but **the id rules split three ways** (`ui.addToolbarButton` is the one exception, returning `null` — the "Return" column of the call table above is the source of truth):

- `registerInlinePattern`, `registerCompletion`, `ui.addToolbarButton` — `id` is **optional**. Omit it and the host generates `<pluginId>:<call>:<seq>`, and **registering again with the same id replaces it rather than adding to it** (an upsert) — the replacement is recorded in "Recent Errors" as "Duplicate registration," which is why copy-pasting without changing the id leaves you with only one button. The toolbar button is the only case where the return is `null`, so you can't get the generated id back, and since the user's toolbar placement and shortcut attach to that id, it's better to give each button its own explicit value.
- `registerBlockEmbed` — `id` is **required**. Omit it, or give one that doesn't match the format (starts with a lowercase alphanumeric, followed by lowercase letters, digits, `.`, `-`, `_`), and the descriptor validation catches it, rejecting the whole registration with `INVALID_ARGS`. **`fence` follows exactly the same format as `id`** — writing `fence: "YouTube"` with a capital letter rejects the whole registration for the same reason, so check `id` and `fence` together. `sources` must have **at least 1 and at most 32** entries, and an empty array is rejected too. The error text names the offending field and the reason (`Invalid block embed descriptor: fence — …`), so you can read it straight out of "Recent Errors." Re-registering with the same id replaces it.
- Capability registrations (`theme`, `background`, `font`, `window.register`) — these **don't accept** an `id` argument (it's ignored if given). The return is a stable id of the form `<pluginId>:<call>`, and registering again follows the merge rule for that capability: theme = last registration wins, background = first registration wins, font and window = union.

To actually receive autocomplete candidates, `notes:read` must also be declared and granted — without it, the popup still appears, but the candidate count stays at zero forever.

## ui (`ui`)

```js
memo.ui.addToolbarButton({
  id: "my-btn",
  label: "📋",
  title: "Copy",
  // The actual position is decided by the global "Settings › Appearance › Toolbar Layout" (the user
  // drag-and-drops each button into a zone on the top/bottom bar). position is only the auto-placement
  // zone used the **first time the layout has never seen this button before** (a new button right after
  // install, etc.) — the moment the layout sees that button for the first time, it fills it into this
  // zone automatically. A button the user has already placed (whether they moved it or left it) follows
  // that placement, and a button the user has pulled out into the unplaced palette stays hidden (think
  // of it as "shows up in this zone once installed" — but once the user moves or removes it, this value
  // is never consulted again).
  position: "bottom-left", // top-left | top-right | bottom-left | bottom-right
  // onClick is **required** (omit it and the call is rejected with INVALID_ARGS, so the button never
  // registers — a button that does nothing when pressed never shows up silently). It receives, as its
  // first argument, **the memo bound to this click** — it's recommended to name the parameter `memo` so
  // it shadows the global (see the "Window Context" section below).
  onClick: function (memo) {
    memo.ui.toast({ title: "Hello" });
  },
});

// Pick one from a list — returns the selected id (null on cancel). Waits for the user's response.
const pick = await memo.ui.pickList({
  title: "Choose a Template",
  items: [
    { id: "a", label: "Weekly Meeting" },
    { id: "b", label: "Daily" },
  ],
});

// Collect a single line of input — returns the entered value (null on cancel)
const name = await memo.ui.prompt({
  title: "Name",
  placeholder: "e.g. Weekly Meeting",
});
```

For a real-world example that actually combines a toolbar button with settings, look at the bundled [`template`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/template/) and [`copy-ai-prompt`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/copy-ai-prompt/) plugins (dogfooding).

### Toast State and Updates — `style` · `id`

`ui.toast` handles **showing, updating, and dismissing in one call**. Call it without an `id` and it shows a new toast, returning `{ id }`; pass that id back in and the same toast updates in place (`dismiss: true` closes it). The reason it's a string id rather than a function handle is that the bridge runs over `postMessage`, which can't carry a function.

```js
// The canonical pattern for a long-running task: start with progress → switch to success/failure with the same id.
const t = await memo.ui.toast({ title: "Converting", style: "progress" });
try {
  await doWork();
  await memo.ui.toast({ id: t.id, title: "Done", style: "success" });
} catch (e) {
  // This is the standard way to tell the user about a failure.
  await memo.ui.toast({
    id: t.id,
    title: "Conversion failed",
    message: e.code,
    style: "failure",
  });
}
```

| Value                | Behavior                                                                     |
| --------------------- | ------------------------------------------------------------------------ |
| `style: "success"`  | The default. Disappears automatically after a moment.                     |
| `style: "failure"`  | Disappears automatically, but stays longer.                               |
| `style: "progress"` | **Doesn't disappear automatically** (the host force-clears it after 30 seconds to prevent ghosts). |
| `message`           | Secondary description below the title (widens to multiple lines if present). |

**An update is a partial update** — any field you don't provide (`title`, `message`, `style`) keeps that toast's current value. So `memo.ui.toast({ id: t.id, style: "success" })` alone is enough to change just the state, and the text doesn't disappear when you do that (updating only `message` on a progress toast still keeps the `progress` state and its auto-dismiss rule).

The `id` **belongs to that window**. Update it after losing window context (via the global `memo`), or with an id that's already gone, and it's rejected with `INVALID_ARGS` rather than silently ignored. An unrecognized `style` isn't an error — it collapses to `success`. Conversely, trying to show a **new** toast without `title` (or `text`) is `INVALID_ARGS` — an empty notification with no text tells the user nothing.

### Multiple Actions Per Item — `pickList`'s `actions` · `sublabel`

Declare `actions` on **even one** item, and `pickList`'s return widens to `{ itemId, actionId }`. Skip it, and the return stays a plain string id as before — existing plugins keep working unchanged.

```js
const r = await memo.ui.pickList({
  title: "Templates",
  items: [
    {
      id: "a",
      label: "Weekly Meeting",
      sublabel: "3 lines · last used yesterday", // gray secondary info below the label (text only)
      actions: [
        { id: "insert", label: "Insert" },
        { id: "del", label: "Delete", style: "destructive" }, // red emphasis
      ],
    },
    { id: "b", label: "Daily" }, // no actions → actionId is "select"
  ],
});
if (r !== null && r.actionId === "del") {
  /* … */
}
```

The label and sublabel are rendered **as plain text only** (markup shows up as literal characters). If an action's `id` is an empty string, that action is dropped — because returning an empty id would leave no way to tell which action fired. There's no section grouping and no fuzzy search.

### Multiple Values at Once — `prompt`'s `fields`

Give `fields`, and the single-line input becomes a **multi-field form**, with the return changing to a map of `field id → value` (`null` on cancel). There's no separate `ui.form` call — this is the same call, widened.

```js
const v = await memo.ui.prompt({
  title: "New Template",
  submitLabel: "Create",
  fields: [
    { id: "name", label: "Name", type: "text", placeholder: "Weekly Meeting" },
    { id: "body", label: "Body", type: "textarea" },
    {
      id: "count",
      label: "Line Count",
      type: "number",
      default: 3,
      min: 1,
      max: 20,
    },
    { id: "pin", label: "Pin", type: "toggle", default: false },
    {
      id: "kind",
      label: "Kind",
      type: "select",
      options: [
        { value: "week", label: "Weekly" },
        { value: "day", label: "Daily" },
      ],
    },
  ],
});
// v === { name: "…", body: "…", count: 3, pin: false, kind: "week" } | null
```

The field types are the manifest `settings` vocabulary minus `list` (`text`, `textarea`, `toggle`,
`select`, `number`). **A type outside that list, or an empty `id`, doesn't fold silently — that whole field is dropped.** If dropping fields that way **leaves none at all** (everything was a typo or missing an id), the call doesn't fall back to a single-line input — it's rejected outright with `INVALID_ARGS`, because falling back would show a different UI than the contract promises, and even change the return type to a string (the rejection reason is recorded in diagnostics too).
There's **deliberately no** host↔plugin round trip to validate the submitted value — the canonical approach is to take the value, judge it yourself, report it with `ui.toast({ style: "failure" })`, and call `ui.prompt` again.

### Status Items — Live Text on the Toolbar (`ui`)

`ui.addStatusItem` registers an item on the toolbar that **shows text or a count by default, rather than being a clickable button** (a live display like word count or character count). It rides the **same toolbar-placement system** as buttons, so the user can drag it around and hide it on equal footing with buttons in "Settings › Appearance › Toolbar Layout."

> **The key the layout remembers carries a `status:` prefix** — a status item is
> `plugin:<pluginId>:status:<itemId>`, while a toolbar button is `plugin:<pluginId>:<buttonId>` (the
> same scheme as a command's `cmd:` or a menu item's `menu:`). This means a plugin can use the **same
> `id`** for a button and a status item without a placement conflict, which is exactly why the prefix
> is there. It isn't a value you handle directly as the author, but as with buttons, changing `id`
> resets whatever spot the user has settled it into.

`text` is only the **initial value**. Since the value **can differ per window** (each note has a different word count), it isn't carried by registration but by the **window-scoped** `ui.updateStatusItem` — call it with the **bound `memo`** that arrives as the first argument to a `note:opened` (initial value) or `note:saved` (subsequent values) event handler, and only that window's item updates. To update it, supply `id` yourself (omit it, and the host-generated id leaves you with no way to know the update target). Registration happens before the same deadline as any other registration (`runtime.ready()`).

```js
// Register (host-scoped) — supply only the initial value and the auto-placement zone.
memo.ui
  .addStatusItem({
    id: "word-count",
    text: "0 words",
    title: "Word Count",
    position: "bottom-right",
  })
  .then(function () {
    // Update that window's value on open and on save (the handler's memo is bound to that window).
    memo.events.on({ name: "note:opened", handler: refresh });
    memo.events.on({ name: "note:saved", handler: refresh });
    return memo.runtime.ready();
  });

function refresh(memo) {
  return memo.notes.current().then(function (note) {
    var words = (((note && note.content) || "").match(/\S+/g) || []).length;
    return memo.ui.updateStatusItem({
      id: "word-count",
      text: words + " words",
    });
  });
}
```

This pattern is the skeleton of the actual implementation behind the bundled [`word-count`](https://github.com/HaruPlan/note-rang/tree/main/src/plugin/builtin/plugins/word-count/) plugin (dogfooding) — the real thing registers two separate items, "N words" and "M characters," and adds an `onClick` like the one below so a click copies that text to the clipboard.
Call `updateStatusItem` before registering, or with an id that doesn't exist in this window, and it's rejected with `INVALID_ARGS` rather than silently ignored.

Give it an `onClick` (optional) and this item becomes **clickable** — it still renders as text (it doesn't turn into a button box), but it gets a cursor and hover state, and clicking it delivers a `memo` bound to that click, under **exactly the same contract** as `addToolbarButton`'s `onClick`:

```js
memo.ui.addStatusItem({
  id: "word-count-words",
  text: "0 words",
  position: "bottom-right",
  onClick: function (memo) {
    memo.clipboard
      .write({ text: "3 words" }) // whatever is currently displayed, verbatim
      .then(function () {
        return memo.ui.toast({ title: "Copied" });
      });
  },
});
```

> **Caution — `events.on` requires the `settings` permission.** To call `events.on` inside a `.then`
> as in the example above, you need `"settings"` in the manifest's `permissions` (without it, you get
> `PERMISSION_UNDECLARED`). And since the two `events.on` calls in the example are fired off with no
> return and no `.catch`, omitting the permission lets that rejected promise leak through unhandled.
> Wrap the end of the chain leading up to the deadline (right before `runtime.ready()`) in a `.catch`
> so the failure shows up in "Recent Errors"/`run` diagnostics (pitfall #10).
