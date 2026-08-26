---
title: "How Settings Changes Reach Windows"
description: "Explains which of the three paths — local apply, reconcile, or reload — an already-open window takes when a setting or plugin state changes."
---

# How Settings Changes Reach Windows

The app's overall structure (window composition, the Rust boundary, plugin security, data
layout) is covered in the [Architecture section of CONTRIBUTING.md](/en/contributing/#architecture).
This document covers just one flow out of that — the most tangled one: **how an
already-open window catches up when a setting or plugin state changes.**

There's one reason this flow is complicated enough to deserve a document. There used to be a
single answer — if even one value changed, the central host re-ran every plugin, and every
open note window called `location.reload()`. Ten windows would flicker at once, and scroll
position, selection, IME composition, and plugin state all vanished. Now it **branches three
ways depending on what changed**, and the rules for deciding which branch are scattered
across several modules.

## The Three Branches

| Branch                  | When                                                                                     | Cost                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| **Local apply**          | Every changed settings key is in `LOCAL_APPLY_KEYS` (color overrides, font size, font family) | No host rebuild. The window just re-reads the values and applies them in place |
| **Rebuild + reconcile**  | Only surfaces changed that need the host to resolve but have a reapply API                | All sandboxes re-run. The window survives; only the changed surfaces are updated |
| **Rebuild + reload**     | Everything else (when in doubt, reload)                                                    | All sandboxes re-run + the window calls `location.reload()`         |

## The Full Picture

```mermaid
flowchart TD
    A["Settings window · note window · backup/vault IPC<br/>(save value)"] --> B{"Are all changed keys<br/>in LOCAL_APPLY_KEYS?"}
    B -- yes --> C["EV_SETTINGS_CHANGED_LOCAL<br/>(100ms debounce, key list only)"]
    C --> D["Window re-reads settings →<br/>applyLocalSettingChanges"]
    B -- no --> E["EV_NOTES_RELOAD<br/>(400ms debounce, union of RebuildReason)"]
    E --> F["Central host: dispose + re-run<br/>every sandbox → new snapshot"]
    F --> G["EV_HOST_UPDATED<br/>(revision + reasons)"]
    G --> H{"planHostUpdate<br/>reason · settings diff · snapshot diff"}
    H -- reconcile --> I["applyReconcileSteps<br/>apply only the changed surfaces in place"]
    H -- reload --> J["writeReloadSnapshot →<br/>location.reload()"]
    J --> K["public/reload-boot.js restores colors<br/>+ shows overlay before first paint"]
```

## 1. Senders — What Triggers a Rebuild, and Why

`EV_NOTES_RELOAD` carries the **union** of `RebuildReason`s (requests merged within the
debounce window merge their reasons too — if even one of them was a reload-requiring reason,
that fact has to survive into the broadcast).

| Sender                                                          | Reason                                                       |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| Shared settings saved (`bootstrap/settings.ts`)                    | `settings` — or `locale` if `language` changed                |
| Plugin enable/grant/install/remove (`bootstrap/settings.ts`)       | `plugins`                                                      |
| Bundled-plugin toggle                                              | `plugins` — or `locale` if it's a bundled **language pack**    |
| A single plugin setting value saved                                | `plugin-setting`                                               |
| Language change, language pack install/toggle/remove (`flushNotesReload`) | `locale`                                                 |
| Storage folder changed (`shared/tauri.ts`)                         | `vault`                                                         |
| Settings reset · full wipe · backup restore                        | `reset` · `wipe` · `import`                                    |
| First-time note toolbar style pick (`note/toolbar-style-prompt.ts`) | `settings`                                                     |
| No reason, or a payload in a different shape                       | `unknown` (folded in by `parseRebuildReasons` — always a reload) |

**When you add a new language-related path, you must attach the reason `locale`.** A
language pack never goes through the central host, so it leaves no trace in either the
snapshot or the shared settings — the reason is the only evidence, and omitting it means an
open window silently stays on the old language (see [`i18n.md`](/en/contributing/i18n)).

## 2. Decision — Reload or Reconcile?

The canonical logic is `planHostUpdate` in `bootstrap/host-update-plan.ts`. It checks, in
order:

1. **Reason** — if any of `locale`, `vault`, `reset`, `wipe`, `import`, or `unknown` is
   present, reload immediately. No reason at all also means reload.
2. **Input availability** — if any of the re-fetched settings, snapshot, or vault path
   failed to read, reload (the re-fetch has a 10-second cap, and a timeout also counts as
   "failed to read").
3. **A change outside the whitelist** — reload if the vault path changed; if any changed
   settings key falls outside `RECONCILE_SETTINGS_KEYS` (e.g., `toolbar_layout`); if a
   plugin was added or removed and that slice is an **empty shell that registers no surface**
   (this is the shape a language pack takes); or if the `builtin` flag flipped.
4. **Otherwise, reconcile** — build a `ReconcileStep` list from only what actually changed.
   Steps apply in declaration order:
   `theme` → `theme_overrides` → `background` → `font_size` → `font_family` →
   `window_controls` → `keymap` → `extensions` → `toolbar_items` → `youtubeEmbed` → `events`.

`events` is **always** included: a rebuild re-erects every sandbox, so even if the
subscription set is unchanged, every instance on the other side is brand new. So it swaps in
a new event emitter and re-fires `note:opened` (so the note doesn't look, from a plugin's
point of view, like one that was "never opened").

If an exception happens mid-reconcile, the screen is left half-applied, so it falls back to
a reload right there.

## 3. Where the Whitelists Live

**Everything here is a whitelist** — "when in doubt, reload" is this design's safety
principle, and flipping it to a blacklist would mean every new key or new surface silently
takes the lightweight path by default and **leaves a stale screen**. A reload flickers, but
it always ends on the correct screen.

| Name                                     | Location                        | What it holds                                                                          |
| ------------------------------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `LOCAL_APPLY_KEYS`                         | `bootstrap/settings-diff.ts`       | Settings keys a window can apply just by re-reading the value, with no host involved at all |
| `APPLIERS`                                 | `bootstrap/note-local-apply.ts`    | The function map that actually applies each key (its key set must match the one above — guarded by a test) |
| `RECONCILE_SETTINGS_KEYS`                  | `bootstrap/host-update-plan.ts`    | Settings keys that can be caught up with an in-place reconcile after a rebuild (a superset of `LOCAL_APPLY_KEYS`) |
| `RELOAD_ONLY_REASONS`                      | `bootstrap/host-update-plan.ts`    | Rebuild reasons that mean reload without even looking at other inputs                       |
| `ReconcileStep` + `applyReconcileSteps`    | `bootstrap/host-update-plan.ts`    | The vocabulary of reconcile steps and the reapply API each step calls                       |
| `REBUILD_REASONS`                          | `plugin/host-protocol.ts`          | The full set of known reasons (the canonical source for input validation)                   |

`LOCAL_APPLY_KEYS` ⊆ `RECONCILE_SETTINGS_KEYS` is a **deliberate** containment. The extra
keys (`theme`, `keybindings`) need a host rebuild to resolve, so they must not go into the
local path — for example, putting `theme` into the local whitelist would mean the rebuild
broadcast never goes out at all, and a note window would be stuck forever with **only the
new override layered on the old palette**.

## 4. Where a Reload Still Happens, and What It Looks Like

As of now, these are what still fall to reload: language/language packs, `toolbar_layout`,
moving the vault, restoring a backup, resetting settings/full wipe, installing or removing a
plugin that registers no surface, and an **unrecognized reason**.

A reloaded document paints once with only its stylesheet applied (the default cream color),
so left alone it jumps twice — "blank document → cream → real colors." So, right before
`location.reload()`, `bootstrap/reload-overlay.ts` writes the theme's inline tokens,
background color, text color, collapsed state, and a translated status message to
`sessionStorage`, and a synchronous classic script outside the bundle,
`public/reload-boot.js`, reads it before first paint to restore the colors and show an
"Applying settings…" overlay (the fade-in has a 200ms delay, so a fast reload keeps just the
background color with the message never appearing). Once mounting finishes, the overlay is
cleared on both success and failure, doubly protected by a 10-second safety timer.

> Why the boot script lives outside the bundle, in `public/`: the CSP `script-src 'self'`
> blocks inline scripts, and `public/` is what Vite copies into `dist` unchanged. The
> `sessionStorage` key, field names, and overlay id must match **exactly** between the two
> files.

## 5. Checklist — Adding a New Settings Key or Surface

The default is **doing nothing**. A new key automatically falls outside every whitelist and
lands on reload, and that's the safe state. Follow the steps below only when you want to
make it lighter.

**To make a new shared-settings key apply locally**

1. Add the key to `LOCAL_APPLY_KEYS` in `bootstrap/settings-diff.ts` (dot notation —
   `defaults.*` splits per sub-key).
2. Add an applier for the same key to `APPLIERS` in `bootstrap/note-local-apply.ts`. If the
   two sets drift apart, the notification is either silently dropped or half-applied
   (caught by a drift-guard test).
3. Check **whether other windows also read this value**. If the panel or settings window
   consumes it too (not just the note window), it needs to subscribe to
   `EV_SETTINGS_CHANGED_LOCAL` as well (`bootstrap/panel.ts` does this for color overrides).
   Otherwise, don't put it on the local path.
4. Confirm that mount-time resolution and local-apply resolution use **the same function** —
   if they diverge, you get "a newly opened window and an already-open window disagree on
   the value."

**To need a rebuild but avoid a reload**

1. Build a **reapply API** for that surface (`NoteWindowHandle.apply*` / `reconcile*`). It
   must share the same resolution as the mount path.
2. Add a step to `ReconcileStep`, and wire it into `applyReconcileSteps`.
3. Add that surface's **change detection** to `planHostUpdate` (`RECONCILE_SETTINGS_KEYS`
   for a settings key, a diff comparison for a snapshot field).
