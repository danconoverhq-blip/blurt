import React from "react";

// Left %, top %, white (else warm), twinkle delay in seconds.
const STARS: [number, number, boolean, number][] = [
  [11, 21, false, 0],
  [83, 12, true, 1.3],
  [64, 31, true, 2.6],
  [27, 78, true, 0.8],
  [91, 58, false, 2.1],
  [46, 9, true, 3.2],
];

/**
 * The night sky behind the startup journey and the app: two soft lights that
 * drift to a new place for each `step` (journey.css), and a few stars in the
 * dark theme. Purely decorative.
 */
export const Sky: React.FC<{ step: string }> = ({ step }) => (
  <div className="sky" data-step={step} aria-hidden="true">
    <span className="sky-glow is-coral" />
    <span className="sky-glow is-violet" />
    {STARS.map(([left, top, white, delay]) => (
      <i
        key={`${left}-${top}`}
        className={`sky-star ${white ? "is-white" : ""}`}
        style={{
          left: `${left}%`,
          top: `${top}%`,
          animationDelay: `${delay}s`,
        }}
      />
    ))}
  </div>
);
