import { Contact, CONTACTS, Category } from "./contacts";
import { createServerFn } from "@tanstack/react-start";

export type BusinessStatus = "pending" | "approved" | "deactivated" | "deleted";

export type DirectoryBusiness = Contact & {
  status: BusinessStatus;
  registeredAt: number; // timestamp
  approvedAt?: number;  // timestamp
  sectors?: string[];
  establishYear?: string;
  aadharNumber?: string;
  gstNumber?: string;
  whatsapp?: string;
  companyAddress?: string;
  companyAddressLink?: string;
  godownAddress?: string;
  godownAddressLink?: string;
  uniqueId?: string;
  photos?: string[];
  website?: string;
  logo?: string;
};

export type CategoryItem = {
  name: string;
  description: string;
  icon: string;
};

export interface ServiceWebsiteItem {
  id: string;
  title: string;
  tagline?: string;
  category: string;
  description: string;
  url: string;
  thumbnailUrl?: string;
  tags?: string[];
  features?: string[];
  status: "active" | "hidden";
  featured?: boolean;
  displayOrder?: number;
  createdAt: number;
}

export interface AccountantApplicationItem {
  id: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  fullName: string;
  mobile: string;
  whatsapp?: string;
  email: string;
  isEmailVerified: boolean;
  age: number;
  gender: string;
  address: string;
  preferredLocation: string;
  customLocation?: string;
  highestQualification: string;
  customQualification?: string;
  graduationCourse: string;
  universityName?: string;
  passingYear: string;
  percentageCgpa?: string;
  isCurrentlyStudying?: boolean;
  totalExperience: string;
  softwareExperience?: string[];
  customSoftware?: string;
  excelSkillLevel: string;
  accountingSkills?: string[];
  customSkills?: string;
  hasGstExperience?: boolean;
  gstExperienceYears?: string;
  hasTallyExperience?: boolean;
  tallyExperienceYears?: string;
  previousCompany?: string;
  jobDesignation?: string;
  workDuration?: string;
  previousJobLocation?: string;
  mainResponsibilities?: string;
  reasonForLeaving?: string;
  availability: string;
  customAvailability?: string;
  resumeFile?: any;
  resumeName?: string;
  educationFile?: any;
  educationFileName?: string;
  idProofFile?: any;
  idProofFileName?: string;
  photoFile?: any;
  photoFileName?: string;
  employmentProofFile?: any;
  employmentProofFileName?: string;
  skillCertFile?: any;
  skillCertFileName?: string;
  declarationConfirmed?: boolean;
  status: "pending" | "verified" | "shortlisted" | "placed" | "rejected";
  createdAt: number;
}

export interface EmployerRequirementItem {
  id: string;
  companyName: string;
  industrySector: string;
  customIndustry?: string;
  companyAddress: string;
  pincode?: string;
  gstin: string;
  website?: string;
  officialEmail: string;
  isEmailVerified: boolean;
  accountantsCount: string;
  customAccountantsCount?: string;
  jobDesignation: string;
  customDesignation?: string;
  experienceRequired: string;
  minQualification: string;
  customQualification?: string;
  skillsRequired?: string[];
  customSkills?: string;
  workingHours: string;
  workingDays: string;
  customWorkingDays?: string;
  joiningRequirement: string;
  status: "pending" | "contacted" | "fulfilled" | "closed";
  createdAt: number;
}

export type InquiryStatus = "pending" | "solved";

export interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  status: InquiryStatus;
  timestamp: number;
}

export interface FeedbackItem {
  id: string;
  name: string;
  email: string;
  rating: number;
  feedback: string;
  status: InquiryStatus;
  timestamp: number;
}

const STORAGE_KEY = "dahej_directory_businesses";
const CATEGORIES_KEY = "dahej_directory_categories";
const SERVICE_WEBSITES_KEY = "dahej_directory_service_websites";
const DELETED_SERVICE_WEBSITES_KEY = "dahej_directory_deleted_service_websites";
const ACCOUNTANT_APPLICATIONS_KEY = "dahej_accountant_applications";
const DELETED_ACCOUNTANT_APPLICATIONS_KEY = "dahej_deleted_accountant_applications";
const EMPLOYER_REQUIREMENTS_KEY = "dahej_employer_requirements";
const DELETED_EMPLOYER_REQUIREMENTS_KEY = "dahej_deleted_employer_requirements";
const INQUIRIES_KEY = "dahej_directory_inquiries";
const DELETED_INQUIRIES_KEY = "dahej_directory_deleted_inquiries";
const FEEDBACKS_KEY = "dahej_directory_feedbacks";
const DELETED_FEEDBACKS_KEY = "dahej_directory_deleted_feedbacks";
const SETTINGS_KEY = "dahej_directory_settings";

type StoreListener = () => void;
const listeners = new Set<StoreListener>();

export function subscribeToStore(listener: StoreListener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function notifyListeners() {
  listeners.forEach((l) => {
    try {
      l();
    } catch (err) {
      console.error("Store listener error:", err);
    }
  });
}

// Cross-tab synchronization: notify subscribers instantly whenever storage changes in any tab
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (
      !e.key ||
      e.key === STORAGE_KEY ||
      e.key === SERVICE_WEBSITES_KEY ||
      e.key === CATEGORIES_KEY ||
      e.key === SETTINGS_KEY ||
      e.key === "dahej_directory_inquiries" ||
      e.key === "dahej_directory_feedbacks"
    ) {
      notifyListeners();
    }
  });
}

export const DEFAULT_SERVICE_WEBSITES: ServiceWebsiteItem[] = [
  {
    id: "demo-web-1",
    title: "AKS Engineering & Heavy Fabrication",
    tagline: "Turnkey Heavy Industrial Fabrication & Piping Portal",
    category: "Fabrication & Engineering",
    description: "A comprehensive industrial web application with interactive product catalogs, equipment capabilities showroom, client testimonial section, and 1-click RFQ (Request For Quotation) system integrated with WhatsApp.",
    url: "https://dahejsupport.com/directory?category=Fabrication",
    thumbnailUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
    tags: ["Industrial Fabrication", "WhatsApp RFQ", "Mobile Responsive", "ISO Certified", "SEO Optimized"],
    features: [
      "Live Heavy Structure & Vessel Showcase",
      "1-Click Direct WhatsApp Quote Integration",
      "Interactive GIDC Plant Location Map",
      "Downloadable Tech Specs & Material Sheets",
      "Ultra-fast 60fps Mobile-First UI"
    ],
    status: "active",
    featured: true,
    displayOrder: 1,
    createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000
  },
  {
    id: "demo-web-2",
    title: "ChemTech Petrochemicals & Solvents",
    tagline: "B2B Bulk Chemical Distribution & Safety Portal",
    category: "Chemicals & Petrochemicals",
    description: "A dedicated B2B chemical trading web portal featuring MSDS document downloads, real-time chemical grade filtering, tank storage specifications, and instant sales representative contact.",
    url: "https://dahejsupport.com/directory?category=Petroleum+%26+Gas+Services",
    thumbnailUrl: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80",
    tags: ["Chemical Portal", "MSDS Download", "Bulk Order Form", "B2B Gateway"],
    features: [
      "Comprehensive Product Grade & Purity Matrix",
      "Direct Chemical Inquiry & Sample Request Form",
      "Dangerous Goods Safety Specifications Viewer",
      "Instant WhatsApp Sales & Dispatch Hotline"
    ],
    status: "active",
    featured: true,
    displayOrder: 2,
    createdAt: Date.now() - 4 * 24 * 60 * 60 * 1000
  },
  {
    id: "demo-web-3",
    title: "Surat Fleet Logistics & Crane Rental",
    tagline: "Industrial Transport & 50T-250T Crane Rental Booking",
    category: "Logistics & Transport",
    description: "Dynamic logistics company website with live fleet showcase, online heavy crane rental booking calculator, route coverage map across Gujarat, and 24/7 driver emergency support.",
    url: "https://dahejsupport.com/directory?category=Rental+Warehouse",
    thumbnailUrl: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
    tags: ["Fleet Tracking", "Crane Rental", "Online Booking", "24/7 Support"],
    features: [
      "Instant Freight & Crane Capacity Calculator",
      "50T to 250T Crane Fleet Technical Specs",
      "1-Click Dispatcher & Trailer Booking",
      "Live GIDC Route Coverage & Yard Location"
    ],
    status: "active",
    featured: true,
    displayOrder: 3,
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000
  },
  {
    id: "demo-web-4",
    title: "Shree Rang Valve & Industrial Hardware",
    tagline: "500+ Industrial Valves, Flanges & Gaskets Catalog",
    category: "Industrial Hardware",
    description: "High-performance digital catalog website with live search across 500+ valve and pipe fitting models, pressure class filters, CAD spec downloads, and direct dealer distributor locator.",
    url: "https://dahejsupport.com/directory?category=Industrial+Valves",
    thumbnailUrl: "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80",
    tags: ["500+ Items Catalog", "Valve Filtering", "CAD Specs", "Dealer Locator"],
    features: [
      "Instant Size (15mm-600mm) & Class Filter",
      "Multi-Item Bulk RFQ Quotation Cart",
      "Automated Material Test Certificate Viewer",
      "Direct Factory Dispatch WhatsApp Link"
    ],
    status: "active",
    featured: false,
    displayOrder: 4,
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000
  },
  {
    id: "demo-web-5",
    title: "Sarvottam Industrial Catering & Guest House",
    tagline: "Daily Plant Canteen Meals & Executive Stay Booking",
    category: "Hospitality & Food",
    description: "Modern hospitality website for industrial canteens and guest houses in Surat Business Hub. Features meal subscription plans, hygiene compliance gallery, room availability check, and corporate billing.",
    url: "https://dahejsupport.com/directory?category=Guest+House+%26+Hotels",
    thumbnailUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
    tags: ["Catering Subscription", "Guest House Booking", "FSSAI Certified", "Corporate Billing"],
    features: [
      "Daily Shift Canteen Menu & Calorie Breakdown",
      "Executive AC Rooms Virtual Tour & Booking",
      "Monthly Labor Camp Food Contract Calculator",
      "Online GST Billing & Food Safety Certificates"
    ],
    status: "active",
    featured: false,
    displayOrder: 5,
    createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000
  },
  {
    id: "demo-web-6",
    title: "Surat SafeGuard Industrial Security",
    tagline: "PSARA Licensed Industrial Security & CCTV Command",
    category: "Security & Facility",
    description: "Professional security contractor website featuring verified guard deployment packages, industrial patrolling protocols, surveillance system installation showcase, and client review dashboard.",
    url: "https://dahejsupport.com/directory?category=Security+Force",
    thumbnailUrl: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1200&q=80",
    tags: ["Industrial Security", "PSARA Certified", "CCTV Command", "Quick Quotation"],
    features: [
      "Custom Guard Shift & Deployment Estimator",
      "24/7 CCTV & Patrolling Command Specs",
      "Verified Gunman & Bouncer Request Option",
      "Immediate Emergency Industrial Hotline"
    ],
    status: "active",
    featured: false,
    displayOrder: 6,
    createdAt: Date.now()
  }
];

export function initializeServiceWebsites(): ServiceWebsiteItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(SERVICE_WEBSITES_KEY);
    if (data === null) {
      const defaults: ServiceWebsiteItem[] = [];
      localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(defaults));
      triggerBackgroundSync();
      return defaults;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      const defaults: ServiceWebsiteItem[] = [];
      localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(defaults));
      triggerBackgroundSync();
      return defaults;
    }
    return parsed;
  } catch (error) {
    console.error("Failed to initialize service websites store", error);
    return [];
  }
}

export function getServiceWebsites(): ServiceWebsiteItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(SERVICE_WEBSITES_KEY);
    if (data === null) {
      return initializeServiceWebsites();
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      return initializeServiceWebsites();
    }
    return parsed.filter((w) => w && typeof w === "object" && typeof w.id === "string" && typeof w.title === "string");
  } catch (e) {
    console.error("Failed to read service websites", e);
    return [];
  }
}

export function getActiveServiceWebsites(): ServiceWebsiteItem[] {
  return getServiceWebsites().filter((w) => w.status === "active");
}

export function slugifyWebsiteTitle(title: string): string {
  if (!title) return "";
  return title
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getServiceWebsiteByIdOrSlug(idOrSlug: string): ServiceWebsiteItem | null {
  if (!idOrSlug) return null;
  const websites = getServiceWebsites();
  const normalized = decodeURIComponent(idOrSlug).toLowerCase().trim();

  // 1. Direct ID match
  const matchById = websites.find((w) => w.id === idOrSlug || w.id.toLowerCase() === normalized);
  if (matchById) return matchById;

  // 2. Slug match
  const matchBySlug = websites.find((w) => slugifyWebsiteTitle(w.title) === normalized);
  if (matchBySlug) return matchBySlug;

  // 3. Fallback title match
  const matchByTitle = websites.find((w) => w.title.toLowerCase().trim() === normalized);
  if (matchByTitle) return matchByTitle;

  return null;
}

export function addServiceWebsite(website: Omit<ServiceWebsiteItem, "id" | "createdAt">): ServiceWebsiteItem {
  if (typeof window === "undefined") {
    throw new Error("Cannot add website on server side");
  }

  const list = getServiceWebsites();
  const newId = "web-" + Math.random().toString(36).substring(2, 9);
  const newWebsite: ServiceWebsiteItem = {
    ...website,
    id: newId,
    tags: Array.isArray(website.tags) ? website.tags : [],
    features: Array.isArray(website.features) ? website.features : [],
    status: website.status || "active",
    displayOrder: typeof website.displayOrder === "number" ? website.displayOrder : list.length + 1,
    createdAt: Date.now(),
  };

  list.push(newWebsite);
  localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return newWebsite;
}

export function updateServiceWebsite(id: string, updatedFields: Partial<ServiceWebsiteItem>): ServiceWebsiteItem | null {
  if (typeof window === "undefined") return null;

  const list = getServiceWebsites();
  const index = list.findIndex((w) => w.id === id);
  if (index === -1) return null;

  list[index] = {
    ...list[index],
    ...updatedFields,
    id: list[index].id,
    createdAt: list[index].createdAt,
  };

  localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return list[index];
}

export function deleteServiceWebsite(id: string): boolean {
  if (typeof window === "undefined") return false;

  const list = getServiceWebsites();
  const filtered = list.filter((w) => w.id !== id);
  if (filtered.length === list.length) return false;

  localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(filtered));

  try {
    const deletedIds = JSON.parse(localStorage.getItem(DELETED_SERVICE_WEBSITES_KEY) || "[]") as string[];
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      localStorage.setItem(DELETED_SERVICE_WEBSITES_KEY, JSON.stringify(deletedIds));
    }
  } catch (e) {
    console.error("Failed to update deleted service website IDs", e);
  }

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function toggleServiceWebsiteStatus(id: string): ServiceWebsiteItem | null {
  if (typeof window === "undefined") return null;

  const list = getServiceWebsites();
  const index = list.findIndex((w) => w.id === id);
  if (index === -1) return null;

  const newStatus: "active" | "hidden" = list[index].status === "active" ? "hidden" : "active";
  list[index] = {
    ...list[index],
    status: newStatus,
  };

  localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return list[index];
}

