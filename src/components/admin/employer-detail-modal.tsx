import { 
  X, 
  Building2, 
  MapPin, 
  Mail, 
  Globe, 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Users, 
  Award, 
  ExternalLink, 
  Trash2, 
  MessageSquare, 
  PhoneCall, 
  ShieldCheck,
  Building,
  Check
} from "lucide-react";
import { EmployerRequirementItem } from "../../lib/business-store";

interface EmployerDetailModalProps {
  requirement: EmployerRequirementItem;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: EmployerRequirementItem["status"]) => void;
  onDelete: (id: string, companyName: string) => void;
}

export function EmployerDetailModal({
  requirement,
  onClose,
  onUpdateStatus,
  onDelete
}: EmployerDetailModalProps) {
  const getStatusBadge = (status: EmployerRequirementItem["status"]) => {
    switch (status) {
      case "contacted":
        return { label: "Contacted / In Discussion", color: "bg-blue-500/15 text-blue-600 border-blue-500/30" };
      case "fulfilled":
        return { label: "Fulfilled / Candidates Placed", color: "bg-emerald-500/15 text-emerald-600 border-emerald-500/30" };
      case "closed":
        return { label: "Closed", color: "bg-secondary text-muted-foreground border-border" };
      default:
        return { label: "Pending Review", color: "bg-amber-500/15 text-amber-600 border-amber-500/30" };
    }
  };

  const statusInfo = getStatusBadge(requirement.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 text-left">
      <div className="relative w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-border bg-card shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        
        {/* Header Banner */}
        <div className="relative border-b border-border bg-gradient-to-r from-secondary/40 via-card to-secondary/30 p-4 sm:p-6">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            title="Close"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="pr-8">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="font-mono text-xs font-black text-purple-600 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-lg">
                {requirement.id}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusInfo.color}`}>
                <ShieldCheck className="h-3.5 w-3.5" />
                {statusInfo.label}
              </span>
              <span className="text-[11px] font-bold text-foreground bg-secondary px-2.5 py-0.5 rounded-full border border-border">
                {requirement.industrySector}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-foreground">
              {requirement.companyName}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Seeking <strong className="text-foreground">{requirement.accountantsCount} {requirement.jobDesignation}</strong> ({requirement.experienceRequired} Experience)
            </p>
          </div>

          {/* Quick Contact Bar */}
          <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-border/60">
            <a
              href={`mailto:${requirement.officialEmail}?subject=Regarding%20Your%20Accountant%20Hiring%20Requirement%20on%20Surat%20Support`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs shadow-xs transition"
            >
              <Mail className="h-3.5 w-3.5" />
              <span>Email Official ({requirement.officialEmail})</span>
            </a>

            {requirement.website && (
              <a
                href={requirement.website.startsWith("http") ? requirement.website : `https://${requirement.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-secondary hover:bg-secondary/80 text-foreground font-bold text-xs border border-border transition"
              >
                <Globe className="h-3.5 w-3.5 text-primary" />
                <span>Visit Website</span>
              </a>
            )}

            <a
              href="https://wa.me/919601574966?text=Reviewing%20Employer%20Requirement"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Support Desk</span>
            </a>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          
          {/* Section 1: Company Profile */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Building className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Company Information</h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Company Name</span>
                <span className="font-extrabold text-foreground text-sm">{requirement.companyName}</span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Industry Sector</span>
                <span className="font-bold text-foreground text-sm">
                  {requirement.industrySector === "Other" ? requirement.customIndustry : requirement.industrySector}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Company GSTIN</span>
                <span className="font-mono font-bold text-foreground text-sm">{requirement.gstin}</span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Official Email</span>
                <div className="flex items-center gap-1.5 font-bold text-foreground">
                  <span>{requirement.officialEmail}</span>
                  {requirement.isEmailVerified && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2">
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Plant / Office Address</span>
                <div className="font-medium text-foreground leading-relaxed mt-0.5">
                  {requirement.companyAddress} {requirement.pincode ? `— PIN: ${requirement.pincode}` : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Hiring Criteria */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Users className="h-4 w-4 text-purple-600" />
              <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Hiring Criteria & Role</h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <span className="text-[10px] font-bold text-purple-700 dark:text-purple-300 uppercase block">Open Vacancies</span>
                <span className="text-lg font-black text-purple-600">
                  {requirement.accountantsCount} Accountant(s)
                </span>
              </div>

              <div className="p-3 rounded-xl bg-secondary/40 border border-border">
                <span className="text-[10px] font-bold text-muted-foreground uppercase block">Role Designation</span>
                <span className="text-sm font-extrabold text-foreground">
                  {requirement.jobDesignation === "other" ? requirement.customDesignation : requirement.jobDesignation}
                </span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Experience Level Required</span>
                <span className="font-bold text-foreground text-sm">{requirement.experienceRequired}</span>
              </div>

              <div>
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Minimum Qualification</span>
                <span className="font-bold text-foreground text-sm">
                  {requirement.minQualification === "Other" ? requirement.customQualification : requirement.minQualification}
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Required Skills */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Award className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Skills & Software Required</h3>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(requirement.skillsRequired || []).length > 0 ? (
                requirement.skillsRequired?.map((skill) => (
                  <span key={skill} className="px-3 py-1 rounded-lg bg-primary/10 text-primary font-bold text-xs border border-primary/20">
                    ✓ {skill}
                  </span>
                ))
              ) : (
                <span className="text-xs text-muted-foreground">General accounting knowledge</span>
              )}
            </div>
          </div>

          {/* Section 4: Work Timing & Schedule */}
          <div className="rounded-xl border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2 border-b border-border pb-2">
              <Clock className="h-4 w-4 text-primary" />
              <h3 className="text-xs font-black uppercase tracking-wider text-foreground">Work Timing & Joining Timeline</h3>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="p-2.5 rounded-lg bg-secondary/30 border border-border">
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Duty Hours</span>
                <span className="font-bold text-foreground">{requirement.workingHours}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-secondary/30 border border-border">
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Working Days</span>
                <span className="font-bold text-foreground">
                  {requirement.workingDays === "Other" ? requirement.customWorkingDays : requirement.workingDays}
                </span>
              </div>

              <div className="p-2.5 rounded-lg bg-secondary/30 border border-border">
                <span className="text-muted-foreground block text-[10px] font-bold uppercase">Joining Timeline</span>
                <span className="font-bold text-primary">{requirement.joiningRequirement}</span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl border border-border bg-secondary/20 text-xs text-muted-foreground flex items-center justify-between">
            <span>Posted On:</span>
            <span className="font-mono font-bold text-foreground">
              {new Date(requirement.createdAt).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Modal Footer: Status Control & Delete */}
        <div className="border-t border-border bg-secondary/30 p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
            <span className="text-xs font-bold text-muted-foreground mr-1">Update Status:</span>
            
            <button
              type="button"
              onClick={() => onUpdateStatus(requirement.id, "pending")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                requirement.status === "pending"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-amber-50"
              }`}
            >
              Pending
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(requirement.id, "contacted")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                requirement.status === "contacted"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-blue-50"
              }`}
            >
              Contacted
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(requirement.id, "fulfilled")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                requirement.status === "fulfilled"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-emerald-50"
              }`}
            >
              Fulfilled
            </button>

            <button
              type="button"
              onClick={() => onUpdateStatus(requirement.id, "closed")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                requirement.status === "closed"
                  ? "bg-slate-700 text-white shadow-xs"
                  : "bg-card border border-border text-foreground hover:bg-slate-100"
              }`}
            >
              Close
            </button>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={() => onDelete(requirement.id, requirement.companyName)}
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
    </div>
  );
}
