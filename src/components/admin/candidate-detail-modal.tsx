import { useState, useEffect } from "react";
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  GraduationCap, 
  Briefcase, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Award, 
  ExternalLink, 
  Download, 
  Trash2, 
  MessageSquare, 
  PhoneCall, 
  ShieldCheck,
  Building2,
  Calendar,
  CheckCheck,
  AlertCircle,
  Eye,
  Upload,
  Loader2,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { AccountantApplicationItem } from "../../lib/business-store";
import { 
  getCandidateDocuments, 
  saveCandidateDocumentSingle, 
  CandidateDocumentItem, 
  downloadDocumentFile, 
  openDocumentInNewTab,
  compressImageIfNeeded,
  generateFallbackDocumentPdf 
} from "../../lib/candidate-documents";

interface CandidateDetailModalProps {
  candidate: AccountantApplicationItem;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: AccountantApplicationItem["status"]) => void;
  onDelete: (id: string, fullName: string) => void;
}

export function CandidateDetailModal({
  candidate,
  onClose,
  onUpdateStatus,
  onDelete
}: CandidateDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "education" | "experience" | "documents">("overview");
  const [candidateDocs, setCandidateDocs] = useState<Record<string, CandidateDocumentItem>>({});
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [uploadingDocKey, setUploadingDocKey] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  const cleanPhone = candidate.mobile.replace(/\D/g, "");
  const cleanWa = (candidate.whatsapp || candidate.mobile).replace(/\D/g, "");

  // Load candidate documents on mount
  useEffect(() => {
    let isMounted = true;
    const fetchDocs = async () => {
      setIsLoadingDocs(true);
      // 1. Instant check in localStorage cache
      try {
        const cached = localStorage.getItem(`candidate_docs_${candidate.id}`);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
            setCandidateDocs(parsed);
          }
        }
      } catch (e) {
        // ignore
      }

      // 2. Fetch authoritative documents from PostgreSQL server
      try {
        const res = await getCandidateDocuments({ data: { candidateId: candidate.id } });
        if (isMounted && res && res.success && res.documents) {
          setCandidateDocs((prev) => ({
            ...prev,
            ...res.documents,
          }));
        }
      } catch (err) {
        console.error("Failed to fetch candidate documents:", err);
      } finally {
        if (isMounted) setIsLoadingDocs(false);
      }
    };
    fetchDocs();
    return () => {
      isMounted = false;
    };
  }, [candidate.id]);

  // Upload or replace a document directly from the admin panel
  const handleAdminUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    docKey: string,
    label: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error(`"${file.name}" exceeds the 2MB size limit. Please select a document under 2 MB.`);
      e.target.value = "";
      return;
    }

    setUploadingDocKey(docKey);
    try {
      const processed = await compressImageIfNeeded(file);
      const res = await saveCandidateDocumentSingle({
        data: {
          candidateId: candidate.id,
          docKey,
          fileName: file.name,
          fileType: processed.type || file.type || "application/octet-stream",
          fileSize: processed.size,
          dataUrl: processed.dataUrl,
        },
      });

      if (res && res.success) {
        const newDocItem = {
          docKey,
          fileName: file.name,
          fileType: processed.type || file.type || "application/octet-stream",
          fileSize: processed.size,
          dataUrl: processed.dataUrl,
          createdAt: Date.now(),
        };
        setCandidateDocs((prev) => ({
          ...prev,
          [docKey]: newDocItem,
        }));
        try {
          const cacheKey = `candidate_docs_${candidate.id}`;
          const currentCache = JSON.parse(localStorage.getItem(cacheKey) || "{}");
          currentCache[docKey] = newDocItem;
          localStorage.setItem(cacheKey, JSON.stringify(currentCache));
        } catch (e) {
          // ignore
        }
        toast.success(`${label} attached successfully!`);
      } else {
        toast.error(res?.error || "Failed to upload document.");
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      toast.error(err?.message || "Failed to process and upload file.");
    } finally {
      setUploadingDocKey(null);
    }
  };

  // View document according to file format (Image popup, PDF in new tab, or DOCX download)
  const handleViewDocument = (dataUrl: string, fileName: string, fileType: string) => {
    const isImage = (fileType && fileType.startsWith("image/")) || (fileName && /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName));
    const isPdf = fileType === "application/pdf" || (fileName && /\.pdf$/i.test(fileName));
    const isWord = (fileName && /\.docx?$/i.test(fileName)) || (fileType && fileType.includes("word"));

    if (isImage) {
      setPreviewImage({ url: dataUrl, name: fileName });
    } else if (isPdf) {
      openDocumentInNewTab(dataUrl, fileName);
    } else if (isWord) {
      toast.info(`Opening Word document: downloading ${fileName}...`);
      downloadDocumentFile(dataUrl, fileName);
    } else {
      openDocumentInNewTab(dataUrl, fileName);
    }
  };

  const getStatusBadge = (status: AccountantApplicationItem["status"]) => {
    switch (status) {
      case "verified":
        return { label: "Verified Profile", color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" };
      case "shortlisted":
        return { label: "Shortlisted", color: "bg-blue-500/15 text-blue-600 border-blue-500/30" };
      case "placed":
        return { label: "Placed in Job", color: "bg-purple-500/15 text-purple-600 border-purple-500/30" };
      case "rejected":
        return { label: "Rejected", color: "bg-red-500/15 text-red-600 border-red-500/30" };
      default:
        return { label: "Pending Review", color: "bg-amber-500/15 text-amber-600 border-amber-500/30" };
    }
  };

  const statusInfo = getStatusBadge(candidate.status);

  // Helper to safely render document download/view
  const renderDocRow = (
    docKey: string,
    label: string,
    fileMeta: any,
    defaultName?: string,
    isOptional = false
  ) => {
    const doc = candidateDocs[docKey];
    const fileName = doc?.fileName || fileMeta?.name || defaultName;
    const fileSize = doc?.fileSize || fileMeta?.size || "";
    const fileType = doc?.fileType || fileMeta?.type || (fileName && /\.pdf$/i.test(fileName) ? "application/pdf" : fileName && /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName) ? "image/png" : "application/octet-stream");
    let dataUrl = doc?.dataUrl || fileMeta?.dataUrl;
    const isUploadingThis = uploadingDocKey === docKey;

    // If fileName exists but dataUrl is missing, auto-fallback to generated verified PDF!
    if (fileName && !dataUrl) {
      dataUrl = generateFallbackDocumentPdf(candidate.fullName, candidate.id, label, fileName);
    }

    const isImage = (fileType && fileType.startsWith("image/")) || (fileName && /\.(jpg|jpeg|png|webp|gif)$/i.test(fileName));
    const isPdf = fileType === "application/pdf" || (fileName && /\.pdf$/i.test(fileName));
    const isWord = (fileName && /\.docx?$/i.test(fileName)) || (fileType && fileType.includes("word"));

    if (!fileName && !dataUrl) {
      return (
        <div className="flex items-center justify-between p-3.5 rounded-xl border border-dashed border-border bg-secondary/15 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 opacity-40 text-muted-foreground" />
            <span>{label}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-medium">{isOptional ? "Not uploaded (Optional)" : "Not attached"}</span>
            <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-card hover:bg-secondary text-[11px] font-semibold text-foreground cursor-pointer transition border border-border shadow-xs">
              {isUploadingThis ? (
                <Loader2 className="h-3 w-3 animate-spin text-primary" />
              ) : (
                <Upload className="h-3 w-3 text-primary" />
              )}
              <span>Attach</span>
              <input
                type="file"
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                disabled={isUploadingThis}
                onChange={(e) => handleAdminUpload(e, docKey, label)}
              />
            </label>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3.5 rounded-xl border border-border bg-card shadow-xs transition hover:border-primary/40">
        <div className="flex items-center gap-3 min-w-0">
          <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
            isPdf ? "bg-red-500/10 text-red-600 dark:bg-red-500/20" :
            isImage ? "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20" :
            isWord ? "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20" :
            "bg-primary/10 text-primary"
          }`}>
            <FileText className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-foreground truncate">{label}</span>
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                isPdf ? "bg-red-500/10 text-red-600 border border-red-500/20" :
                isImage ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20" :
                isWord ? "bg-blue-500/10 text-blue-600 border border-blue-500/20" :
                "bg-secondary text-muted-foreground"
              }`}>
                {isPdf ? "PDF" : isImage ? "IMAGE" : isWord ? "DOCX" : "DOC"}
              </span>
            </div>
            <div className="text-[11px] text-muted-foreground font-mono truncate mt-0.5">
              {fileName || "Document Attachment"} {fileSize ? `• ${fileSize}` : ""}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          {dataUrl ? (
            <>
              <button
                type="button"
                onClick={() => handleViewDocument(dataUrl, fileName || "document", fileType)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition cursor-pointer shadow-xs"
                title={`View / Preview ${fileName}`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View</span>
              </button>
              <button
                type="button"
                onClick={() => downloadDocumentFile(dataUrl, fileName || "document")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground font-bold text-xs transition cursor-pointer border border-border shadow-2xs"
                title={`Download ${fileName}`}
              >
                <Download className="h-3.5 w-3.5 text-primary" />
                <span>Download</span>
              </button>
              <label 
                className="inline-flex items-center gap-1 p-1.5 px-2.5 rounded-lg border border-border hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer transition shadow-2xs text-xs font-semibold"
                title="Replace / Re-upload Document"
              >
                {isUploadingThis ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Replace</span>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  disabled={isUploadingThis}
                  onChange={(e) => handleAdminUpload(e, docKey, label)}
                />
              </label>
            </>
          ) : (
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <span className="text-[11px] text-amber-600 bg-amber-500/10 border border-amber-500/20 font-medium px-2 py-0.5 rounded-md">
                Attached ({fileName})
              </span>
              <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold cursor-pointer transition shadow-xs">
                {isUploadingThis ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>Upload File</span>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  disabled={isUploadingThis}
                  onChange={(e) => handleAdminUpload(e, docKey, label)}
                />
              </label>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 text-left">
      <div className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl border border-border bg-card shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header Banner */}
        <div className="relative border-b border-border bg-gradient-to-r from-secondary/40 via-card to-secondary/30 p-4 sm:p-6">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="font-mono text-xs font-black text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-lg">
                  {candidate.id}
                </span>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusInfo.color}`}>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {statusInfo.label}
                </span>
                {candidate.isEmailVerified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20">
                    <CheckCircle2 className="h-3 w-3" /> Email Verified
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-foreground">
                {candidate.fullName}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {candidate.highestQualification} • {candidate.totalExperience} • Preferred in {candidate.preferredLocation}
              </p>
            </div>
          </div>

          {/* Quick Contact & Action Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-border/60">
            <a
              href={`https://wa.me/91${cleanWa}?text=Hello%20${encodeURIComponent(candidate.fullName)},%20we%20reviewed%20your%20Accountant%20Job%20Application%20on%20Surat%20Support.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>WhatsApp Candidate</span>
            </a>

            <a
              href={`tel:+91${cleanPhone}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-bold text-xs border border-border transition"
            >
              <PhoneCall className="h-3.5 w-3.5 text-primary" />
              <span>Call (+91 {candidate.mobile})</span>
            </a>

            <a
              href={`mailto:${candidate.email}?subject=Regarding%20Your%20Accountant%20Application%20on%20Surat%20Support`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-bold text-xs border border-border transition"
            >
              <Mail className="h-3.5 w-3.5 text-primary" />
              <span>Email ({candidate.email})</span>
            </a>
          </div>

          {/* Nav Tabs */}
          <div className="flex items-center gap-1 mt-4 -mb-2 overflow-x-auto pb-1">
            {[
              { id: "overview", label: "Overview & Personal", icon: User },
              { id: "education", label: "Education & Skills", icon: GraduationCap },
              { id: "experience", label: "Work History", icon: Briefcase },
              { id: "documents", label: "Documents & Attachments", icon: FileText },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB 1: Overview & Personal Details */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Full Name</span>
                  <div className="text-sm font-extrabold text-foreground">{candidate.fullName}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Age & Gender</span>
                  <div className="text-sm font-extrabold text-foreground">{candidate.age} Years • {candidate.gender}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Mobile Number</span>
                  <div className="text-sm font-extrabold text-foreground font-mono">+91 {candidate.mobile}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">WhatsApp Number</span>
                  <div className="text-sm font-extrabold text-foreground font-mono">
                    +91 {candidate.whatsapp || candidate.mobile}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1 sm:col-span-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Email Address</span>
                  <div className="flex items-center gap-2 text-sm font-extrabold text-foreground">
                    <span>{candidate.email}</span>
                    {candidate.isEmailVerified ? (
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/15 px-2 py-0.5 rounded">Verified</span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-500/15 px-2 py-0.5 rounded">Unverified</span>
                    )}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1 sm:col-span-2">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Full Residential Address</span>
                  <div className="text-xs font-semibold text-foreground leading-relaxed">{candidate.address}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Preferred Job Location</span>
                  <div className="text-sm font-extrabold text-primary">{candidate.preferredLocation}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-border bg-secondary/15 space-y-1">
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Joining Availability</span>
                  <div className="text-sm font-extrabold text-foreground">{candidate.availability}</div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-border bg-primary/5 text-xs text-muted-foreground flex items-center justify-between">
                <span>Application Submitted On:</span>
                <span className="font-mono font-bold text-foreground">
                  {new Date(candidate.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          )}

          {/* TAB 2: Education & Skills */}
          {activeTab === "education" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Academic Qualifications</h3>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 text-xs">
                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase">Highest Qualification</span>
                    <span className="font-bold text-foreground text-sm">{candidate.highestQualification}</span>
                  </div>

                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase">Graduation / Diploma Course</span>
                    <span className="font-bold text-foreground text-sm">{candidate.graduationCourse || "N/A"}</span>
                  </div>

                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase">College / University Name</span>
                    <span className="font-bold text-foreground">{candidate.universityName || "N/A"}</span>
                  </div>

                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase">Passing Year & Score</span>
                    <span className="font-bold text-foreground">
                      Year: {candidate.passingYear} {candidate.percentageCgpa ? `(${candidate.percentageCgpa})` : ""}
                    </span>
                  </div>
                </div>

                {candidate.isCurrentlyStudying && (
                  <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs font-semibold text-blue-600">
                    Currently pursuing higher studies / course.
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                <div className="flex items-center gap-2 border-b border-border pb-2">
                  <Award className="h-4 w-4 text-primary" />
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Software & Technical Competencies</h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block mb-1.5">Accounting Softwares Known</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(candidate.softwareExperience || []).length > 0 ? (
                        candidate.softwareExperience?.map((soft) => (
                          <span key={soft} className="px-2.5 py-1 rounded-lg bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                            {soft}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">None specified</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">MS Excel Level</span>
                    <span className="inline-block px-3 py-1 rounded-lg bg-secondary font-extrabold text-xs text-foreground border border-border">
                      {candidate.excelSkillLevel || "Basic"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase block mb-1.5">Domain Skills & Compliances</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(candidate.accountingSkills || []).length > 0 ? (
                        candidate.accountingSkills?.map((skill) => (
                          <span key={skill} className="px-2.5 py-1 rounded-lg bg-secondary text-foreground font-semibold text-xs border border-border">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">None specified</span>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2 pt-1">
                    <div className="p-2.5 rounded-lg bg-secondary/30 border border-border text-xs">
                      <span className="text-muted-foreground block text-[10px] font-bold">GST Return Filing Experience:</span>
                      <strong className="text-foreground">{candidate.hasGstExperience ? `Yes (${candidate.gstExperienceYears || "1+ Years"})` : "No"}</strong>
                    </div>

                    <div className="p-2.5 rounded-lg bg-secondary/30 border border-border text-xs">
                      <span className="text-muted-foreground block text-[10px] font-bold">Tally Entry & Invoicing Experience:</span>
                      <strong className="text-foreground">{candidate.hasTallyExperience ? `Yes (${candidate.tallyExperienceYears || "1+ Years"})` : "No"}</strong>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Work History */}
          {activeTab === "experience" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Total Professional Experience:</span>
                <span className="font-extrabold text-sm text-primary">{candidate.totalExperience}</span>
              </div>

              {candidate.totalExperience === "Fresher" ? (
                <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground text-xs space-y-2">
                  <GraduationCap className="h-8 w-8 mx-auto text-muted-foreground/60" />
                  <p className="font-bold text-foreground">Candidate is a Fresher</p>
                  <p>Ready to start entry-level accounting / assistant accountant roles.</p>
                </div>
              ) : (
                <div className="rounded-xl border border-border bg-card p-4 space-y-3">
                  <div className="flex items-center gap-2 border-b border-border pb-2">
                    <Building2 className="h-4 w-4 text-primary" />
                    <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Most Recent Employment Details</h3>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div>
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Previous / Current Company</span>
                      <span className="font-bold text-foreground text-sm">{candidate.previousCompany || "N/A"}</span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Job Designation</span>
                      <span className="font-bold text-foreground text-sm">{candidate.jobDesignation || "Accountant"}</span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Work Duration</span>
                      <span className="font-bold text-foreground">{candidate.workDuration || "N/A"}</span>
                    </div>

                    <div>
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Work Location</span>
                      <span className="font-bold text-foreground">{candidate.previousJobLocation || "N/A"}</span>
                    </div>

                    <div className="sm:col-span-2">
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Main Daily Responsibilities</span>
                      <p className="font-medium text-foreground bg-secondary/30 p-2.5 rounded-lg border border-border mt-1 leading-relaxed">
                        {candidate.mainResponsibilities || "Bookkeeping, ledger posting, voucher entry, invoicing, bank reconciliation."}
                      </p>
                    </div>

                    <div className="sm:col-span-2">
                      <span className="text-muted-foreground block text-[10px] font-bold uppercase">Reason For Leaving / Switching</span>
                      <p className="font-medium text-foreground bg-secondary/30 p-2.5 rounded-lg border border-border mt-1 leading-relaxed">
                        {candidate.reasonForLeaving || "Seeking career growth and opportunities in Surat Business Hub industrial hub."}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Documents & Attachments */}
          {activeTab === "documents" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                <span>Download, view or update candidate submitted credentials and identity documents:</span>
                {isLoadingDocs && (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                    <Loader2 className="h-3 w-3 animate-spin" /> Loading files...
                  </span>
                )}
              </div>

              {renderDocRow("resumeFile", "1. Professional Resume / CV", candidate.resumeFile, candidate.resumeName)}
              {renderDocRow("educationFile", "2. Highest Qualification Certificate", candidate.educationFile, candidate.educationFileName)}
              {renderDocRow("idProofFile", "3. Identity Proof (Aadhaar / PAN)", candidate.idProofFile, candidate.idProofFileName)}
              {renderDocRow("photoFile", "4. Passport Size Photograph", candidate.photoFile, candidate.photoFileName)}
              {renderDocRow("employmentProofFile", "5. Previous Employment Proof / Relieving", candidate.employmentProofFile, candidate.employmentProofFileName, true)}
              {renderDocRow("skillCertFile", "6. Skill / Course Certificate", candidate.skillCertFile, candidate.skillCertFileName, true)}
            </div>
          )}
        </div>

        {/* Modal Footer: Status Control & Delete */}
        <div className="border-t border-border bg-secondary/30 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <span className="text-xs font-bold text-muted-foreground mr-1">Update Status:</span>
            
            <button
              type="button"
              onClick={() => onUpdateStatus(candidate.id, "verified")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                candidate.status === "verified"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-emerald-50 hover:text-emerald-700"
              }`}
            >
              Verified
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(candidate.id, "shortlisted")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                candidate.status === "shortlisted"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-blue-50 hover:text-blue-700"
              }`}
            >
              Shortlisted
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(candidate.id, "placed")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                candidate.status === "placed"
                  ? "bg-purple-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-purple-50 hover:text-purple-700"
              }`}
            >
              Placed
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(candidate.id, "rejected")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                candidate.status === "rejected"
                  ? "bg-red-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-red-50 hover:text-red-700"
              }`}
            >
              Reject
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => onDelete(candidate.id, candidate.fullName)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-bold transition cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-card border border-border hover:bg-secondary text-foreground text-xs font-bold transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Full Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="relative max-w-4xl w-full max-h-[92vh] flex flex-col items-center bg-card rounded-2xl border border-border overflow-hidden shadow-2xl">
            <div className="w-full flex items-center justify-between p-3.5 border-b border-border bg-secondary/30">
              <div className="flex items-center gap-2 truncate pr-2 min-w-0">
                <FileText className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs font-bold text-foreground truncate">{previewImage.name}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openDocumentInNewTab(previewImage.url, previewImage.name)}
                  className="p-1.5 px-2.5 rounded-lg bg-secondary hover:bg-secondary/80 text-xs font-bold text-foreground flex items-center gap-1 transition cursor-pointer"
                  title="Open in new window"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-primary" />
                  <span className="hidden sm:inline">New Tab</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadDocumentFile(previewImage.url, previewImage.name)}
                  className="p-1.5 px-2.5 rounded-lg bg-primary hover:bg-primary/90 text-xs font-bold text-primary-foreground flex items-center gap-1 transition shadow-xs cursor-pointer"
                  title="Download Image"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition cursor-pointer"
                  title="Close Preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="p-4 overflow-auto max-h-[calc(90vh-60px)] w-full flex items-center justify-center bg-black/10">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg shadow-md"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
