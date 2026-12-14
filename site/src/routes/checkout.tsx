import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Field } from "@/components/form-field";
import { RequireRole } from "@/components/guards";
import { card, pageTitle } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { clearFlash, flashNext } from "@/lib/flash";
import { formatEGP } from "@/lib/ofos-logic";
import { cartLines, cartTotal, currentUser, placeOrder, useOfos } from "@/lib/ofos-store";
import type { FieldErrors } from "@/lib/ofos-types";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/checkout")({
  head: () => pageMeta("Checkout", "Confirm your delivery address and pay for your OFOS order online."),
  component: () => (
    <RequireRole role="customer">
      <CheckoutPage />
    </RequireRole>
  ),
});

function CheckoutPage() {
  const state = useOfos();
  const user = currentUser(state);
  const navigate = useNavigate();
  const lines = user ? cartLines(state, user.id) : [];
  const total = cartTotal(lines);
  const placed = useRef(false);

  const [address, setAddress] = useState(user?.address ?? "");
  const [card_, setCard] = useState({ holder: user?.fullName ?? "", number: "", expiry: "", cvv: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [declined, setDeclined] = useState("");

  const isEmpty = lines.length === 0;
  useEffect(() => {
    if (isEmpty && !placed.current) {
      flashNext("warning", "Your cart is empty. Add items before checkout.");
      void navigate({ to: "/cart" });
    }
  }, [isEmpty, navigate]);

  function submit(e: FormEvent) {
    e.preventDefault();
    clearFlash();
    setDeclined("");
    setErrors({});
    placed.current = true;
    const result = placeOrder(address, card_);
    if (result.ok) {
      flashNext("success", `Payment approved. Your order number is #${result.orderId}.`);
      void navigate({ to: "/orders/$id", params: { id: String(result.orderId) } });
      return;
    }
    placed.current = false;
    if (result.reason === "validation") {
      setErrors(result.errors);
      setDeclined("Please correct the highlighted fields. No payment was made.");
    } else setDeclined(result.message);
  }

  if (isEmpty) return null;

  const formatNumber = (v: string) =>
    v
      .replace(/\D/g, "")
      .slice(0, 16)
      .replace(/(.{4})(?=.)/g, "$1 ");

  return (
    <div>
      <h1 className={pageTitle}>Checkout</h1>
      {declined ? (
        <div role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {declined}
        </div>
      ) : null}
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <form onSubmit={submit} noValidate className={`${card} space-y-6 p-6 sm:p-8`}>
          <section>
            <h2 className="text-xl font-semibold">Delivery</h2>
            <div className="mt-3">
              <Field id="address" label="Delivery address" error={errors["address"]}>
                <Textarea id="address" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-2 text-xl font-semibold">
              <Lock className="size-4 text-muted-foreground" /> Online payment
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Card details are sent to the payment gateway only and are never stored by OFOS.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Field id="holder" label="Name on card" error={errors["holder"]}>
                  <Input id="holder" value={card_.holder} onChange={(e) => setCard({ ...card_, holder: e.target.value })} autoComplete="cc-name" />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field id="number" label="Card number" error={errors["number"]}>
                  <Input
                    id="number"
                    inputMode="numeric"
                    placeholder="4242 4242 4242 4242"
                    value={card_.number}
                    onChange={(e) => setCard({ ...card_, number: formatNumber(e.target.value) })}
                    autoComplete="cc-number"
                  />
                </Field>
              </div>
              <Field id="expiry" label="Expiry (MM/YY)" error={errors["expiry"]}>
                <Input id="expiry" placeholder="12/28" value={card_.expiry} onChange={(e) => setCard({ ...card_, expiry: e.target.value })} autoComplete="cc-exp" />
              </Field>
              <Field id="cvv" label="CVV" error={errors["cvv"]}>
                <Input id="cvv" type="password" inputMode="numeric" maxLength={3} placeholder="123" value={card_.cvv} onChange={(e) => setCard({ ...card_, cvv: e.target.value })} autoComplete="cc-csc" />
              </Field>
            </div>
          </section>

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="submit" size="lg" className="flex-1">
              Place Order · Pay {formatEGP(total)}
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/cart">Cancel</Link>
            </Button>
          </div>
        </form>

        <aside className="space-y-4">
          <div className={`${card} p-6`}>
            <h2 className="text-xl font-semibold">Order summary</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {lines.map((l) => (
                <li key={l.food.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                  <span className="min-w-0">
                    {l.food.name} <span className="text-muted-foreground">× {l.quantity}</span>
                  </span>
                  <span className="font-medium">{formatEGP(l.subtotal)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex justify-between border-t pt-3 text-lg font-semibold">
              <span>Total</span>
              <span className="text-primary">{formatEGP(total)}</span>
            </p>
          </div>
          <div className="rounded-xl border border-dashed bg-secondary/60 p-5 text-sm">
            <h2 className="text-base font-semibold">Test cards</h2>
            <p className="mt-2 text-muted-foreground">
              <span className="font-semibold text-foreground">4242 4242 4242 4242</span> — approved
            </p>
            <p className="text-muted-foreground">
              <span className="font-semibold text-foreground">4000 0000 0000 0002</span> — declined
            </p>
            <p className="mt-2 text-muted-foreground">Any future expiry (MM/YY) and a 3-digit CVV.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
