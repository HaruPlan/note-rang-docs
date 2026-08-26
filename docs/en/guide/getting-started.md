---
title: Getting Started
description: What appears the first time you launch Note Rang, what's in the getting started note, and the basic workflow for creating and finding notes again.
---

# Getting Started

The first time you launch Note Rang after installing it, three windows appear. This page explains what each of those three windows is, how to handle the prompts that only appear once, and the basic workflow for creating, closing, and finding notes again.

## What Happens the First Time

After a fresh install, when you click the app icon to launch it directly, the following three windows appear together.

| Window | What it is |
| --- | --- |
| Welcome note | A note with the character logo and a short greeting. Its first line becomes its title, so it shows up in the list as "Welcome to note-rang! 👋" |
| **Getting started note** | A walkthrough note with a checklist split into four sections. It's starred (★), so it's pinned to the top of the note list |
| Note list | The panel window for finding and searching notes. Its window title is "Notes" |

::: info The two notes are different
The welcome note and the getting started note are **two separate notes.** You can delete either one, but only the **getting started note** can be reopened later (from "Settings › Help"). Once you delete the welcome note, there's no way to bring it back.
:::

The welcome note is only created the first time you launch the app on this device and the storage folder has no notes at all. The getting started note is created exactly once per storage folder, so if you share the same storage folder across multiple devices, it's only created once, on whichever device opens it first.

::: warning If it auto-started as a login item
When the app auto-starts at login, neither the note list nor a new note appears. Only your **non-archived note windows are quietly restored**, without stealing focus from whatever app you're working in.
:::

## Two One-Time Prompts

When a note window appears, up to two full-window prompts show up in order. Each one appears only once and never shows up again.

### 1. Choosing a Toolbar Style

"Choose a toolbar style" appears first, with the description "Pick which side the close button sits on in the note toolbar. You can change this anytime in Settings."

- **"Mac style"** — Puts the close button on the left.
- **"Windows style"** — Puts the close button on the right.

Whichever option matches the OS you're currently using carries a "Recommended" badge. Choosing one saves that style's default toolbar layout and refreshes the window. If you want to change it later, or move buttons around one by one, see [Toolbar Layout](/en/guide/toolbar).

### 2. The Storage Folder Notice

Next, "Your notes are saved here" appears along with your current storage folder path. You can select and copy the path.

- **"Use this folder"** — Dismisses the prompt and keeps using it as is.
- **"Change in settings"** — Dismisses the prompt and opens the Settings window.

This prompt **doesn't change the folder.** It's purely informational — the actual move happens in Settings. Even if you close the window without answering, it won't appear again on the next launch.

## Where Notes Are Stored

Notes and attachments are all kept in one place: the **storage folder.** The default location is `note-rang` under your Documents folder.

| OS | Default storage folder |
| --- | --- |
| macOS | `~/Documents/note-rang` |
| Windows | `C:\Users\<user>\Documents\note-rang` |

Notes accumulate as plain markdown `.md` files, not an app-specific format. Move the storage folder into a sync folder like OneDrive or iCloud Drive, and you can see the same notes across multiple devices. You move it from "Settings › Manage › Storage folder" — see [Storage & Backup](/en/guide/storage) for the details.

## What's in the Getting Started Note

The getting started note is a checklist that begins: "Welcome to Note Rang. Work through the list below and you'll feel at home in five minutes." Lines with checkboxes are markdown task-list items, so you can check them off right in the editor (the one exception is the storage-folder line under "Make it yours", which is a plain fact with no checkbox). It's organized into four sections.

### This Note Window

- Drag an empty spot with no text to move the window, and drag an edge to resize it.
- Hover near the top of the note to reveal its toolbar. Try "Collapse", "Transparency", "Always on Top", and "All Desktops".
- "Close" doesn't delete the note — it just puts it away for a moment. You can reopen it anytime from the note list.

### Writing

- Select text by dragging or with Shift+arrow keys, and a formatting bar appears. Try "Bold" and "Text color".
- Markdown works as you type. Notation like `# Heading`, `**bold**`, or `- [ ] a to-do` is shown formatted right away.
- To link to another note, write `[[Note title]]`. Click it and that note opens.
- Right-click in the body for "Add Image…" and "Add YouTube…". You can also paste an image straight from the clipboard.

### Finding Notes

- Use the tray (menu bar) icon to create a new note or open the note list and search.
- Press ⌘⇧N (Windows: Ctrl+Shift+N) and a new note appears no matter which app you're using.
- Star (★) a note in the list to pin it to the top — that's how the getting started note got there.
- Use "Sort" above the list to switch between ordering by date added, last modified, name, and more.

### Make It Yours

- Change the theme, colors, font, shortcuts, and plugins in Settings. Saving applies to open windows right away.
- Notes are plain `.md` files in the storage folder. Move that folder in "Settings › Manage › Storage folder", and export or restore in "Settings › Manage › Backup".

