#!/usr/bin/env bash
# Install Blurt on macOS (ready-made installer or from source) or Linux (from
# source), or set this checkout up for development. Written for both people and AI coding agents (see AGENTS.md):
# it never asks questions itself, so the agent asks the person in chat and
# then runs the matching step.
#
#   download          macOS: download the ready-made installer (.dmg) for this Mac
#                     from this repository's latest GitHub release (needs `gh`
#                     signed in). Then run `install`; no build tools needed.
#   check             Report which build prerequisites are present (changes nothing).
#   install-prereqs   Install what `check` reports missing. System packages use
#                     Homebrew (macOS) or apt/dnf/pacman with sudo (Linux).
#   build             Build Blurt from source (15-40 minutes the first time).
#   install           Install Blurt: on macOS the newer of the downloaded .dmg and
#                     your own build, into /Applications; on Linux the .deb/.rpm
#                     package (Debian/Ubuntu, Fedora; uses sudo) or an AppImage in
#                     ~/.local/bin (other Linux).
#   dev               Install JS dependencies and run Blurt in development mode.
#
# Usage: bash scripts/setup/unix.sh <step>
set -euo pipefail

STEP="${1:-check}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
OS="$(uname -s)"
case "$OS" in
  MINGW* | MSYS* | CYGWIN*) echo "On Windows use: powershell -ExecutionPolicy Bypass -File scripts\\setup\\windows.ps1 check" >&2; exit 1 ;;
esac

say() { printf '\033[36m==> %s\033[0m\n' "$*"; }
ok() { printf '\033[32m  [ok]      %s\033[0m\n' "$*"; }
missing() { printf '\033[33m  [missing] %s\033[0m\n' "$*"; }
die() { printf '\033[31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

export PATH="$HOME/.cargo/bin:$HOME/.bun/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

linux_family() {
  if have apt-get; then echo apt
  elif have dnf; then echo dnf
  elif have pacman; then echo pacman
  else echo unknown
  fi
}

APT_PKGS="build-essential clang libclang-dev libevdev-dev libasound2-dev pkg-config libssl-dev libvulkan-dev vulkan-tools glslc spirv-headers glslang-tools libgtk-3-dev libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libgtk-layer-shell0 libgtk-layer-shell-dev patchelf cmake curl git unzip"
DNF_PKGS="alsa-lib-devel pkgconf openssl-devel vulkan-devel glslc clang clang-devel libevdev-devel spirv-headers-devel spirv-tools-devel glslang gtk3-devel webkit2gtk4.1-devel libappindicator-gtk3-devel librsvg2-devel gtk-layer-shell gtk-layer-shell-devel cmake curl git unzip gcc gcc-c++ make"
PACMAN_PKGS="base-devel clang libevdev shaderc spirv-headers glslang alsa-lib pkgconf openssl vulkan-devel gtk3 webkit2gtk-4.1 libappindicator-gtk3 librsvg gtk-layer-shell cmake curl git unzip"

# Prints "name<TAB>present|missing<TAB>description" lines.
status() {
  local s
  if [ "$OS" = Darwin ]; then
    xcode-select -p >/dev/null 2>&1 && s=present || s=missing
    printf 'xcode-clt\t%s\tXcode Command Line Tools (system dialog, ~1 GB)\n' "$s"
    have brew && s=present || s=missing
    printf 'homebrew\t%s\tHomebrew package manager (asks for your Mac password)\n' "$s"
    have cmake && s=present || s=missing
    printf 'cmake\t%s\tCMake via Homebrew (~100 MB)\n' "$s"
  else
    local fam; fam="$(linux_family)"
    s=missing
    case "$fam" in
      apt) dpkg -s libwebkit2gtk-4.1-dev libgtk-layer-shell-dev libasound2-dev glslc cmake clang >/dev/null 2>&1 && s=present ;;
      dnf) rpm -q webkit2gtk4.1-devel gtk-layer-shell-devel alsa-lib-devel glslc cmake clang >/dev/null 2>&1 && s=present ;;
      pacman) pacman -Q webkit2gtk-4.1 gtk-layer-shell alsa-lib shaderc cmake clang >/dev/null 2>&1 && s=present ;;
    esac
    printf 'system-libs\t%s\tBuild tools and GTK/WebKit/Vulkan/ALSA dev packages via %s (sudo, ~1-2 GB)\n' "$s" "$fam"
  fi
  { have cargo && have rustup; } && s=present || s=missing
  printf 'rust\t%s\tRust toolchain via rustup (per user, no admin, ~1.5 GB)\n' "$s"
  have bun && s=present || s=missing
  printf 'bun\t%s\tBun JavaScript runtime (per user, no admin, ~100 MB)\n' "$s"
  have gh && s=present || s=missing
  printf 'gh\t%s\tGitHub CLI (optional; for cloning this private repo)\n' "$s"
}

