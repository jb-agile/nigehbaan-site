import { useEffect, useState } from "react";
import { useReducedMotion, type Variants } from "framer-motion";

export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** True on wide screens with a fine pointer, where the 3D scenes have room to play. */
export function useDesktop3D(): boolean {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return wide && !reduce;
}

/** Parent/child variants for staggered lists. */
export const stagger: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
export const rise: Variants = {
  hidden: { opacity: 0, y: 28, rotateX: 12 },
  shown: { opacity: 1, y: 0, rotateX: 0, transition: { duration: 0.8, ease: EASE_OUT } },
};

