---
title: 'Markdown Syntax'
description: 'A reference covering the markdown syntax Note Rang renders on screen, the syntax that stays as raw text, and the extended syntax plugins add.'
---

# Markdown Syntax

Note Rang uses standard markdown (CommonMark + GFM) as-is. That said, **it doesn't render every piece of syntax on screen**. This document sorts out the syntax that actually changes appearance, the syntax whose symbols stay as raw text, and the syntax plugins add.

## File Format

Notes are saved as plain `.md` text files inside the storage folder. All the formatting you see on screen is expressed with markdown symbols, so you can open the file in another editor and still read and edit it normally.

The **title used in the list, search, and window title bar is generated from the first line of the body.**

- A leading `#` on the first line is stripped. Both `# Meeting notes` and plain `Meeting notes` produce the title "Meeting notes".
- Wrapping syntax like `**bold**`, `` `code` ``, and `[label](address)` is also stripped, leaving only the plain text as the title.
- If the first line is empty, the title is shown as "Untitled".

The file name is managed separately from the title, so changing the title doesn't rename the file. See [Storage & Backup](/en/guide/storage) for details.

## Syntax Rendered on Screen

For the syntax below, once the cursor leaves that line (or block), the symbols are hidden and it switches to its formatted appearance. Placing the cursor back on that line brings the raw text back.

