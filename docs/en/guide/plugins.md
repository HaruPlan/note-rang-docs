---
title: Using Plugins
description: Explains what plugins are in Note Rang, and how you install them, approve their permissions, and manage them.
---

# Using Plugins

Most of Note Rang's features are built as plugins. Highlight syntax, the window transparency
slider, even the theme and UI language — all of it is a plugin. This document explains how
plugins work, and how you install a new one, approve its permissions, and manage it.

## What a plugin is

A plugin is a small program that runs only inside an **isolated sandbox**. It can't touch the
app UI, note files, or the storage folder directly — to do anything, it has to send a structured
request to the app. The app carries it out only when that request exactly matches a permission
you've already approved.

A plugin is a single folder, and it contains the following files.

| File | Role |
| --- | --- |
| `manifest.json` | The manifest — name, version, requested permissions, and settings fields (required) |
| `main.js` | The code that runs in the sandbox (required; the file name is set by the manifest's `entry`, and `main.js` by convention) |
| `README.md` | Usage docs rendered in the "Description" section of the plugin detail screen (optional) |

Image files used in the README can live in the same folder.

Plugins fall into two groups.

- **Bundled plugins** — the 19 plugins the app ships with from the start. There's no install
  step, and they're all on by default. See [Bundled Plugins](/en/guide/bundled-plugins) for what
  each one does.
- **Community plugins** — plugins you install yourself, from a URL or a local folder.

::: info Themes, backgrounds, fonts, window options, and language packs are plugins too
The two bundled themes (`SJ_D` and `plain`) and the English language pack are built the same way.
So are the note background color picker, the font list, and the transparency slider. These
plugins don't draw their own UI — they just declare "I provide this capability," and the note
window and settings window do the actual drawing.
:::

## The "Settings › Plugins" screen

Under the "Plugins" group in the settings window's left-hand tree, there are two pages.

| Page | What it holds |
| --- | --- |
| "Settings › Plugins › Bundled" | The app's 19 built-in plugins, plus the 2 bundled themes and the bundled language pack |
| "Settings › Plugins › Community" | Plugins you installed yourself, plus the install button |

Both pages start out showing a list. Click a name in the list and that spot turns into the
detail screen. Click "← List" to go back to the list.

### Reading the list

The list is grouped by category, in this order: **Editor → Tools → Windows → Fonts →
Backgrounds → Language → Themes**. The category is decided automatically from the permissions
the plugin declares.

Each row shows a name and version, an on/off toggle, and a one-line summary. Depending on the
situation, one of these badges can appear too.

| Badge | Meaning |
| --- | --- |
| 🔒 Required | This is a theme plugin. It can't be turned off — you change it only by picking a different theme in "Settings › Appearance › Theme". |
| ⚠ Error | It failed to load, so it couldn't be turned on. See "Recent Errors" on the detail screen for why. |
| Needs permission approval on this device | None of this plugin's sensitive permissions are approved on this device (it was installed on another device, or every permission was turned off). Click "Approve Permissions" to make it work. |
| {permission} — now available · needs approval | A permission that used to be reserved has become active with this app update. |
| Not available on your device's OS, so it's automatically off | This plugin doesn't support this OS. The toggle is locked. |

If you haven't installed any plugins, all you'll see is "No plugins installed."

## What a plugin adds to the app

When a plugin is on, it leaves traces in the following places. Turn it off, and they all
disappear together.

- **Toolbar buttons and status items** — a button or a live number (e.g. a word count) is added
  to the note window toolbar. The plugin doesn't decide its position — you move it yourself in
  ["Settings › Appearance › Toolbar Layout"](/en/guide/toolbar).
- **A settings page** — a plugin with settings fields creates its own page in the left tree,
  usually "Settings › Tools › [plugin name]". You can also get there from the "Open Settings →"
  link on the detail screen.
- **Shortcuts** — commands the plugin registers show up in the "Plugin Actions" section of
  ["Settings › Appearance › Shortcuts"](/en/guide/shortcuts), and you can assign whatever key
  combination you want.
- **Markdown syntax, autocomplete, and embeds** — extended syntax like highlight (`==text==`) or
  wikilinks (`[[title]]`) falls into this category. See
  [Markdown Syntax](/en/guide/markdown-syntax).
- **Theme colors, background colors, fonts, window options, and UI language** — these are added
  as options on their respective screens under "Settings › Appearance".

## Installing a plugin

Installing starts from the **+ Add Plugin** button on "Settings › Plugins › Community". Click
it, and the "Add Plugin" window opens; there are two ways to install.

::: warning There's no drag-and-drop or opening a zip file
There's no way to drag a file into the window or pick and open a downloaded zip. A zip is only
ever fetched from an `https://` address ending in `.zip`.
:::

### 1. From a URL or Git address

Enter the address in the field and click **Install from URL**. The field's placeholder text
reads `https:// zip or git repository URL (supports #tag/commit)`.

| Address you enter | How it's handled |
| --- | --- |
| `https://…/plugin.zip` | Downloads the zip, extracts it, and installs it. |
| `https://github.com/user/repo` | Shallow-clones the Git repository and installs from the default branch. |
| `https://github.com/user/repo#v1.2.0` | Treats what's after `#` as a tag and installs that version. |
| `https://github.com/user/repo#main` | Treats what's after `#` as a branch and installs from it. |
| `https://github.com/user/repo#a1b2c3d` | Treats what's after `#` as a commit SHA and installs that point in history. |

If the address is empty, you'll see "Enter a URL." If it doesn't start with `https://`, you'll
see "Only https URLs can be installed." `http://`, `file://`, and `ssh://` are all rejected.

::: warning You can't install a repository that requires login
The install process is deliberately blocked from asking for credentials. Enter a private
repository's address, and it just fails.
:::

### 2. From a folder on my computer

Click the **Choose Folder…** button on the "From a folder on my computer" row, and the OS
folder-picker dialog opens (titled "Select Plugin Folder"). Pick the folder that contains
`manifest.json`. Cancel, and nothing happens.

This is the method for trying out a plugin you're building yourself. Install this way, and the
original folder path isn't stored, so the "Check for Updates" button won't appear later.

### 3. Preview → approve → install

Installing doesn't happen right away — it goes through three steps: **fetch → approve →
finalize**.

1. The app downloads the candidate to a temporary folder and inspects it. "Fetching…" shows
   during this step. It's rejected right here if there's no manifest file, no code file, or if
   it asks for a permission the app doesn't recognize.
2. Pass inspection, and the **approval screen** appears. It shows the plugin's name, version,
   and every permission listed in the manifest, with the sensitive ones visibly highlighted.
3. Click **Approve & Install**, and it moves to the real install folder. Click **Cancel**, and
   the temporary folder is deleted and "Installation cancelled." appears. Closing the window
   (✕, clicking outside, or Esc) deletes the temporary folder the same way.

::: tip What you approve can't differ from what gets installed
The files shown in step 2 and the files installed in step 3 are **the exact same files**.
Nothing is re-downloaded after you approve, so what you saw on the approval screen can never
diverge from what actually gets installed.
:::

A newly installed plugin turns on automatically. If you're reinstalling a plugin that was
already there, it picks up its previous on/off state.

### Messages during installation

| Message | Situation |
| --- | --- |
| Fetching… | Downloading and inspecting the candidate. |
| Fetch failed: {error} | The address was wrong, or the download failed. |
| Installed: {id} v{version} | Freshly installed. |
| Updated: {id} v{version} | Swapped in for a higher version. |
| Downgraded: {id} v{version} | Swapped in for a lower version. |
| Already up to date (v{version}). | The version matches what's installed, so nothing happened. |
| Install failed: {error} | It failed at the finalize step. |
| Couldn't open the folder. | The folder-picker dialog couldn't be shown. |

Try to install a lower version, and you're asked "The version you're installing (v…) is older
than the installed version (v…). Continue?" If a plugin needs a newer app version than you
have, you're asked "…Some features may not work. Continue?" Click **Continue Installing** on
either one, and it proceeds as-is — neither is a hard block.

### Size limits for installation

| Item | Limit |
| --- | --- |
| Downloaded archive | 10 MB |
| Total size after extracting (or cloning) | 20 MB |
| Number of files inside the zip | 256 |

Beyond this, paths that escape the folder, symbolic links, and absolute-path entries are all
rejected during install.

## Permissions

A plugin lists the permissions it needs in its manifest, and the app allows only the
**intersection of what's listed and what you've approved**. Permissions come in two tiers.

- **Low-risk permissions** — listing them in the manifest is enough. They show up in the list
  on the approval screen too, but they don't require separate approval.
- **Sensitive permissions** — listing them isn't enough. **You have to approve them yourself, on
  this device**, before they actually work.

### Full permission list

| Permission | Approval screen label | Meaning | Tier |
| --- | --- | --- | --- |
| `commands` | Register Commands | Can add app commands | Low-risk |
| `ui` | UI Extensions | Can add UI elements to the screen | Low-risk |
| `editor` | Editor Extensions | Extends editor behavior (patterns, autocomplete) | Low-risk |
| `settings` | Add Settings | Can add plugin settings fields | Low-risk |
| `storage` | Plugin Storage | Can store this plugin's own data on the device (can't read notes) | Low-risk |
| `theme` | Theme Colors | Can define theme colors | Low-risk |
| `background` | Note Background | Provides note background colors | Low-risk |
| `font` | Fonts | Provides font choices | Low-risk |
| `window-control` | Window Options | Provides note window options like transparency and always-on-top | Low-risk |
| `i18n` | Language Pack | Provides UI text in another language | Low-risk |
| `notes:read` | Read Notes | Can read the currently open note's content and the titles of all notes | Sensitive |
| `notes:all-read` | Read All Notes | Can read the title and content of every note, including hidden ones | Sensitive |
| `notes:write` | Write Notes | Can overwrite note content, including notes that aren't currently open (overwritten content can be restored from "Note Recovery") | Sensitive |
| `clipboard` | Clipboard | Can write to the clipboard | Sensitive |
| `windows` | Window Control | Can open a note window when a wikilink is clicked | Sensitive |
| `browser:open` | Open Browser | Can open links in your system's default browser | Sensitive |
| `embed:{domain}` | {domain} Embed | Can display {domain} content inside notes | Sensitive (per domain) |
| `network:{domain}` | {domain} Network | Can send network requests to {domain} (the host sends them on its behalf) | Sensitive (per domain) |
| `invoke:{pluginId}` | Run {target} Commands | Can run commands from another plugin ({target}) — only the ones it exposes | Sensitive (per target) |
| `vault:read` | Read Storage Folder | Can read files in the storage folder | Sensitive · not active yet |
| `vault:write` | Write Storage Folder | Can write files to the storage folder | Sensitive · not active yet |

