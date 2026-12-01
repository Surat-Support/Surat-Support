import React, { useState } from "react";
import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  MessageSquare,
  Navigation,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ExternalLink,
  Copy,
  Check,
  ImageIcon,
  Sparkles,
  Share2,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { CategoryIcon } from "@/components/category-icon";

export interface CompanyShowcaseData {
  id?: string;
  business: string;
  name?: string;
  category: string;
  sectors?: string[];
  description?: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  logo?: string;
  companyAddress?: string;
  companyAddressLink?: string;
  godownAddress?: string;
  godownAddressLink?: string;
  uniqueId?: string;
  establishYear?: string;
  gstNumber?: string;
  photos?: string[];
}

interface CompanyProfilePreviewProps {
  business: CompanyShowcaseData;
  isModal?: boolean;
  onClose?: () => void;
  className?: string;
}

export function CompanyProfilePreview({
  business,
  isModal = false,
  onClose,
  className = "",
}: CompanyProfilePreviewProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "services" | "about">("overview");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const photos = Array.isArray(business.photos) ? business.photos.filter(Boolean) : [];
  const currentPhoto = photos[activePhotoIdx] || null;

  const handleCopy = (text: string, key: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success(`${label} copied to clipboard!`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleShare = () => {
    const url = typeof window !== "undefined"
      ? window.location.origin + `/directory?search=${encodeURIComponent(business.business)}`
      : "";
    if (navigator.share) {
      navigator.share({
        title: `${business.business} on Surat Support`,
        text: `Check out ${business.business} on Surat Support Industrial Directory`,
        url,
      }).catch(() => { });
    } else {
      handleCopy(url, "share", "Directory profile link");
    }
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIdx((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
  };

  const cleanPhone = (business.phone || "").replace(/\s+/g, "");
  const cleanWhatsapp = (business.whatsapp || business.phone || "").replace(/\s+/g, "").replace(/^\+/, "");
  const mapsUrl = business.companyAddressLink || (business.companyAddress ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business.companyAddress + " Surat Gujarat")}` : "");
  const websiteUrl = business.website ? (business.website.startsWith("http") ? business.website : `https://${business.website}`) : "";

  const primaryCat = business.category || (Array.isArray(business.sectors) && business.sectors[0]) || "Industrial Business";
  const rawSectors = Array.isArray(business.sectors) && business.sectors.length > 0 ? business.sectors : [primaryCat];
  const allSectors = Array.from(new Set([primaryCat, ...rawSectors])).filter(Boolean);
  if (allSectors.length === 0) allSectors.push("Industrial Business");

  return (
    <div className={`bg-card text-foreground rounded-2xl border border-border shadow-2xl overflow-hidden flex flex-col ${className}`}>

      {/* =========================================================================
          1. TOP HEADER: LOGO ON LEFT + COMPANY NAME & METRICS ON RIGHT (ABOVE PHOTOS)
          ========================================================================= */}
      <div className="relative p-4 sm:p-5 border-b border-border bg-card">

        {/* Modal Close Button (if rendered inside modal dialog) */}
        {isModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 z-20 h-8 w-8 rounded-full bg-secondary/80 hover:bg-secondary text-foreground flex items-center justify-center transition-colors cursor-pointer text-sm font-bold"
          >
            ✕
          </button>
        )}

        <div className="flex items-center gap-3.5 sm:gap-4 pr-6">

          {/* LEFT-MOST: Company Logo without box/border */}
          <div className="h-14 w-14 sm:h-16 sm:w-16 flex items-center justify-center shrink-0">
            {business.logo ? (
              <img
                src={business.logo}
                alt={`${business.business} Logo`}
                className="max-h-full max-w-full object-contain rounded-xl sm:rounded-2xl overflow-hidden"
              />
            ) : (
              <Building2 className="h-8 w-8 text-accent/70" />
            )}
          </div>

          {/* RIGHT: Company Name, Category & Verified Badge (NO SUPPORT ID) */}
          <div className="min-w-0 flex-1">

            {/* Badges row: Verified + Established */}
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Verified Member
              </span>
              {business.establishYear && (
                <span className="text-[10px] sm:text-[11px] text-muted-foreground font-medium flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-muted-foreground" />
                  Est. {business.establishYear}
                </span>
              )}
            </div>

            {/* Prominent Business Title */}
            <h2 className="text-lg sm:text-2xl font-black text-foreground tracking-tight leading-snug truncate">
              {business.business || "Business Name"}
            </h2>

            {/* Category Subtitle Row (No Reviews) */}
            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground flex-wrap">
              <span className="font-semibold text-foreground flex items-center gap-1.5 truncate max-w-[200px] sm:max-w-none">
                <CategoryIcon name={primaryCat} className="h-3.5 w-3.5 text-accent shrink-0" />
                <span className="truncate">{primaryCat}</span>
              </span>
              {allSectors.length > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveTab("overview")}
                  title={`View all ${allSectors.length} categories in overview`}
                  className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-accent/10 text-accent border border-accent/20 shrink-0 hover:bg-accent/20 transition-colors cursor-pointer"
                >
                  +{allSectors.length - 1} more
                </button>
              )}
              {business.companyAddress && (
                <>
                  <span className="text-border">•</span>
                  <span className="truncate text-muted-foreground text-[11px] hidden sm:inline">
                    {business.companyAddress.split(",")[0]}
                  </span>
                </>
              )}
            </div>

          </div>

        </div>

      </div>

      {/* =========================================================================
          2. HORIZONTAL PHOTO SHOWCASE CAROUSEL (BELOW COMPANY NAME)
          - Displays photos fully without cropping ("dikhegi har image puri hi")
          ========================================================================= */}
      <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-slate-950 overflow-hidden flex items-center justify-center select-none group border-b border-border">

        {photos.length > 0 && currentPhoto ? (
          <>
            {/* Ambient blurred backdrop for luxury glass effect */}
            <img
              src={currentPhoto}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-110 pointer-events-none"
            />

            {/* FULL IMAGE DISPLAY (object-contain ensures NO clipping!) */}
            <img
              src={currentPhoto}
              alt={business.business || "Company Showcase Photo"}
              className="relative z-10 max-h-full max-w-full object-contain mx-auto transition-transform duration-300 group-hover:scale-[1.01]"
              loading="lazy"
            />

            {/* Photo Counter Badge */}
            <div className="absolute bottom-3 left-3 z-20 rounded-full bg-black/70 backdrop-blur-md px-3 py-1 text-[11px] font-bold text-white shadow-md flex items-center gap-1.5 border border-white/10">
              <ImageIcon className="h-3 w-3 text-accent" />
              <span>{activePhotoIdx + 1} / {photos.length} Photos</span>
            </div>

            {/* Previous Photo Button */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={handlePrevPhoto}
                aria-label="Previous photo"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-lg"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Next Photo Button */}
            {photos.length > 1 && (
              <button
                type="button"
                onClick={handleNextPhoto}
                aria-label="Next photo"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-lg"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            {/* Bottom mini thumbnail dots for quick visual nav */}
            {photos.length > 1 && (
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10">
                {photos.slice(0, 5).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePhotoIdx(idx);
                    }}
                    className={`h-2 rounded-full transition-all cursor-pointer ${idx === activePhotoIdx ? "w-5 bg-accent" : "w-2 bg-white/50 hover:bg-white"}`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          /* Empty Photos State Placeholder - Launching 1st December Promo */
          <div className="relative z-10 w-full h-full flex flex-col items-center justify-center p-5 sm:p-6 text-center bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white select-none">
            {/* Launching Badge */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/20 border border-accent/40 px-3 py-1 text-[11px] font-bold text-accent mb-2.5 shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>Launching on 1st December</span>
            </div>

            {/* Main Headline */}
            <h3 className="text-sm sm:text-base font-black text-white tracking-tight max-w-sm leading-snug">
              This feature will be enabled from 1st December
            </h3>

            {/* Subtext */}
            <p className="text-xs text-slate-300 mt-1.5 max-w-xs leading-normal">
              Edit your company details by your own and get more customers
            </p>

            {/* Explore Button */}
            <a
              href="/company"
              onClick={(e) => {
                e.stopPropagation();
                if (onClose) onClose();
              }}
              className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground font-bold text-xs px-4 py-2 transition-all hover:scale-105 active:scale-95 shadow-md cursor-pointer"
            >
              <span>Explore</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

      </div>

      {/* =========================================================================
          3. ACTION BUTTONS ROW (Google Business Profile Style)
          [Website] [Call] [WhatsApp] [Directions] [Email]
          ========================================================================= */}
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-muted/30 border-b border-border">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2 text-center">

          {/* 1. Website Button */}
          {websiteUrl ? (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border hover:border-accent hover:bg-accent/5 hover:text-accent transition-all group cursor-pointer"
            >
              <div className="h-9 w-9 rounded-full bg-accent/10 group-hover:bg-accent text-accent group-hover:text-white flex items-center justify-center transition-colors">
                <Globe className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-bold text-foreground group-hover:text-accent mt-1.5 leading-none">
                Website
              </span>
            </a>
          ) : (
            <button
              type="button"
              onClick={() => toast.info("Company website link is not provided yet.")}
              className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border/60 opacity-60 hover:opacity-80 transition-all cursor-pointer"
            >
              <div className="h-9 w-9 rounded-full bg-muted text-muted-foreground flex items-center justify-center">
                <Globe className="h-4 w-4" />
              </div>
              <span className="text-[11px] font-semibold text-muted-foreground mt-1.5 leading-none">
                Website
              </span>
            </button>
          )}

          {/* 2. Call Button */}
          <a
            href={cleanPhone ? `tel:${cleanPhone}` : "#"}
            onClick={(e) => {
              if (!cleanPhone) {
                e.preventDefault();
                toast.error("Phone number not provided.");
              }
            }}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border hover:border-primary hover:bg-primary/5 hover:text-primary transition-all group cursor-pointer"
          >
            <div className="h-9 w-9 rounded-full bg-primary/10 group-hover:bg-primary text-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors">
              <Phone className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-foreground group-hover:text-primary mt-1.5 leading-none">
              Call
            </span>
          </a>

          {/* 3. WhatsApp Button */}
          <a
            href={cleanWhatsapp ? `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(`Hello ${business.business}, I found your company profile on Surat Support Industrial Directory and would like to inquire about your services.`)}` : "#"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!cleanWhatsapp) {
                e.preventDefault();
                toast.error("WhatsApp number not provided.");
              }
            }}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border hover:border-emerald-500 hover:bg-emerald-500/5 transition-all group cursor-pointer"
          >
            <div className="h-9 w-9 rounded-full bg-emerald-500/10 group-hover:bg-[#25D366] text-emerald-600 group-hover:text-white flex items-center justify-center transition-colors">
              <MessageSquare className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-foreground group-hover:text-emerald-600 mt-1.5 leading-none">
              WhatsApp
            </span>
          </a>

          {/* 4. Directions / Map Button */}
          <a
            href={mapsUrl || "#"}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (!mapsUrl) {
                e.preventDefault();
                toast.info("Map location link not available.");
              }
            }}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border hover:border-sky-500 hover:bg-sky-500/5 transition-all group cursor-pointer"
          >
            <div className="h-9 w-9 rounded-full bg-sky-500/10 group-hover:bg-sky-500 text-sky-600 group-hover:text-white flex items-center justify-center transition-colors">
              <Navigation className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-foreground group-hover:text-sky-600 mt-1.5 leading-none">
              Directions
            </span>
          </a>

          {/* 5. Mail Button */}
          <a
            href={business.email ? `mailto:${business.email}?subject=${encodeURIComponent(`Inquiry from Surat Support Directory: ${business.business}`)}` : "#"}
            onClick={(e) => {
              if (!business.email) {
                e.preventDefault();
                toast.error("Email address not provided.");
              }
            }}
            className="flex flex-col items-center justify-center p-2 rounded-xl bg-card border border-border hover:border-violet-500 hover:bg-violet-500/5 transition-all group cursor-pointer"
          >
            <div className="h-9 w-9 rounded-full bg-violet-500/10 group-hover:bg-violet-500 text-violet-600 group-hover:text-white flex items-center justify-center transition-colors">
              <Mail className="h-4 w-4" />
            </div>
            <span className="text-[11px] font-bold text-foreground group-hover:text-violet-600 mt-1.5 leading-none">
              Mail
            </span>
          </a>

        </div>
      </div>

      {/* =========================================================================
          4. TAB NAVIGATION: OVERVIEW | SERVICES | ABOUT & PLANT
          ========================================================================= */}
      <div className="flex border-b border-border bg-card px-4 sm:px-5">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeTab === "overview"
            ? "border-accent text-accent"
            : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
        >
          Overview
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("services")}
          className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeTab === "services"
            ? "border-accent text-accent"
            : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
        >
          Services ({allSectors.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("about")}
          className={`py-2.5 px-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${activeTab === "about"
            ? "border-accent text-accent"
            : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
        >
          About & Plant
        </button>
      </div>

      {/* =========================================================================
          5. TAB CONTENT BODY
          ========================================================================= */}
      <div className="p-4 sm:p-5 flex-1 overflow-y-auto max-h-[380px] space-y-4">

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-4">

            {/* Business Description */}
            <div>
              <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                About Business
              </div>
              <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed bg-muted/30 p-3.5 rounded-xl border border-border/60 whitespace-pre-line">
                {business.description || "Industrial service provider based in Surat Business Hub industrial zone, Gujarat. Supplying high-grade products and reliable contracting services."}
              </p>
            </div>

            {/* Dedicated Categories & Services Section in Overview */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-accent" />
                  <span>Categories & Services</span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/10 text-accent border border-accent/20">
                  {allSectors.length} {allSectors.length === 1 ? "Category" : "Categories"}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {allSectors.map((sector, idx) => (
                  <div
                    key={sector + idx}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-secondary/80 hover:bg-secondary border border-border/80 px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors shadow-2xs"
                  >
                    <CategoryIcon name={sector} className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span>{sector}</span>
                    {idx === 0 && allSectors.length > 1 && (
                      <span className="text-[9px] bg-accent/15 text-accent border border-accent/30 px-1.5 py-0.2 rounded font-bold uppercase tracking-tight">
                        Main
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Plant Address Row with Direction link */}
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/20 border border-border/60">
              <div className="h-8 w-8 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0 mt-0.5">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Plant / Office Location
                </div>
                <div className="text-xs sm:text-sm font-semibold text-foreground mt-0.5 leading-snug">
                  {business.companyAddress || "Surat Business Hub Industrial Zone, Bharuch, Gujarat"}
                </div>
                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline mt-1"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            {/* Key Business Details Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg border border-border/60 bg-card">
                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">Contact Person</span>
                <span className="font-bold text-foreground truncate block mt-0.5">
                  {business.name || business.business}
                </span>
              </div>

              <div className="p-2.5 rounded-lg border border-border/60 bg-card">
                <span className="text-[10px] text-muted-foreground font-semibold uppercase block">GSTIN</span>
                <span className="font-mono font-bold text-foreground truncate block mt-0.5">
                  {business.gstNumber || "Verified"}
                </span>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: SERVICES & CATEGORIES */}
        {activeTab === "services" && (
          <div className="space-y-3">
            <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
              Industrial Categories & Operational Sectors
            </div>

            <div className="flex flex-wrap gap-2">
              {allSectors.map((sector, idx) => (
                <div
                  key={sector + idx}
                  className="inline-flex items-center gap-2 rounded-xl bg-secondary/80 border border-border px-3 py-2 text-xs font-semibold text-foreground shadow-2xs hover:border-accent/40 transition-colors"
                >
                  <CategoryIcon name={sector} className="h-4 w-4 text-accent" />
                  <span>{sector}</span>
                  {idx === 0 && (
                    <span className="text-[9px] bg-accent text-accent-foreground px-1.5 py-0.5 rounded-md font-extrabold uppercase tracking-tight">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 rounded-xl bg-accent/5 border border-accent/20 text-xs text-muted-foreground leading-relaxed">
              💡 <strong>Directory Exposure:</strong> Your business will be indexed and searchable under all {allSectors.length} categories on Surat Support.
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT & PLANT (NO SUPPORT ID) */}
        {activeTab === "about" && (
          <div className="space-y-3.5 text-xs">

            {/* Full Company Address */}
            <div className="p-3.5 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Registered Plant Address
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(business.companyAddress || "", "addr", "Address")}
                  className="text-[11px] text-accent font-semibold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  {copiedKey === "addr" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{copiedKey === "addr" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="font-semibold text-foreground leading-relaxed text-sm">
                {business.companyAddress || "Surat Business Hub, Taluka Vagra, Dist. Bharuch, Gujarat"}
              </div>
            </div>

            {/* Contact Person & Legal Credentials */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Owner / Contact Person
                </span>
                <span className="text-sm font-bold text-foreground block">
                  {business.name || business.business}
                </span>
              </div>

              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Primary Sector
                </span>
                <span className="text-sm font-bold text-accent block truncate">
                  {business.category || "Industrial Business"}
                </span>
              </div>

              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  GST Number
                </span>
                <span className="text-sm font-mono font-bold text-foreground block">
                  {business.gstNumber || "Not Provided"}
                </span>
              </div>

              <div className="p-3 rounded-xl border border-border bg-card">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  Established Year
                </span>
                <span className="text-sm font-bold text-foreground block">
                  {business.establishYear ? `Year ${business.establishYear}` : "Verified Member"}
                </span>
              </div>
            </div>

            {/* Share action */}
            <button
              type="button"
              onClick={handleShare}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary/80 hover:bg-secondary py-2.5 text-xs font-bold text-foreground transition-colors cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-accent" />
              <span>Share Company Profile Link</span>
            </button>

          </div>
        )}

      </div>

    </div>
  );
}
