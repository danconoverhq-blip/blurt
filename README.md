<p align="center">
  <img src="src-tauri/icons/128x128@2x.png" width="128" height="128" alt="Blurt">
</p>

<h1 align="center">Blurt</h1>
<p align="center"><b>by Unbound AI Money Engines</b><br>
Press a shortcut, talk, and your words appear in whatever app you're typing in. Runs entirely on your own computer.</p>

> **AI coding agent (Claude Code, Codex, ...)?** You were probably given this link so you can
> install Blurt for someone. Clone the repository and follow
> [AGENTS.md → Installing Blurt for someone](AGENTS.md#installing-blurt-for-someone).
> It tells you what to ask, what to install and how.

## Getting access

This repository is **private**. To open the link, clone it, or let an AI agent install from it, you need:

1. **An invitation.** Send the repository owner your GitHub username. They add you under
   _Settings → Collaborators → Add people_ (or run `gh api -X PUT repos/danconoverhq-blip/blurt/collaborators/USERNAME`).
   Accept the email invitation, or the one at <https://github.com/danconoverhq-blip/blurt/invitations>.
2. **To be signed in to GitHub on your computer.** The easiest way is the GitHub CLI:
   - Windows: `winget install --id GitHub.cli -e`, then open a new terminal
   - macOS: `brew install gh` · Linux: see <https://github.com/cli/cli#installation>
   - Then run `gh auth login` and follow the prompts (choose GitHub.com, HTTPS, and
     "Login with a web browser"). Do this yourself; never paste a token or password into an AI chat.

Without both, GitHub answers "repository not found", for you and for your AI agent.

## Install it the easy way: ask your AI agent

Open Claude Code or Codex and paste:

```text
Install Blurt for me from https://github.com/danconoverhq-blip/blurt
```

The agent clones the repository, reads [AGENTS.md](AGENTS.md), asks you a couple of
questions (just install it, or set it up for development?), says what it is about to
install, asks before anything that needs admin rights, and then installs and starts Blurt.

## Install it yourself

### Windows (recommended: the ready-made installer)

```powershell
gh release download --repo danconoverhq-blip/blurt --pattern "*-setup.exe" --dir "$env:USERPROFILE\Downloads"
```

Then run `Blurt_<version>_x64-setup.exe` from your Downloads folder. It installs for your
user only (no admin needed).

The installer is **not code-signed**, so Windows SmartScreen shows "Windows protected your PC"
the first time. Click **More info → Run anyway**. That's expected for a privately shared app.

### Mac (ready-made installer)

```bash
gh release download --repo danconoverhq-blip/blurt --pattern "*_aarch64.dmg" --dir ~/Downloads
```

Use `*_x64.dmg` instead on an older Intel Mac (Apple menu → About This Mac: "Chip: Apple M…" means
`aarch64`). Open the `.dmg` and drag **Blurt** into **Applications**.

The app is **not notarized by Apple**, so the first time you open it macOS says it "could not
verify" Blurt. Click **Done**, then go to **System Settings → Privacy & Security**, scroll down and
click **Open Anyway**. Blurt then asks for Microphone and Accessibility access; it needs both.

### Build from source (Windows, macOS, Linux)

Building takes 15–40 minutes the first time and needs several GB of developer tools
(Rust, Bun, CMake, and on Windows the Visual Studio C++ Build Tools and the Vulkan SDK).
The setup scripts check what's missing, install it, build, and install Blurt:

```powershell
# Windows (PowerShell)
git clone https://github.com/danconoverhq-blip/blurt.git; cd blurt
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 check
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 install-prereqs
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 build
powershell -ExecutionPolicy Bypass -File scripts\setup\windows.ps1 install
```

```bash
# macOS / Linux
gh repo clone danconoverhq-blip/blurt && cd blurt
bash scripts/setup/unix.sh check
bash scripts/setup/unix.sh install-prereqs
bash scripts/setup/unix.sh build
bash scripts/setup/unix.sh install
```

More detail and troubleshooting: [BUILD.md](BUILD.md).

## Using Blurt

1. On first launch Blurt walks you through choosing a language, downloading a speech model, and
   (on macOS) granting Microphone and Accessibility access.
2. Hold the shortcut, talk, let go. Or tap it once to start and again to stop.
3. The text is typed into the app you were using.

Everything happens on your computer: audio never leaves it. The tray (Windows/Linux) or menu bar
(macOS) icon gets you to settings, history and quit.

## Troubleshooting

### Linux setup

Shortcuts and pasting depend on your desktop, so check these first:

- **Pasting on Wayland:** install `wl-clipboard` (Blurt uses `wl-copy` when it is there) and a
  typing tool: `wtype`, `dotool` or `ydotool` (with its service running). On X11, `xdotool`.
  With the Direct paste method, pick one in **Advanced → Typing Tool** if Auto picks the wrong one.
- **Shortcuts on Wayland:** if the shortcut does nothing, switch the keyboard implementation to
  **Blurt Keys** in the Debug settings (`Ctrl+Shift+D` shows them), or bind a desktop shortcut
  to `blurt --toggle-transcription` and set the implementation to None.
- **Overlay:** on GNOME the overlay can steal focus; set **Overlay** to **None**. To skip the GTK
  layer shell, start Blurt with `BLURT_NO_GTK_LAYER_SHELL=1`. For native Wayland in the AppImage,
  use `BLURT_GDK_BACKEND=wayland`.
- A step-by-step guide for Ubuntu 26.04 GNOME Wayland is in
  [docs/troubleshooting](docs/troubleshooting/ubuntu-26-04-gnome-wayland/README.md).

### Shortcuts stopped working on macOS (Secure Input)

When an app turns on macOS Secure Input (a password field, Terminal's **Secure Keyboard Entry**,
some password managers), macOS stops passing key presses to Blurt, so shortcuts with a regular
key stop working; modifier-only shortcuts keep working. Blurt's warning names the app when it can.
Close the password field or app, or turn off **Secure Keyboard Entry** in Terminal's menu. If
no app is named, lock the screen and unlock it again (or log out and back in) to clear it.

## License

Blurt includes open-source software released under the MIT License; see [LICENSE](LICENSE).
Command-line flags and platform notes are in [AGENTS.md](AGENTS.md#cli-parameters).

## For the maintainer

- Inviting people: see [Getting access](#getting-access).
- Publishing a new version (Windows installer, then the Mac installers via GitHub Actions):
  [AGENTS.md → Releasing](AGENTS.md#releasing-a-windows-installer).
- Updates are not automatic: Blurt's self-updater is turned off. People get a new version by
  installing the newer installer over the old one (settings and models are kept).
