import { createFileRoute } from "@tanstack/react-router";

import { FoodForm } from "@/components/food-form";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/foods/new")({
  head: () => pageMeta("Add Food Item", "Add a new food item to the OFOS menu."),
  component: () => <FoodForm />,
});
