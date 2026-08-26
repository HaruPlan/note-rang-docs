---
title: Note List & Search
description: A guide to the Note List & Search panel, where you browse every note in one place, find notes by title, body, or date, and handle favorites, sorting, and deletion.
---

# Note List & Search

**Note List & Search** is a small list window that shows every note in Note Rang in one place. Use it to find and open notes, pin favorites to the top, and delete notes you no longer need.

## Opening the Panel

| Method | Description |
| --- | --- |
| Tray (menu bar) icon → "Notes & Search…" | The default path on any platform. |
| Right-click in a note body → "Open Notes & Search" | Use this to jump straight from writing to the list. |
| Launch the app directly | Starting the app fresh also opens the list. If the app is already running and you launch it again, the list opens only when no note window is open. |
| Left-click the tray icon (Windows only) | The panel opens only when no note window is open. |
| Taskbar jump list → "Notes & Search" (Windows only) | Available by right-clicking the app's taskbar icon. |

When you **launch the app fresh**, the list opens together with the app whether or not any notes are already open. But when you **relaunch an app that's already running**, and at least one note window is open, those notes are simply brought to the front and made visible — the list does not open. **It also doesn't open when the app starts via launch-at-login or a jump list item.** See [Getting Started](/en/guide/getting-started) for the full startup rules.

::: info There's no global shortcut to open the panel
The only action you can bind to an OS-wide global shortcut is "New Note". See [Shortcuts & Tray](/en/guide/shortcuts) for details.
:::

Only one panel can be open at a time. If it's already open and you try to open it again, no new window is created — the existing one is just brought to the front.

## Window Overview

The panel window's title is "Notes", and unlike a note window, it's a regular window with the OS's standard border and window buttons. It opens at 320 × 480 pixels and you can freely resize it by dragging its edges.

The top bar of the window has the following elements, in order:

- **Search field** — placeholder text reads "Search notes & dates…".
- **"New note"** — creates an empty note and opens its window right away.
- **"Select"** — turns on selection mode for deleting multiple notes at once. While it's on, it changes to "Cancel selection".
- **"Settings"** — opens the Settings window.
- **"Sort"** — a dropdown for choosing the list order.

::: tip If the sort dropdown wraps to the next line
The sort dropdown is the widest element in the top bar, so at the default width (320px) it doesn't fit on the same line as the search box and wraps to the next line instead. Widen the window a little and they'll sit side by side.
:::

## Reading List Items

Each row shows a title and a creation-date badge, and if the row matched a text search, a one-line preview appears below it. Hovering over a row reveals a favorite star on the left and a delete button on the far right.

- **The title is derived from the first line of the note body.** A leading `#` and inline syntax like bold, italics, inline code, and links are stripped away, leaving only the plain text. For example, `# Shopping List` shows up in the list as `Shopping List`. If the first line is empty, the note is shown as "Untitled".
- **The date badge is always the creation date**, never anything else. It's shown as `YYYY.MM.DD` in your device's time zone. Changing the sort order to "Modified" or "Recently opened" does not change the date shown in the badge.
- If there are no notes at all, the list area simply shows "No notes".

## Pinning to the Top with Favorites

Hovering over an item reveals a star button to the left of the title. Click it to "Add to favorites", and that note **moves to a group at the very top of the list, regardless of sort mode.** Click it again to "Remove from favorites". No confirmation dialog appears.

An item that's already a favorite always shows a filled star, even without hovering. Within the favorites group, and within the rest of the list, the sort rule you chose below still applies.

::: info Favorites are different from "Always on Top"
The star in the list changes **the note's order in the list.** "Always on Top", which keeps a note window above other windows, is a separate feature. See [Note Window](/en/guide/note-window).
:::

## Sort

The "Sort" dropdown has six options.

| Display name | Order |
| --- | --- |
| Added (newest) | Notes with the most recent creation time first. **This is the default.** |
| Added (oldest) | Notes with the oldest creation time first. |
| Modified | Notes whose body was most recently saved come first. |
| Title | Alphabetical order for the title (Hangul dictionary order or the Latin alphabet). Numbers are read in natural numeric order (2 comes before 10), and case and accents are ignored. |
| Longest | Notes with the most characters in the raw Markdown source come first. Whitespace and Markdown symbols are counted too. |
| Recently opened | Notes most recently opened come first. Notes that have never been opened always sink to the very bottom. |

Your choice is saved immediately and carries over the next time you open the panel. However, this value is a **per-device setting** (`config.json`), so syncing your storage folder does not carry it over to another device. See the [Settings Reference](/en/guide/settings) for which settings sync and which stay on the device.

## Search

Typing in the search box runs the search about 0.2 seconds later. Clearing the search term goes through the same delay before the list returns to showing everything.

