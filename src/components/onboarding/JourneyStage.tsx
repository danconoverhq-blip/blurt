import React, {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import BlurtMascot from "../icons/BlurtMascot";
import BlurtTextLogo from "../icons/BlurtTextLogo";
import { Sky } from "../shared/Sky";
import { useLiveFace } from "../shared/useLiveFace";
import { APP_NAME, BRAND_BYLINE } from "@/lib/constants/brand";
import type { OnboardingStep } from "./onboardingStore";

/** What a screen needs to know about the journey it's part of. */
interface Journey {
  /** Inside the flow: the stage draws the sky and the travelling B. */
  staged: boolean;
  /** Which way the last move went, so screens arrive from that side. */
  dir: "forward" | "back";
  /** The screen is on its way out. */
  leaving: boolean;
}

export const JourneyContext = createContext<Journey>({
  staged: false,
  dir: "forward",
  leaving: false,
});
export const useJourney = () => useContext(JourneyContext);

// The travelling B's own box (journey.css); anchors scale it.
const BOX = { width: 46, height: 56 };
/** The glide to a new anchor, and the shorter view-transition one. */
const GLIDE_MS = 880;
const CARRIED_MS = 620;

type Beat = "face" | "name" | "byline";

/** The opening: the B pops in and says its name, then the byline. */
const Opening: React.FC<{
  beat: Beat;
  leaving: boolean;
  onSkip: () => void;
}> = ({ beat, leaving, onSkip }) => (
  <div
    className="opening"
    data-beat={beat}
    data-leaving={leaving || undefined}
    role="img"
    aria-label={`${APP_NAME} ${BRAND_BYLINE}`}
    onClick={onSkip}
  >
    <div className="opening-lock">
      <span className="opening-anchor" data-mascot-anchor="" />
      <BlurtTextLogo mark={false} width={207} className="opening-lurt" />
    </div>
    <p className="opening-by">{BRAND_BYLINE}</p>
  </div>
);

interface JourneyStageProps {
  step: OnboardingStep;
  /** Play the opening moment before the first screen. */
  opening: boolean;
  onOpened: () => void;
  /** Bump to make the B hop (something good just happened). */
  cheer: number;
}

/**
 * The part of the journey that stays while screens come and go: the sky, and
 * one B-face that travels to wherever the current screen wants it (an element
 * with `data-mascot-anchor`). On Try it the B that lives on the note's corner
 * takes over once this one arrives (`data-mascot-anchor="handoff"`).
 */
export const JourneyStage: React.FC<JourneyStageProps> = ({
  step,
  opening,
  onOpened,
  cheer,
}) => {
  const mascot = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const [shown, setShown] = useState(false);
  const [hops, setHops] = useState(0);
  useLiveFace(mascot);

  /* ---------- the opening's beats ---------- */

  const [beat, setBeat] = useState<Beat>("face");
  const [closing, setClosing] = useState(false);
  const opened = useRef(onOpened);
  opened.current = onOpened;
  useEffect(() => {
    if (!opening) return;
    setBeat("face");
    setClosing(false);
    const timers = [
      setTimeout(() => setBeat("name"), 700),
      setTimeout(() => setBeat("byline"), 1300),
      setTimeout(() => setClosing(true), 2280),
      setTimeout(() => opened.current(), 2500),
    ];
    // Any key skips it.
    const onKey = () => opened.current();
    window.addEventListener("keydown", onKey);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
    };
  }, [opening]);

  /* ---------- the B, moved to the current screen's anchor ---------- */

  // Try it and All set are one screen: the B there is Try it's own.
  const scene = opening ? "intro" : step === "done" ? "try" : step;
  useLayoutEffect(() => {
    const node = mascot.current;
    if (!node) return;
    const html = document.documentElement;
    const place = () => {
      const anchor = document.querySelector<HTMLElement>(
        "[data-mascot-anchor]",
      );
      const box = anchor?.getBoundingClientRect();
      const height = anchor?.offsetHeight || box?.height;
      if (!anchor || !box || !height) return null;
      const scale = height / BOX.height;
      const x = box.left + box.width / 2 - (BOX.width * scale) / 2;
      const y = box.top + box.height / 2 - (BOX.height * scale) / 2;
      node.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      return anchor;
    };

    const anchor = place();
    const first = !placed.current;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let frame = 0;
    if (!anchor) setShown(false);
    else {
      placed.current = true;
      const handoff = anchor.dataset.mascotAnchor === "handoff";
      if (handoff && first) setShown(false);
      else if (handoff) {
        // Travel there, then swap for the one that lives there.
        setShown(true);
        html.dataset.mascot = "travelling";
        timers.push(
          setTimeout(
            () => {
              delete html.dataset.mascot;
              setShown(false);
            },
            html.dataset.sflow ? CARRIED_MS : GLIDE_MS,
          ),
        );
      } else setShown(true);
      // It appears where it belongs; only later moves glide.
      if (first)
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() =>
            node.setAttribute("data-glides", ""),
          );
        });
      // Again once the screen's own arrival has settled.
      timers.push(setTimeout(place, 700));
    }
    window.addEventListener("resize", place);
    return () => {
      timers.forEach(clearTimeout);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      delete html.dataset.mascot;
    };
  }, [scene]);

  // A hop for good news, and for a click.
  useEffect(() => {
    if (cheer) setHops((n) => n + 1);
  }, [cheer]);

  return (
    <>
      <Sky step={scene} />
      {opening && (
        <Opening
          beat={beat}
          leaving={closing}
          onSkip={() => opened.current()}
        />
      )}
      <div
        ref={mascot}
        className={`journey-mascot ${opening && beat !== "byline" ? "is-talking" : ""}`}
        data-shown={shown || undefined}
        aria-hidden="true"
        onClick={() => setHops((n) => n + 1)}
      >
        <span className="journey-tilt">
          <span
            key={hops}
            className={`journey-anim ${hops ? "m-hop" : opening ? "m-pop" : ""}`}
          >
            <BlurtMascot />
          </span>
        </span>
      </div>
    </>
  );
};