4. If a new reason is needed, add it to `RebuildReason`/`REBUILD_REASONS` in
   `plugin/host-protocol.ts`, and have the sender attach it. **Reload stays the default
   until it's added to the decision function's whitelist.**
5. Decide whether you also need to handle the case of a late-arriving snapshot on a
   reconcile-only path (`planLateSnapshot`) — this applies to surfaces that have an
   optimistic mount-time value (theme, background, font, window controls).
6. Tests: `src/bootstrap/host-update-plan.test.ts` pins down the decision,
   `src/note/note-window.test.ts` pins down the apply. **"Should reload but leaks into
   reconcile" is the dangerous failure**, more so than "should reconcile but falls to
   reload" — guard the former first.

## Getting Started Guide Note

An interactive checklist note that's created automatically, exactly once, on first run
(`src/note/guide-note.ts` assembles the body; `src/bootstrap/guide-note.ts` wires up
creation and invocation). The atomicity that guarantees "exactly one" is held by the core
(`commands::claim_guide_note`): (1) holding only the shared-settings lock, it mints an id
with `notes::new_note_id` and reserves it in `SharedSettings.guide_note_id` first; then (2)
after releasing that lock, holding only the vault lock, it creates the actual note with that
id. The reason this is split into two steps — minting the id outside the vault ahead of time
— is this codebase's rule of never holding both locks at once (the same shape as
`window_manager::read_note_view`). If step 2 (note creation) fails, step 1's reservation is
rolled back — otherwise the state would freeze as "recorded as created, but the note doesn't
exist," and the guide would never appear again.

