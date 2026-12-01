import React, { useState, useMemo } from "react";
import { 
  Mail, 
  Phone, 
  Star, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  ChevronDown, 
  AlertCircle,
  MessageSquare,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  RefreshCw
} from "lucide-react";
import { toast } from "sonner";
import { 
  InquiryItem, 
  FeedbackItem, 
  InquiryStatus,
  updateInquiryStatus, 
  deleteInquiry, 
  deleteInquiriesBulk,
  updateFeedbackStatus, 
  deleteFeedback, 
  deleteFeedbacksBulk 
} from "../../lib/business-store";

interface InquiriesTabProps {
  inquiries: InquiryItem[];
  feedbacks: FeedbackItem[];
  onRefresh?: () => void;
}

export function InquiriesTab({ inquiries, feedbacks, onRefresh }: InquiriesTabProps) {
  const [subTab, setSubTab] = useState<"general" | "feedback">("general");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "solved">("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Quick stats
  const totalInquiries = inquiries.length;
  const pendingInquiries = useMemo(() => inquiries.filter(i => (i.status || "pending") === "pending").length, [inquiries]);
  const solvedInquiries = useMemo(() => inquiries.filter(i => i.status === "solved").length, [inquiries]);

  const totalFeedbacks = feedbacks.length;
  const pendingFeedbacks = useMemo(() => feedbacks.filter(f => (f.status || "pending") === "pending").length, [feedbacks]);
  const solvedFeedbacks = useMemo(() => feedbacks.filter(f => f.status === "solved").length, [feedbacks]);

  const avgRating = useMemo(() => {
    if (!feedbacks.length) return "5.0";
    const sum = feedbacks.reduce((acc, f) => acc + (f.rating || 5), 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  // Filtered General Inquiries
  const filteredInquiries = useMemo(() => {
    return inquiries.filter(item => {
      const status = item.status || "pending";
      if (statusFilter !== "all" && status !== statusFilter) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        (item.email && item.email.toLowerCase().includes(q)) ||
        item.phone.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  // Filtered Feedbacks
  const filteredFeedbacks = useMemo(() => {
    return feedbacks.filter(item => {
      const status = item.status || "pending";
      if (statusFilter !== "all" && status !== statusFilter) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.feedback.toLowerCase().includes(q)
      );
    });
  }, [feedbacks, statusFilter, searchQuery]);

  // Copy helper
  const handleCopy = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success(`Copied ID "${id}" to clipboard`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Format date helper
  const formatDate = (timestamp: number) => {
    if (!timestamp) return "N/A";
    const d = new Date(timestamp);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Toggle single inquiry status
  const handleToggleInquiryStatus = (id: string, currentStatus: InquiryStatus) => {
    const newStatus: InquiryStatus = currentStatus === "solved" ? "pending" : "solved";
    const success = updateInquiryStatus(id, newStatus);
    if (success) {
      toast.success(`Inquiry marked as ${newStatus.toUpperCase()}!`);
      if (onRefresh) onRefresh();
    } else {
      toast.error("Failed to update status.");
    }
  };

  // Toggle single feedback status
  const handleToggleFeedbackStatus = (id: string, currentStatus: InquiryStatus) => {
    const newStatus: InquiryStatus = currentStatus === "solved" ? "pending" : "solved";
    const success = updateFeedbackStatus(id, newStatus);
    if (success) {
      toast.success(`Feedback marked as ${newStatus.toUpperCase()}!`);
      if (onRefresh) onRefresh();
    } else {
      toast.error("Failed to update status.");
    }
  };

  // Delete single inquiry
  const handleDeleteInquiry = (id: string, name: string) => {
    if (confirm(`Are you sure you want to permanently delete the inquiry from "${name}" (${id})?`)) {
      const success = deleteInquiry(id);
      if (success) {
        toast.success("Inquiry deleted successfully.");
        setSelectedIds(prev => prev.filter(x => x !== id));
        if (onRefresh) onRefresh();
      } else {
        toast.error("Failed to delete inquiry.");
      }
    }
  };

  // Delete single feedback
  const handleDeleteFeedback = (id: string, name: string) => {
    if (confirm(`Are you sure you want to permanently delete the feedback from "${name}" (${id})?`)) {
      const success = deleteFeedback(id);
      if (success) {
        toast.success("Feedback deleted successfully.");
        setSelectedIds(prev => prev.filter(x => x !== id));
        if (onRefresh) onRefresh();
      } else {
        toast.error("Failed to delete feedback.");
      }
    }
  };

  // Multi-select toggle
  const handleSelectAll = () => {
    const currentList = subTab === "general" ? filteredInquiries : filteredFeedbacks;
    if (selectedIds.length === currentList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(currentList.map(item => item.id));
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  // Bulk Mark Solved
  const handleBulkMarkSolved = () => {
    if (!selectedIds.length) return;
    let count = 0;
    if (subTab === "general") {
      selectedIds.forEach(id => {
        if (updateInquiryStatus(id, "solved")) count++;
      });
    } else {
      selectedIds.forEach(id => {
        if (updateFeedbackStatus(id, "solved")) count++;
      });
    }
    toast.success(`Marked ${count} item(s) as SOLVED!`);
    setSelectedIds([]);
    if (onRefresh) onRefresh();
  };

  // Bulk Mark Pending
  const handleBulkMarkPending = () => {
    if (!selectedIds.length) return;
    let count = 0;
    if (subTab === "general") {
      selectedIds.forEach(id => {
        if (updateInquiryStatus(id, "pending")) count++;
      });
    } else {
      selectedIds.forEach(id => {
        if (updateFeedbackStatus(id, "pending")) count++;
      });
    }
    toast.info(`Marked ${count} item(s) as PENDING.`);
    setSelectedIds([]);
    if (onRefresh) onRefresh();
  };

  // Bulk Delete
  const handleBulkDelete = () => {
    if (!selectedIds.length) return;
    if (confirm(`Are you sure you want to permanently delete ${selectedIds.length} selected ${subTab === "general" ? "inquiries" : "feedbacks"}? This cannot be undone.`)) {
      if (subTab === "general") {
        deleteInquiriesBulk(selectedIds);
      } else {
        deleteFeedbacksBulk(selectedIds);
      }
      toast.success(`Successfully deleted ${selectedIds.length} item(s).`);
      setSelectedIds([]);
      if (onRefresh) onRefresh();
    }
  };

  const currentList = subTab === "general" ? filteredInquiries : filteredFeedbacks;
  const isAllSelected = currentList.length > 0 && selectedIds.length === currentList.length;

  return (
    <div className="flex flex-col gap-5 sm:gap-6 animate-in fade-in duration-200 text-left">
      
      {/* Header Banner & Stats */}
      <section 
        className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
        style={{ boxShadow: "var(--shadow-card)" }}
      >
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent border border-accent/20 mb-2">
            <Mail className="h-3.5 w-3.5" /> Direct Inquiries & Feedback Center
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
            Customer Inquiries &amp; Reviews
          </h2>
          <p className="text-xs text-muted-foreground mt-1 max-w-xl">
            Track inquiries, update resolution status (Pending / Solved), and sync directly with PostgreSQL database.
          </p>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="flex flex-col items-center justify-center bg-secondary/60 border border-border/80 rounded-2xl px-4 py-2 min-w-[90px]">
            <span className="text-[10px] uppercase font-bold text-muted-foreground">Inquiries</span>
            <span className="text-base sm:text-lg font-black text-foreground">{totalInquiries}</span>
          </div>

          <div className="flex flex-col items-center justify-center bg-amber-500/10 border border-amber-500/20 rounded-2xl px-4 py-2 min-w-[90px]">
            <span className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400">Pending</span>
            <span className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400">
              {pendingInquiries + pendingFeedbacks}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center bg-emerald-500/10 border border-emerald-500/20 rounded-2xl px-4 py-2 min-w-[90px]">
            <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400">Solved</span>
            <span className="text-base sm:text-lg font-black text-emerald-600 dark:text-emerald-400">
              {solvedInquiries + solvedFeedbacks}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center bg-accent/10 border border-accent/20 rounded-2xl px-4 py-2 min-w-[90px]">
            <span className="text-[10px] uppercase font-bold text-accent">Avg Rating</span>
            <span className="text-base sm:text-lg font-black text-accent flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-accent" /> {avgRating}
            </span>
          </div>
        </div>
      </section>

      {/* Tab Switcher & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/80 pb-4">
        
        {/* Tab Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              setSubTab("general");
              setSelectedIds([]);
            }}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl sm:rounded-2xl transition-all cursor-pointer flex items-center gap-2 ${
              subTab === "general"
                ? "bg-accent text-white shadow-md shadow-accent/25"
                : "bg-card border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            <span>General Inquiries ({inquiries.length})</span>
            {pendingInquiries > 0 && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                subTab === "general" ? "bg-white/25 text-white" : "bg-amber-500 text-white"
              }`}>
                {pendingInquiries}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setSubTab("feedback");
              setSelectedIds([]);
            }}
            className={`px-4 py-2.5 text-xs font-bold rounded-xl sm:rounded-2xl transition-all cursor-pointer flex items-center gap-2 ${
              subTab === "feedback"
                ? "bg-accent text-white shadow-md shadow-accent/25"
                : "bg-card border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            <Star className="h-4 w-4" />
            <span>Feedback &amp; Reviews ({feedbacks.length})</span>
            {pendingFeedbacks > 0 && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                subTab === "feedback" ? "bg-white/25 text-white" : "bg-amber-500 text-white"
              }`}>
                {pendingFeedbacks}
              </span>
            )}
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-card border border-border rounded-xl px-3 py-1.5 text-xs">
            <Filter className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent text-xs font-semibold text-foreground outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="pending">⏳ Pending Only</option>
              <option value="solved">✓ Solved Only</option>
            </select>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[200px] sm:min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, Name, Email, Phone..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-border bg-card text-foreground placeholder:text-muted-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>
        </div>
      </div>

      {/* Bulk Actions Toolbar (Visible when 1+ selected) */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-accent/10 border border-accent/30 rounded-2xl p-3.5 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-2 text-xs font-bold text-accent">
            <CheckCircle2 className="h-4 w-4" />
            <span>{selectedIds.length} item(s) selected</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleBulkMarkSolved}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" /> Mark Solved
            </button>

            <button
              onClick={handleBulkMarkPending}
              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Clock className="h-3.5 w-3.5" /> Mark Pending
            </button>

            <button
              onClick={handleBulkDelete}
              className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete Selected
            </button>

            <button
              onClick={() => setSelectedIds([])}
              className="px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Bulk Select All Checkbox */}
      {currentList.length > 0 && (
        <div className="flex items-center justify-between px-2 text-xs text-muted-foreground">
          <label className="flex items-center gap-2 cursor-pointer select-none font-semibold hover:text-foreground">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={handleSelectAll}
              className="h-4 w-4 rounded border-border text-accent focus:ring-accent accent-accent cursor-pointer"
            />
            <span>Select All {subTab === "general" ? "Inquiries" : "Feedbacks"} ({currentList.length})</span>
          </label>

          <span className="text-[11px]">
            Showing {currentList.length} of {subTab === "general" ? inquiries.length : feedbacks.length} entries
          </span>
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. GENERAL INQUIRIES LIST                                  */}
      {/* ========================================================= */}
      {subTab === "general" && (
        <div className="grid gap-4 sm:gap-5 grid-cols-1 md:grid-cols-2">
          {filteredInquiries.length === 0 ? (
            <div className="col-span-full rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-10 sm:p-14 text-center">
              <MessageSquare className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-bold text-sm text-foreground">No Inquiries Found</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {searchQuery || statusFilter !== "all" 
                  ? "No general inquiries match your search or filter criteria." 
                  : "Customer inquiries submitted from the website contact page will appear here."}
              </p>
            </div>
          ) : (
            filteredInquiries.map((inq) => {
              const isSelected = selectedIds.includes(inq.id);
              const isSolved = inq.status === "solved";

              return (
                <div 
                  key={inq.id} 
                  className={`rounded-2xl sm:rounded-3xl border bg-card p-4 sm:p-5 shadow-sm transition-all duration-200 flex flex-col justify-between gap-3 relative ${
                    isSelected 
                      ? "border-accent ring-2 ring-accent/20 bg-accent/[0.02]" 
                      : "border-border hover:border-accent/40"
                  }`}
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex flex-col gap-3">
                    {/* Card Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(inq.id)}
                          className="mt-1 h-4 w-4 rounded border-border text-accent focus:ring-accent accent-accent cursor-pointer"
                        />
                        <div>
                          {/* Reference ID Pill */}
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                              {inq.id}
                            </span>
                            <button
                              onClick={() => handleCopy(inq.id)}
                              className="text-muted-foreground hover:text-accent transition-colors p-0.5"
                              title="Copy Reference ID"
                            >
                              {copiedId === inq.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                            </button>
                          </div>

                          <h4 className="font-bold text-sm text-foreground mt-1.5">{inq.name}</h4>
                          <span className="text-[10px] text-muted-foreground block">{formatDate(inq.timestamp)}</span>
                        </div>
                      </div>

                      {/* Status Toggle Badge */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleInquiryStatus(inq.id, inq.status || "pending")}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all border cursor-pointer active:scale-95 ${
                            isSolved
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20"
                          }`}
                          title={`Click to mark as ${isSolved ? "Pending" : "Solved"}`}
                        >
                          {isSolved ? "✓ Solved" : "⏳ Pending"}
                        </button>

                        <button
                          onClick={() => handleDeleteInquiry(inq.id, inq.name)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer shrink-0"
                          title="Delete Inquiry"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Message Box */}
                    <div className="text-xs text-foreground/90 bg-secondary/30 p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap break-words border border-border/50">
                      {inq.message}
                    </div>
                  </div>

                  {/* Contact Info Footer */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] pt-2.5 border-t border-border/50 mt-1">
                    <div className="flex items-center gap-1.5 truncate">
                      <Phone className="h-3.5 w-3.5 text-accent shrink-0" />
                      <a href={`tel:${inq.phone}`} className="font-semibold text-accent hover:underline">
                        {inq.phone}
                      </a>
                    </div>
                    {inq.email ? (
                      <div className="flex items-center gap-1.5 truncate">
                        <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <a href={`mailto:${inq.email}`} className="font-semibold text-foreground/80 hover:text-accent hover:underline truncate">
                          {inq.email}
                        </a>
                      </div>
                    ) : (
                      <div className="text-muted-foreground text-[10px]">No email provided</div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 2. FEEDBACK & REVIEWS LIST                                */}
      {/* ========================================================= */}
      {subTab === "feedback" && (
        <div className="grid gap-4 sm:gap-5 grid-cols-1 md:grid-cols-2">
          {filteredFeedbacks.length === 0 ? (
            <div className="col-span-full rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-10 sm:p-14 text-center">
              <Star className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
              <h3 className="font-bold text-sm text-foreground">No Feedback or Reviews Found</h3>
              <p className="text-xs text-muted-foreground mt-1">
                {searchQuery || statusFilter !== "all" 
                  ? "No feedbacks match your search or filter criteria." 
                  : "Feedback & reviews submitted by community users will appear here."}
              </p>
            </div>
          ) : (
            filteredFeedbacks.map((fb) => {
              const isSelected = selectedIds.includes(fb.id);
              const isSolved = fb.status === "solved";

              return (
                <div 
                  key={fb.id} 
                  className={`rounded-2xl sm:rounded-3xl border bg-card p-4 sm:p-5 shadow-sm transition-all duration-200 flex flex-col justify-between gap-3 relative ${
                    isSelected 
                      ? "border-accent ring-2 ring-accent/20 bg-accent/[0.02]" 
                      : "border-border hover:border-accent/40"
                  }`}
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex flex-col gap-3">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(fb.id)}
                          className="mt-1 h-4 w-4 rounded border-border text-accent focus:ring-accent accent-accent cursor-pointer"
                        />
                        <div>
                          {/* Reference ID Pill & Rating */}
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                              {fb.id}
                            </span>
                            <button
                              onClick={() => handleCopy(fb.id)}
                              className="text-muted-foreground hover:text-accent transition-colors p-0.5"
                              title="Copy Reference ID"
                            >
                              {copiedId === fb.id ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                            </button>
                            
                            <div className="flex items-center gap-0.5 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20 text-amber-500 font-bold text-[10px] ml-1">
                              <Star className="h-3 w-3 fill-amber-500" />
                              <span>{fb.rating}.0</span>
                            </div>
                          </div>

                          <h4 className="font-bold text-sm text-foreground mt-1.5">{fb.name}</h4>
                          <span className="text-[10px] text-muted-foreground block">{formatDate(fb.timestamp)}</span>
                        </div>
                      </div>

                      {/* Status Toggle Badge */}
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleFeedbackStatus(fb.id, fb.status || "pending")}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider transition-all border cursor-pointer active:scale-95 ${
                            isSolved
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/20"
                              : "bg-amber-500/10 text-amber-600 border-amber-500/30 hover:bg-amber-500/20"
                          }`}
                          title={`Click to mark as ${isSolved ? "Pending" : "Solved"}`}
                        >
                          {isSolved ? "✓ Solved" : "⏳ Pending"}
                        </button>

                        <button
                          onClick={() => handleDeleteFeedback(fb.id, fb.name)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors cursor-pointer shrink-0"
                          title="Delete Feedback"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Feedback Box */}
                    <div className="text-xs text-foreground/90 bg-secondary/30 p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap break-words border border-border/50">
                      {fb.feedback}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-2.5 border-t border-border/50 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      <a href={`mailto:${fb.email}`} className="font-semibold text-foreground/80 hover:text-accent hover:underline truncate">
                        {fb.email}
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

    </div>
  );
}
