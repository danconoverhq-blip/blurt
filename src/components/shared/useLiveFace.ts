import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/utils/motion";

// The eye's centre in the mascot's viewBox (14 4 92 112), as fractions.
const EYE_X = (64 - 14) / 92;
const EYE_Y = (38 - 4) / 112;
/** How far the pupil can look, in the drawing's units. */
const LOOK = 3.6;

/**
 * Brings a drawn B-face (BlurtMascot, anywhere under `root`) to life: its
 * pupil follows the pointer and it blinks now and then. Still under reduced
 * motion.
 */
export const useLiveFace = (
  root: RefObject<HTMLElement | null>,
  enabled = true,
) => {
  useEffect(() => {
    const el = root.current;
    if (!el || !enabled || prefersReducedMotion()) return;
    const svg = el.querySelector("svg");
    const pupil = el.querySelector<SVGGElement>(".m-pupil");
    if (!svg || !pupil) return;

    let frame = 0;
    let at: { x: number; y: number } | null = null;
    const look = () => {
      frame = 0;
      if (!at) return;
      const box = svg.getBoundingClientRect();
      if (!box.width) return;
      const dx = at.x - (box.left + box.width * EYE_X);
      const dy = at.y - (box.top + box.height * EYE_Y);
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(LOOK, far / 40);
      pupil.style.transform = `translate(${((dx / far) * reach).toFixed(2)}px, ${((dy / far) * reach).toFixed(2)}px)`;
    };
    const onMove = (ev: PointerEvent) => {
      at = { x: ev.clientX, y: ev.clientY };
      if (!frame) frame = requestAnimationFrame(look);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let blink: ReturnType<typeof setTimeout>;
    let open: ReturnType<typeof setTimeout>;
    const schedule = () => {
      blink = setTimeout(
        () => {
          el.classList.add("is-blinking");
          open = setTimeout(() => el.classList.remove("is-blinking"), 190);
          schedule();
        },
        2200 + Math.random() * 3200,
      );
    };
    schedule();

    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) cancelAnimationFrame(frame);
      clearTimeout(blink);
      clearTimeout(open);
      el.classList.remove("is-blinking");
      pupil.style.transform = "";
    };
  }, [root, enabled]);
};