`embed:`, `network:`, and `invoke:` are separate permissions per domain or target. Approve
`network:api.example.com`, for example, and you still can't reach any other domain.

### The "Not active yet" badge

`vault:read` and `vault:write` are defined in name only — nothing actually uses them yet. The
approval screen carries a "Not active yet" badge, and approving them has no effect right now.
If a later app update makes them actually work, a "now available · needs approval" row and an
**Approve Permissions** button appear in the list, and you're asked again at that point.

### Reading the approval screen

The approval screen shows a label and description for every permission, and a badge can appear
depending on the situation.

- **New Permission** — a sensitive permission newly added in this update. Pay special attention
  here.
- **Not active yet** — the reserved permission described above.
- **Reason given by the plugin: …** — an explanation the plugin's author wrote themselves. It's
  reference information only, not something the app has verified, and it doesn't replace the
  fixed description above.

If it requests no permissions at all, "No permissions requested." is shown.

::: tip You can't approve permissions one at a time on this screen
The approval screen only offers approve-all or cancel. If you want to grant just some
permissions, install first, then turn off the ones you don't want with the per-permission
toggles on the detail screen.
:::

## Managing a plugin after installing

### Turning it on and off

You can turn a plugin off and on right from the list's toggle. Turn it off, and every button,
syntax rule, and settings page it created disappears; turn it back on, and they all come right
back. Theme plugins are the one exception — they can't be turned off.

