import { useState, useMemo } from "react";
import { 
  Package, Wrench, Search, Building2, User, MapPin, Mail, Phone, 
  Clock, ShieldCheck, CheckCircle2, AlertCircle, Trash2, Eye, Award, 
  Send, Filter, Check, RefreshCw, Layers, ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { AdminRequirement } from "@/lib/requirements-server";
import { RequirementDetailAdminModal } from "./requirement-detail-admin-modal";

interface MaterialRequirementsTabProps {
  requirements: AdminRequirement[];
  onRefresh: () => void;
  onUpdateStatus: (id: string, newStatus: "Open" | "Processing" | "Closed") => void;
  onDelete: (id: string, title: string) => void;
  onBulkDelete: (ids: string[]) => void;
  onBulkUpdateStatus: (ids: string[], newStatus: "Open" | "Processing" | "Closed") => void;
  onUpdateQuoteStatus: (quoteId: string, status: "submitted" | "selected" | "rejected") => void;
}

export function MaterialRequirementsTab({
  requirements,
  onRefresh,
  onUpdateStatus,
  onDelete,
  onBulkDelete,
  onBulkUpdateStatus,
  onUpdateQuoteStatus,
}: MaterialRequirementsTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [viewingRequirement, setViewingRequirement] = useState<AdminRequirement | null>(null);

  // Compute Metrics
  const metrics = useMemo(() => {
    const total = requirements.length;
    const open = requirements.filter((r) => r.status === "Open").length;
    const processing = requirements.filter((r) => r.status === "Processing").length;
    const closed = requirements.filter((r) => r.status === "Closed").length;
    const totalQuotes = requirements.reduce((acc, r) => acc + (r.quotes?.length || 0), 0);
    return { total, open, processing, closed, totalQuotes };
  }, [requirements]);

  // Filtered requirements list
  const filteredRequirements = useMemo(() => {
    return requirements.filter((req) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = 
        !q ||
        req.title.toLowerCase().includes(q) ||
        req.id.toLowerCase().includes(q) ||
        req.requesterName.toLowerCase().includes(q) ||
        (req.contactPerson && req.contactPerson.toLowerCase().includes(q)) ||
        req.email.toLowerCase().includes(q) ||
        req.phone.toLowerCase().includes(q) ||
        req.location.toLowerCase().includes(q) ||
        req.category.toLowerCase().includes(q) ||
        req.specification.toLowerCase().includes(q) ||
        (req.supportId && req.supportId.toLowerCase().includes(q));

      const matchesStatus = statusFilter === "all" || req.status === statusFilter;
      const matchesType = typeFilter === "all" || req.reqType === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [requirements, searchQuery, statusFilter, typeFilter]);

  // Multi-select toggle
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const currentFilteredIds = filteredRequirements.map((r) => r.id);
    const allSelected = currentFilteredIds.length > 0 && currentFilteredIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !currentFilteredIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...currentFilteredIds])));
    }
  };

  const handleBulkStatusChange = (status: "Open" | "Processing" | "Closed") => {
    if (selectedIds.length === 0) return;
    onBulkUpdateStatus(selectedIds, status);
    setSelectedIds([]);
  };

  const handleBulkDeleteClick = () => {
    if (selectedIds.length === 0) return;
    if (confirm(`Are you sure you want to delete ${selectedIds.length} requirements permanently? This cannot be undone.`)) {
      onBulkDelete(selectedIds);
      setSelectedIds([]);
    }
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6 text-left animate-in fade-in duration-200">
      
      {/* 1. Header & Quick Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent font-bold">
              <Package className="h-4 w-4" />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Industrial Requirements & Quotations
            </h2>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Manage all buyer requirements, complete A-to-Z contact details, status workflow, and supplier quotes.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold transition-colors cursor-pointer self-start sm:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5 text-accent" />
          <span>Refresh List</span>
        </button>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total */}
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <span className="text-[11px] font-bold text-muted-foreground uppercase">Total Requirements</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-black text-foreground">{metrics.total}</span>
            <span className="text-xs text-muted-foreground font-semibold">Active in DB</span>
          </div>
        </div>

        {/* Open */}
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-4 shadow-xs">
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Open (सक्रिय)</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">{metrics.open}</span>
            <span className="text-[11px] text-muted-foreground">Accepting Quotes</span>
          </div>
        </div>

        {/* Processing */}
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.04] p-4 shadow-xs">
          <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 uppercase">Processing</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">{metrics.processing}</span>
            <span className="text-[11px] text-muted-foreground">Under Review</span>
          </div>
        </div>

        {/* Closed */}
        <div className="rounded-2xl border border-slate-500/20 bg-slate-500/[0.04] p-4 shadow-xs">
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">Closed (पूर्ण)</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-black text-slate-700 dark:text-slate-300">{metrics.closed}</span>
            <span className="text-[11px] text-muted-foreground">Completed</span>
          </div>
        </div>

        {/* Total Quotes */}
        <div className="col-span-2 lg:col-span-1 rounded-2xl border border-accent/25 bg-accent/[0.05] p-4 shadow-xs">
          <span className="text-[11px] font-bold text-accent uppercase">Quotes Received</span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl sm:text-3xl font-black text-accent">{metrics.totalQuotes}</span>
            <span className="text-[11px] text-muted-foreground">Supplier Offers</span>
          </div>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="rounded-2xl border border-border bg-card p-3 sm:p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, requester name, phone, email, category, ID..."
            className="w-full rounded-xl border border-border bg-background pl-9 pr-3.5 py-2 text-xs sm:text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all placeholder:text-muted-foreground"
          />
        </div>

        {/* Filter: Status */}
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Statuses ({metrics.total})</option>
            <option value="Open">Open ({metrics.open})</option>
            <option value="Processing">Processing ({metrics.processing})</option>
            <option value="Closed">Closed ({metrics.closed})</option>
          </select>

          {/* Filter: Type */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs font-semibold outline-none focus:border-accent cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="product">📦 Product</option>
            <option value="service">⚙️ Service</option>
          </select>
        </div>
      </div>

      {/* 4. Bulk Action Floating / Top Bar (Shown when items are selected) */}
      {selectedIds.length > 0 && (
        <div className="rounded-2xl bg-slate-900 text-white p-3 sm:p-4 shadow-xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-accent-foreground text-xs font-black">
              {selectedIds.length}
            </span>
            <span>Requirements Selected</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">Set Status:</span>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("Open")}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600/50 cursor-pointer"
            >
              Open
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("Processing")}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-600/30 text-blue-400 border border-blue-500/40 hover:bg-blue-600/50 cursor-pointer"
            >
              Processing
            </button>
            <button
              type="button"
              onClick={() => handleBulkStatusChange("Closed")}
              className="px-2.5 py-1 text-xs font-bold rounded-lg bg-slate-700 text-slate-300 border border-slate-600 hover:bg-slate-600 cursor-pointer"
            >
              Closed
            </button>

            <div className="h-4 w-[1px] bg-slate-700 mx-1" />

            <button
              type="button"
              onClick={handleBulkDeleteClick}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold rounded-lg bg-rose-600 hover:bg-rose-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Bulk Delete ({selectedIds.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-2 py-1 text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* 5. Requirements List / Cards */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        {/* Table Header Controls */}
        <div className="border-b border-border/80 px-4 py-3 bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={
                filteredRequirements.length > 0 &&
                filteredRequirements.every((r) => selectedIds.includes(r.id))
              }
              onChange={toggleSelectAll}
              className="h-4 w-4 rounded text-accent cursor-pointer"
              title="Select / Deselect All"
            />
            <span className="text-xs font-bold text-muted-foreground uppercase">
              Showing {filteredRequirements.length} of {requirements.length} Requirements
            </span>
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDeleteClick}
              className="text-xs font-bold text-destructive hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}
        </div>

        {filteredRequirements.length === 0 ? (
          <div className="p-8 sm:p-12 text-center text-muted-foreground">
            <Package className="h-10 w-10 mx-auto text-muted-foreground/40 mb-2" />
            <h4 className="text-sm font-bold text-foreground">No requirements found</h4>
            <p className="text-xs mt-1">Try adjusting your keyword or filters.</p>
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {filteredRequirements.map((req) => {
              const isSelected = selectedIds.includes(req.id);
              const isService = req.reqType === "service";
              const quotesCount = req.quotes?.length || 0;

              return (
                <div
                  key={req.id}
                  className={`p-4 sm:p-5 transition-colors ${
                    isSelected ? "bg-accent/[0.04]" : "hover:bg-secondary/20"
                  }`}
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    
                    {/* Left: Checkbox + Ref + Details */}
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(req.id)}
                        className="mt-1 h-4 w-4 rounded text-accent cursor-pointer shrink-0"
                      />

                      <div className="min-w-0 flex-1 space-y-1.5">
                        {/* Badges Row */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-black text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md">
                            {req.id}
                          </span>

                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                            isService
                              ? "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
                              : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
                          }`}>
                            {isService ? <Wrench className="h-3 w-3" /> : <Package className="h-3 w-3" />}
                            <span className="capitalize">{req.reqType}</span>
                          </span>

                          <span className="text-[11px] font-medium text-muted-foreground">
                            • {req.category}
                          </span>

                          {/* Urgency */}
                          {req.urgency && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                              req.urgency.toLowerCase().includes("immediate")
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25"
                                : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/25"
                            }`}>
                              Needed: {req.urgency}
                            </span>
                          )}

                          {/* Quantity (products only) */}
                          {!isService && req.quantity && (
                            <span className="text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                              Qty: {req.quantity}
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-base font-bold text-foreground leading-snug">
                          {req.title}
                        </h3>

                        {/* Buyer Info Summary (A-to-Z details) */}
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-bold text-foreground flex items-center gap-1">
                            {req.requesterType === "company" ? <Building2 className="h-3.5 w-3.5 text-accent" /> : <User className="h-3.5 w-3.5 text-accent" />}
                            <span>{req.requesterName}</span>
                            {req.contactPerson && req.contactPerson !== req.requesterName && (
                              <span className="font-normal text-muted-foreground">({req.contactPerson})</span>
                            )}
                          </span>

                          {req.supportId && (
                            <span className="font-mono text-primary font-bold">
                              ID: {req.supportId}
                            </span>
                          )}

                          <a href={`tel:${req.phone}`} className="hover:text-accent font-semibold flex items-center gap-1">
                            <Phone className="h-3 w-3 text-accent" />
                            <span>{req.phone}</span>
                          </a>

                          <a href={`mailto:${req.email}`} className="hover:text-accent flex items-center gap-1 truncate max-w-[200px]">
                            <Mail className="h-3 w-3 text-accent" />
                            <span className="truncate">{req.email}</span>
                          </a>

                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-accent" />
                            <span>{req.location}</span>
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Attached Quotes Badge + Status Selector + Actions */}
                    <div className="flex flex-wrap items-center gap-3 self-end lg:self-center shrink-0">
                      
                      {/* Attached Quotes Count Button */}
                      <button
                        type="button"
                        onClick={() => setViewingRequirement(req)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          quotesCount > 0
                            ? "bg-accent/10 hover:bg-accent/20 text-accent border-accent/30 shadow-xs"
                            : "bg-secondary text-muted-foreground border-border"
                        }`}
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{quotesCount} {quotesCount === 1 ? "Quote" : "Quotes"}</span>
                      </button>

                      {/* Status Selector Dropdown */}
                      <div className="relative">
                        <select
                          value={req.status}
                          onChange={(e) => onUpdateStatus(req.id, e.target.value as any)}
                          className={`rounded-xl px-2.5 py-1.5 text-xs font-bold border outline-none cursor-pointer ${
                            req.status === "Open"
                              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                              : req.status === "Processing"
                              ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30"
                              : "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-500/30"
                          }`}
                        >
                          <option value="Open">● Open (सक्रिय)</option>
                          <option value="Processing">● Processing</option>
                          <option value="Closed">● Closed (पूर्ण)</option>
                        </select>
                      </div>

                      {/* View Full Details Button */}
                      <button
                        type="button"
                        onClick={() => setViewingRequirement(req)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-border bg-card hover:bg-secondary text-xs font-bold text-foreground transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5 text-accent" />
                        <span>View Details</span>
                      </button>

                      {/* Single Delete Button */}
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete requirement "${req.title}" (${req.id})?`)) {
                            onDelete(req.id, req.title);
                          }
                        }}
                        className="p-1.5 rounded-xl border border-border text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                        title="Delete Requirement"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {viewingRequirement && (
        <RequirementDetailAdminModal
          requirement={viewingRequirement}
          onClose={() => setViewingRequirement(null)}
          onUpdateStatus={(id, st) => {
            onUpdateStatus(id, st);
            setViewingRequirement((prev) => prev ? { ...prev, status: st } : null);
          }}
          onDelete={(id, title) => {
            onDelete(id, title);
            setViewingRequirement(null);
          }}
          onUpdateQuoteStatus={(quoteId, qStatus) => {
            onUpdateQuoteStatus(quoteId, qStatus);
            setViewingRequirement((prev) => {
              if (!prev) return null;
              return {
                ...prev,
                quotes: prev.quotes.map((q) => q.id === quoteId ? { ...q, status: qStatus } : q)
              };
            });
          }}
        />
      )}

    </div>
  );
}
