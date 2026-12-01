import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { z } from "zod";
import { CheckCircle2, ChevronDown, Mail, ShieldCheck, RefreshCw, KeyRound, AlertCircle, Edit2, Youtube, ExternalLink, Play, X } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { addBusiness, getCategories, DEFAULT_CATEGORIES, triggerBackgroundSync, subscribeToStore } from "../lib/business-store";
import { sendRegistrationOtp, verifyRegistrationOtp, sendRegistrationEmail } from "../lib/email";
import { toast } from "sonner";

export const Route = createFileRoute("/list-business")({
  head: () => ({
    meta: [
      { title: "List Your Business — Surat Support" },
      { name: "description", content: "Submit your business details to be listed on the Surat Support B2B directory." },
      { property: "og:title", content: "List Your Business — Surat Support" },
      { property: "og:description", content: "Register your company inside Surat Business Hub and grow your reach." },
    ],
  }),
  component: RegisterPage,
});

const listBusinessSchema = z.object({
  companyName: z.string().trim()
    .min(2, "Company/Vendor name must be at least 2 characters")
    .max(100)
    .regex(/^[a-zA-Z0-9\s.,&'-]+$/, "Company name contains invalid characters"),
  ownerName: z.string().trim()
    .min(2, "Owner name is required")
    .max(100)
    .regex(/^[a-zA-Z\s.]+$/, "Owner name must only contain letters, spaces and dots"),
  sectors: z.array(z.string()).min(1, "Please select at least one sector"),
  otherSectorText: z.string().trim().max(60, "Custom category name cannot exceed 60 characters").optional(),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(1000),
  phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit phone number starting with 6-9"),
  whatsapp: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit WhatsApp number starting with 6-9"),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(120),
  gstNumber: z.string().trim().toUpperCase().refine((val) => {
      if (!val) return true;
      return /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}Z[A-Z\d]{1}$/i.test(val);
    }, "Enter a valid 15-character GST number (e.g. 24AAAAA0000A1Z5)"),
  aadharNumber: z.string().trim().refine((val) => {
      if (!val) return true;
      return /^\d{12}$/.test(val);
    }, "Aadhar card number must be exactly 12 digits"),
  establishYear: z.string().trim()
    .regex(/^\d{4}$/, "Establish year must be exactly 4 digits")
    .refine((val) => {
      const year = parseInt(val, 10);
      const currentYear = new Date().getFullYear();
      return year >= 1800 && year <= currentYear;
    }, `Establish year must be between 1800 and ${new Date().getFullYear()}`),
  companyAddress: z.string().trim().min(5, "Company address must be at least 5 characters"),
  companyAddressLink: z.string().trim().url("Enter a valid URL starting with http:// or https://").optional().or(z.literal("")),
  godownAddress: z.string().trim().optional(),
  godownAddressLink: z.string().trim().url("Enter a valid URL starting with http:// or https://").optional().or(z.literal("")),
}).superRefine((data, ctx) => {
  if (data.sectors.includes("Other")) {
    if (!data.otherSectorText || data.otherSectorText.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please specify your custom sector name",
        path: ["otherSectorText"],
      });
    } else if (data.otherSectorText.trim().length > 60) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Sector name must be short (maximum 60 characters)",
        path: ["otherSectorText"],
      });
    }
  }
  const hasAadhar = !!(data.aadharNumber && data.aadharNumber.trim());
  const hasGst = !!(data.gstNumber && data.gstNumber.trim());
  if (!hasAadhar && !hasGst) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Either Aadhar Card or GST Number is required",
      path: ["aadharNumber"],
    });
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Either Aadhar Card or GST Number is required",
      path: ["gstNumber"],
    });
  }
});

type FormState = {
  companyName: string;
  ownerName: string;
  sectors: string[];
  otherSectorText: string;
  description: string;
  phone: string;
  whatsapp: string;
  email: string;
  gstNumber: string;
  aadharNumber: string;
  establishYear: string;
  companyAddress: string;
  companyAddressLink: string;
  godownAddress: string;
  godownAddressLink: string;
};

