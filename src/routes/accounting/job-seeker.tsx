import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/accounting/job-seeker")({
  beforeLoad: () => {
    throw redirect({ to: "/accounting/candidate" });
  },
});