- It searches **both the title and the full body** together.
- It's a **case-insensitive substring search.** Only notes that contain the exact characters you typed are matched.
- It is not a fuzzy search that tolerates typos, and it doesn't analyze word endings or particles. Searching for `노트랑을` only matches notes where `노트랑을` appears verbatim in the body.
- Matched text in search results is not highlighted in bold.
- Search results still follow the sort order you chose above.

When a match is found in the body, the text around it is trimmed and shown as a one-line preview (20 characters before and 50 after, with `…` marking the trimmed side). If only the title matches and the body doesn't, the title itself is used as the preview.

### Finding by Date

If your search term looks like a date, notes whose **creation date matches** are added on top of the text search results. All of `.`, `-`, `/`, and spaces are accepted as separators, and single-digit numbers are automatically zero-padded for comparison.

```
2026        A four-digit year alone → notes created in 2026
2026.07     year.month → July 2026
2026-7-23   year-month-day (same as 2026.07.23)
7.23        month.day → notes whose creation date includes 07.23
```

::: warning A lone single-digit number is not treated as a date
A single number without a separator, like `7` or `23`, produces too many false positives, so it's not treated as a date search — only a plain text search runs in that case. A four-digit number (`2026`) is the exception and is always recognized as a year.
:::

## Archived Notes Are Still in the List

Clicking "Close" on a note window doesn't delete the note — it **archives** it. An archived note's window just doesn't reopen automatically the next time you launch the app; it still stays in the list and in search results. The list doesn't visually distinguish archived notes from non-archived ones.

**Clicking an archived note in the list automatically unarchives it and opens its window.** Think of it as: pulling a closed note back out of the list restores it to the state it was in before you closed it.

::: info Different scope than the tray's "Open Notes"
The tray menu's "Open Notes" submenu lists **only notes that currently have a window open.** Archived notes with no window don't appear there.
:::

## What You Can Do with an Item

The panel has no right-click context menu. Every action is done through the icon buttons that appear on hover and the buttons in the top bar.

### Opening

Clicking an item, or giving it focus and pressing Enter, opens that note's window. Clicking a note that's already on screen again still updates the "last opened" time used by "Recently opened".

Clicking a note that was just deleted from another window shows "This note has already been deleted." and reloads the list.

### Deleting One Note

Pressing the trash button at the far right of an item shows a confirmation dialog: `Permanently delete "{title}"? This can't be undone.` Pressing "Delete" removes the `.md` file, the metadata file, and that note's attachment folder from the storage folder.

### Deleting Multiple Notes at Once

1. Press "Select" in the top bar. A checkbox appears on each item.
2. In selection mode, clicking an item or pressing Enter no longer opens the note — it only toggles the checkbox. The favorite and delete buttons are also hidden during this time.
3. Once you check one or more items, a "Delete {count}" button appears below the top bar. This button stays visible even while you scroll the list.
4. Pressing the button shows the confirmation dialog: `Permanently delete {count} selected notes? This can't be undone.`
5. Turning off selection mode with "Cancel selection" clears every checked item.

If some deletions fail, only the count of failures is reported — no per-note reasons are shown.

::: danger Deletion skips the trash
Deleting from the panel removes files from the storage folder directly. It doesn't go to the OS trash, and there's no undo button in the panel. That said, Note Rang keeps a recovery copy of the body right before deletion, so if you deleted something by mistake, see "If You Deleted Something by Mistake" below.
:::

## Keyboard Controls

- **Tab / Shift+Tab** — Moves focus from the search box → top bar buttons → list items, in that order. The checkbox, star, and delete buttons inside an item each get their own stop too.
- **Enter** — Opens the focused item's note (in selection mode, toggles its checkbox instead). When a button has focus, Enter and Space activate only that button.
- **There's no up/down arrow navigation between items.** Move between them with Tab.
- When toggling a favorite or reloading the list causes a re-render, focus that was **inside the list** returns to the same spot on the same note. If that note has disappeared from view due to search or deletion, focus is released.
- In confirmation dialogs, focus defaults to "Cancel", so an absent-minded Enter press won't confirm a deletion. These dialogs don't close with Esc — click "Cancel" or click outside the dialog instead.
- There's no way to close the panel window itself with Esc. Since it's a regular window, close it with the title bar's close button or the OS's standard window-close shortcut (⌘W / Windows: Alt+F4).

## The List Refreshes Automatically

When a note is saved, archived, or deleted from another window, the panel receives a signal and reloads the list. To keep the screen from flickering constantly when autosave fires across several windows at once, these refreshes are briefly batched together (about 0.3 seconds). Toggling a favorite or deleting bypasses this wait and is applied immediately.

## If You Deleted Something by Mistake

Right before deleting a note, Note Rang keeps its body as a recovery snapshot (notes whose content is only whitespace are not kept). Opening "Settings › Recovery › Note Recovery" lists deleted notes too, alongside a "Deleted · {count} snapshots" label — pick a snapshot and press "Restore to This Point" to recreate that note.

The same thing happens right before a destructive save like an overwrite — the previous body is kept the same way. See the [Settings Reference](/en/guide/settings) for full details.
