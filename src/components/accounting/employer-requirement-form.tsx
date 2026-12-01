import { useState, useEffect } from "react";
import { 
  Building2, 
  MapPin, 
  Mail, 
  Globe, 
  Send, 
  CheckCircle2, 
  ExternalLink, 
  Sparkles, 
  Briefcase, 
  Clock, 
  Calendar, 
  Check, 
  PhoneCall, 
  MessageSquare,
  ShieldCheck,
  RefreshCw,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";
import { addEmployerRequirement, EmployerRequirementItem } from "../../lib/business-store";
import { 
  sendEmployerOtp, 
  verifyEmployerOtp, 
  sendEmployerRequirementConfirmationEmail 
} from "../../lib/email";

const INDUSTRY_SECTORS = [
  "Manufacturing",
  "Chemical",
  "Engineering",
  "Logistics",
  "Construction",
  "Trading",
  "Services",
  "Other"
];

const ACCOUNTANTS_COUNT_OPTIONS = [
  "1",
  "2",
  "3",
  "5+",
  "Other"
];

const JOB_DESIGNATIONS = [
  "Accountant",
  "Senior Accountant",
  "Accounts Executive",
  "Accounts Manager",
  "Junior Accountant",
  "Other"
];

const EXPERIENCE_OPTIONS = [
  "Fresher",
  "1–2 Years",
  "2–5 Years",
  "5+ Years",
  "Any"
];

const QUALIFICATION_OPTIONS = [
  "12th Commerce",
  "B.Com",
  "M.Com",
  "BBA",
  "MBA",
  "CA Inter",
  "CA",
  "Other"
];

const SKILLS_LIST = [
  "Tally",
  "Tally Prime",
  "SAP",
  "Excel",
  "Basic Computer Skills",
  "GST",
  "TDS",
  "Payroll",
  "Bookkeeping",
  "Bank Reconciliation",
  "Accounts Payable",
  "Accounts Receivable",
  "Taxation",
  "Finalization",
  "MIS",
  "Audit",
  "Other"
];

const WORKING_DAYS_OPTIONS = [
  "Monday–Friday",
  "Monday–Saturday",
  "Other"
];

const JOINING_OPTIONS = [
  "Immediate",
  "Within 7 Days",
  "Within 15 Days",
  "Within 30 Days"
];

export function EmployerRequirementForm() {
  // A. Company Details
  const [companyName, setCompanyName] = useState("");
  const [industrySector, setIndustrySector] = useState("Manufacturing");
  const [customIndustry, setCustomIndustry] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [gstin, setGstin] = useState("");
  const [website, setWebsite] = useState("");

  // Official Email & OTP Verification (Powered by Brevo Account 2)
  const [officialEmail, setOfficialEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [isEmailCodeSent, setIsEmailCodeSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [emailTimer, setEmailTimer] = useState(0);
  const [emailError, setEmailError] = useState("");

  // B. Job Requirements
  const [accountantsCount, setAccountantsCount] = useState("1");
  const [customAccountantsCount, setCustomAccountantsCount] = useState("");
  const [jobDesignation, setJobDesignation] = useState("Accountant");
  const [customDesignation, setCustomDesignation] = useState("");
  const [experienceRequired, setExperienceRequired] = useState("1–2 Years");
  const [minQualification, setMinQualification] = useState("B.Com");
  const [customQualification, setCustomQualification] = useState("");

  // C. Skills Required
  const [skillsRequired, setSkillsRequired] = useState<string[]>([
    "Tally Prime",
    "GST",
    "TDS",
    "Excel"
  ]);
  const [customSkills, setCustomSkills] = useState("");

  // D. Work Schedule & Joining
  const [workingHours, setWorkingHours] = useState("9:00 AM – 6:00 PM");
  const [workingDays, setWorkingDays] = useState("Monday–Saturday");
  const [customWorkingDays, setCustomWorkingDays] = useState("");
  const [joiningRequirement, setJoiningRequirement] = useState("Within 15 Days");

  // Form State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  // Email Timer countdown
  useEffect(() => {
    let interval: any;
    if (emailTimer > 0) {
      interval = setInterval(() => {
        setEmailTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emailTimer]);

  // Email verification handlers (Powered by Brevo Account 2 - Secondary Account)
  const handleSendEmailCode = async () => {
    const emailToVerify = officialEmail.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailToVerify || !emailRegex.test(emailToVerify)) {
      setErrors((prev) => ({ ...prev, officialEmail: "Please enter a valid official company email address" }));
      return;
    }
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.officialEmail;
      return copy;
    });

    setIsSendingEmailOtp(true);
    setEmailError("");

    try {
      const res = await sendEmployerOtp({
        data: {
          email: emailToVerify,
          companyName: companyName.trim() || "Company Employer",
        },
      });

      if (res && res.success) {
        setIsEmailCodeSent(true);
        setEmailTimer(60);
        setEmailError("");
        toast.success("Verification code sent to your official email!");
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

  const handleVerifyEmailCode = async () => {
    const code = emailCode.trim();
    if (!code || code.length !== 6) {
      setEmailError("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsVerifyingEmailOtp(true);
    setEmailError("");

    try {
      const res = await verifyEmployerOtp({
        data: {
          email: officialEmail.trim().toLowerCase(),
          otp: code,
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setEmailError("");
        toast.success("Official email verified successfully!");
      } else {
        const errorMsg = res?.error || "Invalid verification code. Please try again.";
        setEmailError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Verification failed. Please try again.";
      setEmailError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsVerifyingEmailOtp(false);
    }
  };

  const toggleSkill = (skill: string) => {
    setSkillsRequired((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // 1. Company Name: Min 2 chars
    if (!companyName.trim()) {
      newErrors.companyName = "Company name is required";
    } else if (companyName.trim().length < 2) {
      newErrors.companyName = "Company name must be at least 2 characters";
    }

    if (industrySector === "Other" && !customIndustry.trim()) {
      newErrors.customIndustry = "Please specify industry sector";
    }

    // 2. Company Address: Min 5 chars
    if (!companyAddress.trim()) {
      newErrors.companyAddress = "Company address is required";
    } else if (companyAddress.trim().length < 5) {
      newErrors.companyAddress = "Company address must be at least 5 characters";
    }

    // 3. Pincode: 6 digits if provided
    if (pincode.trim() && !/^\d{6}$/.test(pincode.trim())) {
      newErrors.pincode = "Enter a valid 6-digit PIN code (e.g. 392130)";
    }

    // 4. GSTIN: Strict 15-character Indian GST format
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstin.trim()) {
      newErrors.gstin = "Company GSTIN is required (15 characters)";
    } else if (!gstinRegex.test(gstin.trim().toUpperCase())) {
      newErrors.gstin = "Enter a valid 15-character GSTIN (e.g. 24AAAAA0000A1Z5)";
    }

    // 5. Official Email & Verification
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!officialEmail.trim()) {
      newErrors.officialEmail = "Official company email is required";
    } else if (!emailRegex.test(officialEmail.trim())) {
      newErrors.officialEmail = "Enter a valid official email address (e.g. hr@company.com)";
    } else if (!isEmailVerified) {
      newErrors.officialEmail = "Please click 'Verify Email' and enter the OTP code sent to your email";
    }

    // 6. Accountants count
    if (accountantsCount === "Other") {
      const countNum = parseInt(customAccountantsCount, 10);
      if (!customAccountantsCount.trim() || isNaN(countNum) || countNum <= 0) {
        newErrors.customAccountantsCount = "Specify a valid number of accountants (e.g. 4, 10)";
      }
    }

    if (jobDesignation === "Other" && !customDesignation.trim()) {
      newErrors.customDesignation = "Specify job designation";
    }
    if (minQualification === "Other" && !customQualification.trim()) {
      newErrors.customQualification = "Specify minimum qualification";
    }
    if (workingDays === "Other" && !customWorkingDays.trim()) {
      newErrors.customWorkingDays = "Specify working days";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstKey = Object.keys(newErrors)[0];
      const el = document.getElementById(`emp-field-${firstKey}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const generatedId = `EMP-${Date.now().toString().slice(-6)}`;
      const payload = {
        id: generatedId,
        companyName,
        industrySector: industrySector === "Other" ? customIndustry : industrySector,
        companyAddress,
        pincode,
        gstin: gstin.toUpperCase(),
        website,
        officialEmail,
        isEmailVerified,
        accountantsCount: accountantsCount === "Other" ? customAccountantsCount : accountantsCount,
        jobDesignation: jobDesignation === "Other" ? customDesignation : jobDesignation,
        experienceRequired,
        minQualification: minQualification === "Other" ? customQualification : minQualification,
        skillsRequired: skillsRequired.includes("Other") && customSkills
          ? [...skillsRequired.filter((s) => s !== "Other"), customSkills]
          : skillsRequired,
        workingHours,
        workingDays: workingDays === "Other" ? customWorkingDays : workingDays,
        joiningRequirement,
        status: "pending",
        createdAt: Date.now()
      };

      addEmployerRequirement(payload as EmployerRequirementItem);

      // Dispatch automated requirement confirmation email to employer via Brevo Account 2
      try {
        await sendEmployerRequirementConfirmationEmail({
          data: {
            email: officialEmail.trim().toLowerCase(),
            companyName: companyName.trim(),
            requirementId: generatedId,
            industrySector: industrySector === "Other" ? customIndustry : industrySector,
            accountantsCount: accountantsCount === "Other" ? customAccountantsCount : accountantsCount,
            jobDesignation: jobDesignation === "Other" ? customDesignation : jobDesignation,
            minQualification: minQualification === "Other" ? customQualification : minQualification,
            experienceRequired,
            workingHours,
            workingDays: workingDays === "Other" ? customWorkingDays : workingDays,
            joiningRequirement,
          },
        });
      } catch (mailErr) {
        console.warn("Could not dispatch employer confirmation email:", mailErr);
      }

      await new Promise((res) => setTimeout(res, 800));
      setSubmittedId(generatedId);
    } catch (err) {
      console.error("Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedId) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center sm:p-12 animate-in fade-in">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-black text-foreground sm:text-3xl">
          Requirement Posted Successfully!
        </h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Your company requirement has been registered. Our Surat Support placement desk will share verified, pre-screened accountant profiles matching your criteria.
        </p>

        <div className="my-6 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground shadow-sm">
          <span>Requirement Reference ID:</span>
          <span className="font-mono text-base font-bold text-primary">{submittedId}</span>
        </div>

        <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmittedId(null);
              setCompanyName("");
              setOfficialEmail("");
              setIsEmailVerified(false);
            }}
            className="w-full sm:w-auto rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow transition hover:opacity-90"
          >
            Post Another Requirement
          </button>
          <a
            href="https://wa.me/919601574966?text=Hello%20Surat%20Support,%20we%20have%20posted%20an%20Accountant%20Hiring%20Requirement."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 py-2.5 text-sm font-bold text-foreground transition hover:bg-secondary"
          >
            WhatsApp Support Desk
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* SECTION A: Company Details */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Building2 className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            A. Company Details (Compulsory)
          </h3>
        </div>

        {/* 1. Company Name */}
        <div id="emp-field-companyName" className="space-y-1.5">
          <label className="block text-xs font-bold text-foreground">
            1. Company / Business Name <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Gujarat Polymer Industries Pvt Ltd"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
              errors.companyName ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
            }`}
          />
          {errors.companyName && <p className="text-[11px] text-destructive">{errors.companyName}</p>}
        </div>

        {/* 3. Industry / Business Sector */}
        <div id="emp-field-customIndustry" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            3. Industry / Business Sector <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {INDUSTRY_SECTORS.map((sector) => (
              <button
                key={sector}
                type="button"
                onClick={() => setIndustrySector(sector)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  industrySector === sector
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {sector}
              </button>
            ))}
          </div>

          {industrySector === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify your industry sector *"
                value={customIndustry}
                onChange={(e) => setCustomIndustry(e.target.value)}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.customIndustry ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.customIndustry && (
                <p className="text-[11px] text-destructive mt-1">{errors.customIndustry}</p>
              )}
            </div>
          )}
        </div>

        {/* 4. Address & Pincode */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div id="emp-field-companyAddress" className="sm:col-span-2 space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              4. Company Address <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="Plot No, GIDC Phase, Surat Business Hub"
              value={companyAddress}
              onChange={(e) => setCompanyAddress(e.target.value)}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.companyAddress ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.companyAddress && (
              <p className="text-[11px] text-destructive">{errors.companyAddress}</p>
            )}
          </div>

          <div id="emp-field-pincode" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              Pincode
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="e.g. 392130"
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.pincode ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.pincode && <p className="text-[11px] text-destructive">{errors.pincode}</p>}
          </div>
        </div>

        {/* 6. GSTIN */}
        <div id="emp-field-gstin" className="space-y-1.5">
          <label className="block text-xs font-bold text-foreground">
            6. Company GSTIN <span className="text-destructive">*</span>
          </label>
          <input
            type="text"
            maxLength={15}
            placeholder="e.g. 24AAAAA0000A1Z5"
            value={gstin}
            onChange={(e) => setGstin(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 15))}
            className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm font-mono text-foreground uppercase outline-none transition-colors ${
              errors.gstin ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
            }`}
          />
          {errors.gstin && <p className="text-[11px] text-destructive">{errors.gstin}</p>}
        </div>

        {/* 9. Company Website (Optional) with Demo Showcase Link */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            9. Company Website <span className="text-muted-foreground font-normal">(Optional)</span>
          </label>
          <div className="relative">
            <Globe className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="url"
              placeholder="https://yourcompany.com"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/30 pl-10 pr-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>

          {/* Website Promotion Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary shrink-0" />
              <span className="text-foreground">
                Don't have a website yet or need a modern redesign for your company?
              </span>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 font-bold text-primary hover:underline shrink-0"
            >
              <span>Explore Demo Websites</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* 10. Official Email ID with Verification */}
        <div id="emp-field-officialEmail" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-foreground">
              10. Company Official Email ID <span className="text-destructive">*</span>
            </label>
            {isEmailVerified && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" /> Email Verified
              </span>
            )}
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                placeholder="accounts@company.com / hr@company.com"
                value={officialEmail}
                disabled={isEmailVerified}
                onChange={(e) => {
                  setOfficialEmail(e.target.value);
                  if (isEmailCodeSent) setIsEmailCodeSent(false);
                }}
                className={`w-full rounded-lg border bg-secondary/30 pl-10 pr-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.officialEmail ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
            </div>
            {!isEmailVerified && (
              <button
                type="button"
                onClick={handleSendEmailCode}
                disabled={emailTimer > 0 || isSendingEmailOtp}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary hover:bg-primary/20 transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                {isSendingEmailOtp ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : emailTimer > 0 ? (
                  `Resend (${emailTimer}s)`
                ) : isEmailCodeSent ? (
                  "Resend Code"
                ) : (
                  "Verify Email"
                )}
              </button>
            )}
          </div>
          {errors.officialEmail && <p className="text-[11px] text-destructive">{errors.officialEmail}</p>}

          {/* Email OTP Verification Box */}
          {isEmailCodeSent && !isEmailVerified && (
            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 space-y-2 mt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-foreground">Enter 6-Digit Email Verification Code</span>
                <span className="text-muted-foreground text-[11px]">Valid for 10 minutes</span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={emailCode}
                  onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="flex-1 rounded-md border border-border bg-card px-3 py-1.5 text-sm text-foreground font-mono outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleVerifyEmailCode}
                  disabled={isVerifyingEmailOtp || emailCode.trim().length !== 6}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground shadow transition hover:opacity-90 cursor-pointer disabled:opacity-50"
                >
                  {isVerifyingEmailOtp ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <span>Verify Code</span>
                  )}
                </button>
              </div>
              {emailError && <p className="text-[11px] text-destructive">{emailError}</p>}
            </div>
          )}
        </div>
      </div>

      {/* SECTION B: Accountant Job Requirement */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Briefcase className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            B. Accountant Job Requirement
          </h3>
        </div>

        {/* 16. Number of Accountants Required */}
        <div id="emp-field-customAccountantsCount" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            16. Number of Accountants Required <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {ACCOUNTANTS_COUNT_OPTIONS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setAccountantsCount(count)}
                className={`rounded-lg border px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                  accountantsCount === count
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {count} {count !== "5+" && count !== "Other" ? "Accountant" : ""}
              </button>
            ))}
          </div>

          {accountantsCount === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                placeholder="Specify how many accountants are required *"
                value={customAccountantsCount}
                onChange={(e) => setCustomAccountantsCount(e.target.value.replace(/\D/g, "").slice(0, 3))}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.customAccountantsCount ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.customAccountantsCount && (
                <p className="text-[11px] text-destructive mt-1">{errors.customAccountantsCount}</p>
              )}
            </div>
          )}
        </div>

        {/* 17. Job Designation */}
        <div id="emp-field-customDesignation" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            17. Job Designation <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {JOB_DESIGNATIONS.map((desig) => (
              <button
                key={desig}
                type="button"
                onClick={() => setJobDesignation(desig)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  jobDesignation === desig
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {desig}
              </button>
            ))}
          </div>

          {jobDesignation === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify job designation *"
                value={customDesignation}
                onChange={(e) => setCustomDesignation(e.target.value)}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.customDesignation ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.customDesignation && (
                <p className="text-[11px] text-destructive mt-1">{errors.customDesignation}</p>
              )}
            </div>
          )}
        </div>

        {/* 18. Experience Required */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            18. Experience Required <span className="text-destructive">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {EXPERIENCE_OPTIONS.map((exp) => (
              <button
                key={exp}
                type="button"
                onClick={() => setExperienceRequired(exp)}
                className={`rounded-lg border p-2.5 text-xs font-bold text-center transition-all cursor-pointer ${
                  experienceRequired === exp
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {exp}
              </button>
            ))}
          </div>
        </div>

        {/* 19. Minimum Qualification */}
        <div id="emp-field-customQualification" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            19. Minimum Qualification <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {QUALIFICATION_OPTIONS.map((qual) => (
              <button
                key={qual}
                type="button"
                onClick={() => setMinQualification(qual)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  minQualification === qual
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {qual}
              </button>
            ))}
          </div>

          {minQualification === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify minimum qualification *"
                value={customQualification}
                onChange={(e) => setCustomQualification(e.target.value)}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.customQualification ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.customQualification && (
                <p className="text-[11px] text-destructive mt-1">{errors.customQualification}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SECTION C: Skills Required */}
      <div className="space-y-3 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <ShieldCheck className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            C. Key Accounting Skills Required (Select all that apply)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {SKILLS_LIST.map((skill) => {
            const isSelected = skillsRequired.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`flex items-center gap-2 rounded-lg border p-2.5 text-xs font-semibold transition-all cursor-pointer text-left ${
                  isSelected
                    ? "border-primary bg-primary/10 text-primary font-bold"
                    : "border-border bg-card text-muted-foreground hover:border-primary/50"
                }`}
              >
                <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                  isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                }`}>
                  {isSelected && <Check className="h-3 w-3" />}
                </span>
                <span>{skill}</span>
              </button>
            );
          })}
        </div>

        {skillsRequired.includes("Other") && (
          <div className="pt-1">
            <input
              type="text"
              placeholder="Specify any additional skills required..."
              value={customSkills}
              onChange={(e) => setCustomSkills(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>
        )}
      </div>

      {/* SECTION D: Work Schedule & Joining */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Clock className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            D. Work Schedule & Joining Timeline
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* 23. Working Hours */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              23. Working Hours <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. 9:00 AM – 6:00 PM / General Shift"
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>

          {/* 24. Working Days */}
          <div id="emp-field-customWorkingDays" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              24. Working Days <span className="text-destructive">*</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {WORKING_DAYS_OPTIONS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setWorkingDays(days)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    workingDays === days
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                  }`}
                >
                  {days}
                </button>
              ))}
            </div>

            {workingDays === "Other" && (
              <div className="pt-1">
                <input
                  type="text"
                  placeholder="Specify working days *"
                  value={customWorkingDays}
                  onChange={(e) => setCustomWorkingDays(e.target.value)}
                  className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2 text-xs text-foreground outline-none transition-colors ${
                    errors.customWorkingDays ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                  }`}
                />
                {errors.customWorkingDays && (
                  <p className="text-[11px] text-destructive mt-1">{errors.customWorkingDays}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 26. Joining Requirement */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            26. Joining Requirement <span className="text-destructive">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {JOINING_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setJoiningRequirement(opt)}
                className={`rounded-lg border p-2.5 text-xs font-bold text-center transition-all cursor-pointer ${
                  joiningRequirement === opt
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION E: Attractive Surat Support Contact Guarantee Note */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-background p-6 shadow-md">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-primary/20 px-2.5 py-0.5 text-[11px] font-extrabold text-primary uppercase tracking-wider">
              ✨ 100% Hassle-Free Hiring Guarantee
            </div>
            <h4 className="text-base sm:text-lg font-black text-foreground">
              Kabhi Bhi Accountant Ki Problem Face Nahi Karni Padegi!
            </h4>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Surat Support ke sath aapko milte hain verified, background-checked aur skilled accountants. Agar aapko immediate replacement, seasonal support ya full-time accountant chahiye, to direct hamare helpline desk se connect karein.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch md:items-center gap-2 shrink-0 w-full md:w-auto">
            <a
              href="https://wa.me/919601574966?text=Hello%20Surat%20Support,%20we%20need%20assistance%20hiring%20an%20Accountant%20for%20our%20company."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 transition cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
              <span>WhatsApp Support</span>
            </a>
            <a
              href="tel:+919601574966"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground shadow-sm hover:bg-secondary transition cursor-pointer"
            >
              <PhoneCall className="h-4 w-4 text-primary" />
              <span>Call: +91 96015 74966</span>
            </a>
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-8 py-3.5 text-base font-extrabold text-primary-foreground shadow-md transition-all hover:scale-[1.01] hover:opacity-95 disabled:opacity-50 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              <span>Posting Requirement...</span>
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              <span>Post Accountant Requirement</span>
            </>
          )}
        </button>
        <span className="text-xs text-muted-foreground">
          All mandatory fields marked with (<span className="text-destructive">*</span>)
        </span>
      </div>
    </form>
  );
}
