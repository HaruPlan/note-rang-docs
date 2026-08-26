---
title: Installation
description: How to install Note Rang on macOS and Windows, how automatic updates work, and how to uninstall it if you need to.
---

# Installation

Note Rang runs on macOS and Windows. On macOS, install it from a personal Homebrew tap; on Windows, install it from the installer on the releases page. Once installed, the app checks for new versions on its own, so you only need to go through the steps below once.

## System Requirements

| Item | macOS | Windows |
| --- | --- | --- |
| Minimum version | macOS 10.15 Catalina or later | No minimum version has been announced |
| Architecture | Apple Silicon and Intel (universal build) | 64-bit (x64) |
| Code signing | Not signed or notarized with an Apple Developer ID | Not code-signed |

::: warning This is an unsigned build
Note Rang isn't signed or notarized with an Apple Developer ID, and there's no code-signing certificate on the Windows side either. That means you'll need to get past Gatekeeper once on macOS, and SmartScreen once on Windows. Each platform's steps below show you how.
:::

## macOS — Install with Homebrew (Recommended)

Paste the following line into a terminal.

```bash
brew install --cask --no-quarantine haruplan/tap/note-rang
```

Once installation finishes, `/Applications/Note Rang.app` is created, and you can launch it from Launchpad or Spotlight as "Note Rang".

### Why `--no-quarantine` Is Needed

::: danger Without this flag, the app won't launch
Note Rang isn't signed or notarized with an Apple Developer ID. macOS attaches a `com.apple.quarantine` attribute to any file downloaded by a browser or Homebrew, and Gatekeeper blocks an unsigned app carrying this attribute from launching. `--no-quarantine` keeps that attribute from being attached in the first place, so the check never happens.

In other words, this flag deliberately skips macOS's security check. It requires you to trust the publisher, which is why it's distributed from a personal tap (`haruplan/tap`) instead of the official homebrew-cask.
:::

Updates after installation are downloaded and swapped in by the app itself, so the quarantine attribute never gets attached. **Automatic updates don't need this flag.**

### Reinstalling with Homebrew

Since the app updates itself, you normally never need to upgrade it through Homebrew. The cask declares `auto_updates true`, so `brew upgrade` skips Note Rang (this keeps brew from rolling back an install that's already ahead thanks to self-updating).

If you still want to pull the latest version through Homebrew, add `--greedy`.

```bash
brew update
brew upgrade --cask --greedy --no-quarantine haruplan/tap/note-rang
```

## macOS — Install Directly from the DMG

If you don't use Homebrew, download `Note Rang_<version>_universal.dmg` from the [releases page](https://github.com/HaruPlan/note-rang/releases), open it, and drag `Note Rang.app` into the `Applications` folder.

::: warning In this case, you have to get past Gatekeeper yourself
A DMG downloaded through a browser carries the quarantine attribute. The first time you launch it, you may see a warning like "unidentified developer" that blocks it from running. Allow it from "System Settings › Privacy & Security", or remove the attribute directly from a terminal.

```bash
xattr -dr com.apple.quarantine "/Applications/Note Rang.app"
```

The warning screen and how you allow it vary slightly by macOS version. We recommend the Homebrew install instead, since it handles this automatically.
:::

## Windows — Install with the Installer

Download the Windows installer from the [releases page](https://github.com/HaruPlan/note-rang/releases) and run it.

::: tip Install the `.exe` (NSIS)
Both `.exe` (NSIS) and `.msi` are uploaded with each release. **Automatic updates are built around the NSIS install, so install with the `.exe`.** MSI updates require an administrator elevation prompt, which doesn't fit the unattended install approach Note Rang uses.
:::

### Getting Past the SmartScreen Warning

Since this is an unsigned build, you may see a "Windows protected your PC" screen when you run it.

1. Click "More info".
2. Click the "Run anyway" button that appears.

There's no equivalent of macOS's `--no-quarantine` workaround on Windows. Removing this warning requires a code-signing certificate.

## Automatic Updates

After installation, the app uses GitHub releases as its update channel and checks for and installs new versions on its own. A downloaded package is only installed after its signature is verified against a public key embedded in the app — a separate system from Apple's notarization.

### When It Checks

There are exactly two ways it checks. There's no periodic check that runs every few hours.

| Path | When | What it tells you |
| --- | --- | --- |
| Automatic check on startup | Once, quietly, when you launch the app | It only speaks up **if a new version exists.** No window appears if you're already up to date or offline |
| Tray "Check for Updates…" | When you click it yourself | **Always** reports a result, whether you're up to date or the check failed |

Click the tray icon (the macOS menu bar / Windows system tray) and you'll find a "Check for Updates…" item.

### When a New Version Is Available

A window titled "Update" appears and asks: "A new version … is available. You're currently on …. Download and install it now? The app will restart when installation finishes." The buttons are "Install" and "Later".

Choosing "Install" downloads and installs it right away. There's no separate progress window.

- **macOS**: Once installation finishes, the app restarts itself.
- **Windows**: An installer runs, showing only a progress bar with no input required from you. It closes the running app, replaces it, and once installation finishes, the installer relaunches the app.

### Other Messages

| Situation | Message |
| --- | --- |
| Already up to date (only when checked from the tray) | You're using the latest version. |
| Check failed | Couldn't check for updates. |
| Install failed | Couldn't install the update. |

::: info If you don't see an update
The automatic check on startup is designed to be silent — it leaves no trace on screen even if there's no network or the check fails. If you want to know for sure whether a new version is out, click "Check for Updates…" in the tray to check yourself.
:::

## Uninstalling

### macOS

If you installed with Homebrew, remove the app with the following command.

```bash
brew uninstall --cask haruplan/tap/note-rang
```

To also remove device-specific settings and cache, add `--zap`.

```bash
brew uninstall --cask --zap haruplan/tap/note-rang
```

If you installed directly from the DMG, just delete `Note Rang.app` from the `Applications` folder.

### Windows

On Windows, find Note Rang under "Settings › Apps › Installed apps" and uninstall it.

### What Gets Removed and What Stays

::: tip Your notes aren't deleted
Uninstalling the app leaves **the notes and attachments in your storage folder untouched.** That's because your notes are your documents, not internal app data. To clean up completely, delete the storage folder yourself.
:::

| Data | Location | On uninstall |
| --- | --- | --- |
| Note bodies & attachments (storage folder) | macOS `~/Documents/note-rang`<br>Windows `C:\Users\<user>\Documents\note-rang`<br>(default location — or wherever you moved it) | Stays |
| Per-device settings & plugins (`config.json`, etc.) | macOS `~/Library/Application Support/com.haruplan.note-rang/`<br>Windows `%APPDATA%\com.haruplan.note-rang\` | Removed only on macOS, and only with `--zap` |

The storage folder's structure and what each file inside it is are covered in [Storage & Backup](/en/guide/storage).

## Next Steps

Once you've finished installing, head to [Getting Started](/en/guide/getting-started). It walks through what appears the first time you launch the app, and the basic workflow for creating and finding notes again.
