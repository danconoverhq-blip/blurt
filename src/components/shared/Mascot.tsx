import React, { useRef, useState } from "react";
import BlurtMascot from "../icons/BlurtMascot";
import { useLiveFace } from "./useLiveFace";

interface MascotProps {
  /** Height in px. */
  size: number;
  /** Wiggle hello once on arrival, or hop (re-key it to play again). */
  animation?: "wave" | "hop" | null;
  /** Its mouth moves: it's listening, or saying something. */
  talking?: boolean;
  /** Where the journey's travelling B lands (JourneyStage). */
  anchor?: "handoff";
}

/**
 * The B alone at an exact height, for lockups (the sidebar's wordmark). It
 * watches the pointer and blinks like the big one, and hops when clicked.
 */
export const MascotMark: React.FC<{ height: number; className?: string }> = ({
  height,
  className = "",
}) => {
  const root = useRef<HTMLSpanElement>(null);
  const [hops, setHops] = useState(0);
  useLiveFace(root);
  return (
    <span
      ref={root}
      aria-hidden="true"
      onClick={() => setHops((n) => n + 1)}
      style={{ height, width: (height * 46) / 56 }}
      className={`block flex-none rotate-[-8deg] cursor-pointer select-none ${className}`}
    >
      <span key={hops} className={`block h-full ${hops ? "m-hop" : ""}`}>
        <BlurtMascot className="block h-full w-full overflow-visible" />
      </span>
    </span>
  );
};

// The design's 357×400 image box, kept so sizes and the wave's pivot match it.
const BOX_ASPECT = 357 / 400;

/** Blurt's B-face mascot: it watches the pointer, blinks, and can talk. */
export const Mascot: React.FC<MascotProps> = ({
  size,
  animation = null,
  talking = false,
  anchor,
}) => {
  const root = useRef<HTMLSpanElement>(null);
  useLiveFace(root);
  return (
    <span
      ref={root}
      style={{ width: size * BOX_ASPECT, height: size }}
      className={`relative block origin-[50%_90%] rotate-[-8deg] select-none ${animation === "wave" ? "animate-wave" : ""} ${talking ? "is-talking" : ""}`}
    >
      <span
        data-mascot-anchor={anchor}
        className="absolute start-[12.6%] top-[7.25%] block h-[85.25%]"
      >
        <span className={`block h-full ${animation === "hop" ? "m-hop" : ""}`}>
          <BlurtMascot className="block h-full w-auto" />
        </span>
      </span>
    </span>
  );
};
