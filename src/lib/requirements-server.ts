import { createServerFn } from "@tanstack/react-start";
import { db } from "./db-server";

export interface CreateRequirementInput {
  // Step 1: Requester Details (stored securely in DB, never exposed publicly)
  requesterType: "company" | "individual";
  isExistingMember: boolean;
  supportId?: string;
  requesterName: string; // Company Name or Full Name
  contactPerson?: string;
  email: string;
  phone: string;
  address: string;
  gstNumber?: string;
  profession?: string;

  // Step 2: Requirement Details
  reqType: "product" | "service";
  title: string;
  specification: string;
  category?: string;
  quantity?: string;
  location?: string;
  urgency?: string;
}

export interface PublicRequirement {
  id: string;
  reqType: "product" | "service";
  title: string;
  specification: string;
  category: string;
  quantity: string;
  location: string;
  urgency: string;
  status: string;
  createdAt: number;
}

// 1. Submit a new requirement (saves both requester details and requirement specs into PostgreSQL)
export const submitRequirement = createServerFn({ method: "POST" })
  .validator((data: CreateRequirementInput) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.title?.trim()) {
        return { success: false, error: "Requirement title / name is required." };
      }
      if (!data.specification?.trim()) {
        return { success: false, error: "Requirement specification is required." };
      }
      if (!data.email?.trim() || !data.phone?.trim()) {
        return { success: false, error: "Contact email and phone number are required." };
      }

      // Generate a professional requirement ID (e.g. REQ-2026-7842)
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const reqId = `REQ-${new Date().getFullYear()}-${randomSuffix}`;
      const createdAt = Date.now();

      await db.query(
        `INSERT INTO requirements (
          id, req_type, title, specification, category, quantity, location, urgency,
          requester_type, is_existing_member, support_id, requester_name, contact_person,
          email, phone, address, gst_number, profession, status, created_at
        ) VALUES (
          $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text, $8::text,
          $9::text, $10::boolean, $11::text, $12::text, $13::text, $14::text, $15::text,
          $16::text, $17::text, $18::text, $19::text, $20::bigint
        );`,
        [
          reqId,
          data.reqType || "product",
          data.title.trim(),
          data.specification.trim(),
          data.category?.trim() || (data.reqType === "service" ? "Industrial Service" : "Industrial Material"),
          data.quantity?.trim() || "",
          data.location?.trim() || "Surat Business Hub",
          data.urgency?.trim() || "Immediate",
          data.requesterType,
          Boolean(data.isExistingMember),
          data.supportId?.trim() || null,
          data.requesterName.trim(),
          data.contactPerson?.trim() || null,
          data.email.trim().toLowerCase(),
          data.phone.trim(),
          data.address.trim(),
          data.gstNumber?.trim() || null,
          data.profession?.trim() || null,
          "Open",
          createdAt,
        ]
      );

      return {
        success: true,
        requirementId: reqId,
        message: "Requirement posted successfully! Visible in directory.",
      };
    } catch (error: any) {
      console.error("Failed to save requirement to database:", error);
      return {
        success: false,
        error: error?.message || "Failed to submit requirement. Please try again.",
      };
    }
  });

// 2. Fetch public requirements for the Directory
// STRICT PRIVACY RULE: Only requirement title, specifications, type, quantity, location, time are returned.
// Requester name, contact person, email, phone, and address are strictly omitted to protect buyer anonymity.
export const fetchPublicRequirements = createServerFn({ method: "POST" })
  .handler(async () => {
    try {
      const res = await db.query(
        `SELECT 
          id, 
          req_type, 
          title, 
          specification, 
          COALESCE(category, 'General') as category, 
          COALESCE(quantity, '') as quantity, 
          COALESCE(location, 'Surat Business Hub') as location, 
          COALESCE(urgency, 'Immediate') as urgency, 
          COALESCE(status, 'Open') as status, 
          created_at
        FROM requirements
        ORDER BY created_at DESC
        LIMIT 100;`
      );

      const items: PublicRequirement[] = res.rows.map((row) => ({
        id: row.id,
        reqType: (row.req_type === "service" ? "service" : "product") as "product" | "service",
        title: row.title,
        specification: row.specification,
        category: row.category,
        quantity: row.quantity,
        location: row.location,
        urgency: row.urgency,
        status: row.status,
        createdAt: Number(row.created_at),
      }));

      return {
        success: true,
        requirements: items,
      };
    } catch (error: any) {
      console.error("Error fetching public requirements:", error);
      return {
        success: false,
        requirements: [],
        error: error?.message || "Database connection error",
      };
    }
  });