### Turning off permissions one by one

The "Permissions" section on the detail screen has a toggle for each sensitive permission. If
you change your mind after approving one, you can turn it off individually here. Low-risk
permissions, and the permissions of bundled plugins, are shown read-only.

A permission you've turned off doesn't turn itself back on automatically, even when you later
update that plugin.

### Checking for updates

Click the **Check for Updates** button near the bottom of the detail screen, and it fetches
again from the address you used for the original install and runs the same approval flow. If
the version is the same, it ends with "Already up to date".

::: warning There's no auto-update
The app never checks for a new plugin version or notifies you on its own. You have to click
"Check for Updates" yourself, plugin by plugin. Plugins installed from a local folder don't have
this button.
:::

### Removing a plugin

The **Remove** button near the bottom of the detail screen erases the plugin's code folder, its
on/off, permission, and settings records, and any data it stored — all at once. It also drops
out of the install list in the storage folder, so other devices stop showing the reconciliation
banner for it too.

::: danger Removing runs immediately, with no confirmation dialog
The moment you click "Remove," it can't be undone. Your notes themselves aren't deleted, but any
data the plugin stored separately disappears along with it.
:::

### What's on the detail screen

| Section | Contents |
| --- | --- |
| Source / status | "Bundled", "Local install", or the address used to install it, plus Active/Inactive |
| Description provided by the plugin | The blurb the author wrote. Not a value the app has verified. |
| Permissions | The permission list and toggles described above |
| Settings | An "Open Settings →" link, if it has settings fields |
| Recent Errors | Diagnostic records like rejected calls or handler exceptions (the section itself is hidden if there are none) |
| Description | The plugin folder's `README.md`, rendered as Markdown |
| AI context | Extra info for developers (collapsed) |

