import { useState, useEffect, useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search, ShieldCheck, Users, Zap, Star, Phone, MapPin, Eye, Building2, X, Mail, MessageSquare, Calendar, Camera, FileText, Send, CheckCircle2, Sparkles, Clock, MessageSquareText, PlusCircle } from "lucide-react";
import heroImg from "@/assets/hero-surat.jpg";
import { CategoryIcon } from "@/components/category-icon";
import { CompanyProfilePreview } from "@/components/company/company-profile-preview";
import { 
  getCategories, 
  initializeCategories, 
  DEFAULT_CATEGORIES,
  getSiteSettings, 
  subscribeToStore, 
  triggerBackgroundSync,
  initializeStore,
  getApprovedBusinesses
} from "../lib/business-store";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState("");
  const [categories, setCategories] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [viewingBusiness, setViewingBusiness] = useState<any | null>(null);
  const [siteSettings, setSiteSettings] = useState<any>({
    verifiedContactsStat: "190+",
    categoriesStat: "45+",
    featuredBusinessIds: [],
  });

  useEffect(() => {
    initializeStore();
    setBusinesses(getApprovedBusinesses());
    initializeCategories();
    setCategories(getCategories());
    setSiteSettings(getSiteSettings());

    const unsubscribe = subscribeToStore(() => {
      setBusinesses(getApprovedBusinesses());
      setCategories(getCategories());
      setSiteSettings(getSiteSettings());
    });
    triggerBackgroundSync();

    // Periodically sync every 30 seconds to fetch live updates
    const syncInterval = setInterval(() => {
      triggerBackgroundSync();
    }, 30000);

    return () => {
      unsubscribe();
      clearInterval(syncInterval);
    };
  }, []);

  // Compute the 4 featured businesses based on admin selection or top approved businesses
  const featuredBusinesses = useMemo(() => {
    if (!businesses || businesses.length === 0) return [];
    
    const selectedIds: string[] = Array.isArray(siteSettings.featuredBusinessIds) 
      ? siteSettings.featuredBusinessIds 
      : [];

    const featured: any[] = [];
    // 1. Pick selected ones in specified order
    selectedIds.forEach((id) => {
      const found = businesses.find((b) => b.id === id);
      if (found && !featured.some((f) => f.id === found.id)) {
        featured.push(found);
      }
    });

    // 2. Fill remaining up to 4 if less than 4 selected
    if (featured.length < 4) {
      for (const b of businesses) {
        if (featured.length >= 4) break;
        if (!featured.some((f) => f.id === b.id)) {
          featured.push(b);
        }
      }
    }

    return featured.slice(0, 4);
  }, [businesses, siteSettings.featuredBusinessIds]);

  const visibleCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = heroSearch.trim();
    if (clean) {
      navigate({ to: "/directory", search: { q: clean } });
    } else {
      navigate({ to: "/directory" });
    }
  };

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src={heroImg}
          alt="Aerial view of Surat textile and diamond industrial hub"
          width={1600}
          height={900}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 sm:gap-8 px-4 py-12 sm:px-6 sm:py-20 md:py-24 text-primary-foreground">
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl md:text-6xl leading-tight">
            World's First{" "}
            <span className="text-accent">Smart Industrial Support</span>
          </h1>
          <p className="max-w-2xl text-base sm:text-lg text-primary-foreground/90 leading-relaxed">
            Your Trusted High-End B2B Directory & Business Network Infrastructure for Your Best Growth
          </p>

          {/* Deep Search Bar on Hero */}
          <form
            onSubmit={handleHeroSearchSubmit}
            className="flex w-full max-w-2xl flex-col sm:flex-row gap-2 sm:gap-0 items-stretch sm:items-center rounded-2xl bg-card/95 p-2 sm:p-1.5 shadow-2xl backdrop-blur border border-white/20 text-foreground transition-all focus-within:ring-2 focus-within:ring-accent"
          >
            <div className="flex items-center flex-1 px-1">
              <Search className="ml-2 h-5 w-5 text-muted-foreground shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search company, category, service, address..."
                className="w-full bg-transparent px-2.5 py-2 text-sm sm:text-base outline-none placeholder:text-muted-foreground font-medium text-foreground"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-accent px-5 py-2.5 text-xs sm:text-sm font-bold text-accent-foreground shadow-md transition-transform hover:scale-[1.02] active:scale-95 shrink-0 cursor-pointer text-center"
            >
              Search Directory
            </button>
          </form>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Link
              to="/directory"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground shadow-lg transition-transform hover:scale-[1.02]"
            >
              View All Directory <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/list-business"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/20"
            >
              List your business
            </Link>
          </div>

          {/* Phone View: Requirement & Company Portal in one single row under 'List your business' matching its UI */}
          <div className="grid grid-cols-2 gap-2.5 w-full md:hidden">
            <Link
              to="/requirements"
              className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-2.5 sm:px-3 py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 active:scale-95 text-center group"
            >
              <span className="shiny-button-shimmer" />
              <Sparkles className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span className="truncate">Requirements</span>
              <span className="rounded-full bg-amber-400/25 px-1.5 py-0.2 text-[9px] font-black uppercase text-amber-200">
                New
              </span>
            </Link>

            <Link
              to="/company"
              className="relative overflow-hidden inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-2.5 sm:px-3 py-3 text-xs sm:text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 active:scale-95 text-center group"
            >
              <span className="shiny-button-shimmer" />
              <Building2 className="h-3.5 w-3.5 text-blue-300 shrink-0" />
              <span className="truncate">Company Portal</span>
              <span className="rounded-full bg-blue-400/25 px-1.5 py-0.2 text-[9px] font-black uppercase text-blue-200">
                New
              </span>
            </Link>
          </div>

          <div className="mt-4 sm:mt-8 grid max-w-3xl grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4 sm:gap-6">
            <Stat value={siteSettings.verifiedContactsStat} label="Verified contacts" />
            <Stat value={siteSettings.categoriesStat} label="Categories" />
            <Stat value="24/7" label="Community driven" />
            <Stat value="Free" label="Registration" />
          </div>
        </div>
      </section>

      {/* Featured Companies Showcase Section */}
      {featuredBusinesses.length > 0 && (
        <section className="bg-gradient-to-b from-card to-background py-12 sm:py-16 border-b border-border/60">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-semibold text-accent border border-accent/20 mb-2">
                  <Star className="h-3.5 w-3.5 fill-accent" /> Featured Partners
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                  Featured Businesses in Surat
                </h2>
                <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-muted-foreground">
                  Verified suppliers, contractors, and service providers active in Surat Business Hub.
                </p>
              </div>
              <Link
                to="/directory"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 sm:px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow transition-transform hover:scale-[1.02] shrink-0 w-full sm:w-auto"
              >
                <span>View All Directory</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* 4 Cards Grid */}
            <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
              {featuredBusinesses.map((c) => {
                const categoryName = c.category || "";
                const allSectors = Array.isArray(c.sectors) && c.sectors.length > 0
                  ? c.sectors
                  : (categoryName ? [categoryName] : ["General Industrial"]);
                const previewSectors = allSectors.slice(0, 2);
                const remainingCount = allSectors.length - previewSectors.length;

                return (
                  <article
                    key={c.id || c.business}
                    onClick={() => setViewingBusiness(c)}
                    className="flex flex-col justify-between h-full rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-accent hover:shadow-md text-left group cursor-pointer"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div>
                      {/* Header: Company Logo (Seamless, no box/border) + Name & Owner + Verified Badge */}
                      <div className="flex items-center gap-3">
                        {/* Company Logo without box/border */}
                        <div className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 flex items-center justify-center">
                          {c.logo ? (
                            <img
                              src={c.logo}
                              alt={`${c.business} logo`}
                              className="max-h-full max-w-full object-contain rounded-xl overflow-hidden"
                              loading="lazy"
                            />
                          ) : (
                            <Building2 className="h-6 w-6 sm:h-7 sm:w-7 text-accent/70" />
                          )}
                        </div>

                        {/* Title & Owner Details */}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-bold text-base leading-snug text-foreground line-clamp-1 group-hover:text-accent transition-colors" title={c.business}>
                            {c.business}
                          </h3>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate font-medium">
                            {c.name}
                          </p>
                        </div>

                        <span className="shrink-0 self-start mt-0.5 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent border border-accent/20">
                          Verified
                        </span>
                      </div>

                      {/* Uniform Category Tags Row */}
                      <div className="mt-3 h-7 flex items-center gap-1.5 overflow-hidden flex-nowrap">
                        {previewSectors.map((sec: string) => {
                          const catObj = visibleCategories.find((cat: any) => cat.name.toLowerCase() === sec.toLowerCase());
                          const icon = catObj?.icon || "📁";
                          return (
                            <span 
                              key={sec} 
                              title={sec}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-secondary/80 px-2 py-0.5 text-[10px] font-medium text-secondary-foreground border border-border/80 max-w-[120px] truncate shadow-2xs shrink-0"
                            >
                              <CategoryIcon name={sec} icon={icon} className="h-3 w-3 shrink-0" />
                              <span className="truncate">{sec}</span>
                            </span>
                          );
                        })}
                        {remainingCount > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewingBusiness(c);
                            }}
                            className="shrink-0 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent font-bold text-[10px] px-1.5 py-0.5 border border-accent/20 transition-colors cursor-pointer"
                            title={`Click to view all ${allSectors.length} categories`}
                          >
                            +{remainingCount} more
                          </button>
                        )}
                      </div>

                      {/* Description - Fixed 2-line height */}
                      <p className="mt-2.5 text-xs text-muted-foreground line-clamp-2 leading-relaxed h-9 overflow-hidden">
                        {c.description || "No description provided."}
                      </p>

                      {/* Address */}
                      <div className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                        <span className="truncate font-medium">{c.companyAddress || c.location}</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 pt-4 flex items-center justify-between gap-2 border-t border-border/60">
                      <a
                        href={`tel:${c.phone.replace(/\s/g, "")}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground transition-all hover:scale-[1.02] shadow-xs active:scale-95"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewingBusiness(c);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold hover:bg-secondary text-muted-foreground hover:text-foreground transition-all cursor-pointer shadow-2xs"
                      >
                        <Eye className="h-3.5 w-3.5 text-accent" /> Profile
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* View All Button below cards */}
            <div className="mt-8 sm:mt-10 flex justify-center">
              <Link
                to="/directory"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 sm:px-8 py-3.5 text-xs sm:text-sm font-bold text-accent-foreground shadow-lg transition-transform hover:scale-[1.03] active:scale-95 w-full sm:w-auto"
              >
                <span>View All Businesses ({businesses.length}+)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Value props */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-20 sm:px-6">
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-3">
          {[
            { icon: Search, title: "Find fast", body: "Search by category or business — get a phone number instantly." },
            { icon: ShieldCheck, title: "Locally verified", body: "Curated contacts from businesses working inside Surat Business Hub." },
            { icon: Users, title: "For the community", body: "Building a community for the businesses to connect and make business easier." },
          ].map((f) => (
            <div
              key={f.title}
              className="rounded-xl border border-border bg-card p-5 sm:p-6 transition-shadow"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-secondary text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 sm:mt-4 text-base sm:text-lg font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-secondary/50 py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">View Directory by category</h2>
              <p className="mt-1.5 max-w-xl text-xs sm:text-sm text-muted-foreground">
                Whatever you need in Surat — the right people are just a tap away.
              </p>
            </div>
            <Link to="/directory" className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-primary hover:text-accent">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-accent/20 bg-accent/5 p-4 text-xs sm:text-sm text-foreground/90 max-w-4xl">
            <div className="flex gap-3 items-start">
              <span className="font-semibold text-accent shrink-0">Notice:</span>
              <div className="flex flex-col gap-1.5">
                <p className="leading-relaxed">
                  If your business belongs to any other specific industrial sector not listed above, please submit your registration form anyway. Our team will verify and add your sector!
                </p>
                <p className="leading-relaxed text-[11px] text-muted-foreground border-t border-accent/10 pt-1.5">
                  यदि आपका व्यवसाय ऊपर सूचीबद्ध किसी अन्य विशिष्ट औद्योगिक क्षेत्र से संबंधित है, तो कृपया अपना पंजीकरण फॉर्म सबमिट करें। हमारी टीम इसकी पुष्टि करेगी और आपकी श्रेणी (सेक्टर) को जोड़ देगी!
                </p>
              </div>
            </div>
            <Link
              to="/list-business"
              className="inline-flex items-center justify-center shrink-0 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white shadow transition-transform hover:scale-[1.02] active:scale-95 w-full sm:w-auto text-center"
            >
              List your business
            </Link>
          </div>

          <div className="mt-8 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleCategories.map((c) => (
              <Link
                key={c.name || Math.random().toString()}
                to="/directory"
                search={{ category: c.name }}
                className="group flex flex-col rounded-xl border border-border bg-card p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="mb-2">
                  <CategoryIcon
                    name={c.name}
                    icon={c.icon}
                    variant="badge"
                  />
                </div>
                <h3 className="mt-1 font-semibold text-sm sm:text-base group-hover:text-primary transition-colors">{c.name || "Unnamed Category"}</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground line-clamp-2">{c.description || ""}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Business Details View Modal (Google Business Profile Style Showcase) */}
      {viewingBusiness && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setViewingBusiness(null)}
        >
          <div 
            className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <CompanyProfilePreview
              business={{
                id: viewingBusiness.id,
                business: viewingBusiness.business,
                name: viewingBusiness.name,
                category: viewingBusiness.category,
                sectors: viewingBusiness.sectors,
                description: viewingBusiness.description,
                phone: viewingBusiness.phone,
                whatsapp: viewingBusiness.whatsapp,
                email: viewingBusiness.email,
                website: viewingBusiness.website,
                companyAddress: viewingBusiness.companyAddress || viewingBusiness.location,
                companyAddressLink: viewingBusiness.companyAddressLink,
                godownAddress: viewingBusiness.godownAddress,
                godownAddressLink: viewingBusiness.godownAddressLink,
                uniqueId: viewingBusiness.uniqueId,
                establishYear: viewingBusiness.establishYear,
                gstNumber: viewingBusiness.gstNumber,
                photos: viewingBusiness.photos,
                logo: viewingBusiness.logo,
              }}
              isModal={true}
              onClose={() => setViewingBusiness(null)}
            />
          </div>
        </div>
      )}
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const [displayValue, setDisplayValue] = useState("0");

  useEffect(() => {
    if (!value || typeof value !== "string") {
      setDisplayValue(String(value || "0"));
      return;
    }
    const match = value.match(/\d+/);
    if (!match) {
      setDisplayValue(value);
      return;
    }

    const target = parseInt(match[0], 10);
    const prefix = value.substring(0, match.index ?? 0);
    const suffix = value.substring((match.index ?? 0) + match[0].length);

    const duration = 1200; // Animation duration in ms
    const startTime = performance.now();

    let animationFrameId: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeOutQuad = (t: number) => t * (2 - t);
      const currentValue = Math.floor(easeOutQuad(progress) * target);

      setDisplayValue(`${prefix}${currentValue}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      } else {
        setDisplayValue(value);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [value]);

  return (
    <div>
      <div className="text-2xl font-bold text-accent sm:text-3xl">{displayValue}</div>
      <div className="text-xs text-primary-foreground/70 sm:text-sm">{label}</div>
    </div>
  );
}
