import { encryptXOR, decryptXOR } from "./admin-auth";

export interface CompanySession {
  id: string;
  name: string;
  business?: string;
  category?: string;
  phone?: string;
  email: string;
  location?: string;
  status: string;
  uniqueId: string;
  companyAddress?: string;
  companyAddressLink?: string;
  godownAddress?: string;
  godownAddressLink?: string;
  whatsapp?: string;
  gstNumber?: string;
  establishYear?: string;
  description?: string;
  sectors?: string[];
  photos?: string[];
  website?: string;
  logo?: string;
  loginTime: number;
}

const COMPANY_SESSION_KEY = "dahej_company_session";
const COMPANY_SALT_KEY = "DahejSupport_Company_Portal_Auth_Key_2026_#$";

export function getCompanySession(): CompanySession | null {
  if (typeof window === "undefined") return null;
  try {
    const rawEnc = localStorage.getItem(COMPANY_SESSION_KEY);
    if (!rawEnc) return null;

    const decrypted = decryptXOR(rawEnc, COMPANY_SALT_KEY);
    if (!decrypted) return null;

    const session: CompanySession = JSON.parse(decrypted);

    // Session valid for 30 days
    const maxAge = 30 * 24 * 60 * 60 * 1000;
    if (Date.now() - session.loginTime > maxAge) {
      localStorage.removeItem(COMPANY_SESSION_KEY);
      return null;
    }

    return session;
  } catch (err) {
    console.error("Failed to parse company session:", err);
    return null;
  }
}

export function setCompanySession(session: CompanySession): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(session);
    const encrypted = encryptXOR(serialized, COMPANY_SALT_KEY);
    localStorage.setItem(COMPANY_SESSION_KEY, encrypted);

    // Notify listeners
    window.dispatchEvent(
      new CustomEvent("dahej-company-session-change", { detail: session })
    );
  } catch (err) {
    console.error("Failed to store company session:", err);
  }
}

export function clearCompanySession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(COMPANY_SESSION_KEY);
    window.dispatchEvent(
      new CustomEvent("dahej-company-session-change", { detail: null })
    );
  } catch (err) {
    console.error("Failed to clear company session:", err);
  }
}

export function isCompanyAuthenticated(): boolean {
  return getCompanySession() !== null;
}
