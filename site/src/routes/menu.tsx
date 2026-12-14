import { createFileRoute, Link } from "@tanstack/react-router";

import { card } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { useAddToCart } from "@/components/use-add-to-cart";
import { formatEGP } from "@/lib/ofos-logic";
import { currentUser, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/menu")({
  validateSearch: (search: Record<string, unknown>): { category?: number } => {
    const id = Number(search["category"]);
    return Number.isInteger(id) && id > 0 ? { category: id } : {};
  },
  head: () => pageMeta("Menu", "Browse the OFOS menu by category and order online. Prices in EGP."),
  component: MenuPage,
});

const chip = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";

function MenuPage() {
  const { category } = Route.useSearch();
  const state = useOfos();
  const user = currentUser(state);
  const add = useAddToCart();

  const available = state.foods.filter((f) => f.isAvailable && !f.isDeleted);
  const groups = state.categories
    .filter((c) => (category ? c.id === category : true))
    .map((c) => ({ category: c, items: available.filter((f) => f.categoryId === c.id) }))
    .filter((g) => category || g.items.length > 0);
  const empty = groups.every((g) => g.items.length === 0);

  return (
    <div>
      <section className="rounded-2xl bg-nav px-6 py-8 text-nav-foreground sm:px-10 sm:py-10">
        <p className="text-sm font-medium uppercase tracking-widest text-nav-foreground/60">
          {user ? `Welcome, ${user.fullName}` : "Welcome to OFOS"}
        </p>
        <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">Our Menu</h1>
        <p className="mt-2 max-w-xl text-nav-foreground/75">
          Freshly prepared food delivered to your door. Choose a category, add to your cart and pay online.
        </p>
      </section>

      <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/menu"
          className={cn(chip, category ? "bg-card hover:bg-secondary" : "border-primary bg-primary text-primary-foreground")}
        >
          All
        </Link>
        {state.categories.map((c) => (
          <Link
            key={c.id}
            to="/menu"
            search={{ category: c.id }}
            className={cn(
              chip,
              category === c.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary",
            )}
          >
            {c.name}
          </Link>
        ))}
      </nav>

      {empty ? (
        <p className={`${card} mt-8 p-10 text-center text-muted-foreground`}>No food items available.</p>
      ) : (
        groups.map((g) => (
          <section key={g.category.id} className="mt-10">
            <h2 className="border-b pb-2 text-2xl font-semibold">{g.category.name}</h2>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((f, i) => (
                <li key={f.id} className={`${card} flex flex-col overflow-hidden`}>
                  <Link to="/food/$id" params={{ id: String(f.id) }} className="block">
                    <img
                      src={f.photo}
                      alt={f.name}
                      width={640}
                      height={480}
                      loading={i < 3 && g === groups[0] ? "eager" : "lazy"}
                      className="aspect-[4/3] w-full bg-muted object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                      <h3 className="min-w-0 text-lg font-semibold">{f.name}</h3>
                      <p className="shrink-0 font-semibold text-primary">{formatEGP(f.price)}</p>
                    </div>
                    <p className="mt-1 line-clamp-2 flex-1 text-sm text-muted-foreground">{f.description}</p>
                    <div className="mt-4 flex gap-2">
                      <Button asChild variant="outline" className="flex-1">
                        <Link to="/food/$id" params={{ id: String(f.id) }}>
                          Details
                        </Link>
                      </Button>
                      {user?.role === "admin" ? null : (
                        <Button className="flex-1" onClick={() => add(f.id, 1)}>
                          Add to Cart
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
