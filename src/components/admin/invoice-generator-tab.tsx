import React, { useState, useRef, useEffect, useMemo } from "react";
import { 
  FileText, 
  Download, 
  Printer, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Save, 
  Building2, 
  Calendar, 
  Check, 
  Clock, 
  Eye, 
  Sparkles,
  ChevronDown,
  Info,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2
} from "lucide-react";
import { toast } from "sonner";
import jsPDF from "jspdf";
import html2canvas from "html2canvas-pro";

export interface InvoiceItem {
  id: string;
  no: string;
  description: string;
  qty: string;
  price: string;
  total: string;
}

export interface InvoiceData {
  invoiceNr: string;
  date: string;
  dueDate: string;
  
  // Bill To
  clientContactPerson: string;
  clientBusinessName: string;
  clientAddress: string;
  clientEmail: string;
  
  // Payable To
  payableName: string;
  payableUdyam: string;
  payableAddress: string;
  payableEmail: string;
  
  // Line items
  items: InvoiceItem[];
  
  // Totals
  subtotal: string;
  discount: string;
  totalAmount: string;
  
  // Terms & Conditions
  terms: string[];
}

const DEFAULT_INVOICE: InvoiceData = {
  invoiceNr: "DS-INV-1101",
  date: "14/11/2026",
  dueDate: "23/11/2026",
  
  clientContactPerson: "Devanshi Harsh Soni",
  clientBusinessName: "Rajendra Studio & Photo Gifts",
  clientAddress: "A/23 Chitrakut, tulsidham chokdi, Opp. ICICI bank",
  clientEmail: "rajendracolorlab@gmail.com",
  
  payableName: "Surat Support Group",
  payableUdyam: "(UDYAM-GJ-06-0081255)",
  payableAddress: "A/65 Parthnagar, College road, Bholav (CT), Bharuch",
  payableEmail: "info@dahejsupport.com",
  
  items: [
    { id: "1", no: "1.", description: "Website Domain", qty: "1", price: "555/-", total: "555/-" },
    { id: "2", no: "2.", description: "Professional Mails", qty: "2", price: "150/-", total: "300/-" },
    { id: "3", no: "3.", description: "Website Development", qty: "1", price: "6645/-", total: "6645/-" },
    { id: "4", no: "4.", description: "Logo Design (Complimentary)", qty: "1", price: "00/-", total: "00/-" },
    { id: "5", no: "5.", description: "Business Card Design (Complimentary)", qty: "1", price: "00/-", total: "00/-" },
  ],
  
  subtotal: "7500/-",
  discount: "00/-",
  totalAmount: "7500/-",
  
  terms: [
    "The domain must be renewed annually. The renewal charges applicable at the time of renewal shall be borne by the client.",
    "Minor website updates and changes are included free of charge for one year from the date of website delivery.",
    "Any major modifications or additional features can be requested by contacting us. Charges for such changes will be determined based on the scope and complexity of the work.",
    "All payments must be made as per the agreed payment terms."
  ]
};

const STORAGE_KEY = "dahej_support_admin_invoices";

interface InvoiceGeneratorTabProps {
  businesses?: Array<{
    id: string;
    business: string;
    name?: string;
    address?: string;
    email?: string;
    phone?: string;
  }>;
}

