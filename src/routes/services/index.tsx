import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { 
  getServiceWebsites, 
  initializeServiceWebsites, 
  slugifyWebsiteTitle,
  ServiceWebsiteItem,
  subscribeToStore,
  triggerBackgroundSync
} from "@/lib/business-store";
import { 
  ExternalLink, 
  Info, 
  Search, 
  X, 
  ArrowRight,
  Check, 
  Star, 
  Globe, 
  MessageSquare,
  Share2,
  Copy,
  CheckCheck,
  Eye,
  Calculator,
  GraduationCap
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Services & Demo Websites — Surat Support" },
      { 
        name: "description", 
        content: "Explore live demo business websites built for Surat industrial suppliers, fabricators, chemical distributors, and service providers." 
      },
      { property: "og:title", content: "Services & Demo Websites — Surat Support" },
      { property: "og:description", content: "Live demo business websites and web development services tailored for Surat Business Hub industries." },
    ],
  }),
  component: ServicesPage,
});

export function ServicesPage() {
  const [websites, setWebsites] = useState<ServiceWebsiteItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [viewingWebsite, setViewingWebsite] = useState<ServiceWebsiteItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  // Filter only active websites for public view
  const activeWebsites = useMemo(() => {
    return websites.filter((w) => w.status === "active");
  }, [websites]);

  // Extract unique categories for filter chips
  const categories = useMemo(() => {
    const cats = new Set<string>();
    activeWebsites.forEach((w) => {
      if (w.category) cats.add(w.category);
    });
    return Array.from(cats);
  }, [activeWebsites]);

  // Filtered websites based on search query and category
  const filteredWebsites = useMemo(() => {
    return activeWebsites.filter((w) => {
      const matchesCategory = selectedCategory === "all" || w.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        w.title.toLowerCase().includes(q) ||
        (w.tagline && w.tagline.toLowerCase().includes(q)) ||
        w.description.toLowerCase().includes(q) ||
        w.category.toLowerCase().includes(q) ||
        (w.tags && w.tags.some(t => t.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });
  }, [activeWebsites, selectedCategory, searchQuery]);

  const handleOpenDemo = (url: string) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopyWebsiteLink = (item: ServiceWebsiteItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const demoUrl = item.url || `${typeof window !== "undefined" ? window.location.origin : ""}/services/${slugifyWebsiteTitle(item.title) || item.id}`;

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(demoUrl);
      setCopiedId(item.id);
      toast.success(`Demo link for "${item.title}" copied! (${demoUrl})`);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };

  const getWhatsAppOrderLink = (websiteTitle?: string) => {
    const text = websiteTitle 
      ? `Hello Surat Support team, I saw the live demo for "${websiteTitle}" on your Services page and would like to build a similar custom website for my company. Please share details and pricing packages.`
      : `Hello Surat Support team, I am interested in building a custom business website for my company. Please share details and pricing packages.`;
    return `https://wa.me/919601574966?text=${encodeURIComponent(text)}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      {/* Header */}
      <div className="max-w-3xl">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
          Services
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
          Business websites & demos
        </h1>
        <p className="mt-3 text-muted-foreground text-base sm:text-lg">
          Explore ready-to-use business website demos tailored for Surat Business Hub industries. Click on any website to view its <strong>dedicated description page</strong>, test the <strong>live demo</strong>, or share it directly.
        </p>
      </div>

      {/* Accounting & Placement Spotlight Banner */}
      <div className="mt-8 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/10 via-background to-secondary/40 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="h-11 w-11 rounded-xl bg-primary/15 flex items-center justify-center text-primary shrink-0 mt-0.5">
            <Calculator className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-bold text-primary uppercase">
                New Service
              </span>
              <span className="text-xs font-semibold text-muted-foreground">Accounting Placement Portal</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-foreground mt-0.5">
              Looking for an Accounting Job or Need to Hire an Accountant?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Students & job seekers can register for accounting jobs, and companies can post requirements to hire accountants.
            </p>
          </div>
        </div>

        <Link
          to="/accounting"
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground shadow-sm transition-transform hover:scale-105 shrink-0"
        >
          Open Accounting Portal <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Search bar */}
      <div className="mt-8 flex items-center gap-2 rounded-lg border border-border bg-card p-2 shadow-sm">
        <Search className="ml-2 h-5 w-5 text-muted-foreground" />
        <input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search demo websites by name, sector, or service…"
          className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery("")}
            className="rounded-md p-2 text-muted-foreground hover:bg-secondary cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category Chips */}
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
            selectedCategory === "all"
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
          }`}
        >
          All Demos ({activeWebsites.length})
        </button>
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(active ? "all" : cat)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Results Header */}
      <div className="mt-10">
        <p className="text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filteredWebsites.length}</span>{" "}
          {filteredWebsites.length === 1 ? "demo website" : "demo websites"}
          {selectedCategory !== "all" ? <> in <span className="font-semibold text-foreground">{selectedCategory}</span></> : null}
        </p>

        {filteredWebsites.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-border p-12 text-center">
            <p className="text-lg font-semibold">No demo websites found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different search query or reset the filter.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 md:grid-cols-2">
            {filteredWebsites.map((item) => {
              const slug = slugifyWebsiteTitle(item.title) || item.id;
              const isCopied = copiedId === item.id;

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary group shadow-xs"
                >
                  {/* Clickable Image Thumbnail to Dedicated Page */}
                  <Link
                    to="/services/$serviceId"
                    params={{ serviceId: slug }}
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-lg border border-border bg-secondary mb-4 block group-hover:shadow-md transition-shadow"
                  >
                    <img
                      src={item.thumbnailUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80"}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    {item.featured && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-amber-500/90 text-white px-2 py-0.5 text-[10px] font-bold shadow-xs">
                        <Star className="h-3 w-3 fill-current" /> Featured
                      </span>
                    )}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-900 shadow-md">
                        <Eye className="h-3.5 w-3.5 text-primary" /> View Details Page
                      </span>
                    </div>
                  </Link>

                  {/* Title & Category */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <Link
                        to="/services/$serviceId"
                        params={{ serviceId: slug }}
                        className="text-lg font-semibold leading-tight text-foreground hover:text-primary transition-colors truncate block"
                      >
                        {item.title}
                      </Link>
                      {item.tagline && (
                        <p className="text-xs text-muted-foreground mt-0.5 truncate">
                          {item.tagline}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-medium text-secondary-foreground shrink-0 whitespace-nowrap">
                      {item.category}
                    </span>
                  </div>

                  {/* Description */}
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed flex-1 line-clamp-2 break-words">
                    {item.description}
                  </p>

                  {/* Tags */}
                  {item.tags && item.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {item.tags.slice(0, 3).map((tag, idx) => (
                        <span
                          key={idx}
                          className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                      {item.tags.length > 3 && (
                        <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                          +{item.tags.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Buttons: View Dedicated Page, Live Demo & Copy Link */}
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-2 pt-4 border-t border-border">
                    <Link
                      to="/services/$serviceId"
                      params={{ serviceId: slug }}
                      className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-secondary px-3 py-2 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80 hover:text-primary transition-colors"
                    >
                      <Info className="h-3.5 w-3.5" />
                      View Page
                    </Link>

                    <button
                      onClick={() => handleOpenDemo(item.url)}
                      className="sm:col-span-5 inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition-transform hover:scale-[1.02] cursor-pointer"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Live Demo
                    </button>

                    <button
                      onClick={(e) => handleCopyWebsiteLink(item, e)}
                      className="sm:col-span-2 inline-flex items-center justify-center rounded-md border border-border bg-card px-2 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors cursor-pointer"
                      title="Copy shareable page link"
                    >
                      {isCopied ? (
                        <CheckCheck className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Share2 className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* More Info Details Modal (for quick pop-up inspection) */}
      {viewingWebsite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-card rounded-2xl border border-border p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close Button */}
            <button
              onClick={() => setViewingWebsite(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-1.5 hover:bg-secondary transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-start gap-3.5 pb-4 border-b border-border pr-8">
              <div className="h-12 w-12 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
                <Globe className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold leading-tight text-foreground">
                  {viewingWebsite.title}
                </h3>
                {viewingWebsite.tagline && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {viewingWebsite.tagline}
                  </p>
                )}
                <div className="mt-1.5">
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-secondary-foreground">
                    {viewingWebsite.category}
                  </span>
                </div>
              </div>
            </div>

            {/* Thumbnail Preview */}
            <div className="mt-4 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-secondary">
              <img
                src={viewingWebsite.thumbnailUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80"}
                alt={viewingWebsite.title}
                className="h-full w-full object-cover"
              />
            </div>

            {/* Modal Content */}
            <div className="mt-5 space-y-4 text-sm text-foreground">
              {/* Description */}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Description
                </span>
                <p className="mt-1 text-muted-foreground leading-relaxed bg-secondary/30 p-3 rounded-lg border border-border/50 break-words whitespace-pre-wrap text-xs sm:text-sm">
                  {viewingWebsite.description}
                </p>
              </div>

              {/* Features Checklist */}
              {viewingWebsite.features && viewingWebsite.features.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Included Features & Capabilities
                  </span>
                  <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                    {viewingWebsite.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-lg bg-secondary/30 p-2.5 border border-border/40 text-xs text-foreground">
                        <Check className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {viewingWebsite.tags && viewingWebsite.tags.length > 0 && (
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Sectors & Tags
                  </span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {viewingWebsite.tags.map((tag, i) => (
                      <span
                        key={i}
                        className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-secondary-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA Action Row */}
              <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-border">
                <button
                  onClick={() => setViewingWebsite(null)}
                  className="rounded-md border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:bg-secondary transition-colors cursor-pointer text-center"
                >
                  Close
                </button>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <Link
                    to="/services/$serviceId"
                    params={{ serviceId: slugifyWebsiteTitle(viewingWebsite.title) || viewingWebsite.id }}
                    onClick={() => setViewingWebsite(null)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-secondary px-4 py-2.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80 transition-colors"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                    Open Dedicated Page
                  </Link>

                  <button
                    onClick={() => handleOpenDemo(viewingWebsite.url)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-border bg-secondary px-4 py-2.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open Live Demo
                  </button>

                  <a
                    href={getWhatsAppOrderLink(viewingWebsite.title)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-md bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-[1.02]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Order Website
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Information / How It Works Box */}
      <div className="mt-16 rounded-2xl border border-border bg-card p-6 sm:p-10" style={{ boxShadow: "var(--shadow-card)" }}>
        <h2 className="text-xl sm:text-2xl font-bold">Why get a business website with Surat Support?</h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {[
            { 
              step: "01", 
              title: "Direct WhatsApp Inquiries", 
              body: "Plant managers and contractors can request quotes and send RFQs straight to your mobile." 
            },
            { 
              step: "02", 
              title: "Showcase Products & Capability", 
              body: "Display machinery, catalogs, MTCs, and ISO certifications online for corporate clients." 
            },
            { 
              step: "03", 
              title: "Surat Directory Priority", 
              body: "Get a verified badge and prominent placement on the official Surat Support business directory." 
            }
          ].map((s) => (
            <div key={s.step}>
              <div className="text-3xl font-bold text-primary">{s.step}</div>
              <div className="mt-2 font-semibold">{s.title}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
          <a
            href={getWhatsAppOrderLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.02] w-full sm:w-auto"
          >
            Get a website for your business <ArrowRight className="h-4 w-4" />
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-6 py-3 text-sm font-semibold text-foreground hover:bg-secondary transition-colors w-full sm:w-auto"
          >
            Contact our team
          </Link>
        </div>
      </div>
    </div>
  );
}
