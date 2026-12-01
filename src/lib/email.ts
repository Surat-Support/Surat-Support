import { createServerFn } from "@tanstack/react-start";

// In-memory server store for OTPs (with timestamp expiry & max attempts)
type OtpRecord = {
  otp: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
};

const otpMemoryStore = new Map<string, OtpRecord>();

const DEFAULT_BREVO_KEY = "";
const DEFAULT_SENDER_EMAIL = "official@dahejsupport.com";
const DEFAULT_SENDER_NAME = "Surat Support";

const DEFAULT_BREVO_KEY_SECONDARY = "";
const DEFAULT_SENDER_EMAIL_SECONDARY = "jobs@dahejsupport.com";
const DEFAULT_SENDER_NAME_SECONDARY = "Surat Support (Job Desk)";

function isLegacyDahejDomain(value?: string): boolean {
  return (value || "").toLowerCase().includes("dahej");
}

function getPublicSiteUrl(): string {
  const candidate =
    typeof process !== "undefined"
      ? process.env?.SITE_URL || process.env?.PUBLIC_SITE_URL || ""
      : "";
  const trimmed = candidate.trim().replace(/\/+$/, "");
  return trimmed && !isLegacyDahejDomain(trimmed) ? trimmed : "";
}

function buildEmailContactRow(senderEmailDisplay: string, accentColor: string): string {
  const emailPart = !isLegacyDahejDomain(senderEmailDisplay)
    ? ` &bull; ✉️ Email: <a href="mailto:${senderEmailDisplay}" style="color:${accentColor}; font-weight:700; text-decoration:none;">${senderEmailDisplay}</a>`
    : ` &bull; ✉️ Reply directly to this email`;
  return `📞 Helpline / WhatsApp: <a href="tel:+919601574966" style="color:${accentColor}; font-weight:700; text-decoration:none;">+91 96015 74966</a>${emailPart}`;
}

function buildAutomatedFooterLine(senderEmailDisplay: string, label: string): string {
  return !isLegacyDahejDomain(senderEmailDisplay)
    ? `${label} from <strong>${senderEmailDisplay}</strong>.`
    : `${label} by <strong>Surat Support</strong>.`;
}

export type EmailAccountConfig = {
  accountName: string;
  apiKey: string;
  senderEmail: string;
  senderName: string;
  isConfigured: boolean;
};

// ========================================================
// 1. PRIMARY EMAIL CONFIGURATION (Account 1 - Main Website, OTPs, Registrations & Inquiries)
// ========================================================
export async function getPrimaryEmailConfig(): Promise<EmailAccountConfig> {
  let apiKey = typeof process !== "undefined" ? process.env?.BREVO_API_KEY : undefined;
  let senderEmail = typeof process !== "undefined" ? process.env?.BREVO_SENDER_EMAIL : undefined;
  let senderName = typeof process !== "undefined" ? process.env?.BREVO_SENDER_NAME : undefined;

  try {
    const { db } = await import("./db-server");
    const res = await db.query(
      `SELECT key, value FROM settings WHERE key IN ('brevo_api_key', 'brevo_sender_email', 'brevo_sender_name');`
    );
    for (const row of res.rows) {
      if (row.key === "brevo_api_key" && row.value?.trim()) {
        apiKey = row.value.trim();
      }
      if (row.key === "brevo_sender_email" && row.value?.trim()) {
        senderEmail = row.value.trim();
      }
      if (row.key === "brevo_sender_name" && row.value?.trim()) {
        senderName = row.value.trim();
      }
    }
  } catch (err) {
    // Fallback to environment variables
  }

  const finalKey = (apiKey && apiKey.trim()) ? apiKey.trim() : DEFAULT_BREVO_KEY;
  const finalEmail = (senderEmail && senderEmail.trim()) ? senderEmail.trim() : DEFAULT_SENDER_EMAIL;
  const finalName = (senderName && senderName.trim()) ? senderName.trim() : DEFAULT_SENDER_NAME;

  return {
    accountName: "Primary Account (Account 1 - Main Website)",
    apiKey: finalKey,
    senderEmail: finalEmail,
    senderName: finalName,
    isConfigured: Boolean(finalKey && finalEmail),
  };
}

// ========================================================
// 2. SECONDARY EMAIL CONFIGURATION (Account 2 - Dedicated Custom Workflows & Extra Processes)
// ========================================================
export async function getSecondaryEmailConfig(): Promise<EmailAccountConfig> {
  let apiKey = typeof process !== "undefined" ? process.env?.BREVO_API_KEY_SECONDARY : undefined;
  let senderEmail = typeof process !== "undefined" ? process.env?.BREVO_SENDER_EMAIL_SECONDARY : undefined;
  let senderName = typeof process !== "undefined" ? process.env?.BREVO_SENDER_NAME_SECONDARY : undefined;

  try {
    const { db } = await import("./db-server");
    const res = await db.query(
      `SELECT key, value FROM settings WHERE key IN ('brevo_api_key_secondary', 'brevo_sender_email_secondary', 'brevo_sender_name_secondary');`
    );
    for (const row of res.rows) {
      if (row.key === "brevo_api_key_secondary" && row.value?.trim()) {
        apiKey = row.value.trim();
      }
      if (row.key === "brevo_sender_email_secondary" && row.value?.trim()) {
        senderEmail = row.value.trim();
      }
      if (row.key === "brevo_sender_name_secondary" && row.value?.trim()) {
        senderName = row.value.trim();
      }
    }
  } catch (err) {
    // Fallback to environment variables
  }

  const finalKey = (apiKey && apiKey.trim()) ? apiKey.trim() : DEFAULT_BREVO_KEY_SECONDARY;
  const finalEmail = (senderEmail && senderEmail.trim()) ? senderEmail.trim() : DEFAULT_SENDER_EMAIL_SECONDARY;
  const finalName = (senderName && senderName.trim()) ? senderName.trim() : DEFAULT_SENDER_NAME_SECONDARY;

  return {
    accountName: "Secondary Account (Account 2 - Custom Workflows)",
    apiKey: finalKey,
    senderEmail: finalEmail,
    senderName: finalName,
    isConfigured: Boolean(finalKey && finalEmail),
  };
}

// ========================================================
// INTERNAL HELPER: DISPATCH VIA BREVO REST API
// ========================================================
async function sendViaBrevoApi(account: EmailAccountConfig, params: {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}) {
  if (!account.apiKey || !account.senderEmail) {
    return { 
      success: false, 
      error: `${account.accountName} is not configured on server (Missing API Key or Sender Email).` 
    };
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": account.apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: account.senderName,
          email: account.senderEmail,
        },
        to: [
          {
            email: params.toEmail.trim().toLowerCase(),
            name: params.toName || params.toEmail.split("@")[0],
          },
        ],
        subject: params.subject,
        htmlContent: params.htmlContent,
      }),
    });

    const resData = await response.json().catch(() => ({}));

    if (!response.ok) {
      console.error(`Brevo API error [${account.accountName}]:`, resData);
      const errMsg = resData.message || resData.error || `Brevo request failed with status ${response.status}`;
      return { success: false, error: errMsg };
    }

    return { success: true, messageId: resData.messageId || "sent" };
  } catch (error: any) {
    console.error(`Brevo mail error [${account.accountName}]:`, error);
    return { success: false, error: error.message || "Failed to communicate with Brevo service." };
  }
}

// Primary Mail Dispatcher (Strictly for Main Website, OTPs, Registrations & Inquiries)
async function sendBrevoMail(params: {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}) {
  const primaryConfig = await getPrimaryEmailConfig();
  return sendViaBrevoApi(primaryConfig, params);
}

// Secondary Mail Dispatcher (Strictly for Dedicated Custom Workflows & Extra Processes)
export async function sendSecondaryWorkflowMail(params: {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}) {
  const secondaryConfig = await getSecondaryEmailConfig();
  return sendViaBrevoApi(secondaryConfig, params);
}

// ==========================================
// 1. SERVER FUNCTION: SEND OTP TO EMAIL (Uses Account 1)
// ==========================================
export const sendRegistrationOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; businessName?: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    
    // Email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailKey)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const now = Date.now();
    const existing = otpMemoryStore.get(emailKey);

    // Rate limiting: prevent spamming resend within 30 seconds
    if (existing && now - existing.lastSentAt < 30 * 1000) {
      const waitSec = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
      return { success: false, error: `Please wait ${waitSec}s before requesting a new OTP.` };
    }

    // Generate secure 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in memory (expires in 10 minutes)
    otpMemoryStore.set(emailKey, {
      otp: generatedOtp,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
      attempts: 0,
    });

    const primaryConfig = await getPrimaryEmailConfig();
    const senderEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;

    // Branded HTML Email Template matching Website Theme
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verification Code — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px; background-color:#ffffff; border-radius:16px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 10px 25px -5px rgba(0, 0, 0, 0.05);">
            
            <!-- Brand Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #ea580c;">
                <div style="font-size:24px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#f97316;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Surat Industrial Business Network
                </div>
              </td>
            </tr>

            <!-- Main Content Body -->
            <tr>
              <td style="padding:36px 32px 24px 32px;">
                <div style="display:inline-block; background-color:#ffedd5; color:#c2410c; font-size:11px; font-weight:800; padding:4px 10px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:16px;">
                  Email Verification
                </div>
                
                <h1 style="font-size:20px; font-weight:800; color:#0f172a; margin:0 0 12px 0;">
                  Verify Your Business Email
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.6;">
                  Hello, thank you for registering with <strong>Surat Support</strong>. Please use the following 6-digit One-Time Password (OTP) to verify your email address <strong>${emailKey}</strong> for <strong>${payload.businessName || "your business"}</strong>.
                </p>

                <!-- OTP Code Display Card -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0;">
                  <tr>
                    <td align="center" style="background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%); border:2px dashed #f97316; border-radius:12px; padding:24px 16px;">
                      <div style="font-size:11px; font-weight:700; color:#c2410c; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:8px;">
                        Your One-Time Password (OTP)
                      </div>
                      <div style="font-size:36px; font-weight:900; letter-spacing:10px; color:#ea580c; font-family:Courier, monospace;">
                        ${generatedOtp}
                      </div>
                      <div style="font-size:12px; color:#9a3412; font-weight:600; margin-top:8px;">
                        ⏳ Valid for 10 minutes only
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="font-size:13px; color:#64748b; margin:0 0 16px 0; line-height:1.5;">
                  <strong>Note:</strong> If you did not request this code, please ignore this email. Do not share this OTP with anyone for your security.
                </p>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Verification Team</strong>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                Surat Support &bull; Surat Industrial Directory & Portal<br>
                ${buildAutomatedFooterLine(senderEmailDisplay, "This is an automated security verification message sent")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    const result = await sendBrevoMail({
      toEmail: emailKey,
      toName: payload.businessName || "Business Owner",
      subject: `Your Verification Code is ${generatedOtp} — Surat Support`,
      htmlContent: html,
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, message: "OTP sent successfully to your email." };
  });

