import { createFileRoute } from "@tanstack/react-router";
import { Building2 } from "lucide-react";
import { EmployerRequirementForm } from "@/components/accounting/employer-requirement-form";

export const Route = createFileRoute("/accounting/employer")({
  head: () => ({
    meta: [
      { title: "Looking to Hire an Accountant — Employer Requirements | Surat Support" },
      { 
        name: "description", 
        content: "Fill in your company requirements to hire verified accountants, Tally operators, and finance professionals in Surat Business Hub." 
      },
      { property: "og:title", content: "Looking to Hire an Accountant — Employer Requirements | Surat Support" },
      { property: "og:description", content: "Fill in your company requirements to hire verified accountants, Tally operators, and finance professionals in Surat Business Hub." },
    ],
  }),
  component: EmployerPage,
});

function EmployerPage() {
  return (
    <div>
      <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-border">
        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">
            2. Hire An Accountant Form (Companies / Employers)
          </h2>
          <p className="text-xs text-muted-foreground">
            Fill in your company requirement to hire an accountant.
          </p>
        </div>
      </div>

      <EmployerRequirementForm />
    </div>
  );
}