export interface SubmitRequirementQuoteInput {
  requirementId: string;
  name: string;
  contact: string;
  email: string;
  isEmailVerified?: boolean;
  provideWithin: string;
  specification?: string;
}

// 3. Submit a quotation for a specific requirement
export const submitRequirementQuote = createServerFn({ method: "POST" })
  .validator((data: SubmitRequirementQuoteInput) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.requirementId?.trim()) {
        return { success: false, error: "Requirement reference ID is missing." };
      }
      if (!data.name?.trim()) {
        return { success: false, error: "Name / Company Name is required." };
      }
      if (!data.contact?.trim()) {
        return { success: false, error: "Contact phone number is required." };
      }
      if (!data.email?.trim() || !data.email.includes("@")) {
        return { success: false, error: "Valid email address is required." };
      }
      if (data.isEmailVerified === false) {
        return { success: false, error: "Email OTP verification is mandatory before submitting quote." };
      }
      if (!data.provideWithin?.trim()) {
        return { success: false, error: "Delivery timeframe ('provide within') is required." };
      }

      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const quoteId = `QUO-${new Date().getFullYear()}-${randomSuffix}`;
      const createdAt = Date.now();

      await db.query(
        `INSERT INTO requirement_quotes (
          id, requirement_id, supplier_name, contact_phone, email, is_email_verified, delivery_timeframe, specifications, status, created_at
        ) VALUES (
          $1::text, $2::text, $3::text, $4::text, $5::text, $6::boolean, $7::text, $8::text, $9::text, $10::bigint
        );`,
        [
          quoteId,
          data.requirementId.trim(),
          data.name.trim(),
          data.contact.trim(),
          data.email.trim().toLowerCase(),
          true,
          data.provideWithin.trim(),
          data.specification?.trim() || "",
          "submitted",
          createdAt,
        ]
      );

      return {
        success: true,
        quoteId,
        message: "Your quotation has been submitted successfully!",
      };
    } catch (error: any) {
      console.error("Failed to save quotation to database:", error);
      return {
        success: false,
        error: error?.message || "Failed to submit quote. Please try again.",
      };
    }
  });

export interface AttachedQuote {
  id: string;
  requirementId: string;
  supplierName: string;
  contactPhone: string;
  email: string;
  isEmailVerified?: boolean;
  deliveryTimeframe: string;
  specifications: string;
  status: "submitted" | "selected" | "rejected";
  createdAt: number;
}

export interface AdminRequirement {
  id: string;
  reqType: "product" | "service";
  title: string;
  specification: string;
  category: string;
  quantity: string;
  location: string;
  urgency: string;
  status: "Open" | "Processing" | "Closed";
  createdAt: number;

  // Complete A to Z Requester Details
  requesterType: "company" | "individual";
  isExistingMember: boolean;
  supportId?: string;
  requesterName: string;
  contactPerson?: string;
  email: string;
  phone: string;
  address: string;
  gstNumber?: string;
  profession?: string;

  // Attached quotes from suppliers
  quotes: AttachedQuote[];
}

// 4. Fetch all requirements for Admin Control Hub with complete A-to-Z details and attached quotes
export const fetchAdminRequirements = createServerFn({ method: "POST" })
  .handler(async () => {
    try {
      // 1. Fetch all requirements not deleted
      const reqRes = await db.query(
        `SELECT 
          id, req_type, title, specification, category, quantity, location, urgency, status, created_at,
          requester_type, is_existing_member, support_id, requester_name, contact_person,
          email, phone, address, gst_number, profession
        FROM requirements
        WHERE id NOT IN (SELECT id FROM deleted_material_requirements)
        ORDER BY created_at DESC;`
      );

      // 2. Fetch all attached quotes
      const quotesRes = await db.query(
        `SELECT 
          id, requirement_id, supplier_name, contact_phone, email, COALESCE(is_email_verified, true) as is_email_verified, delivery_timeframe, specifications, status, created_at
        FROM requirement_quotes
        ORDER BY created_at DESC;`
      );

      // Group quotes by requirement_id
      const quotesByReqId: Record<string, AttachedQuote[]> = {};
      for (const row of quotesRes.rows) {
        const q: AttachedQuote = {
          id: row.id,
          requirementId: row.requirement_id,
          supplierName: row.supplier_name,
          contactPhone: row.contact_phone,
          email: row.email,
          isEmailVerified: Boolean(row.is_email_verified),
          deliveryTimeframe: row.delivery_timeframe,
          specifications: row.specifications || "",
          status: (row.status || "submitted") as "submitted" | "selected" | "rejected",
          createdAt: Number(row.created_at),
        };
        if (!quotesByReqId[row.requirement_id]) {
          quotesByReqId[row.requirement_id] = [];
        }
        quotesByReqId[row.requirement_id].push(q);
      }

      // Map requirements with their attached quotes
      const requirements: AdminRequirement[] = reqRes.rows.map((row) => ({
        id: row.id,
        reqType: (row.req_type === "service" ? "service" : "product") as "product" | "service",
        title: row.title,
        specification: row.specification,
        category: row.category || "General",
        quantity: row.quantity || "",
        location: row.location || "Surat Business Hub",
        urgency: row.urgency || "Immediate",
        status: (row.status === "Processing" || row.status === "Closed" ? row.status : "Open") as "Open" | "Processing" | "Closed",
        createdAt: Number(row.created_at),

        requesterType: (row.requester_type || "company") as "company" | "individual",
        isExistingMember: Boolean(row.is_existing_member),
        supportId: row.support_id || undefined,
        requesterName: row.requester_name || "Buyer",
        contactPerson: row.contact_person || undefined,
        email: row.email || "",
        phone: row.phone || "",
        address: row.address || "",
        gstNumber: row.gst_number || undefined,
        profession: row.profession || undefined,

        quotes: quotesByReqId[row.id] || [],
      }));

      return {
        success: true,
        requirements,
      };
    } catch (error: any) {
      console.error("Failed to fetch admin requirements:", error);
      return {
        success: false,
        requirements: [],
        error: error?.message || "Failed to load requirements.",
      };
    }
  });

