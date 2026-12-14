import { createFileRoute, Link } from "@tanstack/react-router";

import { RequireRole } from "@/components/guards";
import { StatusBadge, Pill } from "@/components/order-status";
import { card, pageTitle, table, tableWrap, td, textLink, th } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatEGP } from "@/lib/ofos-logic";
import { currentUser, useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/orders/")({
  head: () => pageMeta("My Orders", "Your OFOS order history with totals, payment and delivery status."),
  component: () => (
    <RequireRole role="customer">
      <OrdersPage />
    </RequireRole>
  ),
});

function OrdersPage() {
  const state = useOfos();
  const user = currentUser(state);
  // BR-7: only the customer's own orders.
  const orders = state.orders.filter((o) => o.customerId === user?.id).sort((a, b) => b.id - a.id);

  return (
    <div>
      <h1 className={pageTitle}>My Orders</h1>
      {orders.length === 0 ? (
        <div className={`${card} mt-6 p-10 text-center`}>
          <p className="text-muted-foreground">No orders yet.</p>
          <Button asChild className="mt-5">
            <Link to="/menu">Browse the menu</Link>
          </Button>
        </div>
      ) : (
        <div className={`${tableWrap} mt-6`}>
          <table className={table}>
            <thead>
              <tr>
                <th className={th}>Order no.</th>
                <th className={th}>Date</th>
                <th className={th}>Items</th>
                <th className={`${th} text-right`}>Total</th>
                <th className={th}>Payment</th>
                <th className={th}>Status</th>
                <th className={th}>
                  <span className="sr-only">Open</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const payment = state.payments.find((p) => p.orderId === o.id);
                return (
                  <tr key={o.id}>
                    <td className={`${td} font-semibold`}>#{o.id}</td>
                    <td className={`${td} whitespace-nowrap`}>{formatDateTime(o.orderDate)}</td>
                    <td className={td}>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</td>
                    <td className={`${td} text-right font-semibold whitespace-nowrap`}>{formatEGP(o.totalAmount)}</td>
                    <td className={td}>
                      <Pill tone={payment?.paymentStatus === "Paid" ? "success" : "muted"}>
                        {payment?.paymentStatus ?? "—"}
                      </Pill>
                    </td>
                    <td className={td}>
                      <StatusBadge status={o.status} />
                    </td>
                    <td className={`${td} text-right whitespace-nowrap`}>
                      <Link to="/orders/$id" params={{ id: String(o.id) }} className={textLink}>
                        View / track
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