// -------------------------------------------------------------
// ACCOUNTANT APPLICATIONS STORE METHODS & DEMO DATA
// -------------------------------------------------------------
export const DEFAULT_ACCOUNTANT_APPLICATIONS: AccountantApplicationItem[] = [
  {
    id: "acc-demo-1",
    firstName: "Rahul",
    middleName: "Kumar",
    lastName: "Patel",
    fullName: "Rahul Kumar Patel",
    mobile: "9825123456",
    whatsapp: "9825123456",
    email: "rahul.patel.acc@gmail.com",
    isEmailVerified: true,
    age: 24,
    gender: "Male",
    address: "B-14, Narayan Park Society, Link Road, Bharuch",
    preferredLocation: "Surat",
    customLocation: "Surat Business Hub & Surat",
    highestQualification: "B.Com",
    customQualification: undefined,
    graduationCourse: "Bachelor of Commerce (Advance Financial Accounting)",
    universityName: "VNSGU Surat",
    passingYear: "2023",
    percentageCgpa: "76.5%",
    isCurrentlyStudying: false,
    totalExperience: "1–2 Years",
    softwareExperience: ["Tally Prime", "Excel", "Busy"],
    customSoftware: "Marg ERP",
    excelSkillLevel: "Advanced (VLOOKUP, Pivot, Formulas)",
    accountingSkills: ["GST Returns (GSTR-1, 3B)", "TDS & TCS Calculation", "Bank Reconciliation", "Bookkeeping & Day Book", "Accounts Payable & Receivable"],
    customSkills: "E-Way Bill & E-Invoicing",
    hasGstExperience: true,
    gstExperienceYears: "1.5 Years",
    hasTallyExperience: true,
    tallyExperienceYears: "2 Years",
    previousCompany: "Shreeji Chem Trade Pvt Ltd",
    jobDesignation: "Junior Accountant",
    workDuration: "1 Year 4 Months",
    previousJobLocation: "Ankleshwar GIDC",
    mainResponsibilities: "Daily voucher entry in Tally Prime, Bank reconciliation, GSTR-1 & 3B preparation, Vendor payment processing",
    reasonForLeaving: "Seeking career growth and full-time role near Surat industrial zone",
    availability: "Immediately",
    declarationConfirmed: true,
    status: "verified",
    createdAt: Date.now() - 172800000,
  },
  {
    id: "acc-demo-2",
    firstName: "Pooja",
    middleName: "S.",
    lastName: "Shah",
    fullName: "Pooja S. Shah",
    mobile: "9428765432",
    whatsapp: "9428765432",
    email: "pooja.shah.acc@gmail.com",
    isEmailVerified: true,
    age: 27,
    gender: "Female",
    address: "Flat 402, Royal Residency, Station Road, Ankleshwar",
    preferredLocation: "Bharuch",
    customLocation: "Surat & Surat Business Hub",
    highestQualification: "M.Com",
    customQualification: undefined,
    graduationCourse: "Master of Commerce (Financial & Cost Accounting)",
    universityName: "MS University Vadodara",
    passingYear: "2021",
    percentageCgpa: "81.2%",
    isCurrentlyStudying: false,
    totalExperience: "2–5 Years",
    softwareExperience: ["Tally Prime", "SAP", "Excel", "Zoho Books"],
    customSoftware: "SAP ERP 6.0",
    excelSkillLevel: "Expert (Macros, Power Query, Financial Models)",
    accountingSkills: ["GST Filing & Audit", "TDS Returns", "Balance Sheet Finalization", "Cost Accounting", "Payroll & EPF/ESIC", "Bank Reconciliation"],
    customSkills: "Statutory Audit & Tax Audit Assistance",
    hasGstExperience: true,
    gstExperienceYears: "3.5 Years",
    hasTallyExperience: true,
    tallyExperienceYears: "4 Years",
    previousCompany: "Apex Polychem Industries Ltd",
    jobDesignation: "Senior Accounts Executive",
    workDuration: "3 Years",
    previousJobLocation: "Panoli GIDC",
    mainResponsibilities: "Finalization of annual balance sheet, internal audit coordination, GST & TDS statutory compliance, payroll handling for 120 employees",
    reasonForLeaving: "Relocating closer to Surat and looking for Senior Accounts role",
    availability: "Within 15 Days",
    declarationConfirmed: true,
    status: "shortlisted",
    createdAt: Date.now() - 345600000,
  }
];

export function getAccountantApplications(): AccountantApplicationItem[] {
  if (typeof window === "undefined") return DEFAULT_ACCOUNTANT_APPLICATIONS;
  try {
    const deletedIds = JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]") as string[];
    const deletedSet = new Set(deletedIds);
    const data = localStorage.getItem(ACCOUNTANT_APPLICATIONS_KEY);
    
    // Only initialize default demo entries if key has NEVER been set (first ever load)
    if (data === null) {
      const initial = DEFAULT_ACCOUNTANT_APPLICATIONS.filter(a => !deletedSet.has(a.id));
      localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(initial));
      triggerBackgroundSync();
      return initial;
    }
    
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((a) => a && typeof a === "object" && typeof a.id === "string" && !deletedSet.has(a.id));
  } catch (e) {
    console.error("Failed to read accountant applications", e);
    return [];
  }
}

export function addAccountantApplication(app: AccountantApplicationItem): AccountantApplicationItem {
  if (typeof window === "undefined") return app;
  const list = getAccountantApplications();
  const existingIdx = list.findIndex(a => a.id === app.id);
  if (existingIdx >= 0) {
    list[existingIdx] = app;
  } else {
    list.unshift(app);
  }
  localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return app;
}

export function updateAccountantApplication(id: string, updates: Partial<AccountantApplicationItem>): AccountantApplicationItem | null {
  if (typeof window === "undefined") return null;
  const list = getAccountantApplications();
  const index = list.findIndex(a => a.id === id);
  if (index === -1) return null;
  list[index] = { ...list[index], ...updates };
  localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return list[index];
}

export function deleteAccountantApplication(id: string): boolean {
  if (typeof window === "undefined") return false;

  // 1. Add to deleted IDs
  try {
    const deleted = JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]") as string[];
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(deleted));
    }
  } catch (e) {
    console.error("Failed to update deleted accountant applications list", e);
  }

  // 2. Filter from active list
  const currentRaw = localStorage.getItem(ACCOUNTANT_APPLICATIONS_KEY);
  const list: AccountantApplicationItem[] = currentRaw ? JSON.parse(currentRaw) : [];
  const filtered = list.filter(a => a.id !== id);
  localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(filtered));

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function deleteAccountantApplicationsBulk(ids: string[]): boolean {
  if (typeof window === "undefined" || ids.length === 0) return false;
  const toDeleteSet = new Set(ids);

  // 1. Add to deleted IDs
  try {
    const deleted = JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]") as string[];
    ids.forEach(id => {
      if (!deleted.includes(id)) deleted.push(id);
    });
    localStorage.setItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(deleted));
  } catch (e) {
    console.error("Failed to update deleted accountant applications list", e);
  }

  // 2. Filter from active list
  const currentRaw = localStorage.getItem(ACCOUNTANT_APPLICATIONS_KEY);
  const list: AccountantApplicationItem[] = currentRaw ? JSON.parse(currentRaw) : [];
  const filtered = list.filter(a => !toDeleteSet.has(a.id));
  localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(filtered));

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

// -------------------------------------------------------------
// EMPLOYER REQUIREMENTS STORE METHODS & DEMO DATA
// -------------------------------------------------------------
export const DEFAULT_EMPLOYER_REQUIREMENTS: EmployerRequirementItem[] = [
  {
    id: "emp-demo-1",
    companyName: "Surat Organics & Agro-Chemicals Pvt Ltd",
    industrySector: "Chemical",
    customIndustry: undefined,
    companyAddress: "Plot No. Z-48/A, SEZ-1, Surat Business Hub, Taluka Vagra",
    pincode: "392130",
    gstin: "24AABCD1234F1Z8",
    website: "https://dahejorganics.example.com",
    officialEmail: "hr@dahejorganics.com",
    isEmailVerified: true,
    accountantsCount: "2",
    customAccountantsCount: undefined,
    jobDesignation: "Senior Accountant",
    customDesignation: undefined,
    experienceRequired: "2–5 Years",
    minQualification: "B.Com",
    customQualification: undefined,
    skillsRequired: ["Tally Prime", "SAP", "GST", "TDS", "Payroll", "Bank Reconciliation", "Accounts Payable", "Accounts Receivable"],
    customSkills: "Plant accounting & inventory reconciliation",
    workingHours: "9:00 AM - 6:00 PM",
    workingDays: "6 Days (Mon - Sat)",
    customWorkingDays: undefined,
    joiningRequirement: "Immediately",
    status: "pending",
    createdAt: Date.now() - 86400000,
  },
  {
    id: "emp-demo-2",
    companyName: "Gujarat Precision Heavy Engineering Works",
    industrySector: "Engineering",
    customIndustry: undefined,
    companyAddress: "Plot No. 712, Phase-2, Surat Business Hub, Surat",
    pincode: "392130",
    gstin: "24AAACG9876E1Z2",
    website: "https://gujaratprecision.example.com",
    officialEmail: "accounts.head@gujaratprecision.com",
    isEmailVerified: true,
    accountantsCount: "1",
    customAccountantsCount: undefined,
    jobDesignation: "Accounts Executive",
    customDesignation: undefined,
    experienceRequired: "1–2 Years",
    minQualification: "B.Com",
    customQualification: undefined,
    skillsRequired: ["Tally Prime", "Excel", "GST", "Bookkeeping", "Bank Reconciliation", "Invoicing & Billing"],
    customSkills: "E-Way Bill generation",
    workingHours: "9:30 AM - 6:30 PM",
    workingDays: "6 Days (Mon - Sat)",
    customWorkingDays: undefined,
    joiningRequirement: "Within 15 Days",
    status: "contacted",
    createdAt: Date.now() - 259200000,
  }
];

export function getEmployerRequirements(): EmployerRequirementItem[] {
  if (typeof window === "undefined") return DEFAULT_EMPLOYER_REQUIREMENTS;
  try {
    const deletedIds = JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]") as string[];
    const deletedSet = new Set(deletedIds);
    const data = localStorage.getItem(EMPLOYER_REQUIREMENTS_KEY);
    
    // Only initialize default demo entries if key has NEVER been set (first ever load)
    if (data === null) {
      const initial = DEFAULT_EMPLOYER_REQUIREMENTS.filter(r => !deletedSet.has(r.id));
      localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(initial));
      triggerBackgroundSync();
      return initial;
    }
    
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((r) => r && typeof r === "object" && typeof r.id === "string" && !deletedSet.has(r.id));
  } catch (e) {
    console.error("Failed to read employer requirements", e);
    return [];
  }
}

export function addEmployerRequirement(req: EmployerRequirementItem): EmployerRequirementItem {
  if (typeof window === "undefined") return req;
  const list = getEmployerRequirements();
  const existingIdx = list.findIndex(r => r.id === req.id);
  if (existingIdx >= 0) {
    list[existingIdx] = req;
  } else {
    list.unshift(req);
  }
  localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return req;
}

export function updateEmployerRequirement(id: string, updates: Partial<EmployerRequirementItem>): EmployerRequirementItem | null {
  if (typeof window === "undefined") return null;
  const list = getEmployerRequirements();
  const index = list.findIndex(r => r.id === id);
  if (index === -1) return null;
  list[index] = { ...list[index], ...updates };
  localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return list[index];
}

