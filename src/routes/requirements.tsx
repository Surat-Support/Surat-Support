import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { 
  PlusCircle, Search, Clock, MapPin, 
  Tag, X, ArrowRight, Package, Wrench, Building2, Send,
  Calendar, Sparkles, CheckCircle2, Home
} from "lucide-react";
import { PostRequirementModal } from "@/components/requirements/post-requirement-modal";
import { RequestQuoteModal, QuoteTargetRequirement } from "@/components/requirements/request-quote-modal";
import { fetchPublicRequirements, PublicRequirement } from "@/lib/requirements-server";
import launchFeatureImg2 from "@/assets/launch-feature-collaboration.jpg";
import logoImg from "@/assets/logo.png";

// Target Launch: 1st December 2026, 07:00 AM IST
const TARGET_LAUNCH_TIME = new Date("2026-12-01T07:00:00+05:30").getTime();

export const Route = createFileRoute("/requirements")({
  head: () => ({
    meta: [
      { title: "Requirements Directory — Surat Support" },
      { name: "description", content: "Search across verified industrial requirements. Post requirements and get direct quotes from suppliers across Surat Business Hub, Bharuch & Vilayat GIDC." },
      { property: "og:title", content: "Surat Requirements Directory — Surat Support" },
      { property: "og:description", content: "Connect verified buyers and industrial suppliers in Surat Business Hub." },
    ],
  }),
  component: RequirementsPage,
});

// Helper to format human-readable relative time (e.g. "Just now", "25 mins ago", "2 hours ago")
function formatTimeAgo(timestamp: number | string): string {
  if (typeof timestamp === "string" && (timestamp.includes("ago") || timestamp.includes("Yesterday"))) {
    return timestamp;
  }
  const ts = typeof timestamp === "string" ? Number(timestamp) : timestamp;
  if (!ts || isNaN(ts)) return "Recently";
  const diffMs = Date.now() - ts;
  const diffSec = Math.floor(diffMs / 1000);
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 1000 / 60);
  if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? "s" : ""} ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  const diffMonths = Math.floor(diffDays / 30);
  return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;
}

