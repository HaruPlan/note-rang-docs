---
title: Introduction
description: An overview of what Note Rang is, what it can do, where to get it, and how to read this documentation.
---

# Introduction

Note Rang is a markdown sticky-note app that floats on your screen. Each note opens as its own frameless window, and its content is stored as a plain markdown `.md` file in a folder you choose. Much of the app's functionality is built as plugins, so you can turn on only what you use and leave the rest out of the way.

## What Kind of App Is This

Note Rang isn't really a "document management app" — it's closer to **a sticky note you leave on your screen.**

- Opening a note doesn't open a tab or sidebar — it opens its own **independent window.** Keep as many open as you need, layered over your other apps.
- Markdown is shown with a **live preview that styles the text while leaving the source untouched.** There's no switching between an edit mode and a preview mode.
- There's no save button. What you type is written to the file automatically a moment later, and the file lives in your **storage folder**, owned by you — not locked inside the app.

## Who This Is For

- You like keeping to-dos or notes **floating** on part of the screen while you work.
- You want your notes to stay **plain markdown files**, not locked in an app-specific database.
- You'd rather pick your own storage folder yourself — and put it in a sync folder if you want — than sign in with a cloud account.
- You want to tweak even the toolbar button layout and colors, or go further and **write your own plugins.**

## Key Features

- **Floating note windows** — Each note is its own frameless window. Shrink it vertically and it collapses down to just the title row. [Note Window](/en/guide/note-window)
- **Markdown live preview** — Styles the text without touching the underlying source. [Markdown Syntax](/en/guide/markdown-syntax)
- **Selection formatting bar** — Select text in the body and buttons for "Bold", "Italic", "Strikethrough", "Code", "Highlight", "Link", and "Text color" appear near the selection. It works the same whether you select with a mouse drag or with the keyboard (Shift+arrow). [Editing](/en/guide/editing)
- **Note List & Search panel** — Pins favorited (★) notes to the top, and sorts the rest by six options: "Added (newest)", "Added (oldest)", "Modified", "Title", "Longest", and "Recently opened" (your sort choice is saved per device). [Note List & Search](/en/guide/panel)
- **Toolbar layout** — Configure the note window's top and bottom bars with 0 to 3 rows each, and drag buttons to wherever you want them. Buttons added by plugins show up on the same screen. [Toolbar Layout](/en/guide/toolbar)
- **Themes & colors** — Pick a theme and edit the color tokens yourself. The note list & search window's background and text color can be set separately. [Themes & Colors](/en/guide/themes)
- **Startup behavior** — Launching the app directly opens the note list (this doesn't apply when it auto-starts at login). When no notes are open, you can choose whether to show the note list or a new note. [Getting Started](/en/guide/getting-started#relaunching-the-app)
- **Getting started note** — A short walkthrough note is created automatically on first launch. You can reopen it anytime from "Settings › Help › Getting started". [Getting Started](/en/guide/getting-started)
- **Shortcuts & tray** — There's exactly one OS-wide global shortcut, "New Note", set to ⌘⇧N (Windows: Ctrl+Shift+N) by default. You can also bind shortcuts separately to tools inside the note window and to plugin actions, and the menu bar (tray) icon gives you quick access to the app. [Shortcuts & Tray](/en/guide/shortcuts)
- **Storage, backup & recovery** — Notes accumulate as plain markdown in the folder you chose. Settings and plugins can be exported to a single backup file and restored from it, and a note that got overwritten can be recovered from its previous body. [Storage & Backup](/en/guide/storage)
- **Plugins** — Much of the app's functionality is built as plugins, and you can write and install your own. [Using Plugins](/en/guide/plugins) · [Bundled Plugins](/en/guide/bundled-plugins)

::: tip Language
Korean and English are built in with nothing to install, and the app picks one automatically based on your OS language at first launch. You can change it anytime from the language dropdown in "Settings › Appearance › Theme". Other languages can be added yourself with a language-pack plugin.
:::

## Supported Platforms & License

| Item | Value |
| --- | --- |
| Product name | Note Rang |
| Version | 0.1.0 |
| Supported OS | macOS, Windows |
| App identifier | `com.haruplan.note-rang` |
| License | MIT |
| App repository | [github.com/HaruPlan/note-rang](https://github.com/HaruPlan/note-rang) |

The macOS build is a universal build covering both Apple Silicon and Intel, and the Windows build is 64-bit. There is no Linux build.

::: info Differences between macOS and Windows
Transparency control works on macOS, and "All Desktops" targets macOS Spaces. On the other hand, the taskbar icon's right-click menu (jump list) is Windows-only. Wherever a page has a difference like this, it's marked "macOS only" / "Windows only".
:::

## Where to Get It

- **macOS**: Install from a personal Homebrew tap.

  ```bash
  brew install --cask --no-quarantine haruplan/tap/note-rang
  ```

- **Windows**: Download the installer from the [releases page](https://github.com/HaruPlan/note-rang/releases).

Requirements, why `--no-quarantine` is needed, how to get past the SmartScreen warning, and how auto-updates and uninstalling work are all covered in [Installation](/en/guide/installation).

## How This Documentation Is Organized

This documentation is organized into three sections.

| Section | Audience | What's inside |
| --- | --- | --- |
| **Guide** | Everyone using Note Rang | Everything about using the app, from installation to the note window, editing, the list, toolbar, themes, shortcuts, and the storage folder |
| **Plugin Development** | Anyone building a plugin | Plugin structure, the manifest and API reference, examples, and the `memo-plugin` CLI |
| **Contributing** | Anyone working on the app itself | Code style, i18n conventions, the settings-sync architecture, and the release process |

If this is your first time, we recommend this order.

1. [Installation](/en/guide/installation) — Download it and launch it.
2. [Getting Started](/en/guide/getting-started) — Learn what shows up the first time you launch it and what the basic workflow looks like.
3. [Note Window](/en/guide/note-window) and [Editing](/en/guide/editing) — Start actually writing.
4. [Settings Reference](/en/guide/settings) — Skim through everything you can change, all in one place.

If you get stuck, check [FAQ & Troubleshooting](/en/guide/faq) first, and if you're planning to build a plugin, start at the [Plugin Development overview](/en/plugin/).
