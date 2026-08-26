---
title: Toolbar Layout
description: Explains how to decide which buttons go on a note window's top and bottom bars, how many tiers to use, and where each one sits.
---

# Toolbar Layout

The buttons that appear above and below a note window aren't fixed in place. In
"Settings › Appearance › Toolbar Layout" you can decide for yourself which button
goes on which bar, which row, and in what position, and hide any button you don't
use.

## The layout model

A note window has two bars: the **top bar** and the **bottom bar**. Each bar can
have **0 to 3 tiers** of rows, and each row holds items in order at a fixed
alignment.

| Tiers | Row layout |
| --- | --- |
| 0 tiers | No items |
| 1 tier | One row — aligned to whichever side you choose, left or right |
| 2 tiers | Two rows — first row on the left, second row on the right (fixed) |
| 3 tiers | Three rows — left · center · right (fixed) |

What 0 tiers means differs by bar, and the editor explains it the same way.

- Top bar at 0 tiers: "0 tiers — no buttons (stays as a window-drag strip)." The
  buttons disappear, but that area remains a region for dragging the window.
- Bottom bar at 0 tiers: "0 tiers — no bar (more room for the note)." The bottom
  bar disappears entirely, giving the note body that much more room.

## Opening the editor

Open the Settings window from the tray menu's "Settings…" or the gear icon on a
note's toolbar, then select "Settings › Appearance › Toolbar Layout" in the tree on
the left.

The screen has three parts.

1. **Bar settings** — blocks arranged top bar first, then bottom bar. This is
   where you pick the tier count, the alignment toggle for a 1-tier row, and each
   row's "Fold (⋯) priority" and "✕ Clear" button.
2. **Preview** — a mockup that mimics the actual note window's proportions. Placed
   items appear as icon-only chips, just like the real toolbar, and hovering or
   keyboard-focusing a single chip tells you its position in the form
   "{name} · Top Left, position 2."
3. **Palette (unplaced)** — the list of items not yet placed on any row. If
   everything is placed, all you'll see is "Every item is placed."

## Moving items by drag

Press a chip and drag it to where you want it. You can move it in any direction:
palette → row, row → another row, or row → palette (to hide it).

- A move of at least 4px is recognized as a drag. Anything smaller is treated as a
  click, so nothing happens.
- The insertion point is calculated in reading order (top → bottom, then left →
  right within the same row), so it fits naturally even into a row that's wrapped
  across multiple lines.

## Moving items with the keyboard

You can rearrange the layout without a mouse.

