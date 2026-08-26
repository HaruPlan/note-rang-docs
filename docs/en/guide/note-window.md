---
title: Note Window
description: Explains how to move, resize, and collapse the borderless note window, and how to work it with toolbar buttons.
---

# Note Window

In Note Rang, each note is its own window. Instead of an OS-drawn title bar or close
button, top and bottom bars appear when you hover over the window and take over that
role. This page covers every way to work with a note window, along with the built-in
items you can place on its toolbar.

## Basic window properties

A note window is a **borderless window** with no frame and no system buttons. Its
corners are rounded and its background is transparent, so it looks like a sheet of
paper sitting on the screen.

| Property | Value |
| --- | --- |
| Default size of a new note window | 360 × 260 |
| Minimum size (expanded) | Width 240 · Height 100 |
| Window height when collapsed | 38 |
| Maximum size | No limit |

::: info Units
All values in the table are logical pixels. On a monitor with a different display
scale, the actual pixel count may look different.
:::

When the window regains OS focus, the cursor automatically returns to the note body.
If you're typing into another input, such as a search box, this doesn't interrupt
that input.

## Moving the window

Press and hold the left mouse button on an **empty area** of the top or bottom bar
and drag, and the window follows. Dragging doesn't engage over buttons, sliders, or
an open menu — this keeps clicks on them from being swallowed.

