import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo, useRef } from "react";
import logoImg from "../../assets/logo.png";
import { CategoryIcon } from "@/components/category-icon";
import { logout, getAdminSession, AdminSession } from "../../lib/admin-auth";
import { 
  getBusinesses, 
  initializeStore, 
  updateBusinessStatus, 
  deleteBusiness, 
  deleteBusinessPermanently,
  DirectoryBusiness,
  BusinessStatus,
  getCategories,
  addCategory,
  initializeCategories,
  DEFAULT_CATEGORIES,
  updateBusinessDetails,
  CategoryItem,
  deleteCategory,
  updateCategory,
  getSiteSettings,
  updateSiteSettings,
  subscribeToStore,
  checkDbConfig,
  clearAllDatabaseTables,
  triggerBackgroundSync,
  ServiceWebsiteItem,
  getServiceWebsites,
  initializeServiceWebsites,
  addServiceWebsite,
  updateServiceWebsite,
  deleteServiceWebsite,
  toggleServiceWebsiteStatus,
  slugifyWebsiteTitle,
  AccountantApplicationItem,
  getAccountantApplications,
  updateAccountantApplication,
  deleteAccountantApplication,
  deleteAccountantApplicationsBulk,
  EmployerRequirementItem,
  getEmployerRequirements,
  updateEmployerRequirement,
  deleteEmployerRequirement,
  deleteEmployerRequirementsBulk,
  InquiryItem,
  FeedbackItem,
  getInquiries,
  getFeedbacks
} from "../../lib/business-store";
import { 
  LogOut, 
  Building2, 
  Check, 
  X, 
  Search, 
  Trash2, 
  Clock,
  Eye,
  Settings,
  ShieldCheck,
  Power,
  Edit,
  Star,
  MapPin,
  Mail,
  ArrowUp,
  ArrowDown,
  Phone,
  Tag,
  Copy,
  Globe,
  ExternalLink,
  Plus,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Bell,
  MessageSquare,
  TrendingUp,
  BarChart3,
  User,
  ChevronRight,
  Activity,
  Layers,
  ArrowUpRight,
  Menu,
  GraduationCap,
  Briefcase,
  FileCheck,
  FileText,
  Award,
  Download,
  CheckCheck,
  AlertCircle,
  Filter,
  Calendar,
  Building,
  Package
} from "lucide-react";
import { Toaster, toast } from "sonner";
import { AccountingCandidatesTab } from "../../components/admin/accounting-candidates-tab";
import { EmployerRequirementsTab } from "../../components/admin/employer-requirements-tab";
import { MaterialRequirementsTab } from "../../components/admin/material-requirements-tab";
import { 
  AdminRequirement, 
  fetchAdminRequirements, 
  updateRequirementStatusAdmin, 
  deleteRequirementAdmin, 
  deleteRequirementsBulkAdmin, 
  updateQuoteStatusAdmin 
} from "../../lib/requirements-server";
import { CandidateDetailModal } from "../../components/admin/candidate-detail-modal";
import { EmployerDetailModal } from "../../components/admin/employer-detail-modal";
import { EmailSettingsCard } from "../../components/admin/email-settings-card";
import { InquiriesTab } from "../../components/admin/inquiries-tab";
import { InvoiceGeneratorTab } from "../../components/admin/invoice-generator-tab";
import { sendApprovalEmail } from "../../lib/email";

