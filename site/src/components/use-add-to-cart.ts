import { useNavigate } from "@tanstack/react-router";

import { flash, flashNext } from "@/lib/flash";
import { addToCart, useCurrentUser } from "@/lib/ofos-store";

/** FR-U-8: adding to the cart needs a logged-in customer; visitors go to the login page. */
export function useAddToCart() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  return (foodId: number, quantity: unknown) => {
    if (!user) {
      flashNext("warning", "Please log in to add items to your cart.");
      void navigate({ to: "/login" });
      return;
    }
    const result = addToCart(foodId, quantity);
    flash(result.ok ? "success" : "error", result.message);
  };
}
