import { APP_NAME, BRAND_BYLINE } from "@/lib/constants/brand";

const REST_OF_NAME = (
  <text
    y="238"
    fontSize="290"
    fontWeight="800"
    textLength="490"
    lengthAdjust="spacingAndGlyphs"
    className="logo-primary"
    stroke="var(--color-wordmark-stroke)"
    strokeWidth="10"
    strokeLinejoin="round"
    paintOrder="stroke"
  >
    {APP_NAME.slice(1)}
  </text>
);

// Blurt's wordmark: the B-face stands in for the "B", followed by the rest of
// the name and the "by Unbound AI Money Engines" byline. With `mark={false}`
// it draws only the rest of the name, to sit beside the animated mascot.
const BlurtTextLogo = ({
  width,
  height,
  className,
  mark = true,
}: {
  width?: number;
  height?: number;
  className?: string;
  mark?: boolean;
}) => {
  if (!mark) {
    return (
      <svg
        width={width}
        height={height}
        className={className}
        viewBox="-6 0 506 256"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {REST_OF_NAME}
      </svg>
    );
  }
  return (
    <svg
      width={width}
      height={height}
      className={className}
      viewBox="0 0 930 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${APP_NAME} ${BRAND_BYLINE}`}
    >
      <g transform="translate(89 15) scale(2.03)">
        <path
          d="M34 10H64A28 28 0 0 1 87.75 52.82A32 32 0 0 1 68 110H34A14 14 0 0 1 20 96V24A14 14 0 0 1 34 10Z"
          className="logo-primary"
          stroke="var(--color-wordmark-stroke)"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <circle
          cx="64"
          cy="38"
          r="12"
          fill="#fff"
          stroke="var(--color-wordmark-stroke)"
          strokeWidth="3"
        />
        <circle cx="66.5" cy="39" r="5.5" fill="#3a1620" />
        <ellipse cx="68" cy="80" rx="15" ry="12" fill="#3a1620" />
        <ellipse cx="68" cy="86.2" rx="8.5" ry="4.6" fill="#ff9eb1" />
      </g>
      <g transform="translate(312 0)">{REST_OF_NAME}</g>
      <text
        x="465"
        y="345"
        textAnchor="middle"
        fontSize="66"
        fontWeight="600"
        textLength="900"
        lengthAdjust="spacingAndGlyphs"
        fill="currentColor"
        opacity="0.7"
      >
        {BRAND_BYLINE}
      </text>
    </svg>
  );
};

export default BlurtTextLogo;