export function InvoiceGeneratorTab({ businesses = [] }: InvoiceGeneratorTabProps) {
  const [invoice, setInvoice] = useState<InvoiceData>(DEFAULT_INVOICE);
  const [savedInvoices, setSavedInvoices] = useState<Array<InvoiceData & { savedAt: string }>>([]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<"editor" | "history">("editor");
  const [selectedDirectoryCompany, setSelectedDirectoryCompany] = useState<string>("");
  
  // Letterhead display control
  // Letterhead is ALWAYS visible in preview by default to see real alignment on the letterhead
  // When downloading/printing for physical letterhead, this is temporarily hidden so pure content prints!
  const [hideLetterheadForExport, setHideLetterheadForExport] = useState<boolean>(false);
  const [previewScale, setPreviewScale] = useState<number>(0.75);
  const [zoomMode, setZoomMode] = useState<"fit" | "100%">("fit");

  const containerRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  // Responsive scale calculation to ensure exact 1:1.4142 A4 proportions without horizontal squishing
  useEffect(() => {
    const handleResize = () => {
      if (zoomMode === "100%") {
        setPreviewScale(1);
        return;
      }
      if (containerRef.current) {
        const availableWidth = containerRef.current.clientWidth - 32;
        const calculatedScale = Math.min(1, availableWidth / 794);
        setPreviewScale(Math.max(0.4, calculatedScale));
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [zoomMode]);

  // Load saved invoices from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSavedInvoices(parsed);
        }
      }
    } catch (err) {
      console.error("Failed to load saved invoices from localStorage", err);
    }
  }, []);

  // Helper to format currency values e.g. "7500/-"
  const formatCurrency = (val: number | string) => {
    const num = typeof val === "string" ? parseFloat(val.replace(/[^0-9.-]/g, "")) : val;
    if (isNaN(num)) return "00/-";
    return `${Math.round(num)}/-`;
  };

  // Auto-calculate subtotal and total when items or discount change
  const handleAutoCalculate = () => {
    let sum = 0;
    invoice.items.forEach((item) => {
      const rawPrice = parseFloat(item.price.replace(/[^0-9.-]/g, "")) || 0;
      const rawQty = parseFloat(item.qty.replace(/[^0-9.-]/g, "")) || 0;
      const lineTotal = rawPrice * (rawQty || 1);
      sum += lineTotal;
    });

    const rawDiscount = parseFloat(invoice.discount.replace(/[^0-9.-]/g, "")) || 0;
    const finalTotal = Math.max(0, sum - rawDiscount);

    setInvoice((prev) => ({
      ...prev,
      subtotal: formatCurrency(sum),
      totalAmount: formatCurrency(finalTotal)
    }));

    toast.success("Subtotal & Total Amount automatically recalculated!");
  };

  // Save current invoice to history
  const handleSaveInvoice = () => {
    try {
      const newEntry = {
        ...invoice,
        savedAt: new Date().toISOString()
      };
      const existing = savedInvoices.filter((inv) => inv.invoiceNr !== invoice.invoiceNr);
      const updated = [newEntry, ...existing];
      setSavedInvoices(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      toast.success(`Invoice ${invoice.invoiceNr} saved to history!`);
    } catch (err) {
      toast.error("Failed to save invoice.");
    }
  };

  // Load saved invoice
  const handleLoadInvoice = (saved: InvoiceData) => {
    setInvoice(saved);
    setActiveSubTab("editor");
    toast.success(`Loaded invoice ${saved.invoiceNr}`);
  };

  // Delete from history
  const handleDeleteSavedInvoice = (invoiceNr: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedInvoices.filter((inv) => inv.invoiceNr !== invoiceNr);
    setSavedInvoices(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    toast.success(`Invoice ${invoiceNr} deleted from history.`);
  };

  // Auto-fill from Directory company
  const handleSelectDirectoryCompany = (companyId: string) => {
    setSelectedDirectoryCompany(companyId);
    if (!companyId) return;
    const found = businesses.find((b) => b.id === companyId);
    if (found) {
      setInvoice((prev) => ({
        ...prev,
        clientBusinessName: found.business || prev.clientBusinessName,
        clientContactPerson: found.name || prev.clientContactPerson,
        clientAddress: found.address || prev.clientAddress,
        clientEmail: found.email || prev.clientEmail
      }));
      toast.success(`Loaded details for "${found.business}"`);
    }
  };

  // Reset to original template
  const handleResetToTemplate = () => {
    if (confirm("Reset invoice back to the default template layout and sample data?")) {
      setInvoice(DEFAULT_INVOICE);
      setSelectedDirectoryCompany("");
      toast.info("Invoice reset to template defaults.");
    }
  };

  // Create fresh invoice with new sequential invoice number
  const handleCreateNewInvoice = () => {
    const today = new Date();
    const d = String(today.getDate()).padStart(2, "0");
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const y = today.getFullYear();
    const formattedToday = `${d}/${m}/${y}`;

    const due = new Date();
    due.setDate(due.getDate() + 9);
    const dd = String(due.getDate()).padStart(2, "0");
    const dm = String(due.getMonth() + 1).padStart(2, "0");
    const dy = due.getFullYear();
    const formattedDue = `${dd}/${dm}/${dy}`;

    // Extract next invoice number
    let nextNum = 1102;
    if (invoice.invoiceNr.startsWith("DS-INV-")) {
      const cur = parseInt(invoice.invoiceNr.replace("DS-INV-", ""), 10);
      if (!isNaN(cur)) nextNum = cur + 1;
    }

    setInvoice({
      ...DEFAULT_INVOICE,
      invoiceNr: `DS-INV-${nextNum}`,
      date: formattedToday,
      dueDate: formattedDue,
      clientContactPerson: "",
      clientBusinessName: "",
      clientAddress: "",
      clientEmail: "",
      items: [
        { id: "1", no: "1.", description: "", qty: "1", price: "00/-", total: "00/-" },
      ],
      subtotal: "00/-",
      discount: "00/-",
      totalAmount: "00/-",
    });
    setSelectedDirectoryCompany("");
    toast.success(`Started new invoice: DS-INV-${nextNum}`);
  };

  // Download PDF (Strict A4 capture via html2canvas-pro with native OKLCH modern CSS color support)
  const handleDownloadPdf = async (includeLetterhead = false) => {
    const source = printRef.current || document.getElementById("printable-invoice");
    if (!source) {
      toast.error("Invoice element not found.");
      return;
    }

    setIsGeneratingPdf(true);
    const toastId = toast.loading(
      includeLetterhead
        ? "Generating digital invoice PDF with letterhead..."
        : "Generating official blank-margin letterhead PDF (A4)..."
    );

    // Deep clone the invoice DOM node to capture at exact unscaled A4 resolution (794px x 1123px)
    const clone = source.cloneNode(true) as HTMLElement;
    clone.id = "printable-invoice-export-clone";
    clone.style.position = "fixed";
    clone.style.left = "-9999px";
    clone.style.top = "0";
    clone.style.transform = "none";
    clone.style.margin = "0";
    clone.style.boxShadow = "none";
    clone.style.width = "794px";
    clone.style.height = "1123px";
    clone.style.minHeight = "1123px";
    clone.style.maxHeight = "1123px";
    clone.style.backgroundColor = "#ffffff";
    clone.style.zIndex = "-99999";
    clone.style.overflow = "hidden";

    // If downloading for physical letterhead, remove letterhead background image completely
    const bgImg = clone.querySelector("#letterhead-bg");
    if (!includeLetterhead) {
      if (bgImg) bgImg.remove();
    }

    // Clean up contenteditable indicators in the clone
    clone.querySelectorAll("[contenteditable]").forEach((el) => {
      el.removeAttribute("contenteditable");
    });

    document.body.appendChild(clone);

    try {
      // If digital PDF with letterhead, ensure image is loaded before rasterizing
      if (includeLetterhead) {
        const clonedBg = clone.querySelector<HTMLImageElement>("#letterhead-bg");
        if (clonedBg && !clonedBg.complete) {
          await new Promise<void>((resolve) => {
            clonedBg.onload = () => resolve();
            clonedBg.onerror = () => resolve();
            setTimeout(resolve, 800);
          });
        }
      }

      // html2canvas-pro natively parses and renders OKLCH, OKLAB, and modern CSS color spaces!
      const canvas = await html2canvas(clone, {
        scale: 2.5,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: "#ffffff",
        width: 794,
        height: 1123,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.98);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      // Strict single-page A4 dimensions: 210mm x 297mm
      pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");

      const fileName = includeLetterhead 
        ? `${invoice.invoiceNr || "INVOICE"}_Digital.pdf`
        : `${invoice.invoiceNr || "INVOICE"}.pdf`;

      pdf.save(fileName);

      toast.dismiss(toastId);
      toast.success(`Downloaded ${fileName} successfully!`);
    } catch (err: any) {
      console.error("PDF generation error:", err);
      toast.dismiss(toastId);
      toast.error(err?.message || "Failed to generate PDF. Please try Print instead.");
    } finally {
      if (document.body.contains(clone)) {
        document.body.removeChild(clone);
      }
      setIsGeneratingPdf(false);
    }
  };

  // Native Print (Letterhead background is strictly hidden via @media print CSS)
  const handlePrint = () => {
    window.print();
  };

  // Item row updater
  const updateItem = (index: number, field: keyof InvoiceItem, value: string) => {
    const updated = [...invoice.items];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-calculate line total if qty or price changes
    if (field === "qty" || field === "price") {
      const rawPrice = parseFloat(updated[index].price.replace(/[^0-9.-]/g, "")) || 0;
      const rawQty = parseFloat(updated[index].qty.replace(/[^0-9.-]/g, "")) || 0;
      if (rawPrice > 0) {
        updated[index].total = formatCurrency(rawPrice * (rawQty || 1));
      }
    }

    setInvoice((prev) => ({ ...prev, items: updated }));
  };

  // Add Item Row
  const handleAddItemRow = () => {
    const nextNo = `${invoice.items.length + 1}.`;
    const newItem: InvoiceItem = {
      id: String(Date.now()),
      no: nextNo,
      description: "",
      qty: "1",
      price: "00/-",
      total: "00/-"
    };
    setInvoice((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    toast.info("Added line item row.");
  };

  // Remove Item Row
  const handleRemoveItemRow = (index: number) => {
    if (invoice.items.length <= 1) {
      toast.error("Must have at least one line item row.");
      return;
    }
    const updated = invoice.items.filter((_, i) => i !== index).map((item, idx) => ({
      ...item,
      no: `${idx + 1}.`
    }));
    setInvoice((prev) => ({ ...prev, items: updated }));
  };

  return (
    <div className="flex flex-col gap-6 text-left animate-in fade-in duration-200">
      
      {/* Top Banner & Action Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent border border-accent/20">
              <FileText className="h-4 w-4" />
            </span>
            <h2 className="text-xl font-black text-foreground">
              Official Invoice Generator
            </h2>
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-black uppercase text-emerald-600 border border-emerald-500/20">
              Exact A4 Proportions
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Preview shows the real letterhead for perfect alignment. When you Print or Download, letterhead artwork is omitted so it prints onto your physical pre-printed letterhead paper!
          </p>
        </div>

        {/* Action Buttons Header */}
        <div className="flex flex-wrap items-center gap-2">
          {/* New Invoice */}
          <button
            type="button"
            onClick={handleCreateNewInvoice}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-secondary transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-accent" />
            <span>New Invoice</span>
          </button>

          {/* Save Invoice */}
          <button
            type="button"
            onClick={handleSaveInvoice}
            className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-secondary transition-colors"
          >
            <Save className="h-3.5 w-3.5 text-emerald-600" />
            <span>Save Invoice</span>
          </button>

          {/* Sub Tab Switcher: Editor / History */}
          <div className="flex items-center rounded-xl bg-secondary/80 p-1 border border-border/60">
            <button
              type="button"
              onClick={() => setActiveSubTab("editor")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === "editor" 
                  ? "bg-background text-foreground shadow-xs" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Invoice Editor
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab("history")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                activeSubTab === "history" 
                  ? "bg-background text-foreground shadow-xs" 
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Clock className="h-3 w-3" />
              <span>Saved History ({savedInvoices.length})</span>
            </button>
          </div>

          {/* Print on Letterhead Paper (Letterhead background omitted) */}
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 rounded-xl border border-primary/40 bg-card px-3.5 py-2 text-xs font-bold text-primary shadow-xs hover:bg-primary/10 transition-colors"
            title="Prints onto your physical pre-printed letterhead paper (without letterhead graphics)"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Print on Letterhead</span>
          </button>

          {/* Download PDF (Blank for Letterhead Paper) */}
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={() => handleDownloadPdf(false)}
            className="flex items-center gap-1.5 rounded-xl bg-accent hover:bg-accent/90 px-4 py-2 text-xs font-bold text-accent-foreground shadow-md transition-all active:scale-95 disabled:opacity-50"
            title="Download pure A4 PDF (No letterhead graphics) ready to print on physical letterhead"
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isGeneratingPdf ? "Generating..." : "Download PDF (For Letterhead)"}</span>
          </button>

          {/* Digital PDF with Letterhead (For emailing / WhatsApp) */}
          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={() => handleDownloadPdf(true)}
            className="flex items-center gap-1.5 rounded-xl border border-accent/40 bg-accent/10 hover:bg-accent/20 px-3.5 py-2 text-xs font-bold text-accent shadow-xs transition-all active:scale-95 disabled:opacity-50"
            title="Download complete PDF with Surat Support letterhead included (For digital emailing or WhatsApp)"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>Digital PDF (With Letterhead)</span>
          </button>
        </div>
      </div>

      {/* SAVED INVOICES HISTORY TAB */}
      {activeSubTab === "history" && (
        <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4 border-b border-border/60 pb-3">
            <div>
              <h3 className="font-bold text-foreground text-sm">Saved Invoice Records</h3>
              <p className="text-xs text-muted-foreground">Click any invoice to reload into the editor and preview.</p>
            </div>
            <span className="text-xs text-muted-foreground font-semibold">
              Total: {savedInvoices.length}
            </span>
          </div>

          {savedInvoices.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground text-xs">
              <FileText className="mx-auto h-8 w-8 opacity-30 mb-2" />
              No saved invoices found yet. Create and save an invoice from the Editor!
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {savedInvoices.map((saved) => (
                <div
                  key={saved.invoiceNr}
                  onClick={() => handleLoadInvoice(saved)}
                  className="rounded-xl border border-border/80 bg-secondary/30 p-4 transition-all hover:border-accent hover:bg-secondary/60 cursor-pointer flex flex-col justify-between gap-3 group"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-accent text-xs tracking-wide">
                        {saved.invoiceNr}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteSavedInvoice(saved.invoiceNr, e)}
                        className="text-muted-foreground hover:text-destructive p-1 transition-colors"
                        title="Delete from history"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-1 font-bold text-sm text-foreground line-clamp-1">
                      {saved.clientBusinessName || "Unnamed Business"}
                    </div>
                    <div className="text-xs text-muted-foreground line-clamp-1">
                      Attn: {saved.clientContactPerson || "Contact Person"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60 text-xs">
                    <span className="text-muted-foreground">
                      Date: <strong className="text-foreground">{saved.date}</strong>
                    </span>
                    <span className="font-bold text-foreground text-sm">
                      {saved.totalAmount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EDITOR & PREVIEW WORKSPACE */}
      {activeSubTab === "editor" && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* LEFT COLUMN: Input Form Controls (5 Cols on XL) */}
          <div className="xl:col-span-5 space-y-5">
            
            {/* Quick Fill from Directory */}
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-accent" />
                  <span>Quick Fill from Directory Client</span>
                </label>
                {selectedDirectoryCompany && (
                  <button
                    type="button"
                    onClick={() => setSelectedDirectoryCompany("")}
                    className="text-[10px] text-muted-foreground hover:text-foreground"
                  >
                    Clear
                  </button>
                )}
              </div>
              <select
                value={selectedDirectoryCompany}
                onChange={(e) => handleSelectDirectoryCompany(e.target.value)}
                className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground outline-none focus:border-accent"
              >
                <option value="">-- Choose registered company to auto-fill --</option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.business} {b.name ? `(${b.name})` : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Basic Invoice Meta (Invoice NR, Date, Due Date) */}
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold text-foreground">Invoice Metadata</span>
                <button
                  type="button"
                  onClick={handleResetToTemplate}
                  className="text-[10px] text-muted-foreground hover:text-accent flex items-center gap-1"
                >
                  <RotateCcw className="h-3 w-3" /> Reset Template
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Invoice NR</label>
                  <input
                    type="text"
                    value={invoice.invoiceNr}
                    onChange={(e) => setInvoice({ ...invoice, invoiceNr: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs font-bold text-foreground outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Date</label>
                  <input
                    type="text"
                    value={invoice.date}
                    onChange={(e) => setInvoice({ ...invoice, date: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-muted-foreground uppercase block mb-1">Due Date</label>
                  <input
                    type="text"
                    value={invoice.dueDate}
                    onChange={(e) => setInvoice({ ...invoice, dueDate: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            {/* Bill To & Payable To Section */}
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs space-y-4">
              {/* Bill To (Client) */}
              <div>
                <span className="text-xs font-bold text-foreground block mb-2">BILL TO (Client Details)</span>
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Contact Person (e.g. Devanshi Harsh Soni)"
                    value={invoice.clientContactPerson}
                    onChange={(e) => setInvoice({ ...invoice, clientContactPerson: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground font-semibold outline-none focus:border-accent placeholder:text-muted-foreground/60"
                  />
                  <input
                    type="text"
                    placeholder="Business Name (e.g. Rajendra Studio & Photo Gifts)"
                    value={invoice.clientBusinessName}
                    onChange={(e) => setInvoice({ ...invoice, clientBusinessName: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground font-semibold outline-none focus:border-accent placeholder:text-muted-foreground/60"
                  />
                  <input
                    type="text"
                    placeholder="Address (e.g. A/23 Chitrakut, tulsidham chokdi...)"
                    value={invoice.clientAddress}
                    onChange={(e) => setInvoice({ ...invoice, clientAddress: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent placeholder:text-muted-foreground/60"
                  />
                  <input
                    type="email"
                    placeholder="Client Email"
                    value={invoice.clientEmail}
                    onChange={(e) => setInvoice({ ...invoice, clientEmail: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent placeholder:text-muted-foreground/60"
                  />
                </div>
              </div>

              {/* Payable To (Surat Support Group) */}
              <div className="pt-3 border-t border-border/60">
                <span className="text-xs font-bold text-foreground block mb-2">PAYABLE TO</span>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={invoice.payableName}
                    onChange={(e) => setInvoice({ ...invoice, payableName: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground font-semibold outline-none focus:border-accent"
                  />
                  <input
                    type="text"
                    value={invoice.payableUdyam}
                    onChange={(e) => setInvoice({ ...invoice, payableUdyam: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                  <input
                    type="text"
                    value={invoice.payableAddress}
                    onChange={(e) => setInvoice({ ...invoice, payableAddress: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                  <input
                    type="email"
                    value={invoice.payableEmail}
                    onChange={(e) => setInvoice({ ...invoice, payableEmail: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background p-2 text-xs text-foreground outline-none focus:border-accent"
                  />
                </div>
              </div>
            </div>

            {/* Items Table Editor */}
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <span className="text-xs font-bold text-foreground">Line Items ({invoice.items.length})</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAutoCalculate}
                    className="text-[10px] text-accent hover:underline font-bold"
                  >
                    Auto-Calculate
                  </button>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-[10px] bg-secondary hover:bg-secondary/80 px-2 py-1 rounded-md text-foreground font-bold flex items-center gap-1"
                  >
                    <Plus className="h-3 w-3" /> Add Row
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {invoice.items.map((item, idx) => (
                  <div key={item.id} className="p-2.5 rounded-xl border border-border bg-secondary/20 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-muted-foreground">Item #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        className="text-destructive hover:text-destructive/80 p-0.5"
                        title="Delete row"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Item Description"
                      value={item.description}
                      onChange={(e) => updateItem(idx, "description", e.target.value)}
                      className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground outline-none focus:border-accent"
                    />
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[9px] text-muted-foreground uppercase font-bold block">Qty</label>
                        <input
                          type="text"
                          value={item.qty}
                          onChange={(e) => updateItem(idx, "qty", e.target.value)}
                          className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground outline-none focus:border-accent text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-muted-foreground uppercase font-bold block">Price</label>
                        <input
                          type="text"
                          value={item.price}
                          onChange={(e) => updateItem(idx, "price", e.target.value)}
                          className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground outline-none focus:border-accent text-center"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] text-muted-foreground uppercase font-bold block">Total</label>
                        <input
                          type="text"
                          value={item.total}
                          onChange={(e) => updateItem(idx, "total", e.target.value)}
                          className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground outline-none focus:border-accent text-center font-bold"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotal & Discount */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-border/60">
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">Subtotal</label>
                  <input
                    type="text"
                    value={invoice.subtotal}
                    onChange={(e) => setInvoice({ ...invoice, subtotal: e.target.value })}
                    className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground font-bold text-center"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">Discount</label>
                  <input
                    type="text"
                    value={invoice.discount}
                    onChange={(e) => setInvoice({ ...invoice, discount: e.target.value })}
                    className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground text-center"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-muted-foreground uppercase font-bold block mb-1">Total Amount</label>
                  <input
                    type="text"
                    value={invoice.totalAmount}
                    onChange={(e) => setInvoice({ ...invoice, totalAmount: e.target.value })}
                    className="w-full rounded-md border border-accent bg-accent/10 p-1.5 text-xs text-accent font-black text-center"
                  />
                </div>
              </div>
            </div>

            {/* Terms and Conditions Editor */}
            <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-xs space-y-3">
              <span className="text-xs font-bold text-foreground block">Terms & Conditions (Editable)</span>
              <div className="space-y-2">
                {invoice.terms.map((term, tIdx) => (
                  <div key={tIdx} className="flex items-start gap-2">
                    <span className="text-xs font-bold text-muted-foreground mt-1.5 w-4 shrink-0">{tIdx + 1}.</span>
                    <textarea
                      rows={2}
                      value={term}
                      onChange={(e) => {
                        const updated = [...invoice.terms];
                        updated[tIdx] = e.target.value;
                        setInvoice({ ...invoice, terms: updated });
                      }}
                      className="w-full rounded-md border border-border bg-background p-1.5 text-xs text-foreground outline-none focus:border-accent resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: Real A4 Sheet Preview (7 Cols on XL) */}
          <div className="xl:col-span-7 flex flex-col items-center w-full">
            
            {/* Preview Toolbar with Zoom Controls & A4 Info */}
            <div className="w-full flex flex-wrap items-center justify-between pb-3 px-1 gap-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Eye className="h-4 w-4 text-accent" /> Real A4 Sheet View (210mm × 297mm)
                </span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">
                  Letterhead Preview Active
                </span>
              </div>

              {/* View Size Switcher (Fit to width / 100% full scale) */}
              <div className="flex items-center gap-1 bg-secondary/80 p-0.5 rounded-lg border border-border/60">
                <button
                  type="button"
                  onClick={() => setZoomMode("fit")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    zoomMode === "fit" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="Fit whole A4 sheet to screen"
                >
                  Fit View
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode("100%")}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                    zoomMode === "100%" ? "bg-background text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"
                  }`}
                  title="View at 100% full A4 resolution (794px width)"
                >
                  100% Size
                </button>
              </div>
            </div>

            {/* A4 Container Scaler (Locks 1:1.4142 proportion so it never gets squashed horizontally or stretched vertically) */}
            <div 
              ref={containerRef}
              className="w-full flex flex-col items-center justify-start bg-slate-900/5 dark:bg-black/30 p-3 sm:p-6 rounded-2xl border border-border/80 overflow-x-auto"
              style={{
                minHeight: zoomMode === "100%" ? "1160px" : `${Math.round(1123 * previewScale + 48)}px`
              }}
            >
              
              {/* Scale transform wrapper to guarantee exact A4 proportions without layout squishing */}
              <div
                style={{
                  width: "794px",
                  height: "1123px",
                  transform: `scale(${previewScale})`,
                  transformOrigin: "top center",
                  marginBottom: `${Math.round((previewScale - 1) * 1123)}px`,
                  flexShrink: 0
                }}
              >

                {/* EXACT REAL A4 SHEET (210mm x 297mm / 794px x 1123px) */}
                <div
                  id="printable-invoice"
                  ref={printRef}
                  style={{
                    width: "794px",
                    height: "1123px",
                    minHeight: "1123px",
                    maxHeight: "1123px",
                    boxSizing: "border-box",
                    backgroundColor: "#ffffff",
                    color: "#000000",
                    fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
                    position: "relative",
                    overflow: "hidden",
                    borderRadius: "2px",
                    boxShadow: "0 20px 40px -15px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(0, 0, 0, 0.08)"
                  }}
                  className="select-text"
                >

                  {/* 
                    OFFICIAL LETTERHEAD BACKGROUND (Preview Only):
                    Rendered in the preview so you can see exact alignment on the letterhead!
                    In @media print, this image is strictly hidden via CSS so it never prints onto physical letterhead!
                  */}
                  {!hideLetterheadForExport && (
                    <img
                      id="letterhead-bg"
                      src="/dahej-support-letterhead.png"
                      alt="Official Surat Support Letterhead"
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "794px",
                        height: "1123px",
                        objectFit: "fill",
                        pointerEvents: "none",
                        zIndex: 0
                      }}
                    />
                  )}

                  {/* INVOICE CONTENT CONTAINER (Locked in exact printable safe zone) */}
                  <div
                    style={{
                      position: "relative",
                      zIndex: 1,
                      paddingTop: "140px",   // Clean safe distance below the Surat Support logo (~37mm)
                      paddingLeft: "76px",   // Exact left margin matching PDF (10.35%)
                      paddingRight: "65px",  // Right margin
                      height: "100%",
                      boxSizing: "border-box",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-start"
                    }}
                  >

                    {/* 1. INVOICE TITLE */}
                    <div
                      style={{
                        fontSize: "30px",
                        fontWeight: "900",
                        letterSpacing: "0.26em",
                        color: "#000000",
                        lineHeight: "1",
                        textAlign: "left"
                      }}
                      contentEditable
                      suppressContentEditableWarning
                    >
                      INVOICE
                    </div>

                    {/* 2. INVOICE METADATA (INVOICE NR, DATE, DUE DATE) - Exactly under Title as in template */}
                    <div
                      style={{
                        marginTop: "14px",
                        width: "255px",
                        fontSize: "11px",
                        lineHeight: "1.3"
                      }}
                    >
                      {/* INVOICE NR */}
                      <div style={{ display: "flex", alignItems: "baseline", marginBottom: "5px" }}>
                        <span style={{ fontWeight: "700", width: "95px", fontSize: "10.5px", letterSpacing: "0.05em" }}>
                          INVOICE NR:
                        </span>
                        <div
                          style={{
                            flex: 1,
                            borderBottom: "1px solid #777777",
                            paddingBottom: "1px",
                            fontWeight: "500",
                            letterSpacing: "0.03em"
                          }}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => setInvoice({ ...invoice, invoiceNr: e.currentTarget.textContent || "" })}
                        >
                          {invoice.invoiceNr}
                        </div>
                      </div>

                      {/* DATE */}
                      <div style={{ display: "flex", alignItems: "baseline", marginBottom: "5px" }}>
                        <span style={{ fontWeight: "700", width: "95px", fontSize: "10.5px", letterSpacing: "0.05em" }}>
                          DATE:
                        </span>
                        <div
                          style={{
                            flex: 1,
                            borderBottom: "1px solid #777777",
                            paddingBottom: "1px",
                            fontWeight: "500"
                          }}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => setInvoice({ ...invoice, date: e.currentTarget.textContent || "" })}
                        >
                          {invoice.date}
                        </div>
                      </div>

                      {/* DUE DATE */}
                      <div style={{ display: "flex", alignItems: "baseline", marginBottom: "14px" }}>
                        <span style={{ fontWeight: "700", width: "95px", fontSize: "10.5px", letterSpacing: "0.05em" }}>
                          DUE DATE:
                        </span>
                        <div
                          style={{
                            flex: 1,
                            borderBottom: "1px solid #777777",
                            paddingBottom: "1px",
                            fontWeight: "500"
                          }}
                          contentEditable
                          suppressContentEditableWarning
                          onBlur={(e) => setInvoice({ ...invoice, dueDate: e.currentTarget.textContent || "" })}
                        >
                          {invoice.dueDate}
                        </div>
                      </div>
                    </div>

                    {/* 3. FULL WIDTH HORIZONTAL LINE - Spans across the entire page under Due Date */}
                    <div
                      style={{
                        borderBottom: "1.5px solid #222222",
                        marginBottom: "16px"
                      }}
                    />

                    {/* 4. BILL TO & PAYABLE TO - Two Columns directly below horizontal line */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        fontSize: "11px",
                        lineHeight: "1.35"
                      }}
                    >
                      {/* Left Column: BILL TO */}
                      <div style={{ width: "47%" }}>
                        <div style={{ fontWeight: "800", fontSize: "11px", letterSpacing: "0.08em", marginBottom: "5px" }}>
                          BILL TO:
                        </div>
                        <div style={{ lineHeight: "1.38" }}>
                          <div
                            style={{ fontWeight: "700", fontSize: "11.5px" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, clientContactPerson: e.currentTarget.textContent || "" })}
                          >
                            {invoice.clientContactPerson}
                          </div>
                          <div
                            style={{ fontWeight: "700", fontSize: "11.5px" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, clientBusinessName: e.currentTarget.textContent || "" })}
                          >
                            {invoice.clientBusinessName}
                          </div>
                          <div
                            style={{ fontSize: "11px", color: "#222222" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, clientAddress: e.currentTarget.textContent || "" })}
                          >
                            {invoice.clientAddress}
                          </div>
                          <div
                            style={{ fontSize: "11px", color: "#222222" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, clientEmail: e.currentTarget.textContent || "" })}
                          >
                            {invoice.clientEmail}
                          </div>
                        </div>
                      </div>

                      {/* Right Column: PAYABLE TO */}
                      <div style={{ width: "47%" }}>
                        <div style={{ fontWeight: "800", fontSize: "11px", letterSpacing: "0.08em", marginBottom: "5px" }}>
                          PAYABLE TO:
                        </div>
                        <div style={{ lineHeight: "1.38" }}>
                          <div
                            style={{ fontWeight: "700", fontSize: "11.5px" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, payableName: e.currentTarget.textContent || "" })}
                          >
                            {invoice.payableName}
                          </div>
                          <div
                            style={{ fontWeight: "600", fontSize: "11px" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, payableUdyam: e.currentTarget.textContent || "" })}
                          >
                            {invoice.payableUdyam}
                          </div>
                          <div
                            style={{ fontSize: "11px", color: "#222222" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, payableAddress: e.currentTarget.textContent || "" })}
                          >
                            {invoice.payableAddress}
                          </div>
                          <div
                            style={{ fontSize: "11px", color: "#222222" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => setInvoice({ ...invoice, payableEmail: e.currentTarget.textContent || "" })}
                          >
                            {invoice.payableEmail}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 5. LINE ITEMS TABLE (Exact Grid Borders, Widths & Heights) */}
                    <div style={{ marginTop: "22px" }}>
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          border: "1px solid #777777",
                          fontSize: "11px"
                        }}
                      >
                        <thead>
                          <tr style={{ borderBottom: "1px solid #777777", height: "30px" }}>
                            <th style={{ width: "7%", textAlign: "center", fontWeight: "800", letterSpacing: "0.05em", borderRight: "1px solid #777777" }}>
                              NO.
                            </th>
                            <th style={{ width: "47%", textAlign: "center", fontWeight: "800", letterSpacing: "0.08em", borderRight: "1px solid #777777" }}>
                              DESCRIPTION
                            </th>
                            <th style={{ width: "8%", textAlign: "center", fontWeight: "800", letterSpacing: "0.05em", borderRight: "1px solid #777777" }}>
                              QTY
                            </th>
                            <th style={{ width: "19%", textAlign: "center", fontWeight: "800", letterSpacing: "0.05em", borderRight: "1px solid #777777" }}>
                              PRICE
                            </th>
                            <th style={{ width: "19%", textAlign: "center", fontWeight: "800", letterSpacing: "0.05em" }}>
                              TOTAL
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {invoice.items.map((item, idx) => (
                            <tr
                              key={item.id}
                              style={{
                                borderBottom: "1px solid #777777",
                                height: "30px"
                              }}
                            >
                              {/* NO. */}
                              <td
                                style={{
                                  textAlign: "center",
                                  borderRight: "1px solid #777777",
                                  fontWeight: "600"
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                onBlur={(e) => updateItem(idx, "no", e.currentTarget.textContent || "")}
                              >
                                {item.no}
                              </td>

                              {/* DESCRIPTION */}
                              <td
                                style={{
                                  paddingLeft: "14px",
                                  paddingRight: "14px",
                                  borderRight: "1px solid #777777",
                                  fontWeight: "500"
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                onBlur={(e) => updateItem(idx, "description", e.currentTarget.textContent || "")}
                              >
                                {item.description}
                              </td>

                              {/* QTY */}
                              <td
                                style={{
                                  textAlign: "center",
                                  borderRight: "1px solid #777777"
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                onBlur={(e) => updateItem(idx, "qty", e.currentTarget.textContent || "")}
                              >
                                {item.qty}
                              </td>

                              {/* PRICE */}
                              <td
                                style={{
                                  textAlign: "center",
                                  borderRight: "1px solid #777777"
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                onBlur={(e) => updateItem(idx, "price", e.currentTarget.textContent || "")}
                              >
                                {item.price}
                              </td>

                              {/* TOTAL */}
                              <td
                                style={{
                                  textAlign: "center",
                                  fontWeight: "600"
                                }}
                                contentEditable
                                suppressContentEditableWarning
                                onBlur={(e) => updateItem(idx, "total", e.currentTarget.textContent || "")}
                              >
                                {item.total}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {/* 6. SUBTOTAL, DISCOUNT & TOTAL AMOUNT BLOCK (Right-Aligned) */}
                      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "12px" }}>
                        <div style={{ width: "35%", fontSize: "11px", lineHeight: "1.6" }}>
                          
                          {/* Subtotal */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              borderBottom: "1px solid #777777",
                              paddingBottom: "3px",
                              marginBottom: "5px"
                            }}
                          >
                            <span style={{ fontWeight: "500", letterSpacing: "0.04em" }}>subtotal:</span>
                            <span
                              style={{ fontWeight: "600" }}
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={(e) => setInvoice({ ...invoice, subtotal: e.currentTarget.textContent || "" })}
                            >
                              {invoice.subtotal}
                            </span>
                          </div>

                          {/* Discount */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              borderBottom: "1px solid #777777",
                              paddingBottom: "3px",
                              marginBottom: "5px"
                            }}
                          >
                            <span style={{ fontWeight: "500", letterSpacing: "0.04em" }}>discout:</span>
                            <span
                              style={{ fontWeight: "600" }}
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={(e) => setInvoice({ ...invoice, discount: e.currentTarget.textContent || "" })}
                            >
                              {invoice.discount}
                            </span>
                          </div>

                          {/* Total Amount */}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              borderBottom: "1px solid #777777",
                              paddingBottom: "3px",
                              fontWeight: "800",
                              fontSize: "11.5px"
                            }}
                          >
                            <span style={{ letterSpacing: "0.05em" }}>TOTAL AMOUNT:</span>
                            <span
                              contentEditable
                              suppressContentEditableWarning
                              onBlur={(e) => setInvoice({ ...invoice, totalAmount: e.currentTarget.textContent || "" })}
                            >
                              {invoice.totalAmount}
                            </span>
                          </div>

                        </div>
                      </div>
                    </div>

                    {/* 7. TERMS & CONDITIONS (Left-Aligned) */}
                    <div style={{ marginTop: "18px", fontSize: "10px", lineHeight: "1.4" }}>
                      <div style={{ fontWeight: "800", fontSize: "11px", marginBottom: "4px" }}>
                        Terms & Conditions
                      </div>
                      {invoice.terms.map((term, tIdx) => (
                        <div key={tIdx} style={{ display: "flex", alignItems: "flex-start", marginBottom: "3px" }}>
                          <span style={{ width: "16px", flexShrink: 0, fontWeight: "600" }}>{tIdx + 1}.</span>
                          <div
                            style={{ flex: 1, color: "#333333" }}
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) => {
                              const updated = [...invoice.terms];
                              updated[tIdx] = e.currentTarget.textContent || "";
                              setInvoice({ ...invoice, terms: updated });
                            }}
                          >
                            {term}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* 8. THANK YOU FOR YOUR PURCHASE (Right-Aligned under Terms) */}
                    <div style={{ marginTop: "24px", display: "flex", justifyContent: "flex-end" }}>
                      <div style={{ width: "48%", textAlign: "center" }}>
                        <div style={{ borderBottom: "1.5px solid #222222", marginBottom: "8px" }} />
                        <div
                          style={{
                            fontWeight: "800",
                            fontSize: "11.5px",
                            letterSpacing: "0.22em",
                            color: "#000000"
                          }}
                          contentEditable
                          suppressContentEditableWarning
                        >
                          THANK YOU FOR YOUR PURCHASE
                        </div>
                      </div>
                    </div>

                    {/* 
                      BOTTOM SAFE BLANK ZONE:
                      Leaves the bottom ~75mm completely blank so nothing ever touches:
                      - The Surat Support blue contact block on the left
                      - The signature line on the right
                      - The orange ribbon along the bottom!
                    */}

                  </div>

                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Global CSS for Print Mode to Strictly Omit Letterhead Background when Printing on Physical Letterhead */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden;
          }
          #printable-invoice, #printable-invoice * {
            visibility: visible;
          }
          /* Letterhead background image is strictly hidden in print mode */
          #letterhead-bg {
            display: none !important;
            visibility: hidden !important;
          }
          #printable-invoice {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            transform: none !important;
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            max-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            overflow: hidden !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

    </div>
  );
}
