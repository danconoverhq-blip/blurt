# AGENTS.md

Guidance for AI coding agents (Claude Code reads this through `CLAUDE.md`; Codex reads it directly).

Blurt (by Unbound AI Money Engines) is a desktop speech-to-text app: hold a shortcut, talk, and the
text is typed into the active app, fully offline. It is a private fork of an open-source MIT
project (the upstream project). The program is `blurt` (`blurt.exe` on Windows).

## Installing Blurt for someone

If a person gave you this repository's link (or asked you to "install Blurt"), do this. Don't
wait for more instructions, and keep your messages short and plain: the person may not be technical.

### 1. Get the code

- Clone it: `gh repo clone danconoverhq-blip/blurt` (or `git clone https://github.com/danconoverhq-blip/blurt.git`) into a
  sensible folder, e.g. `~/blurt` (macOS/Linux) or `%USERPROFILE%\blurt` (Windows). If you are
  already inside a clone, use it.
- The repository is **private**. If cloning fails with "not found", "403" or a sign-in prompt, stop
  and explain: they must (a) be invited as a collaborator by the owner and have accepted the
  invitation, and (b) be signed in to GitHub on this computer, the easiest way being
  `gh auth login` **run by them** in their own terminal (install `gh` first: Windows
  `winget install --id GitHub.cli -e`, macOS `brew install gh`). Never ask for, type, or store
  their password or token yourself.

### 2. Find out what they need (ask only what you can't detect)

Detect the operating system yourself (`uname -s`, or you are in PowerShell → Windows). Then ask,
in one message:

1. **"Do you just want to use Blurt, or also work on its code?"**
   - _Just use it_ (default) → step 3A on Windows or macOS, step 3B on Linux.
   - _Work on the code_ → step 3C.
2. On Windows and macOS, for "just use it", nothing more to ask: the ready-made installer is the
   default. Offer building from source only if the download fails or they ask for it.

### 3A. Windows or macOS, just use it: ready-made installer (about 2 minutes)