export function deleteEmployerRequirement(id: string): boolean {
  if (typeof window === "undefined") return false;

  // 1. Add to deleted IDs
  try {
    const deleted = JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]") as string[];
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem(DELETED_EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(deleted));
    }
  } catch (e) {
    console.error("Failed to update deleted employer requirements list", e);
  }

  // 2. Filter from active list
  const currentRaw = localStorage.getItem(EMPLOYER_REQUIREMENTS_KEY);
  const list: EmployerRequirementItem[] = currentRaw ? JSON.parse(currentRaw) : [];
  const filtered = list.filter(r => r.id !== id);
  localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(filtered));

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function deleteEmployerRequirementsBulk(ids: string[]): boolean {
  if (typeof window === "undefined" || ids.length === 0) return false;
  const toDeleteSet = new Set(ids);

  // 1. Add to deleted IDs
  try {
    const deleted = JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]") as string[];
    ids.forEach(id => {
      if (!deleted.includes(id)) deleted.push(id);
    });
    localStorage.setItem(DELETED_EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(deleted));
  } catch (e) {
    console.error("Failed to update deleted employer requirements list", e);
  }

  // 2. Filter from active list
  const currentRaw = localStorage.getItem(EMPLOYER_REQUIREMENTS_KEY);
  const list: EmployerRequirementItem[] = currentRaw ? JSON.parse(currentRaw) : [];
  const filtered = list.filter(r => !toDeleteSet.has(r.id));
  localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(filtered));

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { name: "TMT Bars", description: "High-strength concrete reinforcement TMT bars & steel rebar", icon: "🏗️" },
  { name: "Structural Steel", description: "Heavy steel beams, columns, MS angles, channels, joists & plates", icon: "⚙️" },
  { name: "Roofing Sheets", description: "GI, color-coated, polycarbonate, PUF insulated & industrial profile sheets", icon: "🏭" },
  { name: "Cement & Concrete", description: "OPC, PPC, slag cement & bulk cement supply for heavy structures", icon: "🧱" },
  { name: "RMC (Ready Mix Concrete)", description: "Industrial grade ready-mix concrete, batching plants & concrete pump services", icon: "🚛" },
  { name: "Bricks & AAC Blocks", description: "Fly ash bricks, red clay bricks, solid concrete blocks & lightweight AAC blocks", icon: "🧱" },
  { name: "GIMS Pipe & Tubes", description: "Galvanized Iron, Mild Steel, ERW, seamless carbon steel pipes & tubes", icon: "🔘" },
  { name: "GIMS Sheet & Plates", description: "GI, CR, HR, MS plates & sheets for heavy industrial fabrication", icon: "🪙" },
  { name: "SS Pipe & Plates", description: "Stainless steel SS 304, 316, 316L pipes, tubes, sheets, flanges & fittings", icon: "⛓️" },
  { name: "Industrial Hardware & Fasteners", description: "High-tensile bolts, nuts, washers, anchor fasteners, power tools & workshop supplies", icon: "🛠️" },
  { name: "Industrial Valves & Actuators", description: "Ball, gate, globe, butterfly, check, control & safety relief valves", icon: "🎛️" },
  { name: "Fabrication & Machining", description: "Heavy structural steel fabrication, pressure vessels, CNC machining & lathe works", icon: "⚙️" },
  { name: "Industrial Gases & Cylinders", description: "Bulk Oxygen, Nitrogen, Argon, CO2, Acetylene & specialty gases", icon: "🛢️" },
  { name: "Chemicals & Petrochemicals", description: "Industrial chemicals, solvents, acids, process chemicals & specialty additives", icon: "🧪" },
  { name: "Industrial Paints & Coatings", description: "Epoxy floor coatings, PU paints, anti-corrosive primers & fire-retardant paints", icon: "🎨" },
  { name: "Electrical & Switchgear", description: "LT/HT panels, transformers, switchgear, heavy industrial cabling, motors & drives", icon: "⚡" },
  { name: "Instrumentation & Automation", description: "PLC, SCADA, industrial sensors, flow meters, transmitters & control panels", icon: "🔌" },
  { name: "Safety & PPE Equipment", description: "ISI/CE certified safety helmets, shoes, fire suits, safety harnesses, goggles & gloves", icon: "🦺" },
  { name: "Fire Fighting & Safety Systems", description: "Fire hydrants, extinguishers, foam systems, automatic sprinkler networks & alarms", icon: "🧯" },
  { name: "Logistics & Heavy Transport", description: "Heavy trailers, container transport, bulk chemical tankers, flatbeds & cargo freight", icon: "🚚" },
  { name: "Cranes & Heavy Equipment Rental", description: "Telescopic cranes 50T-250T, Hydra cranes, JCBs, forklifts, boom lifts & trailers", icon: "🏗️" },
  { name: "Manpower & Labour Contractors", description: "Certified welders, fitters, riggers, electricians, plant operators & un-skilled manpower", icon: "👷" },
  { name: "Security & Guard Services", description: "PSARA certified industrial security guards, armed security, 24/7 patrolling & CCTV surveillance", icon: "🛡️" },
  { name: "Housekeeping & Facility Management", description: "Industrial plant housekeeping, deep cleaning, waste management & sanitization", icon: "🧹" },
  { name: "Water Supply & RO Plants", description: "Bulk industrial water tanker supply, commercial RO plants, DM plants & wastewater treatment", icon: "💧" },
  { name: "Rental Warehouse & Godown", description: "Industrial sheds, logistics warehousing, covered storage spaces & commercial open yards", icon: "🏢" },
  { name: "Rental Accommodation & Labor Colony", description: "Labor colonies, worker housing, staff quarters, executive bachelor flats & residential leases", icon: "🏡" },
  { name: "Guest House & Corporate Hotels", description: "Corporate executive guest houses, AC lodging, hotel rooms & boarding facilities", icon: "🏨" },
  { name: "Industrial Catering & Canteen", description: "Plant shift canteen contracts, packed executive meals, tiffin services & bulk catering", icon: "🍽️" },
  { name: "Civil Construction Contractors", description: "Turnkey industrial civil contractors, heavy plant foundations, roads, drains & PEB sheds", icon: "🚧" },
  { name: "Scrap & Metal Recycling", description: "MS, SS, copper, aluminum industrial scrap buyers, plant dismantling & recycling", icon: "♻️" },
  { name: "Insulation & Refractory Works", description: "Thermal hot/cold insulation, rockwool, acoustic lagging, refractory bricks & cladding", icon: "🧱" },
  { name: "Industrial Pumps & Motors", description: "Centrifugal, chemical process, slurry, high-pressure submersible pumps & electric motors", icon: "⚙️" },
  { name: "Construction Shuttering & Scaffolding", description: "Cuplock scaffolding, H-frames, shuttering plywood, steel plates, props & jacks rental", icon: "🪜" },
  { name: "Plumbing & Pipeline Contractors", description: "Industrial piping erection, CPVC/UPVC/HDPE pipe laying & fire pipeline networks", icon: "🔧" },
  { name: "Testing, Calibration & Inspection", description: "NDT testing, hydro testing, pressure vessel calibration & third-party quality inspection", icon: "🔬" },
  { name: "IT, CCTV & Telecom Solutions", description: "Industrial CCTV networks, biometrics, access control systems, fiber optics & IT hardware", icon: "💻" },
  { name: "Environment & Waste Management", description: "Hazardous chemical waste disposal, ETP/STP plant operations & GPCB compliance", icon: "🌿" },
  { name: "Pest Control & Fumigation", description: "Industrial pest management, warehouse fumigation, anti-termite treatment & rodent control", icon: "🧴" },
  { name: "Courier & Cargo Services", description: "Express domestic/international courier, document dispatch, parcel cargo & sample delivery", icon: "📦" },
  { name: "Solar & Renewable Energy", description: "Rooftop industrial solar plant installation, solar panels, inverters & maintenance", icon: "☀️" },
  { name: "Packaging Materials & Wooden Pallets", description: "Heavy wooden pallets, corrugated boxes, stretch film, strap rolls & industrial packaging", icon: "📦" },
  { name: "Air Conditioning & Ventilation", description: "Industrial HVAC systems, chillers, ducting, exhaust blowers & plant ventilation", icon: "❄️" },
  { name: "Welding Equipment & Consumables", description: "TIG/MIG/Arc welding machines, electrodes, welding wires, cutting nozzles & accessories", icon: "🧑‍🏭" },
  { name: "Environmental Clearance & GPCB Compliance", description: "EC from SEIAA/SEAC, CTE & CCA fresh/renewal, Rule 9 CPCB permissions, Product Mix & Pollution load certifications", icon: "📜" },
  { name: "Stack & Ambient Air Monitoring", description: "Ambient air quality (NAAQM), flue & process gas stack emission, GHG monitoring & workplace Form 37 testing", icon: "💨" },
  { name: "Water & Wastewater Analysis Lab", description: "Water & wastewater monitoring, ETP/STP effluent testing, drinking water IS 10500:2012 & microbial biological analysis", icon: "🧪" },
  { name: "Hazardous Waste Management & Rule 9", description: "Hazardous waste sampling & analysis, CPCB Rule 9 utilization trials, SOP preparation & disposal compliance", icon: "☣️" },
  { name: "Coal, Fuel & Soil Testing Lab", description: "Proximate & ultimate analysis of Coal, Bio-Coal, Briquette, fuel analysis, soil & sediments testing", icon: "🔬" },
  { name: "Product Purity & Chemical Assay Testing", description: "Inorganic & organic chemical product purity check, assay testing, microbial & analytical laboratory tests", icon: "⚗️" },
  { name: "Environmental Audit & Monitoring (ARC)", description: "Half-yearly EC compliance reporting, EMS adequacy certificates & ARC periodic monitoring for GPCB/CPCB", icon: "📊" }
];

const DELETED_CATEGORIES_KEY = "dahej_directory_deleted_category_names";

export function getDeletedCategories(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DELETED_CATEGORIES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

// Dynamic Categories Manager
export function initializeCategories(): CategoryItem[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  try {
    const deletedCategoryNames = new Set(
      getDeletedCategories().map(n => n.trim().toLowerCase())
    );
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      const initial = DEFAULT_CATEGORIES.filter(c => !deletedCategoryNames.has(c.name.trim().toLowerCase()));
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length < 10) {
      // Merge existing categories with all DEFAULT_CATEGORIES to ensure no essential category is missing
      const existingNames = new Set(Array.isArray(parsed) ? parsed.filter(Boolean).map(c => c.name?.toLowerCase()) : []);
      const mergedList: CategoryItem[] = Array.isArray(parsed) 
        ? [...parsed.filter((c) => c && typeof c === "object" && c.name && !deletedCategoryNames.has(c.name.trim().toLowerCase()))] 
        : [];
      
      for (const defCat of DEFAULT_CATEGORIES) {
        if (!existingNames.has(defCat.name.toLowerCase()) && !deletedCategoryNames.has(defCat.name.trim().toLowerCase())) {
          mergedList.push(defCat);
        }
      }
      localStorage.setItem(CATEGORIES_KEY, JSON.stringify(mergedList));
      return mergedList;
    }
    return parsed.filter(c => c && typeof c === "object" && c.name && !deletedCategoryNames.has(c.name.trim().toLowerCase()));
  } catch (error) {
    console.error("Failed to initialize categories store", error);
    return DEFAULT_CATEGORIES;
  }
}

export function getCategories(): CategoryItem[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES;
  try {
    const deletedCategoryNames = new Set(
      getDeletedCategories().map(n => n.trim().toLowerCase())
    );
    const data = localStorage.getItem(CATEGORIES_KEY);
    if (!data) {
      return initializeCategories();
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed) || parsed.length < 10) {
      return initializeCategories();
    }
    
    const standardCategories = parsed
      .filter((c) => c && typeof c === "object" && typeof c.name === "string" && !deletedCategoryNames.has(c.name.trim().toLowerCase()))
      .map((c) => ({
        name: c.name.trim(),
        description: typeof c.description === "string" ? c.description.trim() : "",
        icon: typeof c.icon === "string" ? c.icon.trim() : "📁",
      }));

    // Also include any custom sectors entered by clients in businesses (unless explicitly deleted by admin)
    const knownNames = new Set(standardCategories.map(c => c.name.toLowerCase()));
    const businesses = getBusinesses();
    const clientCategories: CategoryItem[] = [];

    for (const b of businesses) {
      const sectors = Array.isArray(b.sectors) && b.sectors.length > 0 ? b.sectors : (b.category ? [b.category] : []);
      for (const sec of sectors) {
        const cleanSec = typeof sec === "string" ? sec.trim() : "";
        if (cleanSec && !knownNames.has(cleanSec.toLowerCase()) && !deletedCategoryNames.has(cleanSec.toLowerCase())) {
          knownNames.add(cleanSec.toLowerCase());
          clientCategories.push({
            name: cleanSec,
            description: `Client listed sector (${b.business || "Custom Sector"})`,
            icon: "🏢",
          });
        }
      }
    }

    return [...standardCategories, ...clientCategories];
  } catch (e) {
    console.error("Failed to read categories", e);
    return DEFAULT_CATEGORIES;
  }
}

export function addCategory(name: string, description: string, icon: string = "📁"): boolean {
  if (typeof window === "undefined") return false;
  
  const cleanName = name.trim().toLowerCase();
  const list = getCategories();
  const exists = list.some((c) => c.name.toLowerCase() === cleanName);
  if (exists) return false;

  // If was previously in deleted categories, un-delete it
  try {
    const deletedList: string[] = JSON.parse(localStorage.getItem(DELETED_CATEGORIES_KEY) || "[]");
    const updatedDeleted = deletedList.filter(n => n.trim().toLowerCase() !== cleanName);
    localStorage.setItem(DELETED_CATEGORIES_KEY, JSON.stringify(updatedDeleted));
  } catch (e) {
    console.error("Failed to update deleted categories list on add", e);
  }

  const newCat: CategoryItem = {
    name: name.trim(),
    description: description.trim(),
    icon: icon.trim() || "📁",
  };

  list.push(newCat);
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function deleteCategory(name: string): boolean {
  if (typeof window === "undefined") return false;
  
  const cleanName = name.trim().toLowerCase();
  const list = getCategories();
  const filtered = list.filter((c) => c.name.trim().toLowerCase() !== cleanName);
  
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(filtered));

  // 1. Add to deleted categories list in localStorage
  try {
    const deletedList: string[] = JSON.parse(localStorage.getItem(DELETED_CATEGORIES_KEY) || "[]");
    if (!deletedList.some(n => n.trim().toLowerCase() === cleanName)) {
      deletedList.push(name.trim());
      localStorage.setItem(DELETED_CATEGORIES_KEY, JSON.stringify(deletedList));
    }
  } catch (e) {
    console.error("Failed to update deleted categories list", e);
  }

  // 2. Clean up from all businesses in localStorage
  const businesses = getBusinesses();
  let businessesUpdated = false;
  const updatedBusinesses = businesses.map((b) => {
    let changed = false;
    let newSectors = Array.isArray(b.sectors) ? [...b.sectors] : (b.category ? [b.category] : []);
    let newCategory = b.category;

    if (newSectors.some(s => typeof s === "string" && s.trim().toLowerCase() === cleanName)) {
      newSectors = newSectors.filter(s => typeof s === "string" && s.trim().toLowerCase() !== cleanName);
      changed = true;
    }

    if (newCategory && newCategory.trim().toLowerCase() === cleanName) {
      newCategory = (newSectors.length > 0 ? newSectors[0] : "General Industrial") as any;
      changed = true;
    }

    if (newSectors.length === 0) {
      newSectors = [newCategory || "General Industrial"];
      changed = true;
    }

    if (changed) {
      businessesUpdated = true;
      return {
        ...b,
        category: newCategory || newSectors[0] || "General Industrial",
        sectors: newSectors,
      };
    }
    return b;
  });

  if (businessesUpdated) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBusinesses));
  }

  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function updateCategory(oldName: string, updatedCat: CategoryItem): boolean {
  if (typeof window === "undefined") return false;

  const list = getCategories();
  const index = list.findIndex((c) => c.name.toLowerCase() === oldName.trim().toLowerCase());
  if (index === -1) return false;

  const nameChanged = oldName.trim().toLowerCase() !== updatedCat.name.trim().toLowerCase();
  
  // If name changed, check if new name already exists
  if (nameChanged) {
    const exists = list.some((c) => c.name.toLowerCase() === updatedCat.name.trim().toLowerCase());
    if (exists) return false;
  }

  // Update in categories list
  list[index] = {
    name: updatedCat.name.trim(),
    description: updatedCat.description.trim(),
    icon: updatedCat.icon.trim() || "📁",
  };
  localStorage.setItem(CATEGORIES_KEY, JSON.stringify(list));

  // If name changed, update all businesses referencing this category
  if (nameChanged) {
    const businesses = getBusinesses();
    let businessChanged = false;
    const updatedBusinesses = businesses.map((b) => {
      let bChanged = false;
      let newCategory = b.category;
      let newSectors = b.sectors;

      if (b.category.toLowerCase() === oldName.trim().toLowerCase()) {
        newCategory = updatedCat.name.trim() as any;
        bChanged = true;
      }

      if (b.sectors) {
        const sectorIndex = b.sectors.findIndex(s => s.toLowerCase() === oldName.trim().toLowerCase());
        if (sectorIndex !== -1) {
          const nextSectors = [...b.sectors];
          nextSectors[sectorIndex] = updatedCat.name.trim();
          newSectors = nextSectors;
          bChanged = true;
        }
      }

      if (bChanged) {
        businessChanged = true;
        return {
          ...b,
          category: newCategory,
          sectors: newSectors,
        };
      }
      return b;
    });

    if (businessChanged) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedBusinesses));
    }
  }

  notifyListeners();
  triggerBackgroundSync();
  return true;
}




