---
title: Settings Reference
description: A reference listing every page and item in the Note Rang settings window, along with its default value and when it takes effect.
---

# Settings Reference

All of Note Rang's settings live in one dedicated settings window. Pick a page from the tree on the left, and only that page shows on the right; most values take effect in every other open window the moment they save. This document lists every item, in the same order as the pages.

## Opening the settings window

| Method | Where | Notes |
| --- | --- | --- |
| Tray (menu bar) menu | "Settings…" | The most reliable path |
| Gear button on the note toolbar | "Settings" (tooltip: "Open Settings") | Hidden if you've removed it from the toolbar layout |
| Right-click menu in the note body | "Open Settings" | Works anywhere in the editor |
| Gear button in the note list & search window | "Settings" | Top bar of the list window |
| Taskbar jump list | "Settings" | **Windows only** — right-click the app's icon on the taskbar |

::: info There's no default shortcut for opening the settings window
"Open Settings" isn't in the list of actions you can bind a shortcut to. The only global shortcut assigned by default is New Note, ⌘⇧N (Windows: Ctrl+Shift+N). See [Shortcuts & Tray](/en/guide/shortcuts) for details.
:::

## Window structure

- The left side is a **tree**; the right side shows just the one page you've selected. Switching pages is internal window state, not a browser address, so reloading the window takes you back to the first page.
- The **"Search settings"** field at the top of the tree searches not just page names but the names of individual items inside each page. When an item matches, a hint line shows which phrase it matched.
- Tree items can be collapsed by group (while searching, collapsed state is ignored and everything expands).
- Opening the settings window always shows "Appearance › Theme" first.

The group order is fixed. "Appearance" is always first, "Plugins" always last.

| Order | Group | Pages |
| --- | --- | --- |
| 1 | Appearance | Theme · Font · Shortcuts · Toolbar Layout |
| 2 | Recovery | Note Recovery |
| 3 | Manage | Storage folder · Backup · Reset |
| 4 | Startup | When No Notes Are Open |
| 5 | Help | Getting started |
| 6 | (a group the plugin declares; "Tools" by default) | One page per plugin that has settings |
| 7 | Plugins | Bundled · Community |

::: tip There's no Trash tab
Everything for bringing back deleted content lives in one place: "Recovery › Note Recovery."
:::

### This document's "Applies" notation

| Notation | Meaning |
| --- | --- |
| Immediately | Saving it updates any open note and list windows right away. No restart needed |
| Settings window reloads | The settings window reloads itself after saving. During a storage folder move, backup restore, or settings reset, the whole window locks while this happens; a language change reloads right away |
| Next launch | Only the value is saved — it takes effect starting the next time you open the app |
| Full app restart | You need to quit the app completely and reopen it |

## Appearance

### Theme

The tree label is "Theme," but this page also holds the **language dropdown**.

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| Language | The app's display language. Any active language pack appears as a candidate (Korean and English by default) | Korean if the OS language is Korean, English otherwise | Settings window reloads |
| Theme | Bundled themes `sj_d`/`plain`, any installed theme plugins, or a `{theme}<custom>` variant created by editing colors | `sj_d` | Immediately |
| Colors (15 tokens) | 3 semantic + 4 surface-light + 4 surface-dark + 4 note list panel | The palette the active theme provides | Immediately (preview-only while dragging; saved on release) |
| Search colors | Narrows the list by name, token key, or purpose | — | — |
| Reset one token (↺) | Resets just that one token to the theme's default | — | Immediately |
| Reset All | Clears every color override for this theme and reverts to the base theme | — | Immediately |

Token list and default hex values are tabulated in [Themes & Colors](/en/guide/themes).

### Font

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| Default font size | One of 80 · 90 · 100 · 110 · 120 · 130 · 140 · 150 · 175 · 200%. 100% = 14px, and the saved value is capped to 8–48px | 100% (14px) | Immediately |
| Font | "System Default" + "System · Serif · Monospace" + (macOS) installed fonts | System Default | Immediately |
| Search fonts | Appears only when the list is long | — | — |

