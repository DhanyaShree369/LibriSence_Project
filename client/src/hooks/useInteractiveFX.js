import { useEffect } from "react";

// One global listener that powers three effects:
//  1. A soft glow that follows the cursor across the whole page (CSS vars --cx / --cy).
//  2. A spotlight inside any element with class "fx" (CSS vars --mx / --my).
//  3. 3D tilt for any "fx" element that has a data-tilt="degrees" attribute (CSS vars --rx / --ry).
export default function useInteractiveFX() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const root = document.documentElement;
        root.style.setProperty("--cx", `${e.clientX}px`);
        root.style.setProperty("--cy", `${e.clientY}px`);
        const el = e.target.closest?.(".fx");
        if (!el) return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        if (el.dataset.tilt !== undefined) {
          const max = Number(el.dataset.tilt) || 8;
          el.style.setProperty("--rx", `${(y / r.height - 0.5) * -max}deg`);
          el.style.setProperty("--ry", `${(x / r.width - 0.5) * max}deg`);
        }
      });
    };

    const onOut = (e) => {
      const el = e.target.closest?.(".fx");
      if (el && !el.contains(e.relatedTarget)) {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      }
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerout", onOut);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);
}
