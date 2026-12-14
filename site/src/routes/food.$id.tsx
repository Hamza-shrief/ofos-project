import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { ErrorPage } from "@/components/error-page";
import { Field } from "@/components/form-field";
import { card, textLink } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAddToCart } from "@/components/use-add-to-cart";
import { formatEGP, MAX_QUANTITY } from "@/lib/ofos-logic";
import { currentUser, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/food/$id")({
  head: () => pageMeta("Food details", "Photo, ingredients, price and category of an OFOS menu item."),
  component: FoodDetailPage,
});

function FoodDetailPage() {
  const { id } = Route.useParams();
  const state = useOfos();
  const user = currentUser(state);
  const add = useAddToCart();
  const [quantity, setQuantity] = useState("1");

  const food = state.foods.find((f) => String(f.id) === id);
  // BR-2: disabled or deleted items do not exist for customers.
  if (!food || food.isDeleted || (!food.isAvailable && user?.role !== "admin")) return <ErrorPage code={404} />;
  const category = state.categories.find((c) => c.id === food.categoryId);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (food) add(food.id, quantity);
  }

  return (
    <div>
      <Link to="/menu" className={textLink}>
        ← Back to the menu
      </Link>
      <article className={`${card} mt-4 grid overflow-hidden md:grid-cols-2`}>
        <img src={food.photo} alt={food.name} width={800} height={600} className="aspect-[4/3] h-full w-full bg-muted object-cover" />
        <div className="flex flex-col p-6 sm:p-8">
          {category ? (
            <Link
              to="/menu"
              search={{ category: category.id }}
              className="self-start rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wide text-accent-foreground"
            >
              {category.name}
            </Link>
          ) : null}
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{food.name}</h1>
          <p className="mt-2 text-2xl font-semibold text-primary">{formatEGP(food.price)}</p>
          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Description / ingredients
          </h2>
          <p className="mt-1 leading-relaxed">{food.description}</p>

          {!food.isAvailable ? (
            <p className="mt-6 rounded-lg bg-muted px-4 py-3 text-sm font-medium text-muted-foreground">
              This item is disabled and hidden from customers.
            </p>
          ) : user?.role === "admin" ? null : (
            <form onSubmit={submit} noValidate className="mt-8 flex flex-wrap items-end gap-3">
              <div className="w-28">
                <Field id="quantity" label="Quantity">
                  <Input
                    id="quantity"
                    type="number"
                    min={1}
                    max={MAX_QUANTITY}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </Field>
              </div>
              <Button type="submit" size="lg">
                Add to Cart
              </Button>
            </form>
          )}
        </div>
      </article>
    </div>
  );
}
