---
title: 'Storage & Backup'
description: 'Covers where and how Note Rang stores your notes, how to move and sync the storage folder, and how note recovery, backup, and reset work.'
---

# Storage & Backup

Note Rang doesn't store notes in an internal database — it saves them as plain markdown files in a single folder you designate. This document explains that folder's structure, its safety nets (note recovery, backup), and how to avoid losing data.

## What Is the Storage Folder

The **storage folder** is a single folder that holds note bodies, attachments, settings shared across devices, and recovery snapshots. The app never creates notes outside this folder.

The default path is as follows.

| Platform | Default storage folder |
|---|---|
| macOS | `~/Documents/note-rang` |
| Windows | `C:\Users\<username>\Documents\note-rang` |

The first time a note window opens after a fresh install, a one-time prompt titled "Your notes are saved here" shows the current path. Click "Use this folder" to keep it, or "Change in settings" to move it elsewhere. This prompt appears only once; afterward you can always check and change the path from "Settings › Manage › Storage folder".

::: info Some settings live outside the storage folder
What goes into the storage folder is your notes and **shared settings**. **Device-specific settings** — the storage folder path itself, launch at login, the global shortcut — are stored separately in `config.json`, in the OS's app data folder. See the [Settings Reference](/en/guide/settings) for the full breakdown.
:::

## What's Inside the Folder

```
note-rang/                         storage folder root
├─ notes/
│  ├─ <uuid>.md                    note body (raw markdown)
│  └─ <uuid>.json                  metadata for the same note
├─ attachments/
│  └─ <note id>/
│     └─ <uuid>.png                original attachments, e.g. pasted images
└─ .memo/                          app-only hidden folder
   ├─ shared-settings.json         settings shared across devices
   ├─ installed-plugins.json       list of plugins registered to this folder
   ├─ trash/
   │  └─ <note id>/…               "Note Recovery" snapshots
   └─ backups/
      └─ before-import-…zip        automatic snapshot taken right before a backup import
```

The only items the app treats as its own are exactly these three: `notes`, `attachments`, and `.memo`. Any other file or folder you place directly in the storage folder root is never read, moved, or deleted by the app.

### Body and Meta Files

Every note is always made up of two files that share the same name.

| File | Contents |
|---|---|
| `notes/<uuid>.md` | The note body — exactly the markdown you wrote in the editor. |
| `notes/<uuid>.json` | Window position and size; per-note overrides (transparency, background, font size, preview, always on top, all desktops, collapse); archived status; favorite; created/modified timestamps; and more. |

The file name is fixed to the UUID issued when the note is created. Renaming the note doesn't change the file name. If file names kept changing inside a synced folder, conflicted copies would pile up and attachment references would break.

The meta file (`.json`) is stored in a human-readable format, so it's fine to open and look at, but editing it by hand isn't recommended. Always treat the two files as a pair — don't take just one of them along when backing up or moving files elsewhere.

### Titles Are Not Stored

A note has no separate "title" field. The title shown in the list, the window title, and the tray menu is always computed on the fly from the first line of the body.

- Leading and trailing whitespace on the first line, and any leading `#` (markdown heading marker), are stripped.
- Inline syntax markers — bold, italic, strikethrough, highlight, inline code, links — are stripped, leaving plain text only.
- If nothing is left after that, the title shows as **Untitled**.

In other words, renaming the file doesn't change the title, but editing the first line changes the title immediately.

### Attachments

When you paste an image, the original bytes are saved under `attachments/<note id>/` with a new name, and the body stores only a path relative to the storage folder, such as `attachments/<note id>/<filename>`. Because absolute paths are never used, image references don't break when you move the storage folder to a different location or a different device.

## Why Files Never End Up Half-Written

Every file write the app makes — body, meta, attachment, settings, backup — goes through an **atomic write**: a temporary file is written completely in the same folder first, and then that file replaces the target location.

As a result, even if the app is force-quit or the power cuts out mid-autosave, a `.md` file never ends up half-written. Anything reading the file always sees either the **previous complete state** or the **new complete state** — never something in between.

::: warning Unsaved keystrokes are a separate matter
The editor's autosave writes to the file 0.5 seconds after you stop typing (it writes immediately when the window closes or reloads). Anything typed after the last save isn't on disk yet, so if the app is force-quit in that window, that portion is lost.
:::

## Editing Files Directly

Notes are just markdown files, so you can open and edit them in another editor. Just be careful about when the changes take effect.

::: warning There's no live sync
The current version of Note Rang does not watch the storage folder in real time. While the app is running, changes another device or another editor makes to a file do not automatically appear in an open note window or in the list. To be sure an externally made change is picked up, **restart the app**.
:::

