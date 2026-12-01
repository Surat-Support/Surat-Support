import { useState, useEffect } from "react";
import { 
  Mail, 
  Key, 
  Send, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw, 
  Eye, 
  EyeOff, 
  ExternalLink,
  Info,
  Server,
  Workflow
} from "lucide-react";
import { toast } from "sonner";
import { 
  getAdminEmailSettings, 
  saveAdminEmailSettings, 
  testBrevoEmailConfig 
} from "../../lib/email";

export function EmailSettingsCard() {
  // Primary Account state (Main Website, OTP & Directory)
  const [primaryApiKey, setPrimaryApiKey] = useState("");
  const [primarySenderEmail, setPrimarySenderEmail] = useState("");
  const [primarySenderName, setPrimarySenderName] = useState("");
  const [showPrimaryApiKey, setShowPrimaryApiKey] = useState(false);
  const [isPrimaryConfigured, setIsPrimaryConfigured] = useState(false);

  // Secondary Account state (Dedicated Custom Workflows & Extra Processes)
  const [secondaryApiKey, setSecondaryApiKey] = useState("");
  const [secondarySenderEmail, setSecondarySenderEmail] = useState("");
  const [secondarySenderName, setSecondarySenderName] = useState("");
  const [showSecondaryApiKey, setShowSecondaryApiKey] = useState(false);
  const [isSecondaryConfigured, setIsSecondaryConfigured] = useState(false);

  // Loading & Action states
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isTestingPrimary, setIsTestingPrimary] = useState(false);
  const [isTestingSecondary, setIsTestingSecondary] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState("");

  // Load existing settings from database
  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const res = await getAdminEmailSettings();
      if (res) {
        // Primary
        setPrimaryApiKey(res.primary?.fullApiKey || res.fullApiKey || "");
        setPrimarySenderEmail(res.primary?.senderEmail || res.senderEmail || "official@dahejsupport.com");
        setPrimarySenderName(res.primary?.senderName || res.senderName || "Surat Support");
        setIsPrimaryConfigured(Boolean(res.primary?.isConfigured || res.isConfigured));

        // Secondary
        setSecondaryApiKey(res.secondary?.fullApiKey || "");
        setSecondarySenderEmail(res.secondary?.senderEmail || "");
        setSecondarySenderName(res.secondary?.senderName || "Surat Support (Job Desk)");
        setIsSecondaryConfigured(Boolean(res.secondary?.isConfigured));
      }
    } catch (err) {
      console.error("Failed to load email settings", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Save Settings to Database
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!primaryApiKey.trim()) {
      toast.error("Please enter a valid Primary Brevo API Key (Account 1).");
      return;
    }
    if (!primarySenderEmail.trim()) {
      toast.error("Please enter a valid Primary Sender Email.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await saveAdminEmailSettings({
        data: {
          primaryApiKey: primaryApiKey.trim(),
          primarySenderEmail: primarySenderEmail.trim().toLowerCase(),
          primarySenderName: primarySenderName.trim() || "Surat Support",
          secondaryApiKey: secondaryApiKey.trim(),
          secondarySenderEmail: secondarySenderEmail.trim().toLowerCase(),
          secondarySenderName: secondarySenderName.trim() || "Surat Support (Job Desk)",
        },
      });

      if (res && res.success) {
        toast.success("Email configuration synced & saved to database successfully!");
        await loadSettings();
      } else {
        toast.error(res?.error || "Failed to save email settings.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Server communication error.");
    } finally {
      setIsSaving(false);
    }
  };

  // Test Individual Account (Passes current input values directly to guarantee live sync)
  const handleTestAccount = async (target: "primary" | "secondary") => {
    if (!testEmailAddress.trim() || !testEmailAddress.includes("@")) {
      toast.error("Please enter a valid recipient email address in the test bar below.");
      return;
    }

    const isSec = target === "secondary";
    const keyToUse = isSec ? secondaryApiKey.trim() : primaryApiKey.trim();
    const senderEmailToUse = isSec ? secondarySenderEmail.trim() : primarySenderEmail.trim();
    const senderNameToUse = isSec ? secondarySenderName.trim() : primarySenderName.trim();

    if (!keyToUse) {
      toast.error(`Please enter Brevo API Key for ${isSec ? "Account 2" : "Account 1"} first.`);
      return;
    }
    if (!senderEmailToUse) {
      toast.error(`Please enter Sender Email for ${isSec ? "Account 2" : "Account 1"} first.`);
      return;
    }

    if (target === "primary") setIsTestingPrimary(true);
    if (target === "secondary") setIsTestingSecondary(true);

    try {
      const res = await testBrevoEmailConfig({
        data: {
          testEmail: testEmailAddress.trim().toLowerCase(),
          targetAccount: target,
          customApiKey: keyToUse,
          customSenderEmail: senderEmailToUse,
          customSenderName: senderNameToUse,
        },
      });

      if (res && res.success) {
        toast.success(
          `Test email sent successfully via ${isSec ? "Secondary Account 2" : "Primary Account 1"}! Check ${testEmailAddress}.`
        );
        // Refresh DB settings to keep UI completely in sync
        loadSettings();
      } else {
        toast.error(`Test email failed: ${res?.error || "Unknown error"}`);
      }
    } catch (err: any) {
      toast.error(`Test dispatch failed: ${err?.message || "Communication error"}`);
    } finally {
      if (target === "primary") setIsTestingPrimary(false);
      if (target === "secondary") setIsTestingSecondary(false);
    }
  };

  // Dynamic status evaluation
  const isPrimaryActive = Boolean(primaryApiKey.trim() && primarySenderEmail.trim());
  const isSecondaryActive = Boolean(secondaryApiKey.trim() && secondarySenderEmail.trim());

  return (
    <section 
      className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col gap-6 text-left" 
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
            <Mail className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-black text-base sm:text-lg text-foreground">
                Email Accounts &amp; API Configuration
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-600 border border-emerald-500/20">
                <CheckCircle2 className="h-3 w-3" /> Account 1 Active (Main Site)
              </span>
              {isSecondaryActive ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-extrabold text-blue-600 border border-blue-500/20">
                  <Workflow className="h-3 w-3" /> Account 2 Ready (Workflows)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground border border-border">
                  Account 2 Not Set
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Separate Brevo accounts for website operations (Account 1) and custom dedicated workflows (Account 2).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={loadSettings}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 self-start lg:self-auto rounded-xl border border-border hover:bg-secondary px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          title="Reload settings from Database"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-accent" : ""}`} />
          <span>Reload</span>
        </button>
      </div>

      {/* Info Callout: Architecture Overview */}
      <div className="p-4 rounded-2xl bg-secondary/30 border border-border/70 flex flex-col sm:flex-row items-start gap-3.5 text-xs text-muted-foreground leading-relaxed">
        <Info className="h-5 w-5 text-accent shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold text-foreground">
            Independent Email Architecture &amp; Direct Sync:
          </div>
          <p>
            <strong>Account 1 (Primary)</strong> handles all main website transactions (OTP verification, business registrations, admin approvals, and contact inquiries).<br />
            <strong>Account 2 (Secondary)</strong> is dedicated to custom workflows and specialized background jobs. Click <strong>Save Email Configuration</strong> to sync credentials directly to database!
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <RefreshCw className="h-5 w-5 animate-spin text-accent" />
          <span>Loading email configuration...</span>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {/* Side-by-Side Account Configuration Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* ==================================================== */}
            {/* ACCOUNT 1: PRIMARY ACCOUNT (MAIN WEBSITE) */}
            {/* ==================================================== */}
            <div className="rounded-2xl border border-border bg-secondary/15 p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                {/* Account 1 Header */}
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 rounded-xl bg-orange-500/10 text-orange-600 font-black text-xs flex items-center justify-center">
                      <Server className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="font-black text-xs sm:text-sm text-foreground">
                        Account 1: Main Website &amp; Directory
                      </h4>
                      <span className="text-[10px] text-muted-foreground">OTPs, Registrations, Approvals &amp; Contact Forms</span>
                    </div>
                  </div>
                  {isPrimaryActive ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="h-3 w-3" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                      <AlertCircle className="h-3 w-3" /> Missing Key
                    </span>
                  )}
                </div>

                {/* API Key 1 */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                      <Key className="h-3 w-3 text-accent" />
                      Brevo API Key (Account 1) <span className="text-destructive">*</span>
                    </label>
                    <a
                      href="https://app.brevo.com/settings/keys/api"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold text-accent hover:underline inline-flex items-center gap-1"
                    >
                      Brevo API Page <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showPrimaryApiKey ? "text" : "password"}
                      required
                      placeholder="xkeysib-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      value={primaryApiKey}
                      onChange={(e) => setPrimaryApiKey(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 pr-10 font-mono text-xs text-foreground outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPrimaryApiKey(!showPrimaryApiKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                      title={showPrimaryApiKey ? "Hide Key" : "Show Key"}
                    >
                      {showPrimaryApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Sender Email 1 & Sender Name 1 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide">
                      Sender Email 1 <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="official@suratsupport.com"
                      value={primarySenderEmail}
                      onChange={(e) => setPrimarySenderEmail(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 text-xs font-mono text-foreground outline-none focus:border-accent"
                    />
                    <span className="text-[10px] text-muted-foreground">
                      Must be verified in Brevo
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide">
                      Sender Display Name 1
                    </label>
                    <input
                      type="text"
                      placeholder="Surat Support"
                      value={primarySenderName}
                      onChange={(e) => setPrimarySenderName(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 text-xs text-foreground outline-none focus:border-accent"
                    />
                    <span className="text-[10px] text-muted-foreground">
                      Display sender name
                    </span>
                  </div>
                </div>
              </div>

              {/* Account 1 Action Footer */}
              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-[11px] text-muted-foreground">
                  Scope: <strong className="text-foreground">Website Live Emails</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleTestAccount("primary")}
                  disabled={isTestingPrimary || !primaryApiKey.trim() || !primarySenderEmail.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border hover:bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className={`h-3 w-3 ${isTestingPrimary ? "animate-spin" : ""}`} />
                  <span>{isTestingPrimary ? "Sending..." : "Test Account 1"}</span>
                </button>
              </div>
            </div>

            {/* ==================================================== */}
            {/* ACCOUNT 2: SECONDARY ACCOUNT (CUSTOM PROCESSES) */}
            {/* ==================================================== */}
            <div className="rounded-2xl border border-border bg-secondary/15 p-4 sm:p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                {/* Account 2 Header */}
                <div className="flex items-center justify-between pb-3 border-b border-border/60">
                  <div className="flex items-center gap-2">
                    <span className="h-7 w-7 rounded-xl bg-blue-500/10 text-blue-600 font-black text-xs flex items-center justify-center">
                      <Workflow className="h-4 w-4" />
                    </span>
                    <div>
                      <h4 className="font-black text-xs sm:text-sm text-foreground">
                        Account 2: Dedicated &amp; Custom Workflows
                      </h4>
                      <span className="text-[10px] text-muted-foreground">Separate API for other processes &amp; services</span>
                    </div>
                  </div>
                  {isSecondaryActive ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-600 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="h-3 w-3" /> Ready
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-slate-500 bg-slate-500/10 border border-slate-500/20 px-2 py-0.5 rounded-full">
                      Optional / Add 2nd Key
                    </span>
                  )}
                </div>

                {/* API Key 2 */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide flex items-center gap-1">
                      <Key className="h-3 w-3 text-blue-500" />
                      Brevo API Key (Account 2)
                    </label>
                    <a
                      href="https://app.brevo.com/settings/keys/api"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] font-bold text-accent hover:underline inline-flex items-center gap-1"
                    >
                      Brevo API Page <ExternalLink className="h-2.5 w-2.5" />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      type={showSecondaryApiKey ? "text" : "password"}
                      placeholder="xkeysib-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      value={secondaryApiKey}
                      onChange={(e) => setSecondaryApiKey(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 pr-10 font-mono text-xs text-foreground outline-none focus:border-accent"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecondaryApiKey(!showSecondaryApiKey)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                      title={showSecondaryApiKey ? "Hide Key" : "Show Key"}
                    >
                      {showSecondaryApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Sender Email 2 & Sender Name 2 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide">
                      Sender Email 2
                    </label>
                    <input
                      type="email"
                      placeholder="jobs@suratsupport.com"
                      value={secondarySenderEmail}
                      onChange={(e) => setSecondarySenderEmail(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 text-xs font-mono text-foreground outline-none focus:border-accent"
                    />
                    <span className="text-[10px] text-muted-foreground">
                      Verified in 2nd Brevo account
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-[11px] text-muted-foreground uppercase tracking-wide">
                      Sender Display Name 2
                    </label>
                    <input
                      type="text"
                      placeholder="Job Handling Desk (Surat Support)"
                      value={secondarySenderName}
                      onChange={(e) => setSecondarySenderName(e.target.value)}
                      className="w-full rounded-xl border border-input bg-background p-2.5 text-xs text-foreground outline-none focus:border-accent"
                    />
                    <span className="text-[10px] text-muted-foreground">
                      Display sender name
                    </span>
                  </div>
                </div>
              </div>

              {/* Account 2 Action Footer */}
              <div className="pt-3 border-t border-border/60 flex items-center justify-between text-xs">
                <span className="text-[11px] text-muted-foreground">
                  Scope: <strong className="text-foreground">Custom Workflows &amp; APIs</strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleTestAccount("secondary")}
                  disabled={isTestingSecondary || !secondaryApiKey.trim() || !secondarySenderEmail.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border hover:bg-secondary px-3 py-1.5 text-xs font-semibold text-foreground transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className={`h-3 w-3 ${isTestingSecondary ? "animate-spin" : ""}`} />
                  <span>{isTestingSecondary ? "Sending..." : "Test Account 2"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Test & Save Combined Footer Bar */}
          <div className="p-4 sm:p-5 rounded-2xl bg-secondary/30 border border-border/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            {/* Test Email Input */}
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="email"
                placeholder="Enter recipient email (e.g. hetp82259@gmail.com) to test..."
                value={testEmailAddress}
                onChange={(e) => setTestEmailAddress(e.target.value)}
                className="flex-1 rounded-xl border border-input bg-background px-3.5 py-2.5 text-xs text-foreground outline-none focus:border-accent placeholder:text-muted-foreground"
              />
            </div>

            {/* Save All Button */}
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-orange-600 disabled:opacity-50 text-white px-7 py-2.5 text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Syncing &amp; Saving...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Save Email Configuration</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
