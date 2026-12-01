import { createFileRoute } from "@tanstack/react-router";
import { 
  Download, 
  Share2, 
  Phone, 
  Mail, 
  Globe, 
  Users, 
  Handshake, 
  TrendingUp, 
  ShieldCheck, 
  BookOpen, 
  Megaphone, 
  Globe2, 
  ArrowRight,
  Eye,
  CheckCircle2,
  Building2,
  Layers,
  Sparkles,
  Printer
} from "lucide-react";
import { useState } from "react";
import logoImg from "@/assets/logo.png";

export const Route = createFileRoute("/brochure")({
  head: () => ({
    meta: [
      { title: "Official Brochure — Surat Support" },
      { name: "description", content: "Download and view the official Surat Support brochure. World's first smart industrial support ecosystem." },
      { property: "og:title", content: "Surat Support Official Brochure" },
      { property: "og:description", content: "World's First Smart Industrial Support Platform. Read or download our official brochure." },
    ],
  }),
  component: BrochurePage,
});

function BrochurePage() {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Surat Support Official Brochure",
          text: "World's First Smart Industrial Support Platform. Check out our brochure!",
          url: window.location.href,
        });
      } else {
        throw new Error("Share not supported");
      }
    } catch {
      // Fallback: copy link to clipboard
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const services = [
    {
      icon: Users,
      title: "Business Directory & Networking",
      tag: "Free Registration",
      desc: "Connect with businesses, suppliers, manufacturers and service providers across the Surat industrial ecosystem.",
    },
    {
      icon: Handshake,
      title: "Business Connections",
      tag: "Verified Matches",
      desc: "Connect with relevant businesses and create valuable opportunities for collaboration and growth.",
    },
    {
      icon: Users,
      title: "Accountant Manpower",
      tag: "Professional Staffing",
      desc: "Find qualified accountants, Tally operators and accounting professionals according to your business needs.",
    },
    {
      icon: BookOpen,
      title: "Tally & Accounting Solutions",
      tag: "Software & Support",
      desc: "Simplify accounting, billing and financial management with Tally and accounting solutions.",
    },
    {
      icon: Megaphone,
      title: "Advertising & Promotion",
      tag: "Targeted Marketing",
      desc: "Promote your business, products and services through targeted advertising and promotional opportunities on the Surat Support platform.",
    },
    {
      icon: Globe2,
      title: "Website Development",
      tag: "Digital Solutions",
      desc: "Build professional, modern and business-focused websites that help companies establish their online presence and grow digitally.",
    },
  ];

  return (
    <div className="min-h-screen bg-muted/20 print:bg-white print:text-black">
      {/* Top Banner (Sticky Action Bar for easy sharing/downloading) */}
      <div className="sticky top-16 z-30 w-full border-b border-border/60 bg-background/95 py-3 backdrop-blur print:hidden shadow-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-2.5 w-2.5 rounded-full bg-accent animate-pulse shrink-0"></span>
            <div>
              <span className="text-xs sm:text-sm font-bold text-foreground">Official Surat Support Brochure</span>
              <span className="hidden sm:inline text-xs text-muted-foreground ml-2">| 4 Pages • Industrial Support Ecosystem</span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/dahej-support-brochure.pdf"
              download="dahej-support-brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent hover:bg-accent/90 px-3.5 py-1.5 text-xs font-semibold text-accent-foreground shadow-sm transition-transform hover:scale-[1.02] active:scale-95"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF (5.1 MB)
            </a>
            <a
              href="/dahej-support-brochure.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:bg-accent/10 active:scale-95"
            >
              <Eye className="h-3.5 w-3.5 text-accent" />
              Open PDF
            </a>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:bg-accent/10 active:scale-95 cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-muted-foreground" />
              {copied ? "Link Copied!" : "Share"}
            </button>
            <button
              onClick={() => window.print()}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-input bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-xs transition-all hover:bg-accent/10 active:scale-95 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5 text-muted-foreground" />
              Print
            </button>
          </div>
        </div>
      </div>

      {/* Brochure Content */}
      <div className="mx-auto max-w-4xl px-3 sm:px-6 py-6 sm:py-10 print:p-0 space-y-10 sm:space-y-14">
        
        {/* ========================================================================= */}
        {/* PAGE 1: COVER PAGE */}
        {/* ========================================================================= */}
        <div className="relative">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground print:hidden px-1">
            <span>Page 1 of 4 • Cover</span>
            <span className="text-accent">Surat Support</span>
          </div>

          <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#091D34] text-white shadow-xl border border-border/40 print:mb-0 print:h-[297mm] print:w-[210mm] print:rounded-none print:shadow-none print:page-break-after-always">
            {/* Top decorative curved orange arch / swoosh */}
            <div className="absolute top-0 right-0 left-0 h-4 bg-gradient-to-r from-accent via-amber-500 to-accent" />
            <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl pointer-events-none" />
            
            {/* Refinery background element */}
            <div className="absolute inset-0 opacity-20 mix-blend-luminosity bg-[url('https://images.unsplash.com/photo-1516937941344-00b4e0337589?auto=format&fit=crop&q=80&w=1200')] bg-cover bg-center" />
            
            <div className="relative flex min-h-[580px] sm:min-h-[660px] flex-col justify-between p-6 sm:p-12 print:min-h-0 print:h-full print:p-14">
              
              {/* Top Logo Container */}
              <div className="flex flex-col items-center text-center pt-2">
                <div className="rounded-2xl bg-white p-3.5 sm:p-4 shadow-xl border border-white/20 inline-block mb-3 sm:mb-4">
                  <img src={logoImg} alt="Surat Support" className="h-12 sm:h-16 w-auto object-contain" />
                </div>
                <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm uppercase">
                  SURAT <span className="text-accent">SUPPORT</span>
                </h1>
                <p className="mt-2 text-sm sm:text-base font-semibold tracking-wide text-white/90 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-xs border border-white/15">
                  World's First Smart Industrial Support
                </p>
              </div>

              {/* Middle Vision highlight */}
              <div className="my-auto py-6 sm:py-8 text-center max-w-xl mx-auto">
                <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                  Connecting businesses, suppliers, service providers, and professionals across the Surat industrial ecosystem through one unified platform.
                </p>
              </div>

              {/* Bottom 3-Pillars: Connect, Support, Grow */}
              <div className="space-y-6">
                <div className="grid grid-cols-3 gap-3 sm:gap-6 border-t border-white/15 pt-6 text-center">
                  <div className="flex flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground font-bold shadow-md">
                      <Handshake className="h-5 w-5" />
                    </div>
                    <h3 className="mt-2 text-xs sm:text-sm font-black uppercase tracking-wider text-white">CONNECT</h3>
                    <p className="text-[11px] text-white/70 mt-0.5 hidden sm:block">Find right companies</p>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground font-bold shadow-md">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <h3 className="mt-2 text-xs sm:text-sm font-black uppercase tracking-wider text-white">SUPPORT</h3>
                    <p className="text-[11px] text-white/70 mt-0.5 hidden sm:block">Access expert help</p>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-accent-foreground font-bold shadow-md">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                    <h3 className="mt-2 text-xs sm:text-sm font-black uppercase tracking-wider text-white">GROW</h3>
                    <p className="text-[11px] text-white/70 mt-0.5 hidden sm:block">Scale business locally</p>
                  </div>
                </div>

                {/* Cover Page Footer Bar */}
                <div className="rounded-xl bg-[#061527]/90 border border-white/10 p-3 flex flex-wrap items-center justify-around gap-2 text-xs text-white/90">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Globe className="h-4 w-4 text-accent shrink-0" />
                    <span>www.dahejsupport.com</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Mail className="h-4 w-4 text-accent shrink-0" />
                    <span>info@dahejsupport.com</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-medium">
                    <Phone className="h-4 w-4 text-accent shrink-0" />
                    <span>+91 96015 74966</span>
                  </div>
                </div>
              </div>

            </div>
          </section>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 2: ABOUT US & OUR VISION */}
        {/* ========================================================================= */}
        <div className="relative">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground print:hidden px-1">
            <span>Page 2 of 4 • About Us & Vision</span>
            <span className="text-accent">Surat Support</span>
          </div>

          <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-lg print:mb-0 print:h-[297mm] print:w-[210mm] print:rounded-none print:shadow-none print:border-none print:page-break-after-always">
            {/* Top header strip */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-accent" />
            
            {/* Page Header with Mini Logo */}
            <div className="flex items-center justify-between border-b border-border/70 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <img src={logoImg} alt="Surat Support" className="h-8 w-auto object-contain" />
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-foreground">SURAT SUPPORT</div>
                  <div className="text-[10px] text-muted-foreground font-medium">World's First Smart Industrial Support</div>
                </div>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent uppercase tracking-wider">
                About Us
              </span>
            </div>

            <div className="space-y-6">
              {/* About Us Main Body */}
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-accent">About us</h2>
                
                <div className="mt-4 space-y-3.5 text-sm sm:text-base leading-relaxed text-foreground/90 font-normal">
                  <p>
                    <strong className="text-foreground">Surat Support</strong> is a smart industrial business support platform created to connect businesses, suppliers, service providers and professionals within the Surat industrial ecosystem.
                  </p>
                  <p>
                    We make it easier for businesses to discover the right companies, connect with the right people and access the right support — <strong className="text-accent">all through one platform.</strong>
                  </p>
                  <p>
                    Our platform brings together businesses across different industrial categories, helping them become more visible, accessible and connected within the local business community.
                  </p>
                  <p>
                    Our vision goes beyond business networking. We are expanding our ecosystem to provide professional manpower solutions, especially <strong className="text-foreground">accountants and accounting professionals</strong>, along with <strong className="text-foreground">Tally and accounting software, CRM</strong> and other technology-driven business solutions.
                  </p>
                  <div className="rounded-xl bg-accent/10 border border-accent/20 p-3.5 sm:p-4 text-foreground font-semibold text-xs sm:text-sm">
                    ✨ With a combination of <span className="text-accent">Business Networking + Manpower + Technology</span>, Surat Support aims to become a complete industrial business support ecosystem.
                  </div>
                </div>
              </div>

              {/* Our Vision Card */}
              <div className="rounded-2xl bg-secondary/40 border border-border p-5 sm:p-6">
                <div className="flex items-center gap-2 text-accent font-bold text-base sm:text-lg">
                  <TrendingUp className="h-5 w-5" />
                  <h3>OUR VISION</h3>
                </div>
                <p className="mt-3 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  Surat Support envisions building a <strong>smart, connected and reliable industrial business ecosystem</strong> where businesses can easily discover the right companies, suppliers, services, professionals and resources they need to operate and grow.
                </p>
                <p className="mt-2 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  Our vision is to make business support more accessible, efficient and convenient through one connected platform.
                </p>
              </div>

              {/* Page Footer Bar */}
              <div className="rounded-xl bg-primary text-primary-foreground p-3 flex flex-wrap items-center justify-around gap-2 text-xs border border-primary/20">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>www.dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>info@dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>+91 96015 74966</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 3: MISSION & FOR BUSINESS */}
        {/* ========================================================================= */}
        <div className="relative">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground print:hidden px-1">
            <span>Page 3 of 4 • Mission & For Business</span>
            <span className="text-accent">Surat Support</span>
          </div>

          <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-lg print:mb-0 print:h-[297mm] print:w-[210mm] print:rounded-none print:shadow-none print:border-none print:page-break-after-always">
            {/* Top header strip */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-accent" />

            {/* Page Header with Mini Logo */}
            <div className="flex items-center justify-between border-b border-border/70 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <img src={logoImg} alt="Surat Support" className="h-8 w-auto object-contain" />
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-foreground">SURAT SUPPORT</div>
                  <div className="text-[10px] text-muted-foreground font-medium">World's First Smart Industrial Support</div>
                </div>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent uppercase tracking-wider">
                Mission & Scope
              </span>
            </div>

            <div className="space-y-6">
              {/* Introduction Paragraph */}
              <div className="text-sm sm:text-base leading-relaxed text-foreground/90 font-normal bg-secondary/20 p-4 rounded-xl border border-border/60">
                <p>
                  We aim to grow beyond a business directory and develop into a <strong className="text-foreground">complete industrial support ecosystem</strong>, bringing together business networking, professional manpower, accounting solutions, Tally, CRM and technology-driven business services. Starting from Surat, our vision is to create a stronger and more connected business community that supports long-term industrial growth.
                </p>
              </div>

              {/* OUR MISSION */}
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-accent flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  OUR MISSION
                </h2>
                <div className="mt-3 space-y-3 text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  <p>
                    Our mission is to <strong>simplify the way businesses connect, find support and manage their everyday requirements.</strong> We aim to connect businesses with relevant suppliers, service providers and professionals while making it easier for companies to discover reliable products, services and business opportunities within the industrial ecosystem.
                  </p>
                  <p>
                    As we expand, we are committed to providing practical business solutions including <strong>professional manpower, especially accountants and accounting professionals, Tally and accounting solutions, CRM and other technology-driven services.</strong> Through these solutions, Surat Support aims to save businesses time, simplify their operations and provide the support they need to focus on growth.
                  </p>
                </div>
              </div>

              {/* FOR BUSINESS */}
              <div className="rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#0D1F3C] text-white p-5 sm:p-7 shadow-md">
                <div className="text-xs font-black tracking-widest text-accent uppercase">FOR BUSINESS</div>
                <h3 className="mt-1 text-base sm:text-xl font-bold text-white">
                  Everything Your Business Needs, Closer Than Ever.
                </h3>
                <p className="mt-2.5 text-xs sm:text-sm text-white/85 leading-relaxed">
                  Whether you are a manufacturer, supplier, trader, contractor, service provider or professional, Surat Support is designed to help you become more connected within the industrial ecosystem.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {["Manufacturers", "Suppliers", "Traders", "Contractors", "Service Providers", "Professionals"].map((category) => (
                    <span 
                      key={category} 
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-xs border border-white/10"
                    >
                      <CheckCircle2 className="h-3 w-3 text-accent" />
                      {category}
                    </span>
                  ))}
                </div>
              </div>

              {/* Page Footer Bar */}
              <div className="rounded-xl bg-primary text-primary-foreground p-3 flex flex-wrap items-center justify-around gap-2 text-xs border border-primary/20">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>www.dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>info@dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>+91 96015 74966</span>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* ========================================================================= */}
        {/* PAGE 4: SERVICES & CONTACT US */}
        {/* ========================================================================= */}
        <div className="relative">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-muted-foreground print:hidden px-1">
            <span>Page 4 of 4 • Services & Contact</span>
            <span className="text-accent">Surat Support</span>
          </div>

          <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card p-6 sm:p-10 shadow-lg print:h-[297mm] print:w-[210mm] print:rounded-none print:shadow-none print:border-none">
            {/* Top header strip */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-accent" />

            {/* Page Header with Mini Logo */}
            <div className="flex items-center justify-between border-b border-border/70 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <img src={logoImg} alt="Surat Support" className="h-8 w-auto object-contain" />
                <div>
                  <div className="text-xs font-black uppercase tracking-wider text-foreground">SURAT SUPPORT</div>
                  <div className="text-[10px] text-muted-foreground font-medium">World's First Smart Industrial Support</div>
                </div>
              </div>
              <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-bold text-accent uppercase tracking-wider">
                Services & Support
              </span>
            </div>

            <div className="space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-accent">OUR SERVICES</h2>
                
                {/* 6 Services Grid */}
                <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                  {services.map((s, idx) => (
                    <div 
                      key={idx} 
                      className="group rounded-xl border border-border bg-secondary/20 p-3.5 sm:p-4 transition-all duration-200 hover:border-accent hover:bg-secondary/40"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground font-bold shadow-xs">
                          <s.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="text-xs sm:text-sm font-bold text-foreground">
                            {s.title} {s.tag && <span className="font-medium text-accent text-xs">({s.tag})</span>} :
                          </h3>
                          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                            {s.desc}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CONTACT US BOX */}
              <div className="rounded-2xl border-2 border-dashed border-accent/40 bg-accent/5 p-5 sm:p-6">
                <h3 className="text-lg sm:text-xl font-bold text-foreground">CONTACT US</h3>
                <p className="mt-1 text-xs sm:text-sm text-muted-foreground font-medium">
                  We're here to connect, support and grow with your business.
                </p>

                <div className="mt-4 grid gap-3 sm:grid-cols-3 text-xs">
                  <a
                    href="https://www.dahejsupport.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3 font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    <Globe className="h-4 w-4 text-accent shrink-0" />
                    <div>
                      <div className="text-[10px] text-muted-foreground font-normal">Website</div>
                      <span className="truncate">www.dahejsupport.com</span>
                    </div>
                  </a>

                  <a
                    href="mailto:help@dahejsupport.com"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3 font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    <Mail className="h-4 w-4 text-accent shrink-0" />
                    <div>
                      <div className="text-[10px] text-muted-foreground font-normal">Mail</div>
                      <span className="truncate">help@dahejsupport.com</span>
                    </div>
                  </a>

                  <a
                    href="tel:+919601574966"
                    className="flex items-center gap-2.5 rounded-lg border border-border bg-card p-3 font-semibold transition-colors hover:border-accent hover:text-accent"
                  >
                    <Phone className="h-4 w-4 text-accent shrink-0" />
                    <div>
                      <div className="text-[10px] text-muted-foreground font-normal">Call</div>
                      <span>96015 74966</span>
                    </div>
                  </a>
                </div>

                {/* Visit Our Website Highlight Banner */}
                <div className="mt-5 rounded-xl bg-primary text-primary-foreground p-4 text-center shadow-xs">
                  <div className="text-[11px] uppercase tracking-widest font-bold text-accent">VISIT OUR WEBSITE</div>
                  <a 
                    href="https://www.dahejsupport.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 text-base sm:text-xl font-extrabold text-white hover:underline"
                  >
                    www.dahejsupport.com
                    <ArrowRight className="h-4 w-4 text-accent" />
                  </a>
                </div>
              </div>

              {/* Page Footer Bar */}
              <div className="rounded-xl bg-primary text-primary-foreground p-3 flex flex-wrap items-center justify-around gap-2 text-xs border border-primary/20">
                <div className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>www.dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>info@dahejsupport.com</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
                  <span>+91 96015 74966</span>
                </div>
              </div>
            </div>
          </section>
        </div>

      </div>
    </div>
  );
}
