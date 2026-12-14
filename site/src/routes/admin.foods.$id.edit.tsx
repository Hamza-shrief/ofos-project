import { createFileRoute } from "@tanstack/react-router";

import { ErrorPage } from "@/components/error-page";
import { FoodForm } from "@/components/food-form";
import { useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/foods/$id/edit")({
  head: () => pageMeta("Edit Food Item", "Edit an OFOS food item."),
  component: EditFoodPage,
});

function EditFoodPage() {
  const { id } = Route.useParams();
  const food = useOfos().foods.find((f) => String(f.id) === id && !f.isDeleted);
  if (!food) return <ErrorPage code={404} />;
  return <FoodForm key={food.id} food={food} />;
}
