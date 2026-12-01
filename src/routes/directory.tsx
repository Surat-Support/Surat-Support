import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { Search, Phone, Mail, MapPin, X, Eye, Building2, MessageSquare, ChevronDown, ChevronUp } from "lucide-react";
import { z } from "zod";
import { CategoryIcon } from "@/components/category-icon";
import { CompanyProfilePreview } from "@/components/company/company-profile-preview";
import { getApprovedBusinesses, initializeStore, getCategories, initializeCategories, DEFAULT_CATEGORIES, subscribeToStore, triggerBackgroundSync } from "../lib/business-store";

const searchSchema = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
});

export const Route = createFileRoute("/directory")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({
    meta: [
      { title: "Directory — Surat Support" },
      { name: "description", content: "View verified suppliers and service providers across the Surat industrial area." },
      { property: "og:title", content: "Directory — Surat Support" },
      { property: "og:description", content: "Find contacts by category across Surat Business Hub." },
    ],
  }),
  component: DirectoryPage,
});

function DirectoryPage() {
  const { category, q } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(q ?? "");
  const selected = category;
  const [showAllCategories, setShowAllCategories] = useState(false);

  const [businesses, setBusinesses] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [viewingBusiness, setViewingBusiness] = useState<any | null>(null);

  useEffect(() => {
    initializeStore();
    setBusinesses(getApprovedBusinesses());
    initializeCategories();
    setCategories(getCategories());

    // Subscribe to store updates (e.g. after background database sync completes)
    const unsubscribe = subscribeToStore(() => {
      setBusinesses(getApprovedBusinesses());
      setCategories(getCategories());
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

  // Synchronize internal query state if URL query changes (e.g. redirected from home page search)
  useEffect(() => {
    if (q !== undefined && q !== query) {
      setQuery(q);
    }
  }, [q]);

  const visibleCategories = categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  // Show 9 top categories initially + "All", with full list revealed on "See More" click
  const displayedCategories = useMemo(() => {
    if (showAllCategories) return visibleCategories;
    const initial = visibleCategories.slice(0, 9);
    // If a category outside initial 9 is selected, keep it visible and highlighted
    if (selected && !initial.some((c) => c.name.toLowerCase() === selected.toLowerCase())) {
      const selectedCat = visibleCategories.find((c) => c.name.toLowerCase() === selected.toLowerCase());
      if (selectedCat) {
        return [...initial, selectedCat];
      }
    }
    return initial;
  }, [visibleCategories, showAllCategories, selected]);

  const results = useMemo(() => {
    const rawQuery = query.trim().toLowerCase();
    const tokens = rawQuery ? rawQuery.split(/\s+/).filter(Boolean) : [];

    return businesses.filter((c) => {
      if (!c) return false;

      const categoryName = c.category || "";
      const rawSectors = Array.isArray(c.sectors) && c.sectors.length > 0
        ? c.sectors
        : (categoryName ? [categoryName] : []);

      // If a category filter is selected, check against all sectors
      if (selected) {
        const matchesCategory = rawSectors.some(
          (sec: string) => sec.trim().toLowerCase() === selected.trim().toLowerCase()
        );
        if (!matchesCategory) return false;
      }

      // If no search query, return true
      if (tokens.length === 0) return true;

      // Extract all card information into a single searchable corpus
      const cleanPhone = (c.phone || "").replace(/[^0-9]/g, "");
      const cleanWhatsapp = (c.whatsapp || "").replace(/[^0-9]/g, "");
      const sectorsText = rawSectors.join(" ");

      const fullCardText = [
        c.business || "",
        c.name || "",
        categoryName,
        sectorsText,
        c.description || "",
        c.companyAddress || "",
        c.location || "",
        c.godownAddress || "",
        c.phone || "",
        cleanPhone,
        c.whatsapp || "",
        cleanWhatsapp,
        c.email || "",
        c.establishYear ? String(c.establishYear) : "",
      ]
        .join(" ")
        .toLowerCase();

      // Check that EVERY token from search query is present anywhere in card details
      return tokens.every((token) => fullCardText.includes(token));
    });
  }, [query, selected, businesses]);

  const handleQueryChange = (val: string) => {
    setQuery(val);
    navigate({
      search: (s: { category?: string; q?: string }) => ({
        ...s,
        q: val.trim() ? val : undefined,
      }),
      replace: true,
    });
  };

  const handleClearQuery = () => {
    setQuery("");
    navigate({
      search: (s: { category?: string; q?: string }) => ({
        ...s,
        q: undefined,
      }),
      replace: true,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-14 sm:px-6">
      <div className="max-w-3xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Surat business directory</h1>
        <p className="mt-2 sm:mt-3 text-xs sm:text-base text-muted-foreground">
          Search across {businesses.length || 12}+ verified contacts. Filter by category, company name, service, or location.
        </p>
      </div>

      {/* Deep Search bar */}
      <div className="mt-6 sm:mt-8 flex items-center gap-2 rounded-xl border border-border bg-card p-2 shadow-sm focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20 transition-all">
        <Search className="ml-2 h-5 w-5 text-muted-foreground shrink-0" />
        <input
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Search by company, category, service, address, phone..."
          className="flex-1 bg-transparent px-2 py-1.5 sm:py-2 text-xs sm:text-sm outline-none placeholder:text-muted-foreground"
        />
        {query && (
          <button
            onClick={handleClearQuery}
            className="rounded-md p-2 text-muted-foreground hover:bg-secondary transition-colors cursor-pointer shrink-0"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category chips */}
      <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-1.5 sm:gap-2">
        <button
          onClick={() => navigate({ search: (s: { category?: string; q?: string }) => ({ ...s, category: undefined }) })}
          className={`rounded-full border px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
            !selected
              ? "border-primary bg-primary text-primary-foreground shadow-xs"
              : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
          }`}
        >
          All
        </button>
        {displayedCategories.map((c) => {
          const active = selected?.toLowerCase() === c.name.toLowerCase();
          return (
            <button
              key={c.name}
              onClick={() => navigate({ search: (s: { category?: string; q?: string }) => ({ ...s, category: active ? undefined : c.name }) })}
              className={`rounded-full border px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-xs"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
              }`}
            >
              <CategoryIcon name={c.name} icon={c.icon} className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span>{c.name}</span>
            </button>
          );
        })}

        {visibleCategories.length > 9 && (
          <button
            type="button"
            onClick={() => setShowAllCategories(!showAllCategories)}
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1 sm:py-1.5 text-xs font-bold text-accent hover:bg-accent hover:text-accent-foreground transition-all cursor-pointer shadow-xs active:scale-95"
            title={showAllCategories ? "Collapse categories" : "Show all available categories"}
          >
            <span>{showAllCategories ? "Show Less" : `See More (${visibleCategories.length - 9}+)`}</span>
            {showAllCategories ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Results */}
      <div className="mt-8 sm:mt-10">
        <p className="text-xs sm:text-sm text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{results.length}</span>{" "}
          {results.length === 1 ? "contact" : "contacts"}
          {selected ? <> in <span className="font-semibold text-foreground">{selected}</span></> : null}
        </p>

        {results.length === 0 ? (
          <div className="mt-6 sm:mt-8 rounded-2xl border border-dashed border-border p-8 sm:p-12 text-center">
            <p className="text-base sm:text-lg font-semibold">No contacts found</p>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Try a different search or{" "}
              <Link to="/list-business" className="text-primary underline font-medium">
                list your business
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-5 sm:mt-6 grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((c) => {
              const categoryName = c.category || "";
              const allSectors = Array.isArray(c.sectors) && c.sectors.length > 0
                ? c.sectors
                : (categoryName ? [categoryName] : ["General Industrial"]);
              const previewSectors = allSectors.slice(0, 2);
              const remainingCount = allSectors.length - previewSectors.length;

              return (
                <article
                  key={c.id}
                  onClick={() => setViewingBusiness(c)}
                  className="flex flex-col justify-between h-full rounded-2xl border border-border bg-card p-4 sm:p-6 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-md text-left group cursor-pointer"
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
                        <h3 className="text-base sm:text-lg font-bold leading-snug text-foreground line-clamp-1 group-hover:text-accent transition-colors" title={c.business}>
                          {c.business}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5 truncate font-medium">
                          {c.name}
                        </p>
                      </div>

                      <span className="shrink-0 self-start mt-0.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent border border-accent/25">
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
                            className="inline-flex items-center gap-1.5 rounded-lg bg-secondary/80 px-2 py-0.5 text-[10px] font-medium text-secondary-foreground border border-border/80 max-w-[130px] truncate shadow-2xs shrink-0"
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

                    {/* Location */}
                    <div className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                      <span className="truncate font-medium">{c.companyAddress || c.location}</span>
                    </div>
                  </div>

                  {/* Actions - Bottom anchored */}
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
                      <Eye className="h-3.5 w-3.5 text-accent" /> View Profile
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Frontend Details View Modal (Google Business Profile Style Showcase) */}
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
    </div>
  );
}