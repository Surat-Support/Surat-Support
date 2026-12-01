import { createServerFn } from "@tanstack/react-start";
import { db } from "./db-server";
import { CompanySession } from "./company-auth";

export interface UpdateCompanyProfileInput {
  companyId: string;
  uniqueId: string;
  email: string;
  business: string;
  name: string;
  category: string;
  sectors: string[];
  description: string;
  phone: string;
  whatsapp?: string;
  website?: string;
  logo?: string;
  companyAddress: string;
  companyAddressLink?: string;
  establishYear?: string;
  gstNumber?: string;
  photos: string[];
}

// 1. Fetch current live company profile from database
export const fetchCompanyProfile = createServerFn({ method: "POST" })
  .validator((data: { companyId: string; uniqueId: string }) => data)
  .handler(async ({ data }) => {
    const { companyId, uniqueId } = data;
    if (!companyId || !uniqueId) {
      return { success: false, error: "Missing company identifiers." };
    }

    try {
      const cleanUniqueId = uniqueId.toUpperCase().replace(/\s+/g, "").replace(/-/g, "/");
      const withPrefix = cleanUniqueId.startsWith("DS/")
        ? cleanUniqueId
        : `DS/${cleanUniqueId.replace(/^DS/i, "").replace(/^\/+/, "")}`;
      const withoutPrefix = cleanUniqueId.replace(/^DS\//i, "");

      const res = await db.query(
        `SELECT id, name, business, category, phone, email, location, status, unique_id, company_address, company_address_link, godown_address, godown_address_link, whatsapp, gst_number, establish_year, description, sectors, photos, website, logo
         FROM businesses
         WHERE (id = $1::text)
           AND (
             UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $2
             OR UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $3
           )
         LIMIT 1;`,
        [companyId, withPrefix, withoutPrefix]
      );

      const company = res.rows[0];
      if (!company) {
        return { success: false, error: "Company profile not found in database." };
      }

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

      const companyDisplayName = (company.business || company.name || "Approved Business").trim();

      const profile: CompanySession = {
        id: company.id,
        name: company.name || "",
        business: company.business?.trim() || companyDisplayName,
        category: company.category || "Industrial Business",
        phone: company.phone || "",
        email: company.email?.trim() || "",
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
      };

      return { success: true, company: profile };
    } catch (err: any) {
      console.error("fetchCompanyProfile error:", err);
      return { success: false, error: err.message || "Failed to load company profile." };
    }
  });

// 2. Update company profile in database
export const updateCompanyProfile = createServerFn({ method: "POST" })
  .validator((data: UpdateCompanyProfileInput) => data)
  .handler(async ({ data }) => {
    const {
      companyId,
      uniqueId,
      email,
      business,
      name,
      category,
      sectors,
      description,
      phone,
      whatsapp,
      website,
      logo,
      companyAddress,
      companyAddressLink,
      establishYear,
      gstNumber,
      photos,
    } = data;

    if (!companyId || !uniqueId) {
      return { success: false, error: "Missing company authentication credentials." };
    }

    if (!business || !business.trim()) {
      return { success: false, error: "Company / Business Name cannot be empty." };
    }

    try {
      const cleanUniqueId = uniqueId.toUpperCase().replace(/\s+/g, "").replace(/-/g, "/");
      const withPrefix = cleanUniqueId.startsWith("DS/")
        ? cleanUniqueId
        : `DS/${cleanUniqueId.replace(/^DS/i, "").replace(/^\/+/, "")}`;
      const withoutPrefix = cleanUniqueId.replace(/^DS\//i, "");

      // Ensure sectors is clean array
      const safeSectors = Array.isArray(sectors) ? sectors.filter(Boolean) : [];
      if (category && !safeSectors.includes(category)) {
        safeSectors.unshift(category);
      }

      // Ensure photos is clean array of strings, strictly max 5 photos
      const safePhotos = (Array.isArray(photos) ? photos.filter((p) => typeof p === "string" && p.trim().length > 0) : []).slice(0, 5);

      const cleanBusiness = business.trim();
      const cleanName = (name || cleanBusiness).trim();
      const cleanCategory = (category || safeSectors[0] || "Industrial Business").trim();
      const cleanDesc = (description || "").trim();
      const cleanPhone = (phone || "").trim();
      const cleanWhatsapp = (whatsapp || cleanPhone).trim();
      const cleanWebsite = (website || "").trim();
      const cleanLogo = (logo || "").trim();
      const cleanAddress = (companyAddress || "").trim();
      const cleanAddressLink = (companyAddressLink || "").trim();
      const cleanYear = (establishYear || "").trim();
      const cleanGst = (gstNumber || "").trim().toUpperCase();

      const query = `
        UPDATE businesses
        SET 
          business = $1::text,
          name = $2::text,
          category = $3::text,
          sectors = $4::jsonb,
          description = $5::text,
          phone = $6::text,
          whatsapp = $7::text,
          website = $8::text,
          company_address = $9::text,
          company_address_link = $10::text,
          location = $9::text,
          establish_year = $11::text,
          gst_number = $12::text,
          photos = $13::jsonb,
          logo = $14::text
        WHERE id = $15::text
          AND (
            UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $16
            OR UPPER(TRIM(REPLACE(REPLACE(COALESCE(unique_id, ''), ' ', ''), '-', '/'))) = $17
          )
        RETURNING *;
      `;

      const values = [
        cleanBusiness,
        cleanName,
        cleanCategory,
        JSON.stringify(safeSectors),
        cleanDesc,
        cleanPhone,
        cleanWhatsapp,
        cleanWebsite,
        cleanAddress,
        cleanAddressLink,
        cleanYear,
        cleanGst,
        JSON.stringify(safePhotos),
        cleanLogo,
        companyId,
        withPrefix,
        withoutPrefix,
      ];

      const res = await db.query(query, values);

      if (res.rowCount === 0) {
        return {
          success: false,
          error: "Permission denied or company record could not be updated.",
        };
      }

      const updatedRow = res.rows[0];

      let parsedSectors: string[] = [];
      if (Array.isArray(updatedRow.sectors)) {
        parsedSectors = updatedRow.sectors;
      } else if (typeof updatedRow.sectors === "string") {
        try {
          parsedSectors = JSON.parse(updatedRow.sectors);
        } catch {
          parsedSectors = safeSectors;
        }
      }

      let parsedPhotos: string[] = [];
      if (Array.isArray(updatedRow.photos)) {
        parsedPhotos = updatedRow.photos;
      } else if (typeof updatedRow.photos === "string") {
        try {
          parsedPhotos = JSON.parse(updatedRow.photos);
        } catch {
          parsedPhotos = safePhotos;
        }
      }

      const updatedSession: CompanySession = {
        id: updatedRow.id,
        name: updatedRow.name || cleanName,
        business: updatedRow.business?.trim() || cleanBusiness,
        category: updatedRow.category || cleanCategory,
        phone: updatedRow.phone || cleanPhone,
        email: updatedRow.email?.trim() || email,
        location: updatedRow.location || cleanAddress,
        status: updatedRow.status || "approved",
        uniqueId: updatedRow.unique_id,
        companyAddress: updatedRow.company_address || cleanAddress,
        companyAddressLink: updatedRow.company_address_link || cleanAddressLink,
        godownAddress: updatedRow.godown_address || "",
        godownAddressLink: updatedRow.godown_address_link || "",
        whatsapp: updatedRow.whatsapp || cleanWhatsapp,
        gstNumber: updatedRow.gst_number || cleanGst,
        establishYear: updatedRow.establish_year || cleanYear,
        description: updatedRow.description || cleanDesc,
        sectors: parsedSectors,
        photos: parsedPhotos,
        website: updatedRow.website || cleanWebsite,
        logo: updatedRow.logo || cleanLogo,
        loginTime: Date.now(),
      };

      return {
        success: true,
        message: "Company profile updated successfully!",
        company: updatedSession,
      };
    } catch (err: any) {
      console.error("updateCompanyProfile error:", err);
      return {
        success: false,
        error: err.message || "Failed to update company profile in database.",
      };
    }
  });