::: warning macOS only — installed fonts
Enumerating fonts installed on your computer and adding them to the "Korean" and "Installed Fonts" sections only works on macOS. On Windows you'll only see "System Default" plus the 3 built-in choices.
:::

To adjust just one note's font size, use the A−/A+ buttons on the toolbar (the "Font Size" plugin). See [Themes & Colors](/en/guide/themes) for details.

### Shortcuts

Click the record button, then press the combination you want to assign. **A combination without a modifier key is invalid**; Esc cancels, and Backspace/Delete clears the binding. If the same combination is already used elsewhere, a "Conflicts with another action" warning appears, but it doesn't block saving.

#### Note Tools

These shortcuts only work in the focused note window.

| Action | Default (macOS) | Default (Windows) | Requires plugin |
| --- | --- | --- | --- |
| Zoom In Text | ⌥= | Alt+= | Font Size |
| Zoom Out Text | ⌥- | Alt+- | Font Size |
| Markdown Preview | None | None | — |
| Always on Top | None | None | Always on Top |
| Collapse Header | None | None | — |
| All Desktops | None | None | All Desktops (macOS only) |
| Reset Options | None | None | Reset Options |
| Close (archive) | None | None | — |
| Delete | None | None | — |

For a row with a default assignment, a "Default" button appears — only when the current value differs from that default — so you can revert it in one click. Only Zoom In/Out Text have default assignments; everything else starts empty. "Reset Options" in particular is destructive, so it was deliberately left without a default binding.

#### Plugin Actions

This section assigns keys to the toolbar buttons, commands, and selection actions that active plugins supply. There are no default bindings. Turning a plugin off and back on leaves the binding intact; while it's off, a "This plugin is off or not installed" note appears.

#### Global

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| New Note | An OS-wide global shortcut — it works even when the app isn't on screen. **Can't be cleared** | ⌘⇧N (Windows: Ctrl+Shift+N) | Immediately |

If another app is already using that combination, the warning "This combination can't be registered (it may already be in use)." appears, and the previous value is kept.

::: info The storage location is different
"Note Tools" and "Plugin Actions" are saved to shared settings (the storage folder) and sync across devices, but "Global › New Note" is saved to **local, per-device settings**.
:::

### Toolbar Layout

You configure the top and bottom bars by dragging buttons onto a mockup of the note window. It works with the keyboard too, not just the mouse — ←/→ to reorder, Delete to send an item back to the palette, Enter to place it.

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| Top bar tier count | 0–3 tiers. 0 tiers means "0 tiers — no buttons (stays as a window-drag strip)" | 2 tiers (left · right) | Immediately |
| Bottom bar tier count | 0–3 tiers. 0 tiers means "0 tiers — no bar (more room for the note)" | 2 tiers (left · right) | Immediately |
| Alignment | Only when there's 1 tier. Left / Right | — | Immediately |
| Fold (⋯) priority | With 2+ tiers. "Fold first" / "Normal" / "Keep until last" | Normal | Immediately |
| ✕ Clear | Sends every button in that tier back to the palette | — | Immediately |
| Reset to Default Layout | Reverts to the default layout for the toolbar style (Mac/Windows) you picked initially | — | Immediately |

- The "Palette (unplaced)" only collects items that aren't currently placed. **A control from a disabled plugin, or one not available on this OS, doesn't even appear in the palette.**
- Reducing the tier count doesn't delete the items in the tier that disappears — it moves them to the palette.
- "Reset to Default Layout" only appears when there's something to revert.

The full controls and default layout tables are in [Toolbar Layout](/en/guide/toolbar).

## Recovery

### Note Recovery

Right before a destructive save like an overwrite, the app automatically keeps the previous content. There's no on/off switch — it always runs.

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| Refresh | Re-reads the snapshot list | — | — |
| Restore to This Point | Reverts the content to the snapshot you picked | — | Immediately |

Three limits apply to what's kept, all at once.

| Limit | Value | How it's trimmed |
| --- | --- | --- |
| Count | **20** per note | The very first (oldest) snapshot is kept; trimming starts from the next-oldest generation |
| Age | **30 days** | Snapshots older than this are cleaned up |
| Size | **4 MiB** per note | Anything over the cap is trimmed starting from the oldest middle generation |

