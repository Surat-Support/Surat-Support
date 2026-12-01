import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { getCompanySession } from "@/lib/company-auth";
import { CompanyLoginPage } from "./login";

export const Route = createFileRoute("/company/")({
  component: CompanyIndexPage,
});

function CompanyIndexPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const session = getCompanySession();
    if (!session) {
      navigate({ to: "/company/login", replace: true });
    }
  }, [navigate]);

  return <CompanyLoginPage />;
}
