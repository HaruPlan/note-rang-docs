---
title: Shortcuts & Tray
description: How to set shortcuts for note tools, plugin actions, and the global shortcut, plus what you can do from the tray (menu bar) menu and the Windows jump list.
---

# Shortcuts & Tray

Note Rang has two kinds of shortcuts: window-scoped shortcuts, which only work while a note window has focus, and OS-wide global shortcuts, which work even while you're using another app. When no window is open at all, the tray (menu bar) icon is your way back into the app.

## Opening Shortcut Settings

Go to "Settings › Appearance › Shortcuts". The page description reads:

> Runs tools with the keyboard in the focused note window. Click the record button, then press the combination you want (a modifier key is required).

The page has three sections, in order: "Note Tools", "Plugin Actions", and "Global".

## Note Tools

These are nine actions that work while a note window has focus. Pressing them while you're using another app does nothing.

| Action | Default combination | Required plugin |
| --- | --- | --- |
| Zoom In Text | ⌥= (Windows: Alt+=) | Font Size |
| Zoom Out Text | ⌥- (Windows: Alt+-) | Font Size |
| Markdown Preview | None | — |
| Always on Top | None | Always on Top |
| Collapse Header | None | — |
| All Desktops | None | All Desktops (macOS only) |
| Reset Options | None | Reset Options |
| Close (archive) | None | — |
| Delete | None | — |

- Rows with a "Required plugin" carry the note "Works only while the related plugin is on". If that plugin is off, pressing the shortcut does nothing. See [Bundled Plugins](/en/guide/bundled-plugins) for how to turn plugins on and off.
- "Reset Options" is a destructive, irreversible action, so it deliberately has no default combination. If you assign one yourself, it goes through the same confirmation dialog as pressing the toolbar button.
- Shortcuts intercept key input before the editor does. Even while you're typing in the body, a registered combination triggers the shortcut instead of the editor's default behavior.
- Keys are matched by **physical key position**, not by character. This avoids the problem on macOS where the Option key changes the character typed (e.g. pressing `⌥=` types `≠`) — the same physical key is recognized regardless of keyboard layout.

::: tip If the default combination looks empty
The app knows the default combination for "Zoom In Text" and "Zoom Out Text", but if the saved shortcut settings are empty, they may not actually be bound to any key. In that case, press the "Default" button on the right of that row to apply the default combination.
:::

## Plugin Actions

Actions provided by plugins that are currently on — note toolbar buttons, commands that don't take up toolbar space, and selection actions that appear when you select text — are listed here, and you can bind a shortcut to each one. If you turn off or remove a plugin you had previously assigned a shortcut to, its row stays in place so the assignment isn't lost, and it carries the note "This plugin is off or not installed". Turning the plugin back on makes it work again as before.

The Font Size plugin's A+ and A− buttons are already shown above under "Note Tools" as Zoom In/Out Text, so they aren't listed a second time in this section.

## Global Shortcut — "New Note"

The only action you can bind to an OS-wide global shortcut is "New Note".

| Action | Default combination | Scope |
| --- | --- | --- |
| New Note | ⌘⇧N (Windows: Ctrl+Shift+N) | OS-wide |

The settings screen also carries the note "System-wide — works even when the app isn't in focus". No matter which app you're using, pressing this combination creates an empty note and shows it on screen.

::: warning The global shortcut can't be left empty
The "New Note" row doesn't even show a clear (✕) button. To change it you have to record a new combination, and one combination is always kept assigned.
:::

When you record a new combination, the app first tries to actually register it with the OS. Only if that succeeds does it release the old combination and save the new one; if it fails, the **previous shortcut is left in place** and you're told "This combination can't be registered (it may already be in use)." If another app is already using that combination, pick a different one.

## Setting, Changing, and Clearing a Shortcut

1. **Start recording** — Click the button showing the current combination on the row you want to change. Its label changes to "Recording…(Esc to cancel)".
2. **Enter the combination** — Press the keys you want and it's confirmed immediately. **At least one modifier key (⌘, Ctrl, ⌥/Alt, ⇧/Shift) is required** — pressing a single character key alone is ignored and recording keeps waiting.
3. **Cancel** — Press Esc while recording to leave the previous value in place and exit.
4. **Clear** — Press Backspace or Delete while recording, or press the row's ✕ ("Clear Shortcut") button, to remove the assignment. The global "New Note" row is the exception — neither method works on it.
5. **Reset to default** — On a row with a defined default combination, the "Default" button only appears when the current value differs from the default. Pressing it reverts to the default combination.

### When Combinations Conflict

If you assign the same combination to two different actions, both rows carry a "Conflicts with another action" warning. This only warns you — it doesn't block saving.

::: warning Only one of two conflicting combinations will run
When combinations conflict, pressing that key runs only **one** of the two actions, and there's no guarantee which one. If you see the warning, change one of them to a different combination.

The global "New Note" shortcut is not included in this conflict check. Assigning the same combination to a note tool shortcut and the global shortcut shows no warning — you have to check for this yourself.
:::

## Where Shortcuts Are Stored

