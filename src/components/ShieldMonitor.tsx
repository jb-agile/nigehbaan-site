import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

// The hero's live monitor, one instrument in one card. The Nigehbaan shield's radar sweeps;
// each finding sits at a fixed bearing and range, and when the sweep's leading edge crosses it:
//   1. the blip flares on the radar and its host is tagged beside it,
//   2. a beam in the finding's severity colour draws from the blip down to the log,
//   3. the finding lands at the top of the log, flashing the same colour.
// One animation loop drives the sweep and the hits, so the three stay in step.

const BORDER =
  "M512 92 C 620 140, 740 186, 862 205 L 860 420 C 850 640, 724 822, 512 940 C 300 822, 174 640, 164 420 L 162 205 C 284 186, 404 140, 512 92 Z";
const INNER = "translate(512 520) scale(0.875) translate(-512 -520)";
const RADAR = { cx: 512, cy: 520, r: 258 };
const PERIOD = 9000; // one sweep, ms
const LEAD = 90; // the sweep's bright edge sits 90° clockwise from its gradient start
const FADE = 3.2; // seconds a blip stays visible after a hit
const TRAVEL = 0.65; // seconds for the light to reach the log
const VISIBLE = 4;
const ROW = 66;

type Sev = "Critical" | "High" | "Medium" | "Gap";
type Finding = { bearing: number; range: number; title: string; host: string; ref?: string; ctl: string; sev: Sev };

// Illustrative findings across vulnerabilities, detections and evidence gaps.
const FINDINGS: Finding[] = [
  { bearing: 38, range: 0.62, title: "Unpatched package", host: "srv-db-01", ctl: "Vulnerability management", sev: "Critical" },
  { bearing: 98, range: 0.46, title: "Repeated failed logins", host: "vpn-gw-01", ref: "T1110", ctl: "Access monitoring", sev: "High" },
  { bearing: 158, range: 0.74, title: "Weak TLS configuration", host: "fw-edge-02", ctl: "Secure configuration", sev: "Medium" },
  { bearing: 214, range: 0.56, title: "Log source silent", host: "sw-core-01", ctl: "Centralised logging", sev: "Gap" },
  { bearing: 272, range: 0.7, title: "Account used outside hours", host: "dc-01", ref: "T1078", ctl: "Privileged access", sev: "Medium" },
  { bearing: 326, range: 0.4, title: "Remote service session", host: "srv-app-02", ref: "T1021", ctl: "Lateral movement", sev: "High" },
];

const SEV: Record<Sev, { tone: string; color: string }> = {
  Critical: { tone: "tone-critical", color: "#c8373d" },
  High: { tone: "tone-serious", color: "#d0662e" },
  Medium: { tone: "tone-warning", color: "#9a6a00" },
  Gap: { tone: "tone-critical", color: "#c8373d" },
};

const point = (f: Finding): [number, number] => {
  const a = (f.bearing * Math.PI) / 180;
  return [RADAR.cx + Math.sin(a) * f.range * RADAR.r, RADAR.cy - Math.cos(a) * f.range * RADAR.r];
};

/** A clock that starts at 09:41:00 and advances in real seconds, in the console's format. */
const clock = (ms: number) => {
  const s = 9 * 3600 + 41 * 60 + Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(((s % 60) + 60) % 60)}`;
};

type Entry = { key: number; f: Finding; time: string; fresh: boolean };
type Beam = { key: number; d: string; color: string; tag: { x: number; y: number; text: string; flip: boolean } };

const seed: Entry[] = [FINDINGS[5], FINDINGS[4], FINDINGS[3], FINDINGS[2]].map((f, i) => ({
  key: -1 - i,
  f,
  time: clock(-(i + 1) * 1500),
  fresh: false,
}));

const Trace = ({ delay, grad, inner = false }: { delay: string; grad: string; inner?: boolean }) => (
  <g transform={inner ? INNER : undefined} className={inner ? "shield-trace-reverse" : undefined}>
    <path className="shield-trace shield-trace-glow" style={{ animationDelay: delay }} d={BORDER} pathLength={1} stroke={`url(#${grad})`} />
    <path className="shield-trace shield-trace-core" style={{ animationDelay: delay }} d={BORDER} pathLength={1} stroke="#f3d9a4" />
  </g>
);

