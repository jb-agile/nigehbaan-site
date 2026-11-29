import { useRef, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

// Shared motion building blocks: scroll reveals, pointer-driven 3D tilt, and a desktop check
// for the heavier scroll-linked 3D scenes. Every effect switches off under reduced motion.


/** Rises into place, tipping back from a slight 3D tilt, the first time it scrolls into view. */
export const Reveal = ({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -6% 0px" }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
      style={{ transformPerspective: 1200, transformOrigin: "50% 0%" }}
    >
      {children}
    </motion.div>
  );
};

/** A surface that tilts towards the pointer in 3D, with a soft light following it. */
export const TiltCard = ({
  children,
  className = "",
  max = 7,
  glow = "rgba(57,135,229,0.16)",
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  glow?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const spring = { stiffness: 180, damping: 18, mass: 0.6 };
  const rx = useSpring(0, spring);
  const ry = useSpring(0, spring);
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const light = useMotionValue(0);
  const lightOpacity = useSpring(light, { stiffness: 200, damping: 30 });
  const background = useMotionTemplate`radial-gradient(520px circle at ${mx}% ${my}%, ${glow}, transparent 60%)`;

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * 2 * max);
    rx.set(-(py - 0.5) * 2 * max);
    mx.set(px * 100);
    my.set(py * 100);
    light.set(1);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
    light.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={`relative will-change-transform ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{ background, opacity: lightOpacity }}
      />
      {children}
    </motion.div>
  );
};

/**
 * A card whose border and surface catch a light that follows the pointer, plus an optional
 * gentle 3D tilt. The border light uses a masked 1px ring so it traces the card's edge.
 */
export const SpotlightCard = ({
  children,
  className = "",
  tilt = 0,
}: {
  children: ReactNode;
  className?: string;
  tilt?: number;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const rx = useSpring(0, { stiffness: 160, damping: 20 });
  const ry = useSpring(0, { stiffness: 160, damping: 20 });
  const ring = useMotionTemplate`radial-gradient(360px circle at ${x}px ${y}px, rgba(129,140,248,0.75), rgba(34,211,238,0.35) 35%, transparent 70%)`;
  const fill = useMotionTemplate`radial-gradient(480px circle at ${x}px ${y}px, rgba(129,140,248,0.08), transparent 65%)`;

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
    if (tilt) {
      ry.set(((e.clientX - r.left) / r.width - 0.5) * 2 * tilt);
      rx.set(-((e.clientY - r.top) / r.height - 0.5) * 2 * tilt);
    }
  };
  const onLeave = () => {
    x.set(-400);
    y.set(-400);
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={tilt ? { rotateX: rx, rotateY: ry, transformPerspective: 1100 } : undefined}
      className={`group relative isolate ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit]"
        style={{ background: fill }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-px [mask-composite:exclude] [mask:linear-gradient(#000_0_0)_content-box,linear-gradient(#000_0_0)] [-webkit-mask-composite:xor]"
        style={{ background: ring }}
      />
      {children}
    </motion.div>
  );
};
