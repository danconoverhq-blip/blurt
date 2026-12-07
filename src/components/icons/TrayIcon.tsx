/** The tray icon, drawn the same way as src-tauri/resources/tray_*.png (see scripts/build-brand-icons.ts); uses currentColor like a macOS template image. */
type TrayIconState = "idle" | "recording" | "transcribing";

// The B-face in a 120x120 box: body, then the eye and mouth openings.
const FACE =
  "M34 10H64A28 28 0 0 1 87.75 52.82A32 32 0 0 1 68 110H34A14 14 0 0 1 20 96V24A14 14 0 0 1 34 10ZM77 38a13 13 0 1 0-26 0a13 13 0 1 0 26 0ZM85 80a17 13 0 1 0-34 0a17 13 0 1 0 34 0Z";

const SMALL_FACE = (
  <path fillRule="evenodd" transform="translate(-6 8) scale(0.4)" d={FACE} />
);

const MARKS: Record<TrayIconState, React.ReactNode> = {
  idle: <path fillRule="evenodd" transform="scale(0.5333)" d={FACE} />,
  // Sound leaving the mouth.
  recording: (
    <>
      {SMALL_FACE}
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="5.5"
        strokeLinecap="round"
      >
        <path d="M43 22a14 14 0 0 1 0 20" />
        <path d="M52 13a26 26 0 0 1 0 38" />
      </g>
    </>
  ),
  // Lines of text being written.
  transcribing: (
    <>
      {SMALL_FACE}
      <rect x="41" y="17" width="20" height="6" rx="3" />
      <rect x="41" y="29" width="20" height="6" rx="3" />
      <rect x="41" y="41" width="12" height="6" rx="3" />
    </>
  ),
};

const TrayIcon = ({
  state,
  size,
}: {
  state: TrayIconState;
  size: number | string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    className="fill-current"
    xmlns="http://www.w3.org/2000/svg"
  >
    {MARKS[state]}
  </svg>
);

export default TrayIcon;
