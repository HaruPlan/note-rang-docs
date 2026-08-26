---
title: Themes & Colors
description: How to pick a theme and edit the 15 color tokens by hand, plus the language and font settings that live on the same screen.
---

# Themes & Colors

Note Rang's appearance is set entirely on one screen: "Settings › Appearance › Theme." The dropdown for picking a theme, the editor for painting all 15 color tokens by hand, and the app's language dropdown all live on this page. Fonts are handled by the page right next to it, "Settings › Appearance › Font."

## Opening the Theme page

Whenever you open the settings window, "Appearance › Theme" is always the first thing you see. For how to open the settings window, see the [Settings Reference](/en/guide/settings).

The page has three sections, top to bottom.

1. The **Language** dropdown
2. The **Theme** dropdown
3. The **Colors** editor (15 tokens)

::: info Where theme colors apply
Theme colors apply to the **app chrome** — the settings window, the note list & search panel, and menus, dialogs, and buttons. **A note's own paper color (its background) isn't a theme color — it's handled by the "Background Color" plugin**, not the theme — see "A note's background color isn't a theme color" below.
:::

## Language

The "Language" dropdown picks the app's display language. There are two candidates by default: **Korean** and **English**.

- Korean is the app's built-in base language, so it can't be turned off.
- English is supplied by a bundled language pack (the "English Language Pack"). Turn this language pack off under "Settings › Plugins › Bundled" and English disappears from the candidates.
- If you've never picked a language, the app starts in Korean when the computer's (OS) language starts with Korean, and in English otherwise.
- To use a different language, you have to build and install your own language pack plugin. See the [plugin development overview](/en/plugin/) for how.

After you change the language and it saves, **the settings window reloads itself** (it even has to repaint tree labels it already drew). Any open note windows and the note list & search panel refresh a moment later too.

::: tip Plugin button text changes a little late
The tooltip and toast text a bundled plugin's buttons show is read once, when the plugin turns on, and then fixed. If a note window was already open when you changed the language and its button text hasn't updated, close that window and reopen it.
:::

## Choosing a theme

The "Theme" dropdown lists all of the following.

- The bundled themes **`sj_d`** and **`plain`** (shown in the dropdown as their lowercase id string, as-is)
- Any theme plugins you've installed
- Derived variants created by editing colors, like `sj_d<custom>`

The default is **`sj_d`**.

| Theme | Character | Accent color |
| --- | --- | --- |
| `sj_d` | The default theme, in a calm deep blue. Neutral gray-white surfaces, with deep blue reserved for accents — links, buttons, the active tab. | `#37506A` |
| `plain` | A minimal theme in achromatic slate. Even the accents stay understated, which makes it easy to focus on writing. | `#5F6672` |

Here's how the two themes' palettes differ (the 11 tokens each theme declares directly).

| Token | `sj_d` light | `sj_d` dark | `plain` light | `plain` dark |
| --- | --- | --- | --- | --- |
| accent | `#37506A` | — | `#5F6672` | — |
| danger | `#C0392B` | — | `#C0392B` | — |
| warning | `#B7791F` | — | `#B7791F` | — |
| surface | `#FBFBF8` | `#1F1F1F` | `#F6F6F5` | `#1C1C1C` |
| card | `#FFFFFF` | `#2B2B2B` | `#FFFFFF` | `#2A2A2A` |
| border | `#DCDCD6` | `#454545` | `#DADAD6` | `#444444` |
| text | `#1F2328` | `#EDEDED` | `#1F1F1F` | `#EDEDED` |

Light/dark follows the system appearance. Neither theme declares its own `panel*` tokens for the note list & search panel, so those four tokens fall back to the app's default palette (= `sj_d`'s surface colors). That means if you're using `plain`, only the list panel stays at the app's default color, making it look very slightly different from the settings window.

Changing the theme is reflected the moment it saves — in the settings window and in every other open window. No restart needed.

