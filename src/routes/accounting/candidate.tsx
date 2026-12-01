import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { CandidateRegistrationForm } from "@/components/accounting/candidate-registration-form";

export const Route = createFileRoute("/accounting/candidate")({
  head: () => ({
    meta: [
      { title: "Looking for an Accounting Job — Candidate Registration | Surat Support" },
      { 
        name: "description", 
        content: "Fill in your complete profile details to apply for accounting and Tally jobs in Surat Business Hub & Surat." 
      },
      { property: "og:title", content: "Looking for an Accounting Job — Candidate Registration | Surat Support" },
      { property: "og:description", content: "Fill in your complete profile details to apply for accounting and Tally jobs in Surat Business Hub & Surat." },
    ],
  }),
  component: CandidatePage,
});

function CandidatePage() {
  return (
    <div>
      <div className="flex items-center gap-2.5 pb-4 mb-6 border-b border-border">
        <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">
            1. Accountant / Job Seeker Registration Form
          </h2>
          <p className="text-xs text-muted-foreground">
            Fill in your complete profile details to apply for accounting jobs in Surat Business Hub.
          </p>
        </div>
      </div>

      <CandidateRegistrationForm />
    </div>
  );
}
