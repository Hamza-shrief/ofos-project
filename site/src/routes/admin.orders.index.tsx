import { createFileRoute, Link } from "@tanstack/react-router";

import { StatusBadge } from "@/components/order-status";
import { pageTitle, table, tableWrap, td, textLink, th } from "@/components/ui-classes";
import { formatDateTime, formatEGP } from "@/lib/ofos-logic";
import { useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/orders/")({
  validateSearch: (search: Record<string, unknown>): { view?: "current" } =>
    search["view"] === "current" ? { view: "current" } : {},
  head: () => pageMeta("Orders", "All OFOS orders and the current orders that are not yet delivered."),
  component: AdminOrdersPage,
});

const tab = "rounded-full border px-4 py-2 text-sm font-medium transition-colors";
const tabOn = "border-primary bg-primary text-primary-foreground";
const tabOff = "bg-card hover:bg-secondary";

function AdminOrdersPage() {
  const { view } = Route.useSearch();
  const s = useOfos();
  const all = [...s.orders].sort((a, b) => b.id - a.id);
  const current = all.filter((o) => o.status !== "Delivered");
  const orders = view === "current" ? current : all;

  return (
    <div>
      <h1 className={pageTitle}>Orders</h1>
      <p className="mt-1 text-muted-foreground">Current orders (not yet delivered) are highlighted.</p>
      <nav aria-label="Order views" className="mt-5 flex flex-wrap gap-2">
        <Link to="/admin/orders" className={cn(tab, view ? tabOff : tabOn)}>
          All orders ({all.length})
        </Link>
        <Link to="/admin/orders" search={{ view: "current" }} className={cn(tab, view ? tabOn : tabOff)}>
          Current orders ({current.length})
        </Link>
      </nav>

      <div className={`${tableWrap} mt-5`}>
        <table className={`${table} min-w-[760px]`}>
          <thead>
            <tr>
              <th className={th}>Order no.</th>
              <th className={th}>Date</th>
              <th className={th}>Customer</th>
              <th className={th}>Items</th>
              <th className={`${th} text-right`}>Total</th>
              <th className={th}>Status</th>
              <th className={th}>
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className={o.status === "Delivered" ? "" : "bg-accent/35"}>
                <td className={`${td} font-semibold`}>#{o.id}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDateTime(o.orderDate)}</td>
                <td className={td}>{s.accounts.find((a) => a.id === o.customerId)?.fullName ?? "—"}</td>
                <td className={td}>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</td>
                <td className={`${td} text-right font-semibold whitespace-nowrap`}>{formatEGP(o.totalAmount)}</td>
                <td className={td}>
                  <StatusBadge status={o.status} />
                </td>
                <td className={`${td} text-right whitespace-nowrap`}>
                  <Link to="/admin/orders/$id" params={{ id: String(o.id) }} className={textLink}>
                    Details / status
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                  No orders to show.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
