import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import logo from "@/assets/brand/nigehbaan-logo.png";

const CONTACT_URL = "https://jb-agiledev.com/contact";

const navLinks = [
  { label: "Regulation", id: "regulation" },
  { label: "Capabilities", id: "capabilities" },
  { label: "Architecture", id: "architecture" },
  { label: "Built in", id: "built-in" },
  { label: "Ownership", id: "ownership" },
];

/** The section under the middle of the viewport, so its link reads as current. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;
    const inView = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id)));
        setActive(sections.find((el) => inView.has(el.id))?.id ?? null);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);
  return active;
}

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActiveSection();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4 sm:pt-4">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-black"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className={`relative mx-auto max-w-[1080px] overflow-hidden rounded-full border transition-all duration-300 ${
          scrolled || mobileOpen
            ? "border-white/[0.09] bg-[rgba(10,12,17,0.72)] shadow-[0_10px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        } ${mobileOpen ? "rounded-[26px]" : ""}`}
      >
        <div className="flex h-14 items-center justify-between gap-4 pl-4 pr-2 sm:pl-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <img src={logo} alt="" width={28} height={28} className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-[-0.02em] text-ink">Nigehbaan Systems</span>
          </Link>

          <ul className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((link) => {
              const isActive = active === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`/#${link.id}`}
                    aria-current={isActive ? "true" : undefined}
                    className={`relative block rounded-full px-3.5 py-1.5 text-sm transition-colors ${
                      isActive ? "text-ink" : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        className="absolute inset-0 -z-10 rounded-full bg-white/[0.07]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-2">
            <a href={CONTACT_URL} className="btn btn-primary btn-sm hidden sm:inline-flex">
              Talk to us
            </a>
            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full text-ink-secondary hover:bg-white/[0.06] hover:text-ink md:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.2, 0.7, 0.2, 1] }}
              className="md:hidden"
            >
              <ul className="border-t border-white/[0.08] px-3 pb-4 pt-2">
                {navLinks.map((link) => (
                  <li key={link.id}>
                    <a
                      href={`/#${link.id}`}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-xl px-3 py-3 text-[15px] ${
                        active === link.id ? "bg-white/[0.06] text-ink" : "text-ink-secondary hover:text-ink"
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href={CONTACT_URL} onClick={() => setMobileOpen(false)} className="btn btn-primary mt-3 w-full">
                    Talk to us
                  </a>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 h-[2px] origin-left bg-[image:var(--brand-gradient)]"
        style={{ scaleX: progress }}
      />
    </div>
  );
};

export default Navbar;
