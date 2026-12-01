import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { 
  Building2, 
  Mail, 
  KeyRound, 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  Loader2, 
  RotateCw, 
  CheckCircle2, 
  AlertCircle, 
  LogOut, 
  Home,
  Briefcase,
  Phone,
  MapPin,
  Calendar,
  Sparkles,
  Clock
} from "lucide-react";
import { 
  getCompanySession, 
  setCompanySession, 
  clearCompanySession, 
  CompanySession 
} from "@/lib/company-auth";
import { sendCompanyLoginOtp, verifyCompanyLoginOtp } from "@/lib/email";
import { toast } from "sonner";
import { CompanyProfileEditor } from "@/components/company/company-profile-editor";
import logoImg from "@/assets/logo.png";
import launchFeatureImg1 from "@/assets/launch-feature-dec2026.jpg";

// Target launch date and time: 1st December 2026, 07:00 AM IST (UTC+05:30)
const TARGET_LAUNCH_TIME = new Date("2026-12-01T07:00:00+05:30").getTime();

export const Route = createFileRoute("/company/login")({
  head: () => ({
    meta: [
      { title: "Company Login — Surat Support" },
      { name: "description", content: "Login portal for approved Surat Support businesses." },
    ],
  }),
  component: CompanyLoginPage,
});

