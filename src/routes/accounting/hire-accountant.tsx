import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/accounting/hire-accountant")({
  beforeLoad: () => {
    throw redirect({ to: "/accounting/employer" });
  },
});
