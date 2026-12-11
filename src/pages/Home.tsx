import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import {
  AppWindow,
  BellRing,
  BrickWall,
  Code,
  Crosshair,
  Check,
  CircleCheck,
  Clock,
  Database,
  FileCheck2,
  Folder,
  Inbox,
  Info,
  KeyRound,
  Laptop,
  LayoutDashboard,
  Lock,
  Mail,
  Network,
  ScanSearch,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  SquareTerminal,
  Swords,
  Ticket,
  Unplug,
  Webhook,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CircuitBackdrop from "@/components/CircuitBackdrop";
import ShieldMonitor from "@/components/ShieldMonitor";
import { Reveal, SpotlightCard } from "@/components/motion";
import { EASE_OUT, useDesktop3D } from "@/lib/motion";
import logo from "@/assets/brand/nigehbaan-logo.png";

const CONTACT_URL = "https://jb-agiledev.com/contact";

// ── Content ──────────────────────────────────────────────────────────────────

type Severity = "High" | "Medium";

const detections: { t: string; id: string; what: string; sev: Severity; ctl: string }[] = [
  { t: "09:41:07", id: "T1110", what: "Repeated failed logins on VPN gateway", sev: "High", ctl: "Access monitoring" },
  { t: "09:40:52", id: "T1078", what: "Valid account used outside working hours", sev: "Medium", ctl: "Privileged access" },
  { t: "09:39:15", id: "T1021", what: "Remote service session between servers", sev: "High", ctl: "Lateral movement" },
];

const fanout = [
  { name: "PTA CTDISR 2025", duty: "Logs kept 12 months in Pakistan; real-time critical alerts to the national telecom SOC" },
  { name: "PISF 2026", duty: "SIEM operation and audit under the PKCERT SOC structure" },
  { name: "SBP Cyber Shield", duty: "Monitoring coverage for the maturity assessment" },
  { name: "NCA ECC (Saudi)", duty: "2-12-3: continuous monitoring of event logs, kept for 12 months" },
];

const sources: [string, LucideIcon][] = [
  ["Servers and endpoints", Server],
  ["Firewalls and routers", BrickWall],
  ["Switches and legacy appliances", Network],
  ["Applications and directories", AppWindow],
];
const coreCells: [string, string, LucideIcon][] = [
  ["Collect", "agents, syslog, NetFlow", Inbox],
  ["Detect", "open rules, MITRE ATT&CK", ScanSearch],
  ["Map", "events to regulator controls", Workflow],
  ["Prove", "evidence and gap reports", FileCheck2],
];
const interfaces: [string, LucideIcon][] = [
  ["Dashboards and reports", LayoutDashboard],
  ["API and MCP gateway", Webhook],
  ["Alert dispatch", BellRing],
];

const transfer = [
  ["Source code and build pipeline", "The full repository and the scripts that package and deploy it."],
  ["Deployment and operating runbooks", "Architecture blueprints, upgrade steps and incident procedures."],
  ["Engineer training", "Hands-on handover to your security operations and engineering staff."],
  ["Independence", "The platform keeps running without renewal fees or vendor access."],
];

const well = "rounded-xl border border-line bg-[#0b0d12] px-4 py-3.5 mono text-[13.5px] leading-relaxed text-ink-body";

const builtIn: { t: string; d: string; icon: LucideIcon; label: string; specimen: ReactNode }[] = [
  {
    t: "Any source, with or without agents",
    d: "Lightweight agents on high-value servers and endpoints; firewalls, routers and legacy appliances over syslog, SSH and NetFlow.",
    icon: Network,
    label: "sources",
    specimen: (
      <div className="flex flex-col gap-2">
        {[
          ["srv-db-01", "agent"],
          ["fw-edge-02", "syslog"],
          ["sw-core-01", "NetFlow"],
        ].map(([h, via]) => (
          <div key={h} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2.5">
              <span className="live-dot tone-good" aria-hidden="true" />
              {h}
            </span>
            <span className="text-link">{via}</span>
          </div>
        ))}
      </div>
    ),
  },
  {
    t: "Detections you can read",
    d: "Every alert mapped to a MITRE ATT&CK tactic and technique, not a vendor score.",
    icon: Crosshair,
    label: "detections",
    specimen: (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="rounded-md bg-[rgba(57,135,229,0.18)] px-2 py-0.5 text-[#a8cbff] ring-1 ring-[rgba(125,180,240,0.3)]">T1110</span>
        <span className="text-ink">Brute force</span>
        <span aria-hidden="true" className="text-ink-secondary">
          →
        </span>
        <span className="text-tone-serious-ink">Credential access</span>
      </div>
    ),
  },
  {
    t: "Your tools, your models",
    d: "Query telemetry through open APIs, or through MCP with language models you host.",
    icon: Code,
    label: "api",
    specimen: (
      <div className="flex flex-col gap-1.5">
        <span className="text-ink">
          <span className="font-semibold text-tone-good-ink">GET</span> /alerts?severity=high
        </span>
        <span className="text-ink-secondary">mcp › your-hosted-model › query</span>
      </div>
    ),
  },
  {
    t: "No call-home, ever",
    d: "The platform never contacts an outside server to check seats or licences, so it keeps running if the link, or the vendor, disappears.",
    icon: Unplug,
    label: "network",
    specimen: (
      <div className="flex items-center justify-between gap-4">
        <span className="text-ink">Outbound connections</span>
        <span className="num text-3xl font-semibold tracking-tight text-tone-good-ink">0</span>
      </div>
    ),
  },
];

// ── Shared pieces ────────────────────────────────────────────────────────────

/** Title on the left, intro on the right: keeps sections short and the reading width sane. */
const SectionHeader = ({
  id,
  eyebrow,
  title,
  intro,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
}) => (
  <Reveal
    className={`mb-8 grid gap-4 lg:mb-10 ${intro ? "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16" : ""}`}
  >
    <div>
      <p className="text-brand mb-3 inline-block text-[13.5px] font-medium">{eyebrow}</p>
      <h2
        id={`${id}-title`}
        className="text-display max-w-2xl text-balance pb-1 text-[32px] font-semibold leading-[1.08] tracking-[-0.04em] sm:text-[38px] lg:text-[42px]"
      >
        {title}
      </h2>
    </div>
    {intro && <div className="text-pretty text-[16px] leading-[1.7] text-ink-body lg:pb-2">{intro}</div>}
  </Reveal>
);

/** Sections alternate between the page and a slightly lifted tone, so each block reads as one. */
const Section = ({ id, children, soft = false }: { id: string; children: ReactNode; soft?: boolean }) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={`relative scroll-mt-20 border-t border-line py-14 lg:py-20 ${soft ? "bg-white/[0.03]" : ""}`}
  >
    <div className="container relative">{children}</div>
  </section>
);