### Limits of the README shown in "Description"

The README renders as GitHub-flavored Markdown, but a few things are restricted for safety.

- Only `https://` links become real links; everything else shows as plain text. Clicking a link
  opens it in your system's default browser.
- Raw HTML and `<script>` don't execute — they're demoted to plain text.
- Only images that are **files inside the plugin folder** are shown. Images from external
  addresses show only as alt text, to block tracking.
- If a language-specific README exists, like `README.en.md`, the one matching your current UI
  language is shown first. But since only `README.md` gets copied during install, this
  currently applies only to bundled plugins.

## Using multiple devices

When you sync the storage folder to the cloud and use it across multiple devices, for plugins
only **the fact that they're installed** syncs — **the code and permission approvals do not**.
Approval has to happen separately on each device to stay safe.

### The reconciliation banner

Open "Settings › Plugins › Community" on a new device, and a "Plugins installed on another
device aren't on this one." banner appears, with buttons on each entry.

| Button | What it does |
| --- | --- |
| Install | Fetches again from the original address and runs the approval flow. |
| Remove | Removes just that entry from the storage folder's install list (there's no code, so there's no file to delete). |
| Dismiss | Stops showing that notice on this device. |

A plugin that was originally installed from a local folder doesn't have its original path
recorded, so instead of an "Install" button, it shows only "No code — can't be fetched from the
original device."

