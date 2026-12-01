import pg from "pg";

const connectionString = typeof process !== "undefined" ? process.env?.DATABASE_URL : undefined;

class DbClient {
  private pool: pg.Pool | null = null;
  private isInitialized = false;

  getPool() {
    if (!this.pool) {
      if (!connectionString) {
        throw new Error("DATABASE_URL env variable is missing on server");
      }
      const isLocal = connectionString.includes("localhost") || connectionString.includes("127.0.0.1");
      this.pool = new pg.Pool({ 
        connectionString,
        ssl: isLocal ? false : { rejectUnauthorized: false },
        max: 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 10000,
      });
    }
    return this.pool;
  }

  async query(text: string, params?: any[]) {
    const pool = this.getPool();
    await this.init();
    return pool.query(text, params);
  }

  async init() {
    if (this.isInitialized) return;
    try {
      console.log("Initializing database tables...");
      const pool = this.getPool();
      
      // 1. Create settings table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);

      // 2. Create categories table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS categories (
          name TEXT PRIMARY KEY,
          description TEXT NOT NULL,
          icon TEXT NOT NULL
        );
      `);

      // Seed all mandatory & essential default categories if missing
      const defaultCats: [string, string, string][] = [
        ["TMT Bars", "High-strength concrete reinforcement TMT bars & steel rebar", "🏗️"],
        ["Structural Steel", "Heavy steel beams, columns, MS angles, channels, joists & plates", "⚙️"],
        ["Roofing Sheets", "GI, color-coated, polycarbonate, PUF insulated & industrial profile sheets", "🏭"],
        ["Cement & Concrete", "OPC, PPC, slag cement & bulk cement supply for heavy structures", "🧱"],
        ["RMC (Ready Mix Concrete)", "Industrial grade ready-mix concrete, batching plants & concrete pump services", "🚛"],
        ["Bricks & AAC Blocks", "Fly ash bricks, red clay bricks, solid concrete blocks & lightweight AAC blocks", "🧱"],
        ["GIMS Pipe & Tubes", "Galvanized Iron, Mild Steel, ERW, seamless carbon steel pipes & tubes", "🔘"],
        ["GIMS Sheet & Plates", "GI, CR, HR, MS plates & sheets for heavy industrial fabrication", "🪙"],
        ["SS Pipe & Plates", "Stainless steel SS 304, 316, 316L pipes, tubes, sheets, flanges & fittings", "⛓️"],
        ["Industrial Hardware & Fasteners", "High-tensile bolts, nuts, washers, anchor fasteners, power tools & workshop supplies", "🛠️"],
        ["Industrial Valves & Actuators", "Ball, gate, globe, butterfly, check, control & safety relief valves", "🎛️"],
        ["Fabrication & Machining", "Heavy structural steel fabrication, pressure vessels, CNC machining & lathe works", "⚙️"],
        ["Industrial Gases & Cylinders", "Bulk Oxygen, Nitrogen, Argon, CO2, Acetylene & specialty gases", "🛢️"],
        ["Chemicals & Petrochemicals", "Industrial chemicals, solvents, acids, process chemicals & specialty additives", "🧪"],
        ["Industrial Paints & Coatings", "Epoxy floor coatings, PU paints, anti-corrosive primers & fire-retardant paints", "🎨"],
        ["Electrical & Switchgear", "LT/HT panels, transformers, switchgear, heavy industrial cabling, motors & drives", "⚡"],
        ["Instrumentation & Automation", "PLC, SCADA, industrial sensors, flow meters, transmitters & control panels", "🔌"],
        ["Safety & PPE Equipment", "ISI/CE certified safety helmets, shoes, fire suits, safety harnesses, goggles & gloves", "🦺"],
        ["Fire Fighting & Safety Systems", "Fire hydrants, extinguishers, foam systems, automatic sprinkler networks & alarms", "🧯"],
        ["Logistics & Heavy Transport", "Heavy trailers, container transport, bulk chemical tankers, flatbeds & cargo freight", "🚚"],
        ["Cranes & Heavy Equipment Rental", "Telescopic cranes 50T-250T, Hydra cranes, JCBs, forklifts, boom lifts & trailers", "🏗️"],
        ["Manpower & Labour Contractors", "Certified welders, fitters, riggers, electricians, plant operators & un-skilled manpower", "👷"],
        ["Security & Guard Services", "PSARA certified industrial security guards, armed security, 24/7 patrolling & CCTV surveillance", "🛡️"],
        ["Housekeeping & Facility Management", "Industrial plant housekeeping, deep cleaning, waste management & sanitization", "🧹"],
        ["Water Supply & RO Plants", "Bulk industrial water tanker supply, commercial RO plants, DM plants & wastewater treatment", "💧"],
        ["Rental Warehouse & Godown", "Industrial sheds, logistics warehousing, covered storage spaces & commercial open yards", "🏢"],
        ["Rental Accommodation & Labor Colony", "Labor colonies, worker housing, staff quarters, executive bachelor flats & residential leases", "🏡"],
        ["Guest House & Corporate Hotels", "Corporate executive guest houses, AC lodging, hotel rooms & boarding facilities", "🏨"],
        ["Industrial Catering & Canteen", "Plant shift canteen contracts, packed executive meals, tiffin services & bulk catering", "🍽️"],
        ["Civil Construction Contractors", "Turnkey industrial civil contractors, heavy plant foundations, roads, drains & PEB sheds", "🚧"],
        ["Scrap & Metal Recycling", "MS, SS, copper, aluminum industrial scrap buyers, plant dismantling & recycling", "♻️"],
        ["Insulation & Refractory Works", "Thermal hot/cold insulation, rockwool, acoustic lagging, refractory bricks & cladding", "🧱"],
        ["Industrial Pumps & Motors", "Centrifugal, chemical process, slurry, high-pressure submersible pumps & electric motors", "⚙️"],
        ["Construction Shuttering & Scaffolding", "Cuplock scaffolding, H-frames, shuttering plywood, steel plates, props & jacks rental", "🪜"],
        ["Plumbing & Pipeline Contractors", "Industrial piping erection, CPVC/UPVC/HDPE pipe laying & fire pipeline networks", "🔧"],
        ["Testing, Calibration & Inspection", "NDT testing, hydro testing, pressure vessel calibration & third-party quality inspection", "🔬"],
        ["IT, CCTV & Telecom Solutions", "Industrial CCTV networks, biometrics, access control systems, fiber optics & IT hardware", "💻"],
        ["Environment & Waste Management", "Hazardous chemical waste disposal, ETP/STP plant operations & GPCB compliance", "🌿"],
        ["Pest Control & Fumigation", "Industrial pest management, warehouse fumigation, anti-termite treatment & rodent control", "🧴"],
        ["Courier & Cargo Services", "Express domestic/international courier, document dispatch, parcel cargo & sample delivery", "📦"],
        ["Solar & Renewable Energy", "Rooftop industrial solar plant installation, solar panels, inverters & maintenance", "☀️"],
        ["Packaging Materials & Wooden Pallets", "Heavy wooden pallets, corrugated boxes, stretch film, strap rolls & industrial packaging", "📦"],
        ["Air Conditioning & Ventilation", "Industrial HVAC systems, chillers, ducting, exhaust blowers & plant ventilation", "❄️"],
        ["Welding Equipment & Consumables", "TIG/MIG/Arc welding machines, electrodes, welding wires, cutting nozzles & accessories", "🧑‍🏭"],
        ["Environmental Clearance & GPCB Compliance", "EC from SEIAA/SEAC, CTE & CCA fresh/renewal, Rule 9 CPCB permissions, Product Mix & Pollution load certifications", "📜"],
        ["Stack & Ambient Air Monitoring", "Ambient air quality (NAAQM), flue & process gas stack emission, GHG monitoring & workplace Form 37 testing", "💨"],
        ["Water & Wastewater Analysis Lab", "Water & wastewater monitoring, ETP/STP effluent testing, drinking water IS 10500:2012 & microbial biological analysis", "🧪"],
        ["Hazardous Waste Management & Rule 9", "Hazardous waste sampling & analysis, CPCB Rule 9 utilization trials, SOP preparation & disposal compliance", "☣️"],
        ["Coal, Fuel & Soil Testing Lab", "Proximate & ultimate analysis of Coal, Bio-Coal, Briquette, fuel analysis, soil & sediments testing", "🔬"],
        ["Product Purity & Chemical Assay Testing", "Inorganic & organic chemical product purity check, assay testing, microbial & analytical laboratory tests", "⚗️"],
        ["Environmental Audit & Monitoring (ARC)", "Half-yearly EC compliance reporting, EMS adequacy certificates & ARC periodic monitoring for GPCB/CPCB", "📊"]
      ];

      for (const [name, desc, icon] of defaultCats) {
        await pool.query(`
          INSERT INTO categories (name, description, icon)
          VALUES ($1::text, $2::text, $3::text)
          ON CONFLICT (name) DO UPDATE SET
            description = EXCLUDED.description,
            icon = CASE 
              WHEN categories.icon LIKE 'data:%' THEN categories.icon
              ELSE EXCLUDED.icon
            END;
        `, [name, desc, icon]);
      }
      console.log("Categories checked and ensured.");

      // 3. Create businesses table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS businesses (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          business TEXT NOT NULL,
          category TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          location TEXT NOT NULL,
          status TEXT NOT NULL,
          description TEXT NOT NULL,
          sectors JSONB NOT NULL,
          whatsapp TEXT NOT NULL,
          gst_number TEXT,
          aadhar_number TEXT NOT NULL,
          establish_year TEXT NOT NULL,
          company_address TEXT NOT NULL,
          company_address_link TEXT,
          godown_address TEXT,
          godown_address_link TEXT,
          unique_id TEXT,
          timestamp BIGINT NOT NULL
        );
        ALTER TABLE businesses ADD COLUMN IF NOT EXISTS unique_id TEXT;
        ALTER TABLE businesses ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb;
        ALTER TABLE businesses ADD COLUMN IF NOT EXISTS website TEXT;
        ALTER TABLE businesses ADD COLUMN IF NOT EXISTS logo TEXT;
      `);

