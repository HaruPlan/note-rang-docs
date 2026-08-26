---
title: "Release"
description: "Covers the release procedure via Homebrew tap and direct Windows downloads, preparing updater signing keys and secrets, the release workflow, and the update-check path."
---

# Release

**macOS ships through a private Homebrew tap.** Installation is this one line.

```bash
brew install --cask haruplan/tap/note-rang
```

Only install this tap if you trust it.

**Windows ships as a direct `.exe` (NSIS) download from the release.** It isn't code-signed,
so SmartScreen may show "Windows protected your PC" — the user clicks
"More info → Run anyway."

On both platforms, the app updates itself via the [Tauri updater](#update-check-path).

## One-Time Setup

Before the first release from a new repo (`HaruPlan/note-rang`), the four things below must
be in place. Miss even one, and the release workflow **succeeds through the build but
silently goes wrong at distribution**.

### 1) Updater Signing Key

```bash
npm run tauri signer generate -- -w <path to store the private key>
```

### 2) Two GitHub Repo Secrets

Register them under `Settings → Secrets and variables → Actions`.

| Name                        | Value                                                                     | What happens if it's missing                                                                |
| --------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `TAURI_SIGNING_PRIVATE_KEY` | The **full contents** of the generated private-key file                    | Updater artifacts go unsigned, so the `latest.json` upload is silently skipped (= no auto-update) |
| `TAP_TOKEN`                 | A fine-grained PAT with **Contents: Read and write** on `HaruPlan/homebrew-tap` | The Homebrew tap update workflow fails at the push step                                     |

## Release Procedure

### Enter Just the Version in Actions

Under `Actions → Release → Run workflow`, enter the version (`0.2.0`, no `v`) and run it.
Within that single run, the
[release workflow](https://github.com/HaruPlan/note-rang/blob/main/.github/workflows/release.yml):

1. `prepare` — validates semver → checks the tag doesn't already exist → bumps the version
   in four files (`package.json`, `package-lock.json`, `src-tauri/Cargo.toml`+`Cargo.lock`,
   `src-tauri/tauri.conf.json`) → validates they match → commits `chore(release): v0.2.0`
   and pushes the tag.
2. `release` (macOS → Windows, **sequential**) — each builds its own installer and updater
   artifacts and uploads them to **the same release draft**. macOS produces a universal DMG
   + `.app.tar.gz(.sig)`; Windows produces an NSIS `.exe` + MSI.
3. A person **reviews the draft and publishes it.** Only publishing moves `releases/latest`,
   which is what makes the install URL and the updater endpoint point at the new version.
4. Publishing wakes the
   [Homebrew tap workflow](https://github.com/HaruPlan/note-rang/blob/main/.github/workflows/homebrew.yml),
   which computes the DMG's sha256 and updates and pushes the tap's `Casks/note-rang.rb`.
   **Nothing manual from here on.**

> **Why the version input and the build live in one workflow:** a tag pushed with
> `GITHUB_TOKEN` **doesn't wake other workflows** (GitHub's infinite-loop guard). A setup
> where "a bump workflow pushes a tag, which triggers the release workflow" would silently
> do nothing. Chaining them with `needs:` inside the same run is reliable without granting a
> wider token.

### latest.json Gets Merged — But Only When Jobs Run Sequentially

tauri-action downloads the `latest.json` already on the release, inherits its `platforms`
map, and layers on just its own platform's key (this also works on a draft release — since
it can't be found by tag, it scans the release list for a match). **It's a merge, not an
overwrite.** But this is a read-modify-write, so if two jobs run overlapping, the one that
writes last wipes out the other platform's key entirely. That's why the workflow has
`max-parallel: 1` set — **don't remove it.** Removing it silently breaks auto-update on one
of the two OSes.

Second trap: when tauri-action looks for the existing `latest.json`, it queries release
assets with `per_page: 50` just once (no pagination). Past 50 assets, it overwrites instead
of merging. There's headroom right now — three or four per platform — but keep this in mind
when adding more build outputs.

After cutting a release, open `latest.json` once and confirm **both `darwin-*` and
`windows-x86_64`** are present — that single check catches both traps above.

### latest.json's Download URL Gets Swapped in Post-Processing

tauri-action **unconditionally** writes `latest.json`'s `url` as a GitHub API asset address
(`https://api.github.com/repos/.../releases/assets/<id>`) (`src/upload-version-json.ts`) —
it does this so it can also point at assets on a draft release. But that address is an
**unauthenticated API call**, subject to a 60-requests-per-hour limit per source IP. A place
like a corporate network, sharing one IP behind NAT, is likely to have already burned that
quota, and then the user sees a `403` the instant they click "Install." **This is confusing
to diagnose, because the version check goes out to `github.com` and passes cleanly first** —
it looks like "it says there's a new version, but only the install fails." A proxy that just
blocks `api.github.com`, or one that strips the User-Agent (this host 403s unconditionally
with no UA), breaks in the exact same spot.

So the workflow's `updater-urls` job runs once after the matrix finishes, rewrites that
address to `https://github.com/<owner>/<repo>/releases/download/<tag>/<filename>`, and
re-uploads it. That's an anonymous CDN path with no quota and no UA requirement. It's
determined purely by tag and filename, so it can be written in at draft time — it 404s
before publishing, but a client only ever reads this file after publishing. Since it points
at the same bytes, `signature` is left untouched.

There are two guards. If even one `api.github.com` address remains after the substitution,
the job fails (this form of breakage — only some platforms silently broken, not all — tends
to be caught late otherwise). If an asset id that `latest.json` references isn't on this
release — meaning, by the merge rule above, it inherited one from a different release — it
fails rather than guessing a filename to build a URL from. Guessing wrong would point at a
file that doesn't match its signature.

## Architecture and Local Builds

The release builds macOS with `--target universal-apple-darwin`. A single-architecture build
won't run at all on the other kind of Mac (a separate problem, unrelated to signing).
Building a universal binary locally requires both targets installed.

```bash
rustup target add aarch64-apple-darwin x86_64-apple-darwin
```

**TLS uses the OS's own** (`native-tls` — macOS `Security.framework`, Windows `schannel`),
so the build needs no separate C toolchain. At one point, reqwest 0.13 switching its
`default-tls` to rustls + aws-lc-rs caused two C crypto libraries (`aws-lc-sys`, `ring`) to
get linked in together — because different dependencies each picked a different rustls
provider — but neither is in the dependency graph now. When adding a new dependency, just
check whether either of those, or `rustls`, comes back along with it.

```bash
cargo tree -i aws-lc-sys --target x86_64-pc-windows-msvc   # should print nothing
```

Compiling for the Windows target can't be fully verified on macOS — `tauri-build` requires a
Windows resource compiler (`llvm-rc`/`rc.exe`). Windows compile verification is CI's
`rust (windows-latest)` job's responsibility.

`bundle.createUpdaterArtifacts` is enabled **only through the workflow's `--config`**, never
in `tauri.conf.json` — leaving it on there would make the bundler demand a signing private
key, and a local `npm run tauri build` with no key would fail outright.

## Update Check Path

[`src-tauri/src/updater.rs`](https://github.com/HaruPlan/note-rang/blob/main/src-tauri/src/updater.rs)
has two entry points.

- **Automatic check on startup** — only in release builds, and it only speaks up when
  there's actually a new version. It never runs at all in debug builds, so a dev build never
  overwrites itself.
- **The tray's "Check for Updates…"** — always reports the result, whether that's "up to
  date" or a failure.

Both take the same path below.

1. **Query** — `GET`s `latest.json` from `plugins.updater.endpoints`
   (`User-Agent: tauri-plugin-updater/<version>`, `Accept: application/json`). A release
   build allows only https. A `204` response ends immediately as "no update." The endpoint
   URL can use <code v-pre>{{target}}</code>, <code v-pre>{{arch}}</code>, and
   <code v-pre>{{current_version}}</code> placeholders, but this app uses just one static
   URL.
2. **Platform key selection** — looks for `{os}-{arch}-{installer}` first, falling back to
   `{os}-{arch}`. For a Windows NSIS install, the order is `windows-x86_64-nsis` →
   `windows-x86_64`; for MSI, `windows-x86_64-msi` → `windows-x86_64`. The workflow's
   `updaterJsonPreferNsis: true` seats NSIS at the suffix-free key (the default `false`
   would give that slot to MSI instead), so either install path picks up the right file.
3. **Version comparison** — the baseline "current version" is **`version` in
   `tauri.conf.json`** (baked into the binary at build time). It counts as an update only on
   a **strict semver greater-than** — equal or lower never downgrades. `latest.json`'s
   `pub_date` **must be RFC 3339, or parsing the response fails outright**.
4. **Download + signature verification** — downloads the installer's bytes and verifies
   **the entire raw file before decompression** against `latest.json`'s `signature` and the
   `pubkey` baked into the app, via minisign. This is a completely separate system from
   Apple's code signing — it checks only "did the developer themselves build this package."
5. **Install** — differs per platform.
   - **macOS**: unpacks `.app.tar.gz` and replaces the bundle; after `download_and_install`
     returns normally, the code calls `app.restart()`.
   - **Windows**: since `installMode: "passive"`, it launches the NSIS installer with
     `/P /UPDATE /R /ARGS <current launch args>` (a progress bar only, no user input). The
     installer kills the running app, and after installing, `/R` relaunches it. **The
     plugin ends its own process with `std::process::exit(0)` right after launching the
     installer, so code after `download_and_install` never runs on Windows** — if you need
     something to happen right before exit, hook it into `UpdaterBuilder::on_before_exit`
     (currently unused).

Changing `installMode` to `basicUi` would make the installer ask the user before closing the
app, and `/R` wouldn't be attached either — it would stop being an unattended update. That's
why the current value is kept.

### A Failure Must Not Be a Dead End

If either the query or the download fails, the dialog carries an **"Open releases page"**
button alongside it (`notify_failure`). A user whose automatic path is blocked has nothing
else they can do inside the app — the only path left is downloading the installer directly —
and showing only an error string would leave that path invisible. That's exactly the shape
the corporate-network 403 took in practice.

The destination is `github.com`'s release page (`RELEASE_PAGE_URL`), not
`update.download_url` (a direct link to the installer). Two reasons. A large share of
failures come from **the host serving that installer file** being blocked or over quota (the
API-address story above), and pointing back at the same address just gets blocked at the
same spot in a browser too. And if it failed at the query step, there's no `Update` object,
so a direct link can't even be built — for both failure paths to point at the same place, it
has to be a constant. The release page's host, `github.com`, on the other hand, is already a
confirmed-passing host — at least once the query has succeeded.

Opening it is delegated to the same path as a link inside a note body
(`commands::open_external_url`) — the OS-specific tool selection and scheme allowlist
already live there. No new plugin dependency is introduced.

## Notes

- **Autostart:** login items are synced only in release builds (a debug build never touches
  the user's login items — `sync_autostart` in `src-tauri/src/lib.rs`).
- **CSP:** `csp` in `tauri.conf.json` is already tightened as release policy. The updater
  communicates outside the webview (in Rust), so `connect-src` never needs widening — when
  cutting a release, just confirm this value wasn't loosened.
