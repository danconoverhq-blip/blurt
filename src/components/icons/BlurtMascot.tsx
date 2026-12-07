/**
 * Blurt's mascot, the B-face; the outline and face follow the theme
 * (`mascot-line`). The eye, pupil and mouth are groups so the face can move
 * (journey.css; useLiveFace).
 */
const BlurtMascot = ({ className = "" }: { className?: string }) => {
  return (
    <svg
      viewBox="14 4 92 112"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M34 10H64A28 28 0 0 1 87.75 52.82A32 32 0 0 1 68 110H34A14 14 0 0 1 20 96V24A14 14 0 0 1 34 10Z"
        className="fill-logo-primary stroke-mascot-line"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <g className="m-eye">
        <circle
          cx="64"
          cy="38"
          r="12"
          fill="#fff"
          className="stroke-mascot-line"
          strokeWidth="3"
        />
        <g className="m-pupil">
          <circle cx="66.5" cy="39" r="5.5" className="fill-mascot-line" />
          <circle cx="68.4" cy="36.8" r="1.7" fill="#fff" />
        </g>
      </g>
      <g className="m-mouth">
        <ellipse cx="68" cy="80" rx="15" ry="12" className="fill-mascot-line" />
        <ellipse cx="68" cy="86.2" rx="8.5" ry="4.6" fill="#FF9EB1" />
      </g>
    </svg>
  );
};

export default BlurtMascot;
