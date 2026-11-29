import { useEffect, useRef } from "react";

// Circuit traces from the Nigehbaan console's login page. Traces run in from all four edges of a
// fixed frame scaled to cover the host, and stop short of a keep-out rectangle so they never run
// under the content. Near the pointer they drift towards it and brighten.

type Pt = [number, number];
type Edge = "left" | "right" | "top" | "bottom";
type Rect = { x0: number; x1: number; y0: number; y1: number };

const W = 1440;
const H = 860;

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildTraces(keep: Rect, seed: number): Pt[][] {
  const reach = (edge: Edge, along: number): number => {
    const vertical = edge === "left" || edge === "right";
    const [lo, hi, size] = vertical ? [keep.y0, keep.y1, H] : [keep.x0, keep.x1, W];
    const depth = { left: keep.x0, right: W - keep.x1, top: keep.y0, bottom: H - keep.y1 }[edge];
    if (along < lo) return (along * depth) / lo;
    if (along > hi) return ((size - along) * depth) / (size - hi);
    return depth;
  };

  const rnd = random(seed);
  const traces: Pt[][] = [];
  for (const edge of ["left", "right", "top", "bottom"] as Edge[]) {
    const length = edge === "left" || edge === "right" ? H : W;
    const place = ([a, d]: Pt): Pt =>
      edge === "left" ? [d, a] : edge === "right" ? [W - d, a] : edge === "top" ? [a, d] : [a, H - d];
    let a = 12 + rnd() * 20;
    while (a < length - 12) {
      const lanes = 2 + Math.floor(rnd() * 3);
      const gap = 13 + Math.floor(rnd() * 5);
      const jog = gap * (1 + Math.floor(rnd() * 2)) * (rnd() < 0.5 ? -1 : 1);
      const jog2 = gap * (rnd() < 0.5 ? -1 : 1);
      const bend1 = 30 + rnd() * 120;
      const bend2 = bend1 + Math.abs(jog) + 30 + rnd() * 100;
      const twoJogs = rnd() < 0.5;
      for (let lane = 0; lane < lanes; lane++) {
        const a0 = a + lane * gap;
        const a1 = a0 + jog;
        const a2 = a1 + jog2;
        const limit = Math.min(reach(edge, a0), reach(edge, a1), reach(edge, twoJogs ? a2 : a1)) - 24;
        const depth = Math.min(bend1 + Math.abs(jog) + 30 + rnd() * 220, limit);
        let pts: Pt[];
        if (depth >= bend2 + gap + 20 && twoJogs) {
          pts = [[a0, -10], [a0, bend1], [a1, bend1 + Math.abs(jog)], [a1, bend2], [a2, bend2 + gap], [a2, depth]];
        } else if (depth >= bend1 + Math.abs(jog) + 20) {
          pts = [[a0, -10], [a0, bend1], [a1, bend1 + Math.abs(jog)], [a1, depth]];
        } else if (limit > 40) {
          pts = [[a0, -10], [a0, Math.min(limit, 30 + rnd() * 70)]];
        } else {
          continue;
        }
        traces.push(pts.map(place));
      }
      a += lanes * gap + 3 * gap + 20 + rnd() * 40;
    }
  }
  return traces;
}

const pathOf = (pts: Pt[]) => `M${pts.map((p) => p.join(" ")).join("L")}`;

const REACH = 130;
const PULL = 10;
const SHIMMER = 1.6;
const EASE = 0.12;

function nearest(pts: Pt[], [px, py]: Pt): [number, number, number] {
  let best: [number, number, number] = [pts[0][0], pts[0][1], Infinity];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    const x = ax + t * dx;
    const y = ay + t * dy;
    const d = Math.hypot(px - x, py - y);
    if (d < best[2]) best = [x, y, d];
  }
  return best;
}

const smooth = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));

const HERO_TRACES = buildTraces({ x0: 96, x1: 1344, y0: 110, y1: 760 }, 7);
const BAND_TRACES = buildTraces({ x0: 260, x1: 1180, y0: 200, y1: 660 }, 11);
// Page: traces only along the left and right edges, clear of the content column.
const PAGE_TRACES = buildTraces({ x0: 120, x1: 1320, y0: 0, y1: H }, 23);

type Variant = "hero" | "band" | "page";
const TRACES: Record<Variant, Pt[][]> = { hero: HERO_TRACES, band: BAND_TRACES, page: PAGE_TRACES };

const CircuitBackdrop = ({ variant = "hero" }: { variant?: Variant }) => {
  const traces = TRACES[variant];
  const gradId = `circuit-grad-${variant}`;
  const svgRef = useRef<SVGSVGElement>(null);
  const groups = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    // The page layer sits behind everything, so it listens to the whole document.
    const host = variant === "page" ? document.documentElement : svg?.parentElement;
    if (!svg || !host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const state = traces.map(() => ({ x: 0, y: 0, hot: 0 }));
    let cursor: Pt | null = null;
    let frame = 0;

    const tick = (time: number) => {
      let settling = false;
      traces.forEach((pts, i) => {
        let tx = 0;
        let ty = 0;
        let hot = 0;
        if (cursor) {
          const [nx, ny, d] = nearest(pts, cursor);
          const k = smooth(1 - d / REACH);
          if (k > 0) {
            const shimmer = SHIMMER * k * Math.sin(time / 240 + i * 1.7);
            tx = ((cursor[0] - nx) / Math.max(d, 1)) * PULL * k + shimmer;
            ty = ((cursor[1] - ny) / Math.max(d, 1)) * PULL * k - shimmer * 0.6;
            hot = k;
          }
        }
        const s = state[i];
        s.x += (tx - s.x) * EASE;
        s.y += (ty - s.y) * EASE;
        s.hot += (hot - s.hot) * EASE;
        if (Math.abs(s.x) + Math.abs(s.y) + s.hot > 0.01) settling = true;
        const g = groups.current[i];
        if (g) {
          g.setAttribute("transform", `translate(${s.x.toFixed(2)} ${s.y.toFixed(2)})`);
          g.style.setProperty("--hot", s.hot.toFixed(3));
        }
      });
      frame = cursor || settling ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const m = svg.getScreenCTM();
      if (!m) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      cursor = [p.x, p.y];
      run();
    };
    const onLeave = () => {
      cursor = null;
      run();
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [traces, variant]);

  return (
    <svg
      ref={svgRef}
      className={`circuit pointer-events-none inset-0 h-full w-full ${
        variant === "page" ? "fixed -z-10 opacity-[0.6]" : "absolute"
      }`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2={W} y2={H} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#06b6d4" />
          <stop offset="0.55" stopColor="#6366f1" />
          <stop offset="1" stopColor="#a855f7" />
        </linearGradient>
      </defs>
      {traces.map((pts, i) => {
        const [x, y] = pts[pts.length - 1];
        return (
          <g
            key={i}
            ref={(el) => {
              groups.current[i] = el;
            }}
          >
            <path className="trace" stroke={`url(#${gradId})`} d={pathOf(pts)} />
            <circle className="node" fill={`url(#${gradId})`} cx={x} cy={y} r={3.2} />
            {i % 6 === 0 && (
              <path
                className="pulse"
                d={pathOf(pts)}
                pathLength={1}
                style={{ animationDelay: `-${((i * 0.7) % 5.5).toFixed(1)}s` }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
};

export default CircuitBackdrop;