// ── Hero ─────────────────────────────────────────────────────────────────────

const Hero = () => {
  const reduce = useReducedMotion();
  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 16, filter: "blur(8px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.9, delay, ease: EASE_OUT },
        };

  return (
    <header className="relative overflow-hidden pb-8 pt-24 lg:pb-10 lg:pt-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_60%_at_85%_40%,rgba(57,135,229,0.22),transparent_70%),radial-gradient(ellipse_50%_50%_at_10%_0%,rgba(34,211,238,0.10),transparent_70%)]"
      />
      <div aria-hidden="true" className="noise pointer-events-none absolute inset-0" />

      <div className="container relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
        <div>
          <motion.p {...enter(0)} className="mb-5 flex items-center gap-4">
            <span lang="ur" dir="rtl" className="font-urdu text-[28px] leading-[1.7] text-cyan" title="Nigehbaan: guardian">
              نگہبان
            </span>
            <span className="h-6 w-px bg-white/20" aria-hidden="true" />
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">Nigehbaan Systems</span>
          </motion.p>
          <motion.h1
            {...enter(0.06)}
            className="text-display pb-1 text-[46px] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-[60px] lg:text-[56px] xl:text-[64px]"
          >
            The guardian of <br />
            <span className="text-gradient-flow">your business.</span>
          </motion.h1>
          <motion.p {...enter(0.14)} className="mt-5 text-[20px] font-medium tracking-[-0.015em] text-ink sm:text-[23px]">
            People, systems and AI
          </motion.p>
          <motion.p {...enter(0.17)} className="mt-3 max-w-[760px] text-pretty text-[18px] font-medium leading-[1.5] tracking-[-0.01em] text-cyan sm:text-[20px]">
            Proof your security controls work, produced by an AI analyst inside your walls.
          </motion.p>
          <motion.p {...enter(0.2)} className="mt-3 max-w-[760px] text-pretty text-[17px] leading-[1.75] text-ink-body sm:text-[18px]">
            Policy on paper. Practice in your logs. Proof inside your walls. Nigehbaan watches what
            your people, systems and AI tools actually do and turns it into evidence your regulator
            can read: which controls are evidenced, how many months of logs you hold, and which
            sources have gone silent. It runs in your data centre or your national partner's and
            never calls home. Its local AI analyst is in development.
          </motion.p>
          <motion.div {...enter(0.28)} className="mt-7 flex flex-wrap gap-3">
            <a href={CONTACT_URL} className="btn btn-primary h-11 px-6">
              Request a briefing
            </a>
            <a href="#regulation" className="btn h-11 px-6">
              See how evidence works
            </a>
          </motion.div>
          <motion.ul {...enter(0.34)} className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14.5px] text-ink-body">
            {["Mapped to your regulator's controls", "Retention and gaps shown", "Runs inside your boundary"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 text-tone-good-ink" strokeWidth={2.5} aria-hidden="true" />
                {t}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: EASE_OUT }}
          className="mx-auto w-full max-w-[420px]"
        >
          <ShieldMonitor />
        </motion.div>
      </div>
    </header>
  );
};