Windows, from the clone (PowerShell):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 download
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 install
```

- `download` needs the GitHub CLI signed in (see step 1). If `gh` is missing, ask before
  installing it (`windows.ps1 install-prereqs -Items gh`; it shows a Windows admin prompt they
  must accept), and remind them that `gh auth login` is theirs to run.
- `install` installs silently for the current user (no admin) into `%LOCALAPPDATA%\Blurt` and
  starts Blurt. It deliberately starts the installer through WMI so it lands in the real user
  profile even when you run inside a sandboxed (MSIX) desktop app such as Claude's; don't replace
  that with a plain `Start-Process`.
- Tell them: the installer is **unsigned**, so if they ever run it by hand, Windows SmartScreen
  says "Windows protected your PC"; **More info → Run anyway** is expected.

macOS, from the clone (Terminal; picks the Apple Silicon or Intel build itself):

```bash
bash scripts/setup/unix.sh download
bash scripts/setup/unix.sh install
```

- `download` needs the GitHub CLI signed in. If `gh` is missing, install it with `brew install gh`
  (if there is no Homebrew, ask them to install `gh` from <https://cli.github.com>), and remind
  them that `gh auth login` is theirs to run.
- `install` copies Blurt to `/Applications` (or `~/Applications`), clears the download quarantine
  and opens it. Blurt then asks for **Microphone** and **Accessibility** access, which they must
  grant themselves in System Settings → Privacy & Security.
- Tell them: the app is not notarized by Apple. If they ever open the `.dmg` by hand, macOS says
  it "could not verify" Blurt; they go to System Settings → Privacy & Security and click
  **Open Anyway**.

If there is no release yet, or the download keeps failing, fall back to 3B.

### 3B. Build from source and install (Windows, macOS, Linux; 15–40 minutes)

1. Check prerequisites (changes nothing):
   - Windows: `powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 check`
   - macOS/Linux: `bash scripts/setup/unix.sh check`

   The last line is `MISSING=<comma-separated list>`.

2. If anything is missing, tell the person **what** will be installed, roughly **how big** it is
   (the check output lists sizes), and **which items need admin rights**, then ask for a go-ahead.
   - Windows admin items: `cmake`, `vulkan`, `vsbuildtools` (Visual Studio C++ Build Tools,
     ~6 GB, 10–20 minutes). Each shows a UAC prompt that _they_ must click; say so before starting.
   - Linux `system-libs` uses `sudo`. If `sudo -n true` fails (password needed and you can't type
     it), give them the exact command the script prints and ask them to run it in their terminal.
   - macOS `xcode-clt` opens a system dialog they must finish; Homebrew asks for their password
     in a terminal, so ask them to run its install command themselves if you can't.
3. Install them: `windows.ps1 install-prereqs` / `unix.sh install-prereqs`, then run `check` again.
   On Windows a fresh terminal may be needed after big installs; the script refreshes PATH itself.
4. Build: `windows.ps1 build` / `unix.sh build`. Run it in the background or with a long timeout
   (first build 15–40 minutes, mostly compiling the speech engine). Report progress occasionally.
5. Install and start: `windows.ps1 install` / `unix.sh install`.

### 3C. Work on the code (development setup)

Do 3B steps 1–3, then start the dev app with `windows.ps1 dev` / `unix.sh dev` (runs
`bun install` and `bun run tauri dev`, which hot-reloads the frontend). Then read the
development sections below.

### 4. After installing

Tell them, briefly:

- Blurt's window walks them through first-run setup: language, downloading a speech model
  (a few hundred MB), and on macOS Microphone + Accessibility permissions. They must grant
  macOS permissions themselves in System Settings.
- Default use: hold the shortcut shown in the app, talk, let go; the text appears where they
  were typing. The tray (Windows/Linux) or menu bar (macOS) icon opens settings.
- Updates are manual: install the newer release over the old one; settings are kept.

### What you may and may not do

- Ask before anything that needs admin rights or `sudo`, and before large downloads.
- Never handle GitHub, Apple, or system credentials. Sign-ins and password prompts are theirs.
- Don't push to this repository unless the person is its owner and asks you to.
- Never push to the upstream project's repository (the `upstream` remote).

## Releasing a Windows installer

For the repository owner, on a Windows PC with the prerequisites installed:

```powershell
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 build
$exe = Get-ChildItem src-tauri\target\release\bundle\nsis\*-setup.exe | Sort-Object LastWriteTime | Select-Object -Last 1
$version = (Get-Content src-tauri\tauri.conf.json | ConvertFrom-Json).version
gh release create "v$version" $exe.FullName --title "Blurt $version" --notes "Windows installer (unsigned)."
```

Bump `version` in `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `package.json` first if
the tag already exists.

Then build the macOS installers on GitHub's Mac runners and attach them to the same release:

```powershell
gh workflow run macos-installer.yml -f tag="v$version"
```

That workflow (`.github/workflows/macos-installer.yml`) is the only one, and it runs only when
started by hand: Mac minutes count 10x against a private repository's free Actions minutes. The
Mac app is ad-hoc signed, not signed with an Apple Developer ID or notarized.

## Repository facts

- `origin` is this private repository. Its history starts fresh at Blurt's first commit and shares
  no history with the upstream project, so `git merge` cannot bring in upstream fixes: port them
  by hand (apply the upstream diff and resolve it against the Blurt names). A clone that has an
  `upstream` remote keeps it fetch-only (push URL disabled). Never push to the upstream project.
- Brand strings live in `src/lib/constants/brand.ts`; app icons are generated from
  `branding/app-icon.svg` by `bun run build:brand`.
- The self-updater is disabled (`HAS_OWN_UPDATE_FEED` in `src-tauri/src/settings.rs`) because
  there is no update feed or signing key for Blurt.
- Our own names say Blurt everywhere (the `blurt_app_lib` crate, `BLURT_*` environment variables,
  component and file names), so expect renames when porting upstream fixes. Names that are
  not ours stay as they are: external crate and package names, and the model download hosts and
  repository ids.
- `LICENSE` must keep the original MIT copyright notice unchanged.

## Development Commands

