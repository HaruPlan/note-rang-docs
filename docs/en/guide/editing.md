---
title: 'Editing'
description: 'Covers Note Rang''s editor features — live preview, the selection formatting bar, editing shortcuts, and image and link handling.'
---

# Editing

Note Rang's note body is plain markdown text. Whether you press a formatting button or type the symbols yourself, the result is saved to the same `.md` file. Only the line you're editing shows the raw markdown symbols; every other line switches to its rendered appearance.

## Live Preview

Note Rang doesn't split the screen into a separate edit view and preview view. Instead, **only the line the cursor is on shows the raw symbols**, and the moment the cursor leaves that line, it switches to its rendered appearance right where it is.

- **Syntax evaluated line by line** — headings, bold, italic, strikethrough, inline code, links, horizontal rules, and images inline within a sentence
- **Syntax evaluated block by block** — code blocks, tables, and a standalone image that's the only thing on its line. If the cursor is anywhere inside the block, the whole block shows as raw text; once the cursor leaves the block, it renders.
- **Always rendered** — task list checkboxes always appear as checkboxes, regardless of where the cursor is.

Seeing the raw symbols isn't a bug — it's a sign that you're editing that line. Which syntax renders and which stays as raw text is laid out in [Markdown Syntax](/en/guide/markdown-syntax).

::: tip Turning off preview to see only the raw text
Click the "Markdown preview" button on the note toolbar to turn off live preview for that note and show only the raw markdown. You can assign a shortcut to the same action, but there's no default binding — see [Shortcuts](/en/guide/shortcuts).
:::

## Selection Formatting Bar

Selecting text in the body pops up a small formatting bar near the selection.

- It appears whenever the selection isn't empty. **It appears the same way for selections made with Shift+arrow keys, Shift+Home/End, Shift+click, and ⌘A (Windows: Ctrl+A), not just mouse drags.**
- While you're extending a selection with the keyboard, the bar waits briefly (0.25 seconds) before appearing so it doesn't flicker.
- It disappears immediately if you edit the text, clear the selection, or scroll the view.
- It doesn't appear while you're composing text with an IME (e.g., Korean), and is re-evaluated once composition ends.

### Buttons

| Button | Syntax it inserts | Pressing it again |
| --- | --- | --- |
| Bold | `**text**` | Removes the markers |
| Italic | `*text*` | Removes the markers |
| Strikethrough | `~~text~~` | Removes the markers |
| Code | `` `text` `` | Removes the markers |
| Highlight | `==text==` | Removes the markers |
| Link | The bar switches to a URL input | If a complete link is selected, unlinks it and keeps only the label |
| Text color | The bar switches to a color palette | — |

- Bold, italic, strikethrough, code, and highlight are **toggles**. Select text that's already wrapped in that marker and press the button again to remove it.
- If you select multiple lines, each line is wrapped separately, since inline markers can't span lines. Empty lines are left untouched.
- Structural syntax at the start of a line — `- `, `1. `, `- [ ] `, `> `, `# ` — never ends up inside the marker. Selecting a whole line and pressing Bold produces `- **item**`, not `**- item**`.
- The Link button is hidden when multiple lines are selected, since a link spanning multiple lines isn't valid markdown.
- If plugins register selection actions, up to 5 of them are drawn alongside on the right.

### Link Input Mode

Pressing the Link button doesn't open a separate window — **the formatting bar itself turns into a URL input**.

- The input's placeholder text is "Enter URL…".
- Press Enter or ✓ ("Apply") to create `[label](URL)`, using the selected text as the label.
- Press Esc or ✕ ("Cancel") to return to the button row without inserting anything.
- If the selection was already a link, only the URL changes — the label stays the same.
- Characters like `[`/`]` in the label or an unmatched `)` in the URL are handled automatically so the link doesn't break.

### Text Color Palette

Pressing the palette button switches the bar to 9 color swatches and a "Remove color" button. The colors, in order, are red `#e33`, orange `#f70`, yellow `#fc3`, green `#3a5`, blue `#17c`, purple `#93b`, brown `#850`, black `#000`, and white `#fff`.