/** The regulators the evidence maps to, as a slow scrolling strip under the hero (pauses on hover). */
const RegulatorStrip = () => {
  const names = fanout.map((f) => f.name);
  const run = [...names, ...names, ...names];
  return (
    <div className="border-y border-line bg-white/[0.025]">
      <div className="container flex flex-col gap-3 py-5 lg:flex-row lg:items-center lg:gap-10">
        <p className="shrink-0 text-[14px] font-medium text-ink-body">Mapped to your regulator's controls</p>
        <div className="fade-x relative min-w-0 flex-1 overflow-hidden" aria-label={`Regulators: ${names.join(", ")}`}>
          <ul className="marquee flex w-max" aria-hidden="true">
            {[...run, ...run].map((n, i) => (
              <li key={i} className="flex items-center gap-2.5 whitespace-nowrap pr-12 text-[17px] font-semibold tracking-[-0.015em] text-ink">
                <ShieldCheck size={17} strokeWidth={1.9} className="text-[#7aeefe]" />
                {n}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// ── Product shot: the console, tilted in 3D, landing flat as you scroll ──────

const railItems: [LucideIcon, string][] = [
  [LayoutDashboard, "Overview"],
  [Search, "Discover"],
  [Swords, "MITRE ATT&CK"],
  [ShieldAlert, "Vulnerabilities"],
  [Laptop, "Agents"],
];

type Det = { id: string; what: string; sev: "Critical" | "High" | "Medium"; ctl: string };
const detTone: Record<Det["sev"], string> = { Critical: "tone-critical", High: "tone-serious", Medium: "tone-warning" };

// The three page detections first, then two illustrative findings, streamed in turn.
const detectionPool: Det[] = [
  ...detections.map(({ id, what, sev, ctl }) => ({ id, what, sev, ctl })),
  { id: "Vuln", what: "Unpatched package on srv-db-01", sev: "Critical", ctl: "Vulnerability management" },
  { id: "Config", what: "Weak TLS configuration on fw-edge-02", sev: "Medium", ctl: "Secure configuration" },
];

const DET_ROW = 52;
const BARS = 28;
const barAt = (n: number) => 22 + Math.round(((Math.sin(n * 1.7) + 1) / 2) * 52 + ((n * 37) % 23));

const stamp = (base: number, add: number) => {
  const s = base + add;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
};
const T0 = 9 * 3600 + 41 * 60 + 7;

const ConsoleCard = () => {
  const reduce = useReducedMotion();
  const [rows, setRows] = useState(() =>
    detections.map((d, i) => ({ key: i, det: detectionPool[i], time: d.t })),
  );
  const [bars, setBars] = useState(() => Array.from({ length: BARS }, (_, i) => barAt(i)));

  useEffect(() => {
    if (reduce) return;
    let n = 3;
    let tick = BARS;
    const stream = window.setInterval(() => {
      const det = detectionPool[n % detectionPool.length];
      const time = stamp(T0, (n - 2) * 3);
      const key = n++;
      setRows((r) => [{ key, det, time }, ...r].slice(0, 4));
    }, 3000);
    const chart = window.setInterval(() => {
      const v = barAt(tick++);
      setBars((b) => [...b.slice(1), v]);
    }, 1500);
    return () => {
      clearInterval(stream);
      clearInterval(chart);
    };
  }, [reduce]);

  return (
    <figure
      aria-label="Illustrative console: an isolated enclave with no outbound path, 12 months of logs retained in the boundary, 42 of 44 log sources reporting, live detections each mapped to a MITRE ATT&CK technique and a control, an events chart, and two silent log sources flagged as an evidence gap."
      className="relative overflow-hidden rounded-[20px] border border-white/[0.14] bg-[#0b0e13] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_50px_140px_-30px_rgba(0,0,0,0.95)]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(57,135,229,0.9),rgba(34,211,238,0.8),transparent)]"
      />

      {/* Window bar */}
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.1] bg-white/[0.02] px-5 py-3" aria-hidden="true">
        <div className="flex items-center gap-4">
          <span className="hidden gap-1.5 sm:flex">
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.16]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.16]" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/[0.16]" />
          </span>
          <p className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
            <img src={logo} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
            Nigehbaan Systems · Console
          </p>
        </div>
        <div className="hidden h-8 flex-1 items-center gap-2 rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 text-[12.5px] text-ink-secondary md:flex md:max-w-[320px]">
          <Search size={14} strokeWidth={1.8} />
          Search events
          <span className="mono ml-auto rounded border border-white/[0.14] px-1.5 text-[11px]">/</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.03] px-2.5 py-1 text-[12.5px] text-ink-body sm:flex">
            <Clock size={13} strokeWidth={1.8} />
            Last 24 hours
          </span>
          <span className="badge tone-neutral">Illustrative</span>
        </div>
      </div>

      <div className="grid md:grid-cols-[196px_minmax(0,1fr)]" aria-hidden="true">
        {/* Sidebar */}
        <div className="hidden flex-col gap-0.5 border-r border-white/[0.1] p-3 md:flex">
          {railItems.map(([Icon, label], i) => (
            <span
              key={label}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] ${
                i === 0 ? "bg-[rgba(57,135,229,0.16)] text-ink ring-1 ring-[rgba(125,180,240,0.25)]" : "text-ink-secondary"
              }`}
            >
              <Icon size={15} strokeWidth={1.8} className={i === 0 ? "text-[#a8cbff]" : ""} />
              {label}
            </span>
          ))}
        </div>

        <div className="min-w-0 space-y-3 p-4 sm:p-5">
          {/* Status */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              ["Boundary", "Enclave A", "live"],
              ["Outbound", "None", "live"],
              ["Retention", "12 months", "retention"],
              ["Sources", "42 of 44", "sources"],
            ].map(([k, v, kind]) => (
              <div key={k} className="min-w-0 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4 py-3">
                <p className="text-[12px] text-ink-secondary">{k}</p>
                <p className="mt-1 flex items-center gap-2 whitespace-nowrap text-[16px] font-semibold tracking-tight text-ink">
                  {kind === "live" && <span className="live-dot tone-good" />}
                  {v}
                </p>
                {kind === "retention" && (
                  <div className="mt-2 flex gap-0.5">
                    {Array.from({ length: 12 }, (_, i) => (
                      <span key={i} className="h-1 flex-1 rounded-full bg-[linear-gradient(90deg,#22d3ee,#818cf8)]" />
                    ))}
                  </div>
                )}
                {kind === "sources" && (
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.1]">
                    <div className="h-full rounded-full bg-[#fbbf24]" style={{ width: `${(42 / 44) * 100}%` }} />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="grid gap-3 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
            {/* Live detections */}
            <div className="overflow-hidden rounded-xl border border-white/[0.1] bg-white/[0.02]">
              <div className="flex items-center justify-between border-b border-white/[0.1] px-4 py-2.5">
                <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                  <span className="live-dot tone-serious" />
                  Live detections
                </p>
                <p className="mono text-[11.5px] text-ink-secondary">streaming</p>
              </div>
              <ul className="relative divide-y divide-white/[0.07] overflow-hidden" style={{ height: DET_ROW * 4 }}>
                <AnimatePresence initial={false} mode="popLayout">
                  {rows.map(({ key, det, time }) => (
                    <motion.li
                      key={key}
                      layout={!reduce}
                      initial={reduce ? false : { opacity: 0, y: -10, backgroundColor: "rgba(57,135,229,0.16)" }}
                      animate={{ opacity: 1, y: 0, backgroundColor: "rgba(57,135,229,0)" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], backgroundColor: { duration: 1.4 } }}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 md:grid-cols-[64px_minmax(0,1fr)_auto]"
                      style={{ height: DET_ROW }}
                    >
                      <span className="mono num hidden text-[12px] text-ink-secondary md:block">{time}</span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] text-ink">{det.what}</p>
                        <p className="mono truncate text-[11.5px] text-[#a8cbff]">
                          {det.id} → {det.ctl}
                        </p>
                      </div>
                      <span className={`badge ${detTone[det.sev]}`}>
                        <span className="badge-dot" />
                        {det.sev}
                      </span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>

            {/* Events */}
            <div className="flex flex-col rounded-xl border border-white/[0.1] bg-white/[0.02]">
              <div className="flex items-center justify-between border-b border-white/[0.1] px-4 py-2.5">
                <p className="text-[13px] font-semibold text-ink">Events</p>
                <p className="mono text-[11.5px] text-ink-secondary">per hour</p>
              </div>
              <div className="flex flex-1 items-end gap-[3px] px-4 pb-4 pt-5" style={{ minHeight: DET_ROW * 4 - 4 }}>
                {bars.map((h, i) => (
                  <span
                    key={i}
                    className="flex-1 rounded-t-[3px] transition-[height] duration-700 ease-out"
                    style={{
                      height: `${h}%`,
                      background:
                        i === bars.length - 1
                          ? "linear-gradient(180deg,#cffafe,#22d3ee)"
                          : "linear-gradient(180deg,rgba(129,140,248,0.9),rgba(57,135,229,0.55))",
                      boxShadow: i === bars.length - 1 ? "0 0 12px rgba(34,211,238,0.7)" : undefined,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="note tone-critical">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[12.5px] text-ink-body">Evidence · centralised logging</p>
              <span className="mono num text-[12px] text-ink-body">42/44</span>
            </div>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.1]">
              <div className="h-full rounded-full bg-[image:var(--brand-gradient)]" style={{ width: `${(42 / 44) * 100}%` }} />
            </div>
            <p className="mt-2 text-[13px] text-ink">
              42 of 44 sources reporting.{" "}
              <span className="font-semibold text-tone-critical-ink">Gap: 2 core switches silent since 3 Oct.</span>
            </p>
          </div>
        </div>
      </div>
    </figure>
  );
};

const ProductShot = () => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.4 });
  const rotateX = useTransform(p, [0, 0.9], [30, 0]);
  const scale = useTransform(p, [0, 0.9], [0.88, 1]);

  return (
    <div className="relative overflow-hidden pb-14 pt-10 lg:pb-16 lg:pt-14">
      <div className="container relative">
        <div ref={ref} className="relative mx-auto max-w-[1180px]" style={{ perspective: 1600 }}>
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-[10%] h-[1200px] w-[2400px] -translate-x-1/2 rounded-[50%] bg-page shadow-[0_-24px_120px_-10px_rgba(99,102,241,0.5),inset_0_1px_0_rgba(129,140,248,0.85),inset_0_2px_30px_-8px_rgba(34,211,238,0.4)]"
          />
          <motion.div
            className="relative"
            style={reduce ? undefined : { rotateX, scale, transformOrigin: "50% 0%" }}
          >
            <ConsoleCard />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// ── Regulation: animated beams from one detection to every duty ─────────────

type Beam = { d: string; x1: number; x2: number; ex: number; ey: number };

const RegulationBeams = () => {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const src = useRef<HTMLDivElement>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  const [beams, setBeams] = useState<Beam[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      if (window.innerWidth < 1024 || !src.current) {
        setBeams([]);
        return;
      }
      const w = el.getBoundingClientRect();
      const s = src.current.getBoundingClientRect();
      const sx = s.right - w.left;
      const sy = s.top + s.height / 2 - w.top;
      setSize({ w: w.width, h: w.height });
      setBeams(
        rows.current.flatMap((r) => {
          if (!r) return [];
          const b = r.getBoundingClientRect();
          const ex = b.left - w.left;
          const ey = b.top + b.height / 2 - w.top;
          const mx = (sx + ex) / 2;
          return [{ d: `M${sx} ${sy} C ${mx} ${sy}, ${mx} ${ey}, ${ex} ${ey}`, x1: sx, x2: ex, ex, ey }];
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <motion.figure
      aria-label="Illustrative example: one detection, repeated failed logins on the VPN gateway (MITRE ATT&CK T1110), is mapped to the duty it evidences under PTA CTDISR 2025, PISF 2026, SBP Cyber Shield and NCA ECC."
      initial={reduce ? false : { opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1 }}
    >
      <div ref={wrap} className="relative grid items-center gap-y-4 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-x-28">
        {beams.length > 0 && (
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0" width={size.w} height={size.h}>
            <defs>
              {beams.map((b, i) => (
                <linearGradient key={i} id={`beam-${i}`} gradientUnits="userSpaceOnUse" x1={b.x1} y1="0" x2={b.x2} y2="0">
                  <stop offset="0" stopColor="#22d3ee" />
                  <stop offset="1" stopColor="#818cf8" />
                </linearGradient>
              ))}
            </defs>
            {beams.map((b, i) => (
              <g key={i}>
                <path d={b.d} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
                <path d={b.d} pathLength={1} className="beam-pulse" stroke={`url(#beam-${i})`} style={{ animationDelay: `${i * 0.4}s` }} />
                <circle cx={b.ex} cy={b.ey} r="3.5" fill="#0a0c11" stroke="rgba(129,140,248,0.8)" strokeWidth="1.5" />
              </g>
            ))}
          </svg>
        )}

        <div ref={src} className="relative">
          <SpotlightCard className="panel overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <p className="flex items-center gap-2 text-[13.5px] font-medium text-ink">
                <ShieldAlert size={15} strokeWidth={1.75} className="text-tone-serious-ink" aria-hidden="true" />
                Detection
              </p>
              <span className="badge tone-serious">
                <span className="badge-dot" />
                High
              </span>
            </div>
            <div className="p-6">
              <p className="text-[21px] font-semibold leading-[1.3] tracking-[-0.025em] text-ink">
                Repeated failed logins on the VPN gateway
              </p>
              <p className="mono mt-3 text-[13px] text-link">MITRE ATT&amp;CK T1110 · Brute force</p>
              <p className="mt-5 text-[13px] text-ink-secondary">Illustrative</p>
            </div>
          </SpotlightCard>
        </div>

        <ul className="flex flex-col gap-2.5">
          {fanout.map((f, i) => (
            <motion.li
              key={f.name}
              ref={(el) => {
                rows.current[i] = el;
              }}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 + i * 0.12 }}
              className="grid gap-1 rounded-xl border border-line bg-white/[0.025] px-5 py-4 transition-colors hover:border-white/[0.16] hover:bg-white/[0.045] sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center sm:gap-6"
            >
              <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{f.name}</span>
              <span className="text-[14.5px] leading-relaxed text-ink-body">{f.duty}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </motion.figure>
  );
};