**Prerequisites:** Rust (stable), Bun, CMake; Windows also needs the Visual Studio C++ Build
Tools and the Vulkan SDK; Linux needs the packages in [BUILD.md](BUILD.md). `scripts/setup/`
checks and installs them.

```bash
bun install                 # JS dependencies
bun run tauri dev           # run the app in development mode
bun run tauri build         # release build + installers
bun run build               # frontend only (TypeScript + Vite)
```

**Checks (run before committing):**

```bash
bun run lint
bun run check:translations
bun run check:color-fallbacks
bun run build
cd src-tauri && cargo fmt && cargo clippy
```

**Running from an AI agent inside a sandboxed (MSIX) desktop app on Windows** (e.g. Claude's
desktop app): set `$env:LOCALAPPDATA = "$env:USERPROFILE\.blurt-build"` for cargo/tauri commands,
or the native `transcribe-cpp-sys` build fails with `MSB1009: Project file does not exist`
(AppData writes are redirected). `scripts/setup/windows.ps1` does this for you.

**Cargo 1.100+ build layout:** tauri-build 2.6 copies `resources/` into `target/<profile>/build/`
instead of next to the executable. `src-tauri/build.rs` (`mirror_resources_beside_exe`) copies
them to the right place, so no manual junction is needed.

The VAD model the app needs (`src-tauri/resources/models/silero-vad-v6.2-F32.gguf`) is committed.

## Architecture Overview

Blurt is a cross-platform desktop speech-to-text application built with Tauri 2.x (Rust backend + React/TypeScript frontend).

### Backend Structure (src-tauri/src/)

- `lib.rs` - Main entry point, Tauri setup, manager initialization
- `managers/` - Core business logic:
  - `audio.rs` - Audio recording and device management
  - `model.rs` - Model downloading and management
  - `transcription.rs` - Speech-to-text processing pipeline
  - `history.rs` - Transcription history storage
- `audio_toolkit/` - Low-level audio processing:
  - `audio/` - Recording sink (VAD, levels, live streaming feed), output devices, WAV I/O
  - `vad/` - Voice Activity Detection (Silero VAD)
