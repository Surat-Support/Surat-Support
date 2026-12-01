import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { 
  Mail, 
  KeyRound, 
  AlertCircle, 
  ShieldCheck, 
  ArrowRight, 
  Home, 
  Loader2, 
  RotateCw, 
  ArrowLeft 
} from "lucide-react";
import { loginWithVerifiedEmail } from "../../lib/admin-auth";
import { sendAdminLoginOtp, verifyAdminLoginOtp } from "../../lib/email";
import { toast } from "sonner";
import logoImg from "@/assets/logo.png";

export const Route = createFileRoute("/admin/login")({
  head: () => ({
    meta: [
      { title: "Admin Login — Surat Support" },
      { name: "description", content: "Sign in to the Surat Support Admin Panel." },
    ],
  }),
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const navigate = useNavigate();
  
  // Login state
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const otpInputRef = useRef<HTMLInputElement>(null);

  // Resend countdown timer
  useEffect(() => {
    let timer: any;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  // Focus OTP input when moving to OTP step
  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => otpInputRef.current?.focus(), 150);
    }
  }, [step]);

  // 1. Send OTP
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setErrorMessage("Please enter your email address.");
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await sendAdminLoginOtp({
        data: { email: normalizedEmail }
      });

      if (res?.success) {
        setStep("otp");
        setOtp("");
        setCountdown(60);
        toast.success("OTP sent to your email address! Please check your inbox.");
      } else {
        const err = res?.error || "Invalid email address or unauthorized account.";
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

  // 2. Verify OTP & Log In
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
      const res = await verifyAdminLoginOtp({
        data: {
          email: email.trim().toLowerCase(),
          otp: cleanOtp,
        }
      });

      if (res?.success) {
        const loggedIn = loginWithVerifiedEmail(email.trim().toLowerCase());
        if (loggedIn) {
          toast.success("Login successful! Welcome to the Admin Panel.");
          setTimeout(() => {
            navigate({ to: "/admin", replace: true });
          }, 500);
        } else {
          setErrorMessage("Failed to establish session. Please try again.");
          toast.error("Failed to establish session.");
        }
      } else {
        const err = res?.error || "Invalid OTP code. Please check and try again.";
        setErrorMessage(err);
        toast.error(err);
      }
    } catch (err: any) {
      const msg = err?.message || "Verification failed. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 py-16 text-foreground sm:px-6 lg:px-8">
      {/* Subtle Background Glow Elements */}
      <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-accent/5 blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 -z-10 h-80 w-80 rounded-full bg-primary/5 blur-[130px]" />

      {/* Back to main website home */}
      <a
        href="/"
        className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 sm:px-4 sm:py-2 text-xs font-semibold text-muted-foreground shadow-xs transition-all hover:bg-secondary hover:text-foreground z-10"
      >
        <Home className="h-3.5 w-3.5" />
        <span>Back to Website</span>
      </a>

      {/* Main card */}
      <div className="w-full max-w-md animate-in fade-in zoom-in-95 duration-500 mt-6 sm:mt-0">
        
        {/* Header Branding */}
        <div className="flex flex-col items-center mb-6 sm:mb-8 text-center">
          <div className="flex items-center justify-center mb-3">
            <img src={logoImg} alt="Surat Support" className="h-14 sm:h-16 w-auto object-contain" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Admin Portal
          </h1>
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

          {/* STEP 1: EMAIL INPUT */}
          {step === "email" && (
            <form onSubmit={handleSendOtp} className="space-y-5" noValidate>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Email Address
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
                    placeholder="Enter your email address"
                    autoFocus
                    className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSendingOtp}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 py-3 text-sm font-bold text-accent-foreground shadow-sm transition-all duration-200 hover:scale-[1.01] active:scale-98 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSendingOtp ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Requesting OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Request OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: OTP VERIFICATION */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="rounded-xl bg-secondary/50 border border-border p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="truncate">
                    <div className="text-[11px] text-muted-foreground">OTP sent to:</div>
                    <div className="text-xs font-bold text-foreground truncate">{email}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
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
              </div>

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