- Pressing a swatch wraps the selection in <code v-pre>{{text|#hex}}</code> syntax. Pressing a different color on text that's already colored just changes the color.
- "Remove color" only strips the color wrapper from the selection. If there's no color to remove, it does nothing and returns to the button row.
- Color syntax can't be nested. If the selection only partially overlaps an existing color, it's automatically split and rewritten.

::: warning If the palette button doesn't appear
The text color palette only appears when the bundled "Text Color" plugin is on. The Highlight button, by contrast, always appears regardless of plugin state — but if the "Highlight" plugin is off, the `==` markers stay as-is and no color is applied. Bundled plugins are all on by default — see [Bundled Plugins](/en/guide/bundled-plugins).
:::

## Editing Shortcuts

### Markdown Formatting

| Action | macOS | Windows | Result |
| --- | --- | --- | --- |
| Bold | ⌘B | Ctrl+B | Wraps the selection in `**…**` |
| Italic | ⌘I | Ctrl+I | Wraps the selection in `*…*` |
| Link | ⌘K | Ctrl+K | Wraps the selection in `[…](url)` |
| Indent | Tab | Tab | Indents the selected lines by two spaces |
| Outdent | ⇧Tab | Shift+Tab | Outdents the selected lines by two spaces |
| Continue list/quote | Enter | Enter | Carries the `- `, `- [ ] `, `1. `, `> ` marker to the next line |
| New line without marker | ⇧Enter | Shift+Enter | Breaks the line without carrying the marker |

::: warning ⌘B and ⌘I aren't toggles
Pressing ⌘B (Windows: Ctrl+B) again on text that's already bold doesn't remove the formatting — it wraps another layer of markers around it (`**text**` → `****text****`). To remove formatting, use the Bold button on the selection formatting bar, or delete the markers by hand.
:::

::: warning ⌘K doesn't open a URL input
⌘K (Windows: Ctrl+K) inserts the **literal text** `url` inside the parentheses (`[label](url)`). You then have to edit that part into a real address yourself. To enter the address directly, use the Link button on the selection formatting bar, or right-click and choose "Add Link…". With multiple lines selected, ⌘K does nothing.
:::

Pressing Enter on an empty list item removes the marker and exits the list. The indent width is fixed at two spaces.

### General Editing

The editor uses standard text-editor shortcuts.

| Action | macOS | Windows |
| --- | --- | --- |
| Undo | ⌘Z | Ctrl+Z |
| Redo | ⌘⇧Z | Ctrl+Y |
| Select all | ⌘A | Ctrl+A |
| Find & replace within the note | ⌘F | Ctrl+F |
| Find next | ⌘G or F3 | Ctrl+G or F3 |
| Find previous | ⌘⇧G or ⇧F3 | Ctrl+Shift+G or Shift+F3 |
| Close the find panel | Esc | Esc |
| Select all occurrences | ⌘⇧L | Ctrl+Shift+L |
| Add next occurrence to selection | ⌘D | Ctrl+D |
| Move line up/down | ⌥↑ / ⌥↓ | Alt+↑ / Alt+↓ |
| Duplicate line | ⇧⌥↑ / ⇧⌥↓ | Shift+Alt+↑ / Shift+Alt+↓ |
| Delete line | ⌘⇧K | Ctrl+Shift+K |
| Add cursor above/below | ⌘⌥↑ / ⌘⌥↓ | Ctrl+Alt+↑ / Ctrl+Alt+↓ |

Backspace deletes one character at a time, and that includes markdown markers — pressing it once right after `- [ ] ` doesn't remove the whole marker.

::: info The find panel is always in English
The find-and-replace panel opened with ⌘F (Windows: Ctrl+F) is the editor's built-in panel, so it shows English labels like "Find" and "Replace" even when the app language is set to Korean.
:::

### Font Size

| Action | macOS | Windows |
| --- | --- | --- |
| Zoom in text | ⌥= | Alt+= |
| Zoom out text | ⌥- | Alt+- |

This changes the font size of only the note you're currently viewing, in 10% steps. The bundled "Font Size" plugin must be on, and it's the same action as pressing the `A+`/`A−` buttons on the toolbar. The default font size for all notes is set in "Settings › Appearance › Font".

## Right-Click Menu

Right-clicking in the body opens a menu the app draws itself. Groups that don't apply to the current context are omitted entirely.

| Group | Item | Shown when |
| --- | --- | --- |
| Image | "Resize Image…" | You right-click directly on a rendered image |
| Image | "Reset to Original Size" | Same as above, and a size is already set |
| Edit | "Cut" / "Copy" | Always (grayed out if there's no selection) |
| Edit | "Paste" | Always |
| Edit | "Select All" | Always (grayed out if the note is empty) |
| Insert | "Add Image…" | Always |
| Insert | "Add YouTube…" | The bundled "YouTube Embed" plugin is on |
| Insert | "Add Link…" | Always |
| App | "New Note" / "Open Notes & Search" / "Open Settings" | Always |
| Plugin | Items registered by plugins | The plugin has registered an item |

- "Add Image…" takes one URL field and two fields for width and height (px). Leave the size fields empty to insert the image at its original size. Only `http://` and `https://` URLs are accepted.
- "Add YouTube…" takes a URL and inserts it as a `youtube` code block.
- "Add Link…" uses whatever text was selected at the moment you right-clicked as the link label. If nothing was selected, the URL itself becomes the label.
- In all three dialogs, the confirm button stays disabled and Enter is ignored if the address isn't correctly formatted. Closing with Esc, an outside click, or "Cancel" inserts nothing.

## Images

### Pasting

There are two ways to add an image: **pasting from the clipboard (⌘V / Windows: Ctrl+V)** and right-clicking and choosing "Add Image…".

::: warning Drag and drop isn't supported
Dragging an image file in from Finder or File Explorer isn't supported yet. Copy the image first, then paste it into the body.
:::

The formats recognized for pasting are PNG, JPEG, GIF, WebP, BMP, SVG, and AVIF. If the clipboard has multiple files, only the first recognized image is inserted.

A pasted image is saved into the storage folder as `attachments/<note ID>/<random name>.<extension>`, and its relative path is inserted into the body as `![](path)`. Pasting the same image multiple times saves a separate file each time. See [Storage & Backup](/en/guide/storage) for the detailed folder structure.

::: info Deleting it from the body doesn't delete the file
Undoing the paste with ⌘Z (Windows: Ctrl+Z), or deleting the image syntax from the body, doesn't remove the attachment file that was already saved. Clean up files you no longer need directly from the `attachments` folder.
:::

### Setting Size

Image size is set by writing `w=` (width) and `h=` (height) tokens in the alt text. Tokens are separated by a space or `&`, and can be mixed in with descriptive text.

```md
![w=300](attachments/a1b2/photo.png)
![w=300&h=200](attachments/a1b2/photo.png)
![Dog photo w=480](attachments/a1b2/photo.png)
```

- Only **integers between 16 and 4096** are accepted.
- If you specify only one, the other is calculated automatically to match the original aspect ratio.
- Tokens that don't follow the rules — like `w=0`, `w=99999`, `w=1.5`, or `w=300px` — aren't recognized as a size and are left as plain alt text. If you see odd text on screen, that's a sign the value is invalid.

Right-click a rendered image and choose "Resize Image…" to open a dialog for entering width and height. Leaving a field empty makes it automatic, and per the dialog's hint, only numbers between 16 and 4096 are accepted. Pressing "Apply" changes only the size tokens in the alt text — it doesn't touch the image file itself. For an image that already has a size set, a "Reset to Original Size" item also appears, letting you clear the size in one step.

## Clicking Links

**Just click a rendered link — no modifier key needed** — and it opens in your system's default browser. Hover over it to see the actual destination address as a tooltip, so you can check it before clicking.

Only three address schemes can be opened: `https://`, `http://`, and `mailto:`. Any other address (such as `file:`) isn't rendered as a link at all — it stays as raw text, and clicking it does nothing.

## Task List Checkboxes

Writing `- [ ] task` shows a checkbox right there immediately. It stays a checkbox even when the cursor is on that line, and clicking it toggles between `[ ]` and `[x]`. An uppercase `[X]` is also recognized as checked.

## Editing Multiple Spots at Once

- ⌘+click (Windows: Ctrl+click) creates multiple cursors.
- Alt+drag makes a rectangular (column) selection.
- Repeating ⌘D (Windows: Ctrl+D) adds the next matching occurrence to the selection, one at a time. ⌘⇧L (Windows: Ctrl+Shift+L) selects every matching occurrence in the document at once.

## Korean Input (IME)

With languages that use character composition, like Korean, the Enter key that confirms composition can sometimes get consumed at the browser level. Note Rang compensates by re-running the list-continuation logic once composition ends, so pressing Enter to confirm Korean input at the end of a list line still carries the marker to the next line correctly. Shift+Enter is excluded from this compensation and always just breaks the line.

The selection formatting bar doesn't appear during composition, but it's re-evaluated once composition ends and appears if a selection remains.

## Saving

The body is saved automatically whenever typing pauses briefly. There's no separate save command to run. The storage location and file structure are covered in [Storage & Backup](/en/guide/storage).