// ── Capabilities: bento cards, each with a live visual ───────────────────────

const visualWell =
  "relative flex h-[176px] items-center justify-center overflow-hidden border-b border-line bg-[radial-gradient(ellipse_70%_80%_at_50%_0%,rgba(129,140,248,0.10),transparent_70%)] px-6";

const EvidenceVisual = () => {
  const reduce = useReducedMotion();
  return (
    <div className="grid w-full max-w-xl gap-3 sm:grid-cols-[1fr_1.15fr]" aria-hidden="true">
      <div className="rounded-xl border border-line bg-[#0b0d12] p-4">
        <p className="text-xs text-ink-muted">Retention</p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight text-ink">12 months</p>
        <div className="mt-4 flex h-10 items-end gap-1">
          {Array.from({ length: 12 }, (_, i) => (
            <motion.span
              key={i}
              className="flex-1 origin-bottom rounded-[3px] bg-[linear-gradient(180deg,#818cf8,#22d3ee)]"
              style={{ height: `${45 + ((i * 37) % 55)}%`, opacity: 0.55 + i * 0.035 }}
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.05, ease: EASE_OUT }}
            />
          ))}
        </div>
      </div>
      <ul className="flex flex-col justify-center gap-0.5 rounded-xl border border-line bg-[#0b0d12] p-3 text-[13px]">
        {[
          ["Access monitoring", true],
          ["Privileged access", true],
          ["Centralised logging", false],
        ].map(([c, ok]) => (
          <li key={c as string} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5">
            <span className="text-ink-body">{c}</span>
            {ok ? <Check size={15} strokeWidth={2.25} className="text-tone-good-ink" /> : <span className="badge tone-critical">Gap</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Inside your boundary: data orbits inside the ring; packets that try to leave are stopped at the edge. */
const BoundaryVisual = () => {
  const C = { x: 120, y: 72 };
  return (
    <div className="relative h-[164px] w-[240px]" aria-hidden="true">
      <svg width="240" height="164" viewBox="0 0 240 164" className="absolute inset-0 overflow-visible">
        <defs>
          <radialGradient id="bv-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.6" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0.16" />
          </radialGradient>
        </defs>
        <circle cx={C.x} cy={C.y} r="60" fill="url(#bv-glow)" />
        <circle cx={C.x} cy={C.y} r="60" fill="none" stroke="#22d3ee" strokeOpacity="0.7" strokeWidth="1.5" strokeDasharray="4 5" />
        <circle cx={C.x} cy={C.y} r="40" fill="none" stroke="#ffffff" strokeOpacity="0.1" />
        <circle cx={C.x} cy={C.y} r="21" fill="none" stroke="#ffffff" strokeOpacity="0.1" />

        {/* Data moving inside the boundary. */}
        <g className="orbit" style={{ transformOrigin: `${C.x}px ${C.y}px` }}>
          <circle cx={C.x + 40} cy={C.y} r="3" fill="#a5f3fc" />
          <circle cx={C.x - 40} cy={C.y} r="2.5" fill="#818cf8" />
        </g>
        <g className="orbit-reverse" style={{ transformOrigin: `${C.x}px ${C.y}px` }}>
          <circle cx={C.x} cy={C.y - 21} r="2.5" fill="#a5f3fc" />
          <circle cx={C.x} cy={C.y + 21} r="2.5" fill="#a5f3fc" />
        </g>

        {/* Packets heading out, stopped at the ring. */}
        {[
          [35, "0s"],
          [160, "1.4s"],
          [265, "2.8s"],
        ].map(([angle, delay]) => (
          <g key={angle as number} transform={`rotate(${angle} ${C.x} ${C.y})`}>
            <circle className="escape" style={{ animationDelay: delay as string }} cx={C.x} cy={C.y - 6} r="3.5" fill="#ff8a50" />
            <g className="blocked" style={{ animationDelay: delay as string }}>
              <circle cx={C.x} cy={C.y - 60} r="8" fill="rgba(255,92,97,0.18)" stroke="#ff5c61" strokeWidth="1.5" />
              <path d={`M${C.x - 3} ${C.y - 63} l6 6 m0 -6 l-6 6`} stroke="#ffb4b6" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        ))}
      </svg>
      <span className="absolute left-1/2 top-[72px] grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#0f1a22] ring-1 ring-[rgba(34,211,238,0.55)] shadow-[0_0_24px_-4px_rgba(34,211,238,0.6)]">
        <ShieldCheck size={18} strokeWidth={1.9} className="text-[#7aeefe]" />
      </span>
      <span className="badge tone-good absolute bottom-0 left-1/2 -translate-x-1/2">
        <span className="live-dot tone-good" />0 outbound
      </span>
    </div>
  );
};

/** Built to be owned: the handover set, stepped through one item at a time. */
const OwnedTree = () => {
  const reduce = useReducedMotion();
  const items = ["source/", "build-pipeline/", "runbooks/", "training/"];
  const [step, setStep] = useState(reduce ? items.length : 0);
  useEffect(() => {
    if (reduce) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % (items.length + 1)), 1100);
    return () => clearInterval(t);
  }, [reduce, items.length]);

  return (
    <div className="w-full max-w-[270px] rounded-xl border border-white/[0.13] bg-[#090c12] p-3 mono text-[13px]" aria-hidden="true">
      <p className="mb-1.5 flex items-center gap-2 px-2 text-ink">
        <KeyRound size={14} strokeWidth={1.9} className="text-[#fbbf24] drop-shadow-[0_0_6px_rgba(251,191,36,0.7)]" />
        nigehbaan/
      </p>
      <ul className="relative">
        {step < items.length && (
          <motion.span
            layoutId="owned-select"
            className="absolute inset-x-0 h-[26px] rounded-md bg-[rgba(57,135,229,0.18)] ring-1 ring-[rgba(125,180,240,0.35)]"
            style={{ top: step * 26 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
        {items.map((f, i) => (
          <li key={f} className="relative flex h-[26px] items-center justify-between px-2">
            <span className="flex items-center gap-2">
              <span className="text-ink-muted">{i === items.length - 1 ? "└─" : "├─"}</span>
              <Folder size={13} strokeWidth={1.9} className={i <= step ? "text-[#a8cbff]" : "text-ink-muted"} />
              <span className={i <= step ? "text-ink" : "text-ink-secondary"}>{f}</span>
            </span>
            <Check
              size={13}
              strokeWidth={2.4}
              className={`text-tone-good-ink transition-all duration-300 ${i < step ? "scale-100 opacity-100" : "scale-50 opacity-0"}`}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};

/** Alerts where your team looks: one alert fans out to each destination in turn. */
const AlertRouting = () => {
  const dests: [LucideIcon, string, number][] = [
    [SquareTerminal, "syslog", 22],
    [Mail, "email", 70],
    [Ticket, "ticketing", 118],
  ];
  return (
    <div className="relative h-[150px] w-[300px]" aria-hidden="true">
      <svg width="300" height="150" viewBox="0 0 300 150" className="absolute inset-0 overflow-visible">
        {dests.map(([, label, y], i) => {
          const d = `M120 75 C 158 75, 158 ${y + 15}, 192 ${y + 15}`;
          return (
            <g key={label}>
              <path d={d} fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.25" />
              <path
                d={d}
                pathLength={1}
                className="route-light"
                stroke="#7aeefe"
                strokeWidth="2.5"
                style={{ animationDelay: `${i * 0.75}s`, filter: "drop-shadow(0 0 4px #22d3ee)" }}
              />
            </g>
          );
        })}
      </svg>
      <div className="absolute left-0 top-[44px] w-[120px] rounded-xl border border-white/[0.14] bg-[#0b0e14] px-3 py-2.5 shadow-[0_10px_24px_-12px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between">
          <span className="mono text-[11px] text-link">T1110</span>
          <span className="h-2 w-2 rounded-full bg-[#ff8a50] shadow-[0_0_8px_#ff8a50]" />
        </div>
        <p className="mt-1 text-[11.5px] font-medium leading-tight text-ink">Repeated failed logins</p>
      </div>
      {dests.map(([Icon, label, y], i) => (
        <div
          key={label}
          className="route-dest absolute left-[192px] flex h-[30px] w-[108px] items-center justify-between rounded-lg border px-2.5 text-[12.5px]"
          style={{ top: y, animationDelay: `${i * 0.75}s` }}
        >
          <span className="flex items-center gap-1.5 text-ink-body">
            <Icon size={13} strokeWidth={1.8} className="text-ink-secondary" />
            {label}
          </span>
          <Check size={13} strokeWidth={2.4} className="route-check text-tone-good-ink" style={{ animationDelay: `${i * 0.75}s` }} />
        </div>
      ))}
    </div>
  );
};

const StoresStack = () => (
  <div className="flex items-center gap-7" aria-hidden="true">
    <div style={{ perspective: 900 }} className="pt-6">
      <div className="relative h-[72px] w-32" style={{ transform: "rotateX(58deg) rotateZ(-38deg)", transformStyle: "preserve-3d" }}>
        {["archive", "PostgreSQL", "ClickHouse", "OpenSearch"].map((s, i) => (
          <div
            key={s}
            className={`absolute inset-0 grid place-items-center rounded-xl border text-[12px] font-medium transition-transform duration-500 ease-out [transform:translateZ(calc(var(--i)*18px))] group-hover:[transform:translateZ(calc(var(--i)*30px))] ${
              i === 3
                ? "border-[rgba(129,140,248,0.7)] bg-[linear-gradient(135deg,rgba(34,211,238,0.22),rgba(129,140,248,0.3))] text-ink shadow-[0_0_40px_-6px_rgba(129,140,248,0.7)]"
                : "border-white/[0.12] bg-[#11141b]"
            }`}
            style={{ ["--i" as string]: i }}
          >
            {i === 3 ? s : ""}
          </div>
        ))}
      </div>
    </div>
    <ul className="hidden flex-col gap-1.5 text-[12.5px] sm:flex">
      {["OpenSearch", "ClickHouse", "PostgreSQL", "archive"].map((s, i) => (
        <li key={s} className={`flex items-center gap-2 ${i === 0 ? "text-ink" : "text-ink-muted"}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${i === 0 ? "bg-[#818cf8] shadow-[0_0_8px_#818cf8]" : "bg-white/20"}`} />
          {s}
        </li>
      ))}
    </ul>
  </div>
);

const capabilities: { icon: LucideIcon; title: string; body: string; tag: string; visual: ReactNode; wide?: boolean }[] = [
  {
    icon: FileCheck2,
    title: "Regulator-mapped evidence",
    body: "We provide evidence reports that map the logs you already collect from servers, firewalls and switches to the controls of PTA CTDISR, PISF 2026, SBP Cyber Shield and Saudi NCA ECC, show how many months of logs you hold, and show the gaps before an audit does.",
    tag: "Evidence, retention and gap reports",
    visual: <EvidenceVisual />,
    wide: true,
  },
  {
    icon: ShieldCheck,
    title: "Inside your boundary",
    body: "Runs on your infrastructure, including disconnected and classified networks. Rule and vulnerability updates arrive on controlled media you approve.",
    tag: "Air-gap capable",
    visual: <BoundaryVisual />,
  },
  {
    icon: KeyRound,
    title: "Built to be owned",
    body: "Technology transfer of source, build pipeline, runbooks and engineer training is in scoping, subject to licence review, so your team can run and extend the platform without us.",
    tag: "No lock-in",
    visual: <OwnedTree />,
  },
  {
    icon: Database,
    title: "Open storage",
    body: "Your data sits in an open store you control: OpenSearch by default, with other stores scoped to your retention and budget.",
    tag: "Open data",
    visual: <StoresStack />,
  },
  {
    icon: BellRing,
    title: "Alerts where your team looks",
    body: "Your own reports and alert rules, routed to syslog, email or your ticketing system inside the boundary. Civil deployments can add phone calls or WhatsApp over a connection you approve.",
    tag: "In-boundary · syslog · ticketing",
    visual: <AlertRouting />,
  },
];

const Bento = () => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
    {capabilities.map((c, i) => (
      <Reveal key={c.title} delay={(i % 3) * 0.06} className={c.wide ? "md:col-span-2" : ""}>
        <SpotlightCard className="panel h-full overflow-hidden rounded-2xl">
          <div className={visualWell}>{c.visual}</div>
          <div className="p-5 lg:p-6">
            <h3 className="flex items-center gap-2 text-[17px] tracking-[-0.02em]">
              <c.icon size={16} strokeWidth={1.8} className="shrink-0 text-link" aria-hidden="true" />
              {c.title}
            </h3>
            <p className={`mt-2.5 text-[14.5px] leading-[1.65] text-ink-body ${c.wide ? "max-w-2xl" : ""}`}>{c.body}</p>
            <p className="mt-3 text-[13px] text-ink-secondary">{c.tag}</p>
          </div>
        </SpotlightCard>
      </Reveal>
    ))}
    <Reveal className="md:col-span-2 lg:col-span-3">
      <div className="grid gap-3 rounded-2xl border border-dashed border-white/[0.12] px-6 py-5 lg:grid-cols-[150px_1fr_1fr] lg:items-start lg:gap-10">
        <p className="text-[13.5px] font-medium text-tone-warning-ink">In development</p>
        <p className="text-[14.5px] leading-[1.65] text-ink-secondary">
          An alert review and incident register: who reviewed each alert, how it was classified and
          when it was escalated.
        </p>
        <p className="text-[14.5px] leading-[1.65] text-ink-secondary">
          A local AI analyst on your own hardware: it explains each alert, answers questions in plain
          language, drafts detection rules from a sentence and shows which AI tools and agents are in
          use. You set what it may do on its own, and every AI action is logged.
        </p>
      </div>
    </Reveal>
  </div>
);

// ── Architecture: the boundary, assembling in 3D as it scrolls into view ─────

/** A vertical link with data dots travelling up it: sources feed the core, the core feeds interfaces. */
const Flow = ({ n, className, opacity }: { n: number; className: string; opacity?: MotionValue<number> }) => (
  <motion.div className={className} style={opacity ? { opacity } : undefined} aria-hidden="true">
    {Array.from({ length: n }, (_, i) => (
      <div key={i} className="flex justify-center">
        <span className="relative block h-10 w-px overflow-hidden bg-[linear-gradient(180deg,rgba(129,140,248,0.7),rgba(34,211,238,0.7))]">
          <span className="flow-dot" style={{ animationDelay: `${(i * 0.45) % 1.6}s` }} />
        </span>
      </div>
    ))}
  </motion.div>
);

const tile =
  "flex items-center gap-3 rounded-xl border border-white/[0.14] bg-[linear-gradient(180deg,#181d28,#141821)] px-4 py-3.5 text-[14.5px] font-medium text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_16px_32px_-18px_rgba(0,0,0,0.9)]";
const tileIcon = "grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(57,135,229,0.16)] text-[#a8cbff] ring-1 ring-[rgba(125,180,240,0.3)]";

const BoundaryDiagram = () => {
  const ref = useRef<HTMLDivElement>(null);
  const on3D = useDesktop3D();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.55"] });
  const p = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.5 });
  const rotateX = useTransform(p, [0, 1], [46, 0]);
  const rotateZ = useTransform(p, [0, 1], [-10, 0]);
  const scale = useTransform(p, [0, 1], [0.84, 1]);
  const zTop = useTransform(p, [0, 1], [130, 0]);
  const zCore = useTransform(p, [0, 1], [70, 0]);
  const zBase = useTransform(p, [0, 1], [18, 0]);
  const wires = useTransform(p, [0.6, 1], [0, 1]);
  const preserve = { transformStyle: "preserve-3d" as const };

  return (
    <figure
      id="architecture-diagram"
      aria-label="Diagram: everything runs inside your boundary. Log sources feed the Nigehbaan core, which collects, detects, maps events to regulator controls and produces evidence. It writes to an open store and serves dashboards, an API and MCP gateway, and alert dispatch. No telemetry and no licence check crosses the boundary."
    >
      <div ref={ref} style={{ perspective: 2000 }}>
        <motion.div
          style={on3D ? { rotateX, rotateZ, scale, ...preserve } : undefined}
          className="relative overflow-hidden rounded-[28px] border border-white/[0.14] bg-[linear-gradient(180deg,#10141c,#0c0f15)] p-4 shadow-[0_50px_120px_-50px_rgba(0,0,0,0.95)] sm:p-6 lg:p-10"
        >
          <div aria-hidden="true" className="dot-grid absolute inset-0 opacity-70" />
          <div
            style={on3D ? preserve : undefined}
            className="relative rounded-2xl border border-[rgba(34,211,238,0.5)] bg-[rgba(34,211,238,0.03)] p-4 pt-16 shadow-[inset_0_0_80px_-40px_rgba(34,211,238,0.55),0_0_0_4px_rgba(34,211,238,0.05)] sm:p-6 sm:pt-16 lg:p-8 lg:pt-[4.5rem]"
          >
            <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2 sm:inset-x-6 lg:inset-x-8 lg:top-5">
              <p className="inline-flex items-center gap-2 rounded-full border border-[rgba(34,211,238,0.45)] bg-[rgba(8,30,38,0.9)] px-3 py-1 text-[13px] font-medium text-[#a5f3fc]">
                <Lock size={13} strokeWidth={2} aria-hidden="true" />
                Your boundary<span className="hidden text-[#a5f3fc]/80 sm:inline"> · on-premises, private cloud or air-gapped</span>
              </p>
              <span className="badge tone-good">
                <span className="live-dot tone-good" aria-hidden="true" />0 outbound
              </span>
            </div>

            <motion.div style={on3D ? { z: zTop } : undefined} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {interfaces.map(([s, Icon]) => (
                <div key={s} className={tile}>
                  <span className={tileIcon}>
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  {s}
                </div>
              ))}
            </motion.div>
            <Flow n={3} className="hidden grid-cols-3 gap-3 sm:grid" opacity={on3D ? wires : undefined} />

            <motion.div
              style={on3D ? { z: zCore } : undefined}
              className="mt-3 rounded-2xl bg-[linear-gradient(135deg,#22d3ee,#818cf8_55%,#a855f7)] p-px shadow-[0_0_90px_-20px_rgba(129,140,248,0.7)] sm:mt-0"
            >
              <div className="rounded-[15px] bg-[linear-gradient(180deg,#121722,#0e1219)] p-5 lg:p-6">
                <p className="mb-5 flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.02em] text-ink">
                  <img src={logo} alt="" width={26} height={26} className="h-[26px] w-[26px]" />
                  Nigehbaan core
                </p>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {coreCells.map(([t, s, Icon]) => (
                    <div key={t} className="rounded-xl border border-white/[0.12] bg-white/[0.04] p-4">
                      <Icon size={18} strokeWidth={1.8} className="mb-3 text-[#7aeefe]" aria-hidden="true" />
                      <p className="text-[15.5px] font-semibold tracking-[-0.01em] text-ink">{t}</p>
                      <p className="mt-1 text-[13.5px] leading-snug text-ink-body">{s}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-3 text-[14px] text-ink-body">
                  <Database size={16} strokeWidth={1.8} className="shrink-0 text-[#7aeefe]" aria-hidden="true" />
                  <span>
                    <span className="font-semibold text-ink">Open store</span> · OpenSearch · ClickHouse · PostgreSQL · archive
                  </span>
                </div>
              </div>
            </motion.div>

            <Flow n={4} className="hidden grid-cols-4 gap-3 lg:grid" opacity={on3D ? wires : undefined} />
            <motion.div style={on3D ? { z: zBase } : undefined} className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:mt-0 lg:grid-cols-4">
              {sources.map(([s, Icon]) => (
                <div key={s} className={tile}>
                  <span className={tileIcon}>
                    <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  {s}
                </div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </div>
      <figcaption className="mx-auto mt-6 flex w-fit items-center gap-2 rounded-full border border-white/[0.14] bg-white/[0.04] px-4 py-2 text-center text-[14px] text-ink-body">
        <Lock size={14} strokeWidth={1.9} className="shrink-0 text-tone-good-ink" aria-hidden="true" />
        No telemetry, no licence check and no vendor access crosses the line
      </figcaption>
    </figure>
  );
};

// ── Page ─────────────────────────────────────────────────────────────────────

const NigehbaanSystems = () => (
  <div className="relative min-h-screen overflow-x-clip text-ink-body">
    <CircuitBackdrop variant="page" />
    <Navbar />
    <main id="main">
    <Hero />
    <RegulatorStrip />
    <ProductShot />

    <Section id="regulation">
      <SectionHeader
        id="regulation"
        eyebrow="Regulatory evidence"
        title="One event. Evidence for every regulator you answer to."
        intro={
          <p>
            Regulators expect a SIEM, retained logs and evidence that monitoring works; PTA CTDISR, for
            example, requires 12 months of logs kept in Pakistan and a yearly audit by a PTA-listed
            auditor. We provide a mapping of each event to the control it evidences, so the gap report
            exists before the auditor arrives: which systems evidence a control, and which are silent.
          </p>
        }
      />
      <RegulationBeams />
      <p className="mt-7 flex max-w-2xl items-start gap-2 text-[13.5px] leading-relaxed text-ink-muted">
        <Info size={15} strokeWidth={1.75} className="mt-0.5 shrink-0" aria-hidden="true" />
        Mappings show evidence against controls. They are not a certification: whether you comply
        remains your auditor's judgement.
      </p>
    </Section>

    <Section id="capabilities" soft>
      <SectionHeader id="capabilities" eyebrow="Capabilities" title="Monitoring you control, evidence your auditor can read." />
      <Bento />
    </Section>

    <Section id="architecture">
      <SectionHeader
        id="architecture"
        eyebrow="Architecture"
        title="Open components, wholly inside your perimeter."
        intro={
          <p>
            Built on an established open-source security platform, extended with regulator mapping,
            reporting and alerting.
          </p>
        }
      />
      <BoundaryDiagram />
    </Section>

    <Section id="built-in" soft>
      <SectionHeader id="built-in" eyebrow="Built in" title="Built for networks that stay closed." />
      <div className="grid gap-4 md:grid-cols-2">
        {builtIn.map((x, i) => (
          <Reveal key={x.t} delay={(i % 2) * 0.06}>
            <SpotlightCard className="panel flex h-full flex-col rounded-2xl p-6">
              <div className="flex items-start gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[rgba(57,135,229,0.16)] text-[#a8cbff] ring-1 ring-[rgba(125,180,240,0.32)]">
                  <x.icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[18px] tracking-[-0.02em]">{x.t}</h3>
                  <p className="mt-1.5 text-[15px] leading-[1.65] text-ink-body">{x.d}</p>
                </div>
              </div>
              <div className="mt-6 flex flex-1 flex-col justify-end">
                <div className="overflow-hidden rounded-xl border border-white/[0.13] bg-[#090c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                  <div className="flex items-center gap-1.5 border-b border-white/[0.09] px-3.5 py-2" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="h-2 w-2 rounded-full bg-white/20" />
                    <span className="mono ml-2 text-[11.5px] text-ink-secondary">{x.label}</span>
                  </div>
                  <div className="mono flex min-h-[104px] flex-col justify-center px-4 py-3.5 text-[13.5px] leading-relaxed text-ink-body">
                    {x.specimen}
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-ink-secondary">Examples are illustrative</p>
    </Section>

    <Section id="ownership">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
        <div>
          <SectionHeader id="ownership" eyebrow="Ownership" title="A platform you can inspect, change and own." />
          <Reveal className="-mt-4 space-y-4 lg:-mt-6">
            <p className="text-[16px] leading-[1.7] text-ink-secondary">
              Most SIEM vendors sell a subscription you can never leave. For federal divisions, defence
              establishments and strategic enterprises, technology transfer is in scoping, subject to
              licence review: your engineers would receive everything needed to run and extend the
              platform themselves.
            </p>
            <p className="text-[13.5px] leading-[1.65] text-ink-muted">
              Transfer scope and terms follow a review of the open-source licences of the core and are
              agreed with each customer in writing.
            </p>
          </Reveal>
        </div>
        <Reveal>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-line bg-[var(--line)] sm:grid-cols-2">
            {transfer.map(([t, d]) => (
              <li key={t} className="bg-page p-6">
                <CircleCheck size={18} strokeWidth={1.8} className="mb-4 text-tone-good-ink" aria-hidden="true" />
                <h3 className="text-[15.5px] tracking-[-0.015em]">{t}</h3>
                <p className="mt-1.5 text-[14px] leading-[1.6] text-ink-body">{d}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>

    <section id="next" aria-labelledby="next-title" className="relative scroll-mt-20 overflow-hidden border-t border-line py-16 lg:py-24">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_100%,rgba(99,102,241,0.28),transparent_70%),radial-gradient(ellipse_40%_40%_at_50%_100%,rgba(34,211,238,0.16),transparent_70%)]"
      />
      <CircuitBackdrop variant="band" />
      <div aria-hidden="true" className="noise pointer-events-none absolute inset-0" />
      <div className="container relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 id="next-title" className="text-display pb-1 text-[36px] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[44px] lg:text-[52px]">
            Request a briefing.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-pretty text-[16.5px] leading-[1.7] text-ink-secondary">
            We walk your team through how evidence for your regulator is produced and how it runs inside
            your boundary. Held under NDA on request.
          </p>
          <a href={CONTACT_URL} className="btn btn-primary mt-8 h-11 px-7">
            Request a briefing
          </a>
        </Reveal>
      </div>
    </section>

    </main>

    <Footer note="Console views on this page are illustrative. Detection capabilities come from the open-source core and are configured per deployment. Regulator mappings are alignments, not certifications." />
  </div>
);

export default NigehbaanSystems;
