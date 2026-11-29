import { ArrowUpRight, Info, Mail } from "lucide-react";
import jbLogo from "@/assets/brand/jb-agile-lockup-transparent-warm.png";
import logo from "@/assets/brand/nigehbaan-logo.png";

const CONTACT_URL = "https://jb-agiledev.com/contact";
const EMAIL = "jawad@jb-agiledev.com";

const sections = [
  ["Regulation", "/#regulation"],
  ["Capabilities", "/#capabilities"],
  ["Architecture", "/#architecture"],
  ["Built in", "/#built-in"],
  ["Ownership", "/#ownership"],
];

const heading = "mb-4 text-[14px] font-semibold text-ink";
const link = "text-[15px] text-ink-body transition-colors hover:text-white";

/** Site footer: brand, page links and contact, then a legal bar. `note` adds a page-specific disclaimer. */
const Footer = ({ note }: { note?: string }) => {
  return (
    <footer className="relative border-t border-line bg-[linear-gradient(180deg,#0e1117,#0a0c10)]">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(57,135,229,0.6),rgba(34,211,238,0.5),transparent)]"
      />
      <div className="container">
        <div className="grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1.1fr] lg:gap-16">
          <div className="max-w-sm">
            <a href="/" className="inline-flex items-center gap-2.5">
              <img src={logo} alt="" width={30} height={30} className="h-[30px] w-[30px]" />
              <span className="text-[17px] font-semibold tracking-[-0.02em] text-ink">Nigehbaan Systems</span>
            </a>
            <p className="mt-4 text-[15px] leading-[1.65] text-ink-body">
              Audit evidence for security monitoring duties. Runs inside your boundary and never calls home.
            </p>
            <a
              href="https://jb-agiledev.com"
              className="group mt-7 inline-flex items-center gap-5 rounded-2xl border border-white/[0.14] bg-white/[0.04] px-5 py-4 transition-colors hover:border-white/[0.28] hover:bg-white/[0.06]"
            >
              <img src={jbLogo} alt="JB Agile" className="h-10 w-auto" />
              <span className="border-l border-white/[0.16] pl-5 text-[14px] leading-snug text-ink-body">
                A JB Agile
                <br />
                product
              </span>
            </a>
          </div>

          <nav aria-label="Footer">
            <p className={heading}>Explore</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 md:grid-cols-1">
              {sections.map(([label, href]) => (
                <li key={href}>
                  <a href={href} className={link}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={heading}>Get in touch</p>
            <a href={`mailto:${EMAIL}`} className={`inline-flex items-center gap-2 ${link}`}>
              <Mail size={16} strokeWidth={1.8} className="text-link" aria-hidden="true" />
              {EMAIL}
            </a>
            <div className="mt-5">
              <a href={CONTACT_URL} className="btn btn-primary btn-sm h-10 px-5">
                Request a briefing
                <ArrowUpRight size={15} strokeWidth={2} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {note && (
          <p className="flex items-start gap-2 border-t border-line py-5 text-[13px] leading-relaxed text-ink-secondary">
            <Info size={15} strokeWidth={1.8} className="mt-0.5 shrink-0" aria-hidden="true" />
            {note}
          </p>
        )}

        <div className="flex flex-col gap-4 border-t border-line py-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13.5px] text-ink-secondary">© {new Date().getFullYear()} JB Agile. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <a href="https://jb-agiledev.com" className="text-[13.5px] text-ink-secondary transition-colors hover:text-white">
              jb-agiledev.com
            </a>
            <a href="https://jb-agiledev.com/privacy-policy" className="text-[13.5px] text-ink-secondary transition-colors hover:text-white">
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