const ShieldMonitor = () => {
  const reduce = useReducedMotion();
  const uid = useId().replace(/:/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const card = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLUListElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const blips = useRef<(SVGCircleElement | null)[]>([]);
  const rings = useRef<(SVGCircleElement | null)[]>([]);
  const [feed, setFeed] = useState<Entry[]>(seed);
  const [beam, setBeam] = useState<Beam | null>(null);

  useEffect(() => {
    if (reduce) return;
    const start = performance.now();
    const hitAt: number[] = FINDINGS.map(() => -Infinity);
    const timers: number[] = [];
    let prevLead = LEAD;
    let key = 0;
    let raf = 0;

    const hit = (i: number, now: number) => {
      hitAt[i] = now;
      const f = FINDINGS[i];
      const c = card.current?.getBoundingClientRect();
      const b = blips.current[i]?.getBoundingClientRect();
      const l = log.current?.getBoundingClientRect();
      const k = key++;
      if (c && b && l) {
        const bx = b.left + b.width / 2 - c.left;
        const by = b.top + b.height / 2 - c.top;
        const tx = l.left - c.left + 19;
        const ty = l.top - c.top + ROW / 2;
        const my = (by + ty) / 2;
        setBeam({
          key: k,
          d: `M${bx} ${by} C ${bx} ${my}, ${tx} ${my}, ${tx} ${ty}`,
          color: SEV[f.sev].color,
          tag: { x: bx, y: by, text: f.host, flip: bx > c.width / 2 },
        });
      }
      const time = clock(now - start);
      timers.push(
        window.setTimeout(() => {
          setFeed((list) => [{ key: k, f, time, fresh: true }, ...list].slice(0, VISIBLE));
        }, TRAVEL * 1000),
      );
    };

    const tick = (now: number) => {
      const angle = (((now - start) / PERIOD) * 360) % 360;
      const lead = (angle + LEAD) % 360;
      if (sweep.current) sweep.current.style.transform = `rotate(${angle}deg)`;

      FINDINGS.forEach((f, i) => {
        const crossed = prevLead <= lead ? f.bearing > prevLead && f.bearing <= lead : f.bearing > prevLead || f.bearing <= lead;
        if (crossed) hit(i, now);
        const age = (now - hitAt[i]) / 1000;
        const blip = blips.current[i];
        const ring = rings.current[i];
        if (blip) blip.style.opacity = String(Math.max(0, 1 - age / FADE));
        if (ring) {
          const k = Math.min(1, age / 0.9);
          ring.setAttribute("r", String(12 + k * 40));
          ring.style.opacity = String(Math.max(0, 1 - k));
        }
      });
      prevLead = lead;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [reduce]);

  return (
    <div>
      <div
        ref={card}
        className="relative overflow-hidden rounded-3xl border border-fg/[0.16] bg-[linear-gradient(180deg,#fbf7ef,#efe6d4)] shadow-[inset_0_1px_0_rgba(13,51,38,0.08),0_40px_90px_-40px_rgba(70,52,22,0.28),0_0_60px_-20px_rgba(13,92,67,0.35)]"
      >
        {/* Radar */}
        <div className="relative mx-auto mt-2 aspect-square w-full max-w-[250px] py-1">
          <div
            aria-hidden="true"
            className="breathe absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(176,138,78,0.3),rgba(13,92,67,0.08)_45%,transparent_70%)] blur-2xl"
          />
          <svg
            role="img"
            aria-label="The Nigehbaan shield, its radar sweeping the network for findings."
            viewBox="0 0 1024 1024"
            className="relative h-full w-full"
          >
            <path d={BORDER} fill="#0d3326" />
            <path d={BORDER} transform={INNER} fill="none" stroke="#b08a4e" strokeOpacity="0.55" strokeWidth="6" />
            {[86, 172, 258].map((r) => (
              <circle key={r} cx={RADAR.cx} cy={RADAR.cy} r={r} fill="none" stroke="#f3ecdf" strokeOpacity="0.14" strokeWidth="3" />
            ))}
            <g fill="none" stroke="#e6c98d" strokeOpacity="0.35" strokeWidth="4">
              <rect x={RADAR.cx - 70} y={RADAR.cy - 70} width="140" height="140" />
              <rect x={RADAR.cx - 70} y={RADAR.cy - 70} width="140" height="140" transform={`rotate(45 ${RADAR.cx} ${RADAR.cy})`} />
            </g>
            <path
              d="M452 590 V450 L572 590 V450"
              fill="none"
              stroke="#e6c98d"
              strokeWidth="30"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg aria-hidden="true" viewBox="0 0 1024 1024" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id={id("trace")} x1="160" y1="90" x2="860" y2="940" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#5c9c82" />
                <stop offset="0.5" stopColor="#0d5c43" />
                <stop offset="1" stopColor="#b08a4e" />
              </linearGradient>
              <clipPath id={id("radar")}>
                <circle cx={RADAR.cx} cy={RADAR.cy} r={RADAR.r} />
              </clipPath>
            </defs>

            <g clipPath={`url(#${id("radar")})`} style={{ mixBlendMode: "screen" }}>
              <foreignObject x={RADAR.cx - RADAR.r} y={RADAR.cy - RADAR.r} width={RADAR.r * 2} height={RADAR.r * 2}>
                <div
                  ref={sweep}
                  className="h-full w-full rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(230,201,141,0.04)_20deg,rgba(230,201,141,0.28)_84deg,rgba(243,220,170,0.75)_90deg,transparent_90.5deg)]"
                />
              </foreignObject>
            </g>

            <path className="shield-outline" d={BORDER} stroke={`url(#${id("trace")})`} />
            <Trace delay="0s" grad={id("trace")} />
            <Trace delay="-2.75s" grad={id("trace")} />
            <Trace delay="-1.2s" grad={id("trace")} inner />

            {FINDINGS.map((f, i) => {
              const [x, y] = point(f);
              const { color } = SEV[f.sev];
              return (
                <g key={f.title}>
                  <circle
                    ref={(el) => {
                      rings.current[i] = el;
                    }}
                    cx={x}
                    cy={y}
                    r={12}
                    fill="none"
                    stroke={color}
                    strokeWidth="5"
                    style={{ opacity: 0 }}
                  />
                  <circle
                    ref={(el) => {
                      blips.current[i] = el;
                    }}
                    cx={x}
                    cy={y}
                    r={16}
                    fill={color}
                    stroke="#fff"
                    strokeWidth="4"
                    style={{ opacity: reduce ? 1 : 0, filter: `drop-shadow(0 0 12px ${color})` }}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        {/* Findings log */}
        <div className="border-t border-fg/[0.12]">
          <ul ref={log} className="relative divide-y divide-fg/[0.08] overflow-hidden" style={{ height: ROW * VISIBLE }} aria-live="off">
            <AnimatePresence initial={false} mode="popLayout">
              {feed.map(({ key, f, time, fresh }) => (
                <motion.li
                  key={key}
                  layout={!reduce}
                  initial={reduce || !fresh ? false : { opacity: 0, y: -12, backgroundColor: `${SEV[f.sev].color}1f` }}
                  animate={{ opacity: 1, y: 0, backgroundColor: `${SEV[f.sev].color}00` }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1], backgroundColor: { duration: 1.8 } }}
                  className="flex items-center gap-3 px-4"
                  style={{ height: ROW }}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ background: SEV[f.sev].color, boxShadow: `0 0 8px ${SEV[f.sev].color}` }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-medium text-ink">{f.title}</p>
                    <p className="mono truncate text-[12px] text-ink-secondary">
                      {time} · {f.ref ? `${f.ref} · ` : ""}
                      {f.host}
                    </p>
                    <p className="truncate text-[12px] text-[#0d5c43]">→ {f.ctl}</p>
                  </div>
                  <span className={`badge ${SEV[f.sev].tone} shrink-0`}>{f.sev}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </div>

        {/* A soft comet glides from the blip to the log: a short glowing light, no hard line. */}
        <AnimatePresence>
          {beam && (
            <motion.svg
              key={beam.key}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              initial={{ opacity: 1 }}
              animate={{ opacity: [1, 1, 0] }}
              transition={{ duration: TRAVEL + 0.35, times: [0, 0.8, 1] }}
            >
              <motion.path
                d={beam.d}
                fill="none"
                stroke={beam.color}
                strokeWidth={1}
                strokeDasharray="1 6"
                strokeLinecap="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.35, 0] }}
                transition={{ duration: TRAVEL + 0.35 }}
              />
              <motion.path
                d={beam.d}
                pathLength={1}
                fill="none"
                stroke={beam.color}
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray="0.2 1.3"
                initial={{ strokeDashoffset: 0.2 }}
                animate={{ strokeDashoffset: -1 }}
                transition={{ duration: TRAVEL, ease: [0.45, 0, 0.25, 1] }}
                style={{ filter: "blur(7px)", opacity: 0.55 }}
              />
              <motion.path
                d={beam.d}
                pathLength={1}
                fill="none"
                stroke={beam.color}
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeDasharray="0.1 1.3"
                initial={{ strokeDashoffset: 0.1 }}
                animate={{ strokeDashoffset: -1 }}
                transition={{ duration: TRAVEL, ease: [0.45, 0, 0.25, 1] }}
                style={{ opacity: 0.7, filter: "blur(0.6px)" }}
              />
            </motion.svg>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {beam && (
            <motion.span
              key={`tag-${beam.key}`}
              aria-hidden="true"
              className="mono pointer-events-none absolute flex items-center gap-1.5 whitespace-nowrap rounded-full border border-fg/[0.1] bg-[rgba(251,247,239,0.85)] px-2 py-[3px] text-[10.5px] text-ink-body shadow-[0_6px_18px_-6px_rgba(70,52,22,0.25)] backdrop-blur-md"
              style={{
                left: beam.tag.flip ? beam.tag.x - 12 : beam.tag.x + 12,
                top: beam.tag.y - 24,
                x: beam.tag.flip ? "-100%" : 0,
              }}
              initial={{ opacity: 0, y: 6, scale: 0.94, filter: "blur(4px)" }}
              animate={{ opacity: [0, 0.95, 0.95, 0], y: [6, 0, 0, -4], scale: [0.94, 1, 1, 1], filter: ["blur(4px)", "blur(0px)", "blur(0px)", "blur(3px)"] }}
              transition={{ duration: 1.9, times: [0, 0.18, 0.72, 1], ease: "easeInOut" }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: beam.color, boxShadow: `0 0 6px ${beam.color}` }} />
              {beam.tag.text}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <p className="mt-2.5 text-center text-[12.5px] text-ink-secondary">Illustrative findings</p>
    </div>
  );
};

export default ShieldMonitor;
