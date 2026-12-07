// Blurt's B-face as a one-colour glyph (sidebar icon, file-drop overlay).
const BlurtHand = ({
  width,
  height,
  className = "",
}: {
  width?: number | string;
  height?: number | string;
  className?: string;
}) => (
  <svg
    width={width || 126}
    height={height || 135}
    viewBox="16 6 88 108"
    className={`fill-current ${className}`}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M34 10H64A28 28 0 0 1 87.75 52.82A32 32 0 0 1 68 110H34A14 14 0 0 1 20 96V24A14 14 0 0 1 34 10ZM77 38a13 13 0 1 0-26 0a13 13 0 1 0 26 0ZM85 80a17 13 0 1 0-34 0a17 13 0 1 0 34 0Z"
    />
  </svg>
);

export default BlurtHand;
