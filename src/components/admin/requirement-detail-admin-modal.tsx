import { useState } from "react";
import { 
  X, Building2, User, Phone, Mail, MapPin, Tag, Package, Wrench, 
  Clock, ShieldCheck, CheckCircle2, AlertCircle, Trash2, Send, Check, 
  Copy, ExternalLink, Award, FileText, ChevronRight
} from "lucide-react";
import { toast } from "sonner";
import { AdminRequirement, AttachedQuote } from "@/lib/requirements-server";

interface RequirementDetailAdminModalProps {
  requirement: AdminRequirement;
  onClose: () => void;
  onUpdateStatus: (id: string, newStatus: "Open" | "Processing" | "Closed") => void;
  onDelete: (id: string, title: string) => void;
  onUpdateQuoteStatus: (quoteId: string, status: "submitted" | "selected" | "rejected") => void;
}

export function RequirementDetailAdminModal({
  requirement,
  onClose,
  onUpdateStatus,
  onDelete,
  onUpdateQuoteStatus
}: RequirementDetailAdminModalProps) {
  const [selectedQuoteTab, setSelectedQuoteTab] = useState<string | null>(null);

  const getStatusBadge = (status: AdminRequirement["status"]) => {
    switch (status) {
      case "Processing":
        return { label: "Processing (प्रक्रियाधीन)", color: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30" };
      case "Closed":
        return { label: "Closed (पूर्ण / बंद)", color: "bg-slate-500/15 text-slate-700 dark:text-slate-400 border-slate-500/30" };
      default:
        return { label: "Open (सक्रिय)", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" };
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const isService = requirement.reqType === "service";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-200 text-left">
      <div 
        className="relative w-full max-w-3xl rounded-3xl border border-border bg-card shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col text-card-foreground"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="relative border-b border-border/80 bg-gradient-to-r from-secondary/40 via-card to-secondary/30 p-5 sm:p-6 shrink-0">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="pr-10">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs font-black text-accent bg-accent/10 border border-accent/25 px-2.5 py-0.5 rounded-lg">
                {requirement.id}
              </span>
              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                isService 
                  ? "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20"
                  : "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20"
              }`}>
                {isService ? <Wrench className="h-3.5 w-3.5" /> : <Package className="h-3.5 w-3.5" />}
                <span className="capitalize">{requirement.reqType}</span>
              </span>
              <span className="text-[11px] font-bold text-foreground bg-secondary px-2.5 py-0.5 rounded-full border border-border">
                {requirement.category}
              </span>
              <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(requirement.status).color}`}>
                {getStatusBadge(requirement.status).label}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-foreground leading-snug">
              {requirement.title}
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1 font-medium">
                <Clock className="h-3.5 w-3.5 text-accent" />
                <span>Urgency: <strong className="text-foreground">{requirement.urgency}</strong></span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1 font-medium">
                <MapPin className="h-3.5 w-3.5 text-accent" />
                <span>{requirement.location}</span>
              </span>
              {!isService && requirement.quantity && (
                <>
                  <span>•</span>
                  <span className="font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-md border border-accent/20">
                    Qty: {requirement.quantity}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Quick Status Bar */}
          <div className="mt-4 pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted-foreground">Change Status:</span>
              <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border">
                {(["Open", "Processing", "Closed"] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onUpdateStatus(requirement.id, st)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      requirement.status === st
                        ? "bg-accent text-accent-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (confirm(`Are you sure you want to delete requirement "${requirement.title}" (${requirement.id})?`)) {
                  onDelete(requirement.id, requirement.title);
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold text-destructive hover:bg-destructive/10 border border-destructive/20 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Requirement</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">

          {/* SECTION 1: Complete Buyer / Requester Details (A to Z) */}
          <div className="rounded-2xl border border-border/80 bg-secondary/20 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-border/60 pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground">
                  Buyer / Requester Full Identity Details
                </h3>
              </div>
              <span className="text-[10px] font-bold text-muted-foreground uppercase bg-secondary px-2 py-0.5 rounded-md border border-border">
                {requirement.requesterType === "company" ? "🏢 Company Profile" : "👤 Individual"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <span className="text-muted-foreground block text-[11px]">Company / Requester Name:</span>
                <strong className="text-foreground text-sm font-bold flex items-center gap-1.5 mt-0.5">
                  {requirement.requesterName}
                  {requirement.isExistingMember && (
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-0.2 rounded-md font-bold">
                      Verified Member
                    </span>
                  )}
                </strong>
              </div>

              {requirement.supportId && (
                <div>
                  <span className="text-muted-foreground block text-[11px]">Surat Support ID:</span>
                  <strong className="text-primary font-mono text-sm font-black mt-0.5 block">
                    {requirement.supportId}
                  </strong>
                </div>
              )}

              {requirement.contactPerson && (
                <div>
                  <span className="text-muted-foreground block text-[11px]">Contact Person:</span>
                  <strong className="text-foreground font-semibold mt-0.5 block">
                    {requirement.contactPerson}
                  </strong>
                </div>
              )}

              <div>
                <span className="text-muted-foreground block text-[11px]">Phone / Mobile:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <a
                    href={`tel:${requirement.phone}`}
                    className="text-foreground font-bold hover:text-accent flex items-center gap-1"
                  >
                    <Phone className="h-3 w-3 text-accent" />
                    <span>{requirement.phone}</span>
                  </a>
                  <a
                    href={`https://wa.me/91${requirement.phone.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>

              <div>
                <span className="text-muted-foreground block text-[11px]">Verified Email:</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <a
                    href={`mailto:${requirement.email}?subject=Regarding%20Requirement%20${requirement.id}:%20${encodeURIComponent(requirement.title)}`}
                    className="text-foreground font-semibold hover:text-accent flex items-center gap-1 truncate"
                  >
                    <Mail className="h-3 w-3 text-accent" />
                    <span className="truncate">{requirement.email}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(requirement.email, "Email")}
                    className="p-1 text-muted-foreground hover:text-foreground"
                    title="Copy Email"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {requirement.gstNumber && (
                <div>
                  <span className="text-muted-foreground block text-[11px]">GSTIN Number:</span>
                  <strong className="font-mono text-foreground font-bold mt-0.5 block">
                    {requirement.gstNumber}
                  </strong>
                </div>
              )}

              {requirement.profession && (
                <div>
                  <span className="text-muted-foreground block text-[11px]">Profession:</span>
                  <strong className="text-foreground font-semibold mt-0.5 block">
                    {requirement.profession}
                  </strong>
                </div>
              )}

              <div className="sm:col-span-2">
                <span className="text-muted-foreground block text-[11px]">Address / Plant Location:</span>
                <p className="text-foreground font-medium mt-0.5 flex items-start gap-1">
                  <MapPin className="h-3.5 w-3.5 text-accent shrink-0 mt-0.5" />
                  <span>{requirement.address}</span>
                </p>
              </div>
            </div>
          </div>

          {/* SECTION 2: Detailed Requirement Specifications */}
          <div className="rounded-2xl border border-border/80 bg-card p-4 sm:p-5 space-y-2">
            <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Scope & Technical Specifications
            </h3>
            <div className="bg-secondary/30 p-3.5 rounded-xl border border-border/60 text-xs sm:text-sm text-foreground leading-relaxed whitespace-pre-line">
              {requirement.specification}
            </div>
          </div>

          {/* SECTION 3: Attached Quotes Submitted by Suppliers */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-border/80 pb-2">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-accent/15 text-accent font-black text-xs">
                  {requirement.quotes.length}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-foreground">
                    Attached Supplier Quotes
                  </h3>
                  <p className="text-[11px] text-muted-foreground">
                    All quotes submitted for this requirement. Admin can decide who to award the order to.
                  </p>
                </div>
              </div>
            </div>

            {requirement.quotes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border p-6 sm:p-8 text-center text-muted-foreground">
                <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground/60 mb-2" />
                <p className="text-xs sm:text-sm font-semibold">No quotes received yet for this requirement</p>
                <p className="text-[11px] mt-0.5">Suppliers browsing the directory can submit quotes using the "Request quote" button.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {requirement.quotes.map((quote) => {
                  const isSelected = quote.status === "selected";
                  const isRejected = quote.status === "rejected";

                  return (
                    <div 
                      key={quote.id}
                      className={`rounded-2xl border p-4 sm:p-5 transition-all space-y-3 ${
                        isSelected 
                          ? "border-emerald-500/50 bg-emerald-500/[0.04] shadow-sm ring-1 ring-emerald-500/30"
                          : isRejected
                          ? "border-border/60 bg-secondary/20 opacity-60"
                          : "border-border bg-card hover:border-accent/50 shadow-xs"
                      }`}
                    >
                      {/* Quote Card Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-primary bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">
                            {quote.id}
                          </span>
                          <h4 className="text-sm font-bold text-foreground">
                            {quote.supplierName}
                          </h4>
                          {isSelected && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                              <Award className="h-3 w-3" />
                              <span>Awarded / Selected</span>
                            </span>
                          )}
                        </div>

                        {/* Status selector for Quote */}
                        <div className="flex items-center gap-1.5 self-start sm:self-center">
                          <button
                            type="button"
                            onClick={() => onUpdateQuoteStatus(quote.id, "selected")}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                              isSelected
                                ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                                : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20"
                            }`}
                          >
                            ✓ Select Quote
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateQuoteStatus(quote.id, "submitted")}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                              quote.status === "submitted"
                                ? "bg-secondary text-foreground border-border font-extrabold"
                                : "text-muted-foreground hover:bg-secondary border-transparent"
                            }`}
                          >
                            Under Review
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateQuoteStatus(quote.id, "rejected")}
                            className={`px-2 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer ${
                              isRejected
                                ? "bg-destructive text-destructive-foreground border-destructive"
                                : "text-muted-foreground hover:text-destructive hover:bg-destructive/10 border-transparent"
                            }`}
                          >
                            Reject
                          </button>
                        </div>
                      </div>

                      {/* Contact & Timeline details */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-secondary/30 p-3 rounded-xl border border-border/60">
                        <div>
                          <span className="text-[11px] text-muted-foreground block">Phone Contact:</span>
                          <div className="flex items-center gap-1.5 mt-0.5 font-bold">
                            <a href={`tel:${quote.contactPhone}`} className="hover:text-accent flex items-center gap-1">
                              <Phone className="h-3 w-3 text-accent" />
                              <span>{quote.contactPhone}</span>
                            </a>
                            <a 
                              href={`https://wa.me/91${quote.contactPhone.replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] bg-emerald-500/10 text-emerald-600 px-1.5 py-0.5 rounded font-bold"
                            >
                              WA
                            </a>
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] text-muted-foreground block">Email Address:</span>
                          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                            <a href={`mailto:${quote.email}`} className="font-semibold hover:text-accent flex items-center gap-1 truncate">
                              <Mail className="h-3 w-3 text-accent shrink-0" />
                              <span className="truncate">{quote.email}</span>
                            </a>
                            {quote.isEmailVerified && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded border border-emerald-500/20 shrink-0" title="Email verified via OTP">
                                <ShieldCheck className="h-2.5 w-2.5" />
                                <span>Verified</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="text-[11px] text-muted-foreground block">Provide Within / Delivery:</span>
                          <strong className="text-accent font-bold mt-0.5 block">
                            {quote.deliveryTimeframe}
                          </strong>
                        </div>
                      </div>

                      {/* Supplier's Quote Specifications */}
                      {quote.specifications && (
                        <div className="text-xs bg-background/80 p-3 rounded-xl border border-border/60">
                          <span className="font-bold text-foreground block mb-0.5">Supplier's Offer / Specifications:</span>
                          <p className="text-muted-foreground whitespace-pre-line leading-relaxed">
                            {quote.specifications}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
                        <span>Submitted {new Date(quote.createdAt).toLocaleString()}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(
                            `Supplier: ${quote.supplierName}\nPhone: ${quote.contactPhone}\nEmail: ${quote.email}\nTimeline: ${quote.deliveryTimeframe}\nNotes: ${quote.specifications}`,
                            "Quote details"
                          )}
                          className="inline-flex items-center gap-1 text-accent hover:underline font-bold cursor-pointer"
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy Quote Summary</span>
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Modal Bottom Footer */}
        <div className="border-t border-border/80 p-4 bg-card flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-muted-foreground">
            Created: <strong className="text-foreground">{new Date(requirement.createdAt).toLocaleDateString()}</strong>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold rounded-xl bg-secondary text-foreground hover:bg-secondary/80 transition-colors cursor-pointer"
          >
            Close View
          </button>
        </div>

      </div>
    </div>
  );
}
