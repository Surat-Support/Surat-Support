import { useState, useMemo } from "react";
import { 
  Briefcase, 
  Search, 
  Building2, 
  MapPin, 
  Mail, 
  Globe, 
  CheckCircle2, 
  Users, 
  Eye, 
  Trash2, 
  MessageSquare, 
  ArrowDown, 
  Clock, 
  Award,
  Calendar,
  ShieldCheck,
  Building,
  Download,
  Check,
  Phone,
  PhoneCall
} from "lucide-react";
import { EmployerRequirementItem } from "../../lib/business-store";

interface EmployerRequirementsTabProps {
  requirements: EmployerRequirementItem[];
  onViewRequirement: (req: EmployerRequirementItem) => void;
  onUpdateStatus: (id: string, newStatus: EmployerRequirementItem["status"]) => void;
  onDelete: (id: string, companyName: string) => void;
  onBulkDelete?: (ids: string[]) => void;
  onBulkUpdateStatus?: (ids: string[], newStatus: EmployerRequirementItem["status"]) => void;
}

export function EmployerRequirementsTab({
  requirements,
  onViewRequirement,
  onUpdateStatus,
  onDelete,
  onBulkDelete,
  onBulkUpdateStatus
}: EmployerRequirementsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sectorFilter, setSectorFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Metrics
  const metrics = useMemo(() => {
    const total = requirements.length;
    const pending = requirements.filter(r => r.status === "pending").length;
    const contacted = requirements.filter(r => r.status === "contacted").length;
    const fulfilled = requirements.filter(r => r.status === "fulfilled").length;
    
    // Sum total positions demanded
    const totalVacancies = requirements.reduce((acc, r) => {
      const num = parseInt(r.accountantsCount, 10);
      return acc + (isNaN(num) ? 1 : num);
    }, 0);

    return { total, pending, contacted, fulfilled, totalVacancies };
  }, [requirements]);

  // Filtered List
  const filteredList = useMemo(() => {
    return requirements.filter((req) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        req.companyName.toLowerCase().includes(q) ||
        req.officialEmail.toLowerCase().includes(q) ||
        req.gstin.toLowerCase().includes(q) ||
        req.industrySector.toLowerCase().includes(q) ||
        (req.customIndustry && req.customIndustry.toLowerCase().includes(q)) ||
        req.jobDesignation.toLowerCase().includes(q) ||
        (req.customDesignation && req.customDesignation.toLowerCase().includes(q)) ||
        req.companyAddress.toLowerCase().includes(q) ||
        (req.skillsRequired || []).some(s => s.toLowerCase().includes(q)) ||
        req.id.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "all" || req.status === statusFilter;
      const matchesSector = sectorFilter === "all" || req.industrySector === sectorFilter;

      return matchesSearch && matchesStatus && matchesSector;
    });
  }, [requirements, searchQuery, statusFilter, sectorFilter]);

  // Toggle selection for a single requirement
  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Toggle select all filtered requirements
  const toggleSelectAll = () => {
    const currentFilteredIds = filteredList.map(r => r.id);
    const allSelected = currentFilteredIds.length > 0 && currentFilteredIds.every(id => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds(prev => prev.filter(id => !currentFilteredIds.includes(id)));
    } else {
      setSelectedIds(prev => Array.from(new Set([...prev, ...currentFilteredIds])));
    }
  };

  const handleExportCSV = (exportSelectedOnly = false) => {
    const itemsToExport = exportSelectedOnly
      ? requirements.filter(r => selectedIds.includes(r.id))
      : filteredList.length > 0 ? filteredList : requirements;

    if (itemsToExport.length === 0) return;

    const headers = [
      "ID",
      "Company Name",
      "Industry Sector",
      "Company Address",
      "Pincode",
      "GSTIN",
      "Website",
      "Official Email",
      "Email Verified",
      "Accountants Required",
      "Designation",
      "Experience Required",
      "Min Qualification",
      "Skills Required",
      "Working Hours",
      "Working Days",
      "Joining Requirement",
      "Status",
      "Posted At"
    ];

    const rows = itemsToExport.map(r => [
      `"${r.id}"`,
      `"${r.companyName.replace(/"/g, '""')}"`,
      `"${r.industrySector}"`,
      `"${r.companyAddress.replace(/"/g, '""')}"`,
      `"${r.pincode || ""}"`,
      `"${r.gstin}"`,
      `"${r.website || ""}"`,
      `"${r.officialEmail}"`,
      r.isEmailVerified ? "Yes" : "No",
      `"${r.accountantsCount}"`,
      `"${r.jobDesignation}"`,
      `"${r.experienceRequired}"`,
      `"${r.minQualification}"`,
      `"${(r.skillsRequired || []).join(", ")}"`,
      `"${r.workingHours}"`,
      `"${r.workingDays}"`,
      `"${r.joiningRequirement}"`,
      `"${r.status}"`,
      `"${new Date(r.createdAt).toISOString()}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `employer_requirements_${exportSelectedOnly ? "selected_" : ""}${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete all ${selectedIds.length} selected employer requirement(s)? This action will remove them from the system.`)) {
      if (onBulkDelete) {
        onBulkDelete(selectedIds);
      } else {
        selectedIds.forEach(id => {
          const item = requirements.find(r => r.id === id);
          onDelete(id, item ? item.companyName : id);
        });
      }
      setSelectedIds([]);
    }
  };

  const handleBulkStatusChange = (newStatus: EmployerRequirementItem["status"]) => {
    if (selectedIds.length === 0) return;
    if (onBulkUpdateStatus) {
      onBulkUpdateStatus(selectedIds, newStatus);
    } else {
      selectedIds.forEach(id => onUpdateStatus(id, newStatus));
    }
  };

  const getStatusBadge = (status: EmployerRequirementItem["status"]) => {
    switch (status) {
      case "contacted":
        return { label: "Contacted", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" };
      case "fulfilled":
        return { label: "Fulfilled", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" };
      case "closed":
        return { label: "Closed", color: "bg-secondary text-muted-foreground border-border" };
      default:
        return { label: "Pending", color: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" };
    }
  };

  const isAllFilteredSelected = filteredList.length > 0 && filteredList.every(r => selectedIds.includes(r.id));

  return (
    <section className="flex flex-col gap-4 sm:gap-6 text-left animate-in fade-in duration-200">
      
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl border border-border bg-card shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Requirements Posted</span>
          <div className="text-2xl font-black text-foreground">{metrics.total}</div>
        </div>

        <div className="p-4 rounded-2xl border border-purple-500/30 bg-purple-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-purple-600 uppercase tracking-wider">Accountants Demanded</span>
          <div className="text-2xl font-black text-purple-600">{metrics.totalVacancies} Openings</div>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/30 bg-amber-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Pending Action</span>
          <div className="text-2xl font-black text-amber-600">{metrics.pending}</div>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Fulfilled / Placed</span>
          <div className="text-2xl font-black text-emerald-600">{metrics.fulfilled}</div>
        </div>
      </div>

      {/* Header & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-600 shrink-0">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-foreground">
              Employer Hiring Requirements ({filteredList.length})
            </h2>
            <p className="text-[10px] sm:text-[11px] text-muted-foreground">
              Direct company requests for accountants and accounts executives in Surat Business Hub GIDC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExportCSV(false)}
            disabled={requirements.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-secondary/80 hover:bg-secondary text-foreground px-3.5 py-2 text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            title="Download full hiring requirements list as CSV spreadsheet"
          >
            <ArrowDown className="h-3.5 w-3.5 text-purple-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Floating / Sticky Bulk Action Banner */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-purple-500/10 border border-purple-500/30 rounded-2xl animate-in fade-in duration-200 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-bold text-xs text-purple-700 dark:text-purple-300">
              <Check className="h-4 w-4 stroke-[3]" />
              <span>{selectedIds.length} requirement{selectedIds.length > 1 ? "s" : ""} selected</span>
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
                onClick={() => handleBulkStatusChange("contacted")}
                className="px-2 py-0.5 rounded-lg bg-blue-500/15 text-blue-700 hover:bg-blue-500/25 text-[10px] font-bold transition cursor-pointer"
              >
                Contacted
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange("fulfilled")}
                className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 text-[10px] font-bold transition cursor-pointer"
              >
                Fulfilled
              </button>
              <button
                type="button"
                onClick={() => handleBulkStatusChange("closed")}
                className="px-2 py-0.5 rounded-lg bg-secondary text-muted-foreground hover:bg-border text-[10px] font-bold transition cursor-pointer"
              >
                Closed
              </button>
            </div>

            {/* Export Selected */}
            <button
              type="button"
              onClick={() => handleExportCSV(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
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
              title="Delete selected requirements"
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
            placeholder="Search company name, designation, GSTIN, sector, required skills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-border bg-card pl-10 pr-4 py-2.5 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-600/10 transition shadow-xs"
          />
        </div>

        {/* Dropdowns */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-purple-600 shadow-xs cursor-pointer"
          >
            <option value="all">All Statuses ({requirements.length})</option>
            <option value="pending">Pending ({metrics.pending})</option>
            <option value="contacted">Contacted ({metrics.contacted})</option>
            <option value="fulfilled">Fulfilled ({metrics.fulfilled})</option>
            <option value="closed">Closed</option>
          </select>

          {/* Sector Filter */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground outline-none focus:border-purple-600 shadow-xs cursor-pointer"
          >
            <option value="all">All Sectors</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Chemical">Chemical</option>
            <option value="Engineering">Engineering</option>
            <option value="Logistics">Logistics</option>
            <option value="Construction">Construction</option>
            <option value="Trading">Trading</option>
            <option value="Services">Services</option>
          </select>
        </div>
      </div>

      {/* Requirements List View */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-8 sm:p-12 text-center text-muted-foreground text-sm space-y-2">
          <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/50" />
          <p className="font-bold text-foreground text-base">No hiring requirements found</p>
          <p className="text-xs text-muted-foreground max-w-md mx-auto">
            {searchQuery || statusFilter !== "all" || sectorFilter !== "all"
              ? "No company postings match your active search filters."
              : "When industrial companies submit their accountant hiring requirements, they will appear here live."}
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
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-600 h-4 w-4 cursor-pointer"
                    title="Select all filtered requirements"
                  />
                </th>
                <th className="px-3 py-3.5">Company & GSTIN</th>
                <th className="px-4 py-3.5">Vacancies & Designation</th>
                <th className="px-4 py-3.5">Required Qualification</th>
                <th className="px-4 py-3.5">Key Skills</th>
                <th className="px-4 py-3.5">Official Contact</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredList.map((req) => {
                const isSelected = selectedIds.includes(req.id);
                const statusBadge = getStatusBadge(req.status);

                return (
                  <tr 
                    key={req.id} 
                    onClick={() => onViewRequirement(req)}
                    className={`hover:bg-secondary/20 transition-colors cursor-pointer ${
                      isSelected ? "bg-purple-500/5 dark:bg-purple-950/20" : ""
                    }`}
                  >
                    {/* Selection Checkbox */}
                    <td className="pl-4 sm:pl-5 pr-2 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(req.id)}
                        className="rounded border-gray-300 text-purple-600 focus:ring-purple-600 h-4 w-4 cursor-pointer"
                      />
                    </td>

                    {/* Company */}
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-600 font-black shrink-0">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-bold text-sm text-foreground">
                            {req.companyName}
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                            <span className="font-mono text-purple-600 font-bold">{req.id}</span>
                            <span>•</span>
                            <span className="font-mono">{req.gstin}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Vacancies & Designation */}
                    <td className="px-4 py-3.5">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300 font-black text-xs">
                        <span>{req.accountantsCount} Opening(s)</span>
                      </div>
                      <div className="font-bold text-foreground text-xs mt-1">
                        {req.jobDesignation}
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        Sector: <span className="font-semibold text-foreground">{req.industrySector}</span>
                      </div>
                    </td>

                    {/* Required Qualification */}
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-foreground">{req.minQualification}</div>
                      <div className="text-muted-foreground text-[11px] mt-0.5">
                        Exp: <strong className="text-foreground">{req.experienceRequired}</strong>
                      </div>
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        Join: {req.joiningRequirement}
                      </div>
                    </td>

                    {/* Key Skills */}
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-1 max-w-[220px]">
                        {(req.skillsRequired || []).slice(0, 3).map((s) => (
                          <span key={s} className="px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-700 dark:text-purple-300 font-semibold text-[10px]">
                            {s}
                          </span>
                        ))}
                        {(req.skillsRequired || []).length > 3 && (
                          <span className="text-[10px] text-muted-foreground">
                            +{(req.skillsRequired || []).length - 3} more
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Official Contact */}
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={`mailto:${req.officialEmail}?subject=Surat%20Support%20-%20Accountant%20Hiring%20Response%20(${req.id})`}
                          className="p-1.5 rounded-lg bg-secondary hover:bg-purple-500/10 text-foreground hover:text-purple-600 transition"
                          title={`Email ${req.officialEmail}`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                        </a>

                        {req.website && (
                          <a
                            href={req.website.startsWith("http") ? req.website : `https://${req.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg bg-secondary hover:bg-purple-500/10 text-foreground hover:text-purple-600 transition"
                            title="Visit Company Website"
                          >
                            <Globe className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                      <div className="text-[11px] text-muted-foreground font-mono mt-1 truncate max-w-[180px]">
                        {req.officialEmail}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={req.status}
                        onChange={(e) => onUpdateStatus(req.id, e.target.value as any)}
                        className={`rounded-lg px-2 py-1 text-xs font-bold border transition cursor-pointer ${statusBadge.color}`}
                      >
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="fulfilled">Fulfilled</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>

                    {/* Actions */}
                    <td className="px-4 py-3.5 text-right font-medium" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewRequirement(req)}
                          className="p-1.5 rounded-lg border border-border hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30 text-muted-foreground hover:text-purple-600 transition cursor-pointer"
                          title="View Full Requirement Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Are you sure you want to delete requirement for "${req.companyName}" (${req.id})?`)) {
                              onDelete(req.id, req.companyName);
                            }
                          }}
                          className="p-1.5 rounded-lg border border-border hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 text-muted-foreground hover:text-red-500 transition cursor-pointer"
                          title="Delete Requirement"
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