      // 4. Create inquiries table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS inquiries (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          email TEXT,
          message TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          timestamp BIGINT NOT NULL
        );
        ALTER TABLE inquiries ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
      `);

      // 5. Create feedbacks table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS feedbacks (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          rating INT NOT NULL,
          feedback TEXT NOT NULL,
          status TEXT DEFAULT 'pending',
          timestamp BIGINT NOT NULL
        );
        ALTER TABLE feedbacks ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
      `);

      // 6. Create deleted items tables
      await pool.query(`
        CREATE TABLE IF NOT EXISTS deleted_businesses (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_categories (
          name TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_services_websites (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_inquiries (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_feedbacks (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_accountant_applications (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_employer_requirements (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS deleted_material_requirements (
          id TEXT PRIMARY KEY,
          deleted_at BIGINT NOT NULL
        );
      `);

      // 7. Create services_websites table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS services_websites (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          tagline TEXT,
          category TEXT NOT NULL,
          description TEXT NOT NULL,
          url TEXT NOT NULL,
          thumbnail_url TEXT,
          tags JSONB NOT NULL DEFAULT '[]',
          features JSONB NOT NULL DEFAULT '[]',
          status TEXT NOT NULL DEFAULT 'active',
          featured BOOLEAN NOT NULL DEFAULT false,
          display_order INT NOT NULL DEFAULT 0,
          created_at BIGINT NOT NULL
        );
      `);

      // 8. Create accountant_applications table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS accountant_applications (
          id TEXT PRIMARY KEY,
          first_name TEXT NOT NULL,
          middle_name TEXT,
          last_name TEXT NOT NULL,
          full_name TEXT NOT NULL,
          mobile TEXT NOT NULL,
          whatsapp TEXT,
          email TEXT NOT NULL,
          is_email_verified BOOLEAN NOT NULL DEFAULT false,
          age INT NOT NULL,
          gender TEXT NOT NULL,
          address TEXT NOT NULL,
          preferred_location TEXT NOT NULL,
          custom_location TEXT,
          highest_qualification TEXT NOT NULL,
          custom_qualification TEXT,
          graduation_course TEXT NOT NULL,
          university_name TEXT,
          passing_year TEXT NOT NULL,
          percentage_cgpa TEXT,
          is_currently_studying BOOLEAN NOT NULL DEFAULT false,
          total_experience TEXT NOT NULL,
          software_experience JSONB NOT NULL DEFAULT '[]',
          custom_software TEXT,
          excel_skill_level TEXT NOT NULL,
          accounting_skills JSONB NOT NULL DEFAULT '[]',
          custom_skills TEXT,
          has_gst_experience BOOLEAN NOT NULL DEFAULT false,
          gst_experience_years TEXT,
          has_tally_experience BOOLEAN NOT NULL DEFAULT false,
          tally_experience_years TEXT,
          previous_company TEXT,
          job_designation TEXT,
          work_duration TEXT,
          previous_job_location TEXT,
          main_responsibilities TEXT,
          reason_for_leaving TEXT,
          availability TEXT NOT NULL,
          custom_availability TEXT,
          resume_file JSONB,
          education_file JSONB,
          id_proof_file JSONB,
          photo_file JSONB,
          employment_proof_file JSONB,
          skill_cert_file JSONB,
          declaration_confirmed BOOLEAN NOT NULL DEFAULT true,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at BIGINT NOT NULL
        );
      `);

      // 9. Create employer_requirements table
      await pool.query(`
        CREATE TABLE IF NOT EXISTS employer_requirements (
          id TEXT PRIMARY KEY,
          company_name TEXT NOT NULL,
          industry_sector TEXT NOT NULL,
          custom_industry TEXT,
          company_address TEXT NOT NULL,
          pincode TEXT,
          gstin TEXT NOT NULL,
          website TEXT,
          official_email TEXT NOT NULL,
          is_email_verified BOOLEAN NOT NULL DEFAULT false,
          accountants_count TEXT NOT NULL,
          custom_accountants_count TEXT,
          job_designation TEXT NOT NULL,
          custom_designation TEXT,
          experience_required TEXT NOT NULL,
          min_qualification TEXT NOT NULL,
          custom_qualification TEXT,
          skills_required JSONB NOT NULL DEFAULT '[]',
          custom_skills TEXT,
          working_hours TEXT NOT NULL,
          working_days TEXT NOT NULL,
          custom_working_days TEXT,
          joining_requirement TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'pending',
          created_at BIGINT NOT NULL
        );
      `);

      // 10. Create candidate_documents table for storing actual student-uploaded credentials (PDFs, images)
      await pool.query(`
        CREATE TABLE IF NOT EXISTS candidate_documents (
          id TEXT PRIMARY KEY,
          candidate_id TEXT NOT NULL,
          doc_key TEXT NOT NULL,
          file_name TEXT NOT NULL,
          file_type TEXT NOT NULL,
          file_size TEXT,
          data_url TEXT NOT NULL,
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_cand_docs_cand_id ON candidate_documents (candidate_id);
      `);

      // 11. Create requirements table for buyer/company material and service requirements
      await pool.query(`
        CREATE TABLE IF NOT EXISTS requirements (
          id TEXT PRIMARY KEY,
          req_type TEXT NOT NULL DEFAULT 'product',
          title TEXT NOT NULL,
          specification TEXT NOT NULL,
          category TEXT,
          quantity TEXT,
          location TEXT,
          urgency TEXT DEFAULT 'Immediate',
          requester_type TEXT NOT NULL DEFAULT 'company',
          is_existing_member BOOLEAN NOT NULL DEFAULT false,
          support_id TEXT,
          requester_name TEXT NOT NULL,
          contact_person TEXT,
          email TEXT NOT NULL,
          phone TEXT NOT NULL,
          address TEXT NOT NULL,
          gst_number TEXT,
          profession TEXT,
          status TEXT NOT NULL DEFAULT 'Open',
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_requirements_created_at ON requirements (created_at DESC);

        -- 12. Create requirement_quotes table for quotation requests submitted by suppliers
        CREATE TABLE IF NOT EXISTS requirement_quotes (
          id TEXT PRIMARY KEY,
          requirement_id TEXT NOT NULL,
          supplier_name TEXT NOT NULL,
          contact_phone TEXT NOT NULL,
          email TEXT NOT NULL,
          is_email_verified BOOLEAN DEFAULT TRUE,
          delivery_timeframe TEXT NOT NULL,
          specifications TEXT,
          status TEXT NOT NULL DEFAULT 'submitted',
          created_at BIGINT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_req_quotes_req_id ON requirement_quotes (requirement_id);
        ALTER TABLE requirement_quotes ADD COLUMN IF NOT EXISTS is_email_verified BOOLEAN DEFAULT TRUE;
      `);

      // Seed default demo websites only on initial setup
      const webCheck = await pool.query(`SELECT value FROM settings WHERE key = 'servicesWebsitesSeeded';`);
      if (webCheck.rows.length === 0) {
        const webCountRes = await pool.query(`SELECT COUNT(*) FROM services_websites;`);
        if (parseInt(webCountRes.rows[0].count, 10) === 0) {
          console.log("Seeding default demo business websites in database...");
          const defaultWebsites = [
            {
              id: "demo-web-1",
              title: "AKS Engineering & Heavy Fabrication",
              tagline: "Turnkey Heavy Industrial Fabrication & Piping Portal",
              category: "Fabrication & Engineering",
              description: "A comprehensive industrial web application with interactive product catalogs, equipment capabilities showroom, client testimonial section, and 1-click RFQ (Request For Quotation) system integrated with WhatsApp.",
              url: "https://dahejsupport.com/directory?category=Fabrication",
              thumbnail_url: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1200&q=80",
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
              display_order: 1,
              created_at: Date.now() - 5 * 24 * 60 * 60 * 1000
            },
            {
              id: "demo-web-2",
              title: "ChemTech Petrochemicals & Solvents",
              tagline: "B2B Bulk Chemical Distribution & Safety Portal",
              category: "Chemicals & Petrochemicals",
              description: "A dedicated B2B chemical trading web portal featuring MSDS document downloads, real-time chemical grade filtering, tank storage specifications, and instant sales representative contact.",
              url: "https://dahejsupport.com/directory?category=Petroleum+%26+Gas+Services",
              thumbnail_url: "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1200&q=80",
              tags: ["Chemical Portal", "MSDS Download", "Bulk Order Form", "B2B Gateway"],
              features: [
                "Comprehensive Product Grade & Purity Matrix",
                "Direct Chemical Inquiry & Sample Request Form",
                "Dangerous Goods Safety Specifications Viewer",
                "Instant WhatsApp Sales & Dispatch Hotline"
              ],
              status: "active",
              featured: true,
              display_order: 2,
              created_at: Date.now() - 4 * 24 * 60 * 60 * 1000
            },
            {
              id: "demo-web-3",
              title: "Surat Fleet Logistics & Crane Rental",
              tagline: "Industrial Transport & 50T-250T Crane Rental Booking",
              category: "Logistics & Transport",
              description: "Dynamic logistics company website with live fleet showcase, online heavy crane rental booking calculator, route coverage map across Gujarat, and 24/7 driver emergency support.",
              url: "https://dahejsupport.com/directory?category=Rental+Warehouse",
              thumbnail_url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
              tags: ["Fleet Tracking", "Crane Rental", "Online Booking", "24/7 Support"],
              features: [
                "Instant Freight & Crane Capacity Calculator",
                "50T to 250T Crane Fleet Technical Specs",
                "1-Click Dispatcher & Trailer Booking",
                "Live GIDC Route Coverage & Yard Location"
              ],
              status: "active",
              featured: true,
              display_order: 3,
              created_at: Date.now() - 3 * 24 * 60 * 60 * 1000
            },
            {
              id: "demo-web-4",
              title: "Shree Rang Valve & Industrial Hardware",
              tagline: "500+ Industrial Valves, Flanges & Gaskets Catalog",
              category: "Industrial Hardware",
              description: "High-performance digital catalog website with live search across 500+ valve and pipe fitting models, pressure class filters, CAD spec downloads, and direct dealer distributor locator.",
              url: "https://dahejsupport.com/directory?category=Industrial+Valves",
              thumbnail_url: "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?auto=format&fit=crop&w=1200&q=80",
              tags: ["500+ Items Catalog", "Valve Filtering", "CAD Specs", "Dealer Locator"],
              features: [
                "Instant Size (15mm-600mm) & Class Filter",
                "Multi-Item Bulk RFQ Quotation Cart",
                "Automated Material Test Certificate Viewer",
                "Direct Factory Dispatch WhatsApp Link"
              ],
              status: "active",
              featured: false,
              display_order: 4,
              created_at: Date.now() - 2 * 24 * 60 * 60 * 1000
            },
            {
              id: "demo-web-5",
              title: "Sarvottam Industrial Catering & Guest House",
              tagline: "Daily Plant Canteen Meals & Executive Stay Booking",
              category: "Hospitality & Food",
              description: "Modern hospitality website for industrial canteens and guest houses in Surat Business Hub. Features meal subscription plans, hygiene compliance gallery, room availability check, and corporate billing.",
              url: "https://dahejsupport.com/directory?category=Guest+House+%26+Hotels",
              thumbnail_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
              tags: ["Catering Subscription", "Guest House Booking", "FSSAI Certified", "Corporate Billing"],
              features: [
                "Daily Shift Canteen Menu & Calorie Breakdown",
                "Executive AC Rooms Virtual Tour & Booking",
                "Monthly Labor Camp Food Contract Calculator",
                "Online GST Billing & Food Safety Certificates"
              ],
              status: "active",
              featured: false,
              display_order: 5,
              created_at: Date.now() - 1 * 24 * 60 * 60 * 1000
            },
            {
              id: "demo-web-6",
              title: "Surat SafeGuard Industrial Security",
              tagline: "PSARA Licensed Industrial Security & CCTV Command",
              category: "Security & Facility",
              description: "Professional security contractor website featuring verified guard deployment packages, industrial patrolling protocols, surveillance system installation showcase, and client review dashboard.",
              url: "https://dahejsupport.com/directory?category=Security+Force",
              thumbnail_url: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=1200&q=80",
              tags: ["Industrial Security", "PSARA Certified", "CCTV Command", "Quick Quotation"],
              features: [
                "Custom Guard Shift & Deployment Estimator",
                "24/7 CCTV & Patrolling Command Specs",
                "Verified Gunman & Bouncer Request Option",
                "Immediate Emergency Industrial Hotline"
              ],
              status: "active",
              featured: false,
              display_order: 6,
              created_at: Date.now()
            }
          ];

          for (const item of defaultWebsites) {
            await pool.query(`
              INSERT INTO services_websites (
                id, title, tagline, category, description, url, thumbnail_url,
                tags, features, status, featured, display_order, created_at
              ) VALUES (
                $1::text, $2::text, $3::text, $4::text, $5::text, $6::text, $7::text,
                $8::jsonb, $9::jsonb, $10::text, $11::boolean, $12::int, $13::bigint
              )
              ON CONFLICT (id) DO NOTHING;
            `, [
              item.id,
              item.title,
              item.tagline,
              item.category,
              item.description,
              item.url,
              item.thumbnail_url,
              JSON.stringify(item.tags),
              JSON.stringify(item.features),
              item.status,
              item.featured,
              item.display_order,
              item.created_at
            ]);
          }
          console.log("Default demo websites seeded successfully.");
        }
        await pool.query(`
          INSERT INTO settings (key, value)
          VALUES ('servicesWebsitesSeeded', 'true')
          ON CONFLICT (key) DO NOTHING;
        `);
      }

      this.isInitialized = true;
      console.log("Database tables initialized successfully.");
    } catch (error) {
      console.error("Failed to initialize database tables:", error);
      throw error; // Propagate the error so query knows init failed
    }
  }
}

export const db = new DbClient();
export default db;