- `commands/` - Tauri command handlers for frontend communication
- `cli.rs` - CLI argument definitions (clap derive)
- `shortcut.rs` - Global keyboard shortcut handling
- `settings.rs` - Application settings management
- `notices.rs` - Reports background errors to the user (see [Error notices](#error-notices))
- `overlay.rs` - Recording overlay window (platform-specific)
- `signal_handle.rs` - `send_transcription_input()` reusable function
- `utils.rs` - Platform detection helpers

### Frontend Structure (src/)

- `App.tsx` - Main component with onboarding flow
- `components/` - React UI components:
  - `settings/` - Settings UI
  - `model-selector/` - Model management interface
  - `onboarding/` - First-run experience
  - `overlay/` - Recording overlay UI
  - `update-checker/` - App update notifications
  - `shared/`, `ui/`, `icons/`, `footer/` - Shared components
- `hooks/useSettings.ts` - Settings state management hook
- `stores/settingsStore.ts` - Zustand store for settings
- `bindings.ts` - Auto-generated Tauri type bindings (via tauri-specta)
- `overlay/` - Recording overlay window entry point
- `lib/notices.ts` - Maps each notice code to its text
- `stores/noticeStore.ts` - The one place notices are handled: what's active and what's on screen
- `components/notices/NoticePanel.tsx` - The one place notices are drawn, as a toast or the full list
- `lib/types.ts` - Shared TypeScript type definitions

### Key Architecture Patterns

**Manager Pattern:** Core functionality organized into managers (Audio, Model, Transcription) initialized at startup and managed via Tauri state.

**Command-Event Architecture:** Frontend → Backend via Tauri commands; Backend → Frontend via events.

**Pipeline Processing:** Audio → VAD → Whisper/Parakeet → Text output → Clipboard/Paste

**State Flow:** Zustand → Tauri Command → Rust State → Persistence (tauri-plugin-store)

### Technology Stack

**Core Libraries:**

- `transcribe-cpp` - Local speech recognition (Whisper, Parakeet, Moonshine, SenseVoice, etc.; GGML/GGUF) with GPU acceleration
- `handy-recorder` - Microphone capture: device selection, resampling to 16 kHz, failure detection
- `transcribe-cpp` (Silero VAD v6, CPU-only, in-process) / `earshot` - Voice Activity Detection
- `rdev` - Global keyboard shortcuts
- `rodio` - Audio playback for feedback sounds

### Application Flow

1. **Initialization:** App starts minimized to tray, loads settings, initializes managers
2. **Model Setup:** First-run downloads preferred Whisper model (Small/Medium/Turbo/Large)
3. **Recording:** Global shortcut triggers audio recording with VAD filtering
4. **Processing:** Audio sent to Whisper model for transcription
5. **Output:** Text pasted to active application via system clipboard

### Settings System

Settings are stored using Tauri's store plugin with reactive updates:

- Keyboard shortcuts (configurable, supports push-to-talk)
- Audio devices (microphone/output selection)
- Model preferences (Small/Medium/Turbo/Large Whisper variants)
- Audio feedback and translation options

### Single Instance Architecture

The app enforces single instance behavior — launching when already running brings the settings window to front rather than creating a new process. Remote control flags (`--toggle-transcription`, etc.) work by launching a second instance that sends args to the running instance via `tauri_plugin_single_instance`, then exits. If Blurt isn't running, the toggle flags start it and begin recording; `--cancel` does nothing.

## Error notices

`notices::raise` is the one way to report a failure that happens while the user isn't looking at the settings window. Don't add a new event, toast or overlay state for one. A new error should take a few lines and need no new UI.

**Adding a new error:**

1. Add a `NoticeCode` in `src-tauri/src/notices.rs`, with its level in `NoticeCode::level` and its title in `NoticeCode::tray_title`. **Error** means nothing came out, or Blurt can't do its job. **Warning** means the user got a result, but not the one they set up.
2. Add the title as `errors.<name>Title` in `src/i18n/locales/en/translation.json`, in Title Case and using the app's terms, then add the key to the other locales (`bun run check:translations` fails otherwise). The `Title` suffix is what makes `build.rs` give the tray `strings.<name>_title`. A dictation title has to fit the overlay pill, at most 215px of 12px text.
3. Map the code to its title and optional explanation in `NOTICE_DISPLAY` in `src/lib/notices.ts`. TypeScript won't compile until you do.
4. Call `notices::raise` where the failure happens, and regenerate `bindings.ts` by running the app in debug:

```rust
notices::raise(
    app,
    Notice::new(NoticeCode::PasteFailed, NoticeSource::Dictation),
);
```

**Rules:**

- Rust sends codes, never display strings. Use `with_detail` for what only Rust knows, such as a model name or a raw error.
- Blurt keeps one notice per `NoticeSource`, and a newer one replaces it. A notice ends when its source next succeeds or when the user dismisses it in the footer. When a source next succeeds, call `notices::clear` before raising anything about that session, or the clear wipes the session's own notice.
- A message from the frontend goes through `notify` in `stores/noticeStore.ts`, the app's only toast. Without a `key` it's a click's result and ends with its pop-up, such as a failed copy. With one it stays in the footer until dismissed or cleared, such as a file Blurt can't read. It's text the frontend already translated, so it needs no `NoticeCode`, and it doesn't show in the tray.
- A dictation notice replaces the overlay, so call `raise` instead of hiding the overlay. If a newer session owns the overlay by then, call `raise_without_overlay`.
- A raised notice pops up in the window as a toast. Its X dismisses the notice; otherwise the toast times out and the notice stays in the tray and footer, where the user can bring it back up. During onboarding it pops up below the top bar, and the footer lists it once onboarding ends. Only dictation notices show on the overlay.

## Internationalization (i18n)

All user-facing strings must use i18next translations. ESLint enforces this (no hardcoded strings in JSX).

**Adding new text:**

1. Add key to `src/i18n/locales/en/translation.json`
2. Use in component: `const { t } = useTranslation(); t('key.path')`

**File structure:**

```
src/i18n/
├── index.ts           # i18n setup
├── languages.ts       # Language metadata
└── locales/
    ├── en/translation.json  # English (source)
    ├── de/, es/, fr/, ja/, ru/, zh/, ...
    └── ...
```

For translation contribution guidelines, see [CONTRIBUTING_TRANSLATIONS.md](CONTRIBUTING_TRANSLATIONS.md).

## Code Style

**Rust:**

- Run `cargo fmt` and `cargo clippy` before committing
- Handle errors explicitly (avoid unwrap in production)
- Use descriptive names, add doc comments for public APIs

**TypeScript/React:**

- Strict TypeScript, avoid `any` types
- Functional components with hooks
- Tailwind CSS for styling
- Path aliases: `@/` → `./src/`

## CLI Parameters

Blurt supports command-line parameters on all platforms for integration with scripts, window managers, and autostart configurations.

**Implementation:** `cli.rs` (definitions), `main.rs` (parsing), `lib.rs` (applying), `signal_handle.rs` (shared logic)

| Flag                     | Description                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------- |
| `--toggle-transcription` | Toggle recording on/off; starts it if Blurt isn't running                               |
| `--toggle-post-process`  | Toggle recording with post-processing on/off                                            |
| `--cancel`               | Cancel the current operation on a running instance                                      |
| `--start-hidden`         | Launch without showing the main window (honored even with `--no-tray`)                  |
| `--no-tray`              | Launch without system tray (closing the window quits; on macOS Blurt stays in the Dock) |
| `--debug`                | Enable debug mode with verbose (Trace) logging                                          |

**Key design decisions:**

- CLI flags are runtime-only overrides — they do NOT modify persisted settings
- `--no-tray` and `--start-hidden` act like the tray and Start Hidden settings for one run; see [Window and tray behavior](#window-and-tray-behavior)
- Remote control flags work via `tauri_plugin_single_instance`: second instance sends args, then exits
- `send_transcription_input()` in `signal_handle.rs` is shared between signal handlers and CLI

## Window and tray behavior

Closing the main window never quits while Blurt has somewhere to live; where that is depends only on whether the tray is on (`tray::tray_enabled`: the setting, and no `--no-tray`). Start Hidden means "launch as if the window had been closed" (`tray::starts_hidden`).

| Tray | macOS                                         | Windows / Linux                                                           |
| ---- | --------------------------------------------- | ------------------------------------------------------------------------- |
| On   | Menu bar only, no Dock icon                   | Tray                                                                      |
| Off  | Dock icon (reopens the window); never neither | Nowhere: closing the window quits; Start Hidden is greyed out and ignored |

- No setting is overridden at runtime: the Start Hidden setting applies wherever Blurt has somewhere to live. Only permission onboarding forces the window open.
- `--start-hidden` is always honored, so `--start-hidden --no-tray` on Windows/Linux is an intentional headless launch; launching Blurt again opens the window.
- With Start Hidden greyed out, the settings page shows it off but keeps the saved value for when the tray returns.
- History: #903 forced the window open with the tray off and dropped quit-on-close (#667); this caused #2355, #1005 and #1932.

## Debug Mode

Access debug features: `Cmd+Shift+D` (macOS) or `Ctrl+Shift+D` (Windows/Linux)

## Platform Notes

- **macOS**: Metal acceleration, accessibility permissions required for keyboard shortcuts
- **Windows**: Vulkan acceleration (builds are not code-signed). Implicit Vulkan layers (overlays, capture hooks) are disabled for the Blurt process via `VK_LOADER_LAYERS_DISABLE=~implicit~` set in `main.rs`; opt out with `BLURT_KEEP_VULKAN_IMPLICIT_LAYERS=1` or by setting `VK_LOADER_LAYERS_DISABLE` yourself
- **Linux**: Vulkan, limited Wayland support, overlay uses GTK layer shell (disable with `BLURT_NO_GTK_LAYER_SHELL=1`)
- **All platforms**: `BLURT_DISABLE_UPDATER=1` force-disables the self-updater at runtime without touching the persisted setting

## Troubleshooting

See [BUILD.md](BUILD.md) for build problems, and the [Troubleshooting section of the README](README.md#troubleshooting) for runtime problems.

**Commits:** use conventional commit prefixes (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`); focus the message on _why_.