missing_required() {
  status | awk -F'\t' '$2=="missing" && $1!="gh" {print $1}' | paste -sd, -
}

need_sudo_note() {
  if ! sudo -n true 2>/dev/null; then
    echo "This step needs sudo. If you cannot enter a password here, run this in your own terminal:"
    echo "  $*"
  fi
}

repo_slug() {
  local url
  url="$(git -C "$ROOT" remote get-url origin 2>/dev/null || true)"
  url="${url%.git}"
  case "$url" in
    *github.com[:/]*) echo "${url##*github.com[:/]}" ;;
    *) die "Could not tell which GitHub repository to use (no github.com origin remote)." ;;
  esac
}

case "$STEP" in
  download)
    [ "$OS" = Darwin ] || die "There is no ready-made Linux installer. Use: check, install-prereqs, build, install."
    have gh || die "The GitHub CLI is missing. Install it with: brew install gh   then sign in with: gh auth login"
    gh auth status >/dev/null 2>&1 || die "The GitHub CLI is not signed in. The person must run this themselves: gh auth login"
    case "$(uname -m)" in arm64) pat='*_aarch64.dmg' ;; *) pat='*_x64.dmg' ;; esac
    slug="$(repo_slug)"
    say "Downloading the latest macOS installer ($pat) from $slug"
    mkdir -p "$ROOT/installers"
    gh release download --repo "$slug" --pattern "$pat" --dir "$ROOT/installers" --clobber
    ok "Downloaded $(ls -t "$ROOT"/installers/$pat | head -1)"
    ;;

  check)
    say "Checking build prerequisites ($OS)"
    while IFS=$'\t' read -r name st desc; do
      if [ "$st" = present ]; then ok "$desc"; else missing "$desc"; fi
    done < <(status)
    echo
    echo "MISSING=$(missing_required)"
    ;;

  install-prereqs)
    todo="$(missing_required)"
    [ -z "$todo" ] && { ok "Nothing to install."; exit 0; }
    IFS=, read -r -a items <<<"$todo"
    for item in "${items[@]}"; do
      say "Installing $item"
      case "$item" in
        xcode-clt)
          xcode-select --install || true
          echo "A macOS dialog asks to install the Command Line Tools. Finish it, then run this step again."
          exit 2 ;;
        homebrew)
          /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
          [ -x /opt/homebrew/bin/brew ] && eval "$(/opt/homebrew/bin/brew shellenv)" ;;
        cmake) brew install cmake ;;
        system-libs)
          case "$(linux_family)" in
            apt) need_sudo_note "sudo apt-get update && sudo apt-get install -y $APT_PKGS"
                 sudo apt-get update && sudo apt-get install -y $APT_PKGS ;;
            dnf) need_sudo_note "sudo dnf install -y $DNF_PKGS"
                 sudo dnf install -y $DNF_PKGS ;;
            pacman) need_sudo_note "sudo pacman -S --needed --noconfirm $PACMAN_PKGS"
                 sudo pacman -S --needed --noconfirm $PACMAN_PKGS ;;
            *) die "Unknown Linux distribution. Install the packages listed in BUILD.md, then run check again." ;;
          esac ;;
        rust)
          curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal
          export PATH="$HOME/.cargo/bin:$PATH" ;;
        bun)
          curl -fsSL https://bun.sh/install | bash
          export PATH="$HOME/.bun/bin:$PATH" ;;
      esac
    done
    say "Re-checking"
    left="$(missing_required)"
    [ -n "$left" ] && die "Still missing: $left"
    ok "All prerequisites are installed."
    ;;

  build)
    left="$(missing_required)"
    [ -n "$left" ] && die "Missing prerequisites: $left. Run the install-prereqs step first."
    cd "$ROOT"
    say "Installing JavaScript dependencies"
    bun install --frozen-lockfile
    if [ "$OS" = Darwin ]; then
      bundles=app
    else
      case "$(linux_family)" in apt) bundles=deb ;; dnf) bundles=rpm ;; *) bundles=appimage ;; esac
    fi
    say "Building Blurt ($bundles) - the first build takes 15-40 minutes"
    # CMake 4 rejects some dependencies' old cmake_minimum_required on macOS.
    CMAKE_POLICY_VERSION_MINIMUM=3.5 bun run tauri build --bundles "$bundles"
    ok "Built. Bundles are in src-tauri/target/release/bundle/"
    ;;

  install)
    B="$ROOT/src-tauri/target/release/bundle"
    if [ "$OS" = Darwin ]; then
      app="$B/macos/Blurt.app"
      dmg="$(ls -t "$ROOT"/installers/*.dmg 2>/dev/null | head -1 || true)"
      [ -d "$app" ] || [ -n "$dmg" ] || die "Nothing to install. Run the download step (or build) first."
      # Use the downloaded installer unless your own build is newer.
      if [ -n "$dmg" ] && { [ ! -d "$app" ] || [ "$dmg" -nt "$app" ]; }; then
        mnt="$(mktemp -d)"
        hdiutil attach "$dmg" -nobrowse -readonly -quiet -mountpoint "$mnt"
        app="$mnt/Blurt.app"
      else
        mnt=""
      fi
      dest=/Applications
      [ -w "$dest" ] || { dest="$HOME/Applications"; mkdir -p "$dest"; }
      osascript -e 'quit app "Blurt"' >/dev/null 2>&1 || true
      rm -rf "$dest/Blurt.app"
      cp -R "$app" "$dest/"
      [ -n "$mnt" ] && hdiutil detach "$mnt" -quiet
      # The app is not notarized; clear the download quarantine so it opens.
      xattr -dr com.apple.quarantine "$dest/Blurt.app" 2>/dev/null || true
      ok "Installed to $dest/Blurt.app"
      open "$dest/Blurt.app"
      echo "On first run macOS asks for Microphone and Accessibility access; Blurt needs both."
    else
      case "$(linux_family)" in
        apt) pkg="$(ls -t "$B"/deb/*.deb 2>/dev/null | head -1)"; [ -n "$pkg" ] || die "No .deb found. Run the build step first."
             need_sudo_note "sudo apt-get install -y \"$pkg\""
             sudo apt-get install -y "$pkg" ;;
        dnf) pkg="$(ls -t "$B"/rpm/*.rpm 2>/dev/null | head -1)"; [ -n "$pkg" ] || die "No .rpm found. Run the build step first."
             need_sudo_note "sudo dnf install -y \"$pkg\""
             sudo dnf install -y "$pkg" ;;
        *) pkg="$(ls -t "$B"/appimage/*.AppImage 2>/dev/null | head -1)"; [ -n "$pkg" ] || die "No AppImage found. Run the build step first."
           mkdir -p "$HOME/.local/bin"; cp "$pkg" "$HOME/.local/bin/Blurt.AppImage"; chmod +x "$HOME/.local/bin/Blurt.AppImage"
           ok "Installed to ~/.local/bin/Blurt.AppImage" ;;
      esac
      ok "Blurt is installed. Start it from your app menu (or run: blurt)."
    fi
    ;;

  dev)
    left="$(missing_required)"
    [ -n "$left" ] && die "Missing prerequisites: $left. Run the install-prereqs step first."
    cd "$ROOT"
    bun install
    say "Starting Blurt in development mode (first build: 10-30 minutes)"
    CMAKE_POLICY_VERSION_MINIMUM=3.5 exec bun run tauri dev
    ;;

  *) die "Unknown step '$STEP'. Use: download, check, install-prereqs, build, install, dev" ;;
esac
