import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/accounting/")({
  beforeLoad: ({ search }) => {
    const tab = (search as any)?.tab || (search as any)?.type;
    if (tab === "employer" || tab === "hire" || tab === "hire-accountant" || tab === "company") {
      throw redirect({ to: "/accounting/employer" });
    }
    throw redirect({ to: "/accounting/candidate" });
  },
});
