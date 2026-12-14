import { useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { ErrorPage } from "@/components/error-page";
import { flashNext } from "@/lib/flash";
import { useCurrentUser } from "@/lib/ofos-store";
import type { Role } from "@/lib/ofos-types";

/** Visitors are sent to the login page; a signed-in user with the wrong role gets 403. */
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const signedOut = user === null;

  useEffect(() => {
    if (signedOut) {
      flashNext("warning", "Please log in to continue.");
      void navigate({ to: "/login" });
    }
  }, [signedOut, navigate]);

  if (!user) return null;
  if (user.role !== role) return <ErrorPage code={403} />;
  return <>{children}</>;
}