// ==========================================
// 2. SERVER FUNCTION: VERIFY OTP
// ==========================================
export const verifyRegistrationOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; otp: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    const enteredOtp = payload.otp.trim();

    const record = otpMemoryStore.get(emailKey);

    if (!record) {
      return { success: false, error: "No OTP found for this email. Please request a new OTP." };
    }

    if (Date.now() > record.expiresAt) {
      otpMemoryStore.delete(emailKey);
      return { success: false, error: "OTP has expired. Please request a new one." };
    }

    if (record.attempts >= 5) {
      otpMemoryStore.delete(emailKey);
      return { success: false, error: "Too many incorrect attempts. Please request a new OTP." };
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      return { success: false, error: "Invalid OTP code. Please check and try again." };
    }

    // OTP is valid! Remove from store to prevent reuse
    otpMemoryStore.delete(emailKey);
    return { success: true, message: "Email verified successfully!" };
  });

// ==========================================
// 2A. SERVER FUNCTION: SEND ADMIN LOGIN OTP (Strictly Uses Account 1 / Primary API for dahejsupport@gmail.com)
// ==========================================
const ADMIN_AUTHORIZED_EMAIL = "dahejsupport@gmail.com";
const adminOtpStore = new Map<string, OtpRecord>();

export const sendAdminLoginOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = (payload.email || "").trim().toLowerCase();

    // STRICT VALIDATION: Only info@dahejsupport.com is allowed
    if (emailKey !== ADMIN_AUTHORIZED_EMAIL) {
      return {
        success: false,
        error: "Invalid email address or unauthorized account.",
      };
    }

    const now = Date.now();
    const existing = adminOtpStore.get(emailKey);

    // Rate limiting: 30 seconds cooldown between requests
    if (existing && now - existing.lastSentAt < 30 * 1000) {
      const waitSec = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
      return { success: false, error: `Please wait ${waitSec}s before requesting a new OTP.` };
    }

    // Generate cryptographically sound 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in admin OTP memory store (valid for 10 minutes)
    adminOtpStore.set(emailKey, {
      otp: generatedOtp,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
      attempts: 0,
    });

    const primaryConfig = await getPrimaryEmailConfig();
    const senderEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Admin Login OTP — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#0b1329; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#f8fafc; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:540px; background-color:#131c38; border-radius:18px; border:1px solid #283764; overflow:hidden; box-shadow:0 20px 35px -10px rgba(0, 0, 0, 0.6);">
            
            <!-- Brand Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #090e1f 0%, #172346 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #f97316;">
                <div style="font-size:24px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#f97316;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:700; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:5px;">
                  🔒 Administrator Portal Access
                </div>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:36px 32px 28px 32px; color:#f8fafc;">
                <div style="display:inline-block; background-color:rgba(249, 115, 22, 0.15); color:#fb923c; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:1px; margin-bottom:16px; border:1px solid rgba(249, 115, 22, 0.3);">
                  Security Login Verification
                </div>
                
                <h1 style="font-size:21px; font-weight:800; color:#ffffff; margin:0 0 12px 0;">
                  Admin Portal Sign-In Code
                </h1>

                <p style="font-size:14px; color:#cbd5e1; margin:0 0 20px 0; line-height:1.6;">
                  An administrator sign-in request was initiated for <strong>${emailKey}</strong>. Use the secure 6-digit One-Time Password (OTP) below to authenticate:
                </p>

                <!-- OTP Display Card -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0;">
                  <tr>
                    <td align="center" style="background: linear-gradient(180deg, #090e1f 0%, #0f1a38 100%); border:2px dashed #f97316; border-radius:14px; padding:24px 16px;">
                      <div style="font-size:11px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:2px; margin-bottom:8px;">
                        Your Login OTP
                      </div>
                      <div style="font-size:38px; font-weight:900; letter-spacing:12px; color:#f97316; font-family:'Courier New', Courier, monospace;">
                        ${generatedOtp}
                      </div>
                      <div style="font-size:12px; color:#fb923c; font-weight:600; margin-top:10px;">
                        ⏳ Valid for 10 minutes only
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="font-size:13px; color:#94a3b8; margin:0 0 16px 0; line-height:1.5;">
                  ⚠️ <strong>Security Notice:</strong> Never share this OTP with anyone. Surat Support staff will never ask for your code. If you did not request this login, please ensure your email account is secure.
                </p>

                <div style="border-top:1px solid #283764; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#94a3b8; margin:0;">
                    Surat Support Security Gateway<br>
                    <span style="font-size:11px; color:#64748b;">Primary Brevo API Gateway &bull; ${isLegacyDahejDomain(senderEmailDisplay) ? "Surat Support" : senderEmailDisplay}</span>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#090e1f; padding:18px 24px; text-align:center; border-top:1px solid #283764; font-size:11px; color:#64748b; line-height:1.5;">
                Surat Support &bull; Surat Industrial Directory Portal<br>
                Automated security verification dispatch.
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    const result = await sendBrevoMail({
      toEmail: emailKey,
      toName: "Surat Support Admin",
      subject: `Admin Login OTP: ${generatedOtp} — Surat Support`,
      htmlContent: html,
    });

    if (!result.success) {
      return { success: false, error: result.error || "Failed to send OTP via Primary Email API." };
    }

    return { success: true, message: `OTP successfully sent to ${ADMIN_AUTHORIZED_EMAIL}.` };
  });

// ==========================================
// 2B. SERVER FUNCTION: VERIFY ADMIN LOGIN OTP
// ==========================================
export const verifyAdminLoginOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; otp: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = (payload.email || "").trim().toLowerCase();
    const enteredOtp = (payload.otp || "").trim();

    if (emailKey !== ADMIN_AUTHORIZED_EMAIL) {
      return {
        success: false,
        error: "Invalid email address or unauthorized account.",
      };
    }

    const record = adminOtpStore.get(emailKey);

    if (!record) {
      return {
        success: false,
        error: "No active OTP request found for this email. Please click 'Send OTP' first.",
      };
    }

    if (Date.now() > record.expiresAt) {
      adminOtpStore.delete(emailKey);
      return { success: false, error: "OTP has expired. Please request a new OTP." };
    }

    if (record.attempts >= 5) {
      adminOtpStore.delete(emailKey);
      return { success: false, error: "Too many failed attempts. Please request a new OTP." };
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      return {
        success: false,
        error: "Invalid OTP code. Please enter the correct 6-digit code sent to your email.",
      };
    }

    // OTP verified successfully!
    adminOtpStore.delete(emailKey);
    return { success: true, email: emailKey, message: "Authentication successful!" };
  });

// ==========================================
// 2C. SERVER FUNCTION: SEND COMPANY LOGIN OTP
// ==========================================
type CompanyOtpRecord = {
  otp: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
  companyId: string;
  supportId: string;
  companyName: string;
  email: string;
};

const companyOtpStore = new Map<string, CompanyOtpRecord>();

