import { useState, useEffect } from "react";
import { 
  X, Send, Clock, MapPin, Tag, Package, Wrench, ShieldCheck, 
  CheckCircle2, FileText, User, Phone, Mail, Loader2, Sparkles, AlertCircle 
} from "lucide-react";
import { toast } from "sonner";
import { submitRequirementQuote } from "@/lib/requirements-server";
import { sendRegistrationOtp, verifyRegistrationOtp } from "@/lib/email";

export interface QuoteTargetRequirement {
  id: string;
  reqType: "product" | "service";
  title: string;
  specification: string;
  category?: string;
  quantity?: string;
  location?: string;
  urgency?: string;
  postedAtText?: string;
}

interface RequestQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  requirement: QuoteTargetRequirement | null;
}

export function RequestQuoteModal({ isOpen, onClose, requirement }: RequestQuoteModalProps) {
  // Quote Form Fields
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [mail, setMail] = useState("");
  const [provideWithin, setProvideWithin] = useState("");
  const [specification, setSpecification] = useState("");

  // Email OTP Verification State
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isEmailCodeSent, setIsEmailCodeSent] = useState(false);
  const [emailCode, setEmailCode] = useState("");
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [emailTimer, setEmailTimer] = useState(0);
  const [emailError, setEmailError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedQuoteId, setSubmittedQuoteId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Countdown timer for resending OTP
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (emailTimer > 0) {
      interval = setInterval(() => {
        setEmailTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emailTimer]);

  if (!isOpen || !requirement) return null;

  const handleResetAndClose = () => {
    setName("");
    setContact("");
    setMail("");
    setProvideWithin("");
    setSpecification("");
    setIsEmailVerified(false);
    setIsEmailCodeSent(false);
    setEmailCode("");
    setIsSendingEmailOtp(false);
    setIsVerifyingEmailOtp(false);
    setEmailTimer(0);
    setEmailError("");
    setIsSubmitting(false);
    setIsSubmitted(false);
    setSubmittedQuoteId("");
    setErrors({});
    onClose();
  };

  // Send OTP to Supplier's Email
  const handleSendOtp = async () => {
    const emailToVerify = mail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailToVerify || !emailRegex.test(emailToVerify)) {
      setEmailError("Please enter a valid email address first.");
      toast.error("Please enter a valid email address first.");
      return;
    }

    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.mail;
      return copy;
    });

    setIsSendingEmailOtp(true);
    setEmailError("");

    try {
      const res = await sendRegistrationOtp({
        data: {
          email: emailToVerify,
          businessName: name.trim() || "Industrial Supplier",
        },
      });

      if (res && res.success) {
        setIsEmailCodeSent(true);
        setEmailTimer(60);
        setEmailError("");
        toast.success(`Verification OTP sent to ${emailToVerify}`);
      } else {
        const errorMsg = res?.error || "Failed to send verification code.";
        setEmailError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Communication error with email server.";
      setEmailError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSendingEmailOtp(false);
    }
  };

  // Verify OTP Code
  const handleVerifyOtp = async () => {
    const code = emailCode.trim();
    if (!code || code.length !== 6) {
      setEmailError("Please enter the complete 6-digit OTP code.");
      toast.error("Please enter the complete 6-digit OTP code.");
      return;
    }

    setIsVerifyingEmailOtp(true);
    setEmailError("");

    try {
      const res = await verifyRegistrationOtp({
        data: {
          email: mail.trim().toLowerCase(),
          otp: code,
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setIsEmailCodeSent(false);
        setEmailError("");
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.mail;
          return copy;
        });
        toast.success("Email verified successfully! ✓");
      } else {
        const errorMsg = res?.error || "Invalid or expired verification code.";
        setEmailError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Failed to verify OTP code.";
      setEmailError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsVerifyingEmailOtp(false);
    }
  };

  const handleSubmitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Name / Company Name is required.";
    }

    const cleanPhone = contact.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length < 10) {
      newErrors.contact = "Valid 10-digit contact number is required.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!mail.trim() || !emailRegex.test(mail.trim())) {
      newErrors.mail = "Valid email address is required.";
    } else if (!isEmailVerified) {
      newErrors.mail = "Email OTP verification is mandatory before submitting quotation.";
      toast.error("Please verify your email address via OTP before submitting.");
    }

    if (!provideWithin.trim()) {
      newErrors.provideWithin = "Please mention delivery / fulfillment timeframe.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const res = await submitRequirementQuote({
        data: {
          requirementId: requirement.id,
          name: name.trim(),
          contact: cleanPhone,
          email: mail.trim().toLowerCase(),
          isEmailVerified: true,
          provideWithin: provideWithin.trim(),
          specification: specification.trim(),
        },
      });

      if (res && res.success) {
        setSubmittedQuoteId(res.quoteId || "QUO-SUCCESS");
        setIsSubmitted(true);
        toast.success("Quote submitted successfully! The buyer will be notified.");
      } else {
        toast.error(res?.error || "Failed to submit quote. Please try again.");
      }
    } catch (err: any) {
      console.error("Error submitting quotation:", err);
      toast.error(err?.message || "Failed to submit quote. Please check connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl max-h-[92vh] flex flex-col rounded-3xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/80 px-6 py-4 bg-gradient-to-r from-secondary/40 via-secondary/15 to-secondary/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent border border-accent/25">
              <Send className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                Request Quote / Submit Quotation
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Requirement Ref: <span className="font-mono font-semibold text-foreground">{requirement.id}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          
          {/* Target Requirement Brief Card */}
          <div className="rounded-2xl border border-border/80 bg-secondary/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold border ${
                requirement.reqType === "service"
                  ? "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20"
                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
              }`}>
                {requirement.reqType === "service" ? (
                  <>
                    <Wrench className="h-3 w-3" />
                    <span>Service Requirement</span>
                  </>
                ) : (
                  <>
                    <Package className="h-3 w-3" />
                    <span>Product Requirement</span>
                  </>
                )}
              </span>

              {requirement.category && (
                <span className="text-[11px] text-muted-foreground font-medium truncate max-w-[180px]">
                  • {requirement.category}
                </span>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-bold text-foreground leading-snug">
              {requirement.title}
            </h3>

            <div className="text-xs text-muted-foreground leading-relaxed bg-background/80 p-2.5 rounded-xl border border-border/60">
              <span className="font-semibold text-foreground block mb-0.5">Buyer Specifications:</span>
              <p className="line-clamp-2">{requirement.specification}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
              {requirement.urgency && (
                <span className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold border ${
                  requirement.urgency.toLowerCase().includes("immediate")
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
                    : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25"
                }`}>
                  <Clock className="h-3 w-3" />
                  <span>Needed: {requirement.urgency}</span>
                </span>
              )}
              {requirement.reqType === "product" && requirement.quantity && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-accent/10 px-2 py-0.5 text-[11px] font-bold text-accent border border-accent/20">
                  Qty: {requirement.quantity}
                </span>
              )}
              {requirement.location && (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                  <MapPin className="h-3 w-3 text-accent shrink-0" />
                  <span>{requirement.location}</span>
                </span>
              )}
              {requirement.postedAtText && (
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground ml-auto">
                  <Clock className="h-3 w-3" />
                  <span>{requirement.postedAtText}</span>
                </span>
              )}
            </div>
          </div>

          {/* Form Content OR Success Screen */}
          {!isSubmitted ? (
            <form onSubmit={handleSubmitQuote} className="space-y-4">
              
              <div className="border-b border-border/60 pb-1">
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Your Quotation & Contact Details
                </h4>
              </div>

              {/* 1. Name */}
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Name / Company Name <span className="text-destructive">*</span>
                </label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: "" }));
                    }}
                    placeholder="e.g. Navin Patel / Apex Industrial Solutions"
                    className="w-full rounded-xl border border-border bg-background pl-9 pr-3.5 py-2 text-xs sm:text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground"
                  />
                </div>
                {errors.name && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.name}</p>}
              </div>

              {/* 2. Contact Number */}
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Contact Number <span className="text-destructive">*</span>
                </label>
                <div className="relative mt-1">
                  <Phone className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    type="tel"
                    value={contact}
                    onChange={(e) => {
                      setContact(e.target.value);
                      if (errors.contact) setErrors((prev) => ({ ...prev, contact: "" }));
                    }}
                    placeholder="e.g. 9876543210"
                    className="w-full rounded-xl border border-border bg-background pl-9 pr-3.5 py-2 text-xs sm:text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground"
                  />
                </div>
                {errors.contact && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.contact}</p>}
              </div>

              {/* 3. Email Address & OTP Verification */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-foreground">
                    Email Address <span className="text-destructive">*</span>
                    {!isEmailVerified && (
                      <span className="text-muted-foreground font-normal text-[11px] ml-1">(OTP verification required)</span>
                    )}
                  </label>
                  {isEmailVerified && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Verified ✓</span>
                    </span>
                  )}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="email"
                      disabled={isEmailVerified}
                      value={mail}
                      onChange={(e) => {
                        setMail(e.target.value);
                        setIsEmailVerified(false);
                        setIsEmailCodeSent(false);
                        if (errors.mail) setErrors((prev) => ({ ...prev, mail: "" }));
                      }}
                      placeholder="e.g. sales@apexsuppliers.com"
                      className={`w-full rounded-xl border bg-background pl-9 pr-3.5 py-2 text-xs sm:text-sm outline-none transition-all placeholder:text-muted-foreground disabled:opacity-75 disabled:bg-secondary/40 ${
                        isEmailVerified 
                          ? "border-emerald-500/50 bg-emerald-500/[0.03]" 
                          : errors.mail 
                          ? "border-destructive focus:ring-2 focus:ring-destructive/20" 
                          : "border-border focus:border-accent focus:ring-2 focus:ring-accent/20"
                      }`}
                    />
                  </div>

                  {!isEmailVerified ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingEmailOtp || emailTimer > 0 || !mail.trim()}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-accent text-accent-foreground px-4 py-2 text-xs font-bold hover:bg-accent/90 transition-all shrink-0 disabled:opacity-50 cursor-pointer shadow-xs active:scale-95"
                    >
                      {isSendingEmailOtp ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Sending...</span>
                        </>
                      ) : emailTimer > 0 ? (
                        <span>Resend ({emailTimer}s)</span>
                      ) : isEmailCodeSent ? (
                        <span>Resend OTP</span>
                      ) : (
                        <span>Send OTP</span>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEmailVerified(false);
                        setIsEmailCodeSent(false);
                        setEmailCode("");
                      }}
                      className="px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground border border-border rounded-xl hover:bg-secondary transition-all cursor-pointer"
                      title="Change email and verify again"
                    >
                      Change
                    </button>
                  )}
                </div>
                {errors.mail && <p className="text-[11px] text-destructive font-medium">{errors.mail}</p>}

                {/* OTP Input and Verify Box */}
                {isEmailCodeSent && !isEmailVerified && (
                  <div className="mt-2.5 p-3 rounded-xl border border-accent/30 bg-accent/5 space-y-2 animate-in fade-in duration-200">
                    <p className="text-[11px] text-muted-foreground">
                      Enter the 6-digit OTP code sent to <strong className="text-foreground">{mail}</strong>:
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={emailCode}
                        onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                        placeholder="6-digit OTP"
                        className="w-full sm:w-44 rounded-xl border border-border bg-background px-3 py-2 text-center text-sm font-mono tracking-widest font-bold focus:border-accent focus:ring-2 focus:ring-accent/20 outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isVerifyingEmailOtp || emailCode.length !== 6}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shadow-xs active:scale-95"
                      >
                        {isVerifyingEmailOtp ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ShieldCheck className="h-4 w-4" />
                        )}
                        <span>Verify OTP</span>
                      </button>
                    </div>
                    {emailError && <p className="text-[11px] text-destructive font-medium">{emailError}</p>}
                  </div>
                )}
              </div>

              {/* 4. Provide within how much time */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-foreground">
                    Provide within how much time? <span className="text-destructive">*</span>
                  </label>
                  <span className="text-[10px] text-muted-foreground">आपूर्ति / कार्य पूर्णता समय</span>
                </div>

                {/* Quick Selection Chips */}
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {[
                    "Ready Stock (Immediate / 24 Hours)",
                    "Within 2-3 Days",
                    "Within 1 Week",
                    "Within 15 Days"
                  ].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setProvideWithin(option);
                        if (errors.provideWithin) setErrors((prev) => ({ ...prev, provideWithin: "" }));
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                        provideWithin === option
                          ? "bg-accent text-accent-foreground border-accent font-bold shadow-xs"
                          : "bg-secondary/40 text-muted-foreground hover:bg-secondary border-border/80"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                {/* Exact / Custom timeframe input */}
                <div className="relative mt-2">
                  <Clock className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input
                    value={provideWithin}
                    onChange={(e) => {
                      setProvideWithin(e.target.value);
                      if (errors.provideWithin) setErrors((prev) => ({ ...prev, provideWithin: "" }));
                    }}
                    placeholder="Or type custom timeline (e.g. Ready stock in Bharuch godown, dispatch within 4 hours)"
                    className="w-full rounded-xl border border-border bg-background pl-9 pr-3.5 py-2 text-xs sm:text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground"
                  />
                </div>
                {errors.provideWithin && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.provideWithin}</p>}
              </div>

              {/* 5. Any specification */}
              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-foreground">
                    Any Specification / Offer Notes
                  </label>
                  <span className="text-[10px] text-muted-foreground">वैकल्पिक / दर, मेक, विवरण</span>
                </div>
                <textarea
                  rows={3}
                  value={specification}
                  onChange={(e) => setSpecification(e.target.value)}
                  placeholder="Mention make/brand, rates per unit, technical parameters, MTC/test reports, payment terms, or any specific details of your offer..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-xs sm:text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground resize-none"
                />
              </div>

              {/* Confidentiality Notice */}
              <div className="rounded-xl bg-secondary/30 border border-border/70 p-3 flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Your quote details are transmitted securely. The buyer will review your timeline and specifications and contact you directly.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleResetAndClose}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-card hover:bg-secondary transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-2 text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Submitting Quote...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Quote</span>
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          ) : (
            /* Success View */
            <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-200">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-xs">
                <CheckCircle2 className="h-8 w-8" />
              </div>

              <div className="space-y-1 max-w-md mx-auto">
                <span className="rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 px-3 py-0.5 text-xs font-bold">
                  ✓ Quote Submitted
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-foreground">
                  Quotation Sent Successfully!
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Your quotation has been recorded in our database for requirement <span className="font-mono font-bold text-foreground">#{requirement.id}</span>.
                </p>
              </div>

              <div className="max-w-md mx-auto text-left rounded-2xl border border-border/80 bg-secondary/20 p-4 space-y-2 text-xs">
                <div className="flex justify-between border-b border-border/40 pb-1.5">
                  <span className="text-muted-foreground">Quote Reference:</span>
                  <strong className="text-primary font-mono">{submittedQuoteId}</strong>
                </div>
                <div className="flex justify-between border-b border-border/40 pb-1.5">
                  <span className="text-muted-foreground">Supplier Name:</span>
                  <strong className="text-foreground">{name}</strong>
                </div>
                <div className="flex justify-between border-b border-border/40 pb-1.5">
                  <span className="text-muted-foreground">Contact Phone:</span>
                  <strong className="text-foreground">{contact}</strong>
                </div>
                <div className="flex justify-between border-b border-border/40 pb-1.5 items-center">
                  <span className="text-muted-foreground">Email:</span>
                  <div className="flex items-center gap-1.5">
                    <strong className="text-foreground font-mono">{mail}</strong>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-bold border border-emerald-500/20">
                      ✓ Verified
                    </span>
                  </div>
                </div>
                <div className="flex justify-between border-b border-border/40 pb-1.5">
                  <span className="text-muted-foreground">Provide Within:</span>
                  <strong className="text-emerald-600 dark:text-emerald-400 font-semibold">{provideWithin}</strong>
                </div>
                {specification && (
                  <div className="pt-1">
                    <span className="text-muted-foreground block mb-0.5">Your Specification / Notes:</span>
                    <p className="text-foreground bg-background/60 p-2 rounded-lg border border-border/50 text-[11px]">
                      {specification}
                    </p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center pt-2">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-md transition-all cursor-pointer"
                >
                  Done & Close
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