const initial: FormState = {
  companyName: "",
  ownerName: "",
  sectors: [],
  otherSectorText: "",
  description: "",
  phone: "",
  whatsapp: "",
  email: "",
  gstNumber: "",
  aadharNumber: "",
  establishYear: "",
  companyAddress: "",
  companyAddressLink: "",
  godownAddress: "",
  godownAddressLink: "",
};

function RegisterPage() {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);

  // Email OTP Verification state
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [otpError, setOtpError] = useState("");

  // Countdown timer effect
  useEffect(() => {
    if (otpCountdown > 0) {
      const timer = setTimeout(() => setOtpCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [otpCountdown]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  // Handle email changes with OTP state reset
  const handleEmailChange = (newVal: string) => {
    update("email", newVal.trim().toLowerCase());
    if (isEmailVerified) {
      setIsEmailVerified(false);
      setIsOtpSent(false);
      setOtpInput("");
      setOtpError("");
    }
  };

  // Send OTP
  const handleSendOtp = async () => {
    const emailVal = form.email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailVal || !emailRegex.test(emailVal)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address first." }));
      toast.error("Please enter a valid email address first.");
      return;
    }

    setIsSendingOtp(true);
    setOtpError("");
    try {
      const res = await sendRegistrationOtp({
        data: {
          email: emailVal,
          businessName: form.companyName || "Your Company",
        },
      });

      if (res && res.success) {
        setIsOtpSent(true);
        setOtpCountdown(60);
        toast.success(`OTP sent to ${emailVal}! Please check your Inbox / Spam folder.`);
      } else {
        const msg = res?.error || "Failed to send OTP. Please check email address.";
        setOtpError(msg);
        toast.error(msg);
      }
    } catch (err: any) {
      const msg = err?.message || "Failed to communicate with email server.";
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async () => {
    if (!otpInput || otpInput.trim().length !== 6) {
      setOtpError("Please enter the complete 6-digit OTP code.");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError("");
    try {
      const res = await verifyRegistrationOtp({
        data: {
          email: form.email.trim().toLowerCase(),
          otp: otpInput.trim(),
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setIsOtpSent(false);
        setOtpInput("");
        setOtpError("");
        toast.success("Email verified successfully! ✓");
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.email;
          return copy;
        });
      } else {
        const msg = res?.error || "Invalid OTP code. Please check and try again.";
        setOtpError(msg);
        toast.error(msg);
      }
    } catch (err: any) {
      const msg = err?.message || "Verification failed.";
      setOtpError(msg);
      toast.error(msg);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();

    // 1. Check if email is verified via OTP
    if (!isEmailVerified) {
      toast.error("Please verify your email address with OTP before submitting.");
      setErrors((prev) => ({ ...prev, email: "Email verification is required via OTP." }));
      return;
    }

    const result = listBusinessSchema.safeParse(form);
    if (!result.success) {
      const errs: Record<string, string> = {};
      for (const issue of result.error.issues) {
        if (issue.path[0] === "sectors") {
          errs.sectors = issue.message;
        } else {
          errs[issue.path[0] as string] = issue.message;
        }
      }
      setErrors(errs);
      toast.error("Please correct the highlighted errors before submitting.");
      return;
    }

    setIsSubmitting(true);

    // Save business to localStorage as pending
    const primaryCategory = (form.sectors.includes("Other") ? form.otherSectorText : form.sectors[0]) || "Water";
    const cleanSectors = form.sectors.map(s => s === "Other" ? form.otherSectorText : s).filter(Boolean);

    try {
      const created = addBusiness({
        name: form.ownerName,
        business: form.companyName,
        category: primaryCategory as any,
        phone: form.phone,
        email: form.email || undefined,
        location: form.companyAddress,
        description: form.description,
        sectors: cleanSectors,
        whatsapp: form.whatsapp,
        gstNumber: form.gstNumber || undefined,
        aadharNumber: form.aadharNumber,
        establishYear: form.establishYear,
        companyAddress: form.companyAddress,
        companyAddressLink: form.companyAddressLink || undefined,
        godownAddress: form.godownAddress || undefined,
        godownAddressLink: form.godownAddressLink || undefined,
      });

      // Call server function to send detailed confirmation email via Brevo
      if (form.email) {
        try {
          const maskedAadhar = form.aadharNumber 
            ? (form.aadharNumber.length >= 4 ? `•••• •••• ${form.aadharNumber.slice(-4)}` : form.aadharNumber) 
            : undefined;

          const promise = sendRegistrationEmail({
            data: {
              email: form.email.trim().toLowerCase(),
              businessName: form.companyName,
              ownerName: form.ownerName,
              uniqueId: created?.uniqueId || undefined,
              sectors: cleanSectors,
              establishYear: form.establishYear,
              phone: form.phone,
              whatsapp: form.whatsapp,
              gstNumber: form.gstNumber || undefined,
              aadharNumber: maskedAadhar,
              companyAddress: form.companyAddress,
              godownAddress: form.godownAddress || undefined,
              description: form.description,
            }
          });
          if (promise && typeof promise.catch === "function") {
            promise.catch((err) => {
              console.error("Failed to send registration confirmation email", err);
            });
          }
        } catch (err) {
          console.error("Failed to send registration confirmation email", err);
        }
      }
    } catch (err) {
      console.error("Failed to persist business registration", err);
    } finally {
      setIsSubmitting(false);
    }

    setErrors({});
    setSubmitted(true);
    setForm(initial);
    setIsEmailVerified(false);
    setIsOtpSent(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-3.5 py-6 sm:px-6 sm:py-12">
      {/* Compact Video Guide Banner - Placed Outside & Above the Form */}
      <div className="mb-4 sm:mb-6 overflow-hidden rounded-2xl border border-primary/20 bg-card p-3 sm:p-4 shadow-sm hover:border-primary/40 transition-all">
        <div className="flex items-center justify-between gap-3 sm:gap-4">
          {/* Left: Interactive Thumbnail Preview */}
          <button
            type="button"
            onClick={() => setIsVideoModalOpen(true)}
            className="group relative flex h-14 w-20 sm:h-16 sm:w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-slate-950 shadow-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            title="Watch how to register video"
          >
            <img
              src="https://img.youtube.com/vi/5vSQQoz8HVU/hqdefault.jpg"
              alt="Video Thumbnail"
              className="h-full w-full object-cover opacity-85 transition-opacity group-hover:opacity-100"
            />
            <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />
            <div className="absolute flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-red-600 text-white shadow-md transition-transform group-hover:scale-110">
              <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5 fill-white ml-0.5" />
            </div>
          </button>

          {/* Center: Video Guide Information */}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 px-2 py-0.5 text-[10px] sm:text-[11px] font-bold text-red-600 dark:text-red-400">
                <Youtube className="h-3 w-3" /> Quick Guide
              </span>
              <span className="text-[11px] text-muted-foreground">• वीडियो गाइड</span>
            </div>
            <h3 className="mt-0.5 text-xs sm:text-sm font-semibold text-foreground truncate">
              Need help listing your business?
            </h3>
            <p className="text-[11px] sm:text-xs text-muted-foreground line-clamp-1">
              Click thumbnail to watch 1-minute step-by-step registration video.
            </p>
          </div>

          {/* Right: Watch Video Action Button */}
          <button
            type="button"
            onClick={() => setIsVideoModalOpen(true)}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 sm:py-2 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:opacity-90 active:scale-95 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span className="hidden sm:inline">Watch Video</span>
            <span className="sm:hidden">Watch</span>
          </button>
        </div>
      </div>

      {/* Video Lightbox Modal */}
      {isVideoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsVideoModalOpen(false)}
        >
          <div
            className="relative w-full max-w-[340px] sm:max-w-[360px] rounded-2xl bg-card p-4 shadow-2xl border border-border animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <div className="flex items-center gap-2">
                <Youtube className="h-4 w-4 text-red-600" />
                <h4 className="text-xs sm:text-sm font-bold text-foreground">How to List Your Business</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsVideoModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer transition-colors"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative mt-3 aspect-[9/16] w-full overflow-hidden rounded-xl border border-border bg-black shadow-inner">
              <iframe
                src="https://www.youtube.com/embed/5vSQQoz8HVU?autoplay=1"
                title="How to List Your Business on Surat Support"
                className="absolute inset-0 h-full w-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] sm:text-xs text-muted-foreground">
              <span>Surat Support Guide</span>
              <a
                href="https://youtube.com/shorts/5vSQQoz8HVU?si=LtpGTDRi2j34LE3J"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400 hover:underline"
              >
                <span>Open in YouTube</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Registration Form Card */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-10 shadow-lg" style={{ boxShadow: "var(--shadow-card)" }}>
        {submitted ? (
          <div className="flex flex-col items-center justify-center py-8 sm:py-12 text-center">
            <CheckCircle2 className="h-12 w-12 sm:h-16 sm:w-16 text-emerald-500 animate-bounce" />
            <h1 className="mt-4 sm:mt-6 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">Registration Submitted!</h1>
            
            <div className="mt-4 max-w-lg rounded-xl border border-amber-200 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-900/40 p-4 text-left">
              <div className="flex items-center gap-2 font-semibold text-amber-900 dark:text-amber-300 text-sm mb-1">
                <span>📞</span> Verification Call in 24 to 48 Hours
              </div>
              <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-400/90 leading-relaxed">
                Thank you for registering with Surat Support. A branded confirmation email with your submitted details has been sent to your verified email.
                Our executive verification team will call you within <strong>24–48 hours</strong>. Once verified and approved on the call, your business profile will be <strong>LIVE</strong> in the Surat Support directory!
              </p>
            </div>
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto justify-center">
              <button
                onClick={() => setSubmitted(false)}
                className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-transform active:scale-95 cursor-pointer"
              >
                List Another Business
              </button>
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl border border-input bg-background px-6 py-2.5 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-secondary"
              >
                Back to Directory
              </Link>
            </div>
          </div>
        ) : (
          <div>
            <div className="border-b border-border pb-5 sm:pb-6">
              <span className="rounded-full bg-secondary px-3 py-1 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
                Join our Network
              </span>
              <h1 className="mt-2 sm:mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl text-foreground">
                List Your Business
              </h1>
              <p className="mt-1.5 text-muted-foreground text-xs sm:text-sm">
                Fill details below to list your industrial company, vendor profile or services on Surat Support.
              </p>
            </div>

            <form onSubmit={onSubmit} className="mt-6 sm:mt-8 space-y-5 sm:space-y-6" noValidate>
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Company Name */}
                <Field label="Company/Vendor Name" error={errors.companyName} required>
                  <Input
                    value={form.companyName}
                    onChange={(v) => update("companyName", v)}
                    placeholder="e.g. Patel Engineering Works"
                  />
                </Field>

                {/* Owner Name */}
                <Field label="Owner Name" error={errors.ownerName} required>
                  <Input
                    value={form.ownerName}
                    onChange={(v) => update("ownerName", v.replace(/[^a-zA-Z\s.]/g, ""))}
                    placeholder="e.g. Ramesh Bhai Patel"
                  />
                </Field>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Sector Select (dropdown with checks) */}
                <div className="flex flex-col gap-2">
                  <Field label="Sector" error={errors.sectors} required>
                    <div className="text-xs text-muted-foreground mb-1.5 space-y-0.5">
                      <p>If your business is not from the mentioned sectors, just select "Other" and mention your category.</p>
                      <p className="text-[11px] opacity-80">यदि आपका व्यवसाय दिए गए क्षेत्रों (sectors) में नहीं है, तो "Other" चुनें और अपनी कैटेगरी लिखें।</p>
                    </div>
                    <SectorSelect
                      selected={form.sectors}
                      onChange={(v) => update("sectors", v)}
                    />
                  </Field>

                  {form.sectors.includes("Other") && (
                    <div className="mt-1 animate-in fade-in slide-in-from-top-1 duration-200">
                      <Input
                        value={form.otherSectorText}
                        onChange={(v) => update("otherSectorText", v.replace(/[^a-zA-Z0-9\s.,&'-]/g, ""))}
                        placeholder="Please specify sector (e.g. Solar Power)"
                      />
                      {errors.otherSectorText && (
                        <span className="text-xs font-medium text-destructive mt-1 block">
                          {errors.otherSectorText}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Establish Year */}
                <Field label="Establish Year" error={errors.establishYear} required>
                  <Input
                    value={form.establishYear}
                    onChange={(v) => update("establishYear", v.replace(/\D/g, ""))}
                    placeholder="e.g. 2018"
                    type="text"
                    maxLength={4}
                  />
                </Field>
              </div>

              <div className="bg-secondary/40 rounded-lg p-3.5 border border-border space-y-1.5">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <strong className="text-foreground">Verification Note:</strong> You can provide <strong className="text-foreground">either Aadhar Card or GST Number</strong> (any one is required for verification). Providing GST is recommended if you want to rank your business higher.
                </p>
                <p className="text-[11px] text-muted-foreground/90 leading-relaxed border-t border-border/40 pt-1.5">
                  <strong className="text-foreground">सत्यापन नोट:</strong> आप <strong className="text-foreground">आधार कार्ड या जीएसटी नंबर</strong> में से कोई भी एक दे सकते हैं (सत्यापन के लिए कोई एक जरूरी है)। यदि आप अपने बिज़नेस को बेहतर रैंकिंग देना चाहते हैं, तो GST नंबर देना बेहतर रहेगा।
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Aadhar Card Number */}
                <Field
                  label="Aadhar Card Number"
                  error={errors.aadharNumber}
                  helperText={form.gstNumber ? "Optional / वैकल्पिक" : "Required (Any one) / एक जरूरी"}
                  required={!form.gstNumber}
                >
                  <Input
                    value={form.aadharNumber}
                    onChange={(v) => update("aadharNumber", v.replace(/\D/g, ""))}
                    placeholder={form.gstNumber ? "12-digit Aadhar Number (Optional)" : "12-digit Aadhar Number"}
                    type="text"
                    maxLength={12}
                  />
                </Field>

                {/* GST Number */}
                <Field 
                  label="GST Number" 
                  error={errors.gstNumber} 
                  helperText={form.aadharNumber ? "Optional / वैकल्पिक" : "Required (Any one) / एक जरूरी"}
                  required={!form.aadharNumber}
                >
                  <Input
                    value={form.gstNumber}
                    onChange={(v) => update("gstNumber", v.toUpperCase().replace(/[^A-Z0-9]/g, ""))}
                    placeholder={form.aadharNumber ? "e.g. 24AAAAA0000A1Z5 (Optional)" : "e.g. 24AAAAA0000A1Z5"}
                    type="text"
                    maxLength={15}
                  />
                </Field>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-bold text-foreground mb-4">Address Details</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  <Field label="Company Address" error={errors.companyAddress} required>
                    <textarea
                      value={form.companyAddress}
                      onChange={(e) => update("companyAddress", e.target.value)}
                      rows={2}
                      placeholder="Enter company manual address..."
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
                    />
                  </Field>
                  <Field label="Company Google Maps Link" error={errors.companyAddressLink} helperText="Optional">
                    <Input
                      value={form.companyAddressLink}
                      onChange={(v) => update("companyAddressLink", v)}
                      placeholder="e.g. https://maps.app.goo.gl/..."
                    />
                  </Field>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 mt-4">
                  <Field label="Godown Address" error={errors.godownAddress} helperText="Optional">
                    <textarea
                      value={form.godownAddress}
                      onChange={(e) => update("godownAddress", e.target.value)}
                      rows={2}
                      placeholder="Enter godown manual address..."
                      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
                    />
                  </Field>
                  <Field label="Godown Google Maps Link" error={errors.godownAddressLink} helperText="Optional">
                    <Input
                      value={form.godownAddressLink}
                      onChange={(v) => update("godownAddressLink", v)}
                      placeholder="e.g. https://maps.app.goo.gl/..."
                    />
                  </Field>
                </div>
              </div>

              {/* Description */}
              <Field label="Business Description" error={errors.description} required>
                <textarea
                  value={form.description}
                  onChange={(e) => update("description", e.target.value)}
                  rows={4}
                  placeholder="Describe your industrial products, raw materials supply, coverage area, fabrication machinery, or services..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                {/* Phone No */}
                <Field label="Phone Number" error={errors.phone} required>
                  <Input
                    value={form.phone}
                    onChange={(v) => update("phone", v.replace(/\D/g, ""))}
                    placeholder="e.g. 9876543210"
                    type="tel"
                    maxLength={10}
                  />
                </Field>

                {/* Whatsapp No */}
                <Field label="WhatsApp Number" error={errors.whatsapp} required>
                  <Input
                    value={form.whatsapp}
                    onChange={(v) => update("whatsapp", v.replace(/\D/g, ""))}
                    placeholder="e.g. 9876543210"
                    type="tel"
                    maxLength={10}
                  />
                </Field>
              </div>

              {/* ============================================================== */}
              {/* EMAIL ID & OTP VERIFICATION SECTION */}
              {/* ============================================================== */}
              <div className="rounded-2xl border border-border/90 bg-secondary/20 p-4 sm:p-5 space-y-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-sm font-bold text-foreground flex items-center gap-1.5">
                    <Mail className="h-4 w-4 text-accent" />
                    <span>Official Email ID (OTP Verified)</span>
                    <span className="text-red-500">*</span>
                  </label>

                  {isEmailVerified ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-600 border border-emerald-500/30">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Email Verified ✓
                    </span>
                  ) : (
                    <span className="text-[11px] text-muted-foreground font-semibold">
                      OTP will be sent to verify this email
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <input
                      type="email"
                      value={form.email}
                      disabled={isEmailVerified}
                      onChange={(e) => handleEmailChange(e.target.value)}
                      placeholder="e.g. info@patelengineering.com"
                      className={`w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm outline-none transition-all placeholder:text-muted-foreground ${
                        isEmailVerified
                          ? "border-emerald-500/50 bg-emerald-500/5 text-foreground font-medium"
                          : errors.email
                          ? "border-destructive focus:border-destructive"
                          : "border-input focus:border-accent focus:ring-2 focus:ring-accent/20"
                      }`}
                    />
                    {isEmailVerified && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsEmailVerified(false);
                          setIsOtpSent(false);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-accent hover:underline flex items-center gap-1 cursor-pointer"
                        title="Change email address"
                      >
                        <Edit2 className="h-3 w-3" /> Change
                      </button>
                    )}
                  </div>

                  {!isEmailVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || otpCountdown > 0 || !form.email.trim()}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-orange-600 disabled:opacity-50 disabled:pointer-events-none text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
                    >
                      {isSendingOtp ? (
                        <>
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                          <span>Sending OTP...</span>
                        </>
                      ) : otpCountdown > 0 ? (
                        <span>Resend in {otpCountdown}s</span>
                      ) : isOtpSent ? (
                        <span>Resend OTP</span>
                      ) : (
                        <>
                          <KeyRound className="h-3.5 w-3.5" />
                          <span>Send OTP Code</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {errors.email && (
                  <p className="text-xs font-medium text-destructive flex items-center gap-1 mt-1">
                    <AlertCircle className="h-3 w-3" /> {errors.email}
                  </p>
                )}

                {/* OTP Input Box when OTP is sent */}
                {isOtpSent && !isEmailVerified && (
                  <div className="mt-3 p-3.5 rounded-xl border border-accent/30 bg-accent/5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <KeyRound className="h-3.5 w-3.5 text-accent" />
                        Enter 6-Digit OTP received on {form.email}
                      </span>
                      {otpCountdown > 0 && (
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          Valid for 10 min (Resend in {otpCountdown}s)
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <input
                        type="text"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "");
                          setOtpInput(val);
                          if (otpError) setOtpError("");
                        }}
                        placeholder="• • • • • •"
                        className="rounded-xl border border-accent/40 bg-background px-4 py-2 text-center text-lg font-mono font-black tracking-widest text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 sm:w-48"
                      />

                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isVerifyingOtp || otpInput.trim().length !== 6}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:pointer-events-none text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        {isVerifyingOtp ? (
                          <>
                            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="h-4 w-4" />
                            <span>Verify OTP</span>
                          </>
                        )}
                      </button>
                    </div>

                    {otpError && (
                      <p className="text-xs font-semibold text-destructive flex items-center gap-1">
                        <AlertCircle className="h-3.5 w-3.5" /> {otpError}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full rounded-xl bg-accent hover:bg-orange-600 disabled:opacity-50 px-8 py-3.5 text-sm font-bold text-white shadow-lg transition-transform hover:scale-[1.01] active:scale-95 sm:w-auto cursor-pointer flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Submitting Registration...</span>
                    </>
                  ) : (
                    <span>Submit Registration</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  error,
  helperText,
  required,
  children,
}: {
  label: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between items-center">
        <label className="text-sm font-semibold text-foreground">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {helperText && <span className="text-xs text-accent font-medium italic">{helperText}</span>}
      </div>
      {children}
      {error && <span className="text-xs font-medium text-destructive">{error}</span>}
    </div>
  );
}

function Input({
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      maxLength={maxLength}
      className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/40"
    />
  );
}

function SectorSelect({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (s: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [categories, setCategories] = useState<{ name: string }[]>(DEFAULT_CATEGORIES);

  useEffect(() => {
    // Initial fetch from store
    const storeCategories = getCategories();
    if (storeCategories && storeCategories.length > 0) {
      setCategories(storeCategories);
    }
    
    // Subscribe to real-time additions/deletions from store
    const unsubscribe = subscribeToStore(() => {
      const updated = getCategories();
      if (updated && updated.length > 0) {
        setCategories(updated);
      }
    });
    return () => unsubscribe();
  }, []);

  function toggle(name: string) {
    if (selected.includes(name)) {
      onChange(selected.filter((s) => s !== name));
    } else {
      onChange([...selected, name]);
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-left outline-none focus:border-primary focus:ring-2 focus:ring-ring/40 cursor-pointer"
      >
        <span className="truncate">
          {selected.length === 0
            ? "Select sector(s)..."
            : `${selected.length} sector(s) selected`}
        </span>
        <ChevronDown className="h-4 w-4 opacity-50" />
      </button>

      {open && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-card p-1 shadow-md">
          {categories.map((c) => (
            <label
              key={c.name}
              className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-secondary cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(c.name)}
                onChange={() => toggle(c.name)}
                className="rounded border-input text-primary focus:ring-primary"
              />
              <CategoryIcon name={c.name} icon={(c as any).icon} className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="text-foreground">{c.name}</span>
            </label>
          ))}
          <label className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-secondary cursor-pointer border-t border-border mt-1">
            <input
              type="checkbox"
              checked={selected.includes("Other")}
              onChange={() => toggle("Other")}
              className="rounded border-input text-primary focus:ring-primary"
            />
            <span className="font-semibold text-primary">Other (Specify Custom)</span>
          </label>
        </div>
      )}
    </div>
  );
}