::: warning Themes can't be turned off
In "Settings › Plugins › Bundled," a theme's entry gets a "🔒 Required" badge instead of an on/off toggle. The only way to change the theme is to pick a different one on this page.
:::

## The Colors editor

The "Colors" section is where you paint over the palette a theme gives you with whatever colors you want.

- The **preview** at the top reflects the result immediately. It includes samples of a link (`[[Next action]]`), a "Save" button, a "Delete" button, and a "Needs approval" badge.
- The **"Search colors"** field narrows the token list down.
- Each row has a color swatch, a name, the token key, a description of what it's used for, and a hex code.
- While you're **dragging** the color picker, only the preview updates — it's saved once, the moment you let go.

### The 15 color tokens

| Group | Name | Token key | Where it's used | Default |
| --- | --- | --- | --- | --- |
| Semantic Colors | Accent | `accent` | Links · buttons · active tab · selection highlight | `#37506A` |
| Semantic Colors | Danger | `danger` | Delete · archive · danger | `#C0392B` |
| Semantic Colors | Warning | `warning` | Permission approval · reconciliation notices | `#B7791F` |
| Surface · Light | Surface | `surface` | Settings window background | `#FBFBF8` |
| Surface · Light | Card | `card` | Menus · dialogs | `#FFFFFF` |
| Surface · Light | Border | `border` | Dividers · card borders | `#DCDCD6` |
| Surface · Light | Text | `text` | Chrome text color | `#1F2328` |
| Surface · Dark | Surface | `surface-dark` | Settings window background (dark) | `#1F1F1F` |
| Surface · Dark | Card | `card-dark` | Menus · dialogs (dark) | `#2B2B2B` |
| Surface · Dark | Border | `border-dark` | Dividers · card borders (dark) | `#454545` |
| Surface · Dark | Text | `text-dark` | Chrome text color (dark) | `#EDEDED` |
| Note List Panel | Background | `panel` | Note list panel background | `#FBFBF8` |
| Note List Panel | Background | `panel-dark` | Note list panel background (dark) | `#1F1F1F` |
| Note List Panel | Text | `panel-text` | Note list panel text color | `#1F2328` |
| Note List Panel | Text | `panel-text-dark` | Note list panel text color (dark) | `#EDEDED` |