export function ensureUniqueIds(list: DirectoryBusiness[]): { list: DirectoryBusiness[]; changed: boolean } {
  let changed = false;

  // Rule 0: Any business that already has an assigned Support ID (DS/...) MUST NEVER be pending!
  // Once an ID is assigned, the business is permanently approved and can never be downgraded to pending.
  list.forEach((b) => {
    if (b.uniqueId && b.uniqueId.startsWith("DS/") && b.status === "pending") {
      b.status = "approved";
      changed = true;
    }
  });

  // Enforce specific fixed unique ID for AKS ENGINEERING ASSOCIATES as explicitly requested by user
  list.forEach((b) => {
    const isAks =
      (b.business && b.business.trim().toLowerCase().includes("aks engineering")) ||
      (b.name && b.name.trim().toLowerCase().includes("aks engineering"));
    if (isAks && b.uniqueId !== "DS/08/455") {
      b.uniqueId = "DS/08/455";
      changed = true;
    }
  });

  // Deduplicate any exact duplicate uniqueIds if any remain (keep first, clear duplicate)
  const seenUniqueIds = new Set<string>();
  list.forEach((b) => {
    if (b.uniqueId) {
      const cleanId = b.uniqueId.replace(/\s+/g, "");
      if (seenUniqueIds.has(cleanId)) {
        b.uniqueId = undefined;
        changed = true;
      } else {
        seenUniqueIds.add(cleanId);
      }
    }
  });

  // Pass 1: Record existing valid uniqueIds
  const usedByPrefix: Record<string, Set<number>> = {};
  list.forEach((b) => {
    if (b.uniqueId && b.uniqueId.startsWith("DS/")) {
      const parts = b.uniqueId.split("/");
      if (parts.length === 3) {
        const prefix = `DS/${parts[1]}/`;
        const num = parseInt(parts[2], 10);
        if (!isNaN(num)) {
          if (!usedByPrefix[prefix]) usedByPrefix[prefix] = new Set();
          usedByPrefix[prefix].add(num);
        }
      }
    }
  });

  // Pass 2: Assign a random 3-digit number (001-999) to approved businesses that don't have one yet.
  // ONCE ASSIGNED, AN EXISTING UNIQUE ID IS PERMANENT AND NEVER REGENERATED OR OVERWRITTEN.
  list.forEach((b) => {
    if (b.status === "approved" && !b.uniqueId) {
      changed = true;
      const approvalTs = b.approvedAt || b.registeredAt || Date.now();
      const d = new Date(approvalTs);
      const monthStr = String(d.getMonth() + 1).padStart(2, '0');
      const prefix = `DS/${monthStr}/`;

      if (!usedByPrefix[prefix]) usedByPrefix[prefix] = new Set();
      const set = usedByPrefix[prefix];

      let rand = Math.floor(Math.random() * 999) + 1;
      let attempts = 0;
      while (set.has(rand) && attempts < 10000) {
        rand = Math.floor(Math.random() * 999) + 1;
        attempts++;
      }
      if (set.has(rand)) {
        let n = 1;
        while (set.has(n) && n <= 999) n++;
        rand = n;
      }
      set.add(rand);

      const numStr = String(rand).padStart(3, '0');
      b.uniqueId = `${prefix}${numStr}`;
    }
  });

  return { list, changed };
}

export function initializeStore(): DirectoryBusiness[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    // If not initialized, start with an empty array
    if (data === null) {
      const defaults: DirectoryBusiness[] = [];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      triggerBackgroundSync();
      return defaults;
    }
    
    // Ensure all approved businesses have permanent unique IDs in 3-digit padded format: DS/MM/XXX
    let list = JSON.parse(data) as DirectoryBusiness[];
    const { list: cleanList, changed } = ensureUniqueIds(list);

    if (changed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanList));
    }
    triggerBackgroundSync();
    return cleanList;
  } catch (error) {
    console.error("Failed to initialize business store", error);
    return [];
  }
}

export function getBusinesses(): DirectoryBusiness[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return initializeStore();
    }
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];
    const businesses = parsed.filter((b) => b && typeof b === "object" && typeof b.id === "string") as DirectoryBusiness[];
    
    // Auto-heal: If any cached business has an assigned Support ID (DS/..) but status is 'pending', enforce 'approved'
    let autoHealed = false;
    for (const b of businesses) {
      if (b.uniqueId && b.uniqueId.startsWith("DS/") && b.status === "pending") {
        b.status = "approved";
        autoHealed = true;
      }
    }
    if (autoHealed) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(businesses));
    }
    return businesses;
  } catch (e) {
    console.error("Failed to read businesses", e);
    return [];
  }
}

export function getApprovedBusinesses(): DirectoryBusiness[] {
  return getBusinesses().filter((b) => b.status === "approved");
}

export function addBusiness(details: Omit<Contact, "id"> & {
  sectors?: string[];
  establishYear?: string;
  aadharNumber?: string;
  gstNumber?: string;
  whatsapp?: string;
  companyAddress?: string;
  companyAddressLink?: string;
  godownAddress?: string;
  godownAddressLink?: string;
}): DirectoryBusiness {
  if (typeof window === "undefined") {
    throw new Error("Cannot add business on server side");
  }

  const list = getBusinesses();
  
  // Generate simple unique ID
  const newId = (list.length + 1).toString() + "-" + Math.random().toString(36).substring(2, 9);
  
  const newBusiness: DirectoryBusiness = {
    ...details,
    id: newId,
    status: "pending",
    registeredAt: Date.now(),
  };

  list.push(newBusiness);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return newBusiness;
}

export function updateBusinessStatus(id: string, status: BusinessStatus): DirectoryBusiness | null {
  if (typeof window === "undefined") return null;

  const list = getBusinesses();
  const index = list.findIndex((b) => b.id === id);
  if (index === -1) return null;

  // Once a business is approved (or has uniqueId), it can NEVER be downgraded back to pending!
  if (status === "pending" && (list[index].status === "approved" || list[index].uniqueId)) {
    console.warn(`Prevented downgrading approved business "${list[index].business}" back to pending.`);
    return list[index];
  }

  const updated: DirectoryBusiness = {
    ...list[index],
    status,
  };

  if (status === "approved") {
    if (!updated.approvedAt) {
      updated.approvedAt = Date.now();
    }
    
    // Generate unique ID in format: DS/MM/XXX ONLY if not already assigned
    if (!updated.uniqueId) {
      const approvalDate = new Date(updated.approvedAt);
      const monthStr = String(approvalDate.getMonth() + 1).padStart(2, '0');
      const prefix = `DS/${monthStr}/`;
      
      // Find all currently used numbers for this month prefix
      const usedNumbers = new Set<number>();
      for (const b of list) {
        if (b.uniqueId) {
          const cleanId = b.uniqueId.replace(/\s+/g, "");
          if (cleanId.startsWith(prefix)) {
            const parts = cleanId.split("/");
            if (parts.length === 3) {
              const num = parseInt(parts[2], 10);
              if (!isNaN(num)) usedNumbers.add(num);
            }
          }
        }
      }
      
      let rand = Math.floor(Math.random() * 999) + 1;
      let attempts = 0;
      while (usedNumbers.has(rand) && attempts < 10000) {
        rand = Math.floor(Math.random() * 999) + 1;
        attempts++;
      }
      if (usedNumbers.has(rand)) {
        let n = 1;
        while (usedNumbers.has(n) && n <= 999) n++;
        rand = n;
      }
      
      const numStr = String(rand).padStart(3, '0');
      updated.uniqueId = `${prefix}${numStr}`;
    }
  }

  // If status is not deleted, ensure it is removed from deleted_ids if previously present
  if (status !== "deleted") {
    try {
      const deletedIds = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]") as string[];
      if (deletedIds.includes(id)) {
        const filteredDeleted = deletedIds.filter(x => x !== id);
        localStorage.setItem(DELETED_KEY, JSON.stringify(filteredDeleted));
      }
    } catch (e) {
      console.error("Failed to clean deleted IDs", e);
    }
  }

  list[index] = updated;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return updated;
}

export function updateBusinessDetails(id: string, updatedFields: Partial<DirectoryBusiness>): boolean {
  if (typeof window === "undefined") return false;
  
  const list = getBusinesses();
  const index = list.findIndex((b) => b.id === id);
  if (index === -1) return false;

  const current = list[index];
  const updatedSectors = updatedFields.sectors && Array.isArray(updatedFields.sectors) && updatedFields.sectors.length > 0
    ? updatedFields.sectors
    : (updatedFields.category ? [updatedFields.category] : (current.sectors || (current.category ? [current.category] : [])));

  const primaryCat = (updatedFields.category || (updatedSectors.length > 0 ? updatedSectors[0] : current.category) || "General Industrial") as any;

  list[index] = {
    ...current,
    ...updatedFields,
    category: primaryCat,
    sectors: updatedSectors,
    // Keep immutable properties
    id: current.id,
    registeredAt: current.registeredAt,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return true;
}

const DELETED_KEY = "dahej_directory_deleted_ids";

export function deleteBusiness(id: string): boolean {
  if (typeof window === "undefined") return false;

  const list = getBusinesses();
  const index = list.findIndex((b) => b.id === id);
  if (index === -1) return false;

  list[index] = {
    ...list[index],
    status: "deleted",
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export function deleteBusinessPermanently(id: string): boolean {
  if (typeof window === "undefined") return false;

  const list = getBusinesses();
  const filtered = list.filter((b) => b.id !== id);
  
  if (filtered.length === list.length) return false;
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));

  // Add to deletedIds in localStorage
  try {
    const deletedIds = JSON.parse(localStorage.getItem(DELETED_KEY) || "[]") as string[];
    if (!deletedIds.includes(id)) {
      deletedIds.push(id);
      localStorage.setItem(DELETED_KEY, JSON.stringify(deletedIds));
    }
  } catch (e) {
    console.error("Failed to update deleted IDs", e);
  }
  
  notifyListeners();
  triggerBackgroundSync();
  return true;
}

export type SiteSettings = {
  verifiedContactsStat: string;
  categoriesStat: string;
  featuredBusinessIds?: string[];
};

const DEFAULT_SETTINGS: SiteSettings = {
  verifiedContactsStat: "190+",
  categoriesStat: "45+",
  featuredBusinessIds: [],
};

export function getSiteSettings(): SiteSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    const parsed = JSON.parse(data);
    const cleanSettings: SiteSettings = { ...DEFAULT_SETTINGS };
    if (parsed && typeof parsed === "object") {
      if (parsed.verifiedContactsStat !== null && parsed.verifiedContactsStat !== undefined) {
        cleanSettings.verifiedContactsStat = String(parsed.verifiedContactsStat);
      }
      if (parsed.categoriesStat !== null && parsed.categoriesStat !== undefined) {
        cleanSettings.categoriesStat = String(parsed.categoriesStat);
      }
      if (Array.isArray(parsed.featuredBusinessIds)) {
        cleanSettings.featuredBusinessIds = parsed.featuredBusinessIds.map(String);
      }
    }
    return cleanSettings;
  } catch (e) {
    console.error("Failed to read settings", e);
    return DEFAULT_SETTINGS;
  }
}

