import { Link, useLocation } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import {
  Menu,
  X,
  Sparkles,
  ArrowRight,
  Building2,
  ChevronDown,
  Info,
  BookOpen,
  PhoneCall
} from "lucide-react";
import logoImg from "@/assets/logo.png";

// Full list used for mobile navigation (restored exactly as before)
const ALL_NAV = [
  { to: "/", label: "Home" },
  { to: "/directory", label: "Directory" },
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/accounting", label: "Accounting" },
  { to: "/contact", label: "Contact" },
  { to: "/brochure", label: "Brochure" },
] as const;

// Desktop primary visible links (spacious & decluttered)
const DESKTOP_PRIMARY_NAV = [
  { to: "/", label: "Home" },
  { to: "/directory", label: "Directory" },
  { to: "/services", label: "Services" },
  { to: "/accounting", label: "Accounting" },
] as const;

// Desktop "More" dropdown links
const DESKTOP_MORE_NAV = [
  { to: "/about", label: "About Us", description: "Our vision & PCPIR mission", icon: Info },
  { to: "/brochure", label: "Digital Brochure", description: "Interactive 3D presentation", icon: BookOpen },
  { to: "/contact", label: "Contact & Support", description: "Helpline & 24/7 assistance", icon: PhoneCall },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const currentPath = location.pathname;

  const isMoreActive = DESKTOP_MORE_NAV.some((item) => currentPath === item.to || currentPath.startsWith(item.to + "/"));

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center shrink-0 pr-2 lg:pr-4">
          <img src={logoImg} alt="Surat Support" className="h-9 lg:h-10 w-auto object-contain" />
        </Link>

        {/* Desktop Navigation - Spacious, Decluttered & Clean */}
        <nav className="hidden items-center gap-2 lg:gap-3 xl:gap-4 md:flex">
          {/* Primary Nav Links */}
          <div className="flex items-center gap-1 xl:gap-1.5">
            {DESKTOP_PRIMARY_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-lg px-2.5 xl:px-3 py-1.5 text-xs xl:text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground"
                activeProps={{ className: "text-foreground font-semibold bg-secondary/80" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}

            {/* Desktop More Dropdown for About, Brochure, Contact */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className={`flex items-center gap-1 rounded-lg px-2.5 xl:px-3 py-1.5 text-xs xl:text-sm font-medium transition-colors hover:bg-secondary/70 hover:text-foreground outline-none cursor-pointer ${isMoreActive ? "text-foreground font-semibold bg-secondary/80" : "text-muted-foreground"
                  }`}
              >
                <span>More</span>
                <ChevronDown className={`h-3.5 w-3.5 opacity-60 transition-transform duration-200 ${moreOpen ? "rotate-180" : ""}`} />
              </button>

              {moreOpen && (
                <div className="absolute right-0 top-full pt-1.5 z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                  <div className="w-56 rounded-xl border border-border/80 bg-background/98 p-1.5 shadow-xl backdrop-blur-md">
                    {DESKTOP_MORE_NAV.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setMoreOpen(false)}
                          className="flex items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-secondary text-left w-full group"
                        >
                          <Icon className="h-4 w-4 mt-0.5 text-accent shrink-0 transition-transform group-hover:scale-110" />
                          <div className="flex flex-col">
                            <span className="text-xs font-semibold text-foreground">{item.label}</span>
                            <span className="text-[10px] text-muted-foreground">{item.description}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Vertical Separator Divider */}
          <div className="h-5 w-px bg-border/80 mx-1 xl:mx-2" />

          {/* Action CTAs */}
          <div className="flex items-center gap-2 xl:gap-2.5 shrink-0">
            {/* Shimmering Requirements Button */}
            <Link
              to="/requirements"
              className="relative overflow-hidden inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-gradient-to-r from-amber-500/10 via-orange-500/15 to-amber-500/10 px-2.5 xl:px-3 py-1.5 text-xs xl:text-sm font-bold text-amber-700 dark:text-amber-400 shadow-2xs transition-all hover:scale-105 active:scale-95 group shrink-0"
              activeProps={{ className: "border-accent ring-2 ring-accent/30" }}
            >
              <span className="shiny-button-shimmer" />
              <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span className="relative z-10 font-bold">Requirements</span>
              <span className="relative z-10 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-1.5 py-0.2 text-[9px] font-black uppercase text-slate-950 tracking-wider shadow-2xs">
                New
              </span>
            </Link>

            {/* Shimmering Company Portal Button */}
            <Link
              to="/company"
              className="relative overflow-hidden inline-flex items-center gap-1.5 rounded-lg border border-blue-500/50 bg-gradient-to-r from-blue-500/10 via-indigo-500/15 to-blue-500/10 px-2.5 xl:px-3 py-1.5 text-xs xl:text-sm font-bold text-blue-700 dark:text-blue-400 shadow-2xs transition-all hover:scale-105 active:scale-95 group shrink-0"
              activeProps={{ className: "border-primary text-primary bg-secondary ring-2 ring-primary/30" }}
            >
              <span className="shiny-button-shimmer" />
              <Building2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="relative z-10 font-bold">Company Portal</span>
              <span className="relative z-10 rounded-full bg-blue-600 px-1.5 py-0.2 text-[9px] font-black uppercase text-white tracking-wider shadow-2xs">
                New
              </span>
            </Link>

            {/* List Your Business Button */}
            <Link
              to="/list-business"
              className="inline-flex items-center rounded-lg bg-accent px-3 xl:px-4 py-2 text-xs xl:text-sm font-semibold text-accent-foreground shadow-xs transition-transform hover:scale-[1.02] shrink-0"
            >
              List your business
            </Link>
          </div>
        </nav>

        {/* Mobile Hamburger Toggle Button */}
        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden hover:bg-secondary/60"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu Drawer - RESTORED EXACTLY AS IT WAS BEFORE */}
      {open && (
        <div className="border-t border-border/60 bg-background/98 backdrop-blur-md md:hidden animate-in slide-in-from-top-2 duration-200 shadow-xl">
          <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-4">
            {ALL_NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                activeProps={{ className: "text-foreground bg-secondary font-bold" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-border/60 mt-1 flex flex-col gap-2">
              {/* Mobile Continuous Shimmering Company Portal Button */}
              <Link
                to="/company"
                onClick={() => setOpen(false)}
                className="relative overflow-hidden flex items-center justify-between rounded-xl border border-blue-500/50 bg-gradient-to-r from-blue-500/15 via-indigo-500/20 to-blue-500/15 px-4 py-3 text-sm font-bold text-blue-700 dark:text-blue-400 shadow-xs active:scale-95 group"
              >
                <span className="shiny-button-shimmer" />
                <div className="relative z-10 flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Company Portal</span>
                </div>
                <span className="relative z-10 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-black uppercase text-white tracking-wider shadow-2xs">
                  New
                </span>
              </Link>

              <Link
                to="/list-business"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-bold text-accent-foreground shadow-md transition-transform active:scale-95"
              >
                List your business <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