| Kind | Storage location | Syncs across devices |
| --- | --- | --- |
| Note tool and plugin action shortcuts | Shared settings inside the storage folder (`<storage folder>/.memo/shared-settings.json`) | Yes. If you keep your storage folder in a sync folder, the same assignments apply on your other devices. |
| Global "New Note" shortcut | Per-device settings (`config.json`) | No. You set it separately on each device. |

::: danger "Settings › Manage › Reset" clears all shortcuts
Resetting settings reverts the shared settings entirely to their defaults, and that default has **no shortcuts assigned.** Every note tool shortcut, including Zoom In/Out Text, is cleared, and the default combinations are not automatically refilled. After resetting, press each row's "Default" button to bring them back.

The global "New Note" shortcut reverts to ⌘⇧N (Windows: Ctrl+Shift+N) on reset.
:::

## Default Shortcuts at a Glance

Right after installation, these are the only default combinations Note Rang knows about.

| Section | Action | macOS | Windows |
| --- | --- | --- | --- |
| Global | New Note | ⌘⇧N | Ctrl+Shift+N |
| Note Tools | Zoom In Text | ⌥= | Alt+= |
| Note Tools | Zoom Out Text | ⌥- | Alt+- |

Every other note tool action, and every plugin action, starts out empty — you have to assign it yourself for it to work.

::: info Keys used while editing the body
Editing shortcuts you use inside the editor itself — bold, italic, lists, undo, and so on — are a separate list that doesn't appear on this settings screen. See [Editing](/en/guide/editing) for those.
:::

## Tray (Menu Bar) Menu

Note Rang keeps a single icon in the macOS menu bar and the Windows system tray. The icon's tooltip is `note-rang`. On Windows, the tray icon may end up in the hidden (overflow) area — if you don't see it, click the tray's `^` button to expand it.

The menu items always appear in this order:

| Item | What it does |
| --- | --- |
| New Note | Creates an empty note and opens it right away. |
| Notes & Search… | Opens the [Note List & Search](/en/guide/panel) panel. If it's already open, brings that window to the front. |
| Settings… | Opens the Settings window. If it's already open, brings that window to the front. |
| Check for Updates… | Checks for a new version on demand. Whether it's up to date or the check fails, you're always told the result. |
| Show All | Shows every open note window and brings them above other apps. |
| Hide All | Hides every open note window from the screen. |
| Open Notes | A submenu listing notes whose windows are currently open. If no notes are open, this item doesn't appear at all. |
| (Plugin items) | Tray items registered by plugins are listed here, if any exist. |
| Quit | Fully quits the app. |

### "Show All" and "Hide All"

Both items apply **only to note windows.** They don't touch the list window or the Settings window.

"Hide All" only moves windows out of sight for a moment — it doesn't archive or delete any notes. Pressing "Show All" brings them right back. If you want to manage notes purely from the list, use the note window's "Close" (archive) button instead of "Hide All".

### The "Open Notes" Submenu

- Lists **only notes whose windows are currently open.** Archived notes don't appear here — find those in [Note List & Search](/en/guide/panel).
- Sorted by title, and titles longer than 40 characters are truncated with `…`.
- Titles follow the same rule as the list panel, derived from the first line of the body.
- Clicking an item brings that note's window to the front. Even if the window has since closed, it's reopened for you.

::: warning On macOS, the list may not refresh immediately
On Windows, this submenu automatically redraws every time you create or close a note. On macOS, there's no such automatic refresh, so the submenu may briefly show a stale list even after you open or close notes. It catches up whenever the menu is rebuilt for another reason, such as a language change or a change in plugin tray items. Use "Notes & Search…" if you need to find a note reliably.
:::

### Icon Click Behavior Differences

**macOS** — Clicking the tray icon opens the menu above immediately.

**Windows** — Left-click and right-click behave differently.

| Click | Behavior |
| --- | --- |
| Left-click | If any note windows are open, shows them all and brings them to the front. If no notes are open, opens the Note List & Search panel. The menu does not appear. |
| Right-click | Opens the menu described in the table above. |

::: info The shortcut hint next to the tray's "New Note"
The shortcut hint shown next to the menu item is fixed text baked in when the menu is built (`Cmd+Shift+N`). Changing the global shortcut to a different combination doesn't update this hint, and it also doesn't match the actual default value (`CmdOrCtrl+Shift+N`), so it can look different from the real combination on Windows. Check the actual assigned combination under the "Global" section of "Settings › Appearance › Shortcuts".
:::

## Jump List (Windows Only)

On Windows, right-clicking the Note Rang icon on the taskbar also registers three items in the menu that appears. This is the second way in, for when the tray icon is tucked away in the hidden area.

| Item | Action |
| --- | --- |
| New Note | Same as the tray's "New Note". |
| Notes & Search | Same as the tray's "Notes & Search…". |
| Settings | Same as the tray's "Settings…". |

- Clicking one while the app is off still launches the app and performs that action. Launching this way, **unlike usual, does not also open the note list** (any note windows that were open beforehand are still restored).
- Item names update immediately when you change the app's language.
- If "Show recent items" is turned off on Windows, the system may refuse the registration and the jump list items may not appear. Use the tray icon in that case.

::: info macOS has no jump list
On macOS, this menu isn't attached to the Dock icon. Use the menu bar's tray icon instead.
:::
