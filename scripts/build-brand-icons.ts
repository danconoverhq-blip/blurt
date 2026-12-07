// scripts/build-brand-icons.ts — Regenerate Blurt's app and tray icons.
//
//   bun run build:brand
//
// App icons come from branding/app-icon.svg. Tray icons are drawn here from
// the same B-face outline, once per state and once per colour, then rasterized
// with `tauri icon` (which already ships an SVG renderer) to 64x64 PNGs in
// src-tauri/resources/.

import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "fs";
import { join, resolve } from "path";

const root = resolve(import.meta.dirname, "..");
const tmp = join(root, "branding", ".tmp");
const resources = join(root, "src-tauri", "resources");

// The B-face in a 120x120 box: body outline, then the eye and mouth openings.
const BODY =
  "M34 10H64A28 28 0 0 1 87.75 52.82A32 32 0 0 1 68 110H34A14 14 0 0 1 20 96V24A14 14 0 0 1 34 10Z";
const EYE = "M77 38a13 13 0 1 0-26 0a13 13 0 1 0 26 0Z";
const MOUTH = "M85 80a17 13 0 1 0-34 0a17 13 0 1 0 34 0Z";
const face = (color: string) =>
  `<path fill-rule="evenodd" fill="${color}" d="${BODY}${EYE}${MOUTH}"/>`;

type State = "idle" | "recording" | "transcribing" | "warning";

/** One 64x64 tray icon. The small B sits left when a state mark needs room. */
function traySvg(state: State, color: string): string {
  const small = `<g transform="translate(-6 8) scale(0.4)">${face(color)}</g>`;
  let body: string;
  switch (state) {
    case "idle":
      body = `<g transform="translate(0 0) scale(0.5333)">${face(color)}</g>`;
      break;
    case "recording":
      // Sound leaving the mouth.
      body = `${small}
        <path d="M43 22a14 14 0 0 1 0 20" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M52 13a26 26 0 0 1 0 38" fill="none" stroke="${color}" stroke-width="5.5" stroke-linecap="round"/>`;
      break;
    case "transcribing":
      // Lines of text being written.
      body = `${small}
        <rect x="41" y="17" width="20" height="6" rx="3" fill="${color}"/>
        <rect x="41" y="29" width="20" height="6" rx="3" fill="${color}"/>
        <rect x="41" y="41" width="12" height="6" rx="3" fill="${color}"/>`;
      break;
    case "warning":
      // Badge with an exclamation mark, cut clear of the B behind it.
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
        <mask id="m"><rect width="64" height="64" fill="#fff"/><circle cx="46" cy="46" r="18" fill="#000"/></mask>
        <g mask="url(#m)"><g transform="translate(-4 0) scale(0.5)">${face(color)}</g></g>
        <path fill-rule="evenodd" fill="${color}" d="M60 46a14 14 0 1 0-28 0a14 14 0 1 0 28 0ZM43.5 37h5v11h-5ZM43.5 51h5v5h-5Z"/>
      </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
}

function tauriIcon(input: string, output?: string) {
  const args = ["tauri", "icon", input, ...(output ? ["-o", output] : [])];
  const r = Bun.spawnSync(["bunx", ...args], {
    cwd: root,
    stdio: ["ignore", "ignore", "inherit"],
  });
  if (r.exitCode !== 0) throw new Error(`tauri icon failed for ${input}`);
}

const WHITE = "#FFFFFF"; // on a dark taskbar
const BLACK = "#000000"; // on a light taskbar
const CORAL = "#FF4D6D"; // the "colored" tray theme (Linux)

// File names are the ones src-tauri/src/tray.rs loads.
const TRAY: [string, State, string][] = [
  ["tray_idle", "idle", WHITE],
  ["tray_idle_dark", "idle", BLACK],
  ["tray_recording", "recording", WHITE],
  ["tray_recording_dark", "recording", BLACK],
  ["tray_transcribing", "transcribing", WHITE],
  ["tray_transcribing_dark", "transcribing", BLACK],
  ["tray_idle_warning", "warning", WHITE],
  ["tray_idle_warning_dark", "warning", BLACK],
  ["blurt", "idle", CORAL],
  ["recording", "recording", CORAL],
  ["transcribing", "transcribing", CORAL],
  ["blurt_warning", "warning", CORAL],
];

rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

console.log("App icons from branding/app-icon.svg");
tauriIcon(join(root, "branding", "app-icon.svg"));

for (const [name, state, color] of TRAY) {
  const svg = join(tmp, `${name}.svg`);
  const out = join(tmp, name);
  writeFileSync(svg, traySvg(state, color));
  tauriIcon(svg, out);
  copyFileSync(join(out, "64x64.png"), join(resources, `${name}.png`));
  console.log(`Tray icon ${name}.png`);
}

rmSync(tmp, { recursive: true, force: true });
console.log("Done.");