The last line reads: "Done reading? Feel free to delete this note — you can always open it again from Settings › Help." Even if you do delete it, you can reopen it using the method below.

## Reopening the Getting Started Note

Go to "Settings › Help › Getting started" and click "Show the getting started note". If the guide note still exists, its window is brought to the front; if you deleted it, a new one is created and opened.

::: warning The welcome note can't be brought back
This button only handles the getting started note. There's no way inside the app to recreate the welcome note once it's deleted.
:::

## Basic Workflow

### Creating a New Note

| Method | Where |
| --- | --- |
| ⌘⇧N (Windows: Ctrl+Shift+N) | An OS-wide global shortcut that works no matter which app you're using |
| Tray "New Note" | macOS menu bar / Windows system tray icon |
| "New note" in the note list | The note list window |
| Right-click in the body → "New Note" | Inside an open note window |

You can change the global shortcut from "Settings › Appearance › Shortcuts". See [Shortcuts & Tray](/en/guide/shortcuts) for details.

### Writing

There's no save button. A moment after you stop typing, it's written to the file automatically, and since writes go to a temporary file that then replaces the real one, the file never ends up half-broken even if the app quits mid-save.

A note's **title is derived automatically from the first line of the body.** There's no separate title field, so writing `# Today's tasks` on the first line makes it show up as "Today's tasks" in both the list and the window title. If the first line is empty, it shows as "Untitled".

### "Close" and "Delete" Are Different

::: danger Keep this distinction in mind
- **"Close"** — Just puts the note window away; the data stays exactly as it was. Reopen it anytime from the note list. In the default layout, it's in the note window's top toolbar.
- **"Delete"** — Permanently deletes the note, after one confirmation: "Permanently delete this note? This can't be undone." In the default layout, it's on the right side of the bottom toolbar.
:::

Deleting a note also immediately removes its attachment folder. The body right before deletion is automatically kept for recovery, but attached images are not, so if you later restore the body, its images will show up broken. The scope and limits of recovery are covered in [Storage & Backup](/en/guide/storage).

### Finding a Note Again

Find it in the note list window. Open it from the tray icon's "Notes & Search…".

- Type into the search field at the top ("Search notes & dates…") to search titles and bodies.
- Choose from "Sort": "Added (newest)", "Added (oldest)", "Modified", "Title", "Longest", or "Recently opened".
- Click the star (★) to pin that note to the top of the list.

For the full details, see [Note List & Search](/en/guide/panel).

## Relaunching the App

Launching the app directly restores all your non-archived note windows and opens the note list along with them. If the app is already running and you click the icon again, no new process is created — every open note window is simply shown and brought to the front.

When no notes are open (because you archived or deleted them all), you choose what else opens with it in "Settings › Startup › When No Notes Are Open".

| Option | Behavior |
| --- | --- |
| "Open the note list" (default) | Opens only the note list |
| "Open a new note" | Opens an empty note in addition to the note list |

::: info The note list opens regardless of this setting
Launching the app directly always opens the note list. This setting only decides "whether to also open a new note on top of it." Choosing "Open a new note" doesn't open a new note **instead of** the note list.

However, this setting doesn't apply when the app auto-starts as a login item — in that case, neither the note list nor a new note appears (non-archived note windows are still restored as usual).
:::

## Auto-Start at Login

Note Rang has **launch-at-login turned on by default.** When it starts this way, neither the note list nor a new note appears — only your non-archived note windows are quietly restored.

::: warning There's no screen in the app yet to turn this off
There's no toggle for this in Settings, and even if you remove Note Rang from the OS's login items list, the app re-registers itself the next time it runs. For now, the only way to turn it off is to edit the config file directly.

1. Fully quit the app with the tray's "Quit".
2. Open `config.json` in a text editor, at:
   - macOS: `~/Library/Application Support/com.haruplan.note-rang/config.json`
   - Windows: `%APPDATA%\com.haruplan.note-rang\config.json`
3. Change `"launch_at_login": true` to `"launch_at_login": false` and save.
4. Relaunch the app.

Running "Reset Settings" under "Settings › Manage › Reset" also resets this value back to its default (on).
:::

## Quitting the App

Clicking "Close" on a note window doesn't quit the app. To quit it completely, click the **tray icon › "Quit"**.

The tray menu also has "New Note", "Notes & Search…", "Settings…", "Check for Updates…", "Show All", "Hide All", and "Open Notes". What each item does is covered in [Shortcuts & Tray](/en/guide/shortcuts).

## Next Steps

- [Note Window](/en/guide/note-window) — Moving, collapsing, always-on-top, transparency, and other ways to work with the window itself
- [Editing](/en/guide/editing) — The selection formatting bar, inserting images, wikilinks
- [Settings Reference](/en/guide/settings) — Every value you can change
- [FAQ & Troubleshooting](/en/guide/faq) — When you get stuck