- Snapshots for a deleted note stay in the list too, with a "Deleted · N snapshots" badge.
- When you restore, **the current content right before the revert is automatically kept as a snapshot too** — so you can undo the restore itself.
- Snapshots live inside the storage folder (`<storage folder>/.memo/trash/`), so they move with it when you relocate the storage folder, but **they're not included in backup files.**

## Manage

### Storage folder

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| Current storage folder | Shows the path and "N notes · M files" (the path can be selected and copied) | `<Documents>/note-rang` | — |
| Change folder… | Pick a new folder with the native folder picker | — | Settings window reloads (~1.5s later) |

Once you pick a folder, the app first verifies read/write permission for real, then asks a different question depending on the situation.

| Situation | Choices |
| --- | --- |
| The target folder already has notes | Just a confirmation to use those notes as-is, without moving files |
| The target is empty and the current folder has things to move | "Move the files too" / "Switch without moving" / Cancel |
| Both are empty | A single confirmation |

::: warning You can't move into a subfolder of the current storage folder
Besides that, a path that isn't absolute, isn't a folder, or lacks read/write permission is also rejected, with a message explaining why. Don't quit the app while files are being moved.
:::

The storage folder path is a **local, per-device setting**. It doesn't sync. See [Storage & Backup](/en/guide/storage) for the full story.

### Backup

Export your settings and plugins to a single file, and load them back in later.

| Item | Description | Applies |
| --- | --- | --- |
| Export backup… | Saves everything into one zip file (default name `note-rang-backup-YYYY-MM-DD.zip`) | — |
| Import backup… | Pick a file to see a preview, then choose what to restore — "Settings" and/or "Plugins" | Settings window reloads (~2.5s later) |

Inside the backup zip is human-readable JSON and source code.

```
note-rang-backup-YYYY-MM-DD.zip
├─ backup.json                    App version · creation time · schema version · source device OS · plugin list
├─ settings/shared-settings.json  All shared settings (theme · colors · shortcuts · toolbar layout · language · note defaults)
├─ settings/local-prefs.json      Portable local settings (launch at login · global shortcut · startup behavior · panel sort order)
└─ plugins/
   ├─ plugins-state.json          Enabled state · setting values · bundle toggles
   ├─ code/<id>/…                 Full source of every installed community plugin
   └─ storage/…                   Per-plugin storage data
```

::: danger What a backup doesn't include
- **Note content, attachments, and recovery snapshots** — to use your actual notes across devices, point the storage folder at a cloud or NAS sync folder instead.
- **Plugin permission grants** — cleared on both export and import, for safety. You'll need to approve them again under "Plugins › Community" after restoring.
- The storage folder path, and one-time flags (like whether the first-run intro has been shown).
:::

Import has three layers of safety net.

- It automatically backs up the state right before the import, in the same format: `<storage folder>/.memo/backups/before-import-YYYYMMDD-HHMMSS.zip` (up to 5 kept).
- Restoring only **adds** — it doesn't remove a plugin you currently have installed just because it isn't in the backup.
- A backup made by a newer version of the app is rejected.

### Reset

::: warning Reset Settings
Clicking "Reset Settings" reverts **theme, colors, toolbar layout, shortcuts, language, the global font, and note defaults** to their defaults. **Launch at login and the global new-note shortcut reset too**, and so do the local, per-device selections on the "Startup" page and the note list's sort mode.

**Your notes and installed plugins are left untouched.** After you pass through the confirmation dialog, the settings window reloads about 0.9 seconds later.
:::

::: danger Delete All Data
**Permanently deletes** every note stored on this device (content and attachments), every recovery snapshot, shared settings, and every installed plugin along with its data. The storage folder itself stays, but it's left empty. **This can't be undone.**

To unlock the button, you have to type `DELETE` exactly into the input field (always uppercase Latin letters, regardless of language), then pass one more confirmation dialog.

There's no reload after it runs. You need to quit the app from the tray and reopen it for the change to fully take effect — the settings window stays locked until then.
:::

