import { useState, useEffect } from "react";
import { 
  User, 
  Phone, 
  Mail, 
  GraduationCap, 
  Briefcase, 
  FileText, 
  CheckCircle2, 
  Upload, 
  Trash2, 
  Send, 
  ShieldCheck, 
  Clock, 
  FileCheck,
  Check,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { addAccountantApplication, AccountantApplicationItem } from "../../lib/business-store";
import { sendCandidateOtp, verifyCandidateOtp, sendCandidateApplicationConfirmationEmail } from "../../lib/email";
import { saveCandidateDocumentSingle, compressImageIfNeeded } from "../../lib/candidate-documents";

interface UploadedFileInfo {
  name: string;
  size: string;
  type: string;
  dataUrl?: string;
}

const PREFERRED_LOCATIONS = [
  "Surat",
  "Bharuch",
  "Ankleshwar",
  "Vadodara",
  "Other"
];

const QUALIFICATIONS = [
  "12th Commerce",
  "B.Com",
  "M.Com",
  "BBA",
  "MBA Finance",
  "CA Inter",
  "CA",
  "Other"
];

const EXPERIENCE_OPTIONS = [
  "Fresher",
  "Less than 1 Year",
  "1–2 Years",
  "2–5 Years",
  "5+ Years"
];

const SOFTWARE_LIST = [
  "Tally Prime",
  "Tally ERP",
  "SAP",
  "Oracle",
  "Zoho Books",
  "Busy",
  "MS Excel",
  "Basic Computer Skills",
  "Other"
];

const EXCEL_LEVELS = [
  { id: "Basic", label: "Basic", desc: "Formulas, Data Entry, SUM/AVERAGE" },
  { id: "Intermediate", label: "Intermediate", desc: "VLOOKUP, HLOOKUP, Pivot Tables, Conditional Formatting" },
  { id: "Advanced", label: "Advanced", desc: "Macros, Power Query, Nested IFs, Financial Modeling" }
];

const ACCOUNTING_SKILLS = [
  "Bookkeeping",
  "GST",
  "TDS",
  "Payroll",
  "Bank Reconciliation",
  "Accounts Payable",
  "Accounts Receivable",
  "Invoice Management",
  "Taxation",
  "Audit Support",
  "Final Accounts",
  "MIS Reporting",
  "Other"
];

const AVAILABILITY_OPTIONS = [
  "Immediately",
  "Within 7 Days",
  "Within 15 Days",
  "Within 30 Days",
  "Other"
];

export function CandidateRegistrationForm() {
  // A. Personal Details
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  
  // Mobile & WhatsApp
  const [mobile, setMobile] = useState("");
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [whatsapp, setWhatsapp] = useState("");

  // Email & Email Verification
  const [email, setEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [isEmailCodeSent, setIsEmailCodeSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isSendingEmailOtp, setIsSendingEmailOtp] = useState(false);
  const [isVerifyingEmailOtp, setIsVerifyingEmailOtp] = useState(false);
  const [emailTimer, setEmailTimer] = useState(0);
  const [emailError, setEmailError] = useState("");

  // Other personal fields
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("Male");
  const [address, setAddress] = useState("");
  const [preferredLocation, setPreferredLocation] = useState("Surat");
  const [customLocation, setCustomLocation] = useState("");

  // B. Education Details
  const [highestQualification, setHighestQualification] = useState("B.Com");
  const [customQualification, setCustomQualification] = useState("");
  const [graduationCourse, setGraduationCourse] = useState("");
  const [universityName, setUniversityName] = useState("");
  const [passingYear, setPassingYear] = useState(new Date().getFullYear().toString());
  const [percentageCgpa, setPercentageCgpa] = useState("");
  const [isCurrentlyStudying, setIsCurrentlyStudying] = useState(false);

  // C. Accounting & Technical Skills
  const [totalExperience, setTotalExperience] = useState("Fresher");
  const [softwareExperience, setSoftwareExperience] = useState<string[]>(["Tally Prime", "MS Excel"]);
  const [customSoftware, setCustomSoftware] = useState("");
  const [excelSkillLevel, setExcelSkillLevel] = useState("Intermediate");
  const [accountingSkills, setAccountingSkills] = useState<string[]>(["GST", "TDS", "Bookkeeping"]);
  const [customSkills, setCustomSkills] = useState("");
  const [hasGstExperience, setHasGstExperience] = useState(false);
  const [gstExperienceYears, setGstExperienceYears] = useState("");
  const [hasTallyExperience, setHasTallyExperience] = useState(true);
  const [tallyExperienceYears, setTallyExperienceYears] = useState("1");

  // D. Work Experience (Only if experienced)
  const isExperienced = totalExperience !== "Fresher";
  const [previousCompany, setPreviousCompany] = useState("");
  const [jobDesignation, setJobDesignation] = useState("");
  const [workDuration, setWorkDuration] = useState("");
  const [previousJobLocation, setPreviousJobLocation] = useState("");
  const [mainResponsibilities, setMainResponsibilities] = useState("");
  const [reasonForLeaving, setReasonForLeaving] = useState("");

  // E. Availability
  const [availability, setAvailability] = useState("Immediately");
  const [customAvailability, setCustomAvailability] = useState("");

  // F. Documents
  const [resumeFile, setResumeFile] = useState<UploadedFileInfo | null>(null);
  const [educationFile, setEducationFile] = useState<UploadedFileInfo | null>(null);
  const [idProofFile, setIdProofFile] = useState<UploadedFileInfo | null>(null);
  const [photoFile, setPhotoFile] = useState<UploadedFileInfo | null>(null);
  const [employmentProofFile, setEmploymentProofFile] = useState<UploadedFileInfo | null>(null);
  const [skillCertFile, setSkillCertFile] = useState<UploadedFileInfo | null>(null);

  // Declaration
  const [declarationConfirmed, setDeclarationConfirmed] = useState(true);

  // Form State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState("");
  const [submittedAppId, setSubmittedAppId] = useState<string | null>(null);

  // Sync WhatsApp when sameAsMobile is checked
  useEffect(() => {
    if (sameAsMobile) {
      setWhatsapp(mobile);
    }
  }, [sameAsMobile, mobile]);

  // Email OTP Timer countdown
  useEffect(() => {
    let interval: any;
    if (emailTimer > 0) {
      interval = setInterval(() => {
        setEmailTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emailTimer]);

  // Email Verification Handlers (Powered by Brevo Account 2 - Secondary Account)
  const handleSendEmailCode = async () => {
    const emailToVerify = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailToVerify || !emailRegex.test(emailToVerify)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address" }));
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
      const fullNameCandidate = `${firstName} ${lastName}`.trim() || "Candidate";
      const res = await sendCandidateOtp({
        data: {
          email: emailToVerify,
          candidateName: fullNameCandidate,
        },
      });

      if (res && res.success) {
        setIsEmailCodeSent(true);
        setEmailTimer(60);
        setEmailError("");
        toast.success("Verification code sent to your email!");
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
      const res = await verifyCandidateOtp({
        data: {
          email: email.trim().toLowerCase(),
          otp: code,
        },
      });

      if (res && res.success) {
        setIsEmailVerified(true);
        setIsEmailCodeSent(false);
        setEmailError("");
        toast.success("Candidate email verified successfully!");
      } else {
        const errorMsg = res?.error || "Invalid verification code. Please check and try again.";
        setEmailError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      const errorMsg = err?.message || "Verification failed.";
      setEmailError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsVerifyingEmailOtp(false);
    }
  };

  // Checkbox togglers
  const toggleSoftware = (item: string) => {
    setSoftwareExperience((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleSkill = (item: string) => {
    setAccountingSkills((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  // File Upload Helper (Max 2 MB restriction)
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (file: UploadedFileInfo | null) => void,
    errorKey: string
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      // Strict 2 MB restriction (2 * 1024 * 1024 bytes)
      if (file.size > 2 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, [errorKey]: "File size exceeds 2MB limit (Maximum allowed: 2 MB)" }));
        toast.error(`"${file.name}" exceeds the 2MB size limit. Please upload a file under 2 MB.`);
        e.target.value = "";
        return;
      }
      try {
        const processed = await compressImageIfNeeded(file);
        setter({
          name: file.name,
          size: processed.size,
          type: processed.type,
          dataUrl: processed.dataUrl,
        });
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy[errorKey];
          return copy;
        });
      } catch (err) {
        console.error("Error reading document file:", err);
        setErrors((prev) => ({ ...prev, [errorKey]: "Failed to read file. Please try another format." }));
      }
    }
  };

  // Validation & Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    // 1. Full Name: Only alphabets & spaces, min 2 chars
    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (!/^[a-zA-Z\s]{2,40}$/.test(firstName.trim())) {
      newErrors.firstName = "First name must contain only letters (min 2 characters)";
    }

    if (middleName.trim() && !/^[a-zA-Z\s]{1,40}$/.test(middleName.trim())) {
      newErrors.middleName = "Middle name must contain only letters";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (!/^[a-zA-Z\s]{2,40}$/.test(lastName.trim())) {
      newErrors.lastName = "Last name must contain only letters (min 2 characters)";
    }

    // 2. Mobile: Exactly 10 digits starting with 6,7,8,9
    if (!mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      newErrors.mobile = "Enter a valid 10-digit mobile number (starts with 6, 7, 8, or 9)";
    }

    // 3. WhatsApp (if different): Exactly 10 digits
    const whatsappNum = sameAsMobile ? mobile : whatsapp;
    if (whatsappNum.trim() && !/^[6-9]\d{9}$/.test(whatsappNum.trim())) {
      newErrors.whatsapp = "Enter a valid 10-digit WhatsApp number (starts with 6, 7, 8, or 9)";
    }

    // 4. Email: Strict regex & verified
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!email.trim()) {
      newErrors.email = "Valid email address is required";
    } else if (!emailRegex.test(email.trim())) {
      newErrors.email = "Enter a valid email address (e.g. name@example.com)";
    } else if (!isEmailVerified) {
      newErrors.email = "Please click 'Verify Email' and enter the OTP code sent to your email";
    }

    // 5. Age: 18 to 70
    const ageNum = parseInt(age, 10);
    if (!age.trim()) {
      newErrors.age = "Age is required";
    } else if (isNaN(ageNum) || ageNum < 18 || ageNum > 70) {
      newErrors.age = "Age must be between 18 and 70";
    }

    // 7. Address: Min 5 chars
    if (!address.trim() || address.trim().length < 5) {
      newErrors.address = "Complete residential address is required (min 5 characters)";
    }

    if (preferredLocation === "Other" && (!customLocation.trim() || customLocation.trim().length < 2)) {
      newErrors.customLocation = "Please specify preferred job location";
    }

    if (highestQualification === "Other" && (!customQualification.trim() || customQualification.trim().length < 2)) {
      newErrors.customQualification = "Please specify highest qualification";
    }

    if (!graduationCourse.trim() || graduationCourse.trim().length < 2) {
      newErrors.graduationCourse = "Graduation course / degree is required (e.g. B.Com)";
    }

    // 12. Passing Year: 1970 to current year + 5
    const yearNum = parseInt(passingYear, 10);
    const currYear = new Date().getFullYear();
    if (!passingYear.trim() || isNaN(yearNum) || yearNum < 1970 || yearNum > currYear + 5) {
      newErrors.passingYear = `Enter a valid 4-digit passing year (1970–${currYear + 5})`;
    }

    // 13. Percentage / CGPA: Only valid numeric range (<= 100)
    if (percentageCgpa.trim()) {
      const score = parseFloat(percentageCgpa);
      if (isNaN(score) || score <= 0 || score > 100) {
        newErrors.percentageCgpa = "Enter a valid percentage (e.g. 75.5) or CGPA (e.g. 8.5)";
      }
    }

    if (hasGstExperience) {
      const gstYears = parseFloat(gstExperienceYears);
      if (!gstExperienceYears.trim() || isNaN(gstYears) || gstYears <= 0 || gstYears > 50) {
        newErrors.gstExperienceYears = "Specify valid GST experience in years (e.g. 2 or 1.5)";
      }
    }

    if (hasTallyExperience) {
      const tallyYears = parseFloat(tallyExperienceYears);
      if (!tallyExperienceYears.trim() || isNaN(tallyYears) || tallyYears <= 0 || tallyYears > 50) {
        newErrors.tallyExperienceYears = "Specify valid Tally experience in years (e.g. 2 or 1.5)";
      }
    }

    if (isExperienced && (!previousCompany.trim() || previousCompany.trim().length < 2)) {
      newErrors.previousCompany = "Company name is required for experienced candidates (min 2 characters)";
    }

    if (availability === "Other" && !customAvailability.trim()) {
      newErrors.customAvailability = "Please specify joining availability";
    }

    // Documents validation
    if (!resumeFile) newErrors.resumeFile = "Resume / CV is mandatory";
    if (!educationFile) newErrors.educationFile = "Highest education certificate is mandatory";
    if (!idProofFile) newErrors.idProofFile = "Identity proof (Aadhaar/PAN) is mandatory";
    if (!photoFile) newErrors.photoFile = "Passport photograph is mandatory";

    if (!declarationConfirmed) {
      newErrors.declaration = "You must accept the declaration to submit";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstKey = Object.keys(newErrors)[0];
      const element = document.getElementById(`field-${firstKey}`);
      if (element) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    try {
      const generatedId = `ACC-${Date.now().toString().slice(-6)}`;
      setUploadStatusText("Preparing and uploading documents...");

      // 1. Gather all attached documents to persist to PostgreSQL candidate_documents table
      const attachedDocs: Array<{ docKey: string; file: UploadedFileInfo }> = [];
      if (resumeFile?.dataUrl) attachedDocs.push({ docKey: "resumeFile", file: resumeFile });
      if (educationFile?.dataUrl) attachedDocs.push({ docKey: "educationFile", file: educationFile });
      if (idProofFile?.dataUrl) attachedDocs.push({ docKey: "idProofFile", file: idProofFile });
      if (photoFile?.dataUrl) attachedDocs.push({ docKey: "photoFile", file: photoFile });
      if (employmentProofFile?.dataUrl) attachedDocs.push({ docKey: "employmentProofFile", file: employmentProofFile });
      if (skillCertFile?.dataUrl) attachedDocs.push({ docKey: "skillCertFile", file: skillCertFile });

      // Cache attached documents in localStorage for instant access
      try {
        const localDocKey = `candidate_docs_${generatedId}`;
        const localMap: Record<string, any> = {};
        attachedDocs.forEach((d) => {
          localMap[d.docKey] = {
            docKey: d.docKey,
            fileName: d.file.name,
            fileType: d.file.type,
            fileSize: d.file.size,
            dataUrl: d.file.dataUrl,
            createdAt: Date.now(),
          };
        });
        localStorage.setItem(localDocKey, JSON.stringify(localMap));
      } catch (cacheErr) {
        // Quota safety, ignore
      }

      // 2. Upload documents individually to PostgreSQL database (ensures Vercel 4.5MB limit is never exceeded)
      for (let i = 0; i < attachedDocs.length; i++) {
        const item = attachedDocs[i];
        setUploadStatusText(`Saving document (${i + 1}/${attachedDocs.length})...`);
        try {
          await saveCandidateDocumentSingle({
            data: {
              candidateId: generatedId,
              docKey: item.docKey,
              fileName: item.file.name,
              fileType: item.file.type || "application/octet-stream",
              fileSize: item.file.size,
              dataUrl: item.file.dataUrl!,
            },
          });
        } catch (uploadErr) {
          console.error(`Failed to save document ${item.docKey}:`, uploadErr);
        }
      }

      setUploadStatusText("Finalizing candidate registration...");

      const payload = {
        id: generatedId,
        firstName,
        middleName,
        lastName,
        fullName: `${firstName} ${middleName ? middleName + " " : ""}${lastName}`.trim(),
        mobile,
        whatsapp: sameAsMobile ? mobile : whatsapp,
        email,
        isEmailVerified,
        age: parseInt(age, 10),
        gender,
        address,
        preferredLocation: preferredLocation === "Other" ? customLocation : preferredLocation,
        highestQualification: highestQualification === "Other" ? customQualification : highestQualification,
        graduationCourse,
        universityName,
        passingYear,
        percentageCgpa,
        isCurrentlyStudying,
        totalExperience,
        softwareExperience: softwareExperience.includes("Other") && customSoftware 
          ? [...softwareExperience.filter(s => s !== "Other"), customSoftware]
          : softwareExperience,
        excelSkillLevel,
        accountingSkills: accountingSkills.includes("Other") && customSkills
          ? [...accountingSkills.filter(s => s !== "Other"), customSkills]
          : accountingSkills,
        hasGstExperience,
        gstExperienceYears,
        hasTallyExperience,
        tallyExperienceYears,
        previousCompany,
        jobDesignation,
        workDuration,
        previousJobLocation,
        mainResponsibilities,
        reasonForLeaving,
        availability: availability === "Other" ? customAvailability : availability,
        resumeFile: resumeFile ? { name: resumeFile.name, size: resumeFile.size, type: resumeFile.type, hasData: true } : undefined,
        resumeName: resumeFile?.name,
        educationFile: educationFile ? { name: educationFile.name, size: educationFile.size, type: educationFile.type, hasData: true } : undefined,
        educationFileName: educationFile?.name,
        idProofFile: idProofFile ? { name: idProofFile.name, size: idProofFile.size, type: idProofFile.type, hasData: true } : undefined,
        idProofFileName: idProofFile?.name,
        photoFile: photoFile ? { name: photoFile.name, size: photoFile.size, type: photoFile.type, hasData: true } : undefined,
        photoFileName: photoFile?.name,
        employmentProofFile: employmentProofFile ? { name: employmentProofFile.name, size: employmentProofFile.size, type: employmentProofFile.type, hasData: true } : undefined,
        employmentProofFileName: employmentProofFile?.name,
        skillCertFile: skillCertFile ? { name: skillCertFile.name, size: skillCertFile.size, type: skillCertFile.type, hasData: true } : undefined,
        skillCertFileName: skillCertFile?.name,
        declarationConfirmed: true,
        status: "pending",
        createdAt: Date.now()
      };

      addAccountantApplication(payload as AccountantApplicationItem);

      // Dispatch automated application confirmation email to candidate via Brevo Account 2
      try {
        await sendCandidateApplicationConfirmationEmail({
          data: {
            email: email.trim().toLowerCase(),
            fullName: payload.fullName,
            applicationId: generatedId,
            mobile: mobile.trim(),
            qualification: highestQualification === "Other" ? customQualification : highestQualification,
            preferredLocation: preferredLocation === "Other" ? customLocation : preferredLocation,
            totalExperience,
          },
        });
      } catch (mailErr) {
        console.warn("Could not dispatch confirmation email:", mailErr);
      }

      await new Promise((resolve) => setTimeout(resolve, 800));
      setSubmittedAppId(generatedId);
    } catch (err) {
      console.error("Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedAppId) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center sm:p-12 animate-in fade-in">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-black text-foreground sm:text-3xl">
          Registration Submitted Successfully!
        </h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-lg mx-auto">
          Your candidate profile has been registered in the Surat Accounting Talent Portal. Our team and registered companies will review your application.
        </p>
        
        <div className="my-6 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground shadow-sm">
          <span>Application Reference ID:</span>
          <span className="font-mono text-base font-bold text-primary">{submittedAppId}</span>
        </div>

        <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSubmittedAppId(null);
              setFirstName("");
              setMiddleName("");
              setLastName("");
              setMobile("");
              setEmail("");
              setIsEmailVerified(false);
              setResumeFile(null);
              setEducationFile(null);
              setIdProofFile(null);
              setPhotoFile(null);
            }}
            className="w-full sm:w-auto rounded-lg bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground shadow transition hover:opacity-90"
          >
            Submit Another Application
          </button>
          
          <a
            href="https://wa.me/919601574966?text=Hello%20Surat%20Support,%20I%20have%20submitted%20my%20Accountant%20Job%20Registration."
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-6 py-2.5 text-sm font-bold text-foreground transition hover:bg-secondary"
          >
            WhatsApp Support Hotline
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* SECTION A: Personal Details */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <User className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            A. Personal Details (Compulsory)
          </h3>
        </div>

        {/* 1. Full Name */}
        <div id="field-firstName" className="space-y-1.5">
          <label className="block text-xs font-bold text-foreground">
            1. Full Name <span className="text-destructive">*</span>
          </label>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <input
                type="text"
                maxLength={40}
                placeholder="First Name *"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value.replace(/[^a-zA-Z\s]/g, "").slice(0, 40))}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.firstName ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.firstName && <p className="text-[11px] text-destructive mt-1">{errors.firstName}</p>}
            </div>

            <div>
              <input
                type="text"
                maxLength={40}
                placeholder="Middle Name"
                value={middleName}
                onChange={(e) => setMiddleName(e.target.value.replace(/[^a-zA-Z\s]/g, "").slice(0, 40))}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>

            <div>
              <input
                type="text"
                maxLength={40}
                placeholder="Last Name *"
                value={lastName}
                onChange={(e) => setLastName(e.target.value.replace(/[^a-zA-Z\s]/g, "").slice(0, 40))}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.lastName ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.lastName && <p className="text-[11px] text-destructive mt-1">{errors.lastName}</p>}
            </div>
          </div>
        </div>

        {/* 2. Mobile Number & 3. WhatsApp Number */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* 2. Mobile Number */}
          <div id="field-mobile" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              2. Mobile Number <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className={`w-full rounded-lg border bg-secondary/30 pl-10 pr-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.mobile ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
            </div>
            {errors.mobile && <p className="text-[11px] text-destructive">{errors.mobile}</p>}
          </div>

          {/* 3. WhatsApp Number */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-foreground">
                3. WhatsApp Number
              </label>
              <button
                type="button"
                onClick={() => setSameAsMobile(!sameAsMobile)}
                className={`text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                  sameAsMobile ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded border ${
                  sameAsMobile ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"
                }`}>
                  {sameAsMobile && <Check className="h-2.5 w-2.5" />}
                </span>
                Same as Mobile Number
              </button>
            </div>

            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit WhatsApp number"
              value={sameAsMobile ? mobile : whatsapp}
              disabled={sameAsMobile}
              onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={`w-full rounded-lg border border-border px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                sameAsMobile ? "bg-muted text-muted-foreground cursor-not-allowed" : "bg-secondary/30 focus:border-primary"
              }`}
            />
          </div>
        </div>

        {/* 4. Email ID with Verification */}
        <div id="field-email" className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-foreground">
              4. Email ID (with Verification) <span className="text-destructive">*</span>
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
                placeholder="your.email@example.com"
                value={email}
                disabled={isEmailVerified}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (isEmailCodeSent) setIsEmailCodeSent(false);
                }}
                className={`w-full rounded-lg border bg-secondary/30 pl-10 pr-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.email ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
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
          {errors.email && <p className="text-[11px] text-destructive">{errors.email}</p>}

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

        {/* 5. Age + 6. Gender */}
        <div className="grid gap-4 sm:grid-cols-2">
          {/* 5. Age */}
          <div id="field-age" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              5. Age <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              placeholder="e.g. 24"
              value={age}
              onChange={(e) => setAge(e.target.value.replace(/\D/g, "").slice(0, 2))}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.age ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.age && <p className="text-[11px] text-destructive">{errors.age}</p>}
          </div>

          {/* 6. Gender */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              6. Gender
            </label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>
        </div>

        {/* 7. Address */}
        <div id="field-address" className="space-y-1.5">
          <label className="block text-xs font-bold text-foreground">
            7. Residential Address <span className="text-destructive">*</span>
          </label>
          <textarea
            rows={2}
            placeholder="House / Flat No, Society, Area, City, Pin Code"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors resize-none ${
              errors.address ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
            }`}
          />
          {errors.address && <p className="text-[11px] text-destructive">{errors.address}</p>}
        </div>

        {/* 8. Preferred Job Location */}
        <div id="field-customLocation" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            8. Preferred Job Location <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {PREFERRED_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setPreferredLocation(loc)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  preferredLocation === loc
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          {preferredLocation === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify your preferred job location *"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                  errors.customLocation ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                }`}
              />
              {errors.customLocation && (
                <p className="text-[11px] text-destructive mt-1">{errors.customLocation}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* SECTION B: Education Details */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <GraduationCap className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            B. Education Details (Compulsory)
          </h3>
        </div>

        {/* 9. Highest Qualification */}
        <div id="field-customQualification" className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            9. Highest Qualification <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {QUALIFICATIONS.map((qual) => (
              <button
                key={qual}
                type="button"
                onClick={() => setHighestQualification(qual)}
                className={`rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  highestQualification === qual
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {qual}
              </button>
            ))}
          </div>

          {highestQualification === "Other" && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify highest qualification *"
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

        {/* 10. Graduation Course + 11. University */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div id="field-graduationCourse" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              10. Graduation Course / Degree <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. B.Com (Advanced Accounting & Auditing)"
              value={graduationCourse}
              onChange={(e) => setGraduationCourse(e.target.value)}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.graduationCourse ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.graduationCourse && (
              <p className="text-[11px] text-destructive">{errors.graduationCourse}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              11. University / College Name
            </label>
            <input
              type="text"
              placeholder="e.g. VNSGU / MSU Baroda / Narmada College"
              value={universityName}
              onChange={(e) => setUniversityName(e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
            />
          </div>
        </div>

        {/* 12. Passing Year + 13. Percentage/CGPA + 14. Currently Studying */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div id="field-passingYear" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              12. Passing Year <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="e.g. 2024"
              value={passingYear}
              onChange={(e) => setPassingYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.passingYear ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.passingYear && <p className="text-[11px] text-destructive">{errors.passingYear}</p>}
          </div>

          <div id="field-percentageCgpa" className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              13. Percentage / CGPA
            </label>
            <input
              type="text"
              inputMode="decimal"
              maxLength={5}
              placeholder="e.g. 74.5 or 8.5"
              value={percentageCgpa}
              onChange={(e) => {
                const clean = e.target.value.replace(/[^0-9.]/g, "");
                const parts = clean.split(".");
                const formatted = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : clean;
                setPercentageCgpa(formatted.slice(0, 5));
              }}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.percentageCgpa ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.percentageCgpa && <p className="text-[11px] text-destructive">{errors.percentageCgpa}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-foreground">
              14. Currently Studying?
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsCurrentlyStudying(false)}
                className={`flex-1 rounded-lg border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  !isCurrentlyStudying
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                No
              </button>
              <button
                type="button"
                onClick={() => setIsCurrentlyStudying(true)}
                className={`flex-1 rounded-lg border py-2.5 text-xs font-bold transition-all cursor-pointer ${
                  isCurrentlyStudying
                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                Yes (Pursuing)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION C: Skills & Experience */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Briefcase className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            C. Accounting & Technical Skills
          </h3>
        </div>

        {/* 15. Total Accounting Experience */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            15. Total Accounting Experience <span className="text-destructive">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {EXPERIENCE_OPTIONS.map((exp) => (
              <button
                key={exp}
                type="button"
                onClick={() => setTotalExperience(exp)}
                className={`rounded-lg border p-2.5 text-xs font-bold text-center transition-all cursor-pointer ${
                  totalExperience === exp
                    ? "border-primary bg-primary text-primary-foreground shadow-sm ring-2 ring-primary/20"
                    : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
                }`}
              >
                {exp}
              </button>
            ))}
          </div>
        </div>

        {/* 16. Accounting Software Experience */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            16. Accounting Software Experience (Select all that apply) <span className="text-destructive">*</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {SOFTWARE_LIST.map((sw) => {
              const isSelected = softwareExperience.includes(sw);
              return (
                <button
                  key={sw}
                  type="button"
                  onClick={() => toggleSoftware(sw)}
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
                  <span>{sw}</span>
                </button>
              );
            })}
          </div>

          {softwareExperience.includes("Other") && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify other software names..."
                value={customSoftware}
                onChange={(e) => setCustomSoftware(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
          )}
        </div>

        {/* 17. Excel Skill Level */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            17. MS Excel Skill Level <span className="text-destructive">*</span>
          </label>
          <div className="grid gap-2 sm:grid-cols-3">
            {EXCEL_LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                onClick={() => setExcelSkillLevel(lvl.id)}
                className={`rounded-lg border p-3 text-left transition-all cursor-pointer ${
                  excelSkillLevel === lvl.id
                    ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">{lvl.label}</span>
                  {excelSkillLevel === lvl.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                </div>
                <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{lvl.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 18. Accounting Skills */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-foreground">
            18. Core Accounting Skills (Select all that apply) <span className="text-destructive">*</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {ACCOUNTING_SKILLS.map((skill) => {
              const isSelected = accountingSkills.includes(skill);
              return (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground font-bold shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {isSelected && <Check className="h-3 w-3" />}
                  <span>{skill}</span>
                </button>
              );
            })}
          </div>

          {accountingSkills.includes("Other") && (
            <div className="pt-1">
              <input
                type="text"
                placeholder="Specify other skills..."
                value={customSkills}
                onChange={(e) => setCustomSkills(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
          )}
        </div>

        {/* 19. GST Experience & 20. Tally Experience */}
        <div className="grid gap-4 sm:grid-cols-2 pt-2">
          {/* GST Experience */}
          <div id="field-gstExperienceYears" className="rounded-xl border border-border bg-secondary/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">19. GST Practical Experience</label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setHasGstExperience(false)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    !hasGstExperience ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"
                  }`}
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={() => setHasGstExperience(true)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    hasGstExperience ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"
                  }`}
                >
                  Yes
                </button>
              </div>
            </div>

            {hasGstExperience && (
              <div>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={4}
                  placeholder="How many years of GST experience? (e.g. 2 or 1.5) *"
                  value={gstExperienceYears}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9.]/g, "");
                    const parts = clean.split(".");
                    const formatted = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : clean;
                    setGstExperienceYears(formatted.slice(0, 4));
                  }}
                  className={`w-full rounded-lg border bg-card px-3 py-1.5 text-xs text-foreground outline-none ${
                    errors.gstExperienceYears ? "border-destructive" : "border-border focus:border-primary"
                  }`}
                />
                {errors.gstExperienceYears && (
                  <p className="text-[11px] text-destructive mt-1">{errors.gstExperienceYears}</p>
                )}
              </div>
            )}
          </div>

          {/* Tally Experience */}
          <div id="field-tallyExperienceYears" className="rounded-xl border border-border bg-secondary/10 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground">20. Tally Experience</label>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setHasTallyExperience(false)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    !hasTallyExperience ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"
                  }`}
                >
                  No
                </button>
                <button
                  type="button"
                  onClick={() => setHasTallyExperience(true)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    hasTallyExperience ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground"
                  }`}
                >
                  Yes
                </button>
              </div>
            </div>

            {hasTallyExperience && (
              <div>
                <input
                  type="text"
                  inputMode="decimal"
                  maxLength={4}
                  placeholder="How many years in Tally? (e.g. 2 or 1.5) *"
                  value={tallyExperienceYears}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9.]/g, "");
                    const parts = clean.split(".");
                    const formatted = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : clean;
                    setTallyExperienceYears(formatted.slice(0, 4));
                  }}
                  className={`w-full rounded-lg border bg-card px-3 py-1.5 text-xs text-foreground outline-none ${
                    errors.tallyExperienceYears ? "border-destructive" : "border-border focus:border-primary"
                  }`}
                />
                {errors.tallyExperienceYears && (
                  <p className="text-[11px] text-destructive mt-1">{errors.tallyExperienceYears}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION D: Work Experience (Conditional - Only if Experienced) */}
      <div className={`space-y-4 pt-4 border-t border-border transition-opacity ${
        !isExperienced ? "opacity-50 pointer-events-none" : "opacity-100"
      }`}>
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h3 className="text-base font-bold text-foreground">
              D. Previous Work Experience
            </h3>
          </div>
          {!isExperienced && (
            <span className="text-[11px] font-semibold text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-md">
              (Disabled — Selected Fresher)
            </span>
          )}
        </div>

        {isExperienced && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div id="field-previousCompany" className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground">
                  21. Current / Previous Company Name <span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. ABC Petrochemicals Pvt Ltd"
                  value={previousCompany}
                  onChange={(e) => setPreviousCompany(e.target.value)}
                  className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                    errors.previousCompany ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
                  }`}
                />
                {errors.previousCompany && (
                  <p className="text-[11px] text-destructive">{errors.previousCompany}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground">
                  22. Job Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Junior Accountant / Accounts Executive"
                  value={jobDesignation}
                  onChange={(e) => setJobDesignation(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground">
                  23. Work Duration
                </label>
                <input
                  type="text"
                  placeholder="e.g. 1 Year 8 Months (Jan 2023 - Sep 2024)"
                  value={workDuration}
                  onChange={(e) => setWorkDuration(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-foreground">
                  24. Previous Job Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. Surat Business Hub / Bharuch"
                  value={previousJobLocation}
                  onChange={(e) => setPreviousJobLocation(e.target.value)}
                  className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                25. Main Responsibilities
              </label>
              <textarea
                rows={2}
                placeholder="Briefly describe key duties (e.g. GST return filing, bank reconciliation, vendor billing)..."
                value={mainResponsibilities}
                onChange={(e) => setMainResponsibilities(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-foreground">
                26. Reason for Leaving Previous Job <span className="text-muted-foreground font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Career growth / relocated to Surat / contract ended"
                value={reasonForLeaving}
                onChange={(e) => setReasonForLeaving(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>
        )}
      </div>

      {/* SECTION E: Availability to Join */}
      <div id="field-customAvailability" className="space-y-3 pt-4 border-t border-border">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Clock className="h-5 w-5 text-primary" />
          <h3 className="text-base font-bold text-foreground">
            E. Availability to Join <span className="text-destructive">*</span>
          </h3>
        </div>

        <div className="flex flex-wrap gap-2">
          {AVAILABILITY_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setAvailability(opt)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                availability === opt
                  ? "border-primary bg-primary text-primary-foreground shadow-sm"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-foreground"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        {availability === "Other" && (
          <div className="pt-1">
            <input
              type="text"
              placeholder="Specify when you can join *"
              value={customAvailability}
              onChange={(e) => setCustomAvailability(e.target.value)}
              className={`w-full rounded-lg border bg-secondary/30 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors ${
                errors.customAvailability ? "border-destructive focus:border-destructive" : "border-border focus:border-primary"
              }`}
            />
            {errors.customAvailability && (
              <p className="text-[11px] text-destructive mt-1">{errors.customAvailability}</p>
            )}
          </div>
        )}
      </div>

      {/* SECTION F: Documents Upload */}
      <div className="space-y-4 pt-4 border-t border-border">
        <div className="flex items-center justify-between pb-2 border-b border-border">
          <div className="flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" />
            <h3 className="text-base font-bold text-foreground">
              F. Document Uploads
            </h3>
          </div>
          <span className="text-[11px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">PDF / JPG / PNG / DOCX (Max 2 MB per file)</span>
        </div>

        {/* Mandatory Documents Grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          {/* 1. Resume / CV */}
          <div id="field-resumeFile" className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-primary" />
                1. Resume / CV <span className="text-destructive">*</span>
              </label>
              <span className="text-[10px] font-bold text-destructive uppercase">Mandatory</span>
            </div>

            {resumeFile ? (
              <div className="flex items-center justify-between rounded-lg bg-primary/10 p-2.5 text-xs">
                <div className="truncate mr-2">
                  <p className="font-bold text-primary truncate">{resumeFile.name}</p>
                  <p className="text-[10px] text-muted-foreground">{resumeFile.size}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setResumeFile(null)}
                  className="text-destructive hover:opacity-80 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/20 p-4 text-center cursor-pointer hover:border-primary transition">
                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                <span className="text-xs font-semibold text-foreground">Click to upload Resume (PDF)</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">PDF or DOCX format (Max 2 MB)</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, setResumeFile, "resumeFile")}
                />
              </label>
            )}
            {errors.resumeFile && <p className="text-[11px] text-destructive">{errors.resumeFile}</p>}
          </div>

          {/* 2. Educational Certificate / Marksheet */}
          <div id="field-educationFile" className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-primary" />
                2. Highest Marksheet / Degree <span className="text-destructive">*</span>
              </label>
              <span className="text-[10px] font-bold text-destructive uppercase">Mandatory</span>
            </div>

            {educationFile ? (
              <div className="flex items-center justify-between rounded-lg bg-primary/10 p-2.5 text-xs">
                <div className="truncate mr-2">
                  <p className="font-bold text-primary truncate">{educationFile.name}</p>
                  <p className="text-[10px] text-muted-foreground">{educationFile.size}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEducationFile(null)}
                  className="text-destructive hover:opacity-80 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/20 p-4 text-center cursor-pointer hover:border-primary transition">
                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                <span className="text-xs font-semibold text-foreground">Upload Marksheet / Degree</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">PDF, JPG or PNG (Max 2 MB)</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, setEducationFile, "educationFile")}
                />
              </label>
            )}
            {errors.educationFile && <p className="text-[11px] text-destructive">{errors.educationFile}</p>}
          </div>

          {/* 3. Identity Proof */}
          <div id="field-idProofFile" className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" />
                3. Identity Proof (Aadhaar / PAN) <span className="text-destructive">*</span>
              </label>
              <span className="text-[10px] font-bold text-destructive uppercase">Mandatory</span>
            </div>

            {idProofFile ? (
              <div className="flex items-center justify-between rounded-lg bg-primary/10 p-2.5 text-xs">
                <div className="truncate mr-2">
                  <p className="font-bold text-primary truncate">{idProofFile.name}</p>
                  <p className="text-[10px] text-muted-foreground">{idProofFile.size}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIdProofFile(null)}
                  className="text-destructive hover:opacity-80 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/20 p-4 text-center cursor-pointer hover:border-primary transition">
                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                <span className="text-xs font-semibold text-foreground">Upload Aadhaar / PAN / ID</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">Stored securely for verification (Max 2 MB)</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, setIdProofFile, "idProofFile")}
                />
              </label>
            )}
            {errors.idProofFile && <p className="text-[11px] text-destructive">{errors.idProofFile}</p>}
          </div>

          {/* 4. Passport Photograph */}
          <div id="field-photoFile" className="rounded-xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <User className="h-4 w-4 text-primary" />
                4. Passport Photograph <span className="text-destructive">*</span>
              </label>
              <span className="text-[10px] font-bold text-destructive uppercase">Mandatory</span>
            </div>

            {photoFile ? (
              <div className="flex items-center justify-between rounded-lg bg-primary/10 p-2.5 text-xs">
                <div className="flex items-center gap-2 truncate mr-2">
                  {photoFile.dataUrl && (
                    <img src={photoFile.dataUrl} alt="Photo" className="h-8 w-8 rounded-full object-cover shrink-0" />
                  )}
                  <div className="truncate">
                    <p className="font-bold text-primary truncate">{photoFile.name}</p>
                    <p className="text-[10px] text-muted-foreground">{photoFile.size}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPhotoFile(null)}
                  className="text-destructive hover:opacity-80 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-secondary/20 p-4 text-center cursor-pointer hover:border-primary transition">
                <Upload className="h-5 w-5 text-muted-foreground mb-1" />
                <span className="text-xs font-semibold text-foreground">Upload Passport Photo</span>
                <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">JPG or PNG format (Max 2 MB)</span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, setPhotoFile, "photoFile")}
                />
              </label>
            )}
            {errors.photoFile && <p className="text-[11px] text-destructive">{errors.photoFile}</p>}
          </div>
        </div>

        {/* Optional Documents */}
        <div className="space-y-3 pt-2">
          <p className="text-xs font-semibold text-muted-foreground">
            Optional / Supporting Documents:
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {/* 5. Previous Employment Proof (if experienced) */}
            {isExperienced && (
              <div className="rounded-xl border border-border bg-secondary/10 p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-foreground">5. Previous Employment Proof</label>
                  <span className="text-[10px] font-semibold text-muted-foreground uppercase">Optional</span>
                </div>
                <p className="text-[11px] text-muted-foreground leading-tight">
                  Experience letter, relieving letter, or last 3 months salary slip (Max 2 MB).
                </p>
                {employmentProofFile ? (
                  <div className="flex items-center justify-between rounded-lg bg-card p-2 text-xs">
                    <p className="font-medium text-foreground truncate mr-2">{employmentProofFile.name}</p>
                    <button type="button" onClick={() => setEmploymentProofFile(null)} className="text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center rounded-lg border border-dashed border-border bg-card p-2 text-xs font-semibold text-foreground cursor-pointer hover:border-primary transition">
                    <Upload className="h-3.5 w-3.5 mr-1.5 text-primary" /> Upload Experience Document (Max 2 MB)
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, setEmploymentProofFile, "employmentProofFile")}
                    />
                  </label>
                )}
              </div>
            )}

            {/* 6. Skill Certificates */}
            <div className="rounded-xl border border-border bg-secondary/10 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-foreground">6. Skill / Course Certificate</label>
                <span className="text-[10px] font-semibold text-muted-foreground uppercase">Optional</span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-tight">
                Tally Prime, GST, Advanced Excel, or any accounting certificate (Max 2 MB).
              </p>
              {skillCertFile ? (
                <div className="flex items-center justify-between rounded-lg bg-card p-2 text-xs">
                  <p className="font-medium text-foreground truncate mr-2">{skillCertFile.name}</p>
                  <button type="button" onClick={() => setSkillCertFile(null)} className="text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center rounded-lg border border-dashed border-border bg-card p-2 text-xs font-semibold text-foreground cursor-pointer hover:border-primary transition">
                  <Upload className="h-3.5 w-3.5 mr-1.5 text-primary" /> Upload Skill Certificate (Max 2 MB)
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, setSkillCertFile, "skillCertFile")}
                  />
                </label>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Mandatory Declaration Checkbox */}
      <div id="field-declaration" className="rounded-xl border border-border bg-secondary/20 p-4 space-y-2">
        <label className="flex items-start gap-3 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={declarationConfirmed}
            onChange={(e) => setDeclarationConfirmed(e.target.checked)}
            className="mt-1 h-4 w-4 rounded border-border text-primary focus:ring-primary"
          />
          <span className="text-xs font-medium text-foreground leading-relaxed">
            I confirm that the information and documents submitted by me are true and accurate. I authorize the platform to share my professional profile with registered employers in Surat Business Hub for employment purposes. <span className="text-destructive">*</span>
          </span>
        </label>
        {errors.declaration && <p className="text-[11px] text-destructive pl-7">{errors.declaration}</p>}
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
              <span>{uploadStatusText || "Submitting Application..."}</span>
            </>
          ) : (
            <>
              <Send className="h-5 w-5" />
              <span>Submit Accountant Application</span>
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
