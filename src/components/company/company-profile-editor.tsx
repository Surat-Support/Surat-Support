import React, { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  Globe, 
  MessageSquare, 
  Navigation, 
  ShieldCheck, 
  Calendar, 
  FileText, 
  User, 
  Upload, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  Sparkles, 
  Edit3, 
  LogOut, 
  Save, 
  Loader2, 
  RotateCcw, 
  ExternalLink,
  ImageIcon,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Camera
} from "lucide-react";
import { toast } from "sonner";
import { CompanySession, clearCompanySession, setCompanySession } from "@/lib/company-auth";
import { updateCompanyProfile, fetchCompanyProfile } from "@/lib/company-profile-server";
import { CompanyProfilePreview, CompanyShowcaseData } from "./company-profile-preview";
import { CATEGORIES } from "@/lib/contacts";
import logoImg from "@/assets/logo.png";

interface CompanyProfileEditorProps {
  initialSession: CompanySession;
  onLogout: () => void;
}

export function CompanyProfileEditor({ initialSession, onLogout }: CompanyProfileEditorProps) {
  // Mobile active tab: "edit" or "preview"
  const [mobileTab, setMobileTab] = useState<"edit" | "preview">("edit");

  // Restrictions
  const MAX_PHOTOS = 5;
  const MAX_PHOTO_SIZE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB limit

  // Form State
  const [formData, setFormData] = useState<CompanyShowcaseData>({
    id: initialSession.id,
    business: initialSession.business || initialSession.name || "",
    name: initialSession.name || "",
    category: initialSession.category || "Industrial Business",
    sectors: initialSession.sectors || (initialSession.category ? [initialSession.category] : []),
    description: initialSession.description || "",
    phone: initialSession.phone || "",
    whatsapp: initialSession.whatsapp || initialSession.phone || "",
    email: initialSession.email || "",
    website: initialSession.website || "",
    logo: initialSession.logo || "",
    companyAddress: initialSession.companyAddress || initialSession.location || "",
    companyAddressLink: initialSession.companyAddressLink || "",
    uniqueId: initialSession.uniqueId || "",
    establishYear: initialSession.establishYear || "",
    gstNumber: initialSession.gstNumber || "",
    photos: initialSession.photos || [],
  });

  const [savedData, setSavedData] = useState<CompanyShowcaseData>({ ...formData });
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Sync freshest profile data from DB upon mount
  useEffect(() => {
    let isMounted = true;
    async function loadFresh() {
      setIsRefreshing(true);
      try {
        const res = await fetchCompanyProfile({
          data: {
            companyId: initialSession.id,
            uniqueId: initialSession.uniqueId,
          },
        });
        if (res?.success && res.company && isMounted) {
          const fresh = res.company;
          const freshData: CompanyShowcaseData = {
            id: fresh.id,
            business: fresh.business || fresh.name || "",
            name: fresh.name || "",
            category: fresh.category || "Industrial Business",
            sectors: fresh.sectors || (fresh.category ? [fresh.category] : []),
            description: fresh.description || "",
            phone: fresh.phone || "",
            whatsapp: fresh.whatsapp || fresh.phone || "",
            email: fresh.email || "",
            website: fresh.website || "",
            logo: fresh.logo || "",
            companyAddress: fresh.companyAddress || fresh.location || "",
            companyAddressLink: fresh.companyAddressLink || "",
            uniqueId: fresh.uniqueId || "",
            establishYear: fresh.establishYear || "",
            gstNumber: fresh.gstNumber || "",
            photos: fresh.photos || [],
          };
          setFormData(freshData);
          setSavedData(freshData);
          setCompanySession(fresh);
        }
      } catch (e) {
        console.warn("Could not fetch fresh profile on mount:", e);
      } finally {
        if (isMounted) setIsRefreshing(false);
      }
    }

    loadFresh();
    return () => {
      isMounted = false;
    };
  }, [initialSession.id, initialSession.uniqueId]);

  // Check if form has unsaved modifications
  const hasChanges = JSON.stringify(formData) !== JSON.stringify(savedData);

  // Input change helper
  const handleChange = (field: keyof CompanyShowcaseData, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Logo file upload handler
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file for the company logo.");
      return;
    }

    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      toast.error(`Logo is ${sizeMb} MB. Maximum allowed size is 1.5 MB.`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const rawUrl = event.target?.result as string;
      if (rawUrl) {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const maxDim = 400; // Optimal square size for logo
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);

          const compressedLogo = canvas.toDataURL("image/png");
          handleChange("logo", compressedLogo);
          toast.success("Company logo updated!");
        };
        img.src = rawUrl;
      }
    };
    reader.readAsDataURL(file);

    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  // Sector tag toggle
  const toggleSector = (sectorName: string) => {
    const current = formData.sectors || [];
    if (current.includes(sectorName)) {
      if (current.length === 1) {
        toast.error("At least one sector/category is required.");
        return;
      }
      const updated = current.filter((s) => s !== sectorName);
      handleChange("sectors", updated);
      if (formData.category === sectorName && updated.length > 0) {
        handleChange("category", updated[0]);
      }
    } else {
      handleChange("sectors", [...current, sectorName]);
    }
  };

  // Add photo via direct URL
  const handleAddImageUrl = () => {
    const currentPhotos = formData.photos || [];
    if (currentPhotos.length >= MAX_PHOTOS) {
      toast.error(`Maximum limit of ${MAX_PHOTOS} photos reached. Please delete an existing photo first.`);
      return;
    }

    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://") && !trimmed.startsWith("data:")) {
      toast.error("Please enter a valid image URL (e.g. https://...)");
      return;
    }

    if (trimmed.startsWith("data:") && trimmed.length > MAX_PHOTO_SIZE_BYTES * 1.37) {
      toast.error("Image data exceeds 1.5 MB size limit.");
      return;
    }

    handleChange("photos", [...currentPhotos, trimmed]);
    setNewImageUrl("");
    toast.success(`Photo added! (${currentPhotos.length + 1}/${MAX_PHOTOS})`);
  };

  // File upload handler (converts to base64 data URL with automatic resizing/compression)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const currentPhotos = formData.photos || [];
    if (currentPhotos.length >= MAX_PHOTOS) {
      toast.error(`Maximum limit of ${MAX_PHOTOS} photos reached. Please delete an existing photo first.`);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const availableSlots = MAX_PHOTOS - currentPhotos.length;
    const selectedFiles = Array.from(files);

    if (selectedFiles.length > availableSlots) {
      toast.warning(`You can only add ${availableSlots} more photo${availableSlots > 1 ? "s" : ""} (Max ${MAX_PHOTOS}). Only the first ${availableSlots} will be uploaded.`);
    }

    const filesToProcess = selectedFiles.slice(0, availableSlots);

    filesToProcess.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`"${file.name}" is not a valid image file.`);
        return;
      }

      // STRICT SIZE RESTRICTION: Max 1.5 MB per photo
      if (file.size > MAX_PHOTO_SIZE_BYTES) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        toast.error(`"${file.name}" is ${sizeMb} MB. Maximum allowed size is 1.5 MB per photo.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const rawUrl = event.target?.result as string;
        if (rawUrl) {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const maxDim = 1200;
            let width = img.width;
            let height = img.height;

            if (width > maxDim || height > maxDim) {
              if (width > height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx?.drawImage(img, 0, 0, width, height);

            const compressedUrl = canvas.toDataURL("image/jpeg", 0.85);
            setFormData((prev) => {
              const prevList = prev.photos || [];
              if (prevList.length >= MAX_PHOTOS) return prev;
              return {
                ...prev,
                photos: [...prevList, compressedUrl],
              };
            });
            toast.success(`Photo uploaded successfully!`);
          };
          img.src = rawUrl;
        }
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove photo
  const handleRemovePhoto = (index: number) => {
    const updated = (formData.photos || []).filter((_, i) => i !== index);
    handleChange("photos", updated);
    toast.info("Photo removed.");
  };

  // Move photo position (reordering)
  const handleMovePhoto = (fromIdx: number, toIdx: number) => {
    const list = [...(formData.photos || [])];
    if (toIdx < 0 || toIdx >= list.length) return;
    const [moved] = list.splice(fromIdx, 1);
    list.splice(toIdx, 0, moved);
    handleChange("photos", list);
  };

  // Make cover photo (moves to index 0)
  const handleSetCoverPhoto = (index: number) => {
    if (index === 0) return;
    handleMovePhoto(index, 0);
    toast.success("Set as primary cover photo!");
  };

  // Preset sample industrial photos
  const handleAddSamplePhotos = () => {
    const current = formData.photos || [];
    if (current.length >= MAX_PHOTOS) {
      toast.error(`Maximum ${MAX_PHOTOS} photos limit reached. Delete a photo to add new ones.`);
      return;
    }
    const samples = [
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
    ];
    const available = MAX_PHOTOS - current.length;
    const toAdd = samples.slice(0, available);
    handleChange("photos", [...current, ...toAdd]);
    toast.success(`Added ${toAdd.length} sample photo${toAdd.length > 1 ? "s" : ""}!`);
  };

  // Revert changes
  const handleReset = () => {
    setFormData({ ...savedData });
    toast.info("Changes reverted to last saved version.");
  };

  // SAVE CHANGES TO DATABASE
  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.business?.trim()) {
      toast.error("Company / Business Name cannot be empty.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateCompanyProfile({
        data: {
          companyId: initialSession.id,
          uniqueId: initialSession.uniqueId,
          email: initialSession.email,
          business: formData.business.trim(),
          name: (formData.name || formData.business).trim(),
          category: formData.category || "Industrial Business",
          sectors: formData.sectors || [formData.category || "Industrial Business"],
          description: formData.description || "",
          phone: formData.phone || "",
          whatsapp: formData.whatsapp || formData.phone || "",
          website: formData.website || "",
          logo: formData.logo || "",
          companyAddress: formData.companyAddress || "",
          companyAddressLink: formData.companyAddressLink || "",
          establishYear: formData.establishYear || "",
          gstNumber: formData.gstNumber || "",
          photos: formData.photos || [],
        },
      });

      if (res?.success && res.company) {
        setCompanySession(res.company);
        setSavedData({ ...formData });
        toast.success("Profile changes saved live to Surat Support Directory!");
      } else {
        toast.error(res?.error || "Failed to save profile. Please try again.");
      }
    } catch (err: any) {
      toast.error(err?.message || "Connection error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 text-foreground pb-20">
      
      {/* =========================================================================
          TOP NAVBAR & BRANDING BAR (NO COMPANY ID / SUPPORT ID DISPLAYED)
          ========================================================================= */}
      <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-md border-b border-border shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={logoImg} alt="Surat Support" className="h-9 sm:h-10 w-auto object-contain" />
              <div>
                <span className="text-[10px] font-extrabold text-accent uppercase tracking-wider block leading-none">
                  Company Portal
                </span>
                <span className="text-xs sm:text-sm font-bold text-foreground leading-tight">
                  Surat Support
                </span>
              </div>
            </Link>

            <span className="hidden sm:inline-block h-5 w-px bg-border mx-1" />

            <div className="hidden sm:flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3 w-3" />
                Verified Business
              </span>
            </div>
          </div>

          {/* Action buttons on top bar */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {hasChanges && (
              <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
                Unsaved edits
              </span>
            )}

            <button
              type="button"
              onClick={() => handleSave()}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground px-4 py-2 text-xs sm:text-sm font-bold shadow-sm transition-all duration-200 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Save Profile</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-xl border border-destructive/25 bg-destructive/5 hover:bg-destructive/10 px-3 py-2 text-xs font-bold text-destructive transition-colors cursor-pointer"
              title="Sign Out of Company Portal"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

          </div>

        </div>

        {/* Mobile Toggle Bar between Edit and Preview */}
        <div className="xl:hidden flex border-t border-border bg-card px-4 py-2 justify-center">
          <div className="grid grid-cols-2 p-1 bg-secondary rounded-xl w-full max-w-sm text-xs font-bold">
            <button
              type="button"
              onClick={() => setMobileTab("edit")}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
                mobileTab === "edit"
                  ? "bg-card text-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Edit3 className="h-3.5 w-3.5 text-accent" />
              <span>Edit Details</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("preview")}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg transition-all cursor-pointer ${
                mobileTab === "preview"
                  ? "bg-card text-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          MAIN SPLIT-SCREEN CONTAINER
          - Left: Authority to Edit Form (7 cols on desktop)
          - Right: Live Continuous Directory Preview (5 cols on desktop, sticky)
          ========================================================================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* =====================================================================
              LEFT COLUMN: PROFILE EDITOR FORM (7 Cols)
              ===================================================================== */}
          <div className={`xl:col-span-7 space-y-6 ${mobileTab === "preview" ? "hidden xl:block" : "block"}`}>
            
            {/* Header Title with quick tip */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-wider mb-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Company Profile Management</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                    Edit Your Company Profile
                  </h1>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                    Keep your logo, company name, showcase photos, and contact credentials up to date. Edits update live on the right and go live on Surat Support when you click <strong>Save Profile</strong>.
                  </p>
                </div>

                <Link
                  to="/directory"
                  target="_blank"
                  className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline shrink-0"
                >
                  <span>Public Directory</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* -----------------------------------------------------------------
                SECTION 1: BUSINESS IDENTITY & LOGO (ABOVE PHOTOS)
                ----------------------------------------------------------------- */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-5">
              
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Company Name, Logo & Categories
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Your official company brand and industrial sectors.
                  </p>
                </div>
                <Building2 className="h-5 w-5 text-accent" />
              </div>

              {/* Dedicated Logo Upload Box */}
              <div className="p-4 rounded-xl border border-border bg-muted/20 flex flex-col sm:flex-row items-center gap-4">
                
                {/* Logo Preview Avatar */}
                <div className="relative h-20 w-20 rounded-2xl border-2 border-dashed border-border bg-card flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
                  {formData.logo ? (
                    <img
                      src={formData.logo}
                      alt="Company Logo Preview"
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-muted-foreground p-1 text-center">
                      <Building2 className="h-7 w-7 text-accent" />
                      <span className="text-[10px] font-bold text-muted-foreground uppercase mt-1">No Logo</span>
                    </div>
                  )}
                </div>

                {/* Upload & Action Controls */}
                <div className="flex-1 space-y-1.5 text-center sm:text-left w-full">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-foreground block">
                      Company Official Logo
                    </label>
                    <p className="text-[11px] text-muted-foreground">
                      Square 1:1 ratio recommended (PNG, JPG, SVG, WEBP • Max 1.5 MB). Appears to the left of your company name on the directory card.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                      id="company-logo-file-input"
                    />
                    <label
                      htmlFor="company-logo-file-input"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-secondary hover:bg-secondary/80 border border-border px-3.5 py-1.5 text-xs font-bold text-foreground cursor-pointer transition-colors shadow-2xs"
                    >
                      <Camera className="h-3.5 w-3.5 text-accent" />
                      <span>{formData.logo ? "Change Logo" : "Upload Logo"}</span>
                    </label>

                    {formData.logo && (
                      <button
                        type="button"
                        onClick={() => {
                          handleChange("logo", "");
                          toast.info("Company logo removed.");
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-destructive hover:underline px-2 py-1 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>

              {/* Form Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Field 1: Business / Company Name */}
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-accent" />
                    <span>Company / Business Name *</span>
                  </label>
                  <input
                    type="text"
                    value={formData.business}
                    onChange={(e) => handleChange("business", e.target.value)}
                    placeholder="e.g. AKS Engineering Associates"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm font-bold text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>

                {/* Field 2: Owner / Contact Person */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-accent" />
                    <span>Owner / Authorized Contact Name</span>
                  </label>
                  <input
                    type="text"
                    value={formData.name || ""}
                    onChange={(e) => handleChange("name", e.target.value)}
                    placeholder="e.g. Rajesh Patel"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15"
                  />
                </div>

                {/* Field 3: Primary Category */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    <span>Primary Industry Category *</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const newCat = e.target.value;
                      handleChange("category", newCat);
                      const currentSectors = formData.sectors || [];
                      if (!currentSectors.includes(newCat)) {
                        handleChange("sectors", [newCat, ...currentSectors]);
                      }
                    }}
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm font-semibold text-foreground outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 cursor-pointer"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat.name} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Field 4: Established Year */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-accent" />
                    <span>Established Year</span>
                  </label>
                  <input
                    type="text"
                    value={formData.establishYear || ""}
                    onChange={(e) => handleChange("establishYear", e.target.value)}
                    placeholder="e.g. 2018"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm text-foreground outline-none focus:border-accent"
                  />
                </div>

                {/* Field 5: GST Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-accent" />
                    <span>GST Number (GSTIN)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.gstNumber || ""}
                    onChange={(e) => handleChange("gstNumber", e.target.value.toUpperCase())}
                    placeholder="24AAAAA0000A1Z5"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm font-mono font-bold uppercase text-foreground outline-none focus:border-accent"
                  />
                </div>

              </div>

              {/* Sectors / Sub-categories Multi-Tag Selector */}
              <div className="pt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                  All Operational Categories (Click to add or remove)
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1 border border-border rounded-xl bg-muted/20">
                  {CATEGORIES.map((cat) => {
                    const isSelected = (formData.sectors || []).includes(cat.name);
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => toggleSector(cat.name)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-accent text-accent-foreground shadow-2xs font-bold"
                            : "bg-card border border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
                        }`}
                      >
                        {isSelected && <Check className="h-3 w-3" />}
                        <span>{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* -----------------------------------------------------------------
                SECTION 2: SHOWCASE PHOTO GALLERY MANAGER (UP TO 5 PHOTOS)
                ----------------------------------------------------------------- */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-4">
              
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border">
                <div>
                  <div className="flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-accent" />
                    <h2 className="text-base font-bold text-foreground">
                      Company Showcase Photos
                    </h2>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      (formData.photos || []).length >= MAX_PHOTOS
                        ? "text-amber-700 bg-amber-500/15 border border-amber-500/30 dark:text-amber-400"
                        : "text-accent bg-accent/10 border border-accent/20"
                    }`}>
                      {(formData.photos || []).length} / {MAX_PHOTOS} Photos {(formData.photos || []).length >= MAX_PHOTOS ? "• Max Limit" : ""}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Images display in full without cropping. Maximum 5 photos, up to 1.5 MB each.
                  </p>
                </div>

                {(formData.photos || []).length < MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={handleAddSamplePhotos}
                    className="text-xs font-bold text-accent hover:underline self-start sm:self-auto cursor-pointer flex items-center gap-1"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Add Sample Photos</span>
                  </button>
                )}
              </div>

              {/* Alert when 5 photos limit is reached */}
              {(formData.photos || []).length >= MAX_PHOTOS && (
                <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs font-semibold animate-in fade-in">
                  <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>
                    Maximum 5 photos limit reached. You can reorder, set any photo as Cover, or delete a photo below to upload a new one.
                  </span>
                </div>
              )}

              {/* Photo Upload Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                
                {/* Upload from Device */}
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    disabled={(formData.photos || []).length >= MAX_PHOTOS}
                    onChange={handleFileUpload}
                    className="hidden"
                    id="company-photo-input"
                  />
                  <label
                    htmlFor={(formData.photos || []).length >= MAX_PHOTOS ? undefined : "company-photo-input"}
                    onClick={() => {
                      if ((formData.photos || []).length >= MAX_PHOTOS) {
                        toast.error("Maximum 5 photos limit reached. Delete a photo to upload a new one.");
                      }
                    }}
                    className={`flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all text-center h-full ${
                      (formData.photos || []).length >= MAX_PHOTOS
                        ? "border-border/60 bg-muted/40 opacity-60 cursor-not-allowed"
                        : "border-border hover:border-accent bg-secondary/30 hover:bg-secondary/60 cursor-pointer group"
                    }`}
                  >
                    <Upload className={`h-6 w-6 mb-1.5 transition-transform ${
                      (formData.photos || []).length >= MAX_PHOTOS ? "text-muted-foreground" : "text-accent group-hover:scale-110"
                    }`} />
                    <span className="text-xs font-bold text-foreground">
                      {(formData.photos || []).length >= MAX_PHOTOS ? "5 Photos Limit Reached" : "Upload from Device"}
                    </span>
                    <span className="text-[11px] text-muted-foreground mt-0.5">
                      PNG, JPG, WEBP • Max 1.5 MB per photo
                    </span>
                  </label>
                </div>

                {/* Add via URL */}
                <div className="flex flex-col justify-between p-3.5 border border-border rounded-xl bg-muted/20">
                  <div className="text-xs font-bold text-foreground mb-1.5">Add via Web URL</div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={newImageUrl}
                      disabled={(formData.photos || []).length >= MAX_PHOTOS}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      placeholder={(formData.photos || []).length >= MAX_PHOTOS ? "Limit reached (Max 5 photos)" : "https://example.com/photo.jpg"}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddImageUrl();
                        }
                      }}
                      className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-xs text-foreground outline-none focus:border-accent disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <button
                      type="button"
                      disabled={(formData.photos || []).length >= MAX_PHOTOS}
                      onClick={handleAddImageUrl}
                      className="rounded-lg bg-accent text-accent-foreground px-3 py-1.5 text-xs font-bold hover:bg-accent/90 transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Add
                    </button>
                  </div>
                  <span className="text-[10px] text-muted-foreground mt-1">
                    Paste image URL (Max 1.5 MB • Max 5 photos).
                  </span>
                </div>

              </div>

              {/* Photos Gallery Grid */}
              {(formData.photos || []).length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {(formData.photos || []).map((photoUrl, idx) => (
                    <div
                      key={idx}
                      className={`relative group rounded-xl border overflow-hidden bg-slate-950 aspect-[4/3] flex items-center justify-center ${
                        idx === 0 ? "border-accent ring-2 ring-accent/30" : "border-border"
                      }`}
                    >
                      <img
                        src={photoUrl}
                        alt={`Showcase ${idx + 1}`}
                        className="max-h-full max-w-full object-contain mx-auto"
                      />

                      {/* Cover Badge on first image */}
                      {idx === 0 ? (
                        <div className="absolute top-2 left-2 z-10 rounded-md bg-accent px-2 py-0.5 text-[10px] font-black text-white shadow-md uppercase tracking-tight">
                          Cover Photo
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetCoverPhoto(idx)}
                          className="absolute top-2 left-2 z-10 rounded-md bg-black/60 hover:bg-accent text-white px-2 py-0.5 text-[10px] font-bold shadow-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        >
                          Make Cover
                        </button>
                      )}

                      {/* Action overlays on hover */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-20">
                        {idx > 0 && (
                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, idx - 1)}
                            title="Move left"
                            className="p-1.5 rounded-lg bg-white/20 hover:bg-white text-white hover:text-black transition-colors cursor-pointer"
                          >
                            <ArrowUp className="h-4 w-4 -rotate-90" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          title="Delete photo"
                          className="p-1.5 rounded-lg bg-destructive/80 hover:bg-destructive text-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>

                        {idx < (formData.photos || []).length - 1 && (
                          <button
                            type="button"
                            onClick={() => handleMovePhoto(idx, idx + 1)}
                            title="Move right"
                            className="p-1.5 rounded-lg bg-white/20 hover:bg-white text-white hover:text-black transition-colors cursor-pointer"
                          >
                            <ArrowDown className="h-4 w-4 -rotate-90" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground bg-muted/10">
                  <ImageIcon className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <span>No showcase photos added yet. Upload up to 5 photos above to display in your profile showcase.</span>
                </div>
              )}

            </div>

            {/* -----------------------------------------------------------------
                SECTION 3: CONTACT INFORMATION & ONLINE LINKS
                ----------------------------------------------------------------- */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-4">
              
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Contact Channels & Website
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Phone, WhatsApp, and official website link for visitors.
                  </p>
                </div>
                <Phone className="h-5 w-5 text-accent" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Field 1: Primary Phone Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-accent" />
                    <span>Calling Phone Number *</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="+91 98250 12345"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm font-semibold text-foreground outline-none focus:border-accent"
                  />
                </div>

                {/* Field 2: WhatsApp Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-emerald-600" />
                    <span>WhatsApp Number</span>
                  </label>
                  <input
                    type="tel"
                    value={formData.whatsapp || ""}
                    onChange={(e) => handleChange("whatsapp", e.target.value)}
                    placeholder="+91 98250 12345"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm font-semibold text-foreground outline-none focus:border-accent"
                  />
                </div>

                {/* Field 3: Registered Email Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-accent" />
                    <span>Registered Company Email</span>
                  </label>
                  <input
                    type="email"
                    value={formData.email || ""}
                    disabled
                    className="w-full rounded-xl border border-input bg-muted/60 py-2.5 px-3.5 text-sm text-muted-foreground cursor-not-allowed"
                  />
                  <span className="text-[10px] text-muted-foreground">
                    Primary company email used for portal authentication.
                  </span>
                </div>

                {/* Field 4: Official Website Link */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Globe className="h-3.5 w-3.5 text-accent" />
                    <span>Company Website URL</span>
                  </label>
                  <input
                    type="url"
                    value={formData.website || ""}
                    onChange={(e) => handleChange("website", e.target.value)}
                    placeholder="https://www.yourcompany.com"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm text-foreground outline-none focus:border-accent"
                  />
                </div>

              </div>

            </div>

            {/* -----------------------------------------------------------------
                SECTION 4: PLANT / FACTORY ADDRESS & MAPS
                ----------------------------------------------------------------- */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-4">
              
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Plant Address & Google Map Directions
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Accurate location details for clients and logistics partners.
                  </p>
                </div>
                <MapPin className="h-5 w-5 text-accent" />
              </div>

              <div className="space-y-4">
                
                {/* Field 1: Physical Plant Address */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Plant / Office Physical Address
                  </label>
                  <input
                    type="text"
                    value={formData.companyAddress || ""}
                    onChange={(e) => handleChange("companyAddress", e.target.value)}
                    placeholder="Plot No. 123, Surat Business Hub, Surat, Gujarat"
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm text-foreground outline-none focus:border-accent"
                  />
                </div>

                {/* Field 2: Google Maps Link */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Navigation className="h-3.5 w-3.5 text-accent" />
                    <span>Google Maps Location Link</span>
                  </label>
                  <input
                    type="url"
                    value={formData.companyAddressLink || ""}
                    onChange={(e) => handleChange("companyAddressLink", e.target.value)}
                    placeholder="https://maps.app.goo.gl/..."
                    className="w-full rounded-xl border border-input bg-background py-2.5 px-3.5 text-sm text-foreground outline-none focus:border-accent"
                  />
                  <span className="text-[10px] text-muted-foreground">
                    When visitors tap "Directions" in your profile, this map opens automatically.
                  </span>
                </div>

              </div>

            </div>

            {/* -----------------------------------------------------------------
                SECTION 5: ABOUT BUSINESS & DESCRIPTION
                ----------------------------------------------------------------- */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-card space-y-4">
              
              <div className="pb-3 border-b border-border flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    Business Overview & Specifications
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Describe your products, machine capacities, and industrial services.
                  </p>
                </div>
                <FileText className="h-5 w-5 text-accent" />
              </div>

              <div className="space-y-1.5">
                <textarea
                  rows={5}
                  value={formData.description || ""}
                  onChange={(e) => handleChange("description", e.target.value)}
                  placeholder="Provide a comprehensive overview of your manufacturing facilities, product ranges, technical specifications, and key clients..."
                  className="w-full rounded-xl border border-input bg-background p-3.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-accent focus:ring-2 focus:ring-accent/15 leading-relaxed"
                />
                <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Formatted nicely into paragraphs on your public profile.</span>
                  <span>{(formData.description || "").length} characters</span>
                </div>
              </div>

            </div>

            {/* Bottom Floating Save Button Bar */}
            <div className="sticky bottom-4 z-30 p-4 rounded-2xl bg-card/95 backdrop-blur-md border border-border shadow-xl flex items-center justify-between gap-4">
              <div className="text-xs text-muted-foreground hidden sm:block">
                {hasChanges ? (
                  <span className="text-amber-600 font-bold flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                    You have unsaved changes.
                  </span>
                ) : (
                  <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    All profile details up to date.
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                {hasChanges && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl border border-border bg-secondary hover:bg-secondary/80 px-3.5 py-2.5 text-xs font-bold text-foreground transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5 inline mr-1" />
                    Discard
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleSave()}
                  disabled={isSaving}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xl bg-accent hover:bg-accent/90 px-6 py-2.5 text-sm font-black text-accent-foreground shadow-md transition-all duration-200 active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving Profile...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Profile Changes</span>
                    </>
                  )}
                </button>
              </div>
            </div>

          </div>

          {/* =====================================================================
              RIGHT COLUMN: LIVE CONTINUOUS DIRECTORY PREVIEW (5 Cols, Sticky)
              ===================================================================== */}
          <div className={`xl:col-span-5 sticky top-20 space-y-4 ${mobileTab === "edit" ? "hidden xl:block" : "block"}`}>
            
            {/* Live Indicator Pill */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-secondary/80 border border-border text-xs">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                </span>
                <span className="font-extrabold uppercase tracking-wider text-foreground text-[11px]">
                  Live Directory Preview
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Updates in real-time
              </span>
            </div>

            {/* The Google Business Style Profile Card with Logo & Name Above Photos */}
            <CompanyProfilePreview
              business={formData}
              className="max-w-md mx-auto"
            />

            {/* Helper tips for the company owner */}
            <div className="p-4 rounded-xl border border-border bg-card text-xs text-muted-foreground space-y-2 max-w-md mx-auto">
              <div className="font-bold text-foreground flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-accent" />
                <span>Visitor Experience:</span>
              </div>
              <p className="leading-relaxed">
                Your logo and company name appear prominently at the top, followed by your showcase photos and 1-click action buttons (Website, Call, WhatsApp, Directions, Mail).
              </p>
            </div>

          </div>

        </div>

      </main>

    </div>
  );
}
