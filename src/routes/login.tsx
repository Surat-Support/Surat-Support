import { createFileRoute } from "@tanstack/react-router";
import { CompanyLoginPage } from "./company/login";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Company Login — Surat Support" },
      { name: "description", content: "Login portal for approved Surat Support businesses." },
    ],
  }),
  component: CompanyLoginPage,
});
