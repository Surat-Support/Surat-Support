import { createFileRoute, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { isAuthenticated } from "../lib/admin-auth";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const isAuth = isAuthenticated();
    const isLoginPage = location.pathname === "/admin/login";

    if (!isAuth && !isLoginPage) {
      // Redirect to login if not authenticated
      navigate({ to: "/admin/login", replace: true });
    } else if (isAuth && isLoginPage) {
      // Redirect to main admin dashboard if already logged in and hitting login page
      navigate({ to: "/admin", replace: true });
    }
    setChecking(false);
  }, [location.pathname, navigate]);

  if (checking) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#090b11]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-accent border-t-transparent" />
          <p className="text-sm font-medium text-muted-foreground animate-pulse">Securing session...</p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
