import { createFileRoute, Outlet, Link, useLocation } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { GraduationCap, Building2, Copy, Check, MessageCircle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/accounting")({
  head: () => ({
    meta: [
      { title: "Accounting Portal — Surat Support" },
      { 
        name: "description", 
        content: "Accounting placement & hiring portal for students and companies." 
      },
    ],
  }),
  component: AccountingLayout,
});

function AccountingLayout() {
  const location = useLocation();
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const isEmployer = location.pathname.includes("/accounting/employer") || location.pathname.includes("/accounting/hire-accountant");
  const activePath = isEmployer ? "/accounting/employer" : "/accounting/candidate";
  const activeFormTitle = isEmployer
    ? "Hire an Accountant Form"
    : "Accounting Job Seeker Form";
  const directUrl = origin ? `${origin}${activePath}` : activePath;

  const handleCopyLink = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(directUrl);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = directUrl;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopied(true);
      toast.success("Direct form URL copied!", {
        description: `Direct link for ${activeFormTitle} copied to clipboard.`,
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const handleShareWhatsApp = () => {
    const text = isEmployer
      ? `Looking to hire an Accountant in Surat Business Hub? Fill out the company requirement form here:\n${directUrl}`
      : `Looking for an Accounting Job in Surat Business Hub? Register your profile here:\n${directUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      {/* 2 Simple Selection Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
        <Link
          to="/accounting/candidate"
          className={`flex items-center justify-center gap-2.5 rounded-xl border p-4 text-sm sm:text-base font-bold transition-all cursor-pointer ${
            !isEmployer
              ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground hover:bg-secondary/40"
          }`}
        >
          <GraduationCap className="h-5 w-5 shrink-0" />
          <span>1. Looking for an Accounting Job</span>
        </Link>

        <Link
          to="/accounting/employer"
          className={`flex items-center justify-center gap-2.5 rounded-xl border p-4 text-sm sm:text-base font-bold transition-all cursor-pointer ${
            isEmployer
              ? "border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/20"
              : "border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground hover:bg-secondary/40"
          }`}
        >
          <Building2 className="h-5 w-5 shrink-0" />
          <span>2. Looking to Hire an Accountant</span>
        </Link>
      </div>

      {/* Share / Direct URL Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/70 bg-card/60 backdrop-blur px-4 py-3 shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-muted-foreground shrink-0">Direct Link:</span>
          <code className="text-xs font-mono font-medium text-primary bg-primary/10 border border-primary/20 rounded-md px-2 py-1 truncate select-all">
            {directUrl}
          </code>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary hover:text-primary transition-all cursor-pointer shadow-xs active:scale-95"
            title="Copy direct form URL to clipboard"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Link Copied!" : "Copy Link"}</span>
          </button>
          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366] text-[#25D366] hover:text-white border border-[#25D366]/30 px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95"
            title="Share direct form link via WhatsApp"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Share on WhatsApp</span>
          </button>
        </div>
      </div>

      {/* Direct Forms Container */}
      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
        <Outlet />
      </div>
    </div>
  );
}
