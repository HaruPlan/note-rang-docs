---
title: 'Bundled Plugins'
description: 'A reference for the 19 plugins built into Note Rang, plus the bundled themes and language pack — what each one does, how to use it, and its settings.'
---

# Bundled Plugins

Note Rang ships with 19 plugins, 2 themes, and an English language pack built in from the
start. There's no install step, and they're all turned on by default — you can turn each
one off or on individually under "Settings › Plugins › Bundled". This document is a
reference for what each one does and how to use it.

## At a Glance

| Category | Plugin | What it does |
| --- | --- | --- |
| Window & Display | [Always on Top](#always-on-top) | Pin the note window above other windows |
| Window & Display | [All Desktops](#all-desktops) | Show the note on every macOS Space |
| Window & Display | [Transparency](#transparency) | Adjust note window transparency (macOS) |
| Window & Display | [Background Color](#background-color) | Apply a per-note background color with a readable text color |
| Window & Display | [Font Size](#font-size) | Adjust font size per note |
| Window & Display | [Font](#font) | Choose from system and installed fonts |
| Window & Display | [Reset Options](#reset-options) | Restore a note's display options to the global defaults |
| Editing | [Templates](#templates) | Save and insert templates, with date and cursor variable substitution |
| Editing | [Duplicate](#duplicate) | Duplicate the body and per-note settings into a new note |
| Editing | [Copy](#copy) | Combine your own text with the note content and copy it to the clipboard |
| Editing | [Word Count](#word-count) | Show live word and character counts, and copy them |
| Markdown Extensions | [Highlight](#highlight) | Highlight `==text==` |
| Markdown Extensions | [Text Color](#text-color) | Color <code v-pre>{{text\|#f36}}</code> |
| Markdown Extensions | [Spoiler](#spoiler) | Hide `\|\|text\|\|` |
| Markdown Extensions | [Underline](#underline) | Underline `++text++` |
| Markdown Extensions | [Superscript](#superscript) | Superscript `^text^` |
| Markdown Extensions | [Keycap](#keycap) | Render <code v-pre>{{Cmd+C}}</code> as a keycap |
| Linking & Embeds | [Wikilink](#wikilink) | Link to other notes with `[[Title]]`, with autocomplete |
| Linking & Embeds | [YouTube Embed](#youtube-embed) | Turn a link in a `youtube` code block into a player |

Add to that 2 [themes](#themes) and 1 [language pack](#language-packs).

## Common to All Bundled Plugins

- **All on by default.** You can turn each one off individually with the toggle under
  "Settings › Plugins › Bundled" — themes are the one exception that can't be turned off.
- **Permissions can't be toggled individually.** A bundled plugin's permissions are shown
  read-only on its detail screen. See [Using Plugins](/en/guide/plugins#full-permission-list)
  for what each permission means.
- **Button position isn't fixed by the plugin.** The positions noted below are just the
  defaults before you touch the layout — the final position is set under
  ["Settings › Appearance › Toolbar Layout"](/en/guide/toolbar).
- **Markdown extensions preview line by line.** While the cursor is on a line, raw markers
  like `==` stay visible as typed; formatting only takes effect once the cursor moves to a
  different line. That's the in-editing display, not a bug.
- **Changing the app language changes button text too.** Switching languages re-runs the
  plugins, and open note windows refresh themselves, so button labels and tooltips switch
  to the new language right away.
- **Automatically off on unsupported OSes.** The list shows "Not available on your device's
  OS, so it's automatically off" and the toggle is locked.

## Always on Top

Pins the note window above other windows. Keeps the window from getting buried while you
take notes alongside other material.

- **How to use**: hover over a note to reveal its toolbar, then click the pin-shaped button
  (tooltip "Always on top") to turn it on and off. The value is saved per note, so you can
  pin just some notes.
- **Shortcut**: you can assign whatever key you like to "Always on Top" under
  "Settings › Appearance › Shortcuts" (none is assigned by default).
- **Permissions**: Window Options (`window-control`) · **Settings**: None
- **Supported OS**: macOS · Windows

## All Desktops

Shows the note on every desktop (Space). The note follows you even when you switch
desktops.

- **How to use**: turn it on and off with the grid-shaped button on the note toolbar. The
  tooltip reads "Show on all desktops — this note stays visible across Spaces". The value
  is saved per note.
- **Shortcut**: you can assign a key to "All Desktops" (none is assigned by default).
- **Permissions**: Window Options (`window-control`) · **Settings**: None

::: warning macOS only
On Windows, this plugin turns off automatically and the button doesn't appear.
:::

## Transparency

Makes the note window softly translucent, letting what's behind it show through slightly.

- **How to use**: move the slider on the note toolbar to set a value between **30%–100%**.
  The value is saved per note, so you can keep some notes solid and others faint.
- **When turned off**: the slider disappears and the note becomes fully opaque again. The
  value you set is remembered, and comes back as-is when you turn it on again.
- **Permissions**: Window Options (`window-control`) · **Settings**: None

::: warning macOS only
On Windows, the slider doesn't appear and the note is always fully opaque.
:::

## Background Color

Picks the color of the note's paper. In the plugin list, this shows as "Background Color".

- **How to use**: click the background color button on the note toolbar (tooltip
  "Background color" — a droplet shape filled with the current color) and pick a color.
  There are 4 presets, and hovering over a swatch shows its color value.

  | Color | Value |
  | --- | --- |
  | Sand | `#e5dbc3` |
  | Light Green | `#e3ebd6` |
  | Off-White | `#f4f4ef` |
  | Cream | `#fdf6e3` |

  For a color outside the presets, pick it directly from "Custom background color". The
  value is saved per note.
- **Automatic text contrast**: if the background is light, text is automatically made
  dark; if dark, text is made light.
- **When turned off**: the background color button disappears and every note reverts to
  the default cream color.
- **Permissions**: Note Background (`background`) · **Settings**: None
- **Supported OS**: macOS · Windows

::: info Not the same as theme colors
[Themes](/en/guide/themes) control the colors of app screens like the settings window and
the note list & search panel; the color of the note paper itself is handled by this
plugin.
:::

## Font Size

Increases or decreases the font size of just the one note you're currently viewing.

- **How to use**: click the `A−` (smaller text) / `A+` (larger text) buttons on the note
  toolbar. Each click changes the size by **10%**, and a toast like "Font +10%" appears
  each time. The default position is top-left.
- **Shortcut**: zoom in is assigned to ⌥= (Windows: Alt+=) and zoom out to ⌥-
  (Windows: Alt+-) by default. You can change these under the "Note Tools" section of
  "Settings › Appearance › Shortcuts".
- **Limits**: the actual font size never goes outside the **8px–48px** range. Once you hit
  a limit, further clicks do nothing more, and the toast stops changing too.
- **Permissions**: UI Extensions (`ui`), Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

::: tip To change the default size for every note
Change "Default font size" under "Settings › Appearance › Font". `A−`/`A+` only affect the
one note you're currently viewing.
:::

## Font

Supplies the font candidates the app can use. In the plugin list, this shows as "Font".

- **How to use**: pick one under "Settings › Appearance › Font". Each row in the list is
  rendered in that font as a preview. The list is split into the following groups, and
  empty groups don't appear.

  | Group | Contains |
  | --- | --- |
  | Current Font | Only when the list is long — puts the currently chosen font in a row at the top |
  | Default | System Default · System · Serif · Monospace |
  | Korean | Installed fonts that contain Korean (Hangul) glyphs |
  | Installed Fonts | The rest of the installed fonts |

  If there's only one group, it appears as a plain list with no header.
- **Search**: if there are many fonts, a search box appears. If a font file has a Korean
  name embedded, you can search for it in Korean too.
- **The choice is global.** The font you pick here applies to every note together (unlike
  font size).
- **When turned off**: the font picker disappears and it reverts to the system default
  font.
- **Permissions**: Fonts (`font`) · **Settings**: None (the chosen value is saved under
  "Settings › Appearance › Font")

::: warning The installed-fonts list is only populated on macOS
Enumerating system fonts to populate the "Korean" and "Installed Fonts" groups only works
on macOS. On Windows, no fonts are collected for these two groups, so only the "Default"
group (System Default · System · Serif · Monospace) remains.
:::

::: tip Adding a new font (macOS only)
Double-click a font file to install it with Font Book, then reopen the settings window —
it will appear in the list. There's no separate registration step in the app.

If you pick a font that only contains Latin characters, Korean text is still drawn in a
different font. To use that font for Korean text too, choose it from the "Korean" group.
:::

## Reset Options

Clears the display options set for just this note and reverts it to following the global
defaults.

- **How to use**: click the `↺` button on the note toolbar and it asks "Reset the settings
  you changed in this note (…) to the global defaults?" — click "Reset" to go through with
  it. The default position is bottom-right.
- **What gets reset**: Background Color · Font Size · Transparency · Always on Top ·
  All Desktops · Collapse Header · Markdown Preview.
- **Result**: when it's done, an "Options reset to defaults" toast appears. If there's
  nothing to reset, you'll see "This note already matches the global defaults — nothing to
  reset." It doesn't affect other notes, and it never touches the body text.
- **Shortcut**: you can assign a key to "Reset Options", but there's deliberately no
  default assignment (since this action can't be undone, it's designed not to be
  triggered by accident).
- **Permissions**: UI Extensions (`ui`), Write Notes (`notes:write`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Templates

Inserts a pre-made document, expanding keyword substitutions as it goes. You can also
save the current note as a new template.

- **How to use**: two buttons appear on the note toolbar (default position top-right).
  - 📑 **Insert template** — if there's exactly one template, it's inserted right away;
    with more than one, the "Choose a template" popup opens. With none at all, a guidance
    toast appears.
  - 🗃️ **Save current note as a template** — asks for a "Template name" and adds the
    current note's body to the end of the list under that name.
- **Settings**: "Settings › Tools › Templates"

  | Setting | Default | Choices |
  | --- | --- | --- |
  | Templates | 3 default templates (📅 Weekly meeting · 📝 Daily note · ✅ Retro) | As many name + body pairs as you like |
  | Insert mode | Cursor position | Cursor position · Append to end of document · Replace entire document |
  | Date format | 2026-07-09 | 2026-07-09 · 2026.07.09 · 2026년 7월 9일 |

- **Permissions**: UI Extensions (`ui`), Add Settings (`settings`), Read Notes
  (`notes:read`), Write Notes (`notes:write`)
- **Supported OS**: macOS · Windows

### Substitution Keywords

Put these keywords in a template body and they're replaced with their value at the moment
of insertion. Keywords that insert a full date follow the "Date format" setting above
(`{year}`, `{month}`, and `{day}` insert numbers only).

| Keyword | Value inserted |
| --- | --- |
| `{today}` | Today's date |
| `{today+N}` / `{today-N}` | N days after / before today (e.g. `{today+7}`) |
| `{yesterday}` | Yesterday's date |
| `{tomorrow}` | Tomorrow's date |
| `{monday}` – `{sunday}` | That day's date in this week (week starts Monday) |
| `{time}` | Current time (HH:MM) |
| `{datetime}` | Date + time |
| `{now}` | Date + hour:minute:second |
| `{year}` | Year |
| `{month}` | Month |
| `{day}` | Day |
| `{weekday}` | Today's weekday |
| `{week}` | ISO 8601 week number (week starts Monday) |
| `{title}` | The note's filename (without extension) — the filename is an auto-issued id, different from the title shown in the list |
| `{path}` | The note file's absolute path |
| `{uuid}` | A random UUID |
| `{cursor}` | Where the cursor lands after insertion (disappears after substitution) |

::: info Weekday names are always in Korean
The weekday name inserted by `{weekday}` (일요일 through 토요일, i.e. Sunday through
Saturday) is content that goes into the note body, so it always appears in Korean,
regardless of the app's display language.
:::

::: tip The default templates lock in the moment you edit them
The 3 default templates show Korean or English examples depending on the app's language.
If you edit and save even a single character, that value is kept as-is — it won't change
again even if you later switch languages.
:::

## Duplicate

Creates a new note that's an exact copy of the current one. In the plugin list, this shows
as "Duplicate".

- **How to use**: click the `⧉` button on the note toolbar. The default position is
  bottom-left. When it's done, a "Duplicated" toast appears.
- **What gets copied**: not just the body, but also the options set for just this note
  (background color, transparency, font size, always on top, and so on) are copied too.
  The original is left untouched. Window size and position aren't copied, so the new
  window opens at the default layout.
- **Permissions**: UI Extensions (`ui`), Write Notes (`notes:write`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Copy

Fills a template you define with the note and copies it to the clipboard. Useful for
building a prompt to hand off to an AI. In the plugin list, this shows as "Copy".

- **How to use**: click the 📋 button on the note toolbar (tooltip "Copy using template")
  and the configured template — filled in with values — goes to the clipboard, with a
  "Copied" toast. The default position is bottom-left.
- **Settings**: "Settings › Tools › Copy"

  | Setting | Default | Available variables |
  | --- | --- | --- |
  | Copy template | `{path}` | `{path}` (the note file's absolute path) · `{content}` (the note's entire body) |

  A "Preview: …" line appears below the input field, so you can check the result without
  opening a note window.
- **Shortcut**: the "Copy using template" command appears under "Plugin Actions" in
  "Settings › Appearance › Shortcuts". You can assign whatever key combination you like
  (none is assigned by default).
- **Permissions**: UI Extensions (`ui`), Clipboard (`clipboard`), Read Notes
  (`notes:read`), Add Settings (`settings`), Register Commands (`commands`)
- **Supported OS**: macOS · Windows

::: tip Example use
Set the copy template to `Summarize the note below:` followed by `{content}` on the next
line, and one click copies the whole "instruction + note body" combo to the clipboard.
:::

If you run it from the settings screen instead of a note window and no target note window
can be found, "Couldn't find a note window to copy from — try again from a note window" is
logged under "Recent Errors" on the detail screen.

## Word Count

Shows the current note's word and character counts live in the toolbar.

- **How to use**: "N words" and "M chars" appear as two separate items on the toolbar
  (default position bottom-right). Each can be moved separately, or just one hidden, in
  "Toolbar Layout".
- **Auto-refresh**: it refreshes itself when you open a note and when it's saved
  (including autosave). No need to click anything.
- **Click to copy**: text like "12 words" — whatever is showing at that moment — is
  copied to the clipboard, with a "Copied" toast. If the copy fails, it's reported as
  "Couldn't copy".
- **How it counts**: words are the number of whitespace-separated chunks, and characters
  are the total character count including spaces and line breaks. Since this splits on
  whitespace rather than doing Korean morphological analysis, Korean sentences with little
  spacing come out with a lower word count.
- **Permissions**: UI Extensions (`ui`), Clipboard (`clipboard`), Read Notes
  (`notes:read`), Add Settings (`settings`)
- **Settings**: None · **Supported OS**: macOS · Windows

## Highlight

Shows `==text==` as if it were marked with a highlighter pen. In the app repository's
README, it's called "Highlight".

- **Syntax**: `==Due tomorrow==` → highlighted with a translucent yellow background.
- **How to use**: you can also add it with the highlighter button on the formatting bar
  that appears when you select text by dragging.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

::: info The highlighter button on the formatting bar is separate from this plugin
The Bold, Italic, Strikethrough, Code, and Highlight buttons on the selection formatting
bar are core features, so they stay visible even when you turn this plugin off. However,
with the plugin off, the `==text==` that the button inserts won't render as a highlight —
you'll just see the raw `==` marks.
:::

## Text Color

Changes the color of text. Like the highlighter, it applies to just part of the text.

- **Syntax**: <code v-pre>{{text\|#hex}}</code>. The hex value can be 3 digits (`#f36`) or
  6 digits (`#ff3366`). Example: <code v-pre>{{To do\|#f36}}</code>
- **How to use**: drag to select the text you want to color, and a palette-shaped button
  appears in the formatting bar. Click it to reveal 9 preset colors.

  | Color | Value |
  | --- | --- |
  | Red | `#e33` |
  | Orange | `#f70` |
  | Yellow | `#fc3` |
  | Green | `#3a5` |
  | Blue | `#17c` |
  | Purple | `#93b` |
  | Brown | `#850` |
  | Black | `#000` |
  | White | `#fff` |

  The clear-color button at the end of the palette row (a circle with a slash) strips the
  color when you select an already-colored span and click it. Picking a different color on
  a spot that already has one just replaces the color. For a color that's not in the
  palette, you can type it directly into the body.
- **When turned off**: the palette button in the formatting bar disappears too.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

::: info When Keycap and Text Color syntax overlap
"Text Color" and "Keycap" both use double curly braces. If a `|` and a hex color are
present, it renders as text color; otherwise, it renders as a keycap. This is decided the
same way regardless of registration order.
:::

## Spoiler

Blurs `||text||` to hide it, and reveals it when you hover over it.

- **Syntax**: `||The answer is 42||` → stays blurred and unreadable until you hover over
  it, at which point it becomes clear.
- **Use case**: hide things that shouldn't be visible right away, like a password or a
  quiz answer.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Underline

Underlines `++text++`. Standard markdown has no underline syntax, so this plugin fills
that gap.

- **Syntax**: `++Make sure to check++` → gets underlined.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Superscript

Renders `^text^` raised as superscript.

- **Syntax**: `The area is 3m^2^` → the `2` is raised small above the line.
- **Limitation**: there's no subscript syntax in the bundle.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Keycap

Draws key combinations as boxes that look like real keycaps. In the app repository's
README, it's called "Keyboard Notation".

- **Syntax**: <code v-pre>{{key name}}</code>. Example: <code v-pre>{{Cmd+C}}</code>,
  <code v-pre>{{Ctrl+S}}</code>, <code v-pre>{{Shift+Tab}}</code>
- **The notation is free text.** It's not detecting the actual OS key — it renders exactly
  what you type, so you need to write out macOS/Windows notation separately yourself.
- **Appearance**: rendered as a small box in a monospace font with a border and a light
  background. The color follows the current theme.
- **Permissions**: Editor Extensions (`editor`) · **Settings**: None
- **Supported OS**: macOS · Windows

## Wikilink

Link to another note with `[[Title]]`, and click it to open that note.

- **Syntax**: `[[Meeting notes]]` → renders as an underlined link. Click it and the note
  window with that title opens.
- **Autocomplete**: type just `[[` and a list of your current note titles appears as
  autocomplete suggestions. Pick one and it completes as `[[Title]]`.
- **When turned off**: both the syntax and the autocomplete disappear.
- **Permissions**: Editor Extensions (`editor`), Read Notes (`notes:read`), Window Control
  (`windows`)
- **Settings**: None · **Supported OS**: macOS · Windows

::: tip The title is the first line of the note
The "title" a link looks for is the title extracted from the first line of the note body
(the same title shown in the note list) — not the filename. If you change the first line,
the title changes too, so you'll need to update any `[[…]]` links that pointed to that
note.
:::

## YouTube Embed

Turns a link written in a `youtube` code block into an in-note player. In the plugin list,
this shows as "YouTube Embed".

- **Syntax**: set the code fence's language to `youtube` and write the link on a single
  line inside it.

  ````markdown
  ```youtube
  https://www.youtube.com/watch?v=dQw4w9WgXcQ
  ```
  ````

  Once the cursor leaves the block, it turns into the player. To edit it again, move the
  cursor back inside the block.
- **Supported URL formats**:

  | URL format | Example |
  | --- | --- |
  | The `v=` parameter on `youtube.com` / `www.youtube.com` / `m.youtube.com` | `https://www.youtube.com/watch?v=…` |
  | `youtu.be` short links | `https://youtu.be/…` |
  | Shorts paths | `https://www.youtube.com/shorts/…` |

- **Privacy**: playback happens on `www.youtube-nocookie.com`, which leaves fewer cookies,
  rather than the regular youtube.com.
- **Performance & storage**: the player only loads when it's actually visible on screen.
  Only the link text is saved in the note file — the player itself isn't saved.
- **When turned off**: the code block appears as a plain code block (just the link text as
  written).
- **Permissions**: Editor Extensions (`editor`), `www.youtube-nocookie.com` Embed
  (`embed:www.youtube-nocookie.com`)
- **Settings**: None · **Supported OS**: macOS · Windows

## Themes

Themes are plugins too. A theme registers a set of colors for app screens like the
settings window and the note list & search panel, and the app applies it. There are 2
bundled themes, and `SJ_D` is enabled by default on first install.

- **How to choose**: pick one from the "Theme" picker under "Settings › Appearance ›
  Theme".
- **Can't be turned off.** In the plugin list it only carries the "🔒 Required" badge and
  has no toggle. The only way to change it is to pick a different theme.
- **You can edit colors directly.** On the same screen, click a color swatch to edit it,
  and changing the accent color also tints things like the selection highlight and
  warning backgrounds. See [Themes & Colors](/en/guide/themes) for details.
- **Permissions**: Theme Colors (`theme`) · **Supported OS**: macOS · Windows

### SJ_D — the default theme in calm deep blue

The default theme: a neutral (achromatic) background with just the accent elements —
links, buttons, the active tab — in deep blue.

| Color | Light | Dark |
| --- | --- | --- |
| Accent | `#37506a` | (shared with light) |
| Danger | `#c0392b` | (shared with light) |
| Warning | `#b7791f` | (shared with light) |
| Background | `#fbfbf8` | `#1f1f1f` |
| Card | `#ffffff` | `#2b2b2b` |
| Border | `#dcdcd6` | `#454545` |
| Text | `#1f2328` | `#ededed` |

### plain — a minimal theme in neutral slate gray

A minimal theme with the color stripped out. Even the accent elements use an unobtrusive
slate gray, which is easy to focus on while writing.

| Color | Light | Dark |
| --- | --- | --- |
| Accent | `#5f6672` | (shared with light) |
| Danger | `#c0392b` | (shared with light) |
| Warning | `#b7791f` | (shared with light) |
| Background | `#f6f6f5` | `#1c1c1c` |
| Card | `#ffffff` | `#2a2a2a` |
| Border | `#dadad6` | `#444444` |
| Text | `#1f1f1f` | `#ededed` |

::: info Note paper color is not a theme
A theme controls the colors of app screens (the settings window and the note list &
search panel); the color of the note paper itself is handled by the
[Background Color](#background-color) plugin.
:::

## Language packs

The app's display language is also supplied as a plugin. Korean is the app's baseline
language, and its English counterpart is the bundled **English language pack**
(`language-pack-en`).

- **How to choose**: pick one from the "Language" dropdown under "Settings › Appearance ›
  Theme". Choosing one refreshes the settings window immediately into that language, and
  any note or list windows you open after that appear in the same language.
- **The first time you launch it**: if you've never chosen a language, English is
  selected automatically when the computer's (OS) language isn't Korean. Otherwise, it's
  Korean.
- **No installation needed.** It's already built into the app, so it always appears in the
  list, turned on.
- **A sentence missing a translation** appears in Korean by itself — it doesn't break the
  rest of the screen.
- **Permissions**: Language Pack (`i18n`) · **Settings**: None · **Supported OS**:
  macOS · Windows

### What happens when you turn it off

- `English` drops out of the candidates in the "Language" dropdown and the screen reverts
  to Korean (Korean is the baseline language, so it can't be turned off).
- Any open note windows and the note list & search panel refresh themselves the moment you
  turn it off, switching to Korean.
- However, **the settings window where you clicked to turn it off stays in English.** You
  need to close and reopen the settings window to see it in Korean.

### Using a different language

No language other than English ships with the app. If you build and install a language
pack plugin with the same structure as the English language pack, it's added as a
candidate in the "Language" dropdown. See [Examples](/en/plugin/examples) and the
[Authoring Guide](/en/plugin/authoring/) for how to build one. Installing it works the
same way as [Using Plugins](/en/guide/plugins#installing-a-plugin).