export function updateSiteSettings(settings: Partial<SiteSettings>): boolean {
  if (typeof window === "undefined") return false;
  try {
    const current = getSiteSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (e) {
    console.error("Failed to update settings", e);
    return false;
  }
}

function decryptXOR(base64: string, key: string): string {
  if (!base64) return "";
  try {
    let binary = "";
    if (typeof window !== "undefined" && window.atob) {
      binary = window.atob(base64);
    } else {
      binary = Buffer.from(base64, "base64").toString("binary");
    }
    const xorBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      xorBytes[i] = binary.charCodeAt(i);
    }
    const keyBytes = new TextEncoder().encode(key);
    const decryptedBytes = new Uint8Array(xorBytes.length);
    for (let i = 0; i < xorBytes.length; i++) {
      decryptedBytes[i] = xorBytes[i] ^ keyBytes[i % keyBytes.length];
    }
    return new TextDecoder().decode(decryptedBytes);
  } catch {
    try {
      let legacyText = "";
      if (typeof window !== "undefined" && window.atob) {
        legacyText = decodeURIComponent(escape(window.atob(base64)));
      } else {
        legacyText = Buffer.from(base64, "base64").toString("binary");
      }
      let result = "";
      for (let i = 0; i < legacyText.length; i++) {
        result += String.fromCharCode(legacyText.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return result;
    } catch {
      return "";
    }
  }
}

function verifyAdminSession(sessionEnc: string | null | undefined): boolean {
  if (!sessionEnc) return false;
  try {
    const CRYPTO_SALT_KEY = "DahejSupport_2026_Crypto_Key_Salt_#$";
    const sessionStr = decryptXOR(sessionEnc, CRYPTO_SALT_KEY);
    if (!sessionStr) return false;
    const session = JSON.parse(sessionStr);
    if (!session || typeof session !== "object") return false;
    if (typeof session.email !== "string" || typeof session.loginTime !== "number") return false;
    
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - session.loginTime > sevenDays) return false;
    
    return true;
  } catch {
    return false;
  }
}

export const syncDbWithServer = createServerFn({ method: "POST" })
  .validator((data: {
    businesses?: DirectoryBusiness[];
    deletedIds?: string[];
    categories?: CategoryItem[];
    deletedCategoryNames?: string[];
    settings?: SiteSettings;
    inquiries?: any[];
    deletedInquiryIds?: string[];
    feedbacks?: any[];
    deletedFeedbackIds?: string[];
    serviceWebsites?: ServiceWebsiteItem[];
    deletedServiceWebsiteIds?: string[];
    accountantApplications?: AccountantApplicationItem[];
    deletedAccountantApplicationIds?: string[];
    employerRequirements?: EmployerRequirementItem[];
    deletedEmployerRequirementIds?: string[];
    clientLastWipeTimestamp?: string;
    adminSessionEnc?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    try {
      const { db } = await import("./db-server");

      // Verify if request is from an authenticated admin
      const isAdmin = verifyAdminSession(payload.adminSessionEnc);

      // Check lastWipeTimestamp from settings table
      let dbLastWipeTimestamp = "0";
      try {
        const wipeRes = await db.query(`SELECT value FROM settings WHERE key = 'lastWipeTimestamp';`);
        if (wipeRes.rows.length > 0) {
          dbLastWipeTimestamp = wipeRes.rows[0].value;
        } else {
          await db.query(`INSERT INTO settings (key, value) VALUES ('lastWipeTimestamp', '0') ON CONFLICT (key) DO NOTHING;`);
        }
      } catch (err) {
        console.error("Failed to query lastWipeTimestamp setting", err);
      }

      const clientLastWipe = payload.clientLastWipeTimestamp || "0";
      const isOutdated = Number(dbLastWipeTimestamp) > Number(clientLastWipe);

      if (!isOutdated) {
        // 0. Delete businesses if admin
        if (isAdmin && payload.deletedIds && payload.deletedIds.length > 0) {
          for (const id of payload.deletedIds) {
            await db.query(`DELETE FROM businesses WHERE id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_businesses (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        // Fetch all permanently deleted IDs from DB to prevent client resurrection
        const dbDeletedIdsSet = new Set<string>();
        try {
          const delRes = await db.query(`SELECT id FROM deleted_businesses;`);
          delRes.rows.forEach((row: any) => dbDeletedIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_businesses table", err);
        }

        // Process permanently deleted categories (Admin only)
        if (isAdmin && payload.deletedCategoryNames && payload.deletedCategoryNames.length > 0) {
          for (const catName of payload.deletedCategoryNames) {
            if (!catName) continue;
            await db.query(`DELETE FROM categories WHERE LOWER(name) = LOWER($1::text);`, [catName.trim()]);
            await db.query(`
              INSERT INTO deleted_categories (name, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (name) DO NOTHING;
            `, [catName.trim(), Date.now()]);
          }
        }

        const dbDeletedCategoryNamesSet = new Set<string>();
        try {
          const delCatRes = await db.query(`SELECT name FROM deleted_categories;`);
          delCatRes.rows.forEach((row: any) => dbDeletedCategoryNamesSet.add(row.name.toLowerCase()));
        } catch (err) {
          console.error("Failed to query deleted_categories table", err);
        }

        // 1. Process businesses
        if (payload.businesses && payload.businesses.length > 0) {
          for (const b of payload.businesses) {
            if (!b.id) continue;
            
            // If admin is updating or restoring a business that was in deleted_businesses, remove from deleted_businesses
            if (isAdmin && b.status !== 'deleted' && dbDeletedIdsSet.has(b.id)) {
              await db.query(`DELETE FROM deleted_businesses WHERE id = $1::text;`, [b.id]);
              dbDeletedIdsSet.delete(b.id);
            }

            if (dbDeletedIdsSet.has(b.id)) {
              continue; // Skip permanently deleted businesses
            }
            const normalizedSectors = Array.isArray(b.sectors) && b.sectors.length > 0
              ? b.sectors
              : (b.category ? [b.category] : []);
            const primaryCat = b.category || (normalizedSectors.length > 0 ? normalizedSectors[0] : 'General Industrial');

            if (isAdmin) {
              // Admin updates and inserts
              await db.query(`
                INSERT INTO businesses (
                  id, name, business, category, phone, email, location, status, description, sectors,
                  whatsapp, gst_number, aadhar_number, establish_year, company_address, company_address_link,
                  godown_address, godown_address_link, unique_id, timestamp
                ) VALUES (
                  $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, $8::text, $9::text, $10::jsonb,
                  $11::text, $12::text, $13::text, $14::text, $15::text, $16::text, $17::text, $18::text, $20::text, $19::bigint
                )
                ON CONFLICT (id) DO UPDATE SET
                  name = EXCLUDED.name,
                  business = EXCLUDED.business,
                  category = EXCLUDED.category,
                  phone = EXCLUDED.phone,
                  email = EXCLUDED.email,
                  location = EXCLUDED.location,
                  status = CASE
                    -- If business was already approved or has a unique_id, NEVER allow downgrade to pending!
                    WHEN (businesses.status = 'approved' OR businesses.unique_id IS NOT NULL OR EXCLUDED.unique_id IS NOT NULL) 
                         AND EXCLUDED.status = 'pending' THEN 'approved'
                    ELSE EXCLUDED.status
                  END,
                  description = EXCLUDED.description,
                  sectors = EXCLUDED.sectors,
                  whatsapp = EXCLUDED.whatsapp,
                  gst_number = EXCLUDED.gst_number,
                  aadhar_number = EXCLUDED.aadhar_number,
                  establish_year = EXCLUDED.establish_year,
                  company_address = EXCLUDED.company_address,
                  company_address_link = EXCLUDED.company_address_link,
                  godown_address = EXCLUDED.godown_address,
                  godown_address_link = EXCLUDED.godown_address_link,
                  unique_id = COALESCE(EXCLUDED.unique_id, businesses.unique_id),
                  timestamp = EXCLUDED.timestamp;
              `, [
                b.id ?? null, b.name ?? null, b.business ?? null, primaryCat, b.phone ?? null, b.email || null, b.location ?? null, b.status || 'pending', b.description ?? null,
                JSON.stringify(normalizedSectors), b.whatsapp || '', b.gstNumber || null, b.aadharNumber || '', b.establishYear || '',
                b.companyAddress || '', b.companyAddressLink || null, b.godownAddress || null, b.godownAddressLink || null,
                b.registeredAt ? Number(b.registeredAt) : Date.now(),
                b.uniqueId || null
              ]);
            } else {
              // Public only inserts new registrations, never overwrites
              await db.query(`
                INSERT INTO businesses (
                  id, name, business, category, phone, email, location, status, description, sectors,
                  whatsapp, gst_number, aadhar_number, establish_year, company_address, company_address_link,
                  godown_address, godown_address_link, unique_id, timestamp
                ) VALUES (
                  $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, $8::text, $9::text, $10::jsonb,
                  $11::text, $12::text, $13::text, $14::text, $15::text, $16::text, $17::text, $18::text, $20::text, $19::bigint
                )
                ON CONFLICT (id) DO NOTHING;
              `, [
                b.id ?? null, b.name ?? null, b.business ?? null, primaryCat, b.phone ?? null, b.email || null, b.location ?? null, b.status || 'pending', b.description ?? null,
                JSON.stringify(normalizedSectors), b.whatsapp || '', b.gstNumber || null, b.aadharNumber || '', b.establishYear || '',
                b.companyAddress || '', b.companyAddressLink || null, b.godownAddress || null, b.godownAddressLink || null,
                b.registeredAt ? Number(b.registeredAt) : Date.now(),
                b.uniqueId || null
              ]);
            }
          }
        }

        // 2. Process categories (Admin only)
        if (isAdmin && payload.categories && payload.categories.length > 0) {
          await db.query(`DELETE FROM categories;`);
          for (const c of payload.categories) {
            if (!c.name || dbDeletedCategoryNamesSet.has(c.name.trim().toLowerCase())) continue;
            await db.query(`
              INSERT INTO categories (name, description, icon)
              VALUES ($1::text, $2::text, $3::text)
              ON CONFLICT (name) DO UPDATE SET
                description = EXCLUDED.description,
                icon = EXCLUDED.icon;
            `, [c.name ?? null, c.description ?? null, c.icon ?? null]);
          }
        }

        // 3. Process settings (Admin only)
        if (isAdmin && payload.settings) {
          await db.query(`
            INSERT INTO settings (key, value)
            VALUES ('verifiedContactsStat', $1::text)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [payload.settings.verifiedContactsStat ?? '']);

          await db.query(`
            INSERT INTO settings (key, value)
            VALUES ('categoriesStat', $1::text)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [payload.settings.categoriesStat ?? '']);

          // Save featuredBusinessIds as JSON string
          await db.query(`
            INSERT INTO settings (key, value)
            VALUES ('featuredBusinessIds', $1::text)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [JSON.stringify(Array.isArray(payload.settings.featuredBusinessIds) ? payload.settings.featuredBusinessIds : [])]);
        }

        // 4. Process inquiries (Any user) & deletions (Admin only)
        if (isAdmin && payload.deletedInquiryIds && payload.deletedInquiryIds.length > 0) {
          for (const id of payload.deletedInquiryIds) {
            await db.query(`DELETE FROM inquiries WHERE id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_inquiries (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        const dbDeletedInqIdsSet = new Set<string>();
        try {
          const delInqRes = await db.query(`SELECT id FROM deleted_inquiries;`);
          delInqRes.rows.forEach((row: any) => dbDeletedInqIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_inquiries table", err);
        }

        if (payload.inquiries && payload.inquiries.length > 0) {
          for (const inq of payload.inquiries) {
            if (!inq.id || dbDeletedInqIdsSet.has(inq.id)) continue;
            await db.query(`
              INSERT INTO inquiries (id, name, phone, email, message, status, timestamp)
              VALUES ($1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::bigint)
              ON CONFLICT (id) DO UPDATE SET
                status = EXCLUDED.status,
                name = EXCLUDED.name,
                phone = EXCLUDED.phone,
                email = EXCLUDED.email,
                message = EXCLUDED.message;
            `, [
              inq.id ?? null, 
              inq.name ?? null, 
              inq.phone ?? null, 
              inq.email || null, 
              inq.message ?? null, 
              inq.status || 'pending',
              inq.timestamp ? Number(inq.timestamp) : Date.now()
            ]);
          }
        }

        // 5. Process feedbacks (Any user) & deletions (Admin only)
        if (isAdmin && payload.deletedFeedbackIds && payload.deletedFeedbackIds.length > 0) {
          for (const id of payload.deletedFeedbackIds) {
            await db.query(`DELETE FROM feedbacks WHERE id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_feedbacks (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        const dbDeletedFbIdsSet = new Set<string>();
        try {
          const delFbRes = await db.query(`SELECT id FROM deleted_feedbacks;`);
          delFbRes.rows.forEach((row: any) => dbDeletedFbIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_feedbacks table", err);
        }

        if (payload.feedbacks && payload.feedbacks.length > 0) {
          for (const fb of payload.feedbacks) {
            if (!fb.id || dbDeletedFbIdsSet.has(fb.id)) continue;
            await db.query(`
              INSERT INTO feedbacks (id, name, email, rating, feedback, status, timestamp)
              VALUES ($1::text, $2::text, $3::text, $4::integer, $5::text, $6::text, $7::bigint)
              ON CONFLICT (id) DO UPDATE SET
                status = EXCLUDED.status,
                name = EXCLUDED.name,
                email = EXCLUDED.email,
                rating = EXCLUDED.rating,
                feedback = EXCLUDED.feedback;
            `, [
              fb.id ?? null, 
              fb.name ?? null, 
              fb.email || null, 
              fb.rating ? Number(fb.rating) : 5, 
              fb.feedback ?? null, 
              fb.status || 'pending',
              fb.timestamp ? Number(fb.timestamp) : Date.now()
            ]);
          }
        }

        // 6. Process deleted service websites (Admin only)
        if (isAdmin && payload.deletedServiceWebsiteIds && payload.deletedServiceWebsiteIds.length > 0) {
          for (const id of payload.deletedServiceWebsiteIds) {
            await db.query(`DELETE FROM services_websites WHERE id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_services_websites (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        const dbDeletedWebIdsSet = new Set<string>();
        try {
          const delWebRes = await db.query(`SELECT id FROM deleted_services_websites;`);
          delWebRes.rows.forEach((row: any) => dbDeletedWebIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_services_websites table", err);
        }

        // 7. Process service websites (Admin only)
        if (isAdmin && payload.serviceWebsites && payload.serviceWebsites.length > 0) {
          for (const w of payload.serviceWebsites) {
            if (!w.id) continue;
            if (dbDeletedWebIdsSet.has(w.id)) continue;
            await db.query(`
              INSERT INTO services_websites (
                id, title, tagline, category, description, url, thumbnail_url,
                tags, features, status, featured, display_order, created_at
              ) VALUES (
                $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text,
                $8::jsonb, $9::jsonb, $10::text, $11::boolean, $12::int, $13::bigint
              )
              ON CONFLICT (id) DO UPDATE SET
                title = EXCLUDED.title,
                tagline = EXCLUDED.tagline,
                category = EXCLUDED.category,
                description = EXCLUDED.description,
                url = EXCLUDED.url,
                thumbnail_url = EXCLUDED.thumbnail_url,
                tags = EXCLUDED.tags,
                features = EXCLUDED.features,
                status = EXCLUDED.status,
                featured = EXCLUDED.featured,
                display_order = EXCLUDED.display_order,
                created_at = EXCLUDED.created_at;
            `, [
              w.id,
              w.title,
              w.tagline || null,
              w.category,
              w.description,
              w.url,
              w.thumbnailUrl || null,
              JSON.stringify(w.tags || []),
              JSON.stringify(w.features || []),
              w.status || "active",
              Boolean(w.featured),
              typeof w.displayOrder === "number" ? w.displayOrder : 0,
              w.createdAt ? Number(w.createdAt) : Date.now()
            ]);
          }
        }

        // 8. Process deleted accountant applications
        if (payload.deletedAccountantApplicationIds && payload.deletedAccountantApplicationIds.length > 0) {
          for (const id of payload.deletedAccountantApplicationIds) {
            await db.query(`DELETE FROM accountant_applications WHERE id = $1::text;`, [id ?? null]);
            await db.query(`DELETE FROM candidate_documents WHERE candidate_id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_accountant_applications (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        const dbDeletedAccountantIdsSet = new Set<string>();
        try {
          const delAccRes = await db.query(`SELECT id FROM deleted_accountant_applications;`);
          delAccRes.rows.forEach((row: any) => dbDeletedAccountantIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_accountant_applications table", err);
        }

        // 9. Process accountant applications (User submission & Admin updates)
        if (payload.accountantApplications && payload.accountantApplications.length > 0) {
          for (const app of payload.accountantApplications) {
            if (!app.id || dbDeletedAccountantIdsSet.has(app.id)) continue;
            await db.query(`
              INSERT INTO accountant_applications (
                id, first_name, middle_name, last_name, full_name, mobile, whatsapp, email, is_email_verified,
                age, gender, address, preferred_location, custom_location, highest_qualification, custom_qualification,
                graduation_course, university_name, passing_year, percentage_cgpa, is_currently_studying,
                total_experience, software_experience, custom_software, excel_skill_level, accounting_skills, custom_skills,
                has_gst_experience, gst_experience_years, has_tally_experience, tally_experience_years,
                previous_company, job_designation, work_duration, previous_job_location, main_responsibilities, reason_for_leaving,
                availability, custom_availability, resume_file, education_file, id_proof_file, photo_file,
                employment_proof_file, skill_cert_file, declaration_confirmed, status, created_at
              ) VALUES (
                $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, $8::text, $9::boolean,
                $10::int, $11::text, $12::text, $13::text, $14::text, $15::text, $16::text,
                $17::text, $18::text, $19::text, $20::text, $21::boolean,
                $22::text, $23::jsonb, $24::text, $25::text, $26::jsonb, $27::text,
                $28::boolean, $29::text, $30::boolean, $31::text,
                $32::text, $33::text, $34::text, $35::text, $36::text, $37::text,
                $38::text, $39::text, $40::jsonb, $41::jsonb, $42::jsonb, $43::jsonb,
                $44::jsonb, $45::jsonb, $46::boolean, $47::text, $48::bigint
              )
              ON CONFLICT (id) DO UPDATE SET
                status = EXCLUDED.status,
                is_email_verified = EXCLUDED.is_email_verified,
                resume_file = COALESCE(accountant_applications.resume_file, EXCLUDED.resume_file),
                education_file = COALESCE(accountant_applications.education_file, EXCLUDED.education_file),
                id_proof_file = COALESCE(accountant_applications.id_proof_file, EXCLUDED.id_proof_file),
                photo_file = COALESCE(accountant_applications.photo_file, EXCLUDED.photo_file),
                employment_proof_file = COALESCE(accountant_applications.employment_proof_file, EXCLUDED.employment_proof_file),
                skill_cert_file = COALESCE(accountant_applications.skill_cert_file, EXCLUDED.skill_cert_file);
            `, [
              app.id,
              app.firstName || "",
              app.middleName || null,
              app.lastName || "",
              app.fullName || `${app.firstName} ${app.lastName}`,
              app.mobile || "",
              app.whatsapp || null,
              app.email || "",
              Boolean(app.isEmailVerified),
              typeof app.age === "number" ? app.age : 21,
              app.gender || "Other",
              app.address || "",
              app.preferredLocation || "Surat",
              app.customLocation || null,
              app.highestQualification || "B.Com",
              app.customQualification || null,
              app.graduationCourse || "",
              app.universityName || null,
              app.passingYear || "",
              app.percentageCgpa || null,
              Boolean(app.isCurrentlyStudying),
              app.totalExperience || "Fresher",
              JSON.stringify(app.softwareExperience || []),
              app.customSoftware || null,
              app.excelSkillLevel || "Basic",
              JSON.stringify(app.accountingSkills || []),
              app.customSkills || null,
              Boolean(app.hasGstExperience),
              app.gstExperienceYears || null,
              Boolean(app.hasTallyExperience),
              app.tallyExperienceYears || null,
              app.previousCompany || null,
              app.jobDesignation || null,
              app.workDuration || null,
              app.previousJobLocation || null,
              app.mainResponsibilities || null,
              app.reasonForLeaving || null,
              app.availability || "Immediately",
              app.customAvailability || null,
              app.resumeFile ? JSON.stringify(app.resumeFile) : app.resumeName ? JSON.stringify({ name: app.resumeName }) : null,
              app.educationFile ? JSON.stringify(app.educationFile) : app.educationFileName ? JSON.stringify({ name: app.educationFileName }) : null,
              app.idProofFile ? JSON.stringify(app.idProofFile) : app.idProofFileName ? JSON.stringify({ name: app.idProofFileName }) : null,
              app.photoFile ? JSON.stringify(app.photoFile) : app.photoFileName ? JSON.stringify({ name: app.photoFileName }) : null,
              app.employmentProofFile ? JSON.stringify(app.employmentProofFile) : app.employmentProofFileName ? JSON.stringify({ name: app.employmentProofFileName }) : null,
              app.skillCertFile ? JSON.stringify(app.skillCertFile) : app.skillCertFileName ? JSON.stringify({ name: app.skillCertFileName }) : null,
              app.declarationConfirmed !== undefined ? Boolean(app.declarationConfirmed) : true,
              app.status || "pending",
              app.createdAt ? Number(app.createdAt) : Date.now()
            ]);
          }
        }

        // 10. Process deleted employer requirements
        if (payload.deletedEmployerRequirementIds && payload.deletedEmployerRequirementIds.length > 0) {
          for (const id of payload.deletedEmployerRequirementIds) {
            await db.query(`DELETE FROM employer_requirements WHERE id = $1::text;`, [id ?? null]);
            await db.query(`
              INSERT INTO deleted_employer_requirements (id, deleted_at)
              VALUES ($1::text, $2::bigint)
              ON CONFLICT (id) DO NOTHING;
            `, [id ?? null, Date.now()]);
          }
        }

        const dbDeletedEmployerIdsSet = new Set<string>();
        try {
          const delEmpRes = await db.query(`SELECT id FROM deleted_employer_requirements;`);
          delEmpRes.rows.forEach((row: any) => dbDeletedEmployerIdsSet.add(row.id));
        } catch (err) {
          console.error("Failed to query deleted_employer_requirements table", err);
        }

        // 11. Process employer requirements (User submission & Admin updates)
        if (payload.employerRequirements && payload.employerRequirements.length > 0) {
          for (const req of payload.employerRequirements) {
            if (!req.id || dbDeletedEmployerIdsSet.has(req.id)) continue;
            await db.query(`
              INSERT INTO employer_requirements (
                id, company_name, industry_sector, custom_industry, company_address, pincode,
                gstin, website, official_email, is_email_verified, accountants_count, custom_accountants_count,
                job_designation, custom_designation, experience_required, min_qualification, custom_qualification,
                skills_required, custom_skills, working_hours, working_days, custom_working_days,
                joining_requirement, status, created_at
              ) VALUES (
                $1::text, $2::text, $3::text, $4::text, $5::text, $6::text,
                $7::text, $8::text, $9::text, $10::boolean, $11::text, $12::text,
                $13::text, $14::text, $15::text, $16::text, $17::text,
                $18::jsonb, $19::text, $20::text, $21::text, $22::text,
                $23::text, $24::text, $25::bigint
              )
              ON CONFLICT (id) DO UPDATE SET
                status = EXCLUDED.status,
                is_email_verified = EXCLUDED.is_email_verified;
            `, [
              req.id,
              req.companyName || "",
              req.industrySector || "Manufacturing",
              req.customIndustry || null,
              req.companyAddress || "",
              req.pincode || null,
              req.gstin || "",
              req.website || null,
              req.officialEmail || "",
              Boolean(req.isEmailVerified),
              req.accountantsCount || "1",
              req.customAccountantsCount || null,
              req.jobDesignation || "Accountant",
              req.customDesignation || null,
              req.experienceRequired || "1–2 Years",
              req.minQualification || "B.Com",
              req.customQualification || null,
              JSON.stringify(req.skillsRequired || []),
              req.customSkills || null,
              req.workingHours || "9:00 AM - 6:00 PM",
              req.workingDays || "6 Days (Mon - Sat)",
              req.customWorkingDays || null,
              req.joiningRequirement || "Immediately",
              req.status || "pending",
              req.createdAt ? Number(req.createdAt) : Date.now()
            ]);
          }
        }
      }

      // Auto-heal any anomalous pending records that already possess an official Support ID before reading
      try {
        await db.query(`UPDATE businesses SET status = 'approved' WHERE unique_id IS NOT NULL AND status = 'pending';`);
      } catch (e) {
        console.error("Auto-heal query failed", e);
      }

      // Fetch latest from DB to send back to client in parallel (4x-5x faster)
      const [
        resBusinesses,
        resCategories,
        resSettings,
        resInquiries,
        resFeedbacks,
        resServiceWebsites,
        resDeletedCategories,
        resAccountantApps,
        resEmployerReqs
      ] = await Promise.all([
        db.query('SELECT * FROM businesses;'),
        db.query('SELECT * FROM categories;'),
        db.query('SELECT * FROM settings;'),
        db.query('SELECT * FROM inquiries;'),
        db.query('SELECT * FROM feedbacks;'),
        db.query('SELECT * FROM services_websites ORDER BY display_order ASC, created_at DESC;'),
        db.query('SELECT name FROM deleted_categories;'),
        db.query('SELECT * FROM accountant_applications ORDER BY created_at DESC;'),
        db.query('SELECT * FROM employer_requirements ORDER BY created_at DESC;'),
      ]);

      const rawDbBusinesses = resBusinesses.rows.map((row: any) => {
        let parsedSectors: string[] = [];
        if (typeof row.sectors === 'string') {
          try {
            const parsed = JSON.parse(row.sectors);
            if (Array.isArray(parsed) && parsed.length > 0) {
              parsedSectors = parsed;
            }
          } catch {
            parsedSectors = [];
          }
        } else if (Array.isArray(row.sectors) && row.sectors.length > 0) {
          parsedSectors = row.sectors;
        }

        if (parsedSectors.length === 0 && row.category) {
          parsedSectors = [row.category];
        }

        const primaryCat = row.category || (parsedSectors.length > 0 ? parsedSectors[0] : 'General Industrial');
        const effectiveStatus = (row.unique_id && row.status === 'pending') ? 'approved' : row.status;

        return {
          id: row.id,
          name: row.name,
          business: row.business,
          category: primaryCat,
          phone: row.phone,
          email: row.email,
          location: row.location,
          status: effectiveStatus,
          description: row.description,
          sectors: parsedSectors,
          whatsapp: row.whatsapp,
          gstNumber: row.gst_number,
          aadharNumber: row.aadhar_number,
          establishYear: row.establish_year,
          companyAddress: row.company_address,
          companyAddressLink: row.company_address_link,
          godownAddress: row.godown_address,
          godownAddressLink: row.godown_address_link,
          uniqueId: row.unique_id || undefined,
          photos: Array.isArray(row.photos) ? row.photos : (typeof row.photos === 'string' ? (() => { try { return JSON.parse(row.photos); } catch { return []; } })() : []),
          website: row.website || undefined,
          logo: row.logo || undefined,
          registeredAt: Number(row.timestamp),
        };
      });

      const { list: dbBusinesses, changed: dbChanged } = ensureUniqueIds(rawDbBusinesses);

      if (dbChanged) {
        await Promise.all(
          dbBusinesses
            .filter((b) => Boolean(b.uniqueId))
            .map((b) => db.query(`UPDATE businesses SET unique_id = $1::text, status = CASE WHEN unique_id IS NOT NULL AND status = 'pending' THEN 'approved' ELSE status END WHERE id = $2::text;`, [b.uniqueId, b.id]))
        );
      }

      const dbCategories = resCategories.rows;

      const dbSettings: any = {};
      resSettings.rows.forEach((row: any) => {
        // featuredBusinessIds is stored as JSON string, parse it back to array
        if (row.key === 'featuredBusinessIds') {
          try {
            dbSettings[row.key] = JSON.parse(row.value);
          } catch {
            dbSettings[row.key] = [];
          }
        } else {
          dbSettings[row.key] = row.value;
        }
      });

      const dbInquiries: InquiryItem[] = resInquiries.rows.map((row: any) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email || undefined,
        message: row.message,
        status: (row.status === "solved" ? "solved" : "pending") as InquiryStatus,
        timestamp: Number(row.timestamp),
      }));

      const dbFeedbacks: FeedbackItem[] = resFeedbacks.rows.map((row: any) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        rating: Number(row.rating) || 5,
        feedback: row.feedback,
        status: (row.status === "solved" ? "solved" : "pending") as InquiryStatus,
        timestamp: Number(row.timestamp),
      }));

      const dbServiceWebsites: ServiceWebsiteItem[] = resServiceWebsites.rows.map((row: any) => ({
        id: row.id,
        title: row.title,
        tagline: row.tagline || undefined,
        category: row.category,
        description: row.description,
        url: row.url,
        thumbnailUrl: row.thumbnail_url || undefined,
        tags: typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags || [],
        features: typeof row.features === 'string' ? JSON.parse(row.features) : row.features || [],
        status: row.status as "active" | "hidden",
        featured: Boolean(row.featured),
        displayOrder: Number(row.display_order) || 0,
        createdAt: Number(row.created_at),
      }));

      const dbAccountantApplications: AccountantApplicationItem[] = resAccountantApps.rows.map((row: any) => {
        let resumeFile = undefined;
        if (row.resume_file) {
          try {
            resumeFile = typeof row.resume_file === 'string' ? JSON.parse(row.resume_file) : row.resume_file;
          } catch {
            resumeFile = undefined;
          }
        }
        let educationFile = undefined;
        if (row.education_file) {
          try {
            educationFile = typeof row.education_file === 'string' ? JSON.parse(row.education_file) : row.education_file;
          } catch {
            educationFile = undefined;
          }
        }
        let idProofFile = undefined;
        if (row.id_proof_file) {
          try {
            idProofFile = typeof row.id_proof_file === 'string' ? JSON.parse(row.id_proof_file) : row.id_proof_file;
          } catch {
            idProofFile = undefined;
          }
        }
        let photoFile = undefined;
        if (row.photo_file) {
          try {
            photoFile = typeof row.photo_file === 'string' ? JSON.parse(row.photo_file) : row.photo_file;
          } catch {
            photoFile = undefined;
          }
        }
        let employmentProofFile = undefined;
        if (row.employment_proof_file) {
          try {
            employmentProofFile = typeof row.employment_proof_file === 'string' ? JSON.parse(row.employment_proof_file) : row.employment_proof_file;
          } catch {
            employmentProofFile = undefined;
          }
        }
        let skillCertFile = undefined;
        if (row.skill_cert_file) {
          try {
            skillCertFile = typeof row.skill_cert_file === 'string' ? JSON.parse(row.skill_cert_file) : row.skill_cert_file;
          } catch {
            skillCertFile = undefined;
          }
        }

        return {
          id: row.id,
          firstName: row.first_name,
          middleName: row.middle_name || undefined,
          lastName: row.last_name,
          fullName: row.full_name,
          mobile: row.mobile,
          whatsapp: row.whatsapp || undefined,
          email: row.email,
          isEmailVerified: Boolean(row.is_email_verified),
          age: Number(row.age),
          gender: row.gender,
          address: row.address,
          preferredLocation: row.preferred_location,
          customLocation: row.custom_location || undefined,
          highestQualification: row.highest_qualification,
          customQualification: row.custom_qualification || undefined,
          graduationCourse: row.graduation_course,
          universityName: row.university_name || undefined,
          passingYear: row.passing_year,
          percentageCgpa: row.percentage_cgpa || undefined,
          isCurrentlyStudying: Boolean(row.is_currently_studying),
          totalExperience: row.total_experience,
          softwareExperience: typeof row.software_experience === 'string' ? JSON.parse(row.software_experience) : row.software_experience || [],
          customSoftware: row.custom_software || undefined,
          excelSkillLevel: row.excel_skill_level,
          accountingSkills: typeof row.accounting_skills === 'string' ? JSON.parse(row.accounting_skills) : row.accounting_skills || [],
          customSkills: row.custom_skills || undefined,
          hasGstExperience: Boolean(row.has_gst_experience),
          gstExperienceYears: row.gst_experience_years || undefined,
          hasTallyExperience: Boolean(row.has_tally_experience),
          tallyExperienceYears: row.tally_experience_years || undefined,
          previousCompany: row.previous_company || undefined,
          jobDesignation: row.job_designation || undefined,
          workDuration: row.work_duration || undefined,
          previousJobLocation: row.previous_job_location || undefined,
          mainResponsibilities: row.main_responsibilities || undefined,
          reasonForLeaving: row.reason_for_leaving || undefined,
          availability: row.availability,
          customAvailability: row.custom_availability || undefined,
          resumeFile,
          resumeName: resumeFile?.name || undefined,
          educationFile,
          educationFileName: educationFile?.name || undefined,
          idProofFile,
          idProofFileName: idProofFile?.name || undefined,
          photoFile,
          photoFileName: photoFile?.name || undefined,
          employmentProofFile,
          employmentProofFileName: employmentProofFile?.name || undefined,
          skillCertFile,
          skillCertFileName: skillCertFile?.name || undefined,
          declarationConfirmed: Boolean(row.declaration_confirmed),
          status: row.status as "pending" | "verified" | "shortlisted" | "placed" | "rejected",
          createdAt: Number(row.created_at),
        };
      });

      const dbEmployerRequirements: EmployerRequirementItem[] = resEmployerReqs.rows.map((row: any) => ({
        id: row.id,
        companyName: row.company_name,
        industrySector: row.industry_sector,
        customIndustry: row.custom_industry || undefined,
        companyAddress: row.company_address,
        pincode: row.pincode || undefined,
        gstin: row.gstin,
        website: row.website || undefined,
        officialEmail: row.official_email,
        isEmailVerified: Boolean(row.is_email_verified),
        accountantsCount: row.accountants_count,
        customAccountantsCount: row.custom_accountants_count || undefined,
        jobDesignation: row.job_designation,
        customDesignation: row.custom_designation || undefined,
        experienceRequired: row.experience_required,
        minQualification: row.min_qualification,
        customQualification: row.custom_qualification || undefined,
        skillsRequired: typeof row.skills_required === 'string' ? JSON.parse(row.skills_required) : row.skills_required || [],
        customSkills: row.custom_skills || undefined,
        workingHours: row.working_hours,
        workingDays: row.working_days,
        customWorkingDays: row.custom_working_days || undefined,
        joiningRequirement: row.joining_requirement,
        status: row.status as "pending" | "contacted" | "fulfilled" | "closed",
        createdAt: Number(row.created_at),
      }));

      return {
        success: true,
        businesses: isOutdated ? [] : dbBusinesses,
        categories: dbCategories,
        deletedCategoryNames: (resDeletedCategories.rows || []).map((r: any) => r.name),
        settings: Object.keys(dbSettings).length > 0 ? dbSettings : undefined,
        inquiries: isOutdated ? [] : dbInquiries,
        feedbacks: isOutdated ? [] : dbFeedbacks,
        serviceWebsites: isOutdated ? [] : dbServiceWebsites,
        accountantApplications: isOutdated ? [] : dbAccountantApplications,
        employerRequirements: isOutdated ? [] : dbEmployerRequirements,
        lastWipeTimestamp: dbLastWipeTimestamp,
        forceWipe: isOutdated,
      };
    } catch (error: any) {
      console.error("Database sync failed:", error);
      return { success: false, error: error.message };
    }
  });

let isSyncing = false;
let needsAnotherSync = false;

export function triggerBackgroundSync() {
  if (typeof window === "undefined") return;
  // If a sync is already running, mark that we need another one after it finishes
  // so any local changes (e.g. status changes, business edits) are not lost
  if (isSyncing) {
    needsAnotherSync = true;
    return;
  }
  isSyncing = true;
  needsAnotherSync = false;
  
  const clientLastWipeTimestamp = localStorage.getItem("dahej_directory_last_wipe") || "0";
  const adminSessionEnc = localStorage.getItem("dahej_admin_session") || undefined;
  
  const businesses = getBusinesses();
  const categories = getCategories();
  const deletedCategoryNames = getDeletedCategories();
  const settings = getSiteSettings();
  const inquiries = JSON.parse(localStorage.getItem("dahej_directory_inquiries") || "[]");
  const deletedInquiryIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_inquiries") || "[]");
  const feedbacks = JSON.parse(localStorage.getItem("dahej_directory_feedbacks") || "[]");
  const deletedFeedbackIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_feedbacks") || "[]");
  const deletedIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_ids") || "[]");
  const serviceWebsites = getServiceWebsites();
  const deletedServiceWebsiteIds = JSON.parse(localStorage.getItem(DELETED_SERVICE_WEBSITES_KEY) || "[]");
  const accountantApplications = getAccountantApplications();
  const deletedAccountantApplicationIds = JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]");
  const employerRequirements = getEmployerRequirements();
  const deletedEmployerRequirementIds = JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]");

  // Snapshot all states at the time sync starts to detect mid-sync concurrent modifications
  const businessesSnapshotAtStart = JSON.stringify(businesses);
  const categoriesSnapshotAtStart = JSON.stringify(categories);
  const settingsSnapshotAtStart = JSON.stringify(settings);
  const inquiriesSnapshotAtStart = JSON.stringify(inquiries);
  const feedbacksSnapshotAtStart = JSON.stringify(feedbacks);
  const serviceWebsitesSnapshotAtStart = JSON.stringify(serviceWebsites);
  const accountantAppsSnapshotAtStart = JSON.stringify(accountantApplications);
  const employerReqsSnapshotAtStart = JSON.stringify(employerRequirements);
  
  syncDbWithServer({
    data: {
      businesses,
      deletedIds,
      categories,
      deletedCategoryNames,
      settings,
      inquiries,
      deletedInquiryIds,
      feedbacks,
      deletedFeedbackIds,
      serviceWebsites,
      deletedServiceWebsiteIds,
      accountantApplications,
      deletedAccountantApplicationIds,
      employerRequirements,
      deletedEmployerRequirementIds,
      clientLastWipeTimestamp,
      adminSessionEnc,
    }
  }).then(res => {
    isSyncing = false;
    if (res && res.success) {
      if (res.lastWipeTimestamp) {
        localStorage.setItem("dahej_directory_last_wipe", res.lastWipeTimestamp);
      }

      if (res.forceWipe) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
        localStorage.setItem("dahej_directory_inquiries", JSON.stringify([]));
        localStorage.setItem("dahej_directory_deleted_inquiries", JSON.stringify([]));
        localStorage.setItem("dahej_directory_feedbacks", JSON.stringify([]));
        localStorage.setItem("dahej_directory_deleted_feedbacks", JSON.stringify([]));
        localStorage.setItem("dahej_directory_deleted_ids", JSON.stringify([]));
        localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify([]));
        localStorage.setItem(DELETED_SERVICE_WEBSITES_KEY, JSON.stringify([]));
        localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify([]));
        localStorage.setItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify([]));
        localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify([]));
        localStorage.setItem(DELETED_EMPLOYER_REQUIREMENTS_KEY, JSON.stringify([]));
      } else {
        // 1. Process deleted IDs: keep only IDs added locally during sync
        const currentDeletedIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_ids") || "[]") as string[];
        const remainingDeleted = currentDeletedIds.filter(id => !deletedIds.includes(id));
        localStorage.setItem("dahej_directory_deleted_ids", JSON.stringify(remainingDeleted));
        if (remainingDeleted.length > 0) {
          needsAnotherSync = true;
        }

        const currentDeletedWebIds = JSON.parse(localStorage.getItem(DELETED_SERVICE_WEBSITES_KEY) || "[]") as string[];
        const remainingDeletedWebIds = currentDeletedWebIds.filter(id => !deletedServiceWebsiteIds.includes(id));
        localStorage.setItem(DELETED_SERVICE_WEBSITES_KEY, JSON.stringify(remainingDeletedWebIds));
        if (remainingDeletedWebIds.length > 0) {
          needsAnotherSync = true;
        }

        const currentDeletedAccIds = JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]") as string[];
        const remainingDeletedAccIds = currentDeletedAccIds.filter(id => !deletedAccountantApplicationIds.includes(id));
        localStorage.setItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(remainingDeletedAccIds));
        if (remainingDeletedAccIds.length > 0) {
          needsAnotherSync = true;
        }

        const currentDeletedEmpIds = JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]") as string[];
        const remainingDeletedEmpIds = currentDeletedEmpIds.filter(id => !deletedEmployerRequirementIds.includes(id));
        localStorage.setItem(DELETED_EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(remainingDeletedEmpIds));
        if (remainingDeletedEmpIds.length > 0) {
          needsAnotherSync = true;
        }

        const currentDeletedInqIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_inquiries") || "[]") as string[];
        const remainingDeletedInqIds = currentDeletedInqIds.filter(id => !deletedInquiryIds.includes(id));
        localStorage.setItem("dahej_directory_deleted_inquiries", JSON.stringify(remainingDeletedInqIds));
        if (remainingDeletedInqIds.length > 0) {
          needsAnotherSync = true;
        }

        const currentDeletedFbIds = JSON.parse(localStorage.getItem("dahej_directory_deleted_feedbacks") || "[]") as string[];
        const remainingDeletedFbIds = currentDeletedFbIds.filter(id => !deletedFeedbackIds.includes(id));
        localStorage.setItem("dahej_directory_deleted_feedbacks", JSON.stringify(remainingDeletedFbIds));
        if (remainingDeletedFbIds.length > 0) {
          needsAnotherSync = true;
        }

        // Process deleted categories from server
        if (res.deletedCategoryNames && Array.isArray(res.deletedCategoryNames)) {
          const localDeleted = getDeletedCategories();
          const mergedDeleted = Array.from(new Set([...localDeleted, ...res.deletedCategoryNames]));
          localStorage.setItem(DELETED_CATEGORIES_KEY, JSON.stringify(mergedDeleted));
        }

        // 2. Process businesses with conflict-free merge
        if (res.businesses) {
          const currentBusinesses = getBusinesses();
          const currentBusinessesSnapshot = JSON.stringify(currentBusinesses);

          if (currentBusinessesSnapshot === businessesSnapshotAtStart) {
            // Local state did not change during sync — safe to apply server list directly
            localStorage.setItem(STORAGE_KEY, JSON.stringify(res.businesses));
          } else {
            // Local state WAS modified during sync (e.g. admin approved/deactivated/edited something while request was in-flight).
            // Preserve the locally modified items so nothing gets overwritten!
            const initialMap = new Map(businesses.map(b => [b.id, JSON.stringify(b)]));
            const currentMap = new Map(currentBusinesses.map(b => [b.id, b]));

            const mergedBusinesses: DirectoryBusiness[] = (res.businesses as DirectoryBusiness[]).map(serverB => {
              const currentLocalB = currentMap.get(serverB.id);
              const initSnapshot = initialMap.get(serverB.id);
              
              // If local item changed since sync started, keep local version
              if (currentLocalB && JSON.stringify(currentLocalB) !== initSnapshot) {
                return currentLocalB;
              }
              return serverB;
            });

            // Include any new businesses created locally during sync
            for (const currentLocalB of currentBusinesses) {
              if (!mergedBusinesses.some(m => m.id === currentLocalB.id) && !initialMap.has(currentLocalB.id)) {
                mergedBusinesses.push(currentLocalB);
              }
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedBusinesses));
            needsAnotherSync = true; // Queue follow-up sync to push latest changes to server
          }
        }

        // 3. Process categories
        if (res.categories) {
          const currentCategoriesSnapshot = JSON.stringify(getCategories());
          if (currentCategoriesSnapshot === categoriesSnapshotAtStart) {
            localStorage.setItem(CATEGORIES_KEY, JSON.stringify(res.categories));
          } else {
            needsAnotherSync = true;
          }
        }

        // 4. Process settings
        if (res.settings) {
          const currentSettingsSnapshot = JSON.stringify(getSiteSettings());
          if (currentSettingsSnapshot === settingsSnapshotAtStart) {
            localStorage.setItem(SETTINGS_KEY, JSON.stringify(res.settings));
          } else {
            needsAnotherSync = true;
          }
        }

        // 5. Process inquiries with conflict-free merge
        if (res.inquiries) {
          const currentDeletedInqIds = new Set(JSON.parse(localStorage.getItem(DELETED_INQUIRIES_KEY) || "[]"));
          const serverInqs = (res.inquiries as InquiryItem[]).filter(i => !currentDeletedInqIds.has(i.id));
          const currentInqs = getInquiries();
          const currentInqsSnapshot = JSON.stringify(currentInqs);

          if (currentInqsSnapshot === inquiriesSnapshotAtStart) {
            localStorage.setItem(INQUIRIES_KEY, JSON.stringify(serverInqs));
          } else {
            const initialMap = new Map(inquiries.map((i: any) => [i.id, JSON.stringify(i)]));
            const currentMap = new Map(currentInqs.map(i => [i.id, i]));

            const mergedInqs: InquiryItem[] = serverInqs.map(serverI => {
              const currentLocalI = currentMap.get(serverI.id);
              const initSnapshot = initialMap.get(serverI.id);
              if (currentLocalI && JSON.stringify(currentLocalI) !== initSnapshot) {
                return currentLocalI;
              }
              return serverI;
            });

            for (const currentLocalI of currentInqs) {
              if (!mergedInqs.some(m => m.id === currentLocalI.id) && !initialMap.has(currentLocalI.id) && !currentDeletedInqIds.has(currentLocalI.id)) {
                mergedInqs.push(currentLocalI);
              }
            }

            localStorage.setItem(INQUIRIES_KEY, JSON.stringify(mergedInqs));
            needsAnotherSync = true;
          }
        }

        // 6. Process feedbacks with conflict-free merge
        if (res.feedbacks) {
          const currentDeletedFbIds = new Set(JSON.parse(localStorage.getItem(DELETED_FEEDBACKS_KEY) || "[]"));
          const serverFbs = (res.feedbacks as FeedbackItem[]).filter(f => !currentDeletedFbIds.has(f.id));
          const currentFbs = getFeedbacks();
          const currentFbsSnapshot = JSON.stringify(currentFbs);

          if (currentFbsSnapshot === feedbacksSnapshotAtStart) {
            localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(serverFbs));
          } else {
            const initialMap = new Map(feedbacks.map((f: any) => [f.id, JSON.stringify(f)]));
            const currentMap = new Map(currentFbs.map(f => [f.id, f]));

            const mergedFbs: FeedbackItem[] = serverFbs.map(serverF => {
              const currentLocalF = currentMap.get(serverF.id);
              const initSnapshot = initialMap.get(serverF.id);
              if (currentLocalF && JSON.stringify(currentLocalF) !== initSnapshot) {
                return currentLocalF;
              }
              return serverF;
            });

            for (const currentLocalF of currentFbs) {
              if (!mergedFbs.some(m => m.id === currentLocalF.id) && !initialMap.has(currentLocalF.id) && !currentDeletedFbIds.has(currentLocalF.id)) {
                mergedFbs.push(currentLocalF);
              }
            }

            localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(mergedFbs));
            needsAnotherSync = true;
          }
        }

        // 7. Process service websites
        if (res.serviceWebsites) {
          const currentWebsites = getServiceWebsites();
          const currentWebsitesSnapshot = JSON.stringify(currentWebsites);

          if (currentWebsitesSnapshot === serviceWebsitesSnapshotAtStart) {
            localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(res.serviceWebsites));
          } else {
            const initialMap = new Map(serviceWebsites.map(w => [w.id, JSON.stringify(w)]));
            const currentMap = new Map(currentWebsites.map(w => [w.id, w]));

            const mergedWebsites: ServiceWebsiteItem[] = (res.serviceWebsites as ServiceWebsiteItem[]).map(serverW => {
              const currentLocalW = currentMap.get(serverW.id);
              const initSnapshot = initialMap.get(serverW.id);
              if (currentLocalW && JSON.stringify(currentLocalW) !== initSnapshot) {
                return currentLocalW;
              }
              return serverW;
            });

            for (const currentLocalW of currentWebsites) {
              if (!mergedWebsites.some(m => m.id === currentLocalW.id) && !initialMap.has(currentLocalW.id)) {
                mergedWebsites.push(currentLocalW);
              }
            }

            localStorage.setItem(SERVICE_WEBSITES_KEY, JSON.stringify(mergedWebsites));
            needsAnotherSync = true;
          }
        }

        // 8. Process accountant applications
        if (res.accountantApplications) {
          const currentDeletedAccIds = new Set(JSON.parse(localStorage.getItem(DELETED_ACCOUNTANT_APPLICATIONS_KEY) || "[]"));
          const serverApps = (res.accountantApplications as AccountantApplicationItem[]).filter(a => !currentDeletedAccIds.has(a.id));
          const currentApps = getAccountantApplications();
          const currentAppsSnapshot = JSON.stringify(currentApps);

          if (currentAppsSnapshot === accountantAppsSnapshotAtStart) {
            localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(serverApps));
          } else {
            const initialMap = new Map(accountantApplications.map(a => [a.id, JSON.stringify(a)]));
            const currentMap = new Map(currentApps.map(a => [a.id, a]));

            const mergedApps: AccountantApplicationItem[] = serverApps.map(serverA => {
              const currentLocalA = currentMap.get(serverA.id);
              const initSnapshot = initialMap.get(serverA.id);
              if (currentLocalA && JSON.stringify(currentLocalA) !== initSnapshot) {
                return currentLocalA;
              }
              return serverA;
            });

            for (const currentLocalA of currentApps) {
              if (!mergedApps.some(m => m.id === currentLocalA.id) && !initialMap.has(currentLocalA.id) && !currentDeletedAccIds.has(currentLocalA.id)) {
                mergedApps.push(currentLocalA);
              }
            }

            localStorage.setItem(ACCOUNTANT_APPLICATIONS_KEY, JSON.stringify(mergedApps));
            needsAnotherSync = true;
          }
        }

        // 9. Process employer requirements
        if (res.employerRequirements) {
          const currentDeletedEmpIds = new Set(JSON.parse(localStorage.getItem(DELETED_EMPLOYER_REQUIREMENTS_KEY) || "[]"));
          const serverReqs = (res.employerRequirements as EmployerRequirementItem[]).filter(r => !currentDeletedEmpIds.has(r.id));
          const currentReqs = getEmployerRequirements();
          const currentReqsSnapshot = JSON.stringify(currentReqs);

          if (currentReqsSnapshot === employerReqsSnapshotAtStart) {
            localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(serverReqs));
          } else {
            const initialMap = new Map(employerRequirements.map(r => [r.id, JSON.stringify(r)]));
            const currentMap = new Map(currentReqs.map(r => [r.id, r]));

            const mergedReqs: EmployerRequirementItem[] = serverReqs.map(serverR => {
              const currentLocalR = currentMap.get(serverR.id);
              const initSnapshot = initialMap.get(serverR.id);
              if (currentLocalR && JSON.stringify(currentLocalR) !== initSnapshot) {
                return currentLocalR;
              }
              return serverR;
            });

            for (const currentLocalR of currentReqs) {
              if (!mergedReqs.some(m => m.id === currentLocalR.id) && !initialMap.has(currentLocalR.id) && !currentDeletedEmpIds.has(currentLocalR.id)) {
                mergedReqs.push(currentLocalR);
              }
            }

            localStorage.setItem(EMPLOYER_REQUIREMENTS_KEY, JSON.stringify(mergedReqs));
            needsAnotherSync = true;
          }
        }
      }
      notifyListeners();
    } else {
      console.error("Sync failed:", res?.error);
      if (typeof window !== "undefined") {
        const event = new CustomEvent("dahej_sync_failed", { detail: res?.error || "Unknown error" });
        window.dispatchEvent(event);
      }
    }
    // If a sync was requested while this one was running, run it now
    if (needsAnotherSync) {
      needsAnotherSync = false;
      triggerBackgroundSync();
    }
  }).catch(err => {
    isSyncing = false;
    console.error("Background sync failed:", err);
    if (typeof window !== "undefined") {
      const event = new CustomEvent("dahej_sync_failed", { detail: err.message || String(err) });
      window.dispatchEvent(event);
    }
    // If a sync was requested while this one was running, retry
    if (needsAnotherSync) {
      needsAnotherSync = false;
      triggerBackgroundSync();
    }
  });
}