| Item | Description | Applies |
| --- | --- | --- |
| Reset Settings | Only settings go back to their defaults. Notes and plugins are preserved | Settings window reloads (~0.9s later) |
| Delete All Data | Permanently deletes notes, snapshots, shared settings, and plugin data | Full app restart |

::: tip The window locks during destructive operations
From the moment a storage folder move, backup restore, or settings reset is confirmed successful until the window reloads, an "Applying changes. Please wait…" overlay covers the entire settings window. "Delete All Data" covers the window the same way, but since there's no reload, it stays locked showing a restart message instead. This exists to prevent an accident where you change a value on another page and undo the result that was just confirmed.
:::

## Startup

The sidebar label is "When No Notes Are Open," while the page title is "Startup."

| Item | Description | Default | Applies |
| --- | --- | --- | --- |
| When no notes are open | "Open the note list" / "Open a new note" | Open the note list | Next launch |

- **Open the note list**: Only the note list & search panel opens.
- **Open a new note**: The note list & search panel opens along with one more, empty note window, and focus goes to the new note.

::: info Doesn't apply to launching at login
When the app auto-starts after boot, it doesn't open any new window regardless of this setting (any note windows you hadn't archived are simply restored as they were). This is so it doesn't get in the way of whatever else you were using.
:::

This value is a **local, per-device setting**.

## Help

| Item | Description | Applies |
| --- | --- | --- |
| Show the getting started note | Reopens the walkthrough note created the first time you launched the app. If you deleted it, a new one is created | Immediately |

::: info There's no About page
There's no "Info/About" page in the settings window. The Help group has just one thing: the "Show the getting started note" button. Check for updates from the tray menu's "Check for Updates…"
:::

## Settings pages added by plugins

When a plugin declares a settings schema in its manifest and is turned on, a dedicated page for it appears in the tree. Turn the plugin off and that page disappears from the tree too.

- Which group the page lands in follows what the plugin declares; if it doesn't declare one, it's grouped under "Tools."
- Among the bundled plugins, "Templates" and "Duplicate" fall into this category (both under the "Tools" group). See [Bundled Plugins](/en/guide/bundled-plugins) for what each item means.

There are seven widget types a settings form can use.

| type | Shown as | Notes |
| --- | --- | --- |
| `text` | Single-line input | Shows a live preview below for tokens like `{path}`/`{content}` |
| `textarea` | Multi-line input | Fixed-width font, vertically resizable |
| `toggle` | Switch | |
| `select` | Dropdown | |
| `number` | Number input | Supports min, max, and step |
| `list` | Card-style list editor | Add, duplicate, delete, reorder, collapse, and "Restore defaults" |
| `button` | Action button | Has no value — it runs a command |

::: warning Some actions can't run from the settings screen
Among button-type items, one whose condition depends on a note window's state, or one that's destructive, won't run there — the settings screen has no note window. Instead you'll see a message telling you to run it from a note window, with a shortcut or the right-click menu.
:::

## Plugins

### Bundled

The list of plugins, themes, and language packs built into the app. They're grouped in this order: Editor → Tools → Windows → Fonts → Backgrounds → Language → Themes.

| Item | Description |
| --- | --- |
| On/off toggle | Bundled plugins are all on by default |
| 🔒 Required badge | Themes get this badge instead of a toggle — they can't be turned off, and you can only swap them by picking a different one under "Appearance › Theme" |
| Unsupported OS | Gets the badge "This plugin isn't available on your device's OS, so it's automatically turned off," and the toggle is locked (e.g. Transparency and All Desktops are macOS-only) |
| ⚠ Error badge | An item that failed to load and couldn't turn on |
| View Details | Description (README) · permission list · a link to that plugin's settings page |

### Community

The list of third-party plugins you've installed yourself.

| Item | Description |
| --- | --- |
| + Add Plugin | "Install from URL" (an `https://` zip or git repository, `#tag`/`#commit` supported) or "Choose Folder…" |
| Make a plugin | Opens the authoring guide in your default browser |
| Search installed plugins | Narrows the list by name or summary |
| View Details | Description · per-permission approval toggles · "Check for Updates" · "Remove" · developer mode (if loaded from a local folder) · "Recent Errors" |