::: warning There's no button to undo "Dismiss"
Once you dismiss it, that entry's notice never appears again on that device. If you change your
mind later, install it yourself with "+ Add Plugin" using the same address (the notice shows
the source address alongside the entry, so it's worth writing it down before you dismiss).
:::

When a plugin folder exists but couldn't be read — a broken manifest, or a folder name that
doesn't match its id — a separate notice appears with the reason: "The plugin folder exists but
couldn't be loaded — fix the reason below and it'll appear in the list."

### Re-approving permissions on a new device

If none of the sensitive permissions are approved even after the code arrives, a "Needs
permission approval on this device" row and an **Approve Permissions** button appear in the
list. You have to click it and approve to make it actually work on that device. Even if you
[restored settings from a backup](/en/guide/storage), permission approvals specifically aren't
restored, so you have to approve again the same way.

## Developer mode

If you're building a plugin yourself, a "Developer Mode" section appears on the detail screen —
but only for **plugins installed from a local folder**. Turn on the **Load from folder (hot
reload)** toggle, and the app watches that plugin's **install folder**
(`plugins/<plugin-id>/`) and re-runs just that one plugin every time you save a `.js`, `.json`,
or `.css` file. Buttons and menus update right in place, without reloading any open note window.

- Only one plugin can be watched at a time. Turn it on for another plugin, and the previous
  watch is released automatically.
- It turns itself off when you restart the app. It's never saved anywhere.
- Permission checks apply exactly as usual. It's a convenience feature — it doesn't bypass
  security.

## Where the files live

The app data folder is `~/Library/Application Support/com.haruplan.note-rang/` on macOS, and
`%APPDATA%\com.haruplan.note-rang\` on Windows. Underneath it, you'll find:

| Path | What it holds |
| --- | --- |
| `plugins/<plugin-id>/` | The code and README of an installed plugin |
| `plugins-staging/` | Temporary files waiting for approval (they disappear once you approve or cancel) |
| `plugins-state.json` | This device's on/off state, approved permissions, and plugin setting values — **not synced** |
| `plugin-storage/` | Files where plugins store their own data |

On the storage folder side (where your notes live), there's just one.

| Path | What it holds |
| --- | --- |
| `<storage folder>/.memo/installed-plugins.json` | The install list (id, name, version, and source only). Used for the reconciliation banner on other devices. |

This file **doesn't contain** on/off state or approved permissions. The trust boundary is kept
on the device side, so permissions can't leak even if the storage folder ends up in someone
else's hands.

## Staying safe

There's a line between what the app blocks for you and what you need to judge for yourself. The
app guarantees the following.

- Plugin code runs only inside an isolated sandbox — it can't touch the app UI, note files, or
  the storage folder directly. It can't even style screen elements other than the ones it
  created itself.
- An attempt to use a sensitive permission you haven't approved is rejected immediately, **on
  every single call**.
- A plugin never sends network requests itself — the app sends them on its behalf. It can't
  reach outside the domains you've approved.
- Embedding external content (YouTube, for example) renders only when the final address's
  domain exactly matches an approved domain.
- Opening links is allowed only for `http`, `https`, and `mailto`.
- Before a plugin overwrites a note, the app automatically keeps a snapshot. You can undo it
  from "Settings › Recovery › Note Recovery".

Even so, the following is on you.

- **Read the approval screen before you install.** If you see "Read All Notes", "Write Notes",
  or "{domain} Network" in particular, stop and think about whether it makes sense that this
  plugin needs it.
- **Check the source.** It's safer to install from a repository whose source is public, pinning
  the version with a `#tag` when you can.
- **Check for the "New Permission" badge when you update.** A sensitive permission that wasn't
  there before means what the plugin does has changed.
- **When in doubt, turn it off first.** Turning it off is instantly reversible — removing it
  isn't.

## Building a plugin

Anyone can build a plugin. The **Make a plugin** button on "Settings › Plugins › Community"
opens the authoring guide on GitHub in your system's default browser. This site has the same
content.

- [Plugin development overview](/en/plugin/) — where to start
- [Authoring guide](/en/plugin/authoring/) — the full manifest file and API
- [Examples](/en/plugin/examples) — a set of minimal examples you can copy and start from
- [memo-plugin CLI](/en/plugin/cli) — scaffold, validate, and run without the app
