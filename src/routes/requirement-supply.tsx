import { createFileRoute } from "@tanstack/react-router";
import { RequirementsPage } from "./requirements";

export const Route = createFileRoute("/requirement-supply")({
  head: () => ({
    meta: [
      { title: "Requirement & Supply — Surat Support" },
      { name: "description", content: "Post industrial requirements and get direct quotes from verified suppliers across Surat Business Hub, Bharuch & Vilayat GIDC." },
    ],
  }),
  component: RequirementsPage,
});
