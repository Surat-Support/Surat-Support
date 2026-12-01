import { useState, useMemo } from "react";
import { 
  GraduationCap, 
  Search, 
  Filter, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle2, 
  FileText, 
  Eye, 
  Trash2, 
  MessageSquare, 
  PhoneCall, 
  Download, 
  ArrowDown, 
  Sparkles,
  ShieldCheck,
  CheckCheck,
  Clock,
  Award,
  Layers,
  Check,
  X,
  Briefcase
} from "lucide-react";
import { AccountantApplicationItem } from "../../lib/business-store";

interface AccountingCandidatesTabProps {
  candidates: AccountantApplicationItem[];
  onViewCandidate: (candidate: AccountantApplicationItem) => void;
  onUpdateStatus: (id: string, newStatus: AccountantApplicationItem["status"]) => void;
  onDelete: (id: string, fullName: string) => void;
  onBulkDelete?: (ids: string[]) => void;
  onBulkUpdateStatus?: (ids: string[], newStatus: AccountantApplicationItem["status"]) => void;
}

export function AccountingCandidatesTab({
  candidates,
  onViewCandidate,
  onUpdateStatus,
  onDelete,
  onBulkDelete,
  onBulkUpdateStatus
}: AccountingCandidatesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expFilter, setExpFilter] = useState<string>("all");
  const [locationFilter, setLocationFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Metrics
  const metrics = useMemo(() => {
    const total = candidates.length;
    const pending = candidates.filter(c => c.status === "pending").length;
    const verified = candidates.filter(c => c.status === "verified").length;
    const shortlisted = candidates.filter(c => c.status === "shortlisted").length;
    const placed = candidates.filter(c => c.status === "placed").length;
    return { total, pending, verified, shortlisted, placed };
  }, [candidates]);

  // Filtered List
  const filteredList = useMemo(() => {
    return candidates.filter((app) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        app.fullName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.mobile.includes(q) ||
        (app.whatsapp && app.whatsapp.includes(q)) ||
        app.preferredLocation.toLowerCase().includes(q) ||
        app.highestQualification.toLowerCase().includes(q) ||
        (app.customQualification && app.customQualification.toLowerCase().includes(q)) ||
        app.graduationCourse.toLowerCase().includes(q) ||
        (app.previousCompany && app.previousCompany.toLowerCase().includes(q)) ||
        (app.softwareExperience || []).some(s => s.toLowerCase().includes(q)) ||
        (app.accountingSkills || []).some(s => s.toLowerCase().includes(q)) ||
        app.id.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const matchesExp = expFilter === "all" || app.totalExperience === expFilter;
      const matchesLoc = locationFilter === "all" || app.preferredLocation === locationFilter;

      return matchesSearch && matchesStatus && matchesExp && matchesLoc;
    });
  }, [candidates, searchQuery, statusFilter, expFilter, locationFilter]);

  // Toggle selection for a single candidate
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Toggle select all filtered candidates
  const toggleSelectAll = () => {
    const currentFilteredIds = filteredList.map(c => c.id);
    const allSelected = currentFilteredIds.length > 0 && currentFilteredIds.every(id => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !currentFilteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...currentFilteredIds])));
    }
  };

  const handleExportCSV = (exportSelectedOnly = false) => {
    const itemsToExport = exportSelectedOnly
      ? candidates.filter(c => selectedIds.includes(c.id))
      : filteredList.length > 0 ? filteredList : candidates;

    if (itemsToExport.length === 0) return;

    const headers = [
      "ID",
      "Full Name",
      "Mobile",
      "WhatsApp",
      "Email",
      "Email Verified",
      "Age",
      "Gender",
      "Address",
      "Preferred Location",
      "Highest Qualification",
      "Graduation Course",
      "University",
      "Passing Year",
      "Percentage/CGPA",
      "Total Experience",
      "Software Known",
      "Excel Level",
      "Accounting Skills",
      "GST Experience",
      "Tally Experience",
      "Previous Company",
      "Designation",
      "Duration",
      "Availability",
      "Status",
      "Submitted At"
    ];

    const rows = itemsToExport.map(c => [
      `"${c.id}"`,
      `"${c.fullName.replace(/"/g, '""')}"`,
      `"${c.mobile}"`,
      `"${c.whatsapp || c.mobile}"`,
      `"${c.email}"`,
      c.isEmailVerified ? "Yes" : "No",
      c.age,
      `"${c.gender}"`,
      `"${c.address.replace(/"/g, '""')}"`,
      `"${c.preferredLocation}"`,
      `"${c.highestQualification}"`,
      `"${c.graduationCourse || ""}"`,
      `"${c.universityName || ""}"`,
      `"${c.passingYear}"`,
      `"${c.percentageCgpa || ""}"`,
      `"${c.totalExperience}"`,
      `"${(c.softwareExperience || []).join(", ")}"`,
      `"${c.excelSkillLevel}"`,
      `"${(c.accountingSkills || []).join(", ")}"`,
      c.hasGstExperience ? `Yes (${c.gstExperienceYears || ""})` : "No",
      c.hasTallyExperience ? `Yes (${c.tallyExperienceYears || ""})` : "No",
      `"${c.previousCompany || ""}"`,
      `"${c.jobDesignation || ""}"`,
      `"${c.workDuration || ""}"`,
      `"${c.availability}"`,
      `"${c.status}"`,
      `"${new Date(c.createdAt).toISOString()}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `accountant_candidates_${exportSelectedOnly ? "selected_" : ""}${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete all ${selectedIds.length} selected candidate application(s)? This action will remove them from the system.`)) {
      if (onBulkDelete) {
        onBulkDelete(selectedIds);
      } else {
        selectedIds.forEach(id => {
          const item = candidates.find(c => c.id === id);
          onDelete(id, item ? item.fullName : id);
        });
      }
      setSelectedIds([]);
    }
  };

  const handleBulkStatusChange = (newStatus: AccountantApplicationItem["status"]) => {
    if (selectedIds.length === 0) return;
    if (onBulkUpdateStatus) {
      onBulkUpdateStatus(selectedIds, newStatus);
    } else {
      selectedIds.forEach(id => onUpdateStatus(id, newStatus));
    }
  };

  const getStatusBadge = (status: AccountantApplicationItem["status"]) => {
    switch (status) {
      case "verified":
        return { label: "Verified", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" };
      case "shortlisted":
        return { label: "Shortlisted", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" };
      case "placed":
        return { label: "Placed", color: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30" };
      case "rejected":
        return { label: "Rejected", color: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30" };
      default:
        return { label: "Pending", color: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" };
    }
  };

  const isAllFilteredSelected = filteredList.length > 0 && filteredList.every(c => selectedIds.includes(c.id));

  return (
    <section className="flex flex-col gap-4 sm:gap-6 text-left animate-in fade-in duration-200">
      
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl border border-border bg-card shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Total Candidates</span>
          <div className="text-2xl font-black text-foreground">{metrics.total}</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Pending Review</span>
          <div className="text-2xl font-black text-amber-600">{metrics.pending}</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Verified Profiles</span>
          <div className="text-2xl font-black text-emerald-600">{metrics.verified}</div>
        </div>

        <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Shortlisted</span>
          <div className="text-2xl font-black text-blue-600">{metrics.shortlisted}</div>
        </div>

        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl border border-purple-500/30 bg-purple-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wider">Placed in Job</span>
          <div className="text-2xl font-black text-purple-600">{metrics.placed}</div>
        </div>
      </div>

      {/* Header & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-foreground">
              Accounting Candidates ({filteredList.length})
            </h2>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground">
              Live job seeker applications submitted from the Accounting Placement Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV(false)}
            disabled={candidates.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/80 hover:bg-secondary text-foreground px-3.5 py-2 text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            title="Download full candidate list as CSV spreadsheet"
          >
            <ArrowDown className="h-3.5 w-3.5 text-blue-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Floating / Sticky Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-blue-500/10 border border-blue-500/30 rounded-2xl animate-in fade-in duration-200 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-bold text-xs text-blue-700 dark:text-blue-300">
              <Check className="h-4 w-4 stroke-[3]" />
              <span>{selectedIds.length} candidate{selectedIds.length > 1 ? "s" : ""} selected</span>
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-[11px] text-muted-foreground hover:text-foreground underline cursor-pointer"
            >
              Deselect All
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Quick Bulk Status */}
            <div className="flex items-center gap-1 bg-background/80 rounded-xl p-1 border border-border text-xs">
              <span className="text-[10px] font-bold text-muted-foreground px-1.5">Mark as:</span>
              <button
                type="button"
                onClick={() => handleBulkStatusChange("verified")}
                className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 text-[10px] font-bold transition cursor-pointer"
              >
                Verified
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange("shortlisted")}
                className="px-2 py-0.5 rounded-lg bg-blue-500/15 text-blue-700 hover:bg-blue-500/25 text-[10px] font-bold transition cursor-pointer"
              >
                Shortlisted
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange("placed")}
                className="px-2 py-0.5 rounded-lg bg-purple-500/15 text-purple-700 hover:bg-purple-500/25 text-[10px] font-bold transition cursor-pointer"
              >
                Placed
              </button>
            </div>

            {/* Export Selected */}
            <button
              type="button"
              onClick={() => handleExportCSV(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
              title="Export only selected rows to CSV"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Selected ({selectedIds.length})</span>
            </button>

            {/* Bulk Delete */}
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
              title="Delete selected applications"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by candidate name, mobile, email, skills, qualification, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/10 transition shadow-xs"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-blue-600 shadow-xs cursor-pointer"
          >
            <option value="all">All Statuses ({candidates.length})</option>
            <option value="pending">Pending ({metrics.pending})</option>
            <option value="verified">Verified ({metrics.verified})</option>
            <option value="shortlisted">Shortlisted ({metrics.shortlisted})</option>
            <option value="placed">Placed ({metrics.placed})</option>
            <option value="rejected">Rejected</option>
          </select>

          {/* Experience Filter */}
          <select
            value={expFilter}
            onChange={(e) => setExpFilter(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-blue-600 shadow-xs cursor-pointer"
          >
            <option value="all">All Experience Levels</option>
            <option value="Fresher">Fresher</option>
            <option value="Less than 1 Year">Less than 1 Year</option>
            <option value="1–2 Years">1–2 Years</option>
            <option value="2–5 Years">2–5 Years</option>
            <option value="5+ Years">5+ Years</option>
          </select>

          {/* Location Filter */}
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-blue-600 shadow-xs cursor-pointer"
          >
            <option value="all">All Locations</option>
            <option value="Surat">Surat</option>
            <option value="Bharuch">Bharuch</option>
            <option value="Ankleshwar">Ankleshwar</option>
            <option value="Vadodara">Vadodara</option>
          </select>
        </div>
      </div>

      {/* Candidate List View */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-8 sm:p-12 text-center text-muted-foreground text-sm space-y-2">
          <GraduationCap className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="font-bold text-foreground text-base">No candidate applications found</p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {searchQuery || statusFilter !== "all" || expFilter !== "all" || locationFilter !== "all"
              ? "No applications match your active filters. Try clearing some filters."
              : "When accountants register via the Accounting Portal form, their applications will show up here live in real-time."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-border bg-card shadow-sm">
          <table className="w-full text-left border-collapse text-xs min-w-[900px]">
            <thead>
              <tr className="border-b border-border bg-secondary/30 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                <th className="pl-4 sm:pl-5 pr-2 py-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={isAllFilteredSelected}
                    onChange={toggleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-600 h-4 w-4 cursor-pointer"
                    title="Select all filtered candidates"
                  />
                </th>
                <th className="px-3 py-3.5">Candidate & Ref ID</th>
                <th className="px-4 py-3.5">Education & Course</th>
                <th className="px-4 py-3.5">Experience & Skills</th>
                <th className="px-4 py-3.5">Location & Joining</th>
                <th className="px-4 py-3.5">Contact Details</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredList.map((app) => {
                const isSelected = selectedIds.includes(app.id);
                const statusBadge = getStatusBadge(app.status);
                const cleanPhone = app.mobile.replace(/\D/g, "");
                const cleanWa = (app.whatsapp || app.mobile).replace(/\D/g, "");

                return (
                  <tr 
                    key={app.id} 
                    onClick={() => onViewCandidate(app)}
                    className={`hover:bg-secondary/20 transition-colors cursor-pointer ${
                      isSelected ? "bg-blue-500/5 dark:bg-blue-950/20" : ""
                    }`}
                  >
                    {/* Selection Checkbox */}
                    <td className="pl-4 sm:pl-5 pr-2 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(app.id)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-600 h-4 w-4 cursor-pointer"
                      />
                    </td>

                    {/* Candidate & Ref ID */}
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 font-black shrink-0">
                          {app.firstName.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-sm text-foreground flex items-center gap-1.5">
                            <span>{app.fullName}</span>
                            {app.isEmailVerified && (
                              <span title="Email Verified">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                            <span className="font-mono text-primary font-bold">{app.id}</span>
                            <span>•</span>
                            <span>{app.age} yrs • {app.gender}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Education */}
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-foreground">{app.highestQualification}</div>
                      <div className="text-muted-foreground text-[11px] mt-0.5 truncate max-w-[200px]">
                        {app.graduationCourse || "Graduation"} {app.passingYear ? `(${app.passingYear})` : ""}
                      </div>
                      {app.universityName && (
                        <div className="text-[10px] text-muted-foreground/80 truncate max-w-[200px] mt-0.5">
                          {app.universityName}
                        </div>
                      )}
                    </td>

                    {/* Experience & Skills */}
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1 font-bold text-foreground bg-secondary px-2 py-0.5 rounded-lg border border-border">
                        <Briefcase className="h-3 w-3 text-primary" />
                        <span>{app.totalExperience}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1 mt-1 max-w-[220px]">
                        {(app.softwareExperience || []).slice(0, 2).map((s) => (
                          <span key={s} className="px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold text-[10px]">
                            {s}
                          </span>
                        ))}
                        {(app.softwareExperience || []).length > 2 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{(app.softwareExperience || []).length - 2} more
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Location & Joining */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1 font-medium text-foreground">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        <span>{app.preferredLocation}</span>
                      </div>
                      <div className="text-[11px] text-muted-foreground mt-0.5">
                        Join: <strong className="text-foreground">{app.availability}</strong>
                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`https://wa.me/91${cleanWa}?text=Hello%20${encodeURIComponent(app.fullName)},%20we%20reviewed%20your%20Accountant%20Job%20Application.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition"
                          title="WhatsApp Candidate"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                        </a>

                        <a
                          href={`tel:+91${cleanPhone}`}
                          className="p-1.5 rounded-lg bg-secondary hover:bg-primary/10 text-foreground hover:text-primary transition"
                          title={`Call +91 ${app.mobile}`}
                        >
                          <Phone className="h-3.5 w-3.5" />
                        </a>

                        <a
                          href={`mailto:${app.email}`}
                          className="p-1.5 rounded-lg bg-secondary hover:bg-primary/10 text-foreground hover:text-primary transition"
                          title={`Email ${app.email}`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </a>
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground mt-1">
                        +91 {app.mobile}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateStatus(app.id, e.target.value as any)}
                        className={`rounded-lg px-2 py-1 text-xs font-bold border transition cursor-pointer ${statusBadge.color}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="shortlisted">Shortlisted</option>
                        <option value="placed">Placed</option>
                        <option value="rejected">Rejected</option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right font-medium" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewCandidate(app)}
                          className="p-1.5 rounded-lg border border-border hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 text-muted-foreground hover:text-blue-600 transition cursor-pointer"
                          title="View Full Profile & Attachments"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete application for "${app.fullName}" (${app.id})?`)) {
                              onDelete(app.id, app.fullName);
                            }
                          }}
                          className="p-1.5 rounded-lg border border-border hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition cursor-pointer"
                          title="Delete Application"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