Even while the toolbar is hidden (when you're not hovering over the window), that
area still works as a drag region. Even if you empty the top bar down to "0 tiers"
so it has no buttons at all, the top still remains as a strip for moving the window.
The bottom bar, on the other hand, disappears entirely at 0 tiers, giving the note
body that much more room. See [Toolbar Layout](/en/guide/toolbar) for details.

## Resizing

Grab an edge on any of the window's four sides and drag to resize it. Position and
size are saved automatically a short moment (about 0.4 seconds) after you finish, so
there's nothing you need to confirm separately.

Even while collapsed, you can **freely adjust the width**, and that value is saved
as well.

## Collapsing — keeping only the header

"Collapse" doesn't hide the window — it **shrinks it vertically**. When collapsed,
only the top bar remains, the window becomes a thin 38px-high strip, and the note
body and bottom bar are hidden.

### How to collapse

1. Click the **Collapse** button (∧) on the toolbar. The height right before
   collapsing is remembered.
2. Drag the window's bottom edge upward; **once you shrink it to the minimum height
   (100px)**, it collapses automatically. It doesn't switch while you're dragging in
   the direction of increasing height.

### How to expand it again

1. Click the Collapse button (∨) again. It restores the remembered height, or
   returns to 260px if no value was remembered.
2. Drag the bottom edge of the collapsed header downward; once it's more than 2px
   taller than 38px, it expands immediately. In that case it uses the height you
   just dragged to (though if that's less than 100px, it's raised to 100px).

### What's visible while collapsed

- Only the top bar is visible. The note body and bottom bar are hidden.
- If the layout includes a "Collapsed title" item, the first line of the note body
  is shown in the header. Since this is the only clue to which note it is while the
  body is hidden, this label alone never folds into the ⋯ menu, no matter how narrow
  the window gets.
- The header's buttons appear only on hover, as usual. The collapsed title label,
  however, is always visible regardless of hover.
- Plugin buttons and the Background Color button aren't shown at all while
  collapsed. They open a popup layer, like a color swatch panel, which would get
  clipped inside a 38px header. The rest of the built-in buttons that don't open a
  layer (Close, Transparency, Always on Top, Collapse, and so on) remain as usual.
- Any open ⋯ menu or Background Color panel closes the moment the window collapses.

::: tip The Collapse button can only go on the top bar
"Collapse" and "Collapsed title" are top-bar-only items. Since collapsing hides the
bottom bar itself, placing them there would remove any way to expand again. The
layout editor blocks placing them on a bottom row outright, and if an older layout
had them saved on the bottom, they're moved to the end of the top bar's last row. If
you've moved the Collapse button to the palette (hidden it) while a note is
collapsed, opening that note automatically restores it to the expanded state.
:::

## Top and bottom bars, and the ⋯ menu

The top and bottom bars are normally **hidden, and appear when you hover over the
window**. When you move the mouse away, they disappear again, leaving only the note
content.

When the window gets too narrow for every button on a row to fit, a **⋯** button
appears at the right end of that row, and the overflowing items move into its menu.
Its tooltip is "More", which changes to "{n} more hidden tools" once items are
hidden.

- A right-aligned row folds starting from its **left end**; a left- or
  center-aligned row folds starting from its **right end**.
- Which row folds first can be set with the "Fold (⋯) priority" option in
  [Toolbar Layout](/en/guide/toolbar).
- Only one popup — the ⋯ menu or the Background Color panel — can be open at a
  time. Clicking outside or pressing Esc closes it.

## Built-in items you can place on the toolbar

Below are the toolbar items built into Note Rang. You can change each item's
position in [Toolbar Layout](/en/guide/toolbar), and hide any item you don't need
by moving it to the palette.

| Item | Appearance | What it does | Conditions / platform |
| --- | --- | --- | --- |
| Transparency | Slider | Adjusts this note window's overall opacity from 30% to 100%. Saved the moment you release it. | **macOS only**. The "Transparency" plugin must be on. |
| Preview | Eye icon (toggle) | Turns Markdown live preview on and off. | Always available |
| Always on Top | Pin icon (toggle) | Pins this note window above other windows. | Both macOS and Windows. Requires the "Always on Top" plugin |
| All Desktops | Four-quadrant square (toggle) | Keeps this note visible even when you switch desktops (Spaces). | **macOS only**. Requires the "All Desktops" plugin |
| Background Color | A droplet filled with the current background color | Click to open color swatches and a custom color picker. Changes only this note's background color. | A plugin that provides color swatches, such as "Background Color", must be on |
| New Note | Document + icon | Creates a blank note and opens its window. | Always available |
| Collapse | ∧ / ∨ | Shrinks the window down to just the header, or restores it. | Always available. **Top bar only** |
| Collapsed title | Text label | Shows the note body's first line in the header while collapsed. | Always available. **Top bar only** |
| Settings | Gear | Opens the Settings window. | Always available |
| Close | X | Closes the window and archives the note. If the body is empty, it's deleted outright instead (see below). | Always available |
| Delete | Trash can | Permanently deletes the note. A confirmation dialog always appears. | Always available |

::: warning Turning off a plugin removes its button too
Transparency, Always on Top, All Desktops, and Background Color only appear on the
toolbar while their matching bundled plugin is on. On an OS that doesn't support
one, you can't turn that plugin on at all. See
[Bundled Plugins](/en/guide/bundled-plugins) for details on each plugin.
:::

Beyond the items above, the default layout also includes buttons provided by
bundled plugins: Font Size (A−/A+), Insert Template / Save Template, Duplicate,
Copy, Word Count / Character Count, and Reset Options.

## Per-note options and global defaults

Changing a value on the toolbar saves it as a value that applies **only to that
note**; any item you haven't changed still follows the global default set in the
Settings window. There are seven items a note can hold separately from the rest:

| Item | When not set (global default) |
| --- | --- |
| Transparency | 100% (opaque) |
| Background color | The first color in the swatch list. Fixed to cream `#fdf6e3` if the "Background Color" plugin is off |
| Font size | The global default size, unchanged |
| Markdown preview | On |
| Always on top | Off |
| All Desktops | Off |
| Header collapse | Expanded |

Font size is calculated by adding this note's own adjustment (%) to the global
default size, and the resulting size never goes outside the 8–48px range. See
[Settings Reference](/en/guide/settings) for where to change the global defaults.

### Resetting options

Clicking the **↺ (Reset Options)** button on the bottom bar clears every value
specific to this note, so it follows the global defaults again.

- If there's nothing to reset, only the message "This note already matches the
  global defaults — nothing to reset." appears.
- If there is something to reset, a confirmation dialog appears listing the names
  of the changed items; click "Reset" and it applies immediately, followed by an
  "Options reset to defaults" notification.
- This doesn't affect other notes.

This button is provided by the "Reset Options" plugin. Turning the plugin off
removes the button, and the reset feature along with it.

## Remembering window position across multiple displays

Note Rang remembers window position not as absolute coordinates but as **"which
position on which monitor."** That way, notes don't jump to the wrong place even
when your monitor arrangement changes.

- If the saved monitor is still present, the window is restored precisely against
  that monitor, nudged inward from the edges so it doesn't go off-screen.
- If the saved monitor is gone (you unplugged it, or its resolution changed), the
  window is placed inside the **primary display** instead.
- If the app auto-launches right as the computer starts and the monitor list isn't
  ready yet, it waits briefly and retries; if it still can't tell, it falls back to
  a safe spot near the top-left of the screen.

## Working with multiple windows

Since each note is its own window, you can keep several notes open at the same
time.

- Reopening a note that's already open doesn't create a new window — it brings the
  existing one to the front.
- Use "Show All" and "Hide All" in the tray menu to show or hide every note window
  at once.
- When the app starts, windows for notes that aren't archived reopen automatically.
  This doesn't steal focus, so it won't get in the way of whatever app you were
  using.
- The window's OS title (the name shown in the taskbar or Mission Control) is
  generated from the note body's first line, shown up to 40 characters. If the body
  is empty, the app name is used as-is.

## Close (archive) vs. delete

Closing and deleting produce completely different results.

| | Close (archive) | Delete |
| --- | --- | --- |
| Data | Stays as it is | Body, metadata, and attachments are all erased from disk |
| Undoing it | Just reopen it from the list | Disappears from the list. Only the body right before deletion survives, as a "Note Recovery" snapshot |
| Confirmation dialog | None | Always appears |

### Close = archive

Clicking **Close (X)** only makes the window disappear — the note file stays as it
is. This is what Note Rang calls "archiving." Any last keystrokes still waiting to
be saved are committed right before closing, so nothing is lost.

An archived note stays right there in the
[Note List & Search](/en/guide/panel) list. Clicking it in the list unarchives it
and reopens its window. The tray's "Open Notes" menu, on the other hand, only lists
notes whose windows are currently up, so you need to find an archived note in the
list window instead.

::: danger Closing an empty note deletes it permanently
For a note whose body is completely empty (including one that's just whitespace),
clicking Close (X) doesn't archive it — it **deletes it permanently, immediately,
with no confirmation**. As long as there's even a single character of content, it
archives normally. If you have an empty note you don't want to lose, type any
character into it before closing.
:::

### Delete

Clicking the **trash can** button on the bottom bar brings up a confirmation
dialog: "Permanently delete this note? This can't be undone."

- The default focus is on the **Cancel** button, so reflexively pressing Enter
  won't delete it.
- Clicking outside the overlay is also treated as Cancel.
- Confirming "Delete" erases the body (.md), metadata (.json), and attachments
  straight from disk. They don't go to the OS trash.
- The **body right before deletion**, however, is kept as a recovery snapshot
  inside the storage folder. You can bring it back from
  "Settings › Recovery › Note Recovery," but only the body is restored —
  attachments and this note's own options don't come back. Snapshots are also kept
  for only a limited time, so see
  [Note Recovery](/en/guide/storage#note-recovery) for details. A note whose
  content is only whitespace leaves no snapshot.

::: tip There are no default shortcuts
Close, Delete, Collapse, Preview, Always on Top, All Desktops, and Reset Options
have **no default shortcut assigned** — this is intentional, so you don't trigger a
destructive action by accident. The only ones assigned by default are Zoom In Text
⌥= (Windows: Alt+=) and Zoom Out Text ⌥- (Windows: Alt+-). You can assign the rest
yourself in "Settings › Appearance › Shortcuts." See
[Shortcuts](/en/guide/shortcuts) for details.
:::

## When something goes wrong with a single window

If something goes wrong in one note window, only that window shows the "This note
could not be opened" message, and the other note windows keep working normally.
The same message appears if loading the body takes more than 8 seconds.

- **Try again**: Reloads only this window.
- **Close window**: Closes only this window. The note's data isn't deleted.