export const clearAllDatabaseTables = createServerFn({ method: "POST" })
  .handler(async () => {
    try {
      const { db } = await import("./db-server");
      await db.query(`TRUNCATE TABLE businesses;`);
      await db.query(`TRUNCATE TABLE inquiries;`);
      await db.query(`TRUNCATE TABLE feedbacks;`);
      await db.query(`TRUNCATE TABLE deleted_businesses;`);
      await db.query(`TRUNCATE TABLE services_websites;`);
      await db.query(`TRUNCATE TABLE deleted_services_websites;`);
      await db.query(`TRUNCATE TABLE deleted_inquiries;`);
      await db.query(`TRUNCATE TABLE deleted_feedbacks;`);
      await db.query(`TRUNCATE TABLE accountant_applications;`);
      await db.query(`TRUNCATE TABLE deleted_accountant_applications;`);
      await db.query(`TRUNCATE TABLE employer_requirements;`);
      await db.query(`TRUNCATE TABLE deleted_employer_requirements;`);

      const newTimestamp = Date.now().toString();
      await db.query(`
        INSERT INTO settings (key, value)
        VALUES ('lastWipeTimestamp', $1)
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
      `, [newTimestamp]);

      return { success: true, lastWipeTimestamp: newTimestamp };
    } catch (error: any) {
      console.error("Database truncate failed:", error);
      return { success: false, error: error.message };
    }
  });