| Syntax | Example | Appearance on screen |
| --- | --- | --- |
| Heading levels 1–3 | `# Title` · `## Title` · `### Title` | The `#` symbols are hidden and the text is enlarged (1.6×, 1.4×, and 1.2× respectively, all bold) |
| Heading levels 4–6 | `#### Title` ~ `###### Title` | The `#` symbols are hidden and only **bold** is applied. The size matches body text |
| Bold | `**text**` | Bold text |
| Italic | `*text*` | Italic text |
| Strikethrough | `~~text~~` | A line through the middle, slightly faded |
| Inline code | `` `code` `` | Monospace font + a light background box |
| Link | `[Note Rang](https://example.com)` | An underlined link in the accent color (the color follows the theme's accent color). Click to open in the default browser |
| Autolink | `<https://example.com>` | Same as above |
| Bare URL | `https://example.com` | Recognized as a link even without markup |
| Image | `![description](attachments/…/a.png)` | Displayed as an image |
| Image size | `![w=300&h=200](…)` · `![description w=300](…)` | Displayed at the specified pixel size (integer, 16–4096) |
| Task list | `- [ ] task` · `- [x] done` | A checkbox. Toggles immediately on click |
| Table | A `\| Name \| Value \|` header row + `\| --- \| --- \|` divider row + content rows | A bordered table. Reflects alignment set with `:---`, `:---:`, or `---:` |
| Horizontal rule | `---` · `***` · `___` | A solid horizontal line. However, writing `---` directly below a line of text produces a Setext heading below it instead of a horizontal rule |
| Code block | Multiple lines wrapped in ```` ``` ```` | The opening/closing ```` ``` ```` symbols and the language name are hidden (the line itself remains blank) and syntax highlighting is applied to the content. Writing a language, as in ```` ```js ````, colors it according to that language |

::: tip Checkboxes are always checkboxes
Unlike other syntax, task list checkboxes don't revert to raw symbols even when the cursor is on that line. You can always click to toggle them on and off.
:::

## Syntax That Isn't Rendered

The following syntax **saves correctly as markdown**, but its symbols stay visible as-is on the Note Rang screen. Opening the file in another markdown app or on the web renders it normally, so this doesn't mean the document was saved incorrectly.

| Syntax | Example | Appearance in Note Rang |
| --- | --- | --- |
| Bullet list | `- item` · `* item` | The `-`/`*` symbol stays visible as-is. Nesting via indentation still works |
| Numbered list | `1. item` | The `1.` stays visible as-is |
| Blockquote | `> quote` | The `>` stays visible as-is. There's no left border or indent effect |
| Setext heading | `===` or `---` on the line below a title | Unlike `#` headings, the text isn't enlarged. Instead, the `===`/`---` on the line below is hidden from view and looks like a blank line. Use `#` for headings |

::: info Lists are written while looking at their symbols
Bullet and numbered lists don't turn into neat dots, but editing assistance still works normally. Pressing Enter at the end of a list line automatically carries the marker to the next line, and Tab/Shift+Tab change the nesting level. See [Editing](/en/guide/editing) for details.
:::

## Syntax Plugins Add

The syntax below is an extension not found in standard markdown; each one is applied on screen only while its corresponding bundled plugin is on. Bundled plugins are all on by default, and you can turn them off in "Settings › Plugins › Bundled". Details on each plugin are in [Bundled Plugins](/en/guide/bundled-plugins).

Turning off a plugin just leaves the symbols visible as-is — it doesn't damage the body text. Turning the plugin back on restores normal rendering.

| Syntax | Example | Appearance on screen | Plugin required |
| --- | --- | --- | --- |
| `==text==` | `==due tomorrow==` | Highlighted in yellow | Highlight |
| <code v-pre>{{text\|#hex}}</code> | <code v-pre>{{to-do\|#f36}}</code> | Text in the specified color. Both 3- and 6-digit hex work | Text Color |
| `\|\|text\|\|` | `\|\|the answer is 42\|\|` | Blurred out; hover to reveal | Spoiler |
| `++text++` | `++make sure to check++` | Underline | Underline |
| `^text^` | `3m^2^` | Superscript (raised, smaller) | Superscript |
| <code v-pre>{{key name}}</code> | <code v-pre>{{Cmd+C}}</code> | A keyboard keycap-shaped box | Keycap |
| `[[note title]]` | `[[Meeting notes]]` | A link. Click to open that note's window. Typing up through `[[` shows title autocomplete | Wikilink |

These extended syntaxes also follow the live preview rules. While the cursor is on that line, the raw symbols show, like `==due tomorrow==`; move the cursor to another line and it switches to its formatted appearance.

### YouTube Embed

Write a YouTube address on a single line inside a `youtube` code block, and once the cursor leaves the block, it turns into a player you can play right inside the note.

````md
```youtube
https://www.youtube.com/watch?v=dQw4w9WgXcQ
```
````

Recognized formats are `youtube.com/watch?v=…`, `youtu.be/…`, and `youtube.com/shorts/…`. To edit the address, just move the cursor into the block. The right-click menu's "Add YouTube…" creates this block for you automatically. Requires the [YouTube Embed](/en/guide/bundled-plugins) plugin.

### Distinguishing the Two Syntaxes That Use Double Braces

"Text Color" and "Keycap" both wrap content in <code v-pre>{{ }}</code>. The rule for telling them apart is simple.

- If a <code v-pre>|#hex</code> tail follows, it's **Text Color**. Example: <code v-pre>{{important|#e33}}</code>
- If there's no tail, it's **Keycap**. Example: <code v-pre>{{Ctrl+S}}</code>
- Even with a tail, if it isn't valid hex format (e.g., <code v-pre>{{text|#zz}}</code>), it isn't treated as a color and is handled as Keycap instead.

This rule is applied first regardless of the order the two plugins were registered in, so you can freely mix both syntaxes in the same document.

## Good to Know

- Inline formatting markers **can't span multiple lines.** To apply bold across several lines, you have to wrap each line separately; the selection formatting bar handles this automatically.
- Structural syntax at the start of a line — `- `, `1. `, `> `, `# ` — never ends up inside a formatting marker. `- **item**` stays a list item, but `**- item**` is no longer a list.
- Every line automatically wraps to fit the window width. This applies to code blocks too, so no horizontal scrolling ever appears.
- The indent width is two spaces.

The specific ways to apply formatting — the selection formatting bar, shortcuts, and the right-click menu — are covered in [Editing](/en/guide/editing).