export function RequirementsPage() {
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isQuoteModalOpen, setIsQuoteModalOpen] = useState(false);
  const [selectedQuoteReq, setSelectedQuoteReq] = useState<QuoteTargetRequirement | null>(null);
  const [query, setQuery] = useState("");

  const [dbRequirements, setDbRequirements] = useState<PublicRequirement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Live countdown state for 1st December 2026, 07:00 AM IST
  const [timeLeft, setTimeLeft] = useState(() => {
    const diff = TARGET_LAUNCH_TIME - Date.now();
    if (diff <= 0) return { isLaunched: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      isLaunched: false,
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((diff / (1000 * 60)) % 60),
      seconds: Math.floor((diff / 1000) % 60),
    };
  });

  const [showLiveDirectory, setShowLiveDirectory] = useState(false);

  // Check URL parameters on mount (?preview=true, ?action=post, ?action=quote)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("preview") === "true" || params.get("action") === "post" || params.get("action") === "quote") {
        setShowLiveDirectory(true);
      }
      if (params.get("action") === "post") {
        setIsPostModalOpen(true);
      }
    }
  }, []);

  // Update countdown every second
  useEffect(() => {
    const updateCountdown = () => {
      const diff = TARGET_LAUNCH_TIME - Date.now();
      if (diff <= 0) {
        setTimeLeft({ isLaunched: true, days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          isLaunched: false,
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load live requirements from PostgreSQL
  const loadRequirements = async () => {
    try {
      setIsLoading(true);
      const res = await fetchPublicRequirements();
      if (res && res.success && Array.isArray(res.requirements)) {
        setDbRequirements(res.requirements);
      } else {
        setDbRequirements([]);
      }
    } catch (err) {
      console.error("Error loading requirements:", err);
      setDbRequirements([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequirements();
  }, []);

  // Filter requirements based on search query
  const filteredRequirements = dbRequirements.filter((req) => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      req.title.toLowerCase().includes(q) ||
      (req.specification && req.specification.toLowerCase().includes(q)) ||
      (req.category && req.category.toLowerCase().includes(q)) ||
      (req.location && req.location.toLowerCase().includes(q)) ||
      (req.reqType && req.reqType.toLowerCase().includes(q))
    );
  });

  const handleOpenQuoteModal = (req: PublicRequirement) => {
    setSelectedQuoteReq({
      id: req.id,
      reqType: req.reqType,
      title: req.title,
      specification: req.specification,
      category: req.category,
      quantity: req.quantity,
      location: req.location,
      urgency: req.urgency,
      postedAtText: formatTimeAgo(req.createdAt),
    });
    setIsQuoteModalOpen(true);
  };

  // ==========================================================
  // VIEW PRE-LAUNCH: COUNTDOWN & POSTER DETAILS VIEW (Before 1st Dec 2026, 07:00 AM IST)
  // ==========================================================
  if (!timeLeft.isLaunched && !showLiveDirectory) {
    return (
      <div className="relative min-h-screen bg-muted/20 text-foreground px-4 py-8 sm:px-6 lg:px-8 flex flex-col justify-between">
        
        {/* Subtle Ambient Background Glows */}
        <div className="absolute top-1/4 left-1/4 -z-10 h-80 w-80 rounded-full bg-accent/5 blur-[130px]" />
        <div className="absolute bottom-1/4 right-1/4 -z-10 h-96 w-96 rounded-full bg-primary/5 blur-[140px]" />

        {/* Top Navbar Header */}
        <header className="max-w-7xl mx-auto w-full flex items-center justify-between pb-6 border-b border-border/60">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-muted-foreground shadow-xs transition-all hover:bg-secondary hover:text-foreground"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Back to Website</span>
          </Link>

          <div className="flex items-center gap-3">
            <img src={logoImg} alt="Surat Support" className="h-9 sm:h-11 w-auto object-contain" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/25 px-3 py-1 text-xs font-bold text-primary">
              <Sparkles className="h-3 w-3" />
              Requirements & Supply
            </span>
          </div>
        </header>

        {/* Main Content Grid: Left Poster & Details, Right Countdown */}
        <main className="max-w-7xl mx-auto w-full py-8 sm:py-12 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT COLUMN: Poster Image 2 & Specifications (Desktop: 7 cols, Mobile: 2nd) */}
            <div className="order-2 lg:order-1 lg:col-span-7 space-y-6">
              
              {/* Full Poster Image (Feature 2 Collaboration) */}
              <div className="relative w-full overflow-hidden rounded-2xl border border-border bg-white shadow-md">
                <img
                  src={launchFeatureImg2}
                  alt="Connect Buyers & Suppliers on One Platform - Launching 1st December 2026"
                  className="w-full h-auto object-contain"
                />
              </div>

              {/* Detailed Points Below Poster */}
              <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-primary border border-primary/25">
                    <Sparkles className="h-3 w-3" />
                    New Marketplace Feature
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 border border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3" />
                    100% Free Platform
                  </span>
                </div>

                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight leading-snug">
                    Connect Buyers & Suppliers on One Platform
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    Post industrial requirements and connect with verified local suppliers for direct, transparent, and competitive quotations across Surat Business Hub, Bharuch & Vilayat GIDC.
                  </p>
                </div>

                {/* 4 Feature Highlights Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/15 text-primary text-xs">📋</span>
                      <span>Post Industrial Requirements</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Post raw materials, steel, pipes, hardware, machinery, rental equipment, or specialized industrial services.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/15 text-primary text-xs">💬</span>
                      <span>Direct Supplier Quotes</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Verified suppliers submit direct quotations with pricing, delivery timelines, and specifications via email OTP verification.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/15 text-primary text-xs">🔒</span>
                      <span>Buyer Confidentiality</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Buyer personal contact details remain confidential and protected; only vetted quotes are transmitted securely.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/15 text-primary text-xs">⚡</span>
                      <span>Swift Local Fulfillment</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Connect directly across Surat Business Hub and Bharuch district industrial zones for fast procurement without middlemen.
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* RIGHT COLUMN: Live Countdown Timer & Access Status (Desktop: 5 cols, Mobile: 1st on top) */}
            <div className="order-1 lg:order-2 lg:col-span-5 space-y-6 lg:sticky lg:top-8">
              
              {/* Countdown Card */}
              <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl text-center relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-accent via-primary to-accent" />

                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 border border-accent/30 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-accent mb-3">
                  <Clock className="h-3.5 w-3.5" />
                  Official Launch Countdown
                </div>

                <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                  Launching In
                </h2>
                <p className="text-xs text-muted-foreground mt-1 font-semibold flex items-center justify-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-accent" />
                  <span>1st December 2026 • 07:00 AM IST</span>
                </p>

                {/* 4 Counter Blocks */}
                <div className="grid grid-cols-4 gap-2 sm:gap-3 my-6 sm:my-8">
                  {/* Days */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-secondary/80 border border-border shadow-xs">
                    <span className="text-2xl sm:text-4xl font-black text-accent tracking-tight font-mono">
                      {String(timeLeft.days).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
                      Days
                    </span>
                  </div>

                  {/* Hours */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-secondary/80 border border-border shadow-xs">
                    <span className="text-2xl sm:text-4xl font-black text-foreground tracking-tight font-mono">
                      {String(timeLeft.hours).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
                      Hours
                    </span>
                  </div>

                  {/* Minutes */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-secondary/80 border border-border shadow-xs">
                    <span className="text-2xl sm:text-4xl font-black text-foreground tracking-tight font-mono">
                      {String(timeLeft.minutes).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
                      Mins
                    </span>
                  </div>

                  {/* Seconds */}
                  <div className="flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl bg-secondary/80 border border-border shadow-xs">
                    <span className="text-2xl sm:text-4xl font-black text-primary tracking-tight font-mono">
                      {String(timeLeft.seconds).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-muted-foreground mt-1">
                      Secs
                    </span>
                  </div>
                </div>

                {/* Information Callout */}
                <div className="rounded-2xl bg-muted/40 border border-border/80 p-4 text-xs text-muted-foreground text-left leading-relaxed space-y-2">
                  <div className="flex items-center gap-2 font-bold text-foreground">
                    <Sparkles className="h-4 w-4 text-accent" />
                    <span>Automated Live Activation</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Requirements and quotation matchmaking will activate automatically once the countdown reaches zero. You can already post your requirements now to receive verified quotations on launch day!
                  </p>
                </div>

                {/* Pre-Register / Actions */}
                <div className="mt-6 pt-5 border-t border-border flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 py-3 text-xs sm:text-sm font-bold text-accent-foreground shadow-sm transition-all hover:scale-[1.01] active:scale-98 cursor-pointer"
                  >
                    <PlusCircle className="h-4 w-4" />
                    <span>Post Requirement (Pre-Launch)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowLiveDirectory(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card hover:bg-secondary py-2.5 text-xs font-bold text-foreground transition-colors cursor-pointer"
                  >
                    <span>View Requirements Directory (Early Access)</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

              </div>

            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-7xl mx-auto w-full pt-8 pb-4 border-t border-border/60 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Surat Support. Verified B2B Industrial Network for Surat Business Hub.</p>
        </footer>

        {/* Post Requirement Multi-Step Modal */}
        <PostRequirementModal
          isOpen={isPostModalOpen}
          onClose={() => setIsPostModalOpen(false)}
          onRequirementPosted={() => loadRequirements()}
        />

      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-14 sm:px-6">
      
      {/* Pre-Launch Early Access Notice Bar (when previewing before official launch) */}
      {!timeLeft.isLaunched && (
        <div className="mb-6 rounded-2xl border border-accent/40 bg-accent/10 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent shrink-0" />
            <span>
              <strong>Pre-Launch Early Access Preview:</strong> Official public launch on <strong>1st Dec 2026</strong>. You can view, post, and quote requirements right now!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowLiveDirectory(false)}
            className="font-bold text-accent hover:underline shrink-0 cursor-pointer inline-flex items-center gap-1"
          >
            <Clock className="h-3.5 w-3.5" />
            <span>View Launch Countdown →</span>
          </button>
        </div>
      )}

      {/* Directory-style Header & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
            Surat requirements directory
          </h1>
          <p className="mt-2 sm:mt-3 text-xs sm:text-base text-muted-foreground leading-relaxed">
            Search across verified industrial requirements. Suppliers can search by material, service, or location.
          </p>
        </div>

        {/* Post Requirement Button in Header */}
        <button
          type="button"
          onClick={() => setIsPostModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground shadow-sm transition-transform hover:scale-[1.02] active:scale-95 shrink-0 cursor-pointer self-start sm:self-center"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Post Requirement</span>
        </button>
      </div>

      {/* Directory-style Search Bar */}
      <div className="mt-6 sm:mt-8 flex items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-sm focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 transition-all">
        <Search className="ml-2 h-5 w-5 text-muted-foreground shrink-0" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by material, product, service, category, or location..."
          className="flex-1 bg-transparent px-2 py-1.5 sm:py-2 text-xs sm:text-sm outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="rounded-md p-2 text-muted-foreground hover:bg-secondary transition-colors cursor-pointer shrink-0"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Results Header */}
      <div className="mt-8 sm:mt-10">
        <div className="flex items-center justify-between">
          <p className="text-xs sm:text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredRequirements.length}</span>{" "}
            {filteredRequirements.length === 1 ? "requirement" : "requirements"}
          </p>
          <button
            type="button"
            onClick={() => setIsPostModalOpen(true)}
            className="text-xs font-bold text-accent hover:underline inline-flex items-center gap-1 sm:hidden cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Post Requirement</span>
          </button>
        </div>

        {/* Empty State */}
        {filteredRequirements.length === 0 ? (
          <div className="mt-6 sm:mt-8 rounded-3xl border border-dashed border-border bg-card/50 p-8 sm:p-14 text-center max-w-2xl mx-auto space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent border border-accent/20">
              <Package className="h-7 w-7" />
            </div>
            <div>
              <p className="text-base sm:text-lg font-bold text-foreground">
                {query ? "No requirements found matching your search" : "No active requirements at the moment"}
              </p>
              <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
                {query 
                  ? "Try checking your spelling, using different keywords, or post a new requirement." 
                  : "Be the first to post an industrial product or service requirement and get direct competitive quotes from verified Surat suppliers."}
              </p>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setIsPostModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-accent/90 px-5 py-2.5 text-xs sm:text-sm font-bold text-accent-foreground shadow-sm transition-transform hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Post Requirement</span>
              </button>
            </div>
          </div>
        ) : (
          /* Cards Grid: 100% Identical to Directory Anatomy (Image 1) */
          <div className="mt-5 sm:mt-6 grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRequirements.map((c) => {
              const postedAtText = formatTimeAgo(c.createdAt);
              const isService = c.reqType === "service";

              return (
                <article
                  key={c.id}
                  className="flex flex-col justify-between h-full rounded-2xl border border-border bg-card p-4 sm:p-6 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-md text-left group"
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div>
                    {/* Header: Company/Requirement Icon + Title & Subtitle + Verified Badge */}
                    <div className="flex items-center gap-3">
                      <div className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 flex items-center justify-center">
                        {isService ? (
                          <Wrench className="h-6 w-6 sm:h-7 sm:w-7 text-accent/80" />
                        ) : (
                          <Building2 className="h-6 w-6 sm:h-7 sm:w-7 text-accent/80" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-base sm:text-lg font-bold leading-snug text-foreground line-clamp-1 group-hover:text-accent transition-colors" title={c.title}>
                          {c.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate font-medium">
                          {isService ? "Industrial Service Requirement" : "Industrial Material Requirement"}
                        </p>
                      </div>

                      <span className="shrink-0 self-start mt-0.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent border border-accent/25">
                        Verified
                      </span>
                    </div>

                    {/* Uniform Category & Quantity Tags Row */}
                    <div className="mt-3 h-7 flex items-center gap-1.5 overflow-hidden flex-nowrap">
                      {c.category && (
                        <span 
                          title={c.category}
                          className="inline-flex items-center gap-1 rounded-lg bg-secondary/80 px-2 py-0.5 text-[10px] font-medium text-secondary-foreground border border-border/80 max-w-[130px] truncate shadow-2xs shrink-0"
                        >
                          <Tag className="h-3 w-3 shrink-0 text-muted-foreground" />
                          <span className="truncate">{c.category}</span>
                        </span>
                      )}

                      {!isService && c.quantity && (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent border border-accent/20 shrink-0">
                          Qty: {c.quantity}
                        </span>
                      )}

                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                        ● {c.status || "Open"}
                      </span>
                    </div>

                    {/* Description - Fixed 2-line height */}
                    <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed h-9 overflow-hidden">
                      {c.specification}
                    </p>

                    {/* Location */}
                    <div className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                      <span className="truncate font-medium">{c.location}</span>
                    </div>
                  </div>

                  {/* Card Actions: Urgency + "Request quote" Button */}
                  <div className="mt-5 pt-4 flex items-center justify-between gap-2 border-t border-border/60">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span>Urgency: <strong className={c.urgency?.toLowerCase().includes("immediate") ? "text-amber-600 dark:text-amber-400 font-bold" : "text-foreground font-bold"}>{c.urgency || "Immediate"}</strong></span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenQuoteModal(c)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-accent hover:bg-accent/90 px-3.5 py-1.5 text-xs font-bold text-accent-foreground shadow-xs transition-transform active:scale-95 cursor-pointer shrink-0"
                    >
                      <span>Request quote</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Action Button for Mobile Screens */}
      <div className="fixed bottom-20 right-4 sm:hidden z-30">
        <button
          type="button"
          onClick={() => setIsPostModalOpen(true)}
          className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-xs font-bold text-accent-foreground shadow-xl active:scale-95 transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Post Requirement</span>
        </button>
      </div>

      {/* Post Requirement Multi-Step Modal */}
      <PostRequirementModal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        onRequirementPosted={() => loadRequirements()}
      />

      {/* Request Quote Modal (Ready for form fields in next step) */}
      <RequestQuoteModal
        isOpen={isQuoteModalOpen}
        onClose={() => setIsQuoteModalOpen(false)}
        requirement={selectedQuoteReq}
      />

    </div>
  );
}
