import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useState, useEffect, useMemo } from "react";
import { 
  getServiceWebsites, 
  initializeServiceWebsites, 
  getServiceWebsiteByIdOrSlug,
  slugifyWebsiteTitle,
  ServiceWebsiteItem,
  subscribeToStore,
  triggerBackgroundSync
} from "@/lib/business-store";
import { 
  ExternalLink, 
  ArrowLeft,
  Check, 
  Star, 
  Globe, 
  MessageSquare,
  Share2,
  Copy,
  CheckCheck,
  Building2,
  ShieldCheck,
  Zap,
  Smartphone,
  Search,
  Layers,
  ArrowRight,
  PhoneCall,
  Sparkles,
  Clock,
  BadgeCheck,
  Shield,
  Tag
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/services/$serviceId")({
  head: () => ({
    meta: [
      { title: "Demo Website Details — Surat Support" },
      { 
        name: "description", 
        content: "Detailed specifications, features, and live demo preview of Surat Business Hub industrial business websites." 
      },
      { property: "og:title", content: "Industrial Business Website Demo — Surat Support" },
      { property: "og:description", content: "Explore live features, catalog support, and RFQ WhatsApp integration built for Surat industries." },
    ],
  }),
  component: ServiceDetailPage,
});

export function ServiceDetailPage() {
  const params = useParams({ from: "/services/$serviceId" });
  const serviceIdOrSlug = params.serviceId;

  const [websites, setWebsites] = useState<ServiceWebsiteItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [inquiryName, setInquiryName] = useState("");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [inquiryCompany, setInquiryCompany] = useState("");
  const [inquiryMessage, setInquiryMessage] = useState("");
  const [inquirySent, setInquirySent] = useState(false);

  useEffect(() => {
    initializeServiceWebsites();
    setWebsites(getServiceWebsites());
    triggerBackgroundSync();

    const unsubscribe = subscribeToStore(() => {
      setWebsites(getServiceWebsites());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Find the exact item using ID or Slug
  const currentWebsite = useMemo(() => {
    return getServiceWebsiteByIdOrSlug(serviceIdOrSlug);
  }, [websites, serviceIdOrSlug]);

  // Related other demo websites (same category or others)
  const relatedWebsites = useMemo(() => {
    if (!currentWebsite) return [];
    return websites
      .filter((w) => w.id !== currentWebsite.id && w.status === "active")
      .slice(0, 3);
  }, [websites, currentWebsite]);

  const handleCopyLink = () => {
    if (!currentWebsite) return;
    const demoUrl = currentWebsite.url || window.location.href;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(demoUrl);
      setCopied(true);
      toast.success(`Demo link for "${currentWebsite.title}" copied! (${demoUrl})`);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleWhatsAppShare = () => {
    if (!currentWebsite) return;
    const shareText = `Check out this industrial website demo: "${currentWebsite.title}" on Surat Support:\n${window.location.href}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  const getWhatsAppOrderLink = (websiteTitle?: string) => {
    const title = websiteTitle || currentWebsite?.title || "Custom Website";
    const text = `Hello Surat Support team, I checked the demo page for "${title}" (${window.location.href}) and I would like to get a similar website created for my company. Please share package details and timeline.`;
    return `https://wa.me/919601574966?text=${encodeURIComponent(text)}`;
  };

  const handleOpenDemo = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleQuickInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryName.trim() || !inquiryPhone.trim()) {
      toast.error("Please enter your name and phone number.");
      return;
    }

    const text = `*New Website Inquiry via Surat Support*\n\n*Service Demo:* ${currentWebsite?.title || "Custom Website"}\n*Page Link:* ${window.location.href}\n*Name:* ${inquiryName.trim()}\n*Company:* ${inquiryCompany.trim() || "N/A"}\n*Phone:* ${inquiryPhone.trim()}\n*Message:* ${inquiryMessage.trim() || "Interested in this website solution."}`;
    
    window.open(`https://wa.me/919601574966?text=${encodeURIComponent(text)}`, "_blank");
    setInquirySent(true);
    toast.success("Inquiry launched via WhatsApp!");
  };

  // Not found fallback
  if (!currentWebsite) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary text-muted-foreground mb-4">
          <Globe className="h-8 w-8" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold">Demo Website Not Found</h1>
        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
          The demo website you are looking for might have been updated or moved.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse All Services & Demos
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Contact Support
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-xs sm:text-sm text-muted-foreground mb-6 overflow-x-auto whitespace-nowrap py-1">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span>/</span>
        <Link to="/services" className="hover:text-foreground transition-colors">
          Services
        </Link>
        <span>/</span>
        <span className="font-semibold text-foreground truncate max-w-[200px] sm:max-w-md">
          {currentWebsite.title}
        </span>
      </nav>

      {/* Back Button */}
      <div className="mb-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all demo websites
        </Link>
      </div>

      {/* Hero Header */}
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 h-64 w-64 rounded-full bg-primary/5 blur-3xl pointer-events-none" />

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
            {currentWebsite.category}
          </span>
          {currentWebsite.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 px-3 py-1 text-xs font-bold">
              <Star className="h-3.5 w-3.5 fill-current" /> Featured Solution
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-3 py-1 text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" /> Verified Surat Demo
          </span>
        </div>

        <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground">
          {currentWebsite.title}
        </h1>

        {currentWebsite.tagline && (
          <p className="mt-3 text-base sm:text-xl font-medium text-muted-foreground max-w-4xl">
            {currentWebsite.tagline}
          </p>
        )}

        {/* Top Quick Actions Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-3 pt-5 border-t border-border">
          <button
            onClick={() => handleOpenDemo(currentWebsite.url)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <ExternalLink className="h-4 w-4" />
            Open Live Demo Website
          </button>

          <a
            href={getWhatsAppOrderLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md transition-all hover:scale-[1.02] cursor-pointer"
          >
            <MessageSquare className="h-4 w-4" />
            Order on WhatsApp
          </a>

          <button
            onClick={handleCopyLink}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-secondary/80 hover:bg-secondary px-4 py-2.5 text-xs sm:text-sm font-semibold text-secondary-foreground transition-colors cursor-pointer"
            title={`Copy project demo link (${currentWebsite.url})`}
          >
            {copied ? <CheckCheck className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? "Demo Link Copied!" : "Copy Demo Link"}
          </button>

          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card hover:bg-secondary px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground transition-colors cursor-pointer"
            title="Share on WhatsApp"
          >
            <Share2 className="h-4 w-4 text-emerald-600" />
            Share on WhatsApp
          </button>
        </div>
      </div>

      {/* Main Balanced 2-Column Grid */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 items-start">
        
        {/* LEFT COLUMN: Visual Showcase, Full Description & Capabilities Checklist (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Live Preview Browser Showcase */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
            {/* Fake Browser Toolbar */}
            <div className="flex items-center justify-between border-b border-border bg-secondary/60 px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-red-400/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-amber-400/80 inline-block" />
                <span className="h-3 w-3 rounded-full bg-emerald-400/80 inline-block" />
              </div>
              <div className="flex items-center gap-2 rounded-md bg-card/80 px-3 py-1 text-xs text-muted-foreground max-w-[240px] sm:max-w-md truncate border border-border/50 font-mono">
                <Globe className="h-3 w-3 text-primary shrink-0" />
                <span className="truncate">{currentWebsite.url}</span>
              </div>
              <button
                onClick={() => handleOpenDemo(currentWebsite.url)}
                className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                Visit Demo <ExternalLink className="h-3 w-3" />
              </button>
            </div>

            {/* Thumbnail Image with Live Action Overlay */}
            <div className="relative aspect-[16/10] w-full bg-secondary overflow-hidden group">
              <img
                src={currentWebsite.thumbnailUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&q=80"}
                alt={currentWebsite.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5 sm:p-6">
                <p className="text-white font-bold text-sm sm:text-base drop-shadow-sm">
                  {currentWebsite.title}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    onClick={() => handleOpenDemo(currentWebsite.url)}
                    className="inline-flex items-center gap-2 rounded-lg bg-white text-slate-900 px-4 py-2 text-xs font-bold shadow-lg hover:bg-white/90 transition-all cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-primary" />
                    Launch Live Demo Preview
                  </button>
                  <a
                    href={getWhatsAppOrderLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-lg hover:bg-emerald-700 transition-all"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Inquire for this template
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Detailed Description Section */}
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
              <Layers className="h-5 w-5 text-primary" />
              Website Description & Overview
            </h2>
            <div className="mt-4 text-muted-foreground text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words bg-secondary/20 p-4 rounded-xl border border-border/60">
              {currentWebsite.description}
            </div>
          </div>

          {/* 3. Included Features & Capabilities Checklist */}
          {currentWebsite.features && currentWebsite.features.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between gap-2 mb-2">
                <h2 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  Included Capabilities & Features
                </h2>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-600 border border-emerald-500/20">
                  {currentWebsite.features.length} Modules
                </span>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground">
                All these modules are ready-to-deploy and will be customized with your company logo, catalogs, and plant contact details.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {currentWebsite.features.map((feature, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 rounded-xl border border-border bg-secondary/30 p-3.5 text-sm transition-colors hover:border-primary/50 hover:bg-secondary/50 shadow-2xs"
                  >
                    <div className="h-5 w-5 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                    <span className="font-medium text-foreground text-xs sm:text-sm leading-snug">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. Why Choose Surat Support Digital Portal */}
          <div className="rounded-2xl border border-border bg-gradient-to-br from-card to-secondary/30 p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Complete Package Inclusions
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs sm:text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                <span>Custom .com / .in Domain Setup</span>
              </div>
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                <span>High-Speed SSL & Cloud CDN</span>
              </div>
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                <span>Google Search Indexing & Meta Tags</span>
              </div>
              <div className="flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary shrink-0" />
                <span>1-Year Free Maintenance & Updates</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Quick Order Card, Tags, Technical Specs, Inquiry Form & Guarantees (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* 1. Quick Order & Turnaround Banner */}
          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-6 shadow-sm relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30 px-3 py-1 text-xs font-bold">
                <Clock className="h-3.5 w-3.5" /> 48-72 Hours Delivery
              </span>
              <span className="text-xs font-semibold text-muted-foreground">
                Surat Support Verified
              </span>
            </div>

            <h3 className="text-lg font-extrabold text-foreground">
              Get A Similar Website For Your Business
            </h3>
            <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              We convert this exact demo layout tailored for your factory, warehouse, or industrial service in Surat Business Hub.
            </p>

            <div className="mt-5 space-y-2.5">
              <a
                href={getWhatsAppOrderLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs sm:text-sm font-bold text-primary-foreground shadow-md transition-all hover:scale-[1.02] cursor-pointer"
              >
                <MessageSquare className="h-4 w-4" />
                Order This Website on WhatsApp
              </a>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleOpenDemo(currentWebsite.url)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card hover:bg-secondary px-3 py-2.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </button>

                <button
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card hover:bg-secondary px-3 py-2.5 text-xs font-semibold text-foreground transition-colors cursor-pointer"
                  title={`Copy live demo link: ${currentWebsite.url}`}
                >
                  {copied ? <CheckCheck className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Demo Copied!" : "Copy Link"}
                </button>
              </div>
            </div>
          </div>

          {/* 2. Industry Sectors & Keywords Tags (Shifted to Right Column) */}
          {currentWebsite.tags && currentWebsite.tags.length > 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                <Tag className="h-4 w-4 text-primary" />
                Industry Sectors & Tags
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {currentWebsite.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground border border-border/60"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 3. Technical & Performance Standards (Shifted to Right Column) */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2 mb-4">
              <Zap className="h-4 w-4 text-amber-500" />
              Technical & Performance Standards
            </h3>
            
            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-secondary/20 p-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Mobile-First 60fps Experience</h4>
                  <p className="mt-0.5 text-muted-foreground leading-relaxed text-[11px]">
                    Optimized for fast loading on 4G/5G for site engineers & purchase managers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-secondary/20 p-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                  <Search className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Local Surat SEO Optimization</h4>
                  <p className="mt-0.5 text-muted-foreground leading-relaxed text-[11px]">
                    Structured meta tags and GIDC keywords for top rank in Google searches.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-secondary/20 p-3">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">WhatsApp RFQ Lead Integration</h4>
                  <p className="mt-0.5 text-muted-foreground leading-relaxed text-[11px]">
                    Quotes and RFQs delivered directly to your company sales mobile numbers.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-secondary/20 p-3">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground">Surat Directory Verified Placement</h4>
                  <p className="mt-0.5 text-muted-foreground leading-relaxed text-[11px]">
                    Priority listing with verified badge on official Surat Support directory.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Quick Inquiry & Lead Form */}
          <div className="rounded-2xl border border-border bg-card p-6 shadow-md">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary mb-2">
              <Sparkles className="h-3 w-3" /> Instant Callback Request
            </div>
            <h3 className="text-lg font-bold text-foreground">
              Request A Custom Quote
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Fill details below to get quotation & demo customization.
            </p>

            <form onSubmit={handleQuickInquirySubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={inquiryName}
                  onChange={(e) => setInquiryName(e.target.value)}
                  placeholder="e.g. Rajesh Patel"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  Company / Firm Name
                </label>
                <input
                  type="text"
                  value={inquiryCompany}
                  onChange={(e) => setInquiryCompany(e.target.value)}
                  placeholder="e.g. Patel Engineering Works"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={inquiryPhone}
                  onChange={(e) => setInquiryPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-foreground mb-1">
                  Specific Requirements or Notes
                </label>
                <textarea
                  rows={2}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder={`Need website like "${currentWebsite.title}" with our product list.`}
                  className="w-full rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground outline-none focus:border-primary resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm transition-all hover:scale-[1.01] cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Submit Inquiry via WhatsApp
              </button>
            </form>
          </div>

          {/* 5. Surat Support Direct Contact Hotline Card */}
          <div className="rounded-2xl border border-border bg-secondary/30 p-5 space-y-2.5 text-xs text-muted-foreground shadow-2xs">
            <div className="flex items-center justify-between pb-2 border-b border-border/60">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-emerald-600" />
                Surat Support Office
              </span>
              <span className="text-[10px] text-emerald-600 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Direct Hotline:</span>
              <a href="tel:+919601574966" className="font-semibold text-foreground hover:text-primary flex items-center gap-1">
                <PhoneCall className="h-3.5 w-3.5 text-primary" /> +91 96015 74966
              </a>
            </div>
            <div className="flex items-center justify-between">
              <span>Email:</span>
              <a href="mailto:support@dahejsupport.com" className="font-semibold text-foreground hover:text-primary">
                support@dahejsupport.com
              </a>
            </div>
            <div className="flex items-center justify-between">
              <span>Coverage:</span>
              <span className="font-medium text-foreground">Dahej GIDC, Bharuch, Gujarat 392130</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Related Websites Carousel / Grid */}
      {relatedWebsites.length > 0 && (
        <div className="mt-16 pt-10 border-t border-border">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                More Industry Demos
              </span>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-1">
                Explore Other Website Templates
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View all ({websites.length}) <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedWebsites.map((item) => {
              const itemSlug = slugifyWebsiteTitle(item.title);
              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary shadow-xs"
                >
                  <Link
                    to="/services/$serviceId"
                    params={{ serviceId: itemSlug || item.id }}
                    className="group aspect-[16/10] w-full overflow-hidden rounded-lg bg-secondary mb-3 block"
                  >
                    <img
                      src={item.thumbnailUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&q=80"}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      loading="lazy"
                    />
                  </Link>

                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground">
                      {item.category}
                    </span>
                    {item.featured && (
                      <span className="text-[10px] font-bold text-amber-500 flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    )}
                  </div>

                  <Link
                    to="/services/$serviceId"
                    params={{ serviceId: itemSlug || item.id }}
                    className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-1 text-sm"
                  >
                    {item.title}
                  </Link>

                  <p className="mt-1 text-xs text-muted-foreground line-clamp-2 flex-1">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-border">
                    <Link
                      to="/services/$serviceId"
                      params={{ serviceId: itemSlug || item.id }}
                      className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1"
                    >
                      View Page <ArrowRight className="h-3 w-3" />
                    </Link>

                    <button
                      onClick={() => handleOpenDemo(item.url)}
                      className="inline-flex items-center gap-1 rounded bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground hover:bg-secondary/80 cursor-pointer"
                    >
                      Live Demo <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
