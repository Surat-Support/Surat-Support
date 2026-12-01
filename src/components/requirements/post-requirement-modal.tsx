import { useState, useEffect } from "react";
import { 
  X, Building2, User, Mail, Phone, ShieldCheck, CheckCircle2, 
  ArrowRight, ArrowLeft, Loader2, Sparkles, FileText, Briefcase, Hash, MapPin,
  Check, AlertTriangle, Package, Wrench, Clock, Send
} from "lucide-react";
import { toast } from "sonner";
import { 
  sendRegistrationOtp, 
  verifyRegistrationOtp, 
  sendCompanyLoginOtp, 
  verifyCompanyLoginOtp 
} from "@/lib/email";
import { RequirementDeclarationModal } from "./requirement-declaration-modal";
import { submitRequirement } from "@/lib/requirements-server";
import { CATEGORIES } from "@/lib/contacts";

export type RequesterType = "company" | "individual";

interface PostRequirementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequirementPosted?: () => void;
}

export function PostRequirementModal({ isOpen, onClose, onRequirementPosted }: PostRequirementModalProps) {
  // Step navigation: "type_select" | "personal_details" | "requirement_details" | "success"
  const [currentStep, setCurrentStep] = useState<"type_select" | "personal_details" | "requirement_details" | "success">("type_select");
  const [requesterType, setRequesterType] = useState<RequesterType | null>(null);

  // Existing Surat Support Member Toggle
  const [isExistingMember, setIsExistingMember] = useState(false);
  const [supportId, setSupportId] = useState("");
  const [verifiedMemberData, setVerifiedMemberData] = useState<{
    companyName: string;
    contactPerson: string;
    supportId: string;
    email: string;
    phone: string;
    address: string;
    gstin?: string;
  } | null>(null);

  // Company Form Fields
  const [companyName, setCompanyName] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [gstNumber, setGstinNumber] = useState("");
  
  // Individual Form Fields
  const [fullName, setFullName] = useState("");
  const [profession, setProfession] = useState("");

  // Shared Form Fields
  const [address, setAddress] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");

  // Email OTP Verification State
  const [emailCode, setEmailCode] = useState("");
  const [isEmailCodeSent, setIsEmailCodeSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [emailTimer, setEmailTimer] = useState(0);
  const [emailError, setEmailError] = useState("");

  // Terms and Declaration
  const [acceptedDeclaration, setAcceptedDeclaration] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);

  // Step 2 Requirement Details State
  const [reqType, setReqType] = useState<"product" | "service">("product");
  const [reqTitle, setReqTitle] = useState("");
  const [reqSpecification, setReqSpecification] = useState("");
  const [reqCategory, setReqCategory] = useState("Structural Steel");
  const [reqQuantity, setReqQuantity] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [urgency, setUrgency] = useState<"Immediate" | "Within 7 Days" | "Within 15 Days">("Immediate");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [postedRequirementId, setPostedRequirementId] = useState("");

  // Field validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Countdown timer for resending OTP
  useEffect(() => {
    let interval: any;
    if (emailTimer > 0) {
      interval = setInterval(() => {
        setEmailTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emailTimer]);

  const handleClose = () => {
    onClose();
  };

  const handleSelectType = (type: RequesterType) => {
    setRequesterType(type);
    setCurrentStep("personal_details");
    setErrors({});
  };

  const handleBackToTypeSelect = () => {
    setCurrentStep("type_select");
    setErrors({});
  };

  // Toggle Existing Member Mode
  const handleToggleExistingMember = (isMember: boolean) => {
    setIsExistingMember(isMember);
    setIsEmailVerified(false);
    setIsEmailCodeSent(false);
    setEmailCode("");
    setEmailError("");
    setErrors({});
  };

  // 1. Existing Member OTP Handlers (Validates Support ID + Registered Email in DB)
  const handleSendMemberOtp = async () => {
    const cleanSupportId = supportId.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanSupportId) {
      setErrors((prev) => ({ ...prev, supportId: "Please enter your Company Support ID (e.g. DS/08/455)." }));
      toast.error("Please enter your Company Support ID.");
      return;
    }

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrors((prev) => ({ ...prev, email: "Please enter your registered company email address." }));
      toast.error("Please enter your registered company email address.");
      return;
    }

    setErrors({});
    setIsSendingEmailOtp(true);
    setEmailError("");

    try {
      const res = await sendCompanyLoginOtp({
        data: {
          supportId: cleanSupportId,
          email: cleanEmail,
        },
      });

      if (res && res.success) {
        setIsEmailCodeSent(true);
        setEmailTimer(60);
        setEmailError("");
        toast.success(`Verification code sent to registered email: ${cleanEmail}`);
      } else {
        const errorMsg = res?.error || "Invalid Support ID or Email address. Must match an approved company.";
        setEmailError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Verification failed. Please check Support ID and Email.";
      setEmailError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSendingEmailOtp(false);
    }
  };

  const handleVerifyMemberOtp = async () => {
    const code = emailCode.trim();
    if (!code || code.length !== 6) {
      setEmailError("Please enter the complete 6-digit OTP code.");
      toast.error("Please enter the complete 6-digit OTP code.");
      return;
    }

    setIsVerifyingEmailOtp(true);
    setEmailError("");

    try {
      const res = await verifyCompanyLoginOtp({
        data: {
          supportId: supportId.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
          otp: code,
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setIsEmailCodeSent(false);
        setEmailError("");

        const companyObj = (res as any).company || {};
        const cName = companyObj.business || companyObj.name || (res as any).companyName || "Approved Company";
        const cPerson = companyObj.name || cName;
        const cAddr = companyObj.company_address || companyObj.location || "Surat Business Hub";
        const cPhone = companyObj.phone || "";
        const cGst = companyObj.gst_number || "";

        // Auto-fill state from existing verified database record
        setCompanyName(cName);
        setContactPerson(cPerson);
        setAddress(cAddr);
        setContactNumber(cPhone);
        setGstinNumber(cGst);

        setVerifiedMemberData({
          companyName: cName,
          contactPerson: cPerson,
          supportId: (res as any).supportId || supportId.trim().toUpperCase(),
          email: email.trim().toLowerCase(),
          phone: cPhone,
          address: cAddr,
          gstin: cGst,
        });

        toast.success(`Verified Surat Support Member: ${cName}! ✓`);
      } else {
        const errorMsg = res?.error || "Invalid or expired OTP code.";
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

  // 2. Standard Registration OTP Handlers (For New Companies & Individuals)
  const handleSendStandardOtp = async () => {
    const emailToVerify = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailToVerify || !emailRegex.test(emailToVerify)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address." }));
      toast.error("Please enter a valid email address.");
      return;
    }

    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.email;
      return copy;
    });

    setIsSendingEmailOtp(true);
    setEmailError("");

    try {
      const entityName = requesterType === "company" 
        ? (companyName.trim() || contactPerson.trim() || "Business Partner")
        : (fullName.trim() || "Valued User");

      const res = await sendRegistrationOtp({
        data: {
          email: emailToVerify,
          businessName: entityName,
        },
      });

      if (res && res.success) {
        setIsEmailCodeSent(true);
        setEmailTimer(60);
        setEmailError("");
        toast.success(`Verification code sent to ${emailToVerify}`);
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

  const handleVerifyStandardOtp = async () => {
    const code = emailCode.trim();
    if (!code || code.length !== 6) {
      setEmailError("Please enter the complete 6-digit verification code.");
      toast.error("Please enter the complete 6-digit verification code.");
      return;
    }

    setIsVerifyingEmailOtp(true);
    setEmailError("");

    try {
      const res = await verifyRegistrationOtp({
        data: {
          email: email.trim().toLowerCase(),
          otp: code,
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setIsEmailCodeSent(false);
        setEmailError("");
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

  // Validate Step 1 and proceed
  const handleProceedToStep2 = () => {
    const newErrors: Record<string, string> = {};

    if (requesterType === "company" && isExistingMember) {
      // Existing Member validation: Only Support ID + Email + OTP required
      if (!supportId.trim()) newErrors.supportId = "Company Support ID is required.";
      if (!email.trim()) newErrors.email = "Registered Email ID is required.";
      if (!isEmailVerified) {
        newErrors.email = "Email OTP verification is mandatory.";
        toast.error("Please verify your registered email with OTP.");
      }
    } else if (requesterType === "company" && !isExistingMember) {
      // New Company validation
      if (!companyName.trim()) newErrors.companyName = "Company Name is required.";
      if (!contactPerson.trim()) newErrors.contactPerson = "Owner / Contact person name is required.";
      if (!address.trim()) newErrors.address = "Company / Plant address is required.";
      const cleanPhone = contactNumber.replace(/\D/g, "");
      if (!cleanPhone || cleanPhone.length < 10) newErrors.contactNumber = "Valid 10-digit contact number is required.";
      if (!email.trim()) newErrors.email = "Email address is required.";
      else if (!isEmailVerified) newErrors.email = "Email verification via OTP is mandatory.";
    } else {
      // Individual validation
      if (!fullName.trim()) newErrors.fullName = "Full Name is required.";
      if (!profession.trim()) newErrors.profession = "Profession / Occupation is required.";
      if (!address.trim()) newErrors.address = "Address / Location is required.";
      const cleanPhone = contactNumber.replace(/\D/g, "");
      if (!cleanPhone || cleanPhone.length < 10) newErrors.contactNumber = "Valid 10-digit contact number is required.";
      if (!email.trim()) newErrors.email = "Email address is required.";
      else if (!isEmailVerified) newErrors.email = "Email verification via OTP is mandatory.";
    }

    if (!acceptedDeclaration) {
      newErrors.declaration = "You must accept the Declaration & Terms to proceed.";
      toast.error("Please accept the Requirement Posting Declaration & Terms.");
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    if (!deliveryLocation && address) {
      setDeliveryLocation(address);
    }
    setCurrentStep("requirement_details");
    toast.success("Step 1 (Personal Details) Verified & Saved! ✓");
  };

  // Submit Requirement (Step 2) to PostgreSQL Database
  const handleSubmitRequirement = async () => {
    const newErrors: Record<string, string> = {};

    if (!reqTitle.trim()) {
      newErrors.reqTitle = "Requirement title / name is required.";
    }
    if (!reqSpecification.trim()) {
      newErrors.reqSpecification = "Specification details are required.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const finalRequesterName = requesterType === "company"
        ? (isExistingMember && verifiedMemberData ? verifiedMemberData.companyName : companyName.trim())
        : fullName.trim();

      const finalContactPerson = requesterType === "company"
        ? (isExistingMember && verifiedMemberData ? verifiedMemberData.contactPerson : contactPerson.trim())
        : fullName.trim();

      const finalAddress = isExistingMember && verifiedMemberData?.address
        ? verifiedMemberData.address
        : address.trim();

      const finalPhone = isExistingMember && verifiedMemberData?.phone
        ? verifiedMemberData.phone
        : contactNumber.trim();

      const res = await submitRequirement({
        data: {
          requesterType: requesterType || "company",
          isExistingMember,
          supportId: isExistingMember ? supportId.trim().toUpperCase() : undefined,
          requesterName: finalRequesterName,
          contactPerson: finalContactPerson,
          email: email.trim().toLowerCase(),
          phone: finalPhone,
          address: finalAddress,
          gstNumber: requesterType === "company" ? (gstNumber.trim() || undefined) : undefined,
          profession: requesterType === "individual" ? (profession.trim() || undefined) : undefined,
          
          reqType,
          title: reqTitle.trim(),
          specification: reqSpecification.trim(),
          category: reqCategory,
          quantity: reqType === "product" ? (reqQuantity.trim() || undefined) : undefined,
          location: deliveryLocation.trim() || finalAddress || "Surat Business Hub",
          urgency,
        }
      });

      if (res && res.success) {
        setPostedRequirementId(res.requirementId || "REQ-SUCCESS");
        setCurrentStep("success");
        toast.success("Requirement posted successfully! Visible in directory.");
        onRequirementPosted?.();
      } else {
        toast.error(res?.error || "Failed to post requirement. Please try again.");
      }
    } catch (err: any) {
      console.error("Error submitting requirement:", err);
      toast.error(err?.message || "Failed to submit requirement. Please check connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setCurrentStep("type_select");
    setRequesterType(null);
    setIsExistingMember(false);
    setSupportId("");
    setVerifiedMemberData(null);
    setCompanyName("");
    setContactPerson("");
    setGstinNumber("");
    setFullName("");
    setProfession("");
    setAddress("");
    setContactNumber("");
    setEmail("");
    setEmailCode("");
    setIsEmailCodeSent(false);
    setIsEmailVerified(false);
    setAcceptedDeclaration(false);
    setReqType("product");
    setReqTitle("");
    setReqSpecification("");
    setReqCategory("Structural Steel");
    setReqQuantity("");
    setDeliveryLocation("");
    setUrgency("Immediate");
    setPostedRequirementId("");
    setErrors({});
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
        <div 
          className="relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl border border-border bg-card text-card-foreground shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
          role="dialog"
          aria-modal="true"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border/80 px-6 py-4 bg-gradient-to-r from-secondary/40 via-secondary/15 to-secondary/40">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-foreground tracking-tight">
                  Post Your Requirement
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Connect with verified suppliers across Surat Business Hub & Bharuch
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-6">

            {/* SCREEN 0: Requester Type Selection (Company vs Individual) */}
            {currentStep === "type_select" && (
              <div className="space-y-6">
                <div className="text-center space-y-2 max-w-lg mx-auto">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Choose Requester Type</span>
                  </span>
                  
                  <h3 className="text-xl sm:text-2xl font-black text-foreground">
                    Who are you posting this requirement for?
                  </h3>
                  
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Select whether you are posting as a registered company or as an individual.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 pt-2">
                  
                  {/* Option 1: Company / Business */}
                  <button
                    type="button"
                    onClick={() => handleSelectType("company")}
                    className="group relative flex flex-col items-start p-5 sm:p-6 rounded-2xl border-2 border-border/80 bg-card hover:border-primary hover:bg-primary/[0.03] transition-all text-left shadow-xs hover:shadow-md cursor-pointer active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between w-full mb-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 border border-blue-500/20 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
                        Company
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      Company / Business
                    </h4>

                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      For registered manufacturing plants, industries, contractors & commercial enterprises.
                    </p>

                    <div className="mt-4 pt-3 border-t border-border/60 w-full flex items-center justify-between text-xs font-bold text-primary">
                      <span>Select Company</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                  {/* Option 2: Individual / Professional */}
                  <button
                    type="button"
                    onClick={() => handleSelectType("individual")}
                    className="group relative flex flex-col items-start p-5 sm:p-6 rounded-2xl border-2 border-border/80 bg-card hover:border-primary hover:bg-primary/[0.03] transition-all text-left shadow-xs hover:shadow-md cursor-pointer active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between w-full mb-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                        <User className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                        Individual
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      Individual / Personal
                    </h4>

                    <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                      For engineers, supervisors, freelance professionals, or personal material needs.
                    </p>

                    <div className="mt-4 pt-3 border-t border-border/60 w-full flex items-center justify-between text-xs font-bold text-primary">
                      <span>Select Individual</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>

                </div>

                <div className="rounded-xl bg-secondary/30 border border-border/60 p-3 text-center text-xs text-muted-foreground">
                  🔒 Your contact details are shared only with verified suppliers for quotation purposes.
                </div>
              </div>
            )}

            {/* SCREEN 1: Step 1 Personal Details Form */}
            {currentStep === "personal_details" && (
              <div className="space-y-6">
                
                {/* Top Nav & Step Indicator */}
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <button
                    type="button"
                    onClick={handleBackToTypeSelect}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Change: {requesterType === "company" ? "Company" : "Individual"}</span>
                  </button>

                  <span className="rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-[11px] font-bold text-primary uppercase tracking-wide">
                    Step 1 of 2: Personal Details
                  </span>
                </div>

                {/* COMPANY FLOW: Toggle for Already Part of Surat Support Network */}
                {requesterType === "company" && (
                  <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-foreground">
                            Already the Part of Surat Support network?
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            Existing members only need Support ID and Email. No other details required!
                          </p>
                        </div>
                      </div>

                      {/* Mode Toggle Buttons */}
                      <div className="inline-flex rounded-xl bg-card border border-border p-1 self-start sm:self-center shrink-0">
                        <button
                          type="button"
                          onClick={() => handleToggleExistingMember(false)}
                          className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            !isExistingMember
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          New Company
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleExistingMember(true)}
                          className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                            isExistingMember
                              ? "bg-primary text-primary-foreground shadow-xs"
                              : "text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          Existing Member ✓
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* 1. EXISTING MEMBER FORM (Only Support ID + Email + OTP) */}
                {requesterType === "company" && isExistingMember ? (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="space-y-0.5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground">
                        Verified Member Quick Sign-In
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Enter your unique Support ID and registered email. Both must match an active approved company in Surat Support.
                      </p>
                    </div>

                    {/* Support ID Input */}
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1">
                        Company Support ID <span className="text-destructive">*</span>
                      </label>
                      <div className="relative">
                        <Hash className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                        <input
                          type="text"
                          disabled={isEmailVerified}
                          value={supportId}
                          onChange={(e) => {
                            setSupportId(e.target.value.toUpperCase());
                            setIsEmailVerified(false);
                            setIsEmailCodeSent(false);
                          }}
                          placeholder="e.g. DS/08/455"
                          className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-mono font-bold uppercase focus:outline-hidden focus:ring-2 focus:ring-primary/40 disabled:opacity-70 ${
                            errors.supportId ? "border-destructive" : "border-border"
                          }`}
                        />
                      </div>
                      {errors.supportId && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.supportId}</p>}
                    </div>

                    {/* Registered Email & OTP */}
                    <div className="rounded-2xl border border-border/80 bg-secondary/15 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-semibold text-foreground">
                          Registered Company Email <span className="text-destructive">*</span>
                        </label>
                        {isEmailVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Verified Member</span>
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-1">
                          <Mail className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                          <input
                            type="email"
                            disabled={isEmailVerified}
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setIsEmailVerified(false);
                              setIsEmailCodeSent(false);
                            }}
                            placeholder="Enter the official email registered for this Support ID"
                            className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 disabled:opacity-70 ${
                              errors.email ? "border-destructive" : "border-border"
                            }`}
                          />
                        </div>

                        {!isEmailVerified && (
                          <button
                            type="button"
                            onClick={handleSendMemberOtp}
                            disabled={isSendingEmailOtp || emailTimer > 0}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-all shrink-0 disabled:opacity-50 cursor-pointer"
                          >
                            {isSendingEmailOtp ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                <span>Verifying ID...</span>
                              </>
                            ) : emailTimer > 0 ? (
                              <span>Resend in {emailTimer}s</span>
                            ) : isEmailCodeSent ? (
                              <span>Resend OTP</span>
                            ) : (
                              <span>Send OTP</span>
                            )}
                          </button>
                        )}
                      </div>
                      {errors.email && <p className="text-[11px] text-destructive font-medium">{errors.email}</p>}

                      {/* OTP Input box when sent */}
                      {isEmailCodeSent && !isEmailVerified && (
                        <div className="pt-2 border-t border-border/60 space-y-2 animate-in fade-in duration-200">
                          <p className="text-[11px] text-muted-foreground">
                            Enter the 6-digit OTP code sent to <strong className="text-foreground">{email}</strong>:
                          </p>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              maxLength={6}
                              value={emailCode}
                              onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                              placeholder="6-digit OTP"
                              className="w-full sm:w-44 rounded-xl border border-border bg-background px-3 py-2 text-center text-sm font-mono tracking-widest font-bold focus:outline-hidden focus:ring-2 focus:ring-primary/40"
                            />
                            <button
                              type="button"
                              onClick={handleVerifyMemberOtp}
                              disabled={isVerifyingEmailOtp || emailCode.length !== 6}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                            >
                              {isVerifyingEmailOtp ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <ShieldCheck className="h-4 w-4" />
                              )}
                              <span>Verify & Fetch Profile</span>
                            </button>
                          </div>
                          {emailError && <p className="text-[11px] text-destructive font-medium">{emailError}</p>}
                        </div>
                      )}

                    </div>

                    {/* Auto-populated Verified Member Card */}
                    {isEmailVerified && verifiedMemberData && (
                      <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 space-y-2 animate-in zoom-in-95 duration-200">
                        <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                              Active Approved Surat Support Member
                            </span>
                          </div>
                          <span className="font-mono text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/20">
                            {verifiedMemberData.supportId}
                          </span>
                        </div>
                        <div className="text-xs space-y-1">
                          <p><strong className="text-foreground">Company:</strong> {verifiedMemberData.companyName}</p>
                          <p><strong className="text-foreground">Contact:</strong> {verifiedMemberData.contactPerson} ({verifiedMemberData.phone})</p>
                          <p><strong className="text-foreground">Address:</strong> {verifiedMemberData.address}</p>
                        </div>
                        <p className="text-[11px] text-muted-foreground pt-1 border-t border-emerald-500/20">
                          ✨ All required company credentials loaded automatically from Surat Support records.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  /* 2. STANDARD FORM (New Company or Individual) */
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="space-y-0.5">
                      <h3 className="text-base sm:text-lg font-bold text-foreground">
                        {requesterType === "company" 
                          ? "New Company Registration Details" 
                          : "Personal & Professional Information"}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Please provide accurate details. Email verification via OTP is required.
                      </p>
                    </div>

                    {/* FIELDS: New Company Specific */}
                    {requesterType === "company" && (
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1">
                            Company Name <span className="text-destructive">*</span>
                          </label>
                          <div className="relative">
                            <Building2 className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={companyName}
                              onChange={(e) => setCompanyName(e.target.value)}
                              placeholder="e.g. Acme Industries Ltd / Shreenathji Engineering"
                              className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                errors.companyName ? "border-destructive" : "border-border"
                              }`}
                            />
                          </div>
                          {errors.companyName && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.companyName}</p>}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1">
                              Owner / Contact Person Name <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                              <input
                                type="text"
                                value={contactPerson}
                                onChange={(e) => setContactPerson(e.target.value)}
                                placeholder="e.g. Ramesh Patel"
                                className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                  errors.contactPerson ? "border-destructive" : "border-border"
                                }`}
                              />
                            </div>
                            {errors.contactPerson && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.contactPerson}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1">
                              GST Number <span className="text-muted-foreground font-normal">(Optional)</span>
                            </label>
                            <div className="relative">
                              <Hash className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                              <input
                                type="text"
                                value={gstNumber}
                                onChange={(e) => setGstinNumber(e.target.value.toUpperCase())}
                                maxLength={15}
                                placeholder="e.g. 24ABCDE1234F1Z5"
                                className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium uppercase focus:outline-hidden focus:ring-2 focus:ring-primary/40"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1">
                            Company / Plant Address <span className="text-destructive">*</span>
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="e.g. Plot No. 45, Phase-1, Surat Business Hub, Bharuch"
                              className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                errors.address ? "border-destructive" : "border-border"
                              }`}
                            />
                          </div>
                          {errors.address && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.address}</p>}
                        </div>
                      </div>
                    )}

                    {/* FIELDS: Individual Specific */}
                    {requesterType === "individual" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1">
                              Full Name <span className="text-destructive">*</span>
                            </label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                              <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="e.g. Rahul Sharma"
                                className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                  errors.fullName ? "border-destructive" : "border-border"
                                }`}
                              />
                            </div>
                            {errors.fullName && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.fullName}</p>}
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-foreground mb-1">
                              Profession / Occupation <span className="text-destructive">*</span>
                              <span className="text-muted-foreground font-normal text-[11px] ml-1">(पेशा)</span>
                            </label>
                            <div className="relative">
                              <Briefcase className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                              <input
                                type="text"
                                value={profession}
                                onChange={(e) => setProfession(e.target.value)}
                                placeholder="e.g. Engineer, Supervisor, Contractor"
                                className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                  errors.profession ? "border-destructive" : "border-border"
                                }`}
                              />
                            </div>
                            {errors.profession && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.profession}</p>}
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-foreground mb-1">
                            Address / Location <span className="text-destructive">*</span>
                          </label>
                          <div className="relative">
                            <MapPin className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                            <input
                              type="text"
                              value={address}
                              onChange={(e) => setAddress(e.target.value)}
                              placeholder="e.g. Near Jolva Chokdi, Surat Business Hub"
                              className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                                errors.address ? "border-destructive" : "border-border"
                              }`}
                            />
                          </div>
                          {errors.address && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.address}</p>}
                        </div>
                      </div>
                    )}

                    {/* Standard Contact Number & Email */}
                    <div className="space-y-4 pt-1">
                      <div>
                        <label className="block text-xs font-semibold text-foreground mb-1">
                          Contact Number (Phone / WhatsApp) <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                          <Phone className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                          <input
                            type="tel"
                            value={contactNumber}
                            onChange={(e) => setContactNumber(e.target.value)}
                            maxLength={10}
                            placeholder="10-digit mobile number"
                            className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 ${
                              errors.contactNumber ? "border-destructive" : "border-border"
                            }`}
                          />
                        </div>
                        {errors.contactNumber && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.contactNumber}</p>}
                      </div>

                      <div className="rounded-2xl border border-border/80 bg-secondary/15 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-semibold text-foreground">
                            Official Email Address <span className="text-destructive">*</span>
                            <span className="text-muted-foreground font-normal text-[11px] ml-1">(OTP verification required)</span>
                          </label>
                          {isEmailVerified && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Verified</span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="relative flex-1">
                            <Mail className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                            <input
                              type="email"
                              disabled={isEmailVerified}
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                setIsEmailVerified(false);
                                setIsEmailCodeSent(false);
                              }}
                              placeholder="e.g. purchase@company.com or name@gmail.com"
                              className={`w-full rounded-xl border bg-background pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-hidden focus:ring-2 focus:ring-primary/40 disabled:opacity-70 ${
                                errors.email ? "border-destructive" : "border-border"
                              }`}
                            />
                          </div>

                          {!isEmailVerified && (
                            <button
                              type="button"
                              onClick={handleSendStandardOtp}
                              disabled={isSendingEmailOtp || emailTimer > 0}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-semibold hover:opacity-90 transition-all shrink-0 disabled:opacity-50 cursor-pointer"
                            >
                              {isSendingEmailOtp ? (
                                <>
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  <span>Sending...</span>
                                </>
                              ) : emailTimer > 0 ? (
                                <span>Resend in {emailTimer}s</span>
                              ) : isEmailCodeSent ? (
                                <span>Resend OTP</span>
                              ) : (
                                <span>Send OTP</span>
                              )}
                            </button>
                          )}
                        </div>
                        {errors.email && <p className="text-[11px] text-destructive font-medium">{errors.email}</p>}

                        {/* OTP Input box when sent */}
                        {isEmailCodeSent && !isEmailVerified && (
                          <div className="pt-2 border-t border-border/60 space-y-2 animate-in fade-in duration-200">
                            <p className="text-[11px] text-muted-foreground">
                              Enter the 6-digit code sent to <strong className="text-foreground">{email}</strong>:
                            </p>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                maxLength={6}
                                value={emailCode}
                                onChange={(e) => setEmailCode(e.target.value.replace(/\D/g, ""))}
                                placeholder="6-digit OTP"
                                className="w-full sm:w-44 rounded-xl border border-border bg-background px-3 py-2 text-center text-sm font-mono tracking-widest font-bold focus:outline-hidden focus:ring-2 focus:ring-primary/40"
                              />
                              <button
                                type="button"
                                onClick={handleVerifyStandardOtp}
                                disabled={isVerifyingEmailOtp || emailCode.length !== 6}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                              >
                                {isVerifyingEmailOtp ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <ShieldCheck className="h-4 w-4" />
                                )}
                                <span>Verify Code</span>
                              </button>
                            </div>
                            {emailError && <p className="text-[11px] text-destructive font-medium">{emailError}</p>}
                          </div>
                        )}

                      </div>
                    </div>
                  </div>
                )}

                {/* DECLARATION & TERMS CHECKBOX */}
                <div className="rounded-2xl border border-border/80 bg-secondary/20 p-4 space-y-1.5">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="requirement-declaration"
                      checked={acceptedDeclaration}
                      onChange={(e) => setAcceptedDeclaration(e.target.checked)}
                      className="mt-1 h-4 w-4 rounded-sm border-border text-primary focus:ring-primary cursor-pointer"
                    />
                    <label htmlFor="requirement-declaration" className="text-xs sm:text-[13px] text-foreground leading-normal cursor-pointer select-none">
                      <span>I accept the </span>
                      <strong className="text-primary font-bold">Requirement Posting Declaration & Terms and Conditions</strong>
                      <span>.</span>
                      <button
                        type="button"
                        onClick={() => setIsTermsModalOpen(true)}
                        className="ml-2 font-bold text-accent hover:underline cursor-pointer"
                      >
                        Read More &rarr;
                      </button>
                    </label>
                  </div>
                  <p className="text-[11px] text-muted-foreground pl-7">
                    (फर्जी या गैर-वास्तविक आवश्यकताओं से बचने के लिए यह घोषणा अनिवार्य है)
                  </p>
                  {errors.declaration && <p className="text-[11px] text-destructive font-medium pl-7">{errors.declaration}</p>}
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleBackToTypeSelect}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-card hover:bg-secondary transition-colors cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleProceedToStep2}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer"
                  >
                    <span>Continue to Step 2</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>

              </div>
            )}

            {/* SCREEN 2: Step 2 Requirement Details (Product vs Service, Name, Specs, etc.) */}
            {currentStep === "requirement_details" && (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Step indicator */}
                <div className="flex items-center justify-between border-b border-border/60 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 text-xs font-bold">✓</span>
                    <span className="text-xs text-muted-foreground font-medium">Personal Details</span>
                    <span className="text-xs text-muted-foreground">•</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-bold">2</span>
                    <span className="text-xs font-bold text-foreground">Requirement Details</span>
                  </div>
                  <span className="text-[11px] font-semibold text-accent uppercase tracking-wider">Step 2 of 2</span>
                </div>

                {/* 2 Options: Need Product vs Need Service */}
                <div>
                  <label className="block text-xs sm:text-sm font-bold text-foreground mb-2">
                    Select Requirement Type <span className="text-destructive">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Option 1: Need Product */}
                    <button
                      type="button"
                      onClick={() => {
                        setReqType("product");
                        if (reqCategory === "Cranes & Heavy Equipment Rental") {
                          setReqCategory("Structural Steel");
                        }
                      }}
                      className={`relative flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                        reqType === "product"
                          ? "border-primary bg-primary/5 text-primary shadow-xs ring-2 ring-primary/20"
                          : "border-border/80 bg-card hover:border-border text-foreground hover:bg-secondary/40"
                      }`}
                    >
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                        reqType === "product"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-secondary text-muted-foreground border-border"
                      }`}>
                        <Package className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold">Need Product</span>
                          {reqType === "product" && (
                            <span className="h-2 w-2 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                          Raw materials, steel, pipes, hardware, machinery & consumables
                        </p>
                      </div>
                    </button>

                    {/* Option 2: Need Service */}
                    <button
                      type="button"
                      onClick={() => {
                        setReqType("service");
                        setReqQuantity("");
                        if (reqCategory === "Structural Steel") {
                          setReqCategory("Cranes & Heavy Equipment Rental");
                        }
                      }}
                      className={`relative flex items-center gap-3 p-3.5 sm:p-4 rounded-2xl border-2 transition-all cursor-pointer text-left ${
                        reqType === "service"
                          ? "border-primary bg-primary/5 text-primary shadow-xs ring-2 ring-primary/20"
                          : "border-border/80 bg-card hover:border-border text-foreground hover:bg-secondary/40"
                      }`}
                    >
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                        reqType === "service"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-secondary text-muted-foreground border-border"
                      }`}>
                        <Wrench className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold">Need Service</span>
                          {reqType === "service" && (
                            <span className="h-2 w-2 rounded-full bg-primary" />
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                          Rental equipment, crane, fabrication, manpower, maintenance & civil
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Requirement Title */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-foreground">
                      Requirement Name / Title <span className="text-destructive">*</span>
                    </label>
                    <span className="text-[10px] text-muted-foreground">उत्पाद या सेवा का नाम</span>
                  </div>
                  <input
                    value={reqTitle}
                    onChange={(e) => {
                      setReqTitle(e.target.value);
                      if (errors.reqTitle) setErrors((prev) => ({ ...prev, reqTitle: "" }));
                    }}
                    placeholder={
                      reqType === "product"
                        ? "e.g. 15 Tons TMT Steel Bars 500D (12mm & 16mm)"
                        : "e.g. 50T Telescopic Mobile Crane Rental for 5 Days Shift"
                    }
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
                  />
                  {errors.reqTitle && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.reqTitle}</p>}
                </div>

                {/* Category Selector */}
                <div>
                  <label className="block text-xs font-semibold text-foreground">
                    Category / Industry Domain
                  </label>
                  <select
                    value={reqCategory}
                    onChange={(e) => setReqCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Specifications */}
                <div>
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-foreground">
                      Specification / Requirement Details <span className="text-destructive">*</span>
                    </label>
                    <span className="text-[10px] text-muted-foreground">विस्तृत विवरण एवं तकनीकी शर्तें</span>
                  </div>
                  <textarea
                    rows={4}
                    value={reqSpecification}
                    onChange={(e) => {
                      setReqSpecification(e.target.value);
                      if (errors.reqSpecification) setErrors((prev) => ({ ...prev, reqSpecification: "" }));
                    }}
                    placeholder={
                      reqType === "product"
                        ? "Specify technical requirements, grade, dimensions, brand preference, testing certificates (ISI, Mill Test, MTC), packaging, or delivery terms..."
                        : "Describe the scope of work, machine capacity, duration/shifts, site conditions, certified operator requirements, safety compliance, or mobilization schedule..."
                    }
                    className="mt-1.5 w-full rounded-xl border border-border bg-background p-3 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground resize-none"
                  />
                  {errors.reqSpecification && <p className="mt-1 text-[11px] text-destructive font-medium">{errors.reqSpecification}</p>}
                </div>

                {/* Quantity & Location fields: Quantity ONLY asked for Product, NEVER for Service */}
                {reqType === "product" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Quantity & Unit */}
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Quantity & Unit
                      </label>
                      <input
                        value={reqQuantity}
                        onChange={(e) => setReqQuantity(e.target.value)}
                        placeholder="e.g. 15 Metric Tons, 500 Meters, 50 Nos"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
                      />
                    </div>

                    {/* Delivery Location */}
                    <div>
                      <label className="block text-xs font-semibold text-foreground">
                        Delivery / Material Location
                      </label>
                      <input
                        value={deliveryLocation}
                        onChange={(e) => setDeliveryLocation(e.target.value)}
                        placeholder="e.g. Surat Business Hub Phase 1, Vilayat GIDC"
                        className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>
                ) : (
                  /* Service Requirement: Only Location (NO Quantity asked) */
                  <div>
                    <label className="block text-xs font-semibold text-foreground">
                      Work / Service Location
                    </label>
                    <input
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      placeholder="e.g. Surat Business Hub Phase 1, Vilayat GIDC, Bharuch"
                      className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs sm:text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
                    />
                  </div>
                )}

                {/* Urgency */}
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1.5">
                    Urgency / Required Timeline
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["Immediate", "Within 7 Days", "Within 15 Days"] as const).map((urg) => (
                      <button
                        key={urg}
                        type="button"
                        onClick={() => setUrgency(urg)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                          urgency === urg
                            ? "border-primary bg-primary text-primary-foreground shadow-xs"
                            : "border-border/80 bg-secondary/30 text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                        }`}
                      >
                        {urg === "Immediate" ? "⚡ Immediate" : urg}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Confidentiality Notice */}
                <div className="rounded-xl bg-secondary/40 border border-border/80 p-3 flex items-start gap-2.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong className="text-foreground">Strict Privacy Protected:</strong> Your company name, contact person, phone number, and email remain 100% confidential. Only your requirement name, specifications, and location will appear in the directory.
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="pt-2 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setCurrentStep("personal_details")}
                    className="px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-xl border border-border bg-card hover:bg-secondary transition-colors cursor-pointer"
                  >
                    Back to Step 1
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmitRequirement}
                    className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground px-6 py-2.5 text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving Requirement...</span>
                      </>
                    ) : (
                      <>
                        <span>Save Requirement</span>
                        <Check className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

              </div>
            )}

            {/* SCREEN 3: Requirement Successfully Posted */}
            {currentStep === "success" && (
              <div className="text-center py-6 space-y-5 animate-in zoom-in-95 duration-200">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 shadow-xs">
                  <CheckCircle2 className="h-8 w-8" />
                </div>

                <div className="space-y-1 max-w-md mx-auto">
                  <span className="rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 px-3 py-0.5 text-xs font-bold">
                    ✓ Requirement Live in Directory
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-foreground">
                    Requirement Saved Successfully!
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    Your requirement is now live on the Surat Requirements Directory. Suppliers can now view your specifications and request quotes.
                  </p>
                </div>

                <div className="max-w-md mx-auto text-left rounded-2xl border border-border/80 bg-secondary/20 p-4 space-y-2 text-xs">
                  <div className="flex justify-between border-b border-border/40 pb-1.5">
                    <span className="text-muted-foreground">Requirement ID:</span>
                    <strong className="text-primary font-mono">{postedRequirementId}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-1.5">
                    <span className="text-muted-foreground">Requirement Type:</span>
                    <strong className="text-foreground capitalize">{reqType}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-1.5">
                    <span className="text-muted-foreground">Title:</span>
                    <strong className="text-foreground">{reqTitle}</strong>
                  </div>
                  <div className="flex justify-between border-b border-border/40 pb-1.5">
                    <span className="text-muted-foreground">Category:</span>
                    <strong className="text-foreground">{reqCategory}</strong>
                  </div>
                  {reqType === "product" && reqQuantity && (
                    <div className="flex justify-between border-b border-border/40 pb-1.5">
                      <span className="text-muted-foreground">Quantity:</span>
                      <strong className="text-foreground">{reqQuantity}</strong>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-border/40 pb-1.5">
                    <span className="text-muted-foreground">Location:</span>
                    <strong className="text-foreground">{deliveryLocation || "Surat Business Hub"}</strong>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-muted-foreground">Privacy Protection:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">Buyer details kept anonymous ✓</strong>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="px-6 py-2.5 text-xs sm:text-sm font-bold rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-md transition-all cursor-pointer"
                  >
                    View in Directory
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>

      {/* Terms & Conditions Modal */}
      <RequirementDeclarationModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
        onAccept={() => setAcceptedDeclaration(true)}
      />
    </>
  );
}