export const checkDbConfig = createServerFn({ method: "GET" })
  .handler(async () => {
    try {
      const connectionString = process.env.DATABASE_URL;
      if (!connectionString) {
        return { ok: false, error: "DATABASE_URL is missing on server" };
      }
      
      const cleanUrl = connectionString.replace("postgresql://", "http://").replace("postgres://", "http://");
      const parsed = new URL(cleanUrl);
      return {
        ok: true,
        host: parsed.hostname,
        port: parsed.port || "5432",
        database: parsed.pathname.replace("/", ""),
        protocol: connectionString.split(":")[0],
      };
    } catch (err: any) {
      return { ok: false, error: err.message };
    }
  });

// ==========================================
// INQUIRIES HELPER FUNCTIONS
// ==========================================
export function getInquiries(): InquiryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = JSON.parse(localStorage.getItem(INQUIRIES_KEY) || "[]");
    return Array.isArray(data) ? data.map(item => ({ ...item, status: item.status || "pending" })) : [];
  } catch {
    return [];
  }
}

export function updateInquiryStatus(id: string, status: InquiryStatus): boolean {
  if (typeof window === "undefined") return false;
  try {
    const list = getInquiries();
    const idx = list.findIndex(x => x.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(list));
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to update inquiry status:", err);
    return false;
  }
}

