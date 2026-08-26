---
title: 'FAQ & Troubleshooting'
description: 'A troubleshooting collection covering the situations and surprising behaviors you may run into while using Note Rang, organized by question.'
---

# FAQ & Troubleshooting

Using Note Rang, there are moments that make you think "is this broken?" Most of the time it's intentional behavior, or something a single setting resolves. Here are the questions that come up most often, grouped by situation.

## Installation & Launch

### Do I really need `--no-quarantine` when installing on macOS?

Yes, you do. Note Rang isn't an app signed and notarized with an Apple Developer ID, so if you download it without this option, macOS Gatekeeper attaches a quarantine attribute and blocks it from running.

```bash
brew install --cask --no-quarantine haruplan/tap/note-rang
```

Automatic updates performed from inside the app don't need this option. See [Installation](/en/guide/installation) for installation instructions.

### I see a "Windows protected your PC" (SmartScreen) warning on Windows

This is a normal warning that appears because the build isn't code-signed. In the warning dialog, click "More info", then choose "Run anyway" to continue installing.

Before continuing, make sure the file you downloaded actually came from the [official releases page](https://github.com/HaruPlan/note-rang/releases).

### Note Rang launches itself when I log in to my computer. Can I turn that off?

Launch at login is on by default, and **there's currently no item in the app's own screens to turn it off.** Every time the app launches, it re-registers the OS's login item to match this setting, so even if you remove the login item from the OS's own settings, it comes back the next time the app runs.

Right now, the only way to turn it off is to edit the settings file directly.

1. Fully quit the app with "Quit" from the tray menu.
2. Open `config.json` in the app data folder and change `"launch_at_login"` to `false`.
   - macOS: `~/Library/Application Support/com.haruplan.note-rang/`
   - Windows: `%APPDATA%\com.haruplan.note-rang\`
3. Launch the app again.

::: warning Resetting brings it back
Running "Reset Settings" under "Settings › Manage › Reset" also reverts this value to its default (on).
:::

### When Note Rang launches automatically, no window appears — but launching it directly opens the note list

This is intentional. Note Rang decides what to show based on how it was launched.

| Launch method | Note list | New note | Restores previous windows |
| --- | --- | --- | --- |
| Launched directly (icon, Dock, Start menu) | Always opens | Only when no notes are open and the setting is "Open a new note" | Yes |
| Launched from the Windows jump list (only the chosen item opens) | Doesn't open | Doesn't open | Yes |
| Launched automatically at login | Doesn't open | Doesn't open | Yes (quietly) |

Choosing "Open a new note" under "Settings › Startup › When No Notes Are Open" makes a new note appear **together with the note list** — it isn't a setting that opens only a new note instead of the list. See [Getting Started](/en/guide/getting-started) for details.

### I deleted the guide notes created on first launch. Can I get them back?

The first launch creates **two** guide notes: a welcome note with a character greeting, and the checklist-style "Getting started" note.

You can reopen the "Getting started" note anytime with the "Show the getting started note" button under "Settings › Help › Getting started" (if you deleted it, a new one is created). There's no feature to recreate the welcome note.

### I want to switch the app's UI to English

Choose `English` from the "Language" dropdown at the top of the "Settings › Appearance › Theme" page. The Settings window refreshes immediately, and any note and list windows that are already open refresh shortly after to switch to English as well.

Only Korean and English are built in by default. If you've never picked a language, the app starts in Korean only when the OS language is a Korean locale, and in English everywhere else. Any other language has to be added by building a language pack plugin yourself (see the [Authoring Guide](/en/plugin/authoring/)).

### How do I check whether a new version is available?

Click "Check for Updates…" in the tray (menu bar / system tray) icon's menu, and you're always told the result — whether you're already up to date or the check fails.

The app also checks quietly once when it starts, but that check only speaks up **when a new version exists** (if you're already up to date, or offline, nothing is shown). It doesn't check again periodically after that. If you accept the install, it downloads and installs the update, then restarts the app.

## Note Window

### I closed an empty note and it disappeared

This is intentional. When you press the "Close" (X) button and **the body is completely empty** (whitespace-only content counts as empty too), the note isn't archived — it's permanently deleted right away, with no confirmation. This keeps notes with nothing worth keeping from piling up in the list.

If there's even a single character in the body, the note isn't deleted — it's archived instead.

### I pressed "Close" — where did my note go?

It wasn't deleted — it was **archived**. "Close" only closes the window; the file itself is left in place. Click that note in the note list (tray › "Notes & Search…") and it automatically unarchives and reopens its window.

The button that actually deletes is "Delete" (the trash icon) on the bottom bar, and that one always goes through a confirmation dialog. See [Note Window](/en/guide/note-window) for details.

### None of the buttons show up on the note window

The toolbar is normally hidden and appears **when you hover the mouse over the note window.** Clicking a spot with no button on it passes the click straight through, and the window moves (drags) instead.

If the button you want still isn't there, check whether it's sitting unplaced in the palette under "Settings › Appearance › Toolbar Layout". You can also revert to the default with "Reset to Default Layout" (see [Toolbar Layout](/en/guide/toolbar)).

### The window has shrunk to a thin strip and I can't see the body

That's the "Collapse" state. The window isn't hidden — it's been shrunk vertically down to just its header, and pressing the collapse button again returns it to its original height. Dragging its bottom edge down also expands it.

Dragging an expanded window's bottom edge up to the minimum height switches it into the collapsed state automatically — it's the same feature. If you've removed the collapse button from the toolbar and then open a note that's already collapsed, the app expands it automatically so you don't get stuck.

### My note window is off-screen and I can't see it

Note Rang saves a window's position as "which monitor, at what location," so if the saved monitor is gone (you unplugged it, or its resolution changed), reopening the window **pulls it back onto a monitor that's currently connected.**

If a window that's already open is off-screen, close that note ("Close") and reopen it from the list — it's restored to a visible position by the same rule.

### I see a "This note could not be opened" screen

It means the problem is limited to that one note window. Your other notes still work, and saved content is safe. The same screen also appears if loading the body takes more than 8 seconds.

Choose "Try again" (reloads only this window) or "Close window" (closes only this window; the note's data is untouched).

## Editing

### Lists (`- `) and blockquotes (`> `) show up as raw symbols

This is intentional. Note Rang's live preview renders headings, bold, italics, strikethrough, inline code, tables, horizontal rules, images, and more, but **bullet/numbered lists and blockquotes always show their markers as-is.** The exception is task lists — `- [ ]` always turns into a checkbox widget regardless of the cursor's position.

An underline-style heading — writing `===` under `Heading` — doesn't get bigger or bolder either. Only the `#`-prefixed form of a heading renders (see [Markdown Syntax](/en/guide/markdown-syntax)).

### Pressing ⌘B again doesn't remove bold

⌘B / ⌘I (Windows: Ctrl+B / Ctrl+I) are **not toggles.** Pressing them again on text that's already `**bold**` wraps another layer of markers around it, producing `****bold****`.

To remove it, use the "Bold" button on the formatting bar that appears when you drag-select text — pressing that one again strips the markers (see [Editing](/en/guide/editing)).

### I can't drag an image in from File Explorer

Note Rang **doesn't support drag-and-drop** for images. There are two ways to add one:

- Copy the image, then paste it into the body (⌘V / Ctrl+V) — the file is copied under `attachments` in the storage folder, and a relative path is inserted into the body.
- Right-click the body › "Add Image…" — only `http`/`https` addresses are accepted.

To resize an image, right-click the rendered image and choose "Resize Image…" (only integers between 16 and 4096 are accepted).

### Pressing ⌘K inserted the literal text `url` instead of a link

⌘K (Windows: Ctrl+K) doesn't open an input field — it inserts `[selected text](url)` literally, as-is. You then have to edit the `url` part into a real address yourself. Pressing it with multiple lines selected does nothing.

If you want to type the address directly, use the "Link" button on the formatting bar that appears when you select text, or right-click › "Add Link…".

### `==highlight==` or <code v-pre>{{text|#f36}}</code> shows up as raw symbols

This is what it looks like when the matching bundled plugin is off. Rendering `==...==` is handled by "Highlight", and text color is handled by the "Text Color" plugin. Turn them on under "Settings › Plugins › Bundled".

Note in particular that the formatting bar's "Highlight" button always appears even when the plugin is off, and it still inserts `==...==` — which is exactly how you can end up with nothing but bare symbols left behind (see [Bundled Plugins](/en/guide/bundled-plugins)).

### The find panel (⌘F / Ctrl+F) shows up in English

The editor's find-and-replace panel uses CodeMirror's own built-in UI as-is, so even when the app language is set to Korean, only this panel's labels (Find, Replace, next, etc.) show in English. There's no functional problem.

To search across every note at once, use the search box in the note list window (see [Note List & Search](/en/guide/panel)).

### I pressed a shortcut and nothing happened

Two reasons are common.

- **The action has no default assignment.** Of the nine note tool shortcuts, only "Zoom In Text" (⌥= / Alt+=) and "Zoom Out Text" (⌥- / Alt+-) come with a default. Every other one has to be assigned yourself under "Settings › Appearance › Shortcuts".
- **The plugin it needs is off.** "Always on Top", "All Desktops", "Reset Options", and font size adjustment only work while their plugin is on.

If you just ran "Reset Settings" under "Settings › Manage › Reset", every shortcut may be cleared (see below).

### I see a "Conflicts with another action" warning

It means you've assigned the same key combination to two or more actions. It's only a warning — it doesn't block saving.

In this state, pressing that key runs **only one of the two, and there's no guarantee which one.** It's best to change or clear one of the combinations. The global "New Note" shortcut isn't included in this conflict check, so assigning it the same combination as something else doesn't trigger a warning (see [Shortcuts](/en/guide/shortcuts)).

## Search & Sort

### I changed the sort to "Modified" but the date stayed the same

The date badge next to a list item is **always the creation date, no matter which sort you pick.** Only the sort criteria changes — the date shown never does.

There are six sort options to choose from: "Added (newest)" (the default), "Added (oldest)", "Modified", "Title", "Longest", and "Recently opened". Favorited (★) notes always rise to a group at the top, regardless of sort order.

### The sort order is different on my other device

The sort mode is a **per-device setting**, so syncing your storage folder doesn't carry it over. It's stored separately, per device, in `config.json` in the app data folder.

For the same reason, the global "New Note" shortcut and the "When No Notes Are Open" setting are also per-device. Theme, colors, toolbar layout, and note tool shortcuts, on the other hand, are stored inside the storage folder and sync (see [Settings Reference](/en/guide/settings)).

### Search doesn't find results by typo or by initial consonants

Search is a **case-insensitive substring match** against the title and body. It doesn't correct for typos (fuzzy search), match by initial consonants, or do any morphological analysis. Matched text isn't highlighted in bold either.

The one exception is dates. Entering a number with a separator, like `2026.07` or `7.23`, or a four-digit year, also shows notes whose creation date matches (a lone number like `7` isn't treated as a date).

### Notes I closed (archived) still show up in the list

This is intentional. Archived notes keep appearing in the list and in search results, and there's no separate indicator showing whether a note is archived.

An archived note differs in only two ways: its window isn't automatically restored when you relaunch the app, and it counts as "none" when the app decides whether any notes are open. The tray's "Open Notes" submenu only lists notes whose windows are actually open.

## Data & Backup

### Where are note files stored?

The default storage folder is `<Documents folder>/note-rang`, and it looks like this inside.

```
<storage folder>/
  notes/<uuid>.md        note body (plain markdown)
  notes/<uuid>.json      per-note metadata (window position, per-note settings, archived status)
  attachments/<note id>/ pasted images and other attachments
  .memo/                 shared settings, recovery snapshots, pre-import backups
```

The file name is fixed to a UUID, so renaming the note doesn't change it. You can check the current path under "Settings › Manage › Storage folder" (see [Storage & Backup](/en/guide/storage)).

### I want to move the storage folder somewhere else

Pick a new folder from "Settings › Manage › Storage folder › Change folder…". The app actually writes a file into that folder to verify permissions, then, depending on the situation, has you choose between "Move the files too" and "Switch without moving".

::: warning Don't quit the app while it's moving
While files are being moved, saving pauses briefly and the screen shows "Moving files. Please keep the app open for a moment…". You can't move into a subfolder of the current folder, and if the target already has notes, the two folders aren't merged — the app just continues using that folder's notes.
:::

### I want to see the same notes on multiple devices

Move the storage folder into a synced folder like OneDrive, iCloud Drive, or a NAS. Notes are just plain `.md` files, so your sync tool carries them over as-is.

That said, the following two things stay separate per device:

- Per-device settings, such as the storage folder path, the global "New Note" shortcut, list sort order, and launch at login
- Plugins' active/inactive state and permission approvals (you have to re-approve these on a new device)

### A note edited on another device doesn't show up on screen

Note Rang **doesn't watch the storage folder in real time.** External changes are picked up with a single scan when the app starts, so if another device changes a file while your app is running, it doesn't automatically appear on screen. Quit the app and reopen it.

::: warning Don't edit the same note on two devices at the same time
Your sync tool may create a conflict file named something like `conflicted copy`. The app doesn't merge these files automatically.
:::

### I opened a backup file and my notes aren't in it

The backup under "Settings › Manage › Backup" is an **environment backup.** It contains only settings (theme, colors, shortcuts, toolbar layout, language, note defaults), device settings like launch at login, the global "New Note" shortcut, "When No Notes Are Open", and list sort order, and installed plugins' code, settings, and data — **it does not contain note bodies, attachments, or recovery snapshots.**

To move or protect your notes themselves, copy the entire storage folder, or keep it in a synced folder. Sensitive permissions you approved for plugins also aren't backed up or restored, for security reasons, so you have to re-approve them on a new device.

### Can I bring back a note I deleted by mistake?

Under "Settings › Recovery › Note Recovery", you can pick a past snapshot and restore it. Snapshots, though, are only created **right before a destructive save** — deletion, a plugin's full overwrite, or right before a restore. Content that autosaves as you type doesn't leave a snapshot behind.

::: danger A restored note's images show up broken
Snapshots only keep the body text. Deleting a note permanently deletes that note's attachment folder immediately, so even if you later restore the body, the images it pointed to don't come back.
:::

Snapshots are cleaned up under a limit of 20 per note, 30 days, and 4 MiB, so older ones can disappear.

### What gets erased when I reset?

"Settings › Manage › Reset" has two actions with very different natures.

- **Reset Settings** — Reverts theme, colors, toolbar layout, language, font, and note defaults, along with launch at login and the global shortcut, to their defaults. Your notes and installed plugins are left untouched. Note tool shortcuts, though, don't revert to their defaults here — they're **all cleared**, so you have to bring Zoom In/Out Text back with each row's "Default" button.
- **Delete All Data** — Permanently deletes notes, attachments, recovery snapshots, shared settings, and installed plugins along with their data. You have to type `DELETE` to continue, and it can't be undone. After it runs, the screen locks, and you need to quit the app from the tray and reopen it for the change to fully take effect.

## Plugins

### A plugin installed on another device isn't on this one

The storage folder only syncs "what's installed" — **plugin code itself isn't synced.** So on a new device, "Settings › Plugins › Community" shows the notice "Plugins installed on another device aren't on this one."

If the source is a URL or Git, the "Install" button fetches it again from the same location. A plugin that was installed from a local folder doesn't record its original path, so you have to pick that folder again on that device to install it (see [Using Plugins](/en/guide/plugins)).

### The plugin list shows "Needs permission approval on this device"

Sensitive permission approvals are stored **locally to the device only** and aren't synced. Even if you approved them on another device, you have to approve them again on this one for the plugin to actually work.

Clicking the "Approve Permissions" button in the list opens the approval screen. The same applies after restoring a backup.

### Do plugins update automatically?

No. There's no automatic check and no notification. You have to open the plugin under "Settings › Plugins › Community" and click "Check for Updates" yourself.

A plugin installed from a local folder doesn't save its original path, so this button doesn't even appear for it. An update that adds a new sensitive permission requires re-approval.

### I can't turn off the theme

A theme must always be active, so instead of an on/off toggle, it just carries a "🔒 Required" badge. To change it, pick a different theme under "Settings › Appearance › Theme" (see [Themes & Colors](/en/guide/themes)).

There are two bundled themes, `sj_d` (the default) and `plain`, and the same screen also lets you edit color tokens like the accent color directly.

## Platform-Specific

### The transparency slider and "All Desktops" button don't show up on Windows

Both features are **macOS-only.** The "Transparency" and "All Desktops" plugins show up automatically turned off on Windows and can't be turned on. On Windows, note windows are always opaque.

"Always on Top" works on both platforms.

### Installed fonts don't show up in the font list on Windows

Scanning your system's installed fonts and adding them to the list currently **only works on macOS.** On Windows, the "Installed Fonts" and "Korean" sections are empty, and only the default "System", "Serif", and "Monospace" candidates appear.

To adjust just one note's font size, use the toolbar's A−/A+ buttons; to change the default size for every note, use "Settings › Appearance › Font".

### Clicking the tray icon on Windows doesn't open a menu

On Windows, behavior differs by which mouse button you click.

- **Left-click**: If any note windows are open, shows them all and brings them to the front. If none are open, opens the note list. No menu appears.
- **Right-click**: Opens the tray menu.

If the tray icon is tucked into the hidden area and hard to find, you can also right-click the app's taskbar icon and use the "New Note", "Notes & Search", and "Settings" items (the jump list) that appear there.

### The tray's "Open Notes" list isn't up to date on macOS

On macOS, this submenu isn't redrawn the instant you open or close a note, so it may briefly show the previous list (on Windows, it updates automatically).

The note list window (tray › "Notes & Search…") is always up to date, so for certainty, it's better to look there.

::: tip If you couldn't find the answer here
Write up the situation that reproduces the problem and let us know on the [GitHub repository](https://github.com/HaruPlan/note-rang).
:::