export const sendCompanyLoginOtp = createServerFn({ method: "POST" })
  .validator((data: { supportId: string; email: string }) => data)
  .handler(async ({ data: payload }) => {
    const rawSupportId = (payload?.supportId || "").trim();
    // Normalize Support ID: strip all spaces, replace '-' with '/'
    const cleanSupportId = rawSupportId.toUpperCase().replace(/\s+/g, "").replace(/-/g, "/");
    const emailKey = (payload?.email || "").trim().toLowerCase();

    if (!cleanSupportId) {
      return { success: false, error: "Please enter your Company Support ID (e.g., DS/08/455)." };
    }

    if (!emailKey || !emailKey.includes("@")) {
      return { success: false, error: "Please enter a valid registered company email address." };
    }

    try {
      const { db } = await import("./db-server");

      // Variants to search: with DS/ prefix and without DS/ prefix
      const withPrefix = cleanSupportId.startsWith("DS/")
        ? cleanSupportId
        : `DS/${cleanSupportId.replace(/^DS/i, "").replace(/^\/+/, "")}`;
      const withoutPrefix = cleanSupportId.replace(/^DS\//i, "");

      // 1. Query company by Support ID
      const res = await db.query(
        `SELECT id, name, business, category, phone, email, location, status, unique_id, company_address, whatsapp
         FROM businesses 
         WHERE UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $1
            OR UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $2
         LIMIT 1;`,
        [withPrefix, withoutPrefix]
      );

      const company = res.rows[0];

      if (!company) {
        return {
          success: false,
          error: `Support ID "${rawSupportId}" was not found in Surat Support records. Please verify your Support ID (e.g. DS/08/455) or check your approval email.`,
        };
      }

      const companyDisplayName = (company.business || company.name || "Approved Business").trim();

      // 2. Validate Company Status (Must be Approved)
      const currentStatus = (company.status || "").toLowerCase().trim();
      if (currentStatus === "deleted" || currentStatus === "rejected") {
        return {
          success: false,
          error: `Company account for "${companyDisplayName}" is currently "${company.status}". Only active approved companies can log in.`,
        };
      }

      const isApproved = currentStatus === "approved" || Boolean(company.unique_id);
      if (!isApproved) {
        return {
          success: false,
          error: `Company "${companyDisplayName}" registration is currently "${company.status}". Only approved companies can log in.`,
        };
      }

      const primaryConfig = await getPrimaryEmailConfig();
      const contactEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;

      // 3. Validate Matching Registered Email
      const registeredEmail = (company.email || "").trim().toLowerCase();
      if (!registeredEmail) {
        return {
          success: false,
          error: `No email address is linked with "${companyDisplayName}". Please contact Surat Support${!isLegacyDahejDomain(contactEmailDisplay) ? ` at ${contactEmailDisplay}` : ""}.`,
        };
      }

      if (registeredEmail !== emailKey) {
        return {
          success: false,
          error: `The email address you entered does not match the registered email for Support ID "${company.unique_id}". Please enter the official registered email for ${companyDisplayName}.`,
        };
      }

      // 4. Rate Limiting Check (30 seconds cooldown)
      const storeKey = `${company.id}_${emailKey}`;
      const now = Date.now();
      const existing = companyOtpStore.get(storeKey);

      if (existing && now - existing.lastSentAt < 30 * 1000) {
        const waitSec = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
        return {
          success: false,
          error: `Please wait ${waitSec}s before requesting a new OTP code.`,
        };
      }

      // 5. Generate secure 6-digit OTP
      const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

      // Store in memory (valid for 10 minutes, max 5 attempts)
      companyOtpStore.set(storeKey, {
        otp: generatedOtp,
        expiresAt: now + 10 * 60 * 1000,
        lastSentAt: now,
        attempts: 0,
        companyId: company.id,
        supportId: company.unique_id,
        companyName: company.name,
        email: registeredEmail,
      });

      // 6. Send Branded Email via Brevo
      const html = `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Company Portal Login OTP — Surat Support</title>
          </head>
          <body style="margin:0; padding:24px 12px; background-color:#0b1329; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#f8fafc; line-height:1.6;">
            <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px; background-color:#131c38; border-radius:18px; border:1px solid #283764; overflow:hidden; box-shadow:0 20px 35px -10px rgba(0, 0, 0, 0.6);">
              
              <!-- Brand Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #090e1f 0%, #172346 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #f97316;">
                  <div style="font-size:24px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                    SURAT <span style="color:#f97316;">SUPPORT</span>
                  </div>
                  <div style="font-size:11px; font-weight:700; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:5px;">
                    🏢 Verified Company Self-Service Portal
                  </div>
                </td>
              </tr>

              <!-- Main Content -->
              <tr>
                <td style="padding:36px 32px 28px 32px; color:#f8fafc;">
                  <div style="display:inline-block; background-color:rgba(249, 115, 22, 0.15); color:#fb923c; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:1px; margin-bottom:16px; border:1px solid rgba(249, 115, 22, 0.3);">
                    Security Login Verification
                  </div>
                  
                  <h1 style="font-size:22px; font-weight:800; color:#ffffff; margin:0 0 12px 0;">
                    Company Portal Sign-In Code
                  </h1>

                  <p style="font-size:14px; color:#94a3b8; margin:0 0 20px 0; line-height:1.6;">
                    Hello <strong style="color:#f8fafc;">${company.name}</strong>, a sign-in attempt was initiated for your company account on the Surat Support business portal.
                  </p>

                  <!-- Company Details Box -->
                  <div style="background-color:rgba(15, 23, 42, 0.6); border:1px solid #1e293b; border-radius:12px; padding:14px 18px; margin-bottom:24px;">
                    <div style="font-size:12px; color:#94a3b8; margin-bottom:4px;">
                      <strong style="color:#e2e8f0;">Company:</strong> ${company.name}
                    </div>
                    <div style="font-size:12px; color:#94a3b8; margin-bottom:4px;">
                      <strong style="color:#e2e8f0;">Support ID:</strong> <span style="color:#38bdf8; font-weight:700;">${company.unique_id}</span>
                    </div>
                    <div style="font-size:12px; color:#94a3b8;">
                      <strong style="color:#e2e8f0;">Registered Email:</strong> ${registeredEmail}
                    </div>
                  </div>

                  <!-- OTP Display Box -->
                  <div style="background: linear-gradient(180deg, #1e293b 0%, #0f172a 100%); border:2px dashed #f97316; border-radius:14px; padding:24px; text-align:center; margin-bottom:24px;">
                    <span style="font-size:12px; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:1.5px; display:block; margin-bottom:8px;">
                      Your One-Time Password (OTP)
                    </span>
                    <span style="font-family:'Courier New', Courier, monospace; font-size:36px; font-weight:900; letter-spacing:8px; color:#fb923c; display:inline-block; text-shadow:0 0 20px rgba(249, 115, 22, 0.4);">
                      ${generatedOtp}
                    </span>
                    <span style="font-size:12px; color:#64748b; display:block; margin-top:8px;">
                      ⏱️ Valid for 10 minutes only
                    </span>
                  </div>

                  <!-- Security Advisory -->
                  <div style="background-color:rgba(239, 68, 68, 0.1); border-left:4px solid #ef4444; border-radius:4px; padding:12px 16px; margin-bottom:24px;">
                    <p style="font-size:12px; color:#fca5a5; margin:0; line-height:1.5;">
                      <strong>Security Note:</strong> Never share this OTP with anyone. Surat Support staff will never ask for your verification code.
                    </p>
                  </div>

                  <p style="font-size:12px; color:#64748b; margin:0; line-height:1.6;">
                    If you did not request this login code, you can safely ignore this email${!isLegacyDahejDomain(contactEmailDisplay) ? ` or write to <a href="mailto:${contactEmailDisplay}" style="color:#f97316; text-decoration:none;">${contactEmailDisplay}</a>` : ` or contact Surat Support Helpline at <a href="tel:+919601574966" style="color:#f97316; text-decoration:none;">+91 96015 74966</a>`}.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background-color:#090e1f; padding:20px 24px; text-align:center; border-top:1px solid #1e293b;">
                  <div style="font-size:11px; color:#64748b; font-weight:600;">
                    © ${new Date().getFullYear()} Surat Support • Industrial Business Network • Dahej GIDC, Bharuch, Gujarat 392130
                  </div>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

      const mailRes = await sendBrevoMail({
        toEmail: registeredEmail,
        toName: companyDisplayName,
        subject: `[Surat Support] Company Login OTP: ${generatedOtp} (${companyDisplayName})`,
        htmlContent: html,
      });

      if (!mailRes.success) {
        console.error("Failed to send company login OTP via Brevo:", mailRes.error);
        return {
          success: false,
          error: "Unable to deliver OTP email right now. Please try again or contact support.",
        };
      }

      return {
        success: true,
        companyName: companyDisplayName,
        supportId: company.unique_id,
        email: registeredEmail,
        message: `OTP sent successfully to ${registeredEmail}.`,
      };
    } catch (err: any) {
      console.error("sendCompanyLoginOtp error:", err);
      return {
        success: false,
        error: err?.message || "An unexpected error occurred while processing your request.",
      };
    }
  });

// ==========================================
// 2D. SERVER FUNCTION: VERIFY COMPANY LOGIN OTP
// ==========================================
export const verifyCompanyLoginOtp = createServerFn({ method: "POST" })
  .validator((data: { supportId: string; email: string; otp: string }) => data)
  .handler(async ({ data: payload }) => {
    const rawSupportId = (payload?.supportId || "").trim();
    const cleanSupportId = rawSupportId.toUpperCase().replace(/\s+/g, "").replace(/-/g, "/");
    const emailKey = (payload?.email || "").trim().toLowerCase();
    const enteredOtp = (payload?.otp || "").trim();

    if (!cleanSupportId || !emailKey || !enteredOtp) {
      return { success: false, error: "Support ID, Email ID, and OTP are required." };
    }

    try {
      const { db } = await import("./db-server");

      const withPrefix = cleanSupportId.startsWith("DS/")
        ? cleanSupportId
        : `DS/${cleanSupportId.replace(/^DS/i, "").replace(/^\/+/, "")}`;
      const withoutPrefix = cleanSupportId.replace(/^DS\//i, "");

      // 1. Fetch company record
      const res = await db.query(
        `SELECT id, name, business, category, phone, email, location, status, unique_id, company_address, company_address_link, godown_address, godown_address_link, whatsapp, gst_number, establish_year, description, sectors, photos, website, logo
         FROM businesses 
         WHERE UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $1
            OR UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $2
         LIMIT 1;`,
        [withPrefix, withoutPrefix]
      );

      const company = res.rows[0];

      if (!company) {
        return { success: false, error: "Company record not found." };
      }

      const storeKey = `${company.id}_${emailKey}`;
      const record = companyOtpStore.get(storeKey);

      if (!record) {
        return {
          success: false,
          error: "No active OTP request found for this company. Please request a new OTP.",
        };
      }

      if (Date.now() > record.expiresAt) {
        companyOtpStore.delete(storeKey);
        return { success: false, error: "OTP code has expired. Please request a new OTP." };
      }

      if (record.attempts >= 5) {
        companyOtpStore.delete(storeKey);
        return { success: false, error: "Too many failed attempts. Please request a new OTP." };
      }

      if (record.otp !== enteredOtp) {
        record.attempts += 1;
        return {
          success: false,
          error: "Invalid OTP code. Please enter the correct 6-digit code sent to your email.",
        };
      }

      // Successful verification! Clean up store
      companyOtpStore.delete(storeKey);

      const companyDisplayName = (company.business || company.name || "Approved Business").trim();

      let parsedSectors: string[] = [];
      if (Array.isArray(company.sectors)) {
        parsedSectors = company.sectors;
      } else if (typeof company.sectors === "string") {
        try {
          parsedSectors = JSON.parse(company.sectors);
        } catch {
          parsedSectors = [];
        }
      }

      let parsedPhotos: string[] = [];
      if (Array.isArray(company.photos)) {
        parsedPhotos = company.photos;
      } else if (typeof company.photos === "string") {
        try {
          parsedPhotos = JSON.parse(company.photos);
        } catch {
          parsedPhotos = [];
        }
      }

      return {
        success: true,
        message: "Company authentication successful!",
        company: {
          id: company.id,
          name: company.name || "",
          business: company.business?.trim() || companyDisplayName,
          category: company.category || "Industrial Business",
          phone: company.phone || "",
          email: company.email?.trim() || emailKey,
          location: company.location || "",
          status: company.status || "approved",
          uniqueId: company.unique_id,
          companyAddress: company.company_address || company.location || "",
          companyAddressLink: company.company_address_link || "",
          godownAddress: company.godown_address || "",
          godownAddressLink: company.godown_address_link || "",
          whatsapp: company.whatsapp || "",
          gstNumber: company.gst_number || "",
          establishYear: company.establish_year || "",
          description: company.description || "",
          sectors: parsedSectors,
          photos: parsedPhotos,
          website: company.website || "",
          logo: company.logo || "",
          loginTime: Date.now(),
        },
      };
    } catch (err: any) {
      console.error("verifyCompanyLoginOtp error:", err);
      return {
        success: false,
        error: err?.message || "An error occurred while verifying OTP.",
      };
    }
  });

// ==========================================
// 3. SERVER FUNCTION: SEND REGISTRATION CONFIRMATION (Uses Account 1)
// ==========================================
export const sendRegistrationEmail = createServerFn({ method: "POST" })
  .validator((data: {
    email: string;
    businessName: string;
    ownerName: string;
    uniqueId?: string;
    sectors?: string[];
    establishYear?: string;
    phone?: string;
    whatsapp?: string;
    gstNumber?: string;
    aadharNumber?: string;
    companyAddress?: string;
    godownAddress?: string;
    description?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const primaryConfig = await getPrimaryEmailConfig();
    const senderEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;
    const appId = payload.uniqueId || `DS-${Math.floor(100000 + Math.random() * 900000)}`;
    const sectorsText = Array.isArray(payload.sectors) && payload.sectors.length > 0 
      ? payload.sectors.join(", ") 
      : "General Industrial Services";

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Registration Received — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px; background-color:#ffffff; border-radius:18px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 12px 30px -5px rgba(0, 0, 0, 0.08);">
            
            <!-- Brand Header Banner -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding:34px 24px; text-align:center; border-bottom:4px solid #ea580c;">
                <div style="font-size:26px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#f97316;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Surat Industrial Business Network &bull; Dahej GIDC, Bharuch, Gujarat 392130
                </div>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                
                <!-- Status Badge -->
                <div style="display:inline-block; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:14px; border:1px solid #bbf7d0;">
                  ✓ Application Received Successfully
                </div>

                <h1 style="font-size:22px; font-weight:900; color:#0f172a; margin:0 0 10px 0;">
                  Hello ${payload.ownerName},
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 22px 0; line-height:1.6;">
                  Thank you for submitting your company registration on <strong>Surat Support</strong>. Your business application for <strong>${payload.businessName}</strong> has been received and logged into our administrative verification queue.
                </p>

                <!-- 48-HOUR VERIFICATION NOTICE CARD (IMPORTANT) -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:20px 0; background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%); border:2px solid #fdba74; border-radius:14px; overflow:hidden;">
                  <tr>
                    <td style="padding:20px 22px;">
                      <div style="display:flex; align-items:center; margin-bottom:8px;">
                        <span style="font-size:16px; margin-right:8px;">📞</span>
                        <strong style="font-size:14px; color:#9a3412; text-transform:uppercase; letter-spacing:0.5px;">
                          Verification Call within 24 to 48 Hours
                        </strong>
                      </div>
                      <p style="font-size:13px; color:#7c2d12; margin:0; line-height:1.6;">
                        Our executive verification team will contact you on your registered phone number (<strong>${payload.phone || "provided contact number"}</strong>) within <strong>24–48 business hours</strong> to verify your industrial credentials (Aadhar/GST & business location).
                      </p>
                      <p style="font-size:13px; color:#9a3412; font-weight:700; margin:10px 0 0 0;">
                        🚀 Once verified and approved on the call, your company profile will immediately go <u>LIVE on the official Surat Support Directory</u>!
                      </p>
                    </td>
                  </tr>
                </table>

                <!-- 3-STEP PROCESS TIMELINE -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0 28px 0; background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px;">
                  <tr>
                    <td width="33%" align="center" style="font-size:11px; color:#15803d; font-weight:700; padding:6px;">
                      <div style="background:#dcfce7; width:28px; height:28px; border-radius:50%; line-height:28px; margin:0 auto 6px auto; font-size:13px; border:1px solid #86efac;">✓</div>
                      1. Form Submitted
                    </td>
                    <td width="33%" align="center" style="font-size:11px; color:#ea580c; font-weight:800; padding:6px; border-left:1px solid #e2e8f0; border-right:1px solid #e2e8f0;">
                      <div style="background:#ffedd5; width:28px; height:28px; border-radius:50%; line-height:28px; margin:0 auto 6px auto; font-size:13px; border:1px solid #fdba74;">⏳</div>
                      2. Verification Call<br><span style="font-size:10px; color:#c2410c;">(In 48 Hours)</span>
                    </td>
                    <td width="33%" align="center" style="font-size:11px; color:#64748b; font-weight:600; padding:6px;">
                      <div style="background:#e2e8f0; width:28px; height:28px; border-radius:50%; line-height:28px; margin:0 auto 6px auto; font-size:13px;">🚀</div>
                      3. Directory Live
                    </td>
                  </tr>
                </table>

                <!-- SUBMITTED BUSINESS DETAILS SUMMARY TABLE -->
                <h3 style="font-size:14px; font-weight:800; color:#0f172a; margin:0 0 12px 0; text-transform:uppercase; letter-spacing:0.5px;">
                  Submitted Business Details for Verification:
                </h3>

                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; font-size:13px;">
                  <tr style="background-color:#f8fafc; border-bottom:1px solid #e2e8f0;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; width:38%; border-bottom:1px solid #e2e8f0;">Application Reference ID:</td>
                    <td style="padding:10px 16px; color:#ea580c; font-weight:800; font-family:Courier, monospace; border-bottom:1px solid #e2e8f0;">${appId}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Company / Vendor Name:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.businessName}</td>
                  </tr>
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Owner / Contact Person:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.ownerName}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Sectors / Category:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${sectorsText}</td>
                  </tr>
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Establishment Year:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.establishYear || "N/A"}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Phone Number:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.phone || "N/A"}</td>
                  </tr>
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">WhatsApp Number:</td>
                    <td style="padding:10px 16px; color:#15803d; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.whatsapp || "N/A"}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Verified Email Address:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.email}</td>
                  </tr>
                  ${payload.gstNumber ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">GST Number:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-family:Courier, monospace; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.gstNumber}</td>
                  </tr>` : ''}
                  ${payload.aadharNumber ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Aadhar Card ID:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-family:Courier, monospace; border-bottom:1px solid #f1f5f9;">${payload.aadharNumber}</td>
                  </tr>` : ''}
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Company Address:</td>
                    <td style="padding:10px 16px; color:#0f172a; border-bottom:1px solid #f1f5f9;">${payload.companyAddress || "N/A"}</td>
                  </tr>
                  ${payload.godownAddress ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Godown / Yard Address:</td>
                    <td style="padding:10px 16px; color:#0f172a; border-bottom:1px solid #f1f5f9;">${payload.godownAddress}</td>
                  </tr>` : ''}
                  ${payload.description ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; vertical-align:top;">Business Scope / Products:</td>
                    <td style="padding:10px 16px; color:#334155; line-height:1.5;">${payload.description}</td>
                  </tr>` : ''}
                </table>

                <!-- SUPPORT & CONTACT BOX -->
                <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:18px 20px; margin-top:28px;">
                  <h4 style="font-size:13px; font-weight:800; color:#0f172a; margin:0 0 6px 0;">
                    Have questions or want to update any details?
                  </h4>
                  <p style="font-size:12px; color:#64748b; margin:0 0 10px 0;">
                    Reach out to our Surat Support admin helpline or reply to this email:
                  </p>
                  <div style="font-size:12px; color:#334155;">
                    ${buildEmailContactRow(senderEmailDisplay, "#ea580c")}
                  </div>
                </div>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Verification & Directory Team</strong>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                &copy; ${new Date().getFullYear()} Surat Support &bull; Surat Industrial Directory Portal<br>
                Dahej GIDC, Bharuch, Gujarat 392130 &bull; ${buildAutomatedFooterLine(senderEmailDisplay, "Sent automatically")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    return sendBrevoMail({
      toEmail: payload.email,
      toName: payload.ownerName,
      subject: `Registration Application Received: ${payload.businessName} — Surat Support`,
      htmlContent: html,
    });
  });

// ==========================================
// 4. SERVER FUNCTION: SEND REGISTRATION APPROVAL EMAIL (Uses Account 1)
// ==========================================
export const sendApprovalEmail = createServerFn({ method: "POST" })
  .validator((data: {
    email: string;
    businessName: string;
    ownerName: string;
    uniqueId: string;
    approvalDate?: string;
    category?: string;
    phone?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const primaryConfig = await getPrimaryEmailConfig();
    const senderEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;
    const publicSiteUrl = getPublicSiteUrl();
    const formattedDate = payload.approvalDate || new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
    const authId = payload.uniqueId || "DS/AUTH/VERIFIED";

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Company Registration Approved — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px; background-color:#ffffff; border-radius:18px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 12px 30px -5px rgba(0, 0, 0, 0.08);">
            
            <!-- Brand Header Banner -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding:34px 24px; text-align:center; border-bottom:4px solid #16a34a;">
                <div style="font-size:26px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#f97316;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Surat Industrial Business Network &bull; Official Approval Notice
                </div>
              </td>
            </tr>

            <!-- Main Body Content -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                
                <!-- Status Badge -->
                <div style="display:inline-block; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:6px 14px; border-radius:9999px; text-transform:uppercase; letter-spacing:0.8px; margin-bottom:16px; border:1px solid #86efac;">
                  ✓ Registration Successfully Approved &amp; Live
                </div>

                <h1 style="font-size:22px; font-weight:900; color:#0f172a; margin:0 0 14px 0;">
                  Dear ${payload.ownerName},
                </h1>

                <p style="font-size:14px; color:#334155; margin:0 0 16px 0; line-height:1.65;">
                  We are pleased to inform you that the registration of <strong>${payload.businessName}</strong> has been successfully reviewed and approved.
                </p>

                <p style="font-size:14px; color:#334155; margin:0 0 24px 0; line-height:1.65;">
                  Your company has now been officially registered on ${publicSiteUrl ? `<a href="${publicSiteUrl}" style="color:#ea580c; font-weight:700; text-decoration:none;">Surat Support</a>` : `<strong>Surat Support</strong>`} and is a part of our Surat industrial business network.
                </p>

                <!-- REGISTRATION DETAILS CARD -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:22px 0 26px 0; background-color:#f8fafc; border:1.5px solid #cbd5e1; border-radius:14px; overflow:hidden;">
                  <tr>
                    <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding:12px 20px; color:#ffffff; font-size:12px; font-weight:800; text-transform:uppercase; letter-spacing:1px;">
                      Official Registration Details
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:0;">
                      <table border="0" cellpadding="0" cellspacing="0" width="100%" style="font-size:13px;">
                        <tr>
                          <td style="padding:12px 18px; color:#64748b; font-weight:600; width:42%; border-bottom:1px solid #e2e8f0;">Company Name:</td>
                          <td style="padding:12px 18px; color:#0f172a; font-weight:800; border-bottom:1px solid #e2e8f0;">${payload.businessName}</td>
                        </tr>
                        <tr style="background-color:#ffffff;">
                          <td style="padding:12px 18px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Authentication ID:</td>
                          <td style="padding:12px 18px; border-bottom:1px solid #e2e8f0;">
                            <span style="display:inline-block; background-color:#0f172a; color:#f97316; font-family:'Courier New', Courier, monospace; font-weight:900; font-size:14px; padding:5px 12px; border-radius:6px; letter-spacing:1px;">
                              ${authId}
                            </span>
                          </td>
                        </tr>
                        <tr>
                          <td style="padding:12px 18px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Registration Status:</td>
                          <td style="padding:12px 18px; border-bottom:1px solid #e2e8f0;">
                            <span style="display:inline-block; background-color:#dcfce7; color:#15803d; font-weight:800; font-size:11px; padding:4px 10px; border-radius:6px; text-transform:uppercase; border:1px solid #86efac;">
                              ● Approved
                            </span>
                          </td>
                        </tr>
                        <tr style="background-color:#ffffff;">
                          <td style="padding:12px 18px; color:#64748b; font-weight:600;">Approval Date:</td>
                          <td style="padding:12px 18px; color:#0f172a; font-weight:700;">${formattedDate}</td>
                        </tr>
                        ${payload.category ? `
                        <tr style="border-top:1px solid #e2e8f0;">
                          <td style="padding:12px 18px; color:#64748b; font-weight:600;">Primary Category:</td>
                          <td style="padding:12px 18px; color:#0f172a; font-weight:600;">${payload.category}</td>
                        </tr>` : ''}
                      </table>
                    </td>
                  </tr>
                </table>

                <!-- AUTH ID EXPLANATION NOTICE -->
                <div style="background-color:#f0f9ff; border-left:4px solid #0284c7; padding:14px 16px; border-radius:0 10px 10px 0; margin-bottom:18px;">
                  <p style="font-size:13px; color:#0369a1; margin:0; line-height:1.6;">
                    Your <strong>Authentication ID</strong> serves as a unique reference for your company's registration within our network. We recommend retaining this ID for future reference and communication.
                  </p>
                </div>

                <!-- CERTIFICATE ISSUANCE NOTICE -->
                <div style="background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%); border:1.5px solid #fed7aa; border-radius:12px; padding:16px 18px; margin-bottom:24px;">
                  <table border="0" cellpadding="0" cellspacing="0" width="100%">
                    <tr>
                      <td style="vertical-align:top; width:28px; font-size:20px; line-height:1;">📜</td>
                      <td style="vertical-align:top;">
                        <strong style="font-size:13px; color:#9a3412; display:block; margin-bottom:4px;">
                          Official Company Registration Certificate
                        </strong>
                        <p style="font-size:13px; color:#7c2d12; margin:0; line-height:1.6;">
                          We would also like to inform you that your official <strong>Company Registration Certificate</strong>, duly authenticated and bearing the official signatures of the administration, will be issued and shared with you shortly.
                        </p>
                      </td>
                    </tr>
                  </table>
                </div>

                ${publicSiteUrl ? `
                <!-- CTA BUTTON -->
                <div style="text-align:center; margin:28px 0;">
                  <a href="${publicSiteUrl}/directory" style="display:inline-block; background:linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color:#ffffff; font-weight:800; font-size:14px; padding:14px 30px; border-radius:10px; text-decoration:none; text-transform:uppercase; letter-spacing:0.5px; box-shadow:0 4px 14px rgba(234, 88, 12, 0.35);">
                    View Directory Listing &rarr;
                  </a>
                </div>` : ""}

                <!-- WELCOME PARAGRAPH -->
                <p style="font-size:14px; color:#334155; margin:0 0 20px 0; line-height:1.65;">
                  Thank you for registering with Surat Support. We are pleased to welcome <strong>${payload.businessName}</strong> to our growing business network and look forward to having your organization as a valued part of our platform.
                </p>

                <!-- SUPPORT CONTACT BOX -->
                <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px 18px; margin-top:20px;">
                  <p style="font-size:12px; color:#64748b; margin:0 0 6px 0;">
                    Should you require any assistance or further information, please feel free to contact our support team:
                  </p>
                  <div style="font-size:12px; color:#334155;">
                    ${buildEmailContactRow(senderEmailDisplay, "#ea580c")}
                  </div>
                </div>

                <!-- SIGN-OFF -->
                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0; line-height:1.6;">
                    Warm regards,<br>
                    <strong style="color:#0f172a; font-size:14px;">Team Surat Support</strong><br>
                    <span style="font-size:12px; color:#64748b;">Surat Industrial Directory &bull; Dahej GIDC, Bharuch, Gujarat 392130</span>
                  </p>
                </div>

              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                &copy; ${new Date().getFullYear()} Surat Support &bull; Surat Industrial Directory Portal<br>
                Dahej GIDC, Bharuch, Gujarat 392130 &bull; ${buildAutomatedFooterLine(senderEmailDisplay, "Sent automatically")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    return sendBrevoMail({
      toEmail: payload.email,
      toName: payload.ownerName,
      subject: `Registration Approved: ${payload.businessName} is Now Live on Surat Support`,
      htmlContent: html,
    });
  });

// ==========================================
// 5. SERVER FUNCTION: SEND CONTACT / FEEDBACK INQUIRY CONFIRMATION EMAIL (Uses Account 1)
// ==========================================
export const sendContactConfirmationEmail = createServerFn({ method: "POST" })
  .validator((data: {
    type: "inquiry" | "feedback";
    name: string;
    email: string;
    phone?: string;
    message: string;
    rating?: number;
    referenceId?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const primaryConfig = await getPrimaryEmailConfig();
    const senderEmailDisplay = primaryConfig.senderEmail || DEFAULT_SENDER_EMAIL;
    const publicSiteUrl = getPublicSiteUrl();
    const isInquiry = payload.type === "inquiry";
    const refId = payload.referenceId || (isInquiry ? `INQ-${Math.floor(100000 + Math.random() * 900000)}` : `FB-${Math.floor(100000 + Math.random() * 900000)}`);
    const dateFormatted = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const titleBadge = isInquiry 
      ? "✓ Inquiry Received Successfully"
      : "✓ Feedback & Review Received";
    
    const subject = isInquiry
      ? `Inquiry Received: We've Received Your Message [${refId}] — Surat Support`
      : `Thank You for Your Feedback [${refId}] — Surat Support`;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${isInquiry ? "Inquiry Received" : "Feedback Received"} — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px; background-color:#ffffff; border-radius:18px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 12px 30px -5px rgba(0, 0, 0, 0.08);">
            
            <!-- Brand Header Banner -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #ea580c;">
                <div style="font-size:26px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#f97316;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#94a3b8; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Surat Industrial Business Network &bull; Helpdesk &amp; Inquiries
                </div>
              </td>
            </tr>

            <!-- Main Content -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                
                <!-- Status Badge -->
                <div style="display:inline-block; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:14px; border:1px solid #bbf7d0;">
                  ${titleBadge}
                </div>

                <h1 style="font-size:22px; font-weight:900; color:#0f172a; margin:0 0 12px 0;">
                  Hello ${payload.name},
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.65;">
                  ${isInquiry 
                    ? `Thank you for contacting <strong>Surat Support</strong>. Your inquiry has been successfully received and logged into our support ticketing system. Our team is currently reviewing your request and will reach out to you shortly.`
                    : `Thank you for sharing your feedback and rating with <strong>Surat Support</strong>. Your review has been logged into our community feedback center and helps us continuously enhance our industrial network services.`
                  }
                </p>

                <!-- SUBMISSION DETAILS CARD -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:20px 0 24px 0; background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; font-size:13px;">
                  <tr style="background-color:#0f172a;">
                    <td colspan="2" style="padding:10px 16px; color:#ffffff; font-weight:800; font-size:11px; text-transform:uppercase; letter-spacing:1px;">
                      ${isInquiry ? "Inquiry Summary" : "Feedback Submission Details"}
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; width:38%; border-bottom:1px solid #e2e8f0;">Reference ID:</td>
                    <td style="padding:10px 16px; color:#ea580c; font-weight:800; font-family:Courier, monospace; border-bottom:1px solid #e2e8f0;">${refId}</td>
                  </tr>
                  <tr style="background-color:#ffffff;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Full Name:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:700; border-bottom:1px solid #e2e8f0;">${payload.name}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Email Address:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #e2e8f0;">${payload.email}</td>
                  </tr>
                  ${payload.phone ? `
                  <tr style="background-color:#ffffff;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Phone Number:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #e2e8f0;">${payload.phone}</td>
                  </tr>` : ''}
                  ${payload.rating ? `
                  <tr style="background-color:#ffffff;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #e2e8f0;">Given Rating:</td>
                    <td style="padding:10px 16px; color:#f59e0b; font-weight:800; border-bottom:1px solid #e2e8f0;">
                      ${"★".repeat(payload.rating)}${"☆".repeat(5 - payload.rating)} (${payload.rating} / 5 Stars)
                    </td>
                  </tr>` : ''}
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; vertical-align:top; border-bottom:1px solid #e2e8f0;">${isInquiry ? "Your Message:" : "Your Feedback:"}</td>
                    <td style="padding:10px 16px; color:#334155; line-height:1.5; border-bottom:1px solid #e2e8f0;">${payload.message}</td>
                  </tr>
                  <tr style="background-color:#ffffff;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600;">Date &amp; Time:</td>
                    <td style="padding:10px 16px; color:#64748b;">${dateFormatted}</td>
                  </tr>
                </table>

                <!-- NOTICE / RESPONSE TIMELINE -->
                <div style="background: linear-gradient(180deg, #fff7ed 0%, #ffedd5 100%); border:1.5px solid #fed7aa; border-radius:12px; padding:16px 18px; margin-bottom:24px;">
                  <div style="font-size:13px; color:#9a3412; font-weight:700; margin-bottom:4px;">
                    ${isInquiry ? "⏱️ Expected Response Timeline:" : "🌟 Thank You for Supporting Our Community:"}
                  </div>
                  <p style="font-size:13px; color:#7c2d12; margin:0; line-height:1.6;">
                    ${isInquiry 
                      ? "Our representative will review your inquiry and get in touch with you within <strong>24 to 48 business hours</strong> via phone or email."
                      : "We carefully review every suggestion to improve directory search and business support features across Surat Business Hub."
                    }
                  </p>
                </div>

                ${publicSiteUrl ? `
                <!-- CTA BUTTON -->
                <div style="text-align:center; margin:24px 0;">
                  <a href="${publicSiteUrl}" style="display:inline-block; background:linear-gradient(135deg, #ea580c 0%, #c2410c 100%); color:#ffffff; font-weight:800; font-size:13px; padding:12px 26px; border-radius:8px; text-decoration:none; text-transform:uppercase; letter-spacing:0.5px; box-shadow:0 4px 12px rgba(234, 88, 12, 0.3);">
                    Visit Surat Support Portal &rarr;
                  </a>
                </div>` : ""}

                <!-- SUPPORT CONTACT BOX -->
                <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px 18px; margin-top:20px;">
                  <p style="font-size:12px; color:#64748b; margin:0 0 6px 0;">
                    Need urgent assistance or want to talk to our helpdesk directly?
                  </p>
                  <div style="font-size:12px; color:#334155;">
                    ${buildEmailContactRow(senderEmailDisplay, "#ea580c")}
                  </div>
                </div>

                <!-- SIGN-OFF -->
                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0; line-height:1.6;">
                    Warm regards,<br>
                    <strong style="color:#0f172a; font-size:14px;">Team Surat Support</strong><br>
                    <span style="font-size:12px; color:#64748b;">Surat Industrial Directory &bull; Dahej GIDC, Bharuch, Gujarat 392130</span>
                  </p>
                </div>

              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                &copy; ${new Date().getFullYear()} Surat Support &bull; Surat Industrial Directory Portal<br>
                Dahej GIDC, Bharuch, Gujarat 392130 &bull; ${buildAutomatedFooterLine(senderEmailDisplay, "Sent automatically")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    return sendBrevoMail({
      toEmail: payload.email,
      toName: payload.name,
      subject,
      htmlContent: html,
    });
  });

// ==========================================
// 6. SERVER FUNCTION: SEND SECONDARY WORKFLOW EMAIL (FOR CUSTOM PROCESSES)
// ==========================================
export const sendSecondaryMail = createServerFn({ method: "POST" })
  .validator((data: {
    toEmail: string;
    toName?: string;
    subject: string;
    htmlContent: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    return sendSecondaryWorkflowMail(payload);
  });

// ==========================================
// 6A. SERVER FUNCTION: SEND CANDIDATE EMAIL OTP (Strictly Uses Account 2 - Secondary Account)
// ==========================================
export const sendCandidateOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; candidateName?: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    
    // Email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailKey)) {
      return { success: false, error: "Please enter a valid email address." };
    }

    const storeKey = `candidate:${emailKey}`;
    const now = Date.now();
    const existing = otpMemoryStore.get(storeKey);

    // Rate limiting: prevent spamming resend within 30 seconds
    if (existing && now - existing.lastSentAt < 30 * 1000) {
      const waitSec = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
      return { success: false, error: `Please wait ${waitSec}s before requesting a new OTP.` };
    }

    // Generate secure 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in memory (expires in 10 minutes)
    otpMemoryStore.set(storeKey, {
      otp: generatedOtp,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
      attempts: 0,
    });

    const secondaryConfig = await getSecondaryEmailConfig();
    if (!secondaryConfig.isConfigured || !secondaryConfig.apiKey || !secondaryConfig.senderEmail) {
      return { 
        success: false, 
        error: "Secondary Email Account (Account 2) is not configured yet. Please configure Account 2 Brevo API key and Sender Email in Admin > Global Settings." 
      };
    }

    const senderEmailDisplay = secondaryConfig.senderEmail || DEFAULT_SENDER_EMAIL_SECONDARY;

    // Branded HTML Email Template for Accounting Candidate Verification
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Accounting Candidate Email Verification — Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px; background-color:#ffffff; border-radius:16px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 10px 25px -5px rgba(0, 0, 0, 0.05);">
            
            <!-- Brand Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #2563eb;">
                <div style="font-size:24px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#60a5fa;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#93c5fd; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Accounting Placement &amp; Talent Network
                </div>
              </td>
            </tr>

            <!-- Main Content Body -->
            <tr>
              <td style="padding:36px 32px 24px 32px;">
                <div style="display:inline-block; background-color:#dbeafe; color:#1d4ed8; font-size:11px; font-weight:800; padding:4px 10px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:16px;">
                  Candidate Email Verification
                </div>
                
                <h1 style="font-size:20px; font-weight:800; color:#0f172a; margin:0 0 12px 0;">
                  Verify Your Candidate Email
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.6;">
                  Hello <strong>${payload.candidateName || "Candidate"}</strong>, please use the following 6-digit One-Time Password (OTP) to verify your email address <strong>${emailKey}</strong> for your <strong>Accountant Job Application</strong> on Surat Support.
                </p>

                <!-- OTP Code Display Card -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0;">
                  <tr>
                    <td align="center" style="background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%); border:2px dashed #3b82f6; border-radius:12px; padding:24px 16px;">
                      <div style="font-size:11px; font-weight:700; color:#1e40af; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:8px;">
                        Your Verification Code (OTP)
                      </div>
                      <div style="font-size:36px; font-weight:900; letter-spacing:10px; color:#2563eb; font-family:Courier, monospace;">
                        ${generatedOtp}
                      </div>
                      <div style="font-size:12px; color:#1d4ed8; font-weight:600; margin-top:8px;">
                        ⏳ Valid for 10 minutes only
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="font-size:13px; color:#64748b; margin:0 0 16px 0; line-height:1.5;">
                  <strong>Note:</strong> If you did not initiate this accountant registration, please ignore this email. Do not share this OTP with anyone for your privacy and security.
                </p>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Accounting Recruitment Desk</strong>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                Surat Support &bull; Accounting Talent &amp; Placement Desk<br>
                ${buildAutomatedFooterLine(senderEmailDisplay, "This automated verification email was sent")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    const result = await sendSecondaryWorkflowMail({
      toEmail: emailKey,
      toName: payload.candidateName || "Accountant Candidate",
      subject: `Your Verification Code is ${generatedOtp} — Surat Support Accounting Portal`,
      htmlContent: html,
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, message: "Verification code sent successfully to your email via Account 2." };
  });

// ==========================================
// 6B. SERVER FUNCTION: VERIFY CANDIDATE EMAIL OTP
// ==========================================
export const verifyCandidateOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; otp: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    const enteredOtp = payload.otp.trim();
    const storeKey = `candidate:${emailKey}`;

    const record = otpMemoryStore.get(storeKey);

    if (!record) {
      return { success: false, error: "No OTP found for this email. Please request a new OTP code." };
    }

    if (Date.now() > record.expiresAt) {
      otpMemoryStore.delete(storeKey);
      return { success: false, error: "OTP code has expired. Please request a new code." };
    }

    if (record.attempts >= 5) {
      otpMemoryStore.delete(storeKey);
      return { success: false, error: "Too many incorrect attempts. Please request a new OTP code." };
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      return { success: false, error: "Invalid verification code. Please check and try again." };
    }

    // OTP is valid! Remove from store to prevent reuse
    otpMemoryStore.delete(storeKey);
    return { success: true, message: "Email verified successfully!" };
  });

// ==========================================
// 6C. SERVER FUNCTION: SEND CANDIDATE APPLICATION CONFIRMATION EMAIL (Strictly Uses Account 2)
// ==========================================
export const sendCandidateApplicationConfirmationEmail = createServerFn({ method: "POST" })
  .validator((data: {
    email: string;
    fullName: string;
    applicationId: string;
    mobile: string;
    qualification?: string;
    preferredLocation?: string;
    totalExperience?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const secondaryConfig = await getSecondaryEmailConfig();
    const senderEmailDisplay = secondaryConfig.senderEmail || DEFAULT_SENDER_EMAIL_SECONDARY;
    const dateFormatted = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Application Received — Accounting Job Portal</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px; background-color:#ffffff; border-radius:18px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 12px 30px -5px rgba(0, 0, 0, 0.08);">
            
            <!-- Brand Header Banner -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding:34px 24px; text-align:center; border-bottom:4px solid #2563eb;">
                <div style="font-size:26px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#60a5fa;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#93c5fd; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Accounting Placement &amp; Talent Network &bull; Surat Business Hub
                </div>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                
                <!-- Status Badge -->
                <div style="display:inline-block; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:14px; border:1px solid #bbf7d0;">
                  ✓ Application Received &amp; Registered
                </div>

                <h1 style="font-size:22px; font-weight:900; color:#0f172a; margin:0 0 10px 0;">
                  Dear ${payload.fullName},
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.6;">
                  Thank you for submitting your profile for accounting job opportunities on <strong>Surat Support</strong>. Your candidate registration has been successfully logged into our Accounting Placement Network.
                </p>

                <!-- ESSENTIAL CANDIDATE DETAILS SUMMARY TABLE -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; font-size:13px; margin:20px 0 24px 0;">
                  <tr style="background-color:#0f172a; color:#ffffff;">
                    <td colspan="2" style="padding:10px 16px; font-weight:800; font-size:11px; text-transform:uppercase; letter-spacing:1px;">
                      Application Summary
                    </td>
                  </tr>
                  <tr style="background-color:#f8fafc; border-bottom:1px solid #e2e8f0;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; width:40%; border-bottom:1px solid #e2e8f0;">Application Reference ID:</td>
                    <td style="padding:10px 16px; color:#2563eb; font-weight:900; font-family:Courier, monospace; border-bottom:1px solid #e2e8f0;">${payload.applicationId}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Candidate Name:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.fullName}</td>
                  </tr>
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Registered Email:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.email}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Mobile Number:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.mobile}</td>
                  </tr>
                  ${payload.qualification ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Qualification:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.qualification}</td>
                  </tr>` : ''}
                  ${payload.preferredLocation ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Preferred Location:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.preferredLocation}</td>
                  </tr>` : ''}
                  ${payload.totalExperience ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Experience Level:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.totalExperience}</td>
                  </tr>` : ''}
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600;">Registration Date:</td>
                    <td style="padding:10px 16px; color:#64748b;">${dateFormatted}</td>
                  </tr>
                </table>

                <!-- NEXT STEPS / PROCESS CARD -->
                <div style="background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%); border:1.5px solid #bfdbfe; border-radius:12px; padding:18px 20px; margin-bottom:24px;">
                  <div style="font-size:13px; color:#1e40af; font-weight:800; margin-bottom:6px; text-transform:uppercase; letter-spacing:0.5px;">
                    📋 What Happens Next?
                  </div>
                  <ul style="margin:0; padding-left:18px; font-size:13px; color:#1e3a8a; line-height:1.7;">
                    <li><strong>Profile Screening:</strong> Our placement team and verified hiring companies in Surat Business Hub &amp; Industrial Area will review your accounting background.</li>
                    <li><strong>Interview Connect:</strong> Whenever a suitable accounting role matches your qualification and location, you will be contacted directly on your phone/WhatsApp.</li>
                  </ul>
                </div>

                <!-- SUPPORT & CONTACT BOX -->
                <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px 18px; margin-top:20px;">
                  <p style="font-size:12px; color:#64748b; margin:0 0 6px 0;">
                    Have questions about your accounting job application?
                  </p>
                  <div style="font-size:12px; color:#334155;">
                    ${buildEmailContactRow(senderEmailDisplay, "#2563eb")}
                  </div>
                </div>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Accounting Recruitment Desk</strong><br>
                    <span style="font-size:12px; color:#64748b;">Surat Industrial Business Network &bull; Dahej GIDC, Bharuch, Gujarat 392130</span>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                &copy; ${new Date().getFullYear()} Surat Support &bull; Accounting Placement &amp; Talent Network<br>
                ${buildAutomatedFooterLine(senderEmailDisplay, "Sent automatically")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    return sendSecondaryWorkflowMail({
      toEmail: payload.email,
      toName: payload.fullName,
      subject: `Application Submitted: Accountant Job Registration [${payload.applicationId}] — Surat Support`,
      htmlContent: html,
    });
  });

// ==========================================
// 6D. SERVER FUNCTION: SEND EMPLOYER REQUIREMENT EMAIL OTP (Strictly Uses Account 2)
// ==========================================
export const sendEmployerOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; companyName?: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    
    // Email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailKey)) {
      return { success: false, error: "Please enter a valid official company email address." };
    }

    const now = Date.now();
    const storeKey = `employer:${emailKey}`;
    const existing = otpMemoryStore.get(storeKey);

    // Rate limiting: prevent spamming resend within 30 seconds
    if (existing && now - existing.lastSentAt < 30 * 1000) {
      const waitSec = Math.ceil((30 * 1000 - (now - existing.lastSentAt)) / 1000);
      return { success: false, error: `Please wait ${waitSec}s before requesting a new OTP code.` };
    }

    // Generate secure 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in memory (expires in 10 minutes)
    otpMemoryStore.set(storeKey, {
      otp: generatedOtp,
      expiresAt: now + 10 * 60 * 1000,
      lastSentAt: now,
      attempts: 0,
    });

    const secondaryConfig = await getSecondaryEmailConfig();
    if (!secondaryConfig.isConfigured || !secondaryConfig.apiKey || !secondaryConfig.senderEmail) {
      return { 
        success: false, 
        error: "Secondary Email Account (Account 2) is not configured yet. Please configure Account 2 Brevo API key and Sender Email in Admin > Global Settings." 
      };
    }

    const senderEmailDisplay = secondaryConfig.senderEmail || DEFAULT_SENDER_EMAIL_SECONDARY;

    // Branded HTML Email Template for Employer Verification
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Company Email Verification — Surat Support Accounting Portal</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px; background-color:#ffffff; border-radius:16px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 10px 25px -5px rgba(0, 0, 0, 0.05);">
            
            <!-- Brand Header -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding:32px 24px; text-align:center; border-bottom:4px solid #2563eb;">
                <div style="font-size:24px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#60a5fa;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#93c5fd; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Employer &amp; Accountant Hiring Network
                </div>
              </td>
            </tr>

            <!-- Main Content Body -->
            <tr>
              <td style="padding:36px 32px 24px 32px;">
                <div style="display:inline-block; background-color:#dbeafe; color:#1d4ed8; font-size:11px; font-weight:800; padding:4px 10px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:16px;">
                  Company Email Verification
                </div>
                
                <h1 style="font-size:20px; font-weight:800; color:#0f172a; margin:0 0 12px 0;">
                  Verify Your Official Company Email
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.6;">
                  Hello <strong>${payload.companyName || "Employer"}</strong>, please use the following 6-digit One-Time Password (OTP) to verify your official email address <strong>${emailKey}</strong> for posting your <strong>Accountant Hiring Requirement</strong> on Surat Support.
                </p>

                <!-- OTP Code Display Card -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:24px 0;">
                  <tr>
                    <td align="center" style="background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%); border:2px dashed #3b82f6; border-radius:12px; padding:24px 16px;">
                      <div style="font-size:11px; font-weight:700; color:#1e40af; text-transform:uppercase; letter-spacing:1.5px; margin-bottom:8px;">
                        Your Verification Code (OTP)
                      </div>
                      <div style="font-size:36px; font-weight:900; letter-spacing:10px; color:#2563eb; font-family:Courier, monospace;">
                        ${generatedOtp}
                      </div>
                      <div style="font-size:12px; color:#1d4ed8; font-weight:600; margin-top:8px;">
                        ⏳ Valid for 10 minutes only
                      </div>
                    </td>
                  </tr>
                </table>

                <p style="font-size:13px; color:#64748b; margin:0 0 16px 0; line-height:1.5;">
                  <strong>Note:</strong> If you did not initiate this hiring requirement submission, please disregard this email. Do not share this OTP with anyone for your company security.
                </p>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Accounting Recruitment Desk</strong>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                Surat Support &bull; Corporate Talent Sourcing &bull; Dahej GIDC, Bharuch, Gujarat 392130<br>
                ${buildAutomatedFooterLine(senderEmailDisplay, "This automated verification email was sent")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    const result = await sendSecondaryWorkflowMail({
      toEmail: emailKey,
      toName: payload.companyName || "Employer / Company HR",
      subject: `Your Verification Code is ${generatedOtp} — Surat Support Accounting Portal`,
      htmlContent: html,
    });

    if (!result.success) {
      return { success: false, error: result.error };
    }

    return { success: true, message: "Verification code sent successfully to your official email." };
  });

// ==========================================
// 6E. SERVER FUNCTION: VERIFY EMPLOYER EMAIL OTP
// ==========================================
export const verifyEmployerOtp = createServerFn({ method: "POST" })
  .validator((data: { email: string; otp: string }) => data)
  .handler(async ({ data: payload }) => {
    const emailKey = payload.email.trim().toLowerCase();
    const enteredOtp = payload.otp.trim();
    const storeKey = `employer:${emailKey}`;

    const record = otpMemoryStore.get(storeKey);

    if (!record) {
      return { success: false, error: "No OTP found for this email. Please request a new OTP code." };
    }

    if (Date.now() > record.expiresAt) {
      otpMemoryStore.delete(storeKey);
      return { success: false, error: "OTP code has expired. Please request a new code." };
    }

    if (record.attempts >= 5) {
      otpMemoryStore.delete(storeKey);
      return { success: false, error: "Too many incorrect attempts. Please request a new OTP code." };
    }

    if (record.otp !== enteredOtp) {
      record.attempts += 1;
      return { success: false, error: "Invalid verification code. Please check and try again." };
    }

    // OTP is valid! Remove from store to prevent reuse
    otpMemoryStore.delete(storeKey);
    return { success: true, message: "Official email verified successfully!" };
  });

// ==========================================
// 6F. SERVER FUNCTION: SEND EMPLOYER REQUIREMENT CONFIRMATION EMAIL (Strictly Uses Account 2)
// ==========================================
export const sendEmployerRequirementConfirmationEmail = createServerFn({ method: "POST" })
  .validator((data: {
    email: string;
    companyName: string;
    requirementId: string;
    industrySector?: string;
    accountantsCount?: string;
    jobDesignation?: string;
    minQualification?: string;
    experienceRequired?: string;
    workingHours?: string;
    workingDays?: string;
    joiningRequirement?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const secondaryConfig = await getSecondaryEmailConfig();
    const senderEmailDisplay = secondaryConfig.senderEmail || DEFAULT_SENDER_EMAIL_SECONDARY;
    const dateFormatted = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Requirement Posted — Accounting Portal Surat Support</title>
        </head>
        <body style="margin:0; padding:24px 12px; background-color:#f1f5f9; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#1e293b; line-height:1.6;">
          <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:620px; background-color:#ffffff; border-radius:18px; border:1px solid #e2e8f0; overflow:hidden; box-shadow:0 12px 30px -5px rgba(0, 0, 0, 0.08);">
            
            <!-- Brand Header Banner -->
            <tr>
              <td style="background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); padding:34px 24px; text-align:center; border-bottom:4px solid #2563eb;">
                <div style="font-size:26px; font-weight:900; letter-spacing:1.5px; color:#ffffff; text-transform:uppercase;">
                  SURAT <span style="color:#60a5fa;">SUPPORT</span>
                </div>
                <div style="font-size:11px; font-weight:600; color:#93c5fd; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">
                  Accounting Placement &amp; Talent Network &bull; Surat Business Hub
                </div>
              </td>
            </tr>

            <!-- Main Body -->
            <tr>
              <td style="padding:36px 32px 28px 32px;">
                
                <!-- Status Badge -->
                <div style="display:inline-block; background-color:#dcfce7; color:#15803d; font-size:11px; font-weight:800; padding:5px 12px; border-radius:6px; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:14px; border:1px solid #bbf7d0;">
                  ✓ Hiring Requirement Registered Successfully
                </div>

                <h1 style="font-size:22px; font-weight:900; color:#0f172a; margin:0 0 10px 0;">
                  Dear Team ${payload.companyName},
                </h1>

                <p style="font-size:14px; color:#475569; margin:0 0 20px 0; line-height:1.6;">
                  Thank you for submitting your accountant hiring requirement with <strong>Surat Support</strong>. Your job requisition has been logged into our Accounting Recruitment Desk.
                </p>

                <!-- ESSENTIAL REQUIREMENT DETAILS SUMMARY TABLE -->
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; overflow:hidden; font-size:13px; margin:20px 0 24px 0;">
                  <tr style="background-color:#0f172a; color:#ffffff;">
                    <td colspan="2" style="padding:10px 16px; font-weight:800; font-size:11px; text-transform:uppercase; letter-spacing:1px;">
                      Requirement Summary
                    </td>
                  </tr>
                  <tr style="background-color:#f8fafc; border-bottom:1px solid #e2e8f0;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; width:40%; border-bottom:1px solid #e2e8f0;">Requirement Reference ID:</td>
                    <td style="padding:10px 16px; color:#2563eb; font-weight:900; font-family:Courier, monospace; border-bottom:1px solid #e2e8f0;">${payload.requirementId}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Company Name:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.companyName}</td>
                  </tr>
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Official Email:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.email}</td>
                  </tr>
                  ${payload.industrySector ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Industry Sector:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.industrySector}</td>
                  </tr>` : ''}
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Job Designation:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:700; border-bottom:1px solid #f1f5f9;">${payload.jobDesignation || "Accountant"}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Accountants Required:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.accountantsCount || "1"} Position(s)</td>
                  </tr>
                  ${payload.minQualification ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Minimum Qualification:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.minQualification}</td>
                  </tr>` : ''}
                  ${payload.experienceRequired ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Required Experience:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.experienceRequired}</td>
                  </tr>` : ''}
                  ${payload.workingHours || payload.workingDays ? `
                  <tr style="background-color:#fafafa;">
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Schedule:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.workingHours || "Standard"} (${payload.workingDays || "Mon-Sat"})</td>
                  </tr>` : ''}
                  ${payload.joiningRequirement ? `
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600; border-bottom:1px solid #f1f5f9;">Joining Timeline:</td>
                    <td style="padding:10px 16px; color:#0f172a; font-weight:600; border-bottom:1px solid #f1f5f9;">${payload.joiningRequirement}</td>
                  </tr>` : ''}
                  <tr>
                    <td style="padding:10px 16px; color:#64748b; font-weight:600;">Posted Date:</td>
                    <td style="padding:10px 16px; color:#64748b;">${dateFormatted}</td>
                  </tr>
                </table>

                <!-- NEXT STEPS / PROCESS CARD -->
                <div style="background: linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%); border:1.5px solid #bfdbfe; border-radius:12px; padding:18px 20px; margin-bottom:24px;">
                  <div style="font-size:13px; color:#1e40af; font-weight:800; margin-bottom:6px; text-transform:uppercase; letter-spacing:0.5px;">
                    🎯 Next Steps &amp; Candidate Matching:
                  </div>
                  <ul style="margin:0; padding-left:18px; font-size:13px; color:#1e3a8a; line-height:1.7;">
                    <li><strong>Resume Matching:</strong> Our accounting talent desk will filter verified candidates from our pool matching your experience &amp; skill requirements.</li>
                    <li><strong>Candidate Profiles:</strong> We will share relevant candidate profiles and coordinate with your HR team for interview scheduling.</li>
                  </ul>
                </div>

                <!-- SUPPORT & CONTACT BOX -->
                <div style="background-color:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:16px 18px; margin-top:20px;">
                  <p style="font-size:12px; color:#64748b; margin:0 0 6px 0;">
                    Need urgent recruitment assistance or custom staffing requirements?
                  </p>
                  <div style="font-size:12px; color:#334155;">
                    ${buildEmailContactRow(senderEmailDisplay, "#2563eb")}
                  </div>
                </div>

                <div style="border-top:1px solid #f1f5f9; padding-top:20px; margin-top:24px;">
                  <p style="font-size:13px; color:#334155; margin:0;">
                    Best Regards,<br>
                    <strong style="color:#0f172a;">Surat Support Accounting Recruitment Desk</strong><br>
                    <span style="font-size:12px; color:#64748b;">Surat Industrial Business Network &bull; Dahej GIDC, Bharuch, Gujarat 392130</span>
                  </p>
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f8fafc; padding:20px 24px; text-align:center; border-top:1px solid #e2e8f0; font-size:11px; color:#94a3b8; line-height:1.5;">
                &copy; ${new Date().getFullYear()} Surat Support &bull; Accounting Placement &amp; Talent Network<br>
                ${buildAutomatedFooterLine(senderEmailDisplay, "Sent automatically")}
              </td>
            </tr>

          </table>
        </body>
      </html>
    `;

    return sendSecondaryWorkflowMail({
      toEmail: payload.email,
      toName: payload.companyName,
      subject: `Requirement Registered: Accountant Hiring [${payload.requirementId}] — Surat Support`,
      htmlContent: html,
    });
  });

// ==========================================
// 7. SERVER FUNCTION: TEST EMAIL CONFIGURATION (Supports Live Form Credentials & Auto-Sync)
// ==========================================
export const testBrevoEmailConfig = createServerFn({ method: "POST" })
  .validator((data: { 
    testEmail: string; 
    targetAccount?: "primary" | "secondary";
    customApiKey?: string;
    customSenderEmail?: string;
    customSenderName?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    const isSecondary = payload.targetAccount === "secondary";
    let config = isSecondary ? await getSecondaryEmailConfig() : await getPrimaryEmailConfig();

    // Prioritize credentials submitted from the active form input fields
    if (payload.customApiKey && payload.customApiKey.trim()) {
      config.apiKey = payload.customApiKey.trim();
    }
    if (payload.customSenderEmail && payload.customSenderEmail.trim()) {
      config.senderEmail = payload.customSenderEmail.trim().toLowerCase();
    }
    if (payload.customSenderName && payload.customSenderName.trim()) {
      config.senderName = payload.customSenderName.trim();
    }
    config.isConfigured = Boolean(config.apiKey && config.senderEmail);

    if (!config.isConfigured || !config.apiKey || !config.senderEmail) {
      return { 
        success: false, 
        error: isSecondary 
          ? "Secondary Account (Account 2) is not configured. Please enter Brevo API Key 2 and Sender Email 2."
          : "Primary Account (Account 1) is not configured with API key and Sender email." 
      };
    }

    // Auto-save submitted credentials to the database
    try {
      const { db } = await import("./db-server");
      if (isSecondary) {
        if (config.apiKey) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_api_key_secondary', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.apiKey]);
        }
        if (config.senderEmail) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_sender_email_secondary', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.senderEmail]);
        }
        if (config.senderName) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_sender_name_secondary', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.senderName]);
        }
      } else {
        if (config.apiKey) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_api_key', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.apiKey]);
        }
        if (config.senderEmail) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_sender_email', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.senderEmail]);
        }
        if (config.senderName) {
          await db.query(`
            INSERT INTO settings (key, value) VALUES ('brevo_sender_name', $1)
            ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
          `, [config.senderName]);
        }
      }
    } catch (err) {
      console.warn("Could not auto-persist credentials during test dispatch:", err);
    }

    const themeColor = isSecondary ? "#2563eb" : "#ea580c";
    const accountLabel = isSecondary ? "Secondary Account (2) — Custom Workflows" : "Primary Account (1) — Main Website";

    const html = `
      <!DOCTYPE html>
      <html>
        <body style="font-family:sans-serif; padding:20px; background:#f8fafc; color:#0f172a;">
          <div style="max-width:520px; margin:auto; background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:24px; border-top:4px solid ${themeColor}; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
            <h2 style="color:${themeColor}; margin-top:0;">Surat Support — ${accountLabel} Test Successful!</h2>
            <p>This is a verification test email confirming that <strong>${config.accountName} (${config.senderEmail})</strong> is active, authorized, and communicating smoothly with Brevo API.</p>
            <div style="background:#f1f5f9; padding:14px; border-radius:8px; font-size:12px; line-height:1.7; border-left: 3px solid ${themeColor};">
              <strong>Account:</strong> ${config.accountName}<br>
              <strong>Sender Name:</strong> ${config.senderName}<br>
              <strong>Sender Email:</strong> ${config.senderEmail}<br>
              <strong>Timestamp:</strong> ${new Date().toLocaleString("en-IN")}
            </div>
            <p style="font-size:11px; color:#64748b; margin-top:16px;">Surat Support Administration Control Center</p>
          </div>
        </body>
      </html>
    `;

    return sendViaBrevoApi(config, {
      toEmail: payload.testEmail,
      toName: "Admin Tester",
      subject: `Test Email: ${accountLabel} Verified — Surat Support`,
      htmlContent: html,
    });
  });

// ==========================================
// 8. SERVER FUNCTION: GET EMAIL SETTINGS (FOR ADMIN)
// ==========================================
export const getAdminEmailSettings = createServerFn({ method: "GET" })
  .handler(async () => {
    const primary = await getPrimaryEmailConfig();
    const secondary = await getSecondaryEmailConfig();

    return {
      primary: {
        apiKey: primary.apiKey ? `${primary.apiKey.slice(0, 10)}...${primary.apiKey.slice(-6)}` : "",
        fullApiKey: primary.apiKey || "",
        senderEmail: primary.senderEmail,
        senderName: primary.senderName,
        isConfigured: primary.isConfigured,
      },
      secondary: {
        apiKey: secondary.apiKey ? `${secondary.apiKey.slice(0, 10)}...${secondary.apiKey.slice(-6)}` : "",
        fullApiKey: secondary.apiKey || "",
        senderEmail: secondary.senderEmail,
        senderName: secondary.senderName,
        isConfigured: secondary.isConfigured,
      },
      // Backward-compatibility fields
      apiKey: primary.apiKey ? `${primary.apiKey.slice(0, 10)}...${primary.apiKey.slice(-6)}` : "",
      fullApiKey: primary.apiKey || "",
      senderEmail: primary.senderEmail,
      senderName: primary.senderName,
      isConfigured: primary.isConfigured,
    };
  });

// ==========================================
// 9. SERVER FUNCTION: SAVE EMAIL SETTINGS (FOR ADMIN)
// ==========================================
export const saveAdminEmailSettings = createServerFn({ method: "POST" })
  .validator((data: {
    // Primary Account
    primaryApiKey?: string;
    primarySenderEmail?: string;
    primarySenderName?: string;
    apiKey?: string;
    senderEmail?: string;
    senderName?: string;
    // Secondary Account
    secondaryApiKey?: string;
    secondarySenderEmail?: string;
    secondarySenderName?: string;
  }) => data)
  .handler(async ({ data: payload }) => {
    try {
      const { db } = await import("./db-server");

      const primaryKeyToSave = payload.primaryApiKey !== undefined ? payload.primaryApiKey : payload.apiKey;
      const primaryEmailToSave = payload.primarySenderEmail !== undefined ? payload.primarySenderEmail : payload.senderEmail;
      const primaryNameToSave = payload.primarySenderName !== undefined ? payload.primarySenderName : payload.senderName;

      // Primary Account
      if (primaryKeyToSave !== undefined && primaryKeyToSave.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_api_key', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [primaryKeyToSave.trim()]);
      }

      if (primaryEmailToSave !== undefined && primaryEmailToSave.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_sender_email', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [primaryEmailToSave.trim().toLowerCase()]);
      }

      if (primaryNameToSave !== undefined && primaryNameToSave.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_sender_name', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [primaryNameToSave.trim()]);
      }

      // Secondary Account
      if (payload.secondaryApiKey !== undefined && payload.secondaryApiKey.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_api_key_secondary', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [payload.secondaryApiKey.trim()]);
      }

      if (payload.secondarySenderEmail !== undefined && payload.secondarySenderEmail.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_sender_email_secondary', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [payload.secondarySenderEmail.trim().toLowerCase()]);
      }

      if (payload.secondarySenderName !== undefined && payload.secondarySenderName.trim()) {
        await db.query(`
          INSERT INTO settings (key, value)
          VALUES ('brevo_sender_name_secondary', $1)
          ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
        `, [payload.secondarySenderName.trim()]);
      }

      return { success: true, message: "Email settings synced & saved to database successfully!" };
    } catch (err: any) {
      console.error("Failed to save email settings into DB:", err);
      return { success: false, error: err.message || "Database write error" };
    }
  });