The Default column is the app's built-in palette, used whenever a theme doesn't declare that token itself (= `sj_d`'s values). If you're using `plain`, the `plain` column in the previous section is that theme's actual starting point.

### Setting note list & search panel colors separately

The four `panel` tokens exist to let you paint the [note list & search](/en/guide/panel) window on its own. Their defaults match `sj_d`'s surface tokens, so as long as you're using `sj_d` and haven't touched them, the list window looks the same color as the settings window. To make just the list window stand out, adjust `panel`/`panel-dark` (background) and `panel-text`/`panel-text-dark` (text).

### Changing a color creates a derived variant

Change even a single color and the app creates a derived variant named **`{theme}<custom>`** (for example `sj_d<custom>`) and switches to it. This name shows up in the theme dropdown too. The base theme is left untouched, so you can always switch back.

## Resetting colors

| Method | Scope | Where |
| --- | --- | --- |
| Reset one token (↺) | Resets just that one token to the theme's default | Appears only on rows where you've changed the color |
| "Reset All" | Clears every color override for this theme and reverts to the base theme | The Colors section toolbar. Only shown when at least one color has been changed |
| "Reset Settings" | Resets not just the theme and colors, but the toolbar layout, shortcuts, language, and font too | "Settings › Manage › Reset" |

"Reset Settings" doesn't touch your notes or installed plugins. See the [Settings Reference](/en/guide/settings) for details.

## A note's background color isn't a theme color

Each individual note's paper color isn't a theme color token — it's handled by the **"Background Color" bundled plugin**.

- The 🎨 button on the note toolbar picks from 4 presets (`#E5DBC3` sand · `#E3EBD6` light green · `#F4F4EF` off-white · `#FDF6E3` cream) or a custom color.
- The value is saved **per note**. One note can be cream while another is light green.
- Text contrast adjusts automatically — dark text on a light background, light text on a dark one.
- Turn this plugin off and the 🎨 button disappears; every note shows the default cream color, `#FDF6E3`.

For the full behavior, see [Bundled Plugins](/en/guide/bundled-plugins) and [Note Window](/en/guide/note-window).

## Font

The "Settings › Appearance › Font" page sets **the default typeface and size for every note**. The preview sentence at the top ("The quick brown fox jumps AaBbGg 0123") renders live with whatever you pick.

### Default font size

Pick it from the "Default font size" dropdown. The candidates are ten values — **80 · 90 · 100 · 110 · 120 · 130 · 140 · 150 · 175 · 200%** — and **100% is 14px**. The actual saved value is in px and stays within an 8–48px range.

To change just one note's size, use the A−/A+ buttons on the note toolbar (the "Font Size" plugin). Each click adds or subtracts 10% for that note alone — it stacks separately from this page's global size.

### The font list

The typeface list only appears when the bundled "Font" plugin is on (when it's off, only the size control remains and the typeface stays at the system default). Each row renders in that typeface itself as a preview, and hovering over one briefly reflects it in the sample sentence above too.

| Entry | What it is |
| --- | --- |
| System Default | No typeface is specified (default) |
| System | `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` |
| Serif | `Georgia, 'Times New Roman', serif` |
| Monospace | `ui-monospace, SFMono-Regular, Menlo, monospace` |
| Custom | Only appears when the saved value isn't in the list, to preserve your selection |

The font you pick here applies to **every note in common** (it's not a per-note setting). The settings window's own font changes along with it.

::: warning macOS only — enumerating installed fonts
Listing the fonts installed on your computer only works **on macOS**. On macOS the app scans `/System/Library/Fonts`, `/Library/Fonts`, and `~/Library/Fonts`, and the list splits into "Default," "Korean," and "Installed Fonts" sections. Once there are more than 6 rows, the currently selected font is lifted to a "Current Font" section at the top, and a "Search fonts" field appears too (if a font has a Korean name, you can search for it in Korean, like "나눔").

**On Windows,** this enumeration is empty, so the list shows only "System Default" and "System · Serif · Monospace" — no section headers, no search field either.
:::

To use a new font on macOS, double-click the font file to install it in Font Book, then reopen the settings window and it appears in the list. The app caches its font scan for up to a minute, so if a font you just installed doesn't show up right away, reopen the window again in a bit. There's nothing you need to register with the app separately.

::: tip If Korean text shows up in a different font
Pick a font that only covers Latin characters, and Korean text automatically renders in a different font. To render Korean in that typeface too, you have to pick it from the "Korean" section (macOS).
:::

## Where this is stored

Theme, colors, language, and font are all saved in **shared settings**.

```
<storage folder>/.memo/shared-settings.json
```

| Key | What it holds |
| --- | --- |
| `theme` | The active theme's name (a derived variant name like `sj_d<custom>` if you've edited colors) |
| `theme_overrides` | Per-theme color overrides (theme name → token key → hex) |
| `language` | The display language code (e.g. `ko`) |
| `defaults.font_size` · `defaults.font_family` | The global font size (px) and font stack |

Shared settings live inside the storage folder, so if you put the storage folder in a cloud-synced folder, **the same theme, colors, language, and font apply on your other devices too**. For how to move the storage folder, see [Storage & Backup](/en/guide/storage).

## Themes are plugins too

`sj_d` and `plain` are bundled plugins holding the `theme` permission — they only register color tokens; the app handles actually applying them. In other words, **you can build and install your own theme**. Language packs and font supply work the same way, through plugins.

- How to install and manage them: [Using Plugins](/en/guide/plugins)
- Full specs for the bundled theme, language pack, and font plugins: [Bundled Plugins](/en/guide/bundled-plugins)
- Building your own: [Plugin Development Overview](/en/plugin/)