::: warning Only https URLs can be installed
The install flow always validates the manifest first and then goes through a permission approval screen. Only the permissions you approve turn on, and canceling leaves no downloaded temp files behind. A downgrade or falling short of the minimum host version isn't blocked — it just gets you one more confirmation.
:::

See [Using Plugins](/en/guide/plugins) for the full story on installing, permissions, and updates.

## Local and shared settings

Settings are split across two files by nature.

| Kind | File | Syncs |
| --- | --- | --- |
| Local settings (device-specific) | `config.json` in the app data folder | No |
| Shared settings | `<storage folder>/.memo/shared-settings.json` | Follows the storage folder |

The app data folder is located at:

```
macOS    ~/Library/Application Support/com.haruplan.note-rang/
Windows  %APPDATA%\com.haruplan.note-rang\
```

### Which value is stored where

| Key | Contents | File | Where to change it in Settings |
| --- | --- | --- | --- |
| `vault_path` | Storage folder path | `config.json` | Manage › Storage folder |
| `launch_at_login` | Launch at login | `config.json` | **No UI** (see below) |
| `global_hotkey` | Global new-note shortcut | `config.json` | Appearance › Shortcuts › Global |
| `startup_no_active_action` | What to do when no notes are open | `config.json` | Startup |
| `panel_sort` | The note list's sort mode | `config.json` | Not the settings window — the sort dropdown in the [note list & search](/en/guide/panel) window |
| `welcomed` · `vault_prompted` | Whether the first-run intro has already run | `config.json` | None (internal flag) |
| `theme` · `theme_overrides` | Theme and color overrides | `shared-settings.json` | Appearance › Theme |
| `keybindings` | Per-window shortcuts | `shared-settings.json` | Appearance › Shortcuts |
| `toolbar_layout` · `toolbar_style` | Toolbar layout and the Mac/Windows style | `shared-settings.json` | Appearance › Toolbar Layout |
| `language` | Display language | `shared-settings.json` | Appearance › Theme |
| `defaults.font_size` · `defaults.font_family` | Global font size and font | `shared-settings.json` | Appearance › Font |
| `defaults.transparency` · `markdown_preview` · `pinned` · `all_spaces` | Note defaults | `shared-settings.json` | No UI in the settings window (adjusted per note from the note toolbar) |
| `guide_note_id` | The getting-started note's id | `shared-settings.json` | None (internal value) |

Both files are JSON, and saves are atomic — even if the app quits mid-write, the file never ends up half-corrupted.

### About launch at login

`launch_at_login` defaults to **on** (`true`), and there's no screen in the app to turn it off. Every time the app runs, it re-registers the OS login item to match this value — so even if you remove it from OS settings (macOS "Login Items," Windows "Startup Apps"), it comes back the next time the app runs.

::: warning The only way to turn it off right now
1. Quit the app completely from the tray menu.
2. Open `config.json` in the app data folder with a text editor.
3. Change `"launch_at_login": true` to `false` and save.
4. Relaunch the app.

Clicking "Reset Settings" reverts this value back to its default (on) too.
:::

## When a restart is needed

Almost never. Most values take effect in every open window the moment they save.

| Situation | What happens |
| --- | --- |
| Changing the language, or installing/toggling/removing a language pack | The settings window reloads itself |
| Storage folder move succeeds | Settings window reloads about 1.5s later |
| Backup import succeeds | Settings window reloads about 2.5s later |
| Settings reset succeeds | Settings window reloads about 0.9s later |
| **Delete All Data** | **You need to quit the app and reopen it** |
| Editing `config.json` directly (e.g. launch at login) | Edit it while the app is quit, then relaunch |

## See also

- [Themes & Colors](/en/guide/themes) — the color token table, fonts, language
- [Toolbar Layout](/en/guide/toolbar) — the layout editor and default layouts
- [Shortcuts & Tray](/en/guide/shortcuts) — the full shortcut list and tray menu
- [Storage & Backup](/en/guide/storage) — storage structure and recovery procedures
- [Using Plugins](/en/guide/plugins) · [Bundled Plugins](/en/guide/bundled-plugins)
- [FAQ & Troubleshooting](/en/guide/faq)
