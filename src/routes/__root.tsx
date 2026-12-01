import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Send, PlusCircle } from "lucide-react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "../components/site-header";
import { SiteFooter } from "../components/site-footer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Surat Support — Surat Industrial Area Business Directory & Requirements" },
      { name: "description", content: "Find verified suppliers, contractors and service providers across the Surat industrial area. Post industrial material & service requirements and get competitive quotations." },
      { name: "keywords", content: "Surat, Surat Business Hub, Surat Support, Industrial Directory, Bharuch, Gujarat, Industrial Suppliers, Chemical, Petrochemicals, Fabrication, Logistics, Crane Rental, Requirements, Quotations" },
      { property: "og:title", content: "Surat Support — Surat Industrial Business Directory & Requirements" },
      { property: "og:description", content: "World's First Smart Industrial Support & Verified B2B Business Directory for Surat Business Hub Gujarat. Search suppliers and post requirements." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://www.dahejsupport.com/" },
      { property: "og:site_name", content: "Surat Support" },
      { property: "og:image", content: "https://www.dahejsupport.com/og-image.jpg" },
      { property: "og:image:secure_url", content: "https://www.dahejsupport.com/og-image.jpg" },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Surat Support Industrial B2B Platform" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Surat Support — Surat Industrial Business Directory" },
      { name: "twitter:description", content: "Find verified industrial suppliers and submit material/service requirements across Surat Business Hub." },
      { name: "twitter:image", content: "https://www.dahejsupport.com/og-image.jpg" },
      { name: "twitter:url", content: "https://www.dahejsupport.com/" },
      { name: "theme-color", content: "#081324" },
      { name: "google-site-verification", content: "google4a51f103da57999f" },
    ],
    links: [
      {
        rel: "canonical",
        href: "https://www.dahejsupport.com/",
      },
      {
        rel: "manifest",
        href: "/manifest.json",
      },
      {
        rel: "apple-touch-icon",
        href: "/favicon-square.png",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://www.dahejsupport.com/#organization",
        "name": "Surat Support",
        "url": "https://www.dahejsupport.com",
        "logo": "https://www.dahejsupport.com/og-image.jpg",
        "description": "World's First Smart Industrial Support & Verified B2B Business Directory for Surat Business Hub Gujarat.",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Dahej GIDC",
          "addressLocality": "Bharuch",
          "addressRegion": "Gujarat",
          "postalCode": "392130",
          "addressCountry": "IN"
        },
        "contactPoint": {
          "@type": "ContactPoint",
          "telephone": "+91-9601574966",
          "contactType": "customer service",
          "availableLanguage": ["English", "Hindi", "Gujarati"]
        }
      },
      {
        "@type": "WebSite",
        "@id": "https://www.dahejsupport.com/#website",
        "url": "https://www.dahejsupport.com",
        "name": "Surat Support",
        "description": "Verified Industrial Suppliers, Contractors & Requirements Portal in Surat Business Hub.",
        "publisher": { "@id": "https://www.dahejsupport.com/#organization" },
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://www.dahejsupport.com/directory?q={search_term_string}",
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const location = useLocation();
  const isStandaloneRoute = 
    location.pathname.startsWith("/admin") || 
    location.pathname.startsWith("/company") || 
    location.pathname === "/login";

  if (isStandaloneRoute) {
    return (
      <QueryClientProvider client={queryClient}>
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          <main className="flex-1 flex flex-col">
            <Outlet />
          </main>
        </div>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col overflow-x-hidden">
        <SiteHeader />
        <main className="flex-1">
          {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
          <Outlet />
        </main>
        <SiteFooter />
        
        {/* Floating Action Buttons Container - LEFT SIDE (New Features: Give Quotations & Add Requirement) */}
        <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex flex-col items-start gap-2 sm:gap-3 pointer-events-none">
          {/* Give Quotations Button (Top on Left - WhatsApp style green) */}
          <Link
            to="/requirements"
            className="pointer-events-auto flex h-10 sm:h-12 w-auto items-center gap-1.5 sm:gap-2 rounded-full bg-[#25D366] hover:bg-[#20ba5a] px-3 sm:px-4 py-2 sm:py-2.5 text-white shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 text-xs sm:text-sm font-bold"
            aria-label="Give Quotations"
            title="View Requirements & Submit Quotations"
          >
            <Send className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
            <span>Give Quotations</span>
          </Link>

          {/* Add Your Requirement Button (Bottom on Left - Orange matching List Business) */}
          <a
            href="/requirements?action=post"
            className="pointer-events-auto flex h-10 sm:h-12 w-auto items-center gap-1.5 sm:gap-2 rounded-full bg-accent hover:bg-accent/90 px-3 sm:px-4 py-2 sm:py-2.5 text-white shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 text-xs sm:text-sm font-bold"
            aria-label="Add Your Requirement"
            title="Post Your Material or Service Requirement"
          >
            <PlusCircle className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 stroke-white" />
            <span>Add Requirement</span>
          </a>
        </div>

        {/* Floating Action Buttons Container - RIGHT SIDE (WhatsApp & List Business) */}
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2 sm:gap-3 pointer-events-none">
          {/* WhatsApp Button (Top) */}
          <a
            href="https://wa.me/919601574966?text=Hello%20Surat%20Support,%20I%20want%20to%20know%20more%20about%20your%20services."
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto flex h-10 sm:h-12 w-auto items-center gap-1.5 sm:gap-2 rounded-full bg-[#25D366] px-3 sm:px-4 py-2 sm:py-2.5 text-white shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 text-xs sm:text-sm font-bold"
            aria-label="Chat on WhatsApp"
          >
            <svg
              className="h-4 w-4 sm:h-5 sm:w-5 fill-white shrink-0"
              viewBox="0 0 448 512"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-5.5-2.8-23.4-8.6-44.6-27.5-16.5-14.7-27.6-32.8-30.8-38.3-3.2-5.5-.3-8.5 2.5-11.2 2.5-2.5 5.5-6.5 8.3-9.7 2.8-3.2 3.7-5.5 5.6-9.2 1.9-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 13.2 5.7 23.6 9.2 31.7 11.7 14 4.5 26.7 3.8 36.8 2.3 11.3-1.7 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z" />
            </svg>
            <span>WhatsApp</span>
          </a>

          {/* List Your Business Button (Bottom) */}
          <Link
            to="/list-business"
            className="pointer-events-auto flex h-10 sm:h-12 w-auto items-center gap-1.5 sm:gap-2 rounded-full bg-accent px-3 sm:px-4 py-2 sm:py-2.5 text-white shadow-xl transition-all duration-300 hover:scale-105 active:scale-95 text-xs sm:text-sm font-bold"
            aria-label="List Your Business"
          >
            <svg
              className="h-4 w-4 sm:h-5 sm:w-5 stroke-current shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
              <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
              <line x1="12" y1="11" x2="12" y2="17" />
              <line x1="9" y1="14" x2="15" y2="14" />
            </svg>
            <span>List Business</span>
          </Link>
        </div>
      </div>
    </QueryClientProvider>
  );
}