export function deleteInquiry(id: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const list = getInquiries();
    const filtered = list.filter(x => x.id !== id);
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(filtered));
    const deleted = JSON.parse(localStorage.getItem(DELETED_INQUIRIES_KEY) || "[]") as string[];
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem(DELETED_INQUIRIES_KEY, JSON.stringify(deleted));
    }
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to delete inquiry:", err);
    return false;
  }
}

export function deleteInquiriesBulk(ids: string[]): boolean {
  if (typeof window === "undefined" || !ids.length) return false;
  try {
    const list = getInquiries();
    const idSet = new Set(ids);
    const filtered = list.filter(x => !idSet.has(x.id));
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(filtered));
    const deleted = JSON.parse(localStorage.getItem(DELETED_INQUIRIES_KEY) || "[]") as string[];
    ids.forEach(id => {
      if (!deleted.includes(id)) deleted.push(id);
    });
    localStorage.setItem(DELETED_INQUIRIES_KEY, JSON.stringify(deleted));
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to bulk delete inquiries:", err);
    return false;
  }
}

// ==========================================
// FEEDBACKS HELPER FUNCTIONS
// ==========================================
export function getFeedbacks(): FeedbackItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = JSON.parse(localStorage.getItem(FEEDBACKS_KEY) || "[]");
    return Array.isArray(data) ? data.map(item => ({ ...item, status: item.status || "pending" })) : [];
  } catch {
    return [];
  }
}

export function updateFeedbackStatus(id: string, status: InquiryStatus): boolean {
  if (typeof window === "undefined") return false;
  try {
    const list = getFeedbacks();
    const idx = list.findIndex(x => x.id === id);
    if (idx === -1) return false;
    list[idx].status = status;
    localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(list));
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to update feedback status:", err);
    return false;
  }
}

export function deleteFeedback(id: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const list = getFeedbacks();
    const filtered = list.filter(x => x.id !== id);
    localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(filtered));
    const deleted = JSON.parse(localStorage.getItem(DELETED_FEEDBACKS_KEY) || "[]") as string[];
    if (!deleted.includes(id)) {
      deleted.push(id);
      localStorage.setItem(DELETED_FEEDBACKS_KEY, JSON.stringify(deleted));
    }
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to delete feedback:", err);
    return false;
  }
}

export function deleteFeedbacksBulk(ids: string[]): boolean {
  if (typeof window === "undefined" || !ids.length) return false;
  try {
    const list = getFeedbacks();
    const idSet = new Set(ids);
    const filtered = list.filter(x => !idSet.has(x.id));
    localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(filtered));
    const deleted = JSON.parse(localStorage.getItem(DELETED_FEEDBACKS_KEY) || "[]") as string[];
    ids.forEach(id => {
      if (!deleted.includes(id)) deleted.push(id);
    });
    localStorage.setItem(DELETED_FEEDBACKS_KEY, JSON.stringify(deleted));
    notifyListeners();
    triggerBackgroundSync();
    return true;
  } catch (err) {
    console.error("Failed to bulk delete feedbacks:", err);
    return false;
  }
}