// 5. Update requirement status (Open, Processing, Closed)
export const updateRequirementStatusAdmin = createServerFn({ method: "POST" })
  .validator((data: { requirementId: string; status: "Open" | "Processing" | "Closed" }) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.requirementId) {
        return { success: false, error: "Requirement ID is required." };
      }
      await db.query(
        `UPDATE requirements SET status = $1::text WHERE id = $2::text;`,
        [data.status, data.requirementId]
      );
      return { success: true, message: `Requirement status updated to ${data.status}.` };
    } catch (error: any) {
      console.error("Failed to update requirement status:", error);
      return { success: false, error: error?.message || "Failed to update status." };
    }
  });

// 6. Delete a single requirement (safe admin deletion with tracking in deleted_material_requirements)
export const deleteRequirementAdmin = createServerFn({ method: "POST" })
  .validator((data: { requirementId: string }) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.requirementId) {
        return { success: false, error: "Requirement ID is required." };
      }
      const now = Date.now();
      await db.query(
        `INSERT INTO deleted_material_requirements (id, deleted_at) VALUES ($1::text, $2::bigint) ON CONFLICT (id) DO NOTHING;`,
        [data.requirementId, now]
      );
      await db.query(`DELETE FROM requirements WHERE id = $1::text;`, [data.requirementId]);
      return { success: true, message: "Requirement deleted successfully." };
    } catch (error: any) {
      console.error("Failed to delete requirement:", error);
      return { success: false, error: error?.message || "Failed to delete requirement." };
    }
  });

// 7. Bulk Delete requirements
export const deleteRequirementsBulkAdmin = createServerFn({ method: "POST" })
  .validator((data: { requirementIds: string[] }) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.requirementIds || data.requirementIds.length === 0) {
        return { success: false, error: "No requirement IDs provided for deletion." };
      }
      const now = Date.now();
      for (const id of data.requirementIds) {
        await db.query(
          `INSERT INTO deleted_material_requirements (id, deleted_at) VALUES ($1::text, $2::bigint) ON CONFLICT (id) DO NOTHING;`,
          [id, now]
        );
      }
      await db.query(
        `DELETE FROM requirements WHERE id = ANY($1::text[]);`,
        [data.requirementIds]
      );
      return { success: true, message: `${data.requirementIds.length} requirements deleted successfully.` };
    } catch (error: any) {
      console.error("Failed to bulk delete requirements:", error);
      return { success: false, error: error?.message || "Failed to delete requirements." };
    }
  });

// 8. Update Quote Status (Submitted, Selected/Awarded, Rejected)
export const updateQuoteStatusAdmin = createServerFn({ method: "POST" })
  .validator((data: { quoteId: string; status: "submitted" | "selected" | "rejected" }) => data)
  .handler(async ({ data }) => {
    try {
      if (!data.quoteId) {
        return { success: false, error: "Quote ID is required." };
      }
      await db.query(
        `UPDATE requirement_quotes SET status = $1::text WHERE id = $2::text;`,
        [data.status, data.quoteId]
      );
      return { success: true, message: `Quotation status updated to ${data.status}.` };
    } catch (error: any) {
      console.error("Failed to update quote status:", error);
      return { success: false, error: error?.message || "Failed to update quotation." };
    }
  });