export function CompanyLoginPage() {
  const navigate = useNavigate();

  // Active session state
  const [session, setSession] = useState<CompanySession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  // Form states
  const [step, setStep] = useState<"details" | "otp">("details");
  const [supportId, setSupportId] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [verifiedCompany, setVerifiedCompany] = useState<{
    name: string;
    supportId: string;
    email: string;
  } | null>(null);

  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const otpInputRef = useRef<HTMLInputElement>(null);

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

  // Allow early access / testing login override via query param ?login=true or toggle
  const [showLoginOverride, setShowLoginOverride] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("login") === "true") {
        setShowLoginOverride(true);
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

  // Check if company is already logged in
  useEffect(() => {
    const existing = getCompanySession();
    if (existing) {
      setSession(existing);
    }
    setIsInitializing(false);
  }, []);

  // Listen to session changes
  useEffect(() => {
    const handleSessionChange = (e: any) => {
      setSession(e.detail);
    };
    window.addEventListener("dahej-company-session-change", handleSessionChange);
    return () => {
      window.removeEventListener("dahej-company-session-change", handleSessionChange);
    };
  }, []);

  // Resend OTP countdown timer
  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Auto-focus OTP input when switching to OTP step
  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 150);
    }
  }, [step]);

  // STEP 1: Validate Support ID & Email, then trigger OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");

    const cleanSupportId = supportId.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanSupportId) {
      setErrorMessage("Please enter your Company Support ID (e.g. DS/08/455).");
      return;
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMessage("Please enter your registered company email address.");
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await sendCompanyLoginOtp({
        data: {
          supportId: cleanSupportId,
          email: cleanEmail,
        },
      });

      if (res?.success) {
        setVerifiedCompany({
          name: res.companyName || "Approved Business",
          supportId: res.supportId || cleanSupportId,
          email: res.email || cleanEmail,
        });
        setStep("otp");
        setOtp("");
        setCountdown(60);
        toast.success(`OTP sent to ${cleanEmail}. Please check your inbox!`);
      } else {
        const err = res?.error || "Verification failed. Please check your credentials.";
        setErrorMessage(err);
        toast.error(err);
      }
    } catch (err: any) {
      const msg = err?.message || "Connection error. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // STEP 2: Verify OTP and log in
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const cleanOtp = otp.trim();
    if (!cleanOtp || cleanOtp.length !== 6) {
      setErrorMessage("Please enter the complete 6-digit OTP code.");
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const res = await verifyCompanyLoginOtp({
        data: {
          supportId: supportId.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
          otp: cleanOtp,
        },
      });

      if (res?.success && res.company) {
        setCompanySession(res.company);
        setSession(res.company);
        toast.success(`Welcome, ${res.company.name}! You are successfully logged in.`);
      } else {
        const err = res?.error || "Invalid OTP code. Please try again.";
        setErrorMessage(err);
        toast.error(err);
      }
    } catch (err: any) {
      const msg = err?.message || "Connection error. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Logout handler
  const handleLogout = () => {
    clearCompanySession();
    setSession(null);
    setStep("details");
    setSupportId("");
    setEmail("");
    setOtp("");
    setVerifiedCompany(null);
    setErrorMessage("");
    toast.info("Logged out successfully.");
  };

  if (isInitializing) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-muted/20">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-9 w-9 animate-spin text-accent" />
          <p className="text-sm font-medium text-muted-foreground">Loading company portal...</p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // VIEW A: LOGGED IN COMPANY VIEW (Interactive Profile Editor with Live Split-Screen Preview)
  // ==========================================================
  if (session) {
    return <CompanyProfileEditor initialSession={session} onLogout={handleLogout} />;
  }

  // ==========================================================
  // VIEW PRE-LAUNCH: COUNTDOWN & POSTER DETAILS VIEW (Before 1st Dec 2026, 07:00 AM IST)
  // ==========================================================
  if (!timeLeft.isLaunched && !showLoginOverride) {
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
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-accent/10 border border-accent/25 px-3 py-1 text-xs font-bold text-accent">
              <Sparkles className="h-3 w-3" />
              Company Portal
            </span>
          </div>
        </header>

        {/* Main Content Grid: Left Poster & Details, Right Countdown */}
        <main className="max-w-7xl mx-auto w-full py-8 sm:py-12 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            
            {/* LEFT COLUMN: Full Poster Image & Specifications (Desktop: Left 7 cols, Mobile: 2nd) */}
            <div className="order-2 lg:order-1 lg:col-span-7 space-y-6">
              
              {/* Full Poster Image (First Popup Poster) */}
              <div className="relative w-full overflow-hidden rounded-2xl border border-border bg-white shadow-md">
                <img
                  src={launchFeatureImg1}
                  alt="Now You Can Add Photos & Edit Your Profiles - Launching 1st December 2026"
                  className="w-full h-auto object-contain"
                />
              </div>

              {/* Detailed Points Below Poster */}
              <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-accent border border-accent/25">
                    <Sparkles className="h-3 w-3" />
                    New Upgrade for Companies
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 border border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3" />
                    100% Free Service
                  </span>
                </div>

                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight leading-snug">
                    Now You Can Add Photos & Edit Your Profiles
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1.5 leading-relaxed">
                    All approved and verified companies in Surat Business Hub will be able to self-manage their presence on Surat Support to get more customers and industrial contracts.
                  </p>
                </div>

                {/* 4 Feature Highlights Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/15 text-accent text-xs">📸</span>
                      <span>Upload Showcase Photos</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Upload up to 5 high-resolution photos of factory setup, machinery, workshops, and warehouse facilities.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/15 text-accent text-xs">✏️</span>
                      <span>Edit Profile Credentials</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Update official addresses, contact persons, phone numbers, WhatsApp, GSTIN, and operational sectors.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/15 text-accent text-xs">👁️</span>
                      <span>Live Directory Preview</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Split-screen real-time preview lets you see exactly how prospective buyers and clients see your listing.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl border border-border/80 bg-secondary/30">
                    <div className="flex items-center gap-2 font-bold text-foreground">
                      <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent/15 text-accent text-xs">🔒</span>
                      <span>Secure Support ID Login</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">
                      Only verified company owners can log in using their confidential Support ID and registered email OTP.
                    </p>
                  </div>
                </div>

              </div>

            </div>

            {/* RIGHT COLUMN: Live Countdown Timer & Access Status (Desktop: Right 5 cols, Mobile: 1st on top) */}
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
                    <span>Automated Activation</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    Company portal login will be activated automatically once the countdown reaches zero. You will then be able to enter your Support ID and receive a login OTP on your registered email.
                  </p>
                </div>

                {/* Pre-Register / Actions */}
                <div className="mt-6 pt-5 border-t border-border flex flex-col gap-2.5">
                  <Link
                    to="/list-business"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 py-3 text-xs sm:text-sm font-bold text-accent-foreground shadow-sm transition-all hover:scale-[1.01] active:scale-98"
                  >
                    <span>List Your Business Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/directory"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card hover:bg-secondary py-2.5 text-xs font-bold text-foreground transition-colors"
                  >
                    <span>Explore Business Directory</span>
                  </Link>
                </div>

                {/* Subtle early access / admin testing trigger */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowLoginOverride(true)}
                    className="text-[11px] text-muted-foreground/60 hover:text-accent underline transition-colors cursor-pointer"
                  >
                    Already have Support ID? Preview Login →
                  </button>
                </div>

              </div>

            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-7xl mx-auto w-full pt-6 border-t border-border/60 text-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} Surat Support. Verified B2B Industrial Directory for Surat Business Hub.</p>
        </footer>

      </div>
    );
  }

  // ==========================================================
  // VIEW B: COMPANY LOGIN FORM (Shown on/after 1st Dec 2026 07:00 AM IST or via override)
  // ==========================================================
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 py-16 text-foreground sm:px-6 lg:px-8">
      
      {/* Subtle Ambient Background Glows */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-accent/5 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-80 w-80 rounded-full bg-primary/5 blur-[130px]" />

      {/* Back to main website home */}
      <Link
        to="/"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-muted-foreground shadow-xs transition-all hover:bg-secondary hover:text-foreground z-10"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Back to Website</span>
      </Link>

      {/* Return to Countdown Button if early preview is active */}
      {!timeLeft.isLaunched && showLoginOverride && (
        <button
          type="button"
          onClick={() => setShowLoginOverride(false)}
          className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-accent hover:bg-secondary shadow-xs transition-all cursor-pointer z-10"
        >
          <Clock className="h-3.5 w-3.5" />
          <span>Back to Countdown</span>
        </button>
      )}

      {/* Main card */}
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500 mt-6 sm:mt-0">
        
        {/* Header Branding */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 text-center">
          <div className="flex items-center justify-center mb-3">
            <img src={logoImg} alt="Surat Support" className="h-14 sm:h-16 w-auto object-contain" />
          </div>
          
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Company Portal
          </h1>
          
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-sm leading-relaxed">
            Official portal for verified businesses to manage company profiles, showcase industrial services, and update business credentials on Surat Support.
          </p>
        </div>

        {/* Card Container */}
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-card">
          
          {/* Error Message Box */}
          {errorMessage && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 p-3.5 text-xs font-medium text-destructive animate-in shake duration-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-destructive mt-0.5" />
              <div className="flex-1 leading-relaxed">{errorMessage}</div>
            </div>
          )}

          {/* STEP 1: SUPPORT ID + REGISTERED EMAIL */}
          {step === "details" && (
            <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
              
              {/* Field 1: Support ID */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Support ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={supportId}
                    onChange={(e) => {
                      setSupportId(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="e.g. DS/08/455"
                    autoFocus
                    className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm font-semibold tracking-wide uppercase text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Your unique ID provided in your approval confirmation email (e.g. DS/08/455).
                </p>
              </div>

              {/* Field 2: Registered Email Address */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Registered Email ID
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                  </div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Enter registered company email"
                    className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  The official email address registered with this company.
                </p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSendingOtp}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 py-3 text-sm font-bold text-accent-foreground shadow-sm transition-all duration-200 hover:scale-[1.01] active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer mt-2"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying & Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Send Login OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              
              {/* Verified Company Information Pill */}
              <div className="rounded-xl bg-secondary/50 border border-border p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <Building2 className="h-4 w-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-xs font-bold text-foreground truncate">{verifiedCompany?.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      Support ID: <span className="font-semibold text-foreground">{verifiedCompany?.supportId}</span> • {verifiedCompany?.email}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("details");
                    setErrorMessage("");
                  }}
                  className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline cursor-pointer ml-2"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Change
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Enter 6-Digit OTP
                </label>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-muted-foreground">
                    <KeyRound className="h-4 w-4 text-accent" />
                  </div>
                  <input
                    ref={otpInputRef}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "");
                      setOtp(val);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="• • • • • •"
                    className="w-full rounded-xl border border-input bg-background py-3.5 pl-10 pr-4 text-center text-2xl font-black tracking-[0.45em] text-foreground placeholder:text-muted-foreground/40 outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/15 font-mono"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground text-center">
                  OTP sent to your registered company email.
                </p>
              </div>

              {/* Verify & Sign In Button */}
              <button
                type="submit"
                disabled={isVerifyingOtp || otp.length !== 6}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 py-3 text-sm font-bold text-accent-foreground shadow-sm transition-all duration-200 hover:scale-[1.01] active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isVerifyingOtp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying OTP...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verify & Log In</span>
                  </>
                )}
              </button>

              {/* Resend OTP button & timer */}
              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="text-muted-foreground">Didn't receive the code?</span>
                {countdown > 0 ? (
                  <span className="text-muted-foreground font-medium">
                    Resend in <span className="text-accent font-bold">{countdown}s</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp()}
                    disabled={isSendingOtp}
                    className="flex items-center gap-1 font-bold text-accent hover:underline cursor-pointer disabled:opacity-50"
                  >
                    <RotateCw className={`h-3 w-3 ${isSendingOtp ? "animate-spin" : ""}`} />
                    <span>Resend OTP</span>
                  </button>
                )}
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