`guide_note_id` is a **core-owned field**: a `save_shared_settings` call from the frontend
can't change it — `commit_shared_settings` reverts it to the current value no matter what
`next` carries (`src-tauri/src/commands.rs`). Settings are saved as one whole unit rather
than a partial update, so without this protection, a window that read settings **before**
the guide was created would, when it saves later, have its old snapshot erase the
just-recorded id, spawning one more guide note on the next run. It's the only field this
rule currently applies to, but this is the place to look when **adding a new core-owned
field** — add the same one-line revert to `commit_shared_settings` and note it here.

Creation is only attempted **from the panel's and settings window's bootstraps** (both as a
side task after mounting finishes — if it fails, that window is already up regardless). The
note window never calls it — the note window is the surface the user is **actively typing
in** right now, and popping a guide window over it would steal focus. Since the startup flow
always opens the panel unless it's autostart or a jumplist launch (`startup_plan` D1 in
`lib.rs`), a genuine first run is guaranteed to have the panel create it.

**Open question:** the first-run welcome note (built into Rust, `src-tauri/src/state.rs`,
fixed ko/en copies) and this guide note overlap in role — both are "something to show a
first-time user." The welcome note has to be created by Rust at boot time, before any window
exists, so language packs can't reach it; the guide note is created by the frontend after a
window is up, so language packs can translate it. That difference is why the two haven't
been merged into one yet.
