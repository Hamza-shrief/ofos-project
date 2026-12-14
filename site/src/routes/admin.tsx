import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireRole } from "@/components/guards";

// Every /admin page: visitors go to the login page, customers get 403 (FR-A-1, NFR-4).
export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: () => (
    <RequireRole role="admin">
      <Outlet />
    </RequireRole>
  ),
});