On startup, the app scans the `notes/` folder once to pair up bodies (`.md`) and meta files (`.json`) and work out each note's state. It distinguishes notes that have a body but no meta file, notes that have a meta file but no body, and sync-conflict copies whose file name contains `conflicted copy`.

::: warning Conflicted copies are not merged automatically
`conflicted copy` files created by services like Dropbox are only detected — the app does not decide which one is authoritative and merge them. If you see a conflicted copy, open both files yourself to check and clean up. (The numeric-suffix scheme iCloud Drive uses is hard to tell apart from an ordinary file, so it isn't detected.)
:::

If you want to bring in an existing markdown file, it's safer to create a new note in the app and paste the content in, rather than dropping the file directly into `notes/`. That way the matching meta file is created along with it.

If multiple devices edit the same note at the same time while the app is running, conflicted copies are likely. It's safer to edit from only one device at a time, and to quit the app and let syncing finish before switching to another device.

## Moving the Storage Folder

From "Settings › Manage › Storage folder" you can check the current path and the number of notes and files, and pick a different folder with "Change folder…".

Once you pick a folder, the app first verifies permissions by actually writing a test file into it, reading it back, and deleting it. It doesn't just guess from file attributes, because some folders — network drives, or cloud "files on demand" folders — look writable but actually reject writes.

Once verification finishes, you're offered one of the following depending on the target folder's state.

| Target folder state | Choices |
|---|---|
| Empty (and you have notes to move) | "Move the files too" or "Switch without moving" |
| Empty (and there are no notes to move) | Confirm only, then the folder is set |
| Already has notes | Only "Switch without moving" is available — the app continues using that folder's notes |

Choosing "Move the files too" moves only three items — `notes`, `attachments`, `.memo` — to the new folder. Within the same drive this finishes instantly; across drives, everything is copied first, and the originals are deleted **only after every copy has succeeded**. If a problem occurs during copying, the originals are left untouched down to the last byte, and only an error is reported.

::: warning Don't quit the app while moving files
While the move is in progress, "Moving files. Please keep the app open for a moment…" is shown. Once it finishes, the settings window locks briefly and then refreshes automatically.
:::

**There is no feature to merge two storage folders.** If the target already has notes, moving is refused, and the only option left is to continue using that folder's notes. If you want to merge them, you can quit the app, merge the contents of `notes/` and `attachments/` yourself in a file manager, and relaunch the app so it rescans them.

### Errors You Might See When Changing the Storage Folder

| On-screen message (summary) | Cause | What to do |
|---|---|---|
| A full folder path is required | The path is not absolute | Pick the folder again using the folder picker |
| Could not create the folder | Insufficient permission on the parent folder | Check the parent folder's write permission |
| That is not a folder | A file with the same name already exists | Remove the conflicting file, or pick a different folder |
| This folder cannot be read | Insufficient read permission | Check access permissions, or pick a different folder |
| This folder cannot be written to | Read-only or locked folder | Pick a folder you have write access to |
| That folder already holds notes, so the files cannot be moved into it | The target is already a storage folder | Use "Switch without moving", or pick an empty folder |
| That folder already holds app data, so the files cannot be moved into it | The target has only some items, such as `.memo` | Pick an empty folder |
| You cannot move into a subfolder of the current storage folder | You tried to move it into itself | Pick a different folder outside it |
| Could not move the files. Your notes are untouched in the original folder | The move failed partway through | Check free disk space and permissions, then try again |
| The folder changed but the setting could not be saved | Failed to record the path | Restarting the app reverts to the previous folder. Try again |

## Using the Same Notes on Multiple Devices

If you move the storage folder into a synced folder — iCloud Drive, OneDrive, Dropbox, a NAS — multiple devices see the same notes. Note Rang has no sync server of its own; this is the only way to sync.

Here is what follows a synced storage folder, and what doesn't.

| Item | Stored at | Shared across devices |
|---|---|---|
| Note bodies and attachments | `<storage folder>/notes`, `attachments` | Yes |
| Recovery snapshots | `<storage folder>/.memo/trash` | Yes |
| Theme, colors, fonts, shortcuts, toolbar layout, language, note defaults | `<storage folder>/.memo/shared-settings.json` | Yes |
| List of installed plugins | `<storage folder>/.memo/installed-plugins.json` | Yes (the code still needs installing on each device) |
| Storage folder path, launch at login, global shortcut, startup behavior, list sort order | `config.json` in the app data folder | No |
| Permissions granted to plugins | Local to each device | No (re-approve on each device) |

::: tip The storage folder path can differ between devices
Because the storage folder path itself isn't shared, you can point macOS and Windows at the same cloud folder using each platform's own path.
:::

::: warning Avoid editing at the same time
As explained above, the app doesn't watch the folder while it's running. If the same note is left open on two devices at once, whichever saves last wins, or the sync service creates a conflicted copy.
:::

## Note Recovery

Note Rang has no "trash" screen where deleted notes pile up. Instead, "Settings › Recovery › Note Recovery" — which automatically keeps the body right before a destructive change — acts as the safety net. There's no on/off switch; it always runs.

### When Snapshots Are Created

A snapshot is created only in these three cases.

1. When you **delete** a note — the body right before deletion
2. When a plugin **overwrites** a note's entire body — the body right before the overwrite
3. When you **restore** a snapshot — the current body right before the restore (so the restore itself can be undone)

Ordinary autosave from typing in the editor does **not** create a snapshot. Neither does a plugin action that only appends to the end of the body, nor a case where the body is only whitespace and there's nothing to lose.

### How Long Snapshots Are Kept

Three limits apply together to snapshots, and cleanup runs every time a new snapshot is created.

| Limit | Value | Description |
|---|---|---|
| Count | 20 per note | Beyond this, the oldest are removed first. The very first snapshot ever created is exempt from being pushed out by count alone |
| Age | 30 days | Snapshots older than 30 days are cleaned up — even the first one created is not an exception |
| Size | 4 MiB total per note | Beyond this, snapshots are removed starting from the middle generations, keeping the most recent and the oldest |

In other words, **after a month, no snapshots may remain.** Note Recovery is a device for undoing a mistake right after it happens — it is not a long-term storage mechanism.

### Restoring a Snapshot

Opening "Settings › Recovery › Note Recovery" shows a list, on the left, of notes that have snapshots. Notes that have already been deleted are shown alongside them, marked "Deleted · N snapshots".

1. Pick a note on the left.
2. Its snapshots appear on the right, newest first. Select one to preview the full body.
3. Click "Restore to This Point" and confirm.

Restoring replaces the current body with the snapshot's content. The body right before the restore is also kept as a snapshot, so if you don't like the result, you can undo it. Restoring a deleted note creates fresh default metadata and brings it back as a regular note.

::: danger Restoring a deleted note does not bring back its attached images
Deleting a note **immediately and permanently deletes** the note's entire `attachments/<note id>/` folder. Attachments are not included in snapshots. So if you later restore a deleted note, the body text comes back, but the images it pointed to are already gone and show up as broken images.

When a note is only overwritten, not deleted, the attachments folder is left untouched, so the images remain.
:::

::: tip Consider "Close (archive)" instead of deleting
The note window toolbar's "Close (archive)" button (labeled "Close" in the toolbar layout list) only hides the window and leaves the file in place. If your goal is just to tidy up the screen, use this instead of deleting; reopen an archived note anytime from the [notes list](/en/guide/panel). "Delete", on the other hand, is an irreversible action that requires confirming "Permanently delete this note? This can't be undone."
:::

## Backup — Settings and Plugins

"Settings › Manage › Backup" exports this device's app environment to a single file, and loads it back in later.

::: warning Backups do not include your notes
A backup file contains only **settings and plugins**. Note bodies, attachments, and recovery snapshots are not included. To protect your notes themselves, you need to back up the storage folder directly (see the [checklist](#how-to-avoid-losing-data) below).
:::

### What's in a Backup

| Included | Not included |
|---|---|
| Theme, colors, fonts, shortcuts, toolbar layout, language, note defaults | Note bodies and attachment files |
| Launch at login, global new-note shortcut, startup behavior, list sort order | Recovery snapshots |
| Installed plugins' code, active/inactive state, setting values, storage data | Storage folder path (differs per device) |
| | Sensitive permissions granted to plugins |

The backup file is a single zip containing human-readable JSON and the plugin source code.

```
note-rang-backup-YYYY-MM-DD.zip
├─ backup.json                    app version, created time, schema version, plugin list
├─ settings/shared-settings.json  the full shared settings
├─ settings/local-prefs.json      only the device-specific settings that can travel
└─ plugins/
   ├─ plugins-state.json          active/inactive state, setting values
   ├─ code/<id>/…                 installed community plugins' code
   └─ storage/…                   per-plugin storage data
```

The date in the file name is in UTC. The exact creation time is shown in your own time zone on the import preview screen.

### Exporting

Click "Export backup…" and choose where to save it. When it's done, "Saved to "{path}" ({plugins} plugin(s) included)." is shown.

There are limits on the plugin side. Any single file over 2 MiB is excluded, and at most 32 files are included per plugin. So if a plugin's files essential for restoring it (the manifest, the entry file) hit that limit, the plugin isn't included in the backup at all — and that's reflected honestly in the plugin count shown in the confirmation message.

### Importing

Choosing a file with "Import backup…" shows a preview summarizing the creation time, app version, platform, and what's included. This preview is computed from the actual files inside the zip, so no matter what a hand-edited backup claims, it won't be shown as something it isn't.

Then choose what to restore — "Settings", "Plugins" — and click "Restore selected".

- **The state right before the import is always saved automatically.** The current state is written, in the same zip format, to `<storage folder>/.memo/backups/before-import-YYYYMMDD-HHMMSS.zip` before the restore begins. If this save fails, the restore itself does not start.
- Only the **5 most recent** of these automatic snapshots are kept; beyond that, the oldest are deleted first.
- Restoring only **adds**. It doesn't remove a plugin that's currently installed but absent from the backup. To remove one, uninstall it individually from "Plugins › Community", or use "Reset".
- If one plugin fails to restore, the rest are still restored, and only the failed one is called out by name.
- On success, the settings window locks and then refreshes automatically to apply the new settings.

::: warning Plugin permissions are not restored
For security, sensitive permissions granted to plugins are cleared both on export and on import. After restoring, re-approve them from "Plugins › Community". See [Using Plugins](/en/guide/plugins) for details.
:::

### Errors You Might See With Backups

| On-screen message (summary) | Cause |
|---|---|
| Could not save the backup file | Insufficient free disk space, or insufficient folder permission |
| Could not read the file | The file doesn't exist, or you lack read permission |
| That file is too large to be a backup | The file exceeds the limit (64 MiB) |
| That is not a note-rang backup file | Not a zip, or `backup.json` is missing |
| That backup was made by a newer version of the app | The backup was made by a version newer than the current app — update the app and try again |
| The backup is damaged and could not be read | Decompression failed, or a required file is corrupted |
| Pick at least one thing to restore | No checkbox was selected |
| Could not save the state right before the import, so the restore did not start | The storage folder isn't writable — the restore never started |
| Something went wrong while restoring | Only part of it may have been applied — you can go back using the automatic snapshot noted in the message |

## Reset and Full Deletion

"Settings › Manage › Reset" has two actions with very different levels of risk.

### Reset Settings

Theme, colors, toolbar layout, shortcuts, language, the global font, and note defaults return to their defaults. Launch at login and the global new-note shortcut are reset along with them. **Your notes and installed plugins are left untouched.** After you confirm, the settings window locks briefly and then refreshes automatically.

### Delete All Data

::: danger This cannot be undone
This permanently deletes every note stored on this device (body and attachments), recovery snapshots, shared settings, and every installed plugin along with its data. The storage folder itself remains, but everything inside it is emptied. If the storage folder is inside a cloud-synced folder, **it disappears from other devices too.**
:::

As a safeguard, you must type the uppercase word `DELETE` exactly into the field to enable the button, and then pass one more confirmation dialog before it runs. This word is always the uppercase English `DELETE`, regardless of your language setting.

When the deletion finishes, "All data deleted. To fully apply the change, quit the app from the tray and reopen it." is shown, and the settings window locks. This is the one action that requires **fully quitting and relaunching** the app for it to take full effect.

## How to Avoid Losing Data

::: tip Checklist
1. **Back up the storage folder itself.** The app's "Backup" does not include your notes. Use whatever method you already use — Time Machine, your cloud service's version history, a backup tool — to periodically copy the entire storage folder (`notes`, `attachments`, `.memo`).
2. **Keep the storage folder in a synced folder.** Putting it in a cloud-synced folder shares it with your other devices, and also gets you that service's version history.
3. **Avoid editing at the same time.** Edit from only one device at a time, and quit the app to let syncing finish before switching to another device.
4. **Use archive instead of delete.** The toolbar's "Close" only hides the window — it doesn't delete the file.
5. **Don't rely on Note Recovery for long-term storage.** Snapshots are kept only within 20 per note, 30 days, and 4 MiB, and ordinary autosave never creates them.
6. **Save your images before deleting.** When you delete a note, its attachments are permanently deleted immediately and cannot be recovered.
7. **Export a settings backup before a big change.** It's the fastest way to avoid losing your theme, shortcuts, toolbar layout, and plugin configuration.
:::

## See Also

- [Settings Reference](/en/guide/settings) — every item in the settings window and where it's stored
- [Using Plugins](/en/guide/plugins) — installing plugins, permissions, and storage folder access
- [FAQ & Troubleshooting](/en/guide/faq) — questions about syncing and recovery
