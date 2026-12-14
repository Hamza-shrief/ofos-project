import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2 } from "lucide-react";

import { RequireRole } from "@/components/guards";
import { card, pageTitle, table, tableWrap, td, th } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { flash } from "@/lib/flash";
import { formatEGP, MAX_QUANTITY } from "@/lib/ofos-logic";
import { cartLines, cartTotal, currentUser, removeFromCart, setCartQuantity, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/cart")({
  head: () => pageMeta("Cart", "Review your OFOS cart, change quantities and continue to checkout."),
  component: () => (
    <RequireRole role="customer">
      <CartPage />
    </RequireRole>
  ),
});

function CartPage() {
  const state = useOfos();
  const user = currentUser(state);
  const lines = user ? cartLines(state, user.id) : [];
  const total = cartTotal(lines);

  function change(foodId: number, quantity: number) {
    const result = setCartQuantity(foodId, quantity);
    if (!result.ok) flash("error", result.message);
    else flash("success", "Cart updated.");
  }

  return (
    <div>
      <h1 className={pageTitle}>Your Cart</h1>
      {lines.length === 0 ? (
        <div className={`${card} mt-6 p-10 text-center`}>
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Button asChild className="mt-5">
            <Link to="/menu">Browse the menu</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className={tableWrap}>
            <table className={table}>
              <thead>
                <tr>
                  <th className={th}>Item</th>
                  <th className={th}>Unit price</th>
                  <th className={th}>Quantity</th>
                  <th className={`${th} text-right`}>Subtotal</th>
                  <th className={th}>
                    <span className="sr-only">Remove</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.food.id}>
                    <td className={td}>
                      <Link to="/food/$id" params={{ id: String(l.food.id) }} className="flex items-center gap-3">
                        <img src={l.food.photo} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-md bg-muted object-cover" />
                        <span className="font-semibold">{l.food.name}</span>
                      </Link>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{formatEGP(l.food.price)}</td>
                    <td className={td}>
                      <div className="inline-flex items-center rounded-lg border">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${l.food.name}`}
                          disabled={l.quantity <= 1}
                          onClick={() => change(l.food.id, l.quantity - 1)}
                          className="p-2 hover:bg-secondary disabled:opacity-40"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="w-9 text-center font-semibold" aria-label={`Quantity of ${l.food.name}`}>
                          {l.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${l.food.name}`}
                          disabled={l.quantity >= MAX_QUANTITY}
                          onClick={() => change(l.food.id, l.quantity + 1)}
                          className="p-2 hover:bg-secondary disabled:opacity-40"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                    </td>
                    <td className={`${td} text-right font-semibold whitespace-nowrap`}>{formatEGP(l.subtotal)}</td>
                    <td className={`${td} text-right`}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          removeFromCart(l.food.id);
                          flash("success", `${l.food.name} removed from your cart.`);
                        }}
                      >
                        <Trash2 className="size-4" />
                        Remove
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <aside className={`${card} h-fit p-6`}>
            <h2 className="text-xl font-semibold">Order summary</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd>{lines.reduce((n, l) => n + l.quantity, 0)}</dd>
              </div>
              <div className="flex justify-between border-t pt-3 text-lg font-semibold">
                <dt>Total</dt>
                <dd className="text-primary">{formatEGP(total)}</dd>
              </div>
            </dl>
            <Button asChild size="lg" className="mt-6 w-full">
              <Link to="/checkout">Proceed to Checkout</Link>
            </Button>
            <Button asChild variant="outline" className="mt-2 w-full">
              <Link to="/menu">Continue shopping</Link>
            </Button>
          </aside>
        </div>
      )}
    </div>
  );
}