| Target | Key | Action |
| --- | --- | --- |
| A placed chip | ← / → | Moves its order within the same row (doesn't move past the end of the row) |
| A placed chip | Delete / Backspace | Sends it to the palette, hiding it |
| A chip in the palette | Enter / Space | Places it at the end of the first row that can accept it |

## Changing tier count and alignment

For each bar, you pick the row count with the 0 / 1 / 2 / 3 tier buttons. The
"Left / Right" alignment toggle appears alongside them only at 1 tier.

::: tip Reducing the tier count doesn't delete buttons
When you reduce the tier count, the items on the row that disappears aren't
deleted — they **move to the palette**. Increase the tier count again and drag
them back, and they return exactly as they were.
:::

## Hiding, clearing, and resetting

- **Hide a single item**: Drag the chip to the palette, or focus the chip and
  press Delete.
- **Clear an entire row**: Click that row's "✕ Clear" button and every item on the
  row returns to the palette. This button doesn't appear on a row that has no
  items.
- **Reset to the default layout**: Click the "Reset to Default Layout" button in
  the middle of the preview. If the current layout already matches the default,
  this button doesn't appear at all.

::: warning An item you remove doesn't come back on its own
An item you've manually moved to the palette stays hidden. To use it again, drag
it back from the palette. "Reset to Default Layout" also clears this "manually
removed" record, so resetting brings even hidden plugin buttons back to their
default spots.

There's one exception. If you **turn off, then turn back on** the plugin that
provides an item, its "manually removed" record is cleared too, and that button
reappears at its default spot, just as when it was first installed. It doesn't
remember whatever spot it was in before you toggled it off and on.
:::

The default that "Reset to Default Layout" returns to is whichever layout matches
the **toolbar style** you picked under [Default Layout](#default-layout) below.
Someone using Mac style won't have it switched to the Windows layout just by
resetting.

## Fold (⋯) priority

When the window narrows and not every button on a row fits, a **⋯** button
appears at the right end of that row and the overflowing items go inside it. You
can choose which row folds first, per row, whenever there are 2 or more tiers.

| Value | Meaning |
| --- | --- |
| Fold first | When space runs out, this row folds into ⋯ first |
| Normal | The default |
| Keep until last | Folds only after every other row already has |

The direction of folding follows the alignment. A right-aligned row folds from its
left end, and a left- or center-aligned row folds from its right end, so the
buttons you read first stay around the longest. The "Collapsed title" label is the
one exception — no matter how narrow things get, it never moves into the ⋯ menu,
staying in place and truncating with an ellipsis instead.

## Plugin buttons

Buttons provided by plugins appear in the palette just like built-in items, and
move the same way. The bundled plugin buttons already included in the default
layout are:

| Button | Provided by |
| --- | --- |
| A− / A+ (smaller / larger text) | Font Size |
| 📑 Insert template · 🗃️ Save current note as a template | Templates |
| ⧉ Duplicate note | Duplicate |
| 📋 Copy using template | Copy |
| N words · M chars | Word Count |
| ↺ Reset options | Reset Options |

A newly installed plugin's button is placed automatically at the default spot it
declares — one of top-left, top-right, bottom-left, or bottom-right. See
[Bundled Plugins](/en/guide/bundled-plugins) for a description of each plugin.

## Default layout

There are two default layouts: **Mac style** and **Windows style**. The only
difference between them is **which side the Close (X) button sits on** in the top
bar — the bottom bar is identical.

### Top bar — Mac style (2 tiers)

| Row | Order |
| --- | --- |
| Left | Close → Transparency → Preview → Always on Top → All Desktops → Background Color → Collapsed title |
| Right | New Note → A− → A+ → Insert Template → Save Template → Settings → Collapse |

### Top bar — Windows style (2 tiers)

| Row | Order |
| --- | --- |
| Left | Transparency → Preview → Always on Top → All Desktops → Background Color → Collapsed title |
| Right | New Note → A− → A+ → Insert Template → Save Template → Settings → Collapse → Close |

### Bottom bar — same for both styles (2 tiers)

| Row | Order |
| --- | --- |
| Left | Duplicate → Copy |
| Right | Word Count → Character Count → Reset Options → Delete |

::: info Close on top, delete on bottom
Putting Close (X) and Delete (trash can) on different bars is an intentional
default, because the two buttons produce completely different results. See the
close-and-delete explanation in [Note Window](/en/guide/note-window) for the full
difference.
:::

The tables above assume every conditional item is available. Transparency, Always
on Top, All Desktops, and Background Color appear only when their plugin is on and
supported on that OS.

## The toolbar style prompt on first launch

If the layout has never been touched, a "Choose a toolbar style" screen appears
once, the first time a note window opens. Its description reads: "Pick which side
the close button sits on in the note toolbar. You can change this anytime in
Settings."

- There are two choices: "Mac style" and "Windows style."
- The one matching the OS you're currently on gets a "Recommended" badge, and that
  option is always placed on the left.
- Once you pick one, that style's default layout is saved and any open note
  windows redraw with the new layout. This screen doesn't appear again.
- If you already customized the layout in an earlier version, you're not asked,
  and your existing layout is kept as-is.

If you change your mind later, you can move things yourself in
"Settings › Appearance › Toolbar Layout," or revert with "Reset to Default
Layout."

## The layout is saved together with the storage folder

Your toolbar layout and the toolbar style you chose aren't a per-device setting —
they're **shared settings saved together in the storage folder**. If your storage
folder syncs through the cloud, the same layout carries over to other computers
too, and backing up the storage folder backs up the layout along with it. See
[Storage Folder & File Structure](/en/guide/storage) and
[Settings Reference](/en/guide/settings) for where these are stored.