// Image compressor helper for local device file uploads
const processImageFile = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Please select a valid image file."));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        // Optimize to web-ready JPEG data URL (~120KB)
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        resolve(dataUrl);
      };
      img.onerror = () => {
        resolve(e.target?.result as string);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

const INDUSTRIAL_THUMBNAIL_PRESETS = [
  { label: "Fabrication & Engineering", url: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80" },
  { label: "Chemical & Petrochemical", url: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80" },
  { label: "Heavy Logistics & Transport", url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80" },
  { label: "Valves, Piping & Hardware", url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80" },
  { label: "Catering & Hospitality", url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80" },
  { label: "Security & Fire Safety", url: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&q=80" },
  { label: "Solar & Green Energy", url: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=800&q=80" },
  { label: "Civil Construction", url: "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=800&q=80" },
];

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin Panel — Surat Support" },
    ],
  }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [time, setTime] = useState("");
  
  // Dynamic business store state
  const [businesses, setBusinesses] = useState<DirectoryBusiness[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>("all");
  
  // Selected business for viewing full details modal
  const [viewingBusiness, setViewingBusiness] = useState<DirectoryBusiness | null>(null);

  // Business editing state
  const [editingBusiness, setEditingBusiness] = useState<DirectoryBusiness | null>(null);
  const [editBusinessCatSearch, setEditBusinessCatSearch] = useState("");

  // Category Manager Modal state for specific business
  const [managingCategoriesBusiness, setManagingCategoriesBusiness] = useState<DirectoryBusiness | null>(null);
  const [manageCatSearchQuery, setManageCatSearchQuery] = useState("");

  // Selection state for checkboxes
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Category management state
  const [categoriesList, setCategoriesList] = useState<CategoryItem[]>([]);
  const [categorySearchQuery, setCategorySearchQuery] = useState("");
  const [newCatName, setNewCatName] = useState("");
  const [newCatDesc, setNewCatDesc] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("📁");
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [editingCategoryOldName, setEditingCategoryOldName] = useState<string>("");

  // Inquiries and Feedbacks state
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [activeAdminTab, setActiveAdminTab] = useState<"listings" | "featured" | "inquiries" | "services" | "candidates" | "employer_requirements" | "requirements" | "invoice" | "settings" | "deleted">("listings");
  const [adminRequirements, setAdminRequirements] = useState<AdminRequirement[]>([]);
  const [verifiedContactsInput, setVerifiedContactsInput] = useState("");
  const [categoriesInput, setCategoriesInput] = useState("");
  const [featuredIdsInput, setFeaturedIdsInput] = useState<string[]>([]);
  // Tracks whether admin has made an unsaved change to featured selection
  const isFeaturedDirty = useRef(false);
  const [selectedInquiryCategory, setSelectedInquiryCategory] = useState<"general" | "feedback">("general");

  // Accounting Candidate state
  const [accountantApplications, setAccountantApplications] = useState<AccountantApplicationItem[]>([]);
  const [candidateSearchQuery, setCandidateSearchQuery] = useState("");
  const [candidateStatusFilter, setCandidateStatusFilter] = useState<string>("all");
  const [candidateExpFilter, setCandidateExpFilter] = useState<string>("all");
  const [viewingCandidate, setViewingCandidate] = useState<AccountantApplicationItem | null>(null);

  // Employer Requirements state
  const [employerRequirements, setEmployerRequirements] = useState<EmployerRequirementItem[]>([]);
  const [employerSearchQuery, setEmployerSearchQuery] = useState("");
  const [employerStatusFilter, setEmployerStatusFilter] = useState<string>("all");
  const [viewingEmployer, setViewingEmployer] = useState<EmployerRequirementItem | null>(null);

  // Mobile menu drawer state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Services Demo Websites state
  const [serviceWebsites, setServiceWebsites] = useState<ServiceWebsiteItem[]>([]);
  const [websiteSearchQuery, setWebsiteSearchQuery] = useState("");
  const [selectedWebsiteIds, setSelectedWebsiteIds] = useState<string[]>([]);
  const [isAddWebsiteModalOpen, setIsAddWebsiteModalOpen] = useState(false);
  const [editingWebsite, setEditingWebsite] = useState<ServiceWebsiteItem | null>(null);
  const [isCustomWebsiteCategory, setIsCustomWebsiteCategory] = useState(false);
  const [isCustomEditWebsiteCategory, setIsCustomEditWebsiteCategory] = useState(false);


  const initialWebsiteForm = {
    title: "",
    tagline: "",
    category: "Fabrication & Engineering",
    description: "",
    url: "",
    thumbnailUrl: "",
    tags: "",
    features: "",
    status: "active" as "active" | "hidden",
    featured: false,
    displayOrder: 0
  };
  const [websiteForm, setWebsiteForm] = useState(initialWebsiteForm);

  // Computed list of all available categories for demo websites
  const availableWebsiteCategories = useMemo(() => {
    const defaults = [
      "Fabrication & Engineering",
      "Chemical & Petrochemical",
      "Logistics & Warehousing",
      "Valves & Industrial Supplies",
      "Hospitality & Catering",
      "Security & Facility Management",
      "Solar & Renewable Energy",
      "Civil Construction & Infrastructure",
      "General Industrial"
    ];
    const fromCategories = categoriesList.map(c => c.name);
    const fromWebsites = serviceWebsites.map(w => w.category);
    return Array.from(new Set([...defaults, ...fromCategories, ...fromWebsites])).filter(Boolean);
  }, [categoriesList, serviceWebsites]);

  const [dbConfig, setDbConfig] = useState<{ ok: boolean; host?: string; port?: string; database?: string; protocol?: string; error?: string } | null>(null);

  useEffect(() => {
    // Read the active session
    const currentSession = getAdminSession();
    setSession(currentSession);

    // Dynamic greeting clock
    const updateTime = () => {
      const date = new Date();
      setTime(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    
    // Load store database
    initializeStore();
    setBusinesses(getBusinesses());

    // Load categories database
    initializeCategories();
    setCategoriesList(getCategories());

    // Load services websites database
    initializeServiceWebsites();
    setServiceWebsites(getServiceWebsites());

    // Load accounting portal applications & requirements
    setAccountantApplications(getAccountantApplications());
    setEmployerRequirements(getEmployerRequirements());

    // Load and seed inquiries
    const storedInquiries = localStorage.getItem("dahej_directory_inquiries");
    if (!storedInquiries) {
      const defaults: InquiryItem[] = [
        {
          id: "inq-1",
          name: "Rajesh Sharma",
          phone: "9876543210",
          email: "rajesh@gmail.com",
          message: "I am looking for high-quality heavy structural fabrication vendors for my chemical plant expansion project in Surat Business Hub-2. Please suggest some verified fabricators.",
          status: "pending",
          timestamp: Date.now() - 3 * 24 * 60 * 60 * 1000
        },
        {
          id: "inq-2",
          name: "Sunita Patel",
          phone: "8765432109",
          email: "sunita.p@lnt.com",
          message: "Does anyone provide RO drinking water tankers of 10,000 Liters capacity near Surat Business Hub area? We need daily supply for our labor camp site.",
          status: "solved",
          timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000
        }
      ];
      localStorage.setItem("dahej_directory_inquiries", JSON.stringify(defaults));
      setInquiries(defaults);
    } else {
      setInquiries(JSON.parse(storedInquiries));
    }

    // Load and seed feedbacks
    const storedFeedbacks = localStorage.getItem("dahej_directory_feedbacks");
    if (!storedFeedbacks) {
      const defaults: FeedbackItem[] = [
        {
          id: "fb-1",
          name: "Vikram Gohil",
          email: "vikram@marutifab.in",
          rating: 5,
          feedback: "The Surat Business Hub contact directory has helped our sales team connect with over 15 industrial plants directly. Incredible initiative, very clean UI!",
          status: "solved",
          timestamp: Date.now() - 5 * 24 * 60 * 60 * 1000
        },
        {
          id: "fb-2",
          name: "Anil Mehta",
          email: "amehta@reliance.com",
          rating: 4,
          feedback: "Great support directory. It would be helpful to have godown location map links as well, so we can navigate logistics directly.",
          status: "pending",
          timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000
        }
      ];
      localStorage.setItem("dahej_directory_feedbacks", JSON.stringify(defaults));
      setFeedbacks(defaults);
    } else {
      setFeedbacks(JSON.parse(storedFeedbacks));
    }

    // Load site stats settings
    const settings = getSiteSettings();
    setVerifiedContactsInput(settings.verifiedContactsStat);
    setCategoriesInput(settings.categoriesStat);
    setFeaturedIdsInput(settings.featuredBusinessIds || []);
    
    // Fetch DB Config info
    checkDbConfig().then(res => {
      setDbConfig(res);
    }).catch(err => {
      setDbConfig({ ok: false, error: err.message || String(err) });
    });

    const handleSyncFailed = (e: Event) => {
      const errorMsg = (e as CustomEvent).detail;
      toast.error(`Database Sync Failed: ${errorMsg}`, {
        duration: 8000,
      });
    };

    window.addEventListener("dahej_sync_failed", handleSyncFailed);

    // Subscribe to background store updates
    const unsubscribe = subscribeToStore(() => {
      setBusinesses(getBusinesses());
      setCategoriesList(getCategories());
      setServiceWebsites(getServiceWebsites());
      setAccountantApplications(getAccountantApplications());
      setEmployerRequirements(getEmployerRequirements());
      
      const latestInq = localStorage.getItem("dahej_directory_inquiries");
      if (latestInq) setInquiries(JSON.parse(latestInq));
      
      const latestFb = localStorage.getItem("dahej_directory_feedbacks");
      if (latestFb) setFeedbacks(JSON.parse(latestFb));

      const latestSettings = getSiteSettings();
      setVerifiedContactsInput(latestSettings.verifiedContactsStat);
      setCategoriesInput(latestSettings.categoriesStat);
      
      if (!isFeaturedDirty.current) {
        setFeaturedIdsInput(latestSettings.featuredBusinessIds || []);
      } else {
        const serverFeaturedIds = latestSettings.featuredBusinessIds || [];
        if (serverFeaturedIds.length > 0) {
          setFeaturedIdsInput(serverFeaturedIds);
          isFeaturedDirty.current = false;
        }
      }
    });

    // Trigger sync immediately on mount
    triggerBackgroundSync();
    loadAdminRequirements();

    // Periodically sync every 30 seconds to fetch live updates
    const syncInterval = setInterval(() => {
      triggerBackgroundSync();
      loadAdminRequirements();
    }, 30000);

    return () => {
      clearInterval(interval);
      clearInterval(syncInterval);
      unsubscribe();
      window.removeEventListener("dahej_sync_failed", handleSyncFailed);
    };
  }, []);

  const handleDeleteInquiry = (id: string) => {
    if (confirm("Are you sure you want to delete this enquiry?")) {
      const updated = inquiries.filter(x => x.id !== id);
      localStorage.setItem("dahej_directory_inquiries", JSON.stringify(updated));
      try {
        const deleted = JSON.parse(localStorage.getItem("dahej_directory_deleted_inquiries") || "[]");
        if (!deleted.includes(id)) {
          deleted.push(id);
          localStorage.setItem("dahej_directory_deleted_inquiries", JSON.stringify(deleted));
        }
      } catch (e) {}
      setInquiries(updated);
      triggerBackgroundSync();
      toast.success("Enquiry deleted successfully.");
    }
  };

  const handleDeleteFeedback = (id: string) => {
    if (confirm("Are you sure you want to delete this feedback?")) {
      const updated = feedbacks.filter(x => x.id !== id);
      localStorage.setItem("dahej_directory_feedbacks", JSON.stringify(updated));
      try {
        const deleted = JSON.parse(localStorage.getItem("dahej_directory_deleted_feedbacks") || "[]");
        if (!deleted.includes(id)) {
          deleted.push(id);
          localStorage.setItem("dahej_directory_deleted_feedbacks", JSON.stringify(deleted));
        }
      } catch (e) {}
      setFeedbacks(updated);
      triggerBackgroundSync();
      toast.success("Feedback deleted successfully.");
    }
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error("Category name is required");
      return;
    }
    const success = addCategory(newCatName, newCatDesc, newCatIcon);
    if (success) {
      toast.success(`Category "${newCatName}" added successfully!`);
      setNewCatName("");
      setNewCatDesc("");
      setNewCatIcon("📁");
      setCategoriesList(getCategories());
    } else {
      toast.error("Category already exists or failed to add.");
    }
  };

  const handleDeleteCategory = (name: string) => {
    if (confirm(`Are you sure you want to permanently delete the category "${name}"?`)) {
      const success = deleteCategory(name);
      if (success) {
        toast.warning(`Category "${name}" has been deleted.`);
        setCategoriesList(getCategories());
        setBusinesses(getBusinesses());
      } else {
        toast.error("Failed to delete category.");
      }
    }
  };

  const handleUpdateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    if (!editingCategory.name.trim()) {
      toast.error("Category name is required");
      return;
    }
    const success = updateCategory(editingCategoryOldName, editingCategory);
    if (success) {
      toast.success(`Category "${editingCategory.name}" updated successfully!`);
      setEditingCategory(null);
      setEditingCategoryOldName("");
      setCategoriesList(getCategories());
      setBusinesses(getBusinesses());
    } else {
      toast.error("Failed to update category. Check if name already exists.");
    }
  };

  const handleRestoreDefaultCategories = () => {
    if (confirm(`Sync & restore all ${DEFAULT_CATEGORIES.length} essential industrial categories for Surat Support? Any custom categories you created will also be preserved.`)) {
      const existing = getCategories();
      const existingNames = new Set(existing.map(c => c.name.toLowerCase()));
      let addedCount = 0;
      for (const defCat of DEFAULT_CATEGORIES) {
        if (!existingNames.has(defCat.name.toLowerCase())) {
          existing.push(defCat);
          addedCount++;
        }
      }
      localStorage.setItem("dahej_directory_categories", JSON.stringify(existing));
      setCategoriesList(existing);
      triggerBackgroundSync();
      toast.success(`Standard categories synced successfully! (${addedCount} added, total ${existing.length})`);
    }
  };

  // Services Websites handlers
  const handleCreateWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteForm.title.trim()) {
      toast.error("Website title is required");
      return;
    }
    if (!websiteForm.url.trim()) {
      toast.error("Website URL is required");
      return;
    }

    const tagsArray = websiteForm.tags
      ? websiteForm.tags.split(",").map(t => t.trim()).filter(Boolean)
      : [];
    const featuresArray = websiteForm.features
      ? websiteForm.features.split("\n").map(f => f.trim()).filter(Boolean)
      : [];

    const item = addServiceWebsite({
      title: websiteForm.title.trim(),
      tagline: websiteForm.tagline.trim(),
      category: websiteForm.category,
      description: websiteForm.description.trim(),
      url: websiteForm.url.trim(),
      thumbnailUrl: websiteForm.thumbnailUrl.trim(),
      tags: tagsArray,
      features: featuresArray,
      status: websiteForm.status,
      featured: websiteForm.featured,
      displayOrder: Number(websiteForm.displayOrder) || 0,
    });

    if (item) {
      toast.success(`Demo website "${item.title}" created successfully!`);
      setServiceWebsites(getServiceWebsites());
      setWebsiteForm(initialWebsiteForm);
      setIsAddWebsiteModalOpen(false);
    } else {
      toast.error("Failed to create demo website.");
    }
  };

  const handleSaveEditWebsite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWebsite) return;
    if (!editingWebsite.title.trim()) {
      toast.error("Website title is required");
      return;
    }
    if (!editingWebsite.url.trim()) {
      toast.error("Website URL is required");
      return;
    }

    const updated = updateServiceWebsite(editingWebsite.id, editingWebsite);
    if (updated) {
      toast.success(`Demo website "${updated.title}" updated successfully!`);
      setServiceWebsites(getServiceWebsites());
      setEditingWebsite(null);
    } else {
      toast.error("Failed to update demo website.");
    }
  };

  const handleDeleteWebsite = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}" demo website? This action cannot be undone.`)) {
      const deleted = deleteServiceWebsite(id);
      if (deleted) {
        toast.success(`"${title}" deleted successfully.`);
        setServiceWebsites(getServiceWebsites());
      } else {
        toast.error("Failed to delete website.");
      }
    }
  };

  const handleToggleWebsiteStatus = (id: string) => {
    const updated = toggleServiceWebsiteStatus(id);
    if (updated) {
      toast.success(`Website status changed to ${updated.status.toUpperCase()}`);
      setServiceWebsites(getServiceWebsites());
    } else {
      toast.error("Failed to update status.");
    }
  };

  const filteredWebsites = useMemo(() => {
    return serviceWebsites.filter((w) => {
      const q = websiteSearchQuery.toLowerCase();
      const tags = (w.tags || []).join(" ").toLowerCase();
      return (
        w.title.toLowerCase().includes(q) ||
        (w.tagline && w.tagline.toLowerCase().includes(q)) ||
        w.category.toLowerCase().includes(q) ||
        (w.description && w.description.toLowerCase().includes(q)) ||
        tags.includes(q)
      );
    });
  }, [serviceWebsites, websiteSearchQuery]);

  // Clear selections when filter or query changes
  useEffect(() => {
    setSelectedIds([]);
  }, [selectedStatusFilter, searchQuery]);

  // Clear website selections when query or tab changes
  useEffect(() => {
    setSelectedWebsiteIds([]);
  }, [websiteSearchQuery, activeAdminTab]);

  const toggleSelectWebsite = (id: string) => {
    setSelectedWebsiteIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleBulkPublishWebsites = () => {
    if (selectedWebsiteIds.length === 0) return;
    let count = 0;
    selectedWebsiteIds.forEach(id => {
      const updated = updateServiceWebsite(id, { status: "active" });
      if (updated) count++;
    });
    toast.success(`Successfully published ${count} website(s) Live!`);
    setSelectedWebsiteIds([]);
    setServiceWebsites(getServiceWebsites());
  };

  const handleBulkHideWebsites = () => {
    if (selectedWebsiteIds.length === 0) return;
    let count = 0;
    selectedWebsiteIds.forEach(id => {
      const updated = updateServiceWebsite(id, { status: "hidden" });
      if (updated) count++;
    });
    toast.warning(`Successfully set ${count} website(s) to Hidden/Draft.`);
    setSelectedWebsiteIds([]);
    setServiceWebsites(getServiceWebsites());
  };

  const handleBulkDeleteWebsites = () => {
    if (selectedWebsiteIds.length === 0) return;
    if (confirm(`Are you sure you want to delete the ${selectedWebsiteIds.length} selected website(s)? This action cannot be undone.`)) {
      let count = 0;
      selectedWebsiteIds.forEach(id => {
        const deleted = deleteServiceWebsite(id);
        if (deleted) count++;
      });
      toast.success(`Successfully deleted ${count} website(s).`);
      setSelectedWebsiteIds([]);
      setServiceWebsites(getServiceWebsites());
    }
  };

  const handleUpdateCandidateStatus = (id: string, newStatus: AccountantApplicationItem["status"]) => {
    const updated = updateAccountantApplication(id, { status: newStatus });
    if (updated) {
      toast.success(`Candidate status updated to ${newStatus.toUpperCase()}`);
      setAccountantApplications(getAccountantApplications());
      if (viewingCandidate && viewingCandidate.id === id) {
        setViewingCandidate({ ...viewingCandidate, status: newStatus });
      }
    } else {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteCandidate = (id: string, fullName: string) => {
    if (confirm(`Are you sure you want to delete application for "${fullName}" (${id})?`)) {
      const deleted = deleteAccountantApplication(id);
      if (deleted) {
        toast.success(`Application for "${fullName}" deleted.`);
        setAccountantApplications(getAccountantApplications());
        if (viewingCandidate && viewingCandidate.id === id) {
          setViewingCandidate(null);
        }
      } else {
        toast.error("Failed to delete application");
      }
    }
  };

  const handleBulkDeleteCandidates = (ids: string[]) => {
    const success = deleteAccountantApplicationsBulk(ids);
    if (success) {
      toast.success(`Successfully deleted ${ids.length} candidate application(s).`);
      setAccountantApplications(getAccountantApplications());
      if (viewingCandidate && ids.includes(viewingCandidate.id)) {
        setViewingCandidate(null);
      }
    } else {
      toast.error("Failed to delete selected applications.");
    }
  };

  const handleBulkUpdateCandidateStatus = (ids: string[], newStatus: AccountantApplicationItem["status"]) => {
    let count = 0;
    ids.forEach(id => {
      const updated = updateAccountantApplication(id, { status: newStatus });
      if (updated) count++;
    });
    toast.success(`Updated ${count} candidate(s) to ${newStatus.toUpperCase()}`);
    setAccountantApplications(getAccountantApplications());
    if (viewingCandidate && ids.includes(viewingCandidate.id)) {
      setViewingCandidate({ ...viewingCandidate, status: newStatus });
    }
  };

  const handleUpdateEmployerStatus = (id: string, newStatus: EmployerRequirementItem["status"]) => {
    const updated = updateEmployerRequirement(id, { status: newStatus });
    if (updated) {
      toast.success(`Hiring requirement status updated to ${newStatus.toUpperCase()}`);
      setEmployerRequirements(getEmployerRequirements());
      if (viewingEmployer && viewingEmployer.id === id) {
        setViewingEmployer({ ...viewingEmployer, status: newStatus });
      }
    } else {
      toast.error("Failed to update status");
    }
  };

  const handleDeleteEmployer = (id: string, companyName: string) => {
    if (confirm(`Are you sure you want to delete requirement for "${companyName}" (${id})?`)) {
      const deleted = deleteEmployerRequirement(id);
      if (deleted) {
        toast.success(`Requirement for "${companyName}" deleted.`);
        setEmployerRequirements(getEmployerRequirements());
        if (viewingEmployer && viewingEmployer.id === id) {
          setViewingEmployer(null);
        }
      } else {
        toast.error("Failed to delete requirement");
      }
    }
  };

  const handleBulkDeleteEmployers = (ids: string[]) => {
    const success = deleteEmployerRequirementsBulk(ids);
    if (success) {
      toast.success(`Successfully deleted ${ids.length} employer requirement(s).`);
      setEmployerRequirements(getEmployerRequirements());
      if (viewingEmployer && ids.includes(viewingEmployer.id)) {
        setViewingEmployer(null);
      }
    } else {
      toast.error("Failed to delete selected requirements.");
    }
  };

  const handleBulkUpdateEmployerStatus = (ids: string[], newStatus: EmployerRequirementItem["status"]) => {
    let count = 0;
    ids.forEach(id => {
      const updated = updateEmployerRequirement(id, { status: newStatus });
      if (updated) count++;
    });
    toast.success(`Updated ${count} requirement(s) to ${newStatus.toUpperCase()}`);
    setEmployerRequirements(getEmployerRequirements());
    if (viewingEmployer && ids.includes(viewingEmployer.id)) {
      setViewingEmployer({ ...viewingEmployer, status: newStatus });
    }
  };

  // Material Requirements Handlers
  const loadAdminRequirements = async () => {
    try {
      const res = await fetchAdminRequirements();
      if (res && res.success && res.requirements) {
        setAdminRequirements(res.requirements);
      }
    } catch (err) {
      console.error("Failed to load admin requirements:", err);
    }
  };

  const handleUpdateMaterialRequirementStatus = async (id: string, newStatus: "Open" | "Processing" | "Closed") => {
    try {
      setAdminRequirements(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
      const res = await updateRequirementStatusAdmin({ data: { requirementId: id, status: newStatus } });
      if (res && res.success) {
        toast.success(`Requirement #${id} status updated to ${newStatus}`);
      } else {
        toast.error(res?.error || "Failed to update status");
        loadAdminRequirements();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update requirement status");
      loadAdminRequirements();
    }
  };

  const handleDeleteMaterialRequirement = async (id: string, title: string) => {
    try {
      setAdminRequirements(prev => prev.filter(r => r.id !== id));
      const res = await deleteRequirementAdmin({ data: { requirementId: id } });
      if (res && res.success) {
        toast.success(`Requirement "${title}" deleted.`);
      } else {
        toast.error(res?.error || "Failed to delete requirement");
        loadAdminRequirements();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete requirement");
      loadAdminRequirements();
    }
  };

  const handleBulkDeleteMaterialRequirements = async (ids: string[]) => {
    try {
      setAdminRequirements(prev => prev.filter(r => !ids.includes(r.id)));
      const res = await deleteRequirementsBulkAdmin({ data: { requirementIds: ids } });
      if (res && res.success) {
        toast.success(`${ids.length} requirements deleted.`);
      } else {
        toast.error(res?.error || "Failed to bulk delete requirements");
        loadAdminRequirements();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to bulk delete requirements");
      loadAdminRequirements();
    }
  };

  const handleBulkUpdateMaterialRequirementStatus = async (ids: string[], newStatus: "Open" | "Processing" | "Closed") => {
    try {
      setAdminRequirements(prev => prev.map(r => ids.includes(r.id) ? { ...r, status: newStatus } : r));
      for (const id of ids) {
        await updateRequirementStatusAdmin({ data: { requirementId: id, status: newStatus } });
      }
      toast.success(`Updated ${ids.length} requirements to ${newStatus.toUpperCase()}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to bulk update status");
      loadAdminRequirements();
    }
  };

  const handleUpdateQuoteStatus = async (quoteId: string, status: "submitted" | "selected" | "rejected") => {
    try {
      setAdminRequirements(prev => prev.map(r => ({
        ...r,
        quotes: r.quotes.map(q => q.id === quoteId ? { ...q, status } : q)
      })));
      const res = await updateQuoteStatusAdmin({ data: { quoteId, status } });
      if (res && res.success) {
        toast.success(status === "selected" ? "Quote awarded / selected! ⭐" : `Quote status updated to ${status}`);
      } else {
        toast.error(res?.error || "Failed to update quote status");
        loadAdminRequirements();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update quote status");
      loadAdminRequirements();
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    setTimeout(() => {
      navigate({ to: "/admin/login", replace: true });
    }, 800);
  };

  const handleOpenEditBusiness = (b: DirectoryBusiness) => {
    const rawSectors = Array.isArray(b.sectors) && b.sectors.length > 0
      ? b.sectors
      : (b.category ? [b.category] : []);
    setEditingBusiness({
      ...b,
      sectors: [...rawSectors],
      category: b.category || rawSectors[0] || "General Industrial",
    });
    setEditBusinessCatSearch("");
  };

  const handleRemoveCategoryFromBusiness = (businessId: string, categoryToRemove: string, businessName: string) => {
    const displayName = categoryToRemove.length > 35 ? categoryToRemove.slice(0, 35) + "..." : categoryToRemove;
    if (confirm(`Remove category "${displayName}" from "${businessName}"?`)) {
      const list = getBusinesses();
      const b = list.find(x => x.id === businessId);
      if (!b) return;
      
      const currentSectors = Array.isArray(b.sectors) && b.sectors.length > 0
        ? b.sectors
        : (b.category ? [b.category] : []);
      
      const updatedSectors = currentSectors.filter(s => s.trim().toLowerCase() !== categoryToRemove.trim().toLowerCase());
      const newPrimary = updatedSectors.length > 0 ? updatedSectors[0] : "General Industrial";
      
      const success = updateBusinessDetails(businessId, {
        sectors: updatedSectors.length > 0 ? updatedSectors : [newPrimary],
        category: newPrimary as any,
      });

      if (success) {
        toast.success(`Removed "${displayName}" from ${businessName}!`);
        setBusinesses(getBusinesses());
        if (viewingBusiness && viewingBusiness.id === businessId) {
          setViewingBusiness({
            ...viewingBusiness,
            sectors: updatedSectors.length > 0 ? updatedSectors : [newPrimary],
            category: newPrimary as any,
          });
        }
      } else {
        toast.error("Failed to remove category from business.");
      }
    }
  };

  const handleOpenManageCategories = (b: DirectoryBusiness) => {
    const rawSectors = Array.isArray(b.sectors) && b.sectors.length > 0
      ? b.sectors
      : (b.category ? [b.category] : []);
    setManagingCategoriesBusiness({
      ...b,
      sectors: [...rawSectors],
      category: b.category || rawSectors[0] || "General Industrial",
    });
    setManageCatSearchQuery("");
  };

  const handleRemoveCategoryFromManagingBusiness = (categoryName: string) => {
    if (!managingCategoriesBusiness) return;
    const businessId = managingCategoriesBusiness.id;
    const currentSectors = Array.isArray(managingCategoriesBusiness.sectors) && managingCategoriesBusiness.sectors.length > 0
      ? managingCategoriesBusiness.sectors
      : (managingCategoriesBusiness.category ? [managingCategoriesBusiness.category] : []);

    const updatedSectors = currentSectors.filter(s => s.trim().toLowerCase() !== categoryName.trim().toLowerCase());
    const newPrimary = updatedSectors.length > 0 ? updatedSectors[0] : "General Industrial";

    const success = updateBusinessDetails(businessId, {
      sectors: updatedSectors.length > 0 ? updatedSectors : [newPrimary],
      category: newPrimary as any,
    });

    if (success) {
      toast.success(`Removed "${categoryName.length > 30 ? categoryName.slice(0, 30) + '...' : categoryName}" from ${managingCategoriesBusiness.business}!`);
      const updatedList = getBusinesses();
      setBusinesses(updatedList);
      const updatedBusiness = updatedList.find(b => b.id === businessId);
      if (updatedBusiness) {
        setManagingCategoriesBusiness(updatedBusiness);
      }
      if (viewingBusiness && viewingBusiness.id === businessId) {
        setViewingBusiness({
          ...viewingBusiness,
          sectors: updatedSectors.length > 0 ? updatedSectors : [newPrimary],
          category: newPrimary as any,
        });
      }
    } else {
      toast.error("Failed to remove category.");
    }
  };

  const handleDeleteCategoryGlobally = (categoryName: string) => {
    const displayName = categoryName.length > 40 ? categoryName.slice(0, 40) + "..." : categoryName;
    if (confirm(`Are you sure you want to permanently delete category "${displayName}" from the WHOLE website and all companies?`)) {
      const success = deleteCategory(categoryName);
      if (success) {
        toast.success(`Category "${displayName}" deleted permanently from website.`);
        const updatedList = getBusinesses();
        setBusinesses(updatedList);
        setCategoriesList(getCategories());
        if (managingCategoriesBusiness) {
          const updatedB = updatedList.find(b => b.id === managingCategoriesBusiness.id);
          if (updatedB) setManagingCategoriesBusiness(updatedB);
        }
        if (viewingBusiness) {
          const updatedV = updatedList.find(b => b.id === viewingBusiness.id);
          if (updatedV) setViewingBusiness(updatedV);
        }
      } else {
        toast.error("Failed to delete category globally.");
      }
    }
  };

  const handleAddCategoryToManagingBusiness = (categoryName: string) => {
    if (!managingCategoriesBusiness) return;
    const businessId = managingCategoriesBusiness.id;
    const currentSectors = Array.isArray(managingCategoriesBusiness.sectors) && managingCategoriesBusiness.sectors.length > 0
      ? managingCategoriesBusiness.sectors
      : (managingCategoriesBusiness.category ? [managingCategoriesBusiness.category] : []);

    if (currentSectors.some(s => s.trim().toLowerCase() === categoryName.trim().toLowerCase())) {
      return;
    }

    const updatedSectors = [...currentSectors, categoryName.trim()];
    const newPrimary = updatedSectors[0] || "General Industrial";

    const success = updateBusinessDetails(businessId, {
      sectors: updatedSectors,
      category: newPrimary as any,
    });

    if (success) {
      toast.success(`Added "${categoryName}" to ${managingCategoriesBusiness.business}!`);
      const updatedList = getBusinesses();
      setBusinesses(updatedList);
      const updatedBusiness = updatedList.find(b => b.id === businessId);
      if (updatedBusiness) {
        setManagingCategoriesBusiness(updatedBusiness);
      }
      if (viewingBusiness && viewingBusiness.id === businessId) {
        setViewingBusiness({
          ...viewingBusiness,
          sectors: updatedSectors,
          category: newPrimary as any,
        });
      }
    } else {
      toast.error("Failed to add category.");
    }
  };

  const handleApprove = (id: string, name: string) => {
    const existing = businesses.find(b => b.id === id);
    const wasAlreadyApproved = existing?.status === "approved" || Boolean(existing?.uniqueId);

    const updated = updateBusinessStatus(id, "approved");
    if (updated) {
      toast.success(`"${name}" has been approved and is now LIVE!`);
      setBusinesses(getBusinesses());
      setSelectedIds(prev => prev.filter(x => x !== id));

      // Send branded approval confirmation email ONLY if this is a genuine first-time approval
      // (Never send duplicate emails for businesses already approved or having an assigned Support ID)
      if (!wasAlreadyApproved && updated.email) {
        const formattedDate = new Date(updated.approvedAt || Date.now()).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        });

        sendApprovalEmail({
          data: {
            email: updated.email.trim().toLowerCase(),
            businessName: updated.business || name,
            ownerName: updated.name || "Business Owner",
            uniqueId: updated.uniqueId || `DS/${String(new Date().getMonth() + 1).padStart(2, '0')}/001`,
            approvalDate: formattedDate,
            category: updated.category,
            phone: updated.phone,
          },
        })
          .then((res) => {
            if (res?.success) {
              toast.info(`Official approval email sent to ${updated.email}`);
            } else {
              console.warn("Approval email notice:", res?.error);
            }
          })
          .catch((err) => {
            console.error("Failed to send approval email:", err);
          });
      }
    } else {
      toast.error("Failed to approve business.");
    }
  };

  const handleDeactivate = (id: string, name: string) => {
    const updated = updateBusinessStatus(id, "deactivated");
    if (updated) {
      toast.warning(`"${name}" deactivated. Hidden from directory.`);
      setBusinesses(getBusinesses());
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      toast.error("Failed to deactivate business.");
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to move "${name}" to Deleted Listings?`)) {
      const deleted = deleteBusiness(id);
      if (deleted) {
        toast.success(`"${name}" moved to Deleted Listings.`);
        setBusinesses(getBusinesses());
        setSelectedIds(prev => prev.filter(x => x !== id));
        if (viewingBusiness?.id === id) setViewingBusiness(null);
      } else {
        toast.error("Failed to delete business.");
      }
    }
  };

  const handleDeletePermanently = (id: string, name: string) => {
    if (confirm(`Are you sure you want to PERMANENTLY delete "${name}"? This action cannot be undone and the company will be gone forever.`)) {
      const deleted = deleteBusinessPermanently(id);
      if (deleted) {
        toast.success(`"${name}" deleted permanently.`);
        setBusinesses(getBusinesses());
        setSelectedIds(prev => prev.filter(x => x !== id));
        if (viewingBusiness?.id === id) setViewingBusiness(null);
      } else {
        toast.error("Failed to permanently delete business.");
      }
    }
  };

  const handleRestore = (id: string, name: string) => {
    const existing = businesses.find(b => b.id === id);
    const targetStatus: BusinessStatus = existing?.uniqueId ? "approved" : "pending";
    const updated = updateBusinessStatus(id, targetStatus);
    if (updated) {
      toast.success(`"${name}" restored. ${targetStatus === "approved" ? "Active and Live!" : "Sent to pending requests."}`);
      setBusinesses(getBusinesses());
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      toast.error("Failed to restore business.");
    }
  };

  const handleBulkApprove = () => {
    let count = 0;
    selectedIds.forEach(id => {
      const existing = businesses.find(b => b.id === id);
      const wasAlreadyApproved = existing?.status === "approved" || Boolean(existing?.uniqueId);

      const updated = updateBusinessStatus(id, "approved");
      if (updated) {
        count++;
        // Send email ONLY if this is a genuine first-time approval
        if (!wasAlreadyApproved && updated.email) {
          const formattedDate = new Date(updated.approvedAt || Date.now()).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          });

          sendApprovalEmail({
            data: {
              email: updated.email.trim().toLowerCase(),
              businessName: updated.business,
              ownerName: updated.name || "Business Owner",
              uniqueId: updated.uniqueId || `DS/${String(new Date().getMonth() + 1).padStart(2, '0')}/001`,
              approvalDate: formattedDate,
              category: updated.category,
              phone: updated.phone,
            },
          }).catch((err) => {
            console.error("Bulk approval email dispatch error:", err);
          });
        }
      }
    });
    toast.success(`Successfully approved ${count} business(es) live!`);
    setSelectedIds([]);
    setBusinesses(getBusinesses());
  };

  const handleBulkDeactivate = () => {
    let count = 0;
    selectedIds.forEach(id => {
      const success = updateBusinessStatus(id, "deactivated");
      if (success) count++;
    });
    toast.warning(`Successfully deactivated ${count} business(es).`);
    setSelectedIds([]);
    setBusinesses(getBusinesses());
  };

  const handleBulkDelete = () => {
    if (confirm(`Are you sure you want to move the ${selectedIds.length} selected business(es) to Deleted Listings?`)) {
      let count = 0;
      selectedIds.forEach(id => {
        const success = deleteBusiness(id);
        if (success) count++;
      });
      toast.success(`Successfully moved ${count} business(es) to Deleted Listings.`);
      setSelectedIds([]);
      setBusinesses(getBusinesses());
    }
  };

  const handleBulkDeletePermanently = () => {
    if (confirm(`Are you sure you want to PERMANENTLY delete the ${selectedIds.length} selected business(es)? This cannot be undone.`)) {
      let count = 0;
      selectedIds.forEach(id => {
        const success = deleteBusinessPermanently(id);
        if (success) count++;
      });
      toast.success(`Successfully deleted ${count} business(es) permanently.`);
      setSelectedIds([]);
      setBusinesses(getBusinesses());
    }
  };

  const handleBulkRestore = () => {
    let count = 0;
    selectedIds.forEach(id => {
      const existing = businesses.find(b => b.id === id);
      const targetStatus: BusinessStatus = existing?.uniqueId ? "approved" : "pending";
      const success = updateBusinessStatus(id, targetStatus);
      if (success) count++;
    });
    toast.success(`Successfully restored ${count} business(es).`);
    setSelectedIds([]);
    setBusinesses(getBusinesses());
  };

  const handleExportToCSV = () => {
    if (businesses.length === 0) {
      toast.error("No data available to export.");
      return;
    }

    const headers = [
      "ID",
      "Support ID",
      "Business Name",
      "Owner Name",
      "Category",
      "Sectors",
      "Phone",
      "WhatsApp",
      "Email",
      "Location",
      "Establish Year",
      "Aadhar Number",
      "GST Number",
      "Company Address",
      "Company Address Link",
      "Godown Address",
      "Godown Address Link",
      "Status",
      "Registered At",
      "Approved At"
    ];

    const escapeCsvField = (val: any) => {
      if (val === undefined || val === null) return '""';
      let str = String(val);
      str = str.replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = businesses.map((b) => [
      escapeCsvField(b.id),
      escapeCsvField(b.uniqueId || ""),
      escapeCsvField(b.business),
      escapeCsvField(b.name),
      escapeCsvField(b.category),
      escapeCsvField((b.sectors || []).join(", ")),
      escapeCsvField(b.phone),
      escapeCsvField(b.whatsapp || ""),
      escapeCsvField(b.email || ""),
      escapeCsvField(b.location),
      escapeCsvField(b.establishYear || ""),
      escapeCsvField(b.aadharNumber || ""),
      escapeCsvField(b.gstNumber || ""),
      escapeCsvField(b.companyAddress || ""),
      escapeCsvField(b.companyAddressLink || ""),
      escapeCsvField(b.godownAddress || ""),
      escapeCsvField(b.godownAddressLink || ""),
      escapeCsvField(b.status),
      escapeCsvField(b.registeredAt ? new Date(b.registeredAt).toISOString() : ""),
      escapeCsvField(b.approvedAt ? new Date(b.approvedAt).toISOString() : "")
    ]);

    const csvContent = "\uFEFF" + [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `dahej_directory_export_${dateStr}.csv`);
    link.style.visibility = "hidden";
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success("Businesses data exported successfully!");
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const formatTimestamp = (ts: number | undefined) => {
    if (!ts) return "-";
    return new Date(ts).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  // Split businesses into active and deleted
  const activeBusinesses = useMemo(() => businesses.filter((b) => b.status !== "deleted"), [businesses]);
  const deletedBusinesses = useMemo(() => businesses.filter((b) => b.status === "deleted"), [businesses]);

  // Stats calculation
  const totalCount = activeBusinesses.length;
  const pendingList = useMemo(() => activeBusinesses.filter((b) => b.status === "pending"), [activeBusinesses]);
  const approvedCount = useMemo(() => activeBusinesses.filter((b) => b.status === "approved").length, [activeBusinesses]);
  const deactivatedCount = useMemo(() => activeBusinesses.filter((b) => b.status === "deactivated").length, [activeBusinesses]);

  // Active featured businesses list for live preview and ordering
  const activeFeaturedBusinesses = useMemo(() => {
    const approved = activeBusinesses.filter((b) => b.status === "approved");
    if (approved.length === 0) return [];

    const result: any[] = [];
    featuredIdsInput.forEach((id) => {
      const found = approved.find((b) => b.id === id);
      if (found && !result.some((r) => r.id === found.id)) {
        result.push(found);
      }
    });

    if (result.length < 4) {
      for (const b of approved) {
        if (result.length >= 4) break;
        if (!result.some((r) => r.id === b.id)) {
          result.push(b);
        }
      }
    }

    return result.slice(0, 4);
  }, [activeBusinesses, featuredIdsInput]);

  // Filters search queries for active directory listings
  const filteredBusinesses = useMemo(() => {
    return activeBusinesses.filter((b) => {
      const sectors = Array.isArray(b.sectors) && b.sectors.length > 0
        ? b.sectors
        : b.category
        ? [b.category]
        : [];
      const sectorsText = sectors.join(" ").toLowerCase();

      const matchesSearch = 
        b.business.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.uniqueId && b.uniqueId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.id && b.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
        sectorsText.includes(searchQuery.toLowerCase());
        
      if (selectedStatusFilter === "all") return matchesSearch;
      return matchesSearch && b.status === selectedStatusFilter;
    });
  }, [activeBusinesses, searchQuery, selectedStatusFilter]);

  // Filters search queries for deleted listings
  const filteredDeletedBusinesses = useMemo(() => {
    return deletedBusinesses.filter((b) => {
      const sectors = Array.isArray(b.sectors) && b.sectors.length > 0
        ? b.sectors
        : b.category
        ? [b.category]
        : [];
      const sectorsText = sectors.join(" ").toLowerCase();

      const matchesSearch = 
        b.business.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.uniqueId && b.uniqueId.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.id && b.id.toLowerCase().includes(searchQuery.toLowerCase())) ||
        sectorsText.includes(searchQuery.toLowerCase());
        
      return matchesSearch;
    });
  }, [deletedBusinesses, searchQuery]);


  // Navigation Items Config
  const candidatePendingCount = useMemo(() => {
    return accountantApplications.filter(a => a.status === "pending").length;
  }, [accountantApplications]);

  const employerPendingCount = useMemo(() => {
    return employerRequirements.filter(r => r.status === "pending").length;
  }, [employerRequirements]);

  const navigationTabs: {
    id: "listings" | "requirements" | "candidates" | "employer_requirements" | "featured" | "inquiries" | "services" | "invoice" | "deleted" | "settings";
    label: string;
    icon: any;
    count?: string | number;
    countColor?: string;
  }[] = [
    { id: "listings", label: "Directory Listings", icon: Building2, count: pendingList.length > 0 ? `${pendingList.length} pending` : (activeBusinesses.length > 0 ? activeBusinesses.length : undefined), countColor: pendingList.length > 0 ? "bg-amber-500/20 text-amber-600 border border-amber-500/30 font-bold" : "bg-secondary text-foreground font-bold" },
    { 
      id: "requirements", 
      label: "Industrial Requirements", 
      icon: Package, 
      count: adminRequirements.length > 0 ? (
        adminRequirements.filter(r => r.status === "Open").length > 0 
          ? `${adminRequirements.filter(r => r.status === "Open").length} open` 
          : adminRequirements.length
      ) : undefined, 
      countColor: adminRequirements.filter(r => r.status === "Open").length > 0 
        ? "bg-emerald-500/20 text-emerald-600 border border-emerald-500/30 font-black" 
        : "bg-secondary text-foreground font-bold" 
    },
    { id: "candidates", label: "Accounting Candidates", icon: GraduationCap, count: accountantApplications.length > 0 ? accountantApplications.length : undefined, countColor: "bg-blue-500/20 text-blue-600 border border-blue-500/30 font-black" },
    { id: "employer_requirements", label: "Hiring Requirements", icon: Briefcase, count: employerRequirements.length > 0 ? employerRequirements.length : undefined, countColor: "bg-purple-500/20 text-purple-600 border border-purple-500/30 font-black" },
    { id: "featured", label: "Featured Companies", icon: Star, count: `${featuredIdsInput.length}/4`, countColor: "bg-accent/15 text-accent font-bold" },
    { id: "inquiries", label: "Inquiries & Reviews", icon: Mail, count: (inquiries.length + feedbacks.length) > 0 ? (inquiries.length + feedbacks.length) : undefined, countColor: "bg-secondary text-secondary-foreground border border-border font-bold" },
    { id: "services", label: "Services & Websites", icon: Globe, count: serviceWebsites.length, countColor: "bg-accent/15 text-accent font-bold" },
    { id: "invoice", label: "Invoice Generator", icon: FileText },
    { id: "deleted", label: "Deleted Listings", icon: Trash2, count: deletedBusinesses.length > 0 ? deletedBusinesses.length : undefined, countColor: "bg-destructive/15 text-destructive font-bold" },
    { id: "settings", label: "Global Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans flex flex-col antialiased selection:bg-accent/20">
      
      {/* Top Floating Glass Header (With 3-Bar Mobile Hamburger on Right) */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-card/85 backdrop-blur-xl shadow-xs transition-all">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
            
            {/* Left: Brand / Title */}
            <div className="flex items-center gap-2.5 sm:gap-3">
              <a href="/" className="flex items-center gap-2 group transition-transform active:scale-95" title="Visit Public Home">
                <img src={logoImg} alt="Surat Support Logo" className="h-8 sm:h-9 w-auto object-contain" />
              </a>
              <div className="h-4 sm:h-5 w-[1px] bg-border hidden sm:block" />
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="text-sm sm:text-base font-extrabold tracking-tight text-foreground hidden md:inline">
                  Dashboard
                </h1>
                <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[9px] sm:text-[10px] font-extrabold text-accent border border-accent/20 uppercase tracking-wider">
                  Admin
                </span>
              </div>
            </div>

            {/* Center: Global Search Bar (Visible on md+) */}
            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/60 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search listings, phone, categories..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-border bg-secondary/30 hover:bg-secondary/50 focus:bg-background pl-10 pr-4 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-all shadow-xs"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-0.5 rounded-full"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Quick Notifications, Admin Profile & 3-Bar Mobile Hamburger */}
            <div className="flex items-center gap-2 sm:gap-3">
              
              {/* Quick Pending Counter Pill */}
              {pendingList.length > 0 && (
                <button
                  onClick={() => setActiveAdminTab("listings")}
                  className="relative p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 hover:bg-amber-500/20 transition-colors shadow-xs cursor-pointer"
                  title={`${pendingList.length} Pending Approval`}
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[9px] font-black text-white shadow-xs animate-pulse">
                    {pendingList.length}
                  </span>
                </button>
              )}

              {/* Material Requirements Counter Pill */}
              {adminRequirements.length > 0 && (
                <button
                  onClick={() => setActiveAdminTab("requirements")}
                  className="relative p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 hover:bg-emerald-500/20 transition-colors shadow-xs cursor-pointer"
                  title={`${adminRequirements.length} Industrial Requirements (${adminRequirements.filter(r => r.status === "Open").length} Open)`}
                >
                  <Package className="h-4 w-4" />
                  {adminRequirements.filter(r => r.status === "Open").length > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-600 px-1 text-[9px] font-black text-white shadow-xs">
                      {adminRequirements.filter(r => r.status === "Open").length}
                    </span>
                  )}
                </button>
              )}

              {/* Accounting Candidates Counter Pill */}
              {accountantApplications.length > 0 && (
                <button
                  onClick={() => setActiveAdminTab("candidates")}
                  className="relative p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 hover:bg-blue-500/20 transition-colors shadow-xs cursor-pointer"
                  title={`${accountantApplications.length} Accounting Candidates Registered`}
                >
                  <GraduationCap className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[9px] font-black text-white shadow-xs">
                    {accountantApplications.length}
                  </span>
                </button>
              )}

              {/* Hiring Requirements / Companies Counter Pill */}
              {employerRequirements.length > 0 && (
                <button
                  onClick={() => setActiveAdminTab("employer_requirements")}
                  className="relative p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 hover:bg-purple-500/20 transition-colors shadow-xs cursor-pointer"
                  title={`${employerRequirements.length} Company Hiring Requirements Registered`}
                >
                  <Briefcase className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-600 px-1 text-[9px] font-black text-white shadow-xs">
                    {employerRequirements.length}
                  </span>
                </button>
              )}

              {/* Inquiries Counter Pill */}
              {(inquiries.length + feedbacks.length) > 0 && (
                <button
                  onClick={() => setActiveAdminTab("inquiries")}
                  className="relative p-2 rounded-xl bg-accent/10 border border-accent/20 text-accent hover:bg-accent/20 transition-colors shadow-xs cursor-pointer"
                  title={`${inquiries.length + feedbacks.length} Inquiries & Reviews`}
                >
                  <MessageSquare className="h-4 w-4" />
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black text-white shadow-xs">
                    {inquiries.length + feedbacks.length}
                  </span>
                </button>
              )}

              {/* Live Server Time (Desktop only) */}
              <div className="hidden lg:flex items-center gap-1.5 rounded-xl border border-border bg-secondary/30 px-3 py-1.5 text-xs font-mono font-bold text-accent shadow-xs">
                <Clock className="h-3.5 w-3.5" />
                <span>{time}</span>
              </div>

              {/* Admin Profile Pill (Desktop only) */}
              <div className="hidden lg:flex items-center gap-2.5 pl-1.5">
                <div className="relative">
                  <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-accent to-orange-500 p-[2px] shadow-sm flex items-center justify-center">
                    <div className="h-full w-full rounded-[10px] bg-card flex items-center justify-center text-accent font-black text-sm">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-card" title="Live Online" />
                </div>

                <div className="hidden xl:flex flex-col text-left">
                  <span className="text-xs font-bold text-foreground leading-none">{session?.email?.split('@')[0] || "Super Admin"}</span>
                  <span className="text-[10px] font-semibold text-muted-foreground mt-0.5">Control Center</span>
                </div>
              </div>

              {/* Desktop Logout Button */}
              <button
                onClick={handleLogout}
                className="hidden lg:flex items-center gap-1.5 rounded-xl border border-input hover:border-destructive/40 bg-card hover:bg-destructive/10 px-3 py-2 text-xs font-bold text-muted-foreground hover:text-destructive transition-all active:scale-95 shadow-xs cursor-pointer"
                title="Logout Session"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>

              {/* 3-BAR MOBILE HAMBURGER BUTTON (Top Right for Mobile/Tablet) */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden flex items-center justify-center h-10 w-10 rounded-2xl border border-border bg-secondary/70 hover:bg-secondary text-foreground transition-all shadow-xs cursor-pointer active:scale-90"
                aria-label="Toggle Navigation Menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5 text-accent" />
                ) : (
                  <Menu className="h-5 w-5 text-foreground" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OVER DRAWER MENU (Triggered by 3-Bar Top Right Button) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex justify-end animate-in fade-in duration-200">
          {/* Backdrop Overlay */}
          <div 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Drawer Panel */}
          <div 
            className="relative z-50 w-full max-w-xs sm:max-w-sm h-full bg-card/95 backdrop-blur-2xl border-l border-border shadow-2xl p-5 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 text-left"
            style={{ boxShadow: "-10px 0 40px rgba(0,0,0,0.3)" }}
          >
            {/* Drawer Top Header */}
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border/80">
                <div className="flex items-center gap-2.5">
                  <img src={logoImg} alt="Surat Support" className="h-8 w-auto object-contain" />
                  <div>
                    <h3 className="font-black text-sm text-foreground">Admin Control Hub</h3>
                    <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Surat Support</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-xl bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Admin User Chip in Mobile Drawer */}
              <div className="flex items-center gap-3 p-3.5 my-4 rounded-2xl bg-secondary/30 border border-border/60">
                <div className="relative">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-accent to-orange-500 p-[2px] flex items-center justify-center shrink-0">
                    <div className="h-full w-full rounded-[10px] bg-card flex items-center justify-center text-accent font-black">
                      <User className="h-4 w-4" />
                    </div>
                  </div>
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 border-2 border-card" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-foreground truncate">{session?.email || "Admin User"}</h4>
                  <span className="text-[10px] text-muted-foreground font-semibold">Live Administrator</span>
                </div>
              </div>

              {/* Navigation Options List */}
              <div className="space-y-1.5 mt-2">
                <div className="px-2 py-1 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
                  Navigation Menu
                </div>

                {navigationTabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeAdminTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveAdminTab(tab.id as any);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all text-left cursor-pointer ${
                        isActive
                          ? "bg-accent text-white shadow-md font-extrabold"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{tab.label}</span>
                      </div>
                      {tab.count !== undefined && (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isActive ? "bg-white text-accent shadow-xs" : tab.countColor
                        }`}>
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Drawer Bottom Actions */}
            <div className="pt-4 border-t border-border/80 space-y-3 mt-4">
              {/* Live Info */}
              <div className="flex items-center justify-between text-xs px-2 text-muted-foreground">
                <span>Approved Live: <strong className="text-emerald-600 font-bold">{approvedCount}</strong></span>
                <span>Live Time: <strong className="text-accent font-mono">{time}</strong></span>
              </div>

              {/* Visit Public Site */}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-secondary/80 hover:bg-secondary border border-border text-foreground font-bold text-xs py-2.5 px-3 shadow-xs transition-all"
              >
                <ArrowUpRight className="h-4 w-4 text-accent" />
                <span>Visit Public Site</span>
              </a>

              {/* Logout in Drawer */}
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-destructive/10 hover:bg-destructive/20 border border-destructive/20 text-destructive font-bold text-xs py-2.5 px-3 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout Session</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Page Layout */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-3 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col gap-5 sm:gap-6">
        
        {/* Welcome Dashboard Banner */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-7 shadow-sm transition-all" style={{ boxShadow: "var(--shadow-card)" }}>
          <div className="absolute top-0 right-0 -z-10 h-64 sm:h-72 w-64 sm:w-72 rounded-full bg-gradient-to-br from-accent/15 to-transparent blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5 text-left">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-accent border border-accent/20 mb-0.5">
                <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                <span>Surat Business Hub Industrial Directory</span>
              </div>
              <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
                Business Directory Manager
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm max-w-2xl leading-relaxed">
                Approve verified industrial registrations to show them live on the public directory, manage demo websites, or update platform settings.
              </p>
            </div>

            {/* Quick Actions in Banner */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 pt-2 sm:pt-0">
              <button
                onClick={handleExportToCSV}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl border border-border bg-secondary/60 hover:bg-secondary text-foreground px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs font-bold transition-all shadow-xs cursor-pointer active:scale-95"
                title="Export all data to CSV"
              >
                <ArrowDown className="h-3.5 w-3.5 text-accent" />
                <span>Export CSV</span>
              </button>

              <button
                onClick={() => {
                  setWebsiteForm(initialWebsiteForm);
                  setIsAddWebsiteModalOpen(true);
                }}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-3.5 py-2 sm:px-4 sm:py-2.5 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Website Demo</span>
              </button>
            </div>
          </div>
        </section>

        {/* Left Sidebar (Desktop Only) + Main Content Layout Grid */}
        <div className="flex flex-col lg:flex-row gap-5 sm:gap-6 items-start">
          
          {/* Left Navigation Sidebar Panel (HIDDEN ON MOBILE, VISIBLE ON LG+ DESKTOP) */}
          <aside className="hidden lg:block w-64 shrink-0 rounded-3xl border border-border bg-card p-4 shadow-sm space-y-2 sticky top-20 text-left transition-all" style={{ boxShadow: "var(--shadow-card)" }}>
            
            <div className="px-3 py-2 text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground flex items-center justify-between border-b border-border/60 mb-2">
              <span>Navigation Menu</span>
              <Activity className="h-3.5 w-3.5 text-accent" />
            </div>

            {/* Nav Tabs */}
            {navigationTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeAdminTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveAdminTab(tab.id as any)}
                  className={`w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs font-bold transition-all text-left cursor-pointer ${
                    isActive
                      ? "bg-accent text-white shadow-md font-extrabold"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{tab.label}</span>
                  </div>
                  {tab.count !== undefined && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isActive ? "bg-white text-accent shadow-xs" : tab.countColor
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Quick Status Box */}
            <div className="pt-4 border-t border-border/70 mt-3 text-[11px] space-y-2.5 px-2 text-muted-foreground">
              <div className="flex items-center justify-between font-medium">
                <span>Approved Live:</span>
                <span className="font-bold text-emerald-600">{approvedCount}</span>
              </div>
              <div className="flex items-center justify-between font-medium">
                <span>Database Sync:</span>
                <span className="inline-flex items-center gap-1 font-bold text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                  Active
                </span>
              </div>
            </div>

            {/* Visit Site Pill Button */}
            <div className="pt-3">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-secondary/80 hover:bg-secondary border border-border text-foreground font-bold text-xs py-2.5 px-3 shadow-xs hover:shadow-sm transition-all group cursor-pointer"
              >
                <ArrowUpRight className="h-4 w-4 text-accent group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                <span>Visit Public Site</span>
              </a>
            </div>
          </aside>

          {/* Right Main Content Panel */}
          <div className="flex-1 w-full min-w-0 flex flex-col gap-5 sm:gap-6">
            
            {activeAdminTab === "listings" ? (
              <>
                {/* 4 Modern Metric Cards Row (Responsive Grid: 2 cols on mobile, 4 on desktop) */}
                <section className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
                  
                  {/* Card 1: Total Registered */}
                  <div 
                    className="rounded-2xl sm:rounded-3xl border border-border bg-card p-3.5 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 transition-all hover:-translate-y-1 duration-300 relative overflow-hidden group text-left"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div className="absolute top-0 right-0 h-16 sm:h-24 w-16 sm:w-24 bg-accent/5 rounded-full blur-xl group-hover:bg-accent/10 transition-all pointer-events-none" />
                    <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0 text-accent shadow-xs group-hover:scale-105 transition-transform">
                      <Building2 className="h-5 w-5 sm:h-7 sm:w-7" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground block truncate">Total Registered</span>
                      <span className="text-xl sm:text-2xl font-black text-foreground mt-0.5 block tracking-tight">{totalCount}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground/80 mt-0.5 block hidden sm:block">Directory Base</span>
                    </div>
                  </div>

                  {/* Card 2: Pending Approval */}
                  <div 
                    className="rounded-2xl sm:rounded-3xl border border-border bg-card p-3.5 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 transition-all hover:-translate-y-1 duration-300 relative overflow-hidden group text-left"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div className="absolute top-0 right-0 h-16 sm:h-24 w-16 sm:w-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
                    <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-500 shadow-xs group-hover:scale-105 transition-transform">
                      <Clock className="h-5 w-5 sm:h-7 sm:w-7" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground block truncate">Pending Approval</span>
                      <span className="text-xl sm:text-2xl font-black text-amber-600 mt-0.5 block tracking-tight">{pendingList.length}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold text-amber-600/80 mt-0.5 block hidden sm:block">Action Required</span>
                    </div>
                  </div>

                  {/* Card 3: Active Live */}
                  <div 
                    className="rounded-2xl sm:rounded-3xl border border-border bg-card p-3.5 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 transition-all hover:-translate-y-1 duration-300 relative overflow-hidden group text-left"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div className="absolute top-0 right-0 h-16 sm:h-24 w-16 sm:w-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
                    <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-600 shadow-xs group-hover:scale-105 transition-transform">
                      <Check className="h-5 w-5 sm:h-7 sm:w-7" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground block truncate">Active Live</span>
                      <span className="text-xl sm:text-2xl font-black text-emerald-600 mt-0.5 block tracking-tight">{approvedCount}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold text-emerald-600/80 mt-0.5 block hidden sm:block">Publicly Visible</span>
                    </div>
                  </div>

                  {/* Card 4: Deactivated */}
                  <div 
                    className="rounded-2xl sm:rounded-3xl border border-border bg-card p-3.5 sm:p-5 shadow-sm flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 transition-all hover:-translate-y-1 duration-300 relative overflow-hidden group text-left"
                    style={{ boxShadow: "var(--shadow-card)" }}
                  >
                    <div className="absolute top-0 right-0 h-16 sm:h-24 w-16 sm:w-24 bg-slate-500/5 rounded-full blur-xl group-hover:bg-slate-500/10 transition-all pointer-events-none" />
                    <div className="h-11 w-11 sm:h-14 sm:w-14 rounded-xl sm:rounded-2xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center shrink-0 text-slate-500 shadow-xs group-hover:scale-105 transition-transform">
                      <X className="h-5 w-5 sm:h-7 sm:w-7" />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] sm:text-xs font-semibold text-muted-foreground block truncate">Deactivated</span>
                      <span className="text-xl sm:text-2xl font-black text-foreground mt-0.5 block tracking-tight">{deactivatedCount}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold text-muted-foreground/80 mt-0.5 block hidden sm:block">Hidden Records</span>
                    </div>
                  </div>
                </section>


                {/* Pending Requests Queue Table Layout */}
                <section className="flex flex-col gap-3 sm:gap-4 text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-black text-foreground">
                          Pending Registration Requests ({pendingList.length})
                        </h2>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground">Review and approve new company registrations to publish live</p>
                      </div>
                    </div>

                    {selectedIds.length > 0 && pendingList.some(b => selectedIds.includes(b.id)) && (
                      <button
                        onClick={handleBulkApprove}
                        className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve Selected</span>
                      </button>
                    )}
                  </div>

                  {pendingList.length === 0 ? (
                    <div className="rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-6 sm:p-8 text-center text-muted-foreground text-xs sm:text-sm shadow-xs">
                      No pending registration requests to approve. New submissions will appear here.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-border bg-card shadow-sm" style={{ boxShadow: "var(--shadow-card)" }}>
                      <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                        <thead>
                          <tr className="border-b border-border bg-secondary/30 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                            <th className="pl-4 sm:pl-6 pr-2 py-3.5 w-10">
                              <input
                                type="checkbox"
                                checked={pendingList.length > 0 && pendingList.every(b => selectedIds.includes(b.id))}
                                onChange={() => {
                                  const pendingIds = pendingList.map(b => b.id);
                                  const allSelected = pendingIds.every(id => selectedIds.includes(id));
                                  if (allSelected) {
                                    setSelectedIds(prev => prev.filter(id => !pendingIds.includes(id)));
                                  } else {
                                    setSelectedIds(prev => Array.from(new Set([...prev, ...pendingIds])));
                                  }
                                }}
                                className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                              />
                            </th>
                            <th className="px-4 py-3.5">Business & Owner</th>
                            <th className="px-4 py-3.5 text-accent font-extrabold">Support ID</th>
                            <th className="px-4 py-3.5">Selected Sectors</th>
                            <th className="px-4 py-3.5">Contact Info</th>
                            <th className="px-4 py-3.5">Aadhar & GST Details</th>
                            <th className="px-4 py-3.5 text-center">Est. Year</th>
                            <th className="px-4 py-3.5">Submitted Time</th>
                            <th className="px-4 sm:px-6 py-3.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {pendingList.map((req) => (
                            <tr key={req.id} className={`hover:bg-secondary/20 transition-colors ${selectedIds.includes(req.id) ? 'bg-accent/5' : ''}`}>
                              <td className="pl-4 sm:pl-6 pr-2 py-3.5">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(req.id)}
                                  onChange={() => toggleSelect(req.id)}
                                  className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-sm text-foreground">{req.business}</div>
                                <div className="text-muted-foreground mt-0.5">Owner: {req.name}</div>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-accent bg-accent/10 px-2.5 py-1 rounded-xl border border-accent/20">
                                  <Tag className="h-3 w-3" />
                                  <span>{req.uniqueId || `#${req.id.slice(0, 8)}`}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 max-w-[280px]">
                                <div className="flex flex-col gap-1.5">
                                  <div className="flex flex-wrap items-center gap-1 max-h-20 overflow-hidden">
                                    {(req.sectors && req.sectors.length > 0 ? req.sectors : [req.category]).slice(0, 3).map((sec) => (
                                      <span 
                                        key={sec} 
                                        title={sec}
                                        className="group inline-flex items-center gap-1 rounded-lg bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent border border-accent/20 max-w-[180px] shadow-xs"
                                      >
                                        <span className="truncate">{sec}</span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveCategoryFromBusiness(req.id, sec, req.business);
                                          }}
                                          className="hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950/40 rounded p-0.5 transition-colors cursor-pointer shrink-0"
                                          title={`Remove "${sec}" from ${req.business}`}
                                        >
                                          <X className="h-3 w-3 stroke-[2.5]" />
                                        </button>
                                      </span>
                                    ))}
                                    {(req.sectors || []).length > 3 && (
                                      <span className="text-[10px] font-bold text-accent bg-accent/15 px-1.5 py-0.5 rounded-md">
                                        +{(req.sectors || []).length - 3} more
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenManageCategories(req)}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 hover:bg-accent hover:text-white px-2 py-0.5 rounded-lg border border-accent/30 transition-all cursor-pointer shadow-xs active:scale-95"
                                      title="Manage/Delete Categories for this company"
                                    >
                                      <Settings className="h-2.5 w-2.5" />
                                      <span>Manage Categories ({(req.sectors || [req.category]).length})</span>
                                    </button>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-medium">Call: {req.phone}</div>
                                {req.whatsapp && <div className="text-emerald-600 font-medium mt-0.5">WA: {req.whatsapp}</div>}
                                {req.email && <div className="text-muted-foreground text-[11px] mt-0.5">{req.email}</div>}
                              </td>
                              <td className="px-4 py-3.5 font-mono text-[11px]">
                                <div>Aadhar: {req.aadharNumber ? `•••• •••• ${req.aadharNumber.slice(-4)}` : "N/A"}</div>
                                {req.gstNumber && <div className="mt-0.5">GST: {req.gstNumber}</div>}
                              </td>
                              <td className="px-4 py-3.5 text-center font-medium">
                                {req.establishYear || "N/A"}
                              </td>
                              <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                                {formatTimestamp(req.registeredAt)}
                              </td>
                              <td className="px-4 sm:px-6 py-3.5 text-right">
                                <div className="flex justify-end items-center gap-1.5">
                                  <button
                                    onClick={() => handleApprove(req.id, req.business)}
                                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
                                    title="Approve Live"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Approve</span>
                                  </button>
                                  
                                  <button
                                    onClick={() => handleOpenEditBusiness(req)}
                                    className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                    title="Edit Listing Details"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  
                                  <button
                                    onClick={() => setViewingBusiness(req)}
                                    className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                    title="View Full Profile Details"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  
                                  <button
                                    onClick={() => handleDelete(req.id, req.business)}
                                    className="p-1.5 rounded-lg border border-border hover:border-red-200 hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                                    title="Reject & Delete"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>

                {/* All Registered Directory Businesses Table */}
                <section className="flex flex-col gap-3 sm:gap-4 text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-border/80 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                        <Building2 className="h-4 w-4" />
                      </div>
                      <div>
                        <h2 className="text-base sm:text-lg font-black text-foreground">All Registered Businesses</h2>
                        <p className="text-[10px] sm:text-[11px] text-muted-foreground">Comprehensive directory database records</p>
                      </div>
                    </div>
                    
                    {/* Filter controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleExportToCSV}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-accent bg-accent/10 hover:bg-accent hover:text-white px-3 py-2 text-xs font-bold text-accent transition-all cursor-pointer shadow-xs active:scale-95"
                        title="Export all data to Excel-compatible CSV"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                        <span>Export CSV</span>
                      </button>

                      {/* Search */}
                      <div className="relative flex-1 sm:flex-none sm:w-56">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/60" />
                        <input
                          type="text"
                          placeholder="Search table..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="rounded-xl border border-input bg-card pl-9 pr-4 py-2 text-xs w-full outline-none focus:border-accent shadow-xs"
                        />
                      </div>

                      {/* Status Select */}
                      <select
                        value={selectedStatusFilter}
                        onChange={(e) => setSelectedStatusFilter(e.target.value)}
                        className="rounded-xl border border-input bg-card px-3 py-2 text-xs font-semibold outline-none focus:border-accent shadow-xs cursor-pointer"
                      >
                        <option value="all">All Statuses</option>
                        <option value="approved">Approved / Live</option>
                        <option value="pending">Pending</option>
                        <option value="deactivated">Deactivated</option>
                      </select>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-border bg-card shadow-sm" style={{ boxShadow: "var(--shadow-card)" }}>
                    <table className="w-full text-left border-collapse text-xs min-w-[800px]">
                      <thead>
                        <tr className="border-b border-border bg-secondary/30 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                          <th className="pl-4 sm:pl-6 pr-2 py-3.5 w-10">
                            <input
                              type="checkbox"
                              checked={filteredBusinesses.length > 0 && filteredBusinesses.every(b => selectedIds.includes(b.id))}
                              onChange={() => {
                                const visibleIds = filteredBusinesses.map(b => b.id);
                                const allSelected = visibleIds.every(id => selectedIds.includes(id));
                                if (allSelected) {
                                  setSelectedIds(prev => prev.filter(id => !visibleIds.includes(id)));
                                } else {
                                  setSelectedIds(prev => Array.from(new Set([...prev, ...visibleIds])));
                                }
                              }}
                              className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                            />
                          </th>
                          <th className="px-4 py-3.5">Business & Owner</th>
                          <th className="px-4 py-3.5 text-accent font-extrabold">Support ID</th>
                          <th className="px-4 py-3.5">Selected Sectors</th>
                          <th className="px-4 py-3.5">Contact Info</th>
                          <th className="px-4 py-3.5">Est. / Aadhar / GST</th>
                          <th className="px-4 py-3.5 text-center">Status</th>
                          <th className="px-4 py-3.5">Registration Time</th>
                          <th className="px-4 py-3.5">Approval Time</th>
                          <th className="px-4 sm:px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredBusinesses.length === 0 ? (
                          <tr>
                            <td colSpan={10} className="px-6 py-12 text-center text-muted-foreground font-medium">
                              No businesses match the search or filter criteria.
                            </td>
                          </tr>
                        ) : (
                          filteredBusinesses.map((b) => (
                            <tr key={b.id} className={`hover:bg-secondary/20 transition-colors ${selectedIds.includes(b.id) ? 'bg-accent/5' : ''}`}>
                              <td className="pl-4 sm:pl-6 pr-2 py-3.5">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(b.id)}
                                  onChange={() => toggleSelect(b.id)}
                                  className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                                />
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-bold text-sm text-foreground">{b.business}</div>
                                <div className="text-muted-foreground mt-0.5">Owner: {b.name}</div>
                              </td>
                              <td className="px-4 py-3.5 whitespace-nowrap">
                                {b.uniqueId ? (
                                  <div className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-accent bg-accent/10 px-2.5 py-1 rounded-xl border border-accent/30 shadow-xs">
                                    <Tag className="h-3.5 w-3.5" />
                                    <span>{b.uniqueId}</span>
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-lg border border-border">
                                    #{b.id.slice(0, 8)}
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 max-w-[280px]">
                                <div className="flex flex-col gap-1.5">
                                  <div className="flex flex-wrap items-center gap-1 max-h-20 overflow-hidden">
                                    {(b.sectors && b.sectors.length > 0 ? b.sectors : [b.category]).slice(0, 3).map((sec) => (
                                      <span 
                                        key={sec} 
                                        title={sec}
                                        className="group inline-flex items-center gap-1 rounded-lg bg-secondary/80 hover:bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground border border-border/80 max-w-[180px] shadow-xs"
                                      >
                                        <span className="truncate">{sec}</span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleRemoveCategoryFromBusiness(b.id, sec, b.business);
                                          }}
                                          className="hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950/40 rounded p-0.5 transition-colors cursor-pointer shrink-0"
                                          title={`Remove "${sec}" from ${b.business}`}
                                        >
                                          <X className="h-3 w-3 stroke-[2.5]" />
                                        </button>
                                      </span>
                                    ))}
                                    {(b.sectors || []).length > 3 && (
                                      <span className="text-[10px] font-bold text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-md">
                                        +{(b.sectors || []).length - 3} more
                                      </span>
                                    )}
                                  </div>
                                  <div>
                                    <button
                                      type="button"
                                      onClick={() => handleOpenManageCategories(b)}
                                      className="inline-flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 hover:bg-accent hover:text-white px-2 py-0.5 rounded-lg border border-accent/30 transition-all cursor-pointer shadow-xs active:scale-95"
                                      title="Manage/Delete Categories for this company"
                                    >
                                      <Settings className="h-2.5 w-2.5" />
                                      <span>Manage Categories ({(b.sectors || [b.category]).length})</span>
                                    </button>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-medium">Call: {b.phone}</div>
                                {b.whatsapp && <div className="text-emerald-600 font-medium mt-0.5">WA: {b.whatsapp}</div>}
                                {b.email && <div className="text-muted-foreground text-[11px] mt-0.5">{b.email}</div>}
                              </td>
                              <td className="px-4 py-3.5 text-[11px]">
                                <div>Est: {b.establishYear || "N/A"}</div>
                                <div className="font-mono text-muted-foreground mt-0.5">
                                  Aadhar: {b.aadharNumber ? `•••• ${b.aadharNumber.slice(-4)}` : "N/A"}
                                </div>
                                {b.gstNumber && <div className="font-mono text-muted-foreground mt-0.5">GST: {b.gstNumber}</div>}
                              </td>
                              <td className="px-4 py-3.5 text-center">
                                {b.status === "approved" && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-200 shadow-xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Live
                                  </span>
                                )}
                                {b.status === "pending" && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-600 border border-amber-200 shadow-xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                                    Pending
                                  </span>
                                )}
                                {b.status === "deactivated" && (
                                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500 border border-slate-200 shadow-xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                                    Inactive
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                                {formatTimestamp(b.registeredAt)}
                              </td>
                              <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                                {formatTimestamp(b.approvedAt)}
                              </td>
                              <td className="px-4 sm:px-6 py-3.5 text-right">
                                <div className="flex justify-end items-center gap-1.5">
                                  <button
                                    onClick={() => handleOpenEditBusiness(b)}
                                    className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                    title="Edit Listing Details"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>

                                  <button
                                    onClick={() => setViewingBusiness(b)}
                                    className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                    title="View Full Profile Details"
                                  >
                                    <Eye className="h-3.5 w-3.5" />
                                  </button>
                                  
                                  {b.status === "approved" ? (
                                    <button
                                      onClick={() => handleDeactivate(b.id, b.business)}
                                      className="p-1.5 rounded-lg border border-border hover:border-amber-500/30 hover:bg-amber-50 text-amber-600 transition-colors cursor-pointer"
                                      title="Deactivate Listing"
                                    >
                                      <Power className="h-3.5 w-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => handleApprove(b.id, b.business)}
                                      className="p-1.5 rounded-lg border border-border hover:border-emerald-500/30 hover:bg-emerald-50 text-emerald-600 transition-colors cursor-pointer"
                                      title="Approve / Activate Listing"
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </button>
                                  )}

                                  <button
                                    onClick={() => handleDelete(b.id, b.business)}
                                    className="p-1.5 rounded-lg border border-border hover:border-red-200 hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                                    title="Delete / Move to Trash"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            ) : activeAdminTab === "featured" ? (
              <div className="flex flex-col gap-5 sm:gap-6 animate-in fade-in duration-200 text-left">
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col gap-4 sm:gap-5"
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-border/80">
                    <div>
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent border border-accent/20 mb-1">
                        <Star className="h-3.5 w-3.5 fill-accent" /> Homepage Featured Showcase
                      </div>
                      <h2 className="text-lg sm:text-xl font-black text-foreground">Select 4 Featured Companies for Home Page</h2>
                      <p className="text-xs text-muted-foreground mt-1">
                        Choose exactly 4 approved companies to feature prominently below the Hero section on the main home page.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const success = updateSiteSettings({ featuredBusinessIds: featuredIdsInput });
                        if (success) {
                          toast.success("Featured 4 companies saved for Home Page!");
                        } else {
                          toast.error("Failed to save featured companies.");
                        }
                      }}
                      className="self-start sm:self-auto rounded-xl sm:rounded-2xl bg-accent px-5 sm:px-6 py-2 sm:py-2.5 text-xs font-bold text-white shadow-md hover:bg-orange-600 transition-all shrink-0 cursor-pointer active:scale-95"
                    >
                      Save Selection ({featuredIdsInput.length}/4)
                    </button>
                  </div>

                  {/* Live Home Page Preview Cards */}
                  <div className="bg-secondary/20 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-border/80 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        <h3 className="font-black text-xs sm:text-sm text-foreground uppercase tracking-wide">
                          Live Showcase Preview ({activeFeaturedBusinesses.length} Companies)
                        </h3>
                      </div>
                      <span className="text-[10px] sm:text-[11px] text-muted-foreground font-semibold">
                        Re-order priority or remove companies directly below
                      </span>
                    </div>

                    {activeFeaturedBusinesses.length === 0 ? (
                      <div className="p-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-2xl">
                        No approved businesses available to feature yet.
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 mt-1">
                        {activeFeaturedBusinesses.map((b: any, idx: number) => {
                          const isExplicitlySelected = featuredIdsInput.includes(b.id);
                          return (
                            <div 
                              key={b.id} 
                              className="flex flex-col justify-between rounded-2xl border border-accent/40 bg-card p-3.5 sm:p-4 shadow-sm relative transition-all hover:border-accent"
                            >
                              {/* Top Rank Header */}
                              <div className="flex items-center justify-between gap-2 pb-2 border-b border-border/50">
                                <span className="text-[10px] font-black text-white bg-accent px-2 py-0.5 rounded-lg shadow-xs">
                                  #{idx + 1} Featured
                                </span>
                                <div className="flex items-center gap-1">
                                  {/* Reorder Left */}
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const currentList = activeFeaturedBusinesses.map((x: any) => x.id);
                                        const temp = currentList[idx];
                                        currentList[idx] = currentList[idx - 1];
                                        currentList[idx - 1] = temp;
                                        isFeaturedDirty.current = true;
                                        setFeaturedIdsInput(currentList);
                                      }}
                                      className="p-1 rounded-lg bg-secondary hover:bg-accent/20 text-foreground transition-colors"
                                      title="Move Left"
                                    >
                                      <ArrowUp className="h-3 w-3 rotate-270" />
                                    </button>
                                  )}
                                  {/* Reorder Right */}
                                  {idx < activeFeaturedBusinesses.length - 1 && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const currentList = activeFeaturedBusinesses.map((x: any) => x.id);
                                        const temp = currentList[idx];
                                        currentList[idx] = currentList[idx + 1];
                                        currentList[idx + 1] = temp;
                                        isFeaturedDirty.current = true;
                                        setFeaturedIdsInput(currentList);
                                      }}
                                      className="p-1 rounded-lg bg-secondary hover:bg-accent/20 text-foreground transition-colors"
                                      title="Move Right"
                                    >
                                      <ArrowDown className="h-3 w-3 rotate-270" />
                                    </button>
                                  )}
                                  {/* Remove */}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      isFeaturedDirty.current = true;
                                      setFeaturedIdsInput(prev => prev.filter(x => x !== b.id));
                                    }}
                                    className="p-1 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                                    title="Remove from featured"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Card Content */}
                              <div className="py-3 text-xs space-y-1.5 text-left">
                                <div className="flex items-center justify-between gap-1">
                                  <h4 className="font-bold text-sm text-foreground leading-tight line-clamp-1">{b.business}</h4>
                                  {b.uniqueId && (
                                    <span className="font-mono text-[9px] font-black text-accent bg-accent/10 px-1.5 py-0.5 rounded-md border border-accent/20 shrink-0">
                                      {b.uniqueId}
                                    </span>
                                  )}
                                </div>
                                <p className="text-muted-foreground text-[11px]">Owner: {b.name}</p>
                                <div className="flex items-center gap-1 text-[11px] text-accent font-medium pt-1">
                                  <Phone className="h-3 w-3 shrink-0" />
                                  <span>{b.phone}</span>
                                </div>
                                {(b.companyAddress || b.location) && (
                                  <div className="flex items-start gap-1 text-[10px] text-muted-foreground line-clamp-1">
                                    <MapPin className="h-3 w-3 text-accent shrink-0 mt-0.5" />
                                    <span>{b.companyAddress || b.location}</span>
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-1 pt-1.5">
                                  {(Array.isArray(b.sectors) && b.sectors.length > 0 ? b.sectors : [b.category]).slice(0, 2).map((sec: string) => (
                                    <span key={sec} className="text-[9px] bg-secondary/80 px-2 py-0.5 rounded-full text-secondary-foreground font-medium">
                                      {sec}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Footer Tag */}
                              <div className="pt-2 border-t border-border/40 text-[9px] text-muted-foreground flex justify-between items-center">
                                <span>Status: <strong className="text-emerald-600 font-bold">Approved Live</strong></span>
                                {isExplicitlySelected && (
                                  <span className="text-accent font-bold">Custom Picked</span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* List of Approved Businesses */}
                  <div className="mt-2">
                    <h3 className="font-bold text-sm text-foreground mb-3">All Approved Directory Businesses ({businesses.filter(b => b.status === "approved").length}):</h3>
                    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
                      {businesses.filter(b => b.status === "approved").map((b) => {
                        const isSelected = featuredIdsInput.includes(b.id);
                        return (
                          <div
                            key={b.id}
                            onClick={() => {
                              if (isSelected) {
                                isFeaturedDirty.current = true;
                                setFeaturedIdsInput(prev => prev.filter(x => x !== b.id));
                              } else {
                                if (featuredIdsInput.length >= 4) {
                                  toast.error("You can select maximum 4 featured companies. Please uncheck one first.");
                                  return;
                                }
                                isFeaturedDirty.current = true;
                                setFeaturedIdsInput(prev => [...prev, b.id]);
                              }
                            }}
                            className={`flex items-start justify-between gap-3 p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
                              isSelected
                                ? "border-accent bg-accent/5 shadow-sm"
                                : "border-border bg-card hover:border-accent/40"
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <div className={`h-5 w-5 rounded-lg border mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected ? "bg-accent border-accent text-white" : "border-input bg-background"
                              }`}>
                                {isSelected && <Check className="h-3.5 w-3.5" />}
                              </div>
                              <div className="min-w-0">
                                <h4 className="font-bold text-sm text-foreground truncate">{b.business}</h4>
                                <p className="text-xs text-muted-foreground truncate">{b.name} • {b.phone}</p>
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {(Array.isArray(b.sectors) && b.sectors.length > 0 ? b.sectors : [b.category]).slice(0, 2).map((sec: string) => (
                                    <span key={sec} className="text-[10px] bg-secondary px-2 py-0.5 rounded-full text-secondary-foreground">
                                      {sec}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            {isSelected && (
                              <span className="text-[10px] font-black text-accent bg-accent/15 px-2.5 py-0.5 rounded-full shrink-0">
                                #{featuredIdsInput.indexOf(b.id) + 1} Featured
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </div>
            ) : activeAdminTab === "inquiries" ? (
              <InquiriesTab 
                inquiries={inquiries}
                feedbacks={feedbacks}
                onRefresh={() => {
                  setInquiries(getInquiries());
                  setFeedbacks(getFeedbacks());
                }}
              />
            ) : activeAdminTab === "services" ? (
              <div className="flex flex-col gap-5 sm:gap-6 animate-in fade-in duration-200 text-left">
                {/* Header & Quick Action */}
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent border border-accent/20 mb-2">
                      <Globe className="h-3.5 w-3.5" /> Demo Websites Management
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-foreground">Services & Business Websites Showcase</h2>
                    <p className="text-xs text-muted-foreground mt-1">
                      Manage industrial demo websites visible to visitors on the public <code>/services</code> page.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setWebsiteForm(initialWebsiteForm);
                      setIsAddWebsiteModalOpen(true);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-bold shadow-md transition-all shrink-0 active:scale-95 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add New Demo Website</span>
                  </button>
                </section>

                {/* Quick Stats Grid */}
                <section className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-3">
                  <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-sm flex items-center gap-3.5">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                      <Globe className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-muted-foreground block">Total Websites</span>
                      <span className="text-lg sm:text-xl font-bold text-foreground">{serviceWebsites.length}</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-sm flex items-center gap-3.5">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 shrink-0">
                      <Check className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-muted-foreground block">Active & Live</span>
                      <span className="text-lg sm:text-xl font-bold text-emerald-600">
                        {serviceWebsites.filter(w => w.status === "active").length}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-card p-3.5 sm:p-4 shadow-sm flex items-center gap-3.5">
                    <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-500 shrink-0">
                      <Eye className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-muted-foreground block">Hidden / Draft</span>
                      <span className="text-lg sm:text-xl font-bold text-slate-500">
                        {serviceWebsites.filter(w => w.status === "hidden").length}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Search & Filter Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-3">
                  <div className="flex items-center gap-2">
                    <Globe className="h-5 w-5 text-accent" />
                    <h3 className="text-base font-bold text-foreground">
                      All Showcase Websites ({filteredWebsites.length})
                    </h3>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground/60" />
                    <input
                      type="text"
                      placeholder="Search websites by name, sector..."
                      value={websiteSearchQuery}
                      onChange={(e) => setWebsiteSearchQuery(e.target.value)}
                      className="rounded-xl border border-input bg-card pl-9 pr-4 py-2 text-xs w-full outline-none focus:border-accent"
                    />
                  </div>
                </div>

                {/* Quick Bulk Action Banner */}
                {selectedWebsiteIds.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 p-3 bg-accent/10 border border-accent/20 rounded-2xl animate-in fade-in duration-200">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-accent">
                        {selectedWebsiteIds.length} {selectedWebsiteIds.length === 1 ? "website" : "websites"} selected
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedWebsiteIds([])}
                        className="text-[11px] text-muted-foreground hover:text-foreground underline cursor-pointer"
                      >
                        Deselect All
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleBulkPublishWebsites}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Publish Live</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkHideWebsites}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                      >
                        <Power className="h-3.5 w-3.5" />
                        <span>Hide / Draft</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleBulkDeleteWebsites}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Websites Table / List */}
                {filteredWebsites.length === 0 ? (
                  <div className="rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-8 sm:p-12 text-center text-muted-foreground text-sm">
                    No demo websites found. Click "+ Add New Demo Website" to create one.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-border bg-card shadow-sm">
                    <table className="w-full text-left border-collapse text-xs min-w-[750px]">
                      <thead>
                        <tr className="border-b border-border bg-secondary/30 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                          <th className="pl-4 sm:pl-6 pr-2 py-3.5 w-10">
                            <input
                              type="checkbox"
                              checked={filteredWebsites.length > 0 && filteredWebsites.every(w => selectedWebsiteIds.includes(w.id))}
                              onChange={() => {
                                const currentIds = filteredWebsites.map(w => w.id);
                                const allSelected = currentIds.every(id => selectedWebsiteIds.includes(id));
                                if (allSelected) {
                                  setSelectedWebsiteIds(prev => prev.filter(id => !currentIds.includes(id)));
                                } else {
                                  setSelectedWebsiteIds(prev => Array.from(new Set([...prev, ...currentIds])));
                                }
                              }}
                              className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                              title="Select all filtered websites"
                            />
                          </th>
                          <th className="px-3 py-3.5 w-16">Preview</th>
                          <th className="px-4 py-3.5">Website Title & Sector</th>
                          <th className="px-4 py-3.5">Target Demo Link</th>
                          <th className="px-4 py-3.5 text-center">Order</th>
                          <th className="px-4 py-3.5 text-center">Status</th>
                          <th className="px-4 sm:px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredWebsites.map((item) => (
                          <tr key={item.id} className={`hover:bg-secondary/20 transition-colors ${selectedWebsiteIds.includes(item.id) ? 'bg-accent/5' : ''}`}>
                            <td className="pl-4 sm:pl-6 pr-2 py-3.5">
                              <input
                                type="checkbox"
                                checked={selectedWebsiteIds.includes(item.id)}
                                onChange={() => toggleSelectWebsite(item.id)}
                                className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                              />
                            </td>

                            <td className="px-3 py-3.5">
                              <div className="h-12 w-16 rounded-xl overflow-hidden border border-border bg-secondary shrink-0">
                                <img
                                  src={item.thumbnailUrl || "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80"}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                  onError={(e) => {
                                    (e.target as HTMLElement).style.display = "none";
                                  }}
                                />
                              </div>
                            </td>

                            <td className="px-4 py-3.5 max-w-xs">
                              <div className="font-bold text-sm text-foreground">{item.title}</div>
                              <div className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{item.tagline}</div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="inline-block rounded-full bg-accent/10 px-2.5 py-0.5 text-[10px] font-semibold text-accent border border-accent/20">
                                  {item.category}
                                </span>
                                {item.featured && (
                                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-500/20">
                                    <Sparkles className="h-2.5 w-2.5" /> Featured
                                  </span>
                                )}
                              </div>
                            </td>

                            <td className="px-4 py-3.5">
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-accent hover:underline font-semibold max-w-[200px] truncate"
                              >
                                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{item.url}</span>
                              </a>
                              <div className="text-[10px] text-muted-foreground mt-0.5">
                                {item.features?.length || 0} features listed
                              </div>
                            </td>

                            <td className="px-4 py-3.5 text-center font-mono font-bold">
                              {item.displayOrder || 0}
                            </td>

                            <td className="px-4 py-3.5 text-center">
                              {item.status === "active" ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-200 shadow-xs">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Active Live
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-600 border border-slate-200 shadow-xs">
                                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                                  Hidden
                                </span>
                              )}
                            </td>

                            <td className="px-4 sm:px-6 py-3.5 text-right">
                              <div className="flex justify-end items-center gap-1.5">
                                <a
                                  href={`/services/${slugifyWebsiteTitle(item.title) || item.id}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg border border-accent/30 bg-accent/5 hover:bg-accent/15 text-accent transition-colors"
                                  title="Open Dedicated Description Page (Client View)"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </a>

                                <button
                                  type="button"
                                  onClick={() => {
                                    const pageUrl = `${window.location.origin}/services/${slugifyWebsiteTitle(item.title) || item.id}`;
                                    navigator.clipboard.writeText(pageUrl);
                                    toast.success(`Copied shareable link for "${item.title}"!`);
                                  }}
                                  className="p-1.5 rounded-lg border border-border hover:border-emerald-500/50 hover:bg-emerald-50/50 text-muted-foreground hover:text-emerald-600 transition-colors cursor-pointer"
                                  title="Copy Shareable Link for WhatsApp"
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </button>

                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors"
                                  title="Open Live Website Demo (External)"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>

                                <button
                                  type="button"
                                  onClick={() => handleToggleWebsiteStatus(item.id)}
                                  className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                    item.status === "active"
                                      ? "border-amber-500/30 hover:bg-amber-50 text-amber-600"
                                      : "border-emerald-500/30 hover:bg-emerald-50 text-emerald-600"
                                  }`}
                                  title={item.status === "active" ? "Hide from Services Page" : "Publish to Services Page"}
                                >
                                  <Power className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setEditingWebsite({ ...item })}
                                  className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                  title="Edit Website Details"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteWebsite(item.id, item.title)}
                                  className="p-1.5 rounded-lg border border-border hover:border-red-200 hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                                  title="Delete Website"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : activeAdminTab === "candidates" ? (
              <AccountingCandidatesTab
                candidates={accountantApplications}
                onViewCandidate={(c) => setViewingCandidate(c)}
                onUpdateStatus={handleUpdateCandidateStatus}
                onDelete={handleDeleteCandidate}
                onBulkDelete={handleBulkDeleteCandidates}
                onBulkUpdateStatus={handleBulkUpdateCandidateStatus}
              />
            ) : activeAdminTab === "employer_requirements" ? (
              <EmployerRequirementsTab
                requirements={employerRequirements}
                onViewRequirement={(r) => setViewingEmployer(r)}
                onUpdateStatus={handleUpdateEmployerStatus}
                onDelete={handleDeleteEmployer}
                onBulkDelete={handleBulkDeleteEmployers}
                onBulkUpdateStatus={handleBulkUpdateEmployerStatus}
              />
            ) : activeAdminTab === "requirements" ? (
              <MaterialRequirementsTab
                requirements={adminRequirements}
                onRefresh={loadAdminRequirements}
                onUpdateStatus={handleUpdateMaterialRequirementStatus}
                onDelete={handleDeleteMaterialRequirement}
                onBulkDelete={handleBulkDeleteMaterialRequirements}
                onBulkUpdateStatus={handleBulkUpdateMaterialRequirementStatus}
                onUpdateQuoteStatus={handleUpdateQuoteStatus}
              />
            ) : activeAdminTab === "invoice" ? (
              <InvoiceGeneratorTab businesses={activeBusinesses} />
            ) : activeAdminTab === "deleted" ? (
              <section className="flex flex-col gap-3 sm:gap-4 text-left animate-in fade-in duration-200">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0">
                      <Trash2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-foreground">
                        Deleted Business Listings ({filteredDeletedBusinesses.length})
                      </h2>
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground">Restore listings or permanently erase them from the database</p>
                    </div>
                  </div>
                  
                  {selectedIds.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        onClick={handleBulkRestore}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Restore ({selectedIds.length})</span>
                      </button>
                      <button
                        onClick={handleBulkDeletePermanently}
                        className="inline-flex items-center gap-1 rounded-xl bg-red-600 hover:bg-red-700 text-white px-3.5 py-1.5 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete ({selectedIds.length})</span>
                      </button>
                    </div>
                  )}
                </div>

                {filteredDeletedBusinesses.length === 0 ? (
                  <div className="rounded-2xl sm:rounded-3xl border border-dashed border-border bg-card/45 p-8 sm:p-12 text-center text-muted-foreground text-sm">
                    {searchQuery ? "No deleted companies match your search." : "No deleted business listings found."}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl sm:rounded-3xl border border-border bg-card shadow-sm">
                    <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                      <thead>
                        <tr className="border-b border-border bg-secondary/30 text-muted-foreground font-bold uppercase tracking-wider text-[10px]">
                          <th className="pl-4 sm:pl-6 pr-2 py-3.5 w-10">
                            <input
                              type="checkbox"
                              checked={filteredDeletedBusinesses.length > 0 && filteredDeletedBusinesses.every(b => selectedIds.includes(b.id))}
                              onChange={() => {
                                const deletedIds = filteredDeletedBusinesses.map(b => b.id);
                                const allSelected = deletedIds.every(id => selectedIds.includes(id));
                                if (allSelected) {
                                  setSelectedIds(prev => prev.filter(id => !deletedIds.includes(id)));
                                } else {
                                  setSelectedIds(prev => Array.from(new Set([...prev, ...deletedIds])));
                                }
                              }}
                              className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                            />
                          </th>
                          <th className="px-4 py-3.5">Business & Owner</th>
                          <th className="px-4 py-3.5 text-accent font-extrabold">Support ID</th>
                          <th className="px-4 py-3.5">Selected Sectors</th>
                          <th className="px-4 py-3.5">Contact Info</th>
                          <th className="px-4 py-3.5">Aadhar & GST Details</th>
                          <th className="px-4 py-3.5">Submitted Time</th>
                          <th className="px-4 sm:px-6 py-3.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredDeletedBusinesses.map((b) => (
                          <tr key={b.id} className={`hover:bg-secondary/20 transition-colors ${selectedIds.includes(b.id) ? 'bg-accent/5' : ''}`}>
                            <td className="pl-4 sm:pl-6 pr-2 py-3.5">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(b.id)}
                                onChange={() => toggleSelect(b.id)}
                                className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4 cursor-pointer"
                              />
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-bold text-sm text-foreground">{b.business}</div>
                              <div className="text-muted-foreground mt-0.5">Owner: {b.name}</div>
                            </td>
                            <td className="px-4 py-3.5 whitespace-nowrap">
                              {b.uniqueId ? (
                                <div className="inline-flex items-center gap-1.5 font-mono text-xs font-extrabold text-accent bg-accent/10 px-2.5 py-1 rounded-xl border border-accent/30 shadow-xs">
                                  <Tag className="h-3.5 w-3.5" />
                                  <span>{b.uniqueId}</span>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-lg border border-border">
                                  #{b.id.slice(0, 8)}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 max-w-[280px]">
                              <div className="flex flex-col gap-1.5">
                                <div className="flex flex-wrap items-center gap-1 max-h-20 overflow-hidden">
                                  {(b.sectors && b.sectors.length > 0 ? b.sectors : [b.category]).slice(0, 3).map((sec) => (
                                    <span 
                                      key={sec} 
                                      title={sec}
                                      className="group inline-flex items-center gap-1 rounded-lg bg-secondary px-2 py-0.5 text-[10px] font-medium text-secondary-foreground border border-border max-w-[180px] shadow-xs"
                                    >
                                      <span className="truncate">{sec}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRemoveCategoryFromBusiness(b.id, sec, b.business);
                                        }}
                                        className="hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950/40 rounded p-0.5 transition-colors cursor-pointer shrink-0"
                                        title={`Remove "${sec}" from ${b.business}`}
                                      >
                                        <X className="h-3 w-3 stroke-[2.5]" />
                                      </button>
                                    </span>
                                  ))}
                                  {(b.sectors || []).length > 3 && (
                                    <span className="text-[10px] font-bold text-muted-foreground bg-secondary px-1.5 py-0.5 rounded-md">
                                      +{(b.sectors || []).length - 3} more
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenManageCategories(b)}
                                    className="inline-flex items-center gap-1 text-[10px] font-bold text-accent bg-accent/10 hover:bg-accent hover:text-white px-2 py-0.5 rounded-lg border border-accent/30 transition-all cursor-pointer shadow-xs active:scale-95"
                                    title="Manage/Delete Categories for this company"
                                  >
                                    <Settings className="h-2.5 w-2.5" />
                                    <span>Manage Categories ({(b.sectors || [b.category]).length})</span>
                                  </button>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="font-medium">Call: {b.phone}</div>
                              {b.whatsapp && <div className="text-emerald-600 font-medium mt-0.5">WA: {b.whatsapp}</div>}
                              {b.email && <div className="text-muted-foreground text-[11px] mt-0.5">{b.email}</div>}
                            </td>
                            <td className="px-4 py-3.5 font-mono text-[11px]">
                              <div>Aadhar: {b.aadharNumber ? `•••• •••• ${b.aadharNumber.slice(-4)}` : "N/A"}</div>
                              {b.gstNumber && <div className="mt-0.5">GST: {b.gstNumber}</div>}
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground whitespace-nowrap">
                              {formatTimestamp(b.registeredAt)}
                            </td>
                            <td className="px-4 sm:px-6 py-3.5 text-right font-medium">
                              <div className="flex justify-end items-center gap-1.5">
                                <button
                                  onClick={() => handleRestore(b.id, b.business)}
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                                  title="Restore Company"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  <span>Restore</span>
                                </button>
                                
                                <button
                                  onClick={() => setViewingBusiness(b)}
                                  className="p-1.5 rounded-lg border border-border hover:border-accent hover:bg-accent/5 text-muted-foreground hover:text-accent transition-colors cursor-pointer"
                                  title="View Details"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>

                                <button
                                  onClick={() => handleDeletePermanently(b.id, b.business)}
                                  className="p-1.5 rounded-lg border border-border hover:border-red-200 hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                                  title="Delete Permanently"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ) : (
              <div className="flex flex-col gap-5 sm:gap-6 animate-in fade-in duration-200 text-left">
                {/* Database Connection Status Settings */}
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col gap-4 text-left" 
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex items-center gap-2.5 pb-1">
                    <div className="h-10 w-10 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-foreground">Cloud Database Connection Status</h3>
                      <p className="text-xs text-muted-foreground">Verify database settings for live website data synchronization</p>
                    </div>
                  </div>
                  
                  <div className="border-t border-border/80 pt-4 text-xs space-y-2">
                    {!dbConfig ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="h-3 w-3 animate-spin rounded-full border border-current border-t-transparent" />
                        <span>Loading database configuration status...</span>
                      </div>
                    ) : dbConfig.ok ? (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-emerald-600 font-bold">
                          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>DATABASE_URL is Configured (Active)</span>
                        </div>
                        <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 p-3 sm:p-4 bg-secondary/30 rounded-2xl border border-border">
                          <div>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Host:</span>
                            <span className="font-semibold text-foreground break-all">{dbConfig.host}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Port:</span>
                            <span className="font-semibold text-foreground">{dbConfig.port}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Database Name:</span>
                            <span className="font-semibold text-foreground">{dbConfig.database}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Protocol:</span>
                            <span className="font-semibold text-foreground">{dbConfig.protocol}</span>
                          </div>
                        </div>
                        {dbConfig.host === "localhost" || dbConfig.host === "127.0.0.1" ? (
                          <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-3.5 sm:p-4 text-xs text-destructive mt-2 leading-relaxed">
                            <span className="font-bold">⚠️ Action Required:</span> Your database host is set to <strong>localhost</strong>. Please update your Vercel <code>DATABASE_URL</code> to a hosted database (like Neon or Supabase).
                          </div>
                        ) : (
                          <div className="text-[11px] text-emerald-600/90 mt-2">
                            ✓ Deployed server is successfully configured with a remote database host.
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-destructive font-bold">
                          <span className="h-2 w-2 rounded-full bg-destructive" />
                          <span>DATABASE_URL Connection Error</span>
                        </div>
                        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-3.5 sm:p-4 text-xs text-destructive leading-relaxed">
                          <strong>Error:</strong> {dbConfig.error || "Database URL configuration missing or invalid."}
                        </div>
                      </div>
                    )}
                  </div>
                </section>

                {/* Brevo Email & Automated OTP Notification Settings */}
                <EmailSettingsCard />

                {/* Homepage Statistics Settings */}
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col gap-4 text-left" 
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex items-center gap-2.5 pb-1">
                    <div className="h-10 w-10 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                      <Settings className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-foreground">Homepage Statistics Settings</h3>
                      <p className="text-xs text-muted-foreground">Configure the stats displayed in the hero section of the homepage</p>
                    </div>
                  </div>

                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const success = updateSiteSettings({
                        verifiedContactsStat: verifiedContactsInput.trim(),
                        categoriesStat: categoriesInput.trim(),
                      });
                      if (success) {
                        toast.success("Homepage statistics updated successfully!");
                      } else {
                        toast.error("Failed to update settings.");
                      }
                    }} 
                    className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-3 items-end border-t border-border/80 pt-4 text-xs"
                  >
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Verified Contacts Stat</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 190+"
                        value={verifiedContactsInput}
                        onChange={(e) => setVerifiedContactsInput(e.target.value)}
                        className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Categories Stat</label>
                      <input 
                        type="text" 
                        required
                        placeholder="e.g. 45+"
                        value={categoriesInput}
                        onChange={(e) => setCategoriesInput(e.target.value)}
                        className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                      />
                    </div>
                    <button 
                      type="submit"
                      className="rounded-xl bg-accent hover:bg-orange-600 text-white py-2.5 font-bold shadow-sm transition-all text-center active:scale-95 cursor-pointer"
                    >
                      Save Statistics Settings
                    </button>
                  </form>
                </section>

                {/* Danger Zone: Wipe Database */}
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-red-200 bg-red-50/50 p-4 sm:p-6 shadow-sm flex flex-col gap-4 text-left animate-in fade-in duration-200" 
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex items-center gap-2.5 pb-1">
                    <div className="h-10 w-10 rounded-2xl bg-red-100 border border-red-200 flex items-center justify-center text-red-600 shrink-0">
                      <Trash2 className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-red-800">Danger Zone (Wipe All Data)</h3>
                      <p className="text-xs text-red-600">Permanently delete all businesses, inquiries, and feedbacks from the database</p>
                    </div>
                  </div>

                  <div className="border-t border-red-200/50 pt-4 text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <p className="text-red-700 max-w-xl leading-relaxed">
                      Warning: Wiping the database will permanently delete all registered businesses, inquiries, and feedbacks. This action is irreversible.
                    </p>
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm("WARNING: Are you absolutely sure you want to delete ALL data? This will permanently wipe businesses, inquiries, and feedback from the database and cannot be undone.")) {
                          try {
                            const res = await clearAllDatabaseTables();
                            if (res && res.success) {
                              localStorage.setItem("dahej_directory_businesses", JSON.stringify([]));
                              localStorage.setItem("dahej_directory_inquiries", JSON.stringify([]));
                              localStorage.setItem("dahej_directory_feedbacks", JSON.stringify([]));
                              localStorage.setItem("dahej_directory_deleted_ids", JSON.stringify([]));
                              
                              setBusinesses([]);
                              setInquiries([]);
                              setFeedbacks([]);
                              
                              toast.success("Database and local cache wiped successfully!");
                            } else {
                              toast.error(`Wipe failed: ${res?.error || "Unknown error"}`);
                            }
                          } catch (err: any) {
                            toast.error(`Wipe failed: ${err.message || String(err)}`);
                          }
                        }
                      }}
                      className="w-full md:w-auto rounded-xl bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 font-bold shadow-sm transition-all text-center shrink-0 active:scale-95 cursor-pointer"
                    >
                      Wipe Database & Cache
                    </button>
                  </div>
                </section>

                {/* Category Management Panel */}
                <section 
                  className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-sm flex flex-col gap-4 text-left" 
                  style={{ boxShadow: "var(--shadow-card)" }}
                >
                  <div className="flex items-center gap-2.5 pb-1">
                    <div className="h-10 w-10 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                      <Layers className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-foreground">GIDC Sectors & Categories</h3>
                      <p className="text-xs text-muted-foreground">Manage public directory categories and add new GIDC industrial sectors</p>
                    </div>
                  </div>

                  <div className="grid gap-6 grid-cols-1 md:grid-cols-3 border-t border-border/80 pt-4">
                    {/* Add category form */}
                    <div className="md:col-span-1 border-b md:border-b-0 md:border-r border-border/80 pb-6 md:pb-0 md:pr-6 flex flex-col gap-3">
                      <h3 className="font-extrabold text-xs text-foreground uppercase tracking-wider">Add New Category</h3>
                      <form onSubmit={handleAddCategory} className="flex flex-col gap-3 text-xs">
                        <div className="flex flex-col gap-1">
                          <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Category Name</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Electrical Instruments"
                            value={newCatName}
                            onChange={(e) => setNewCatName(e.target.value)}
                            className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                          />
                        </div>
                        
                        {/* Dynamic Category Icon Upload / Text input */}
                        <div className="flex flex-col gap-1">
                          <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Category Icon (Upload / Emoji)</label>
                          <div className="flex items-center gap-3 mt-0.5">
                            <div className="h-10 w-10 rounded-xl border border-border bg-card flex items-center justify-center text-xl shrink-0">
                              {newCatIcon.startsWith("data:") ? (
                                <img src={newCatIcon} alt="" className="h-7 w-7 object-contain" />
                              ) : (
                                <span>{newCatIcon}</span>
                              )}
                            </div>
                            <div className="flex-1 flex gap-2">
                              <input 
                                type="file" 
                                accept="image/*"
                                id="category-icon-upload"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setNewCatIcon(reader.result as string);
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                                className="hidden"
                              />
                              <label 
                                htmlFor="category-icon-upload"
                                className="rounded-xl border border-input bg-card px-3 py-2 text-xs font-semibold hover:border-accent hover:text-accent cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm"
                              >
                                Upload File
                              </label>
                              {!newCatIcon.startsWith("data:") ? (
                                <input 
                                  type="text" 
                                  placeholder="Or emoji"
                                  value={newCatIcon}
                                  onChange={(e) => setNewCatIcon(e.target.value)}
                                  className="rounded-xl border border-input bg-background px-2 py-2 outline-none focus:border-accent w-20 text-center text-xs"
                                />
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setNewCatIcon("📁")}
                                  className="rounded-xl border border-destructive/20 bg-destructive/5 text-destructive px-3 py-2 text-xs font-semibold hover:bg-destructive/10 transition-colors cursor-pointer"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Description</label>
                          <textarea 
                            placeholder="Brief description of industries under this sector..."
                            value={newCatDesc}
                            onChange={(e) => setNewCatDesc(e.target.value)}
                            className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none h-20"
                          />
                        </div>
                        <button 
                          type="submit"
                          className="rounded-xl bg-accent hover:bg-orange-600 text-white py-2.5 text-xs font-bold shadow-sm transition-all text-center active:scale-95 cursor-pointer"
                        >
                          Create Category
                        </button>
                      </form>
                    </div>

                    {/* View categories list */}
                    <div className="md:col-span-2 flex flex-col gap-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 border-b border-border/60">
                        <div className="flex items-center gap-2">
                          <h3 className="font-extrabold text-xs text-foreground uppercase tracking-wider">
                            Registered Categories ({categoriesList.length})
                          </h3>
                          <span className="text-[10px] bg-accent/10 text-accent font-bold px-2 py-0.5 rounded-full border border-accent/20">
                            Permanent DB
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={handleRestoreDefaultCategories}
                            className="text-[11px] font-bold text-accent bg-accent/5 hover:bg-accent/10 border border-accent/20 px-2.5 py-1 rounded-xl transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                            title={`Ensure all ${DEFAULT_CATEGORIES.length} standard industrial categories are present`}
                          >
                            <Layers className="h-3 w-3" />
                            Sync {DEFAULT_CATEGORIES.length} Defaults
                          </button>
                        </div>
                      </div>

                      {/* Search category */}
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="text"
                          placeholder="Search categories (e.g. Steel, Valves, Transport, Solar)..."
                          value={categorySearchQuery}
                          onChange={(e) => setCategorySearchQuery(e.target.value)}
                          className="w-full pl-9 pr-8 py-2 rounded-xl border border-input bg-background text-xs outline-none focus:border-accent shadow-sm"
                        />
                        {categorySearchQuery && (
                          <button
                            type="button"
                            onClick={() => setCategorySearchQuery("")}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs p-1"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>

                      {/* Categories Grid */}
                      {(() => {
                        const filtered = categoriesList.filter(c => 
                          c.name.toLowerCase().includes(categorySearchQuery.toLowerCase()) ||
                          c.description.toLowerCase().includes(categorySearchQuery.toLowerCase())
                        );

                        if (filtered.length === 0) {
                          return (
                            <div className="py-8 text-center text-xs text-muted-foreground border border-dashed border-border rounded-2xl p-4 bg-secondary/5">
                              No categories found matching "{categorySearchQuery}".
                            </div>
                          );
                        }

                        return (
                          <div className="grid gap-2.5 grid-cols-1 sm:grid-cols-2 max-h-[380px] overflow-y-auto pr-1">
                            {filtered.map((c) => (
                              <div key={c.name} className="flex items-start justify-between gap-2 border border-border p-3.5 rounded-2xl bg-secondary/15 relative animate-in fade-in duration-200 hover:border-accent/30 transition-all shadow-sm">
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div className="shrink-0">
                                    <CategoryIcon 
                                      name={c.name} 
                                      icon={c.icon} 
                                      variant="badge" 
                                      className="h-4.5 w-4.5" 
                                      containerClassName="h-10 w-10 rounded-xl" 
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-bold text-xs text-foreground truncate">{c.name}</div>
                                    <div className="text-[10px] text-muted-foreground leading-normal mt-0.5 line-clamp-2">{c.description}</div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCategory({ ...c });
                                      setEditingCategoryOldName(c.name);
                                    }}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-colors cursor-pointer"
                                    title="Edit Category"
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={() => handleDeleteCategory(c.name)}
                                    className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                                    title="Delete Category"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </section>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Details View Modal */}
      {viewingBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-lg bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left max-h-[88vh] sm:max-h-[90vh] overflow-y-auto"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close */}
            <button
              onClick={() => setViewingBusiness(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border/80 pr-8">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-base sm:text-lg leading-tight text-foreground truncate">
                  {viewingBusiness.business}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                  {(viewingBusiness.sectors && viewingBusiness.sectors.length > 0 ? viewingBusiness.sectors : [viewingBusiness.category]).map((sec) => (
                    <span 
                      key={sec} 
                      title={sec}
                      className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold text-secondary-foreground border border-border max-w-[260px] shadow-xs"
                    >
                      <span className="truncate">{sec}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCategoryFromBusiness(viewingBusiness.id, sec, viewingBusiness.business)}
                        className="hover:text-red-600 hover:bg-red-100 dark:hover:bg-red-950/40 rounded-full p-0.5 transition-colors cursor-pointer shrink-0"
                        title={`Remove "${sec}" from ${viewingBusiness.business}`}
                      >
                        <X className="h-3 w-3 stroke-[2.5]" />
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      handleOpenEditBusiness(viewingBusiness);
                      setViewingBusiness(null);
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-accent hover:underline px-1.5 py-0.5 rounded cursor-pointer"
                    title="Add or change categories"
                  >
                    <Plus className="h-3 w-3" /> Edit Categories
                  </button>
                </div>
              </div>
            </div>

            {/* Support ID Prominent Highlight Banner */}
            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-accent/10 p-3.5 border border-accent/25 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-accent text-white flex items-center justify-center font-bold shrink-0">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-accent">Surat Support Unique ID</span>
                  <div className="font-mono text-sm sm:text-base font-extrabold text-foreground">
                    {viewingBusiness.uniqueId ? viewingBusiness.uniqueId : "Will be generated upon Approval"}
                  </div>
                </div>
              </div>
              {viewingBusiness.uniqueId && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(viewingBusiness.uniqueId!);
                    toast.success(`Support ID "${viewingBusiness.uniqueId}" copied to clipboard!`);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-card border border-accent/30 text-xs font-bold text-accent hover:bg-accent hover:text-white transition-all shadow-xs cursor-pointer active:scale-95"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy ID</span>
                </button>
              )}
            </div>

            <div className="mt-4 sm:mt-5 space-y-4 text-xs text-foreground">
              {/* Description */}
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Business Description</span>
                <p className="mt-1 text-muted-foreground leading-relaxed text-xs sm:text-sm bg-secondary/30 p-3.5 rounded-2xl border border-border/50 break-words whitespace-pre-wrap">
                  {viewingBusiness.description}
                </p>
              </div>

              {/* Owner details */}
              <div className="grid grid-cols-2 gap-4 border-b border-border/40 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Owner Name</span>
                  <p className="mt-0.5 font-bold text-sm">{viewingBusiness.name}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Establish Year</span>
                  <p className="mt-0.5 font-bold text-sm">{viewingBusiness.establishYear || "N/A"}</p>
                </div>
              </div>

              {/* Identity & Legal */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-b border-border/40 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">GST Number</span>
                  <p className="mt-0.5 font-mono font-bold text-sm break-all">{viewingBusiness.gstNumber || "Not Provided"}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Aadhar Card</span>
                  <p className="mt-0.5 font-mono font-bold text-sm">{viewingBusiness.aadharNumber || "Not Provided"}</p>
                </div>
              </div>

              {/* Contact info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 border-b border-border/40 pb-3">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Phone No</span>
                  <p className="mt-0.5 font-bold text-sm text-accent">{viewingBusiness.phone}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">WhatsApp No</span>
                  <p className="mt-0.5 font-bold text-sm text-emerald-600">{viewingBusiness.whatsapp || "Not Provided"}</p>
                </div>
              </div>

              {/* Address details */}
              <div className="border-b border-border/40 pb-3 space-y-2.5">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Company Address</span>
                  <div className="mt-0.5 text-xs sm:text-sm font-semibold flex flex-wrap items-center gap-x-2">
                    <span>{viewingBusiness.companyAddress || viewingBusiness.location}</span>
                    {viewingBusiness.companyAddressLink && (
                      <a 
                        href={viewingBusiness.companyAddressLink} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-bold hover:underline shrink-0"
                      >
                        <MapPin className="h-3 w-3" /> Open in Maps ↗
                      </a>
                    )}
                  </div>
                </div>
                {viewingBusiness.godownAddress && (
                  <div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Godown Address</span>
                    <div className="mt-0.5 text-xs sm:text-sm font-semibold flex flex-wrap items-center gap-x-2">
                      <span>{viewingBusiness.godownAddress}</span>
                      {viewingBusiness.godownAddressLink && (
                        <a 
                          href={viewingBusiness.godownAddressLink} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 font-bold hover:underline shrink-0"
                        >
                          <MapPin className="h-3 w-3" /> Open in Maps ↗
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Timeline details */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Registered Time</span>
                  <p className="mt-0.5 text-muted-foreground">{formatTimestamp(viewingBusiness.registeredAt)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wide">Approval Time</span>
                  <p className="mt-0.5 text-muted-foreground">{formatTimestamp(viewingBusiness.approvedAt)}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  handleOpenEditBusiness(viewingBusiness);
                  setViewingBusiness(null);
                }}
                className="rounded-xl sm:rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-bold hover:border-accent hover:text-accent transition-colors flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Edit className="h-3.5 w-3.5" />
                <span>Edit</span>
              </button>

              <button
                onClick={() => setViewingBusiness(null)}
                className="rounded-xl sm:rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-bold hover:bg-secondary transition-colors cursor-pointer"
              >
                Close
              </button>
              
              {viewingBusiness.status !== "approved" ? (
                <button
                  onClick={() => {
                    handleApprove(viewingBusiness.id, viewingBusiness.business);
                    setViewingBusiness(null);
                  }}
                  className="rounded-xl sm:rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Approve Registration
                </button>
              ) : (
                <button
                  onClick={() => {
                    handleDeactivate(viewingBusiness.id, viewingBusiness.business);
                    setViewingBusiness(null);
                  }}
                  className="rounded-xl sm:rounded-2xl bg-amber-500 hover:bg-amber-600 text-white px-5 py-2.5 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  Deactivate Profile
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Details Edit Modal */}
      {editingBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-lg bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left max-h-[88vh] sm:max-h-[90vh] overflow-y-auto"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close */}
            <button
              onClick={() => setEditingBusiness(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border/80 mb-5 pr-8">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Building2 className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base sm:text-lg leading-tight text-foreground">
                  Edit Business Listing
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">Modify listing info and sectors</p>
              </div>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!editingBusiness.sectors || editingBusiness.sectors.length === 0) {
                toast.error("Please select at least one category / sector for this business!");
                return;
              }
              const primaryCategory = editingBusiness.sectors[0] || editingBusiness.category || "General Industrial";
              const success = updateBusinessDetails(editingBusiness.id, {
                business: editingBusiness.business,
                name: editingBusiness.name,
                category: primaryCategory,
                sectors: editingBusiness.sectors,
                description: editingBusiness.description,
                phone: editingBusiness.phone,
                whatsapp: editingBusiness.whatsapp,
                email: editingBusiness.email,
                gstNumber: editingBusiness.gstNumber,
                aadharNumber: editingBusiness.aadharNumber,
                establishYear: editingBusiness.establishYear,
                location: editingBusiness.companyAddress || editingBusiness.location,
                companyAddress: editingBusiness.companyAddress,
                companyAddressLink: editingBusiness.companyAddressLink,
                godownAddress: editingBusiness.godownAddress,
                godownAddressLink: editingBusiness.godownAddressLink,
                uniqueId: editingBusiness.uniqueId,
              });
              if (success) {
                toast.success("Business details and categories updated successfully!");
                setEditingBusiness(null);
                setBusinesses(getBusinesses());
              } else {
                toast.error("Failed to update business details.");
              }
            }} className="space-y-4 text-xs">
              
              {/* Company & Owner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Company Name</label>
                  <input 
                    type="text"
                    required
                    value={editingBusiness.business}
                    onChange={(e) => setEditingBusiness({...editingBusiness, business: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Owner Name</label>
                  <input 
                    type="text"
                    required
                    value={editingBusiness.name}
                    onChange={(e) => setEditingBusiness({...editingBusiness, name: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Establish Year & Support ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Establish Year</label>
                  <input 
                    type="text"
                    required
                    maxLength={4}
                    value={editingBusiness.establishYear || ""}
                    onChange={(e) => setEditingBusiness({...editingBusiness, establishYear: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Support ID</label>
                  <input 
                    type="text"
                    value={editingBusiness.uniqueId || ""}
                    onChange={(e) => setEditingBusiness({...editingBusiness, uniqueId: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent font-bold text-accent font-mono"
                    placeholder="DS/MM/XXX"
                  />
                </div>
              </div>

              {/* Multi-Category & Sector Selection Box */}
              <div className="flex flex-col gap-2.5 rounded-2xl border border-border/90 bg-secondary/20 p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="font-bold text-[11px] text-foreground uppercase tracking-wide flex items-center gap-2">
                      <span>Categories & Sectors</span>
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-accent text-white font-extrabold shadow-xs">
                        {(editingBusiness.sectors || []).length} Selected
                      </span>
                    </label>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      Select one or more categories for this business. (1st selected is Primary)
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {(editingBusiness.sectors || []).length > 0 && (
                      <button
                        type="button"
                        onClick={() => setEditingBusiness({ ...editingBusiness, sectors: [], category: "" as any })}
                        className="text-[10px] font-bold text-destructive hover:underline px-2 py-0.5 rounded cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>
                </div>

                {/* Selected Chips */}
                {(editingBusiness.sectors && editingBusiness.sectors.length > 0) ? (
                  <div className="flex flex-wrap gap-1.5 p-2.5 bg-background rounded-xl border border-border/70 max-h-28 overflow-y-auto shadow-xs">
                    {editingBusiness.sectors.map((secName, idx) => {
                      const catObj = categoriesList.find(c => c.name.toLowerCase() === secName.toLowerCase());
                      const icon = catObj?.icon || "📁";
                      return (
                        <span 
                          key={secName} 
                          className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 border border-accent/40 text-foreground px-2.5 py-1 text-xs font-semibold shadow-xs animate-in zoom-in-95 duration-150"
                        >
                          <CategoryIcon name={secName} icon={icon} className="h-3.5 w-3.5 shrink-0 text-accent" />
                          <span className="truncate max-w-[200px]">{secName}</span>
                          {idx === 0 && (
                            <span className="text-[9px] bg-accent text-white px-1.5 py-0.2 rounded-full font-black uppercase tracking-tight">
                              Primary
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (editingBusiness.sectors || []).filter(s => s !== secName);
                              setEditingBusiness({
                                ...editingBusiness,
                                sectors: updated,
                                category: updated[0] || ("" as any),
                              });
                            }}
                            className="ml-0.5 hover:bg-destructive/20 hover:text-destructive rounded-full p-0.5 transition-colors text-muted-foreground cursor-pointer"
                            title={`Remove ${secName}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl border border-dashed border-amber-400 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-medium text-center">
                    ⚠️ No category selected. Please select at least 1 category from the list below.
                  </div>
                )}

                {/* Category Search Input */}
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    value={editBusinessCatSearch}
                    onChange={(e) => setEditBusinessCatSearch(e.target.value)}
                    placeholder="Search all 51 categories (e.g. Water, Chemical, Fabrication, Security)..."
                    className="w-full rounded-xl border border-input bg-background pl-8 pr-8 py-2 text-xs outline-none focus:border-accent"
                  />
                  {editBusinessCatSearch && (
                    <button
                      type="button"
                      onClick={() => setEditBusinessCatSearch("")}
                      className="absolute right-2.5 top-2 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Categories Grid (Scrollable) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto p-1.5 border border-input/60 rounded-xl bg-background">
                  {categoriesList
                    .filter(c => !editBusinessCatSearch.trim() || c.name.toLowerCase().includes(editBusinessCatSearch.toLowerCase().trim()))
                    .map((c) => {
                      const isSelected = (editingBusiness.sectors || []).includes(c.name);
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => {
                            const currentSectors = editingBusiness.sectors || [];
                            const updated = isSelected
                              ? currentSectors.filter(s => s !== c.name)
                              : [...currentSectors, c.name];
                            setEditingBusiness({
                              ...editingBusiness,
                              sectors: updated,
                              category: updated[0] || ("" as any),
                            });
                          }}
                          className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer select-none text-xs ${
                            isSelected
                              ? "bg-accent/15 border-accent text-accent-foreground font-bold shadow-xs"
                              : "border-transparent bg-secondary/30 hover:bg-secondary/70 text-muted-foreground hover:text-foreground"
                          }`}
                        >
                          <div className={`h-4 w-4 rounded-md flex items-center justify-center shrink-0 border text-[10px] transition-colors ${
                            isSelected ? "bg-accent border-accent text-white" : "border-muted-foreground/40 bg-background"
                          }`}>
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                          <CategoryIcon name={c.name} icon={c.icon} className="h-4 w-4 shrink-0" />
                          <span className="truncate flex-1">{c.name}</span>
                        </button>
                      );
                    })}
                  {categoriesList.filter(c => !editBusinessCatSearch.trim() || c.name.toLowerCase().includes(editBusinessCatSearch.toLowerCase().trim())).length === 0 && (
                    <div className="col-span-full p-4 text-center text-xs text-muted-foreground">
                      No categories found matching "{editBusinessCatSearch}"
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Business Description</label>
                <textarea
                  required
                  value={editingBusiness.description}
                  onChange={(e) => setEditingBusiness({...editingBusiness, description: e.target.value})}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent h-20 resize-none"
                />
              </div>

              {/* Phone & WhatsApp */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Phone Number</label>
                  <input 
                    type="text"
                    required
                    value={editingBusiness.phone}
                    onChange={(e) => setEditingBusiness({...editingBusiness, phone: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">WhatsApp Number</label>
                  <input 
                    type="text"
                    value={editingBusiness.whatsapp || ""}
                    onChange={(e) => setEditingBusiness({...editingBusiness, whatsapp: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Email & GST */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Email Address</label>
                  <input 
                    type="email"
                    required
                    value={editingBusiness.email}
                    onChange={(e) => setEditingBusiness({...editingBusiness, email: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    GST Number {!editingBusiness.aadharNumber && <span className="text-red-500">*</span>}
                  </label>
                  <input 
                    type="text"
                    required={!editingBusiness.aadharNumber}
                    value={editingBusiness.gstNumber || ""}
                    onChange={(e) => setEditingBusiness({...editingBusiness, gstNumber: e.target.value})}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent font-mono"
                    placeholder={editingBusiness.aadharNumber ? "Optional" : "Required"}
                  />
                </div>
              </div>

              {/* Aadhar */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Aadhar Number {!editingBusiness.gstNumber && <span className="text-red-500">*</span>}
                </label>
                <input 
                  type="text"
                  required={!editingBusiness.gstNumber}
                  maxLength={12}
                  value={editingBusiness.aadharNumber || ""}
                  onChange={(e) => setEditingBusiness({...editingBusiness, aadharNumber: e.target.value})}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent font-mono"
                  placeholder={editingBusiness.gstNumber ? "Optional" : "Required"}
                />
              </div>

              {/* Address details editing */}
              <div className="border-t border-border/80 pt-3">
                <span className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide block mb-2">Address details</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Company Address (Required)</label>
                    <textarea 
                      required
                      value={editingBusiness.companyAddress || editingBusiness.location || ""}
                      onChange={(e) => setEditingBusiness({...editingBusiness, companyAddress: e.target.value})}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent h-14 resize-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Company Maps Link</label>
                    <input 
                      type="text"
                      value={editingBusiness.companyAddressLink || ""}
                      onChange={(e) => setEditingBusiness({...editingBusiness, companyAddressLink: e.target.value})}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                      placeholder="https://maps.app.goo.gl/..."
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Godown Address</label>
                    <textarea 
                      value={editingBusiness.godownAddress || ""}
                      onChange={(e) => setEditingBusiness({...editingBusiness, godownAddress: e.target.value})}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent h-14 resize-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Godown Maps Link</label>
                    <input 
                      type="text"
                      value={editingBusiness.godownAddressLink || ""}
                      onChange={(e) => setEditingBusiness({...editingBusiness, godownAddressLink: e.target.value})}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                      placeholder="https://maps.app.goo.gl/..."
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setEditingBusiness(null)}
                  className="rounded-xl sm:rounded-2xl border border-border bg-card px-4 py-2.5 text-xs font-bold hover:bg-secondary transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-5 py-2.5 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Category Manager Modal for a specific business */}
      {managingCategoriesBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-2xl bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left max-h-[90vh] overflow-y-auto flex flex-col"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.3)" }}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-border/80 pr-8">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent shrink-0">
                  <Tag className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-accent">Company Category Manager</span>
                  <h3 className="font-extrabold text-base sm:text-lg leading-tight text-foreground truncate">
                    {managingCategoriesBusiness.business}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Delete invalid/unwanted categories entered by client or add verified categories.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setManagingCategoriesBusiness(null)}
                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-5 flex-1 overflow-y-auto pr-1">
              {/* Section 1: Assigned Categories list */}
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-border/50">
                  <div className="flex items-center gap-2">
                    <h4 className="font-extrabold text-xs text-foreground uppercase tracking-wider">
                      Assigned Categories ({(managingCategoriesBusiness.sectors || [managingCategoriesBusiness.category]).length})
                    </h4>
                    <span className="text-[10px] bg-accent/10 text-accent font-bold px-2 py-0.5 rounded-full border border-accent/20">
                      Active on Company
                    </span>
                  </div>
                </div>

                {(() => {
                  const sectors = Array.isArray(managingCategoriesBusiness.sectors) && managingCategoriesBusiness.sectors.length > 0
                    ? managingCategoriesBusiness.sectors
                    : (managingCategoriesBusiness.category ? [managingCategoriesBusiness.category] : []);

                  if (sectors.length === 0) {
                    return (
                      <div className="py-6 text-center text-xs text-amber-500 bg-amber-500/10 border border-dashed border-amber-500/30 rounded-2xl p-4 mt-2 font-medium">
                        ⚠️ No categories assigned to this company. Please select at least one category below.
                      </div>
                    );
                  }

                  return (
                    <div className="grid gap-2.5 grid-cols-1 mt-2.5">
                      {sectors.map((sec, idx) => {
                        const isLong = sec.length > 60;
                        const catObj = categoriesList.find(c => c.name.toLowerCase() === sec.toLowerCase());
                        const icon = catObj?.icon || "📁";

                        return (
                          <div 
                            key={sec}
                            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                              isLong 
                                ? "border-red-400/50 bg-red-50/20 dark:bg-red-950/20 shadow-xs" 
                                : "border-border bg-secondary/15 hover:border-accent/30"
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <span className="bg-card rounded-xl border border-border shrink-0 flex items-center justify-center h-9 w-9 shadow-xs mt-0.5">
                                <CategoryIcon name={sec} icon={icon} className="h-4.5 w-4.5" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-xs sm:text-sm text-foreground break-words">
                                    {sec}
                                  </span>
                                  {idx === 0 && (
                                    <span className="text-[9px] bg-accent text-white px-2 py-0.5 rounded-full font-black uppercase tracking-tight shrink-0">
                                      Primary Category
                                    </span>
                                  )}
                                  {isLong && (
                                    <span className="text-[9px] bg-red-500/10 text-red-600 border border-red-500/20 px-2 py-0.5 rounded-full font-extrabold shrink-0">
                                      ⚠️ Long Client Text ({sec.length} chars)
                                    </span>
                                  )}
                                </div>
                                {catObj?.description && (
                                  <p className="text-[10px] text-muted-foreground line-clamp-1 mt-0.5">{catObj.description}</p>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              {/* Remove from this company */}
                              <button
                                type="button"
                                onClick={() => handleRemoveCategoryFromManagingBusiness(sec)}
                                className="px-3 py-1.5 rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                                title={`Remove from this company`}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Remove from Company</span>
                              </button>

                              {/* Delete Globally */}
                              <button
                                type="button"
                                onClick={() => handleDeleteCategoryGlobally(sec)}
                                className="px-2.5 py-1.5 rounded-xl border border-destructive/40 text-destructive hover:bg-destructive/10 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                title={`Delete permanently from whole website`}
                              >
                                <span>Delete Globally</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>

              {/* Section 2: Add Standard Categories */}
              <div className="pt-3 border-t border-border/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
                  <h4 className="font-extrabold text-xs text-foreground uppercase tracking-wider">
                    Add Categories to this Company ({categoriesList.length} Available)
                  </h4>
                </div>

                {/* Search */}
                <div className="relative mb-2.5">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search standard industrial categories (e.g. Environmental, Water, Monitoring, Fabrication)..."
                    value={manageCatSearchQuery}
                    onChange={(e) => setManageCatSearchQuery(e.target.value)}
                    className="w-full pl-8 pr-8 py-2 rounded-xl border border-input bg-background text-xs outline-none focus:border-accent"
                  />
                  {manageCatSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setManageCatSearchQuery("")}
                      className="absolute right-2.5 top-2 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 border border-border/70 rounded-2xl bg-secondary/10">
                  {categoriesList
                    .filter(c => !manageCatSearchQuery.trim() || c.name.toLowerCase().includes(manageCatSearchQuery.toLowerCase().trim()))
                    .map((c) => {
                      const currentSectors = Array.isArray(managingCategoriesBusiness.sectors) && managingCategoriesBusiness.sectors.length > 0
                        ? managingCategoriesBusiness.sectors
                        : (managingCategoriesBusiness.category ? [managingCategoriesBusiness.category] : []);
                      const isAssigned = currentSectors.some(s => s.trim().toLowerCase() === c.name.trim().toLowerCase());

                      return (
                        <div
                          key={c.name}
                          className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                            isAssigned
                              ? "bg-accent/10 border-accent/40 text-foreground shadow-xs"
                              : "bg-background border-border/80 hover:border-accent/30"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <CategoryIcon name={c.name} icon={c.icon} className="h-4 w-4 shrink-0" />
                            <div className="min-w-0">
                              <div className="font-bold text-xs truncate">{c.name}</div>
                            </div>
                          </div>

                          {isAssigned ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveCategoryFromManagingBusiness(c.name)}
                              className="text-[10px] font-bold text-red-600 hover:underline px-2 py-1 rounded bg-red-500/10 border border-red-500/20 shrink-0 cursor-pointer"
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddCategoryToManagingBusiness(c.name)}
                              className="text-[10px] font-bold text-accent hover:text-white hover:bg-accent px-2.5 py-1 rounded-lg border border-accent/30 transition-all shrink-0 cursor-pointer shadow-xs"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-5 flex justify-end gap-2.5 pt-4 border-t border-border">
              <button
                type="button"
                onClick={() => setManagingCategoriesBusiness(null)}
                className="rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-6 py-2.5 text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                Done / Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Bulk Actions Bar for Businesses (Mobile Responsive) */}
      {selectedIds.length > 0 && activeAdminTab !== "services" && (
        <div 
          className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] sm:w-auto max-w-md sm:max-w-none flex flex-wrap items-center justify-between sm:justify-start gap-2 sm:gap-4 bg-slate-900/95 backdrop-blur-xl border border-slate-800 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl sm:rounded-full shadow-[0_15px_40px_-5px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom-6 duration-300"
        >
          <div className="flex items-center gap-2 pr-2 sm:pr-3 border-r border-slate-800">
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-black text-white shadow-xs">
              {selectedIds.length}
            </span>
            <span className="text-xs text-slate-300 font-bold hidden sm:inline">selected</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleBulkApprove}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Approve</span>
            </button>

            <button
              onClick={handleBulkDeactivate}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-amber-500 hover:bg-amber-600 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Power className="h-3.5 w-3.5" />
              <span>Deactivate</span>
            </button>

            <button
              onClick={handleBulkDelete}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-red-600 hover:bg-red-700 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>

          <div className="border-l border-slate-800 pl-1 sm:pl-2">
            <button
              onClick={() => setSelectedIds([])}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Bulk Actions Bar for Showcase Websites (Mobile Responsive) */}
      {selectedWebsiteIds.length > 0 && activeAdminTab === "services" && (
        <div 
          className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] sm:w-auto max-w-md sm:max-w-none flex flex-wrap items-center justify-between sm:justify-start gap-2 sm:gap-4 bg-slate-900/95 backdrop-blur-xl border border-slate-800 text-white px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl sm:rounded-full shadow-[0_15px_40px_-5px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom-6 duration-300"
        >
          <div className="flex items-center gap-2 pr-2 sm:pr-3 border-r border-slate-800">
            <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-black text-white shadow-xs">
              {selectedWebsiteIds.length}
            </span>
            <span className="text-xs text-slate-300 font-bold hidden sm:inline">websites</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={handleBulkPublishWebsites}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Publish selected websites live"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Live</span>
            </button>

            <button
              onClick={handleBulkHideWebsites}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-amber-500 hover:bg-amber-600 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Hide / set to draft"
            >
              <Power className="h-3.5 w-3.5" />
              <span>Hide</span>
            </button>

            <button
              onClick={handleBulkDeleteWebsites}
              className="flex items-center gap-1 rounded-xl sm:rounded-full bg-red-600 hover:bg-red-700 text-white px-2.5 sm:px-3.5 py-1.5 text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
              title="Delete selected websites permanently"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>
          </div>

          <div className="border-l border-slate-800 pl-1 sm:pl-2">
            <button
              onClick={() => setSelectedWebsiteIds([])}
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Clear selection"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Edit Category Modal */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-md bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close */}
            <button
              onClick={() => setEditingCategory(null)}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border/80 pr-8">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Edit className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-foreground">
                  Edit Category
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">Modify properties of the selected sector/category</p>
              </div>
            </div>

            <form onSubmit={handleUpdateCategory} className="mt-5 space-y-4 text-xs text-foreground">
              {/* Category Name */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Category Name</label>
                <input 
                  type="text" 
                  value={editingCategory.name}
                  onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent text-xs"
                  placeholder="Category Name"
                />
              </div>

              {/* Icon / Image Upload */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Category Icon (Upload / Emoji)</label>
                <div className="flex items-center gap-3 mt-1">
                  <div className="h-10 w-10 rounded-xl border border-border bg-card flex items-center justify-center shrink-0">
                    <CategoryIcon name={editingCategory.name} icon={editingCategory.icon} className="h-5 w-5" />
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input 
                      type="file" 
                      accept="image/*"
                      id="edit-category-icon-upload"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setEditingCategory({ ...editingCategory, icon: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                    <label 
                      htmlFor="edit-category-icon-upload"
                      className="rounded-xl border border-input bg-card px-3 py-2 text-xs font-semibold hover:border-accent hover:text-accent cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      Upload File
                    </label>
                    {!editingCategory.icon.startsWith("data:") ? (
                      <input 
                        type="text" 
                        placeholder="Emoji"
                        value={editingCategory.icon}
                        onChange={(e) => setEditingCategory({ ...editingCategory, icon: e.target.value })}
                        className="rounded-xl border border-input bg-background px-2 py-2 outline-none focus:border-accent w-20 text-center text-xs"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setEditingCategory({ ...editingCategory, icon: "📁" })}
                        className="rounded-xl border border-destructive/20 bg-destructive/5 text-destructive px-3 py-2 text-xs font-semibold hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        Reset
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">Description</label>
                <textarea 
                  value={editingCategory.description}
                  onChange={(e) => setEditingCategory({ ...editingCategory, description: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none h-20 text-xs"
                  placeholder="Category description..."
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="rounded-xl sm:rounded-2xl border border-input bg-card hover:bg-secondary px-4 py-2.5 text-xs font-bold text-muted-foreground transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Demo Website Modal */}
      {isAddWebsiteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-2xl max-h-[88vh] sm:max-h-[90vh] overflow-y-auto bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => {
                setIsAddWebsiteModalOpen(false);
                setIsCustomWebsiteCategory(false);
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border/80 pr-8">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Plus className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-foreground">
                  Add New Demo Website
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Upload website demo details, upload thumbnails directly from device, and choose or type custom categories.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateWebsite} className="mt-5 space-y-4 text-xs text-foreground">
              {/* Dynamic Dedicated Page Link Preview */}
              <div className="rounded-xl border border-accent/20 bg-accent/5 p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-foreground min-w-0">
                  <Globe className="h-4 w-4 text-accent shrink-0" />
                  <div className="truncate">
                    <span className="font-bold text-[10px] uppercase text-accent block">Auto-Generated Dedicated Page Link</span>
                    <span className="font-mono text-muted-foreground truncate block">
                      /services/{slugifyWebsiteTitle(websiteForm.title) || "page-slug"}
                    </span>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full shrink-0 border border-emerald-500/20">
                  Instant Page
                </span>
              </div>

              {/* Title & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Website / Company Title <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Heavy Industrial Fabrication"
                    value={websiteForm.title}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, title: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Tagline / Subheading
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ASME Code Vessels & Structural Steel"
                    value={websiteForm.tagline}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, tagline: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Category & Demo URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                      Category / Sector <span className="text-destructive">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsCustomWebsiteCategory(!isCustomWebsiteCategory);
                        if (!isCustomWebsiteCategory) {
                          setWebsiteForm({ ...websiteForm, category: "" });
                        } else {
                          setWebsiteForm({ ...websiteForm, category: availableWebsiteCategories[0] || "Fabrication & Engineering" });
                        }
                      }}
                      className="text-[10px] font-bold text-accent hover:underline cursor-pointer"
                    >
                      {isCustomWebsiteCategory ? "← Pick from List" : "+ Type Custom Category"}
                    </button>
                  </div>

                  {isCustomWebsiteCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="Type custom category name (e.g. Cranes & Hoists, PPE Safety)..."
                      value={websiteForm.category}
                      onChange={(e) => setWebsiteForm({ ...websiteForm, category: e.target.value })}
                      className="rounded-xl border border-accent/60 bg-background p-2.5 outline-none focus:border-accent"
                    />
                  ) : (
                    <select
                      value={websiteForm.category}
                      onChange={(e) => {
                        if (e.target.value === "__NEW__") {
                          setIsCustomWebsiteCategory(true);
                          setWebsiteForm({ ...websiteForm, category: "" });
                        } else {
                          setWebsiteForm({ ...websiteForm, category: e.target.value });
                        }
                      }}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                    >
                      {availableWebsiteCategories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="__NEW__">+ Type Custom Category...</option>
                    </select>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Demo Website URL <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com"
                    value={websiteForm.url}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, url: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Thumbnail: Upload from Device + Presets */}
              <div className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-secondary/15 p-3.5 sm:p-4">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-accent" />
                    Thumbnail Image (Device Upload or URL)
                  </label>
                  {websiteForm.thumbnailUrl && (
                    <span className="text-[10px] font-bold text-emerald-600">✓ Image Loaded</span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Thumbnail Preview Box */}
                  <div className="h-20 w-32 rounded-xl overflow-hidden border border-border bg-card flex items-center justify-center shrink-0 shadow-xs relative group">
                    {websiteForm.thumbnailUrl ? (
                      <>
                        <img 
                          src={websiteForm.thumbnailUrl} 
                          alt="Thumbnail Preview" 
                          className="h-full w-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={() => setWebsiteForm({ ...websiteForm, thumbnailUrl: "" })}
                          className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full hover:bg-destructive transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Remove Image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-muted-foreground text-[10px]">
                        <Globe className="h-5 w-5 mb-0.5 opacity-40" />
                        <span>No image</span>
                      </div>
                    )}
                  </div>

                  {/* Upload from Device Controls */}
                  <div className="flex-1 w-full flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="create-website-device-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              toast.loading("Processing device image...", { id: "dev-upload" });
                              const dataUrl = await processImageFile(file);
                              setWebsiteForm(prev => ({ ...prev, thumbnailUrl: dataUrl }));
                              toast.success("Image uploaded from device successfully!", { id: "dev-upload" });
                            } catch (err: any) {
                              toast.error(`Upload failed: ${err.message || String(err)}`, { id: "dev-upload" });
                            }
                          }
                        }}
                      />
                      <label
                        htmlFor="create-website-device-upload"
                        className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-orange-600 text-white px-3.5 sm:px-4 py-2 text-xs font-bold shadow-xs cursor-pointer transition-all active:scale-95"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload from Device</span>
                      </label>

                      {websiteForm.thumbnailUrl && (
                        <button
                          type="button"
                          onClick={() => setWebsiteForm({ ...websiteForm, thumbnailUrl: "" })}
                          className="text-xs text-muted-foreground hover:text-destructive underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    {/* External Image URL Input */}
                    <input
                      type="url"
                      placeholder="Or paste external image URL (https://...)"
                      value={websiteForm.thumbnailUrl.startsWith("data:") ? "" : websiteForm.thumbnailUrl}
                      onChange={(e) => setWebsiteForm({ ...websiteForm, thumbnailUrl: e.target.value })}
                      className="rounded-xl border border-input bg-background px-3 py-2 text-xs w-full outline-none focus:border-accent placeholder:text-[11px]"
                    />
                  </div>
                </div>

                {/* Industrial Presets */}
                <div className="pt-2 border-t border-border/50">
                  <span className="text-[10px] text-muted-foreground font-semibold block mb-1.5">
                    Or select a high-resolution industrial preset:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {INDUSTRIAL_THUMBNAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setWebsiteForm({ ...websiteForm, thumbnailUrl: preset.url })}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          websiteForm.thumbnailUrl === preset.url
                            ? "bg-accent text-white border-accent"
                            : "bg-secondary text-secondary-foreground border-border hover:border-accent"
                        }`}
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Detailed Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Explain what this website template includes (e.g. product catalog, RFQ generator, certifications showcase, lab test reports)..."
                  value={websiteForm.description}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, description: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none"
                />
              </div>

              {/* Key Features */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Key Features & Modules (1 feature per line)
                </label>
                <textarea
                  rows={4}
                  placeholder="Instant WhatsApp RFQ & Quote Generator&#10;Dynamic PDF Catalog Downloader&#10;Interactive Facility & Machinery Showcase&#10;ISO Quality Assurance & MTC Certificates"
                  value={websiteForm.features}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, features: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none font-mono text-[11px]"
                />
              </div>

              {/* Tags */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Keywords / Tags (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Heavy Engineering, Vessels, ASME, Surat Business Hub"
                  value={websiteForm.tags}
                  onChange={(e) => setWebsiteForm({ ...websiteForm, tags: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                />
              </div>

              {/* Order & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-1">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Display Priority Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={websiteForm.displayOrder}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, displayOrder: parseInt(e.target.value) || 0 })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Visibility Status
                  </label>
                  <select
                    value={websiteForm.status}
                    onChange={(e) => setWebsiteForm({ ...websiteForm, status: e.target.value as "active" | "hidden" })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  >
                    <option value="active">Active (Visible on /services)</option>
                    <option value="hidden">Hidden (Draft)</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-secondary/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={websiteForm.featured}
                      onChange={(e) => setWebsiteForm({ ...websiteForm, featured: e.target.checked })}
                      className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4"
                    />
                    <span className="font-semibold text-xs text-foreground">Featured Badge</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddWebsiteModalOpen(false);
                    setIsCustomWebsiteCategory(false);
                  }}
                  className="rounded-xl sm:rounded-2xl border border-input bg-card hover:bg-secondary px-4 py-2.5 text-xs font-bold text-muted-foreground transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-5 py-2.5 text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Create Demo Website
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Demo Website Modal */}
      {editingWebsite && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-200">
          <div 
            className="relative w-full max-w-2xl max-h-[88vh] sm:max-h-[90vh] overflow-y-auto bg-card rounded-2xl sm:rounded-3xl border border-border p-4 sm:p-6 shadow-2xl animate-in zoom-in-95 duration-200 text-left"
            style={{ boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => {
                setEditingWebsite(null);
                setIsCustomEditWebsiteCategory(false);
              }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground rounded-full p-2 hover:bg-secondary transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-3 pb-4 border-b border-border/80 pr-8">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent shrink-0">
                <Edit className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-base text-foreground truncate">
                  Edit: {editingWebsite.title}
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Update demo website details, upload new thumbnails from device, or modify category.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveEditWebsite} className="mt-5 space-y-4 text-xs text-foreground">
              {/* Dynamic Dedicated Page Link Preview */}
              <div className="rounded-xl border border-accent/20 bg-accent/5 p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-foreground min-w-0">
                  <Globe className="h-4 w-4 text-accent shrink-0" />
                  <div className="truncate">
                    <span className="font-bold text-[10px] uppercase text-accent block">Dedicated Page Link</span>
                    <a
                      href={`/services/${slugifyWebsiteTitle(editingWebsite.title) || editingWebsite.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-accent hover:underline truncate block"
                    >
                      /services/{slugifyWebsiteTitle(editingWebsite.title) || editingWebsite.id} ↗
                    </a>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const pageUrl = `${window.location.origin}/services/${slugifyWebsiteTitle(editingWebsite.title) || editingWebsite.id}`;
                    navigator.clipboard.writeText(pageUrl);
                    toast.success("Page link copied to clipboard!");
                  }}
                  className="p-1.5 rounded-lg border border-accent/30 bg-accent/10 hover:bg-accent/20 text-accent transition-colors cursor-pointer shrink-0 text-[11px] font-semibold flex items-center gap-1"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              </div>

              {/* Title & Tagline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Website Title <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingWebsite.title}
                    onChange={(e) => setEditingWebsite({ ...editingWebsite, title: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={editingWebsite.tagline || ""}
                    onChange={(e) => setEditingWebsite({ ...editingWebsite, tagline: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Category & Demo URL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                      Category / Sector <span className="text-destructive">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsCustomEditWebsiteCategory(!isCustomEditWebsiteCategory)}
                      className="text-[10px] font-bold text-accent hover:underline cursor-pointer"
                    >
                      {isCustomEditWebsiteCategory ? "← Pick from List" : "+ Type Custom"}
                    </button>
                  </div>

                  {isCustomEditWebsiteCategory ? (
                    <input
                      type="text"
                      required
                      placeholder="Type custom category name..."
                      value={editingWebsite.category}
                      onChange={(e) => setEditingWebsite({ ...editingWebsite, category: e.target.value })}
                      className="rounded-xl border border-accent/60 bg-background p-2.5 outline-none focus:border-accent"
                    />
                  ) : (
                    <select
                      value={editingWebsite.category}
                      onChange={(e) => {
                        if (e.target.value === "__NEW__") {
                          setIsCustomEditWebsiteCategory(true);
                          setEditingWebsite({ ...editingWebsite, category: "" });
                        } else {
                          setEditingWebsite({ ...editingWebsite, category: e.target.value });
                        }
                      }}
                      className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                    >
                      {availableWebsiteCategories.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      {!availableWebsiteCategories.includes(editingWebsite.category) && (
                        <option value={editingWebsite.category}>{editingWebsite.category}</option>
                      )}
                      <option value="__NEW__">+ Type Custom Category...</option>
                    </select>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Demo URL <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="url"
                    required
                    value={editingWebsite.url}
                    onChange={(e) => setEditingWebsite({ ...editingWebsite, url: e.target.value })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>
              </div>

              {/* Thumbnail: Upload from Device + URL */}
              <div className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-secondary/15 p-3.5 sm:p-4">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide flex items-center gap-1.5">
                    <ImageIcon className="h-3.5 w-3.5 text-accent" />
                    Thumbnail Image (Device Upload or URL)
                  </label>
                  {editingWebsite.thumbnailUrl && (
                    <span className="text-[10px] font-bold text-emerald-600">✓ Image Loaded</span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  {/* Thumbnail Preview Box */}
                  <div className="h-20 w-32 rounded-xl overflow-hidden border border-border bg-card flex items-center justify-center shrink-0 shadow-xs relative group">
                    {editingWebsite.thumbnailUrl ? (
                      <>
                        <img 
                          src={editingWebsite.thumbnailUrl} 
                          alt="Thumbnail preview" 
                          className="h-full w-full object-cover" 
                        />
                        <button
                          type="button"
                          onClick={() => setEditingWebsite({ ...editingWebsite, thumbnailUrl: "" })}
                          className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full hover:bg-destructive transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-muted-foreground text-[10px]">
                        <Globe className="h-5 w-5 mb-0.5 opacity-40" />
                        <span>No image</span>
                      </div>
                    )}
                  </div>

                  {/* Device Upload Button + URL */}
                  <div className="flex-1 w-full flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept="image/*"
                        id="edit-website-device-upload"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              toast.loading("Processing device image...", { id: "edit-img-upload" });
                              const dataUrl = await processImageFile(file);
                              setEditingWebsite(prev => prev ? ({ ...prev, thumbnailUrl: dataUrl }) : null);
                              toast.success("Image uploaded from device successfully!", { id: "edit-img-upload" });
                            } catch (err: any) {
                              toast.error(`Upload failed: ${err.message || String(err)}`, { id: "edit-img-upload" });
                            }
                          }
                        }}
                      />
                      <label
                        htmlFor="edit-website-device-upload"
                        className="inline-flex items-center gap-2 rounded-xl bg-accent hover:bg-orange-600 text-white px-3.5 sm:px-4 py-2 text-xs font-bold shadow-xs cursor-pointer transition-all active:scale-95"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>Upload from Device</span>
                      </label>

                      {editingWebsite.thumbnailUrl && (
                        <button
                          type="button"
                          onClick={() => setEditingWebsite({ ...editingWebsite, thumbnailUrl: "" })}
                          className="text-xs text-muted-foreground hover:text-destructive underline cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>

                    <input
                      type="url"
                      placeholder="Or paste external image URL (https://...)"
                      value={editingWebsite.thumbnailUrl && editingWebsite.thumbnailUrl.startsWith("data:") ? "" : (editingWebsite.thumbnailUrl || "")}
                      onChange={(e) => setEditingWebsite({ ...editingWebsite, thumbnailUrl: e.target.value })}
                      className="rounded-xl border border-input bg-background px-3 py-2 text-xs w-full outline-none focus:border-accent placeholder:text-[11px]"
                    />
                  </div>
                </div>

                {/* Presets */}
                <div className="pt-2 border-t border-border/50">
                  <span className="text-[10px] text-muted-foreground font-semibold block mb-1.5">
                    Or select an industrial preset:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {INDUSTRIAL_THUMBNAIL_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setEditingWebsite({ ...editingWebsite, thumbnailUrl: preset.url })}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border transition-colors cursor-pointer ${
                          editingWebsite.thumbnailUrl === preset.url
                            ? "bg-accent text-white border-accent"
                            : "bg-secondary text-secondary-foreground border-border hover:border-accent"
                        }`}
                      >
                        + {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingWebsite.description || ""}
                  onChange={(e) => setEditingWebsite({ ...editingWebsite, description: e.target.value })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none"
                />
              </div>

              {/* Key Features */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Features (1 feature per line)
                </label>
                <textarea
                  rows={4}
                  value={(editingWebsite.features || []).join("\n")}
                  onChange={(e) => setEditingWebsite({
                    ...editingWebsite,
                    features: e.target.value.split("\n").map(f => f.trim()).filter(Boolean)
                  })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent resize-none font-mono text-[11px]"
                />
              </div>

              {/* Tags */}
              <div className="flex flex-col gap-1">
                <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                  Tags (Comma separated)
                </label>
                <input
                  type="text"
                  value={(editingWebsite.tags || []).join(", ")}
                  onChange={(e) => setEditingWebsite({
                    ...editingWebsite,
                    tags: e.target.value.split(",").map(t => t.trim()).filter(Boolean)
                  })}
                  className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                />
              </div>

              {/* Order & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-1">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Display Priority Order
                  </label>
                  <input
                    type="number"
                    value={editingWebsite.displayOrder || 0}
                    onChange={(e) => setEditingWebsite({ ...editingWebsite, displayOrder: parseInt(e.target.value) || 0 })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-[10px] text-muted-foreground uppercase tracking-wide">
                    Visibility Status
                  </label>
                  <select
                    value={editingWebsite.status}
                    onChange={(e) => setEditingWebsite({ ...editingWebsite, status: e.target.value as "active" | "hidden" })}
                    className="rounded-xl border border-input bg-background p-2.5 outline-none focus:border-accent"
                  >
                    <option value="active">Active (Visible)</option>
                    <option value="hidden">Hidden</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2 p-2.5 rounded-xl border border-border bg-secondary/30 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!editingWebsite.featured}
                      onChange={(e) => setEditingWebsite({ ...editingWebsite, featured: e.target.checked })}
                      className="rounded border-gray-300 text-accent focus:ring-accent h-4 w-4"
                    />
                    <span className="font-semibold text-xs text-foreground">Featured Badge</span>
                  </label>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t border-border mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setEditingWebsite(null);
                    setIsCustomEditWebsiteCategory(false);
                  }}
                  className="rounded-xl sm:rounded-2xl border border-input bg-card hover:bg-secondary px-4 py-2.5 text-xs font-bold text-muted-foreground transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl sm:rounded-2xl bg-accent hover:bg-orange-600 text-white px-5 py-2.5 text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Candidate Profile Detail Modal */}
      {viewingCandidate && (
        <CandidateDetailModal
          candidate={viewingCandidate}
          onClose={() => setViewingCandidate(null)}
          onUpdateStatus={handleUpdateCandidateStatus}
          onDelete={handleDeleteCandidate}
        />
      )}

      {/* Employer Requirement Detail Modal */}
      {viewingEmployer && (
        <EmployerDetailModal
          requirement={viewingEmployer}
          onClose={() => setViewingEmployer(null)}
          onUpdateStatus={handleUpdateEmployerStatus}
          onDelete={handleDeleteEmployer}
        />
      )}

      <Toaster position="top-right" theme="light" />
    </div>
  );
}
