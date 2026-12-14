import { createFileRoute, redirect } from "@tanstack/react-router";

// The home address opens the menu, as in the SRS (the menu is the customer home page).
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/menu" });
  },
});
