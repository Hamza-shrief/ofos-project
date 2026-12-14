import { createFileRoute, Link } from "@tanstack/react-router";
import { ClipboardList, CreditCard, Users, UtensilsCrossed } from "lucide-react";

import { StatusBadge } from "@/components/order-status";
import { card, pageTitle, table, tableWrap, td, textLink, th } from "@/components/ui-classes";
import { formatDateTime, formatEGP } from "@/lib/ofos-logic";
import { useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/")({
  head: () => pageMeta("Admin Dashboard", "OFOS administration: food items, orders, transactions and users."),
  component: DashboardPage,
});

function DashboardPage() {
  const s = useOfos();
  const foods = s.foods.filter((f) => !f.isDeleted);
  const current = s.orders.filter((o) => o.status !== "Delivered");
  const revenue = s.payments.filter((p) => p.paymentStatus === "Paid").reduce((n, p) => n + p.amount, 0);
  const customers = s.accounts.filter((a) => a.role === "customer");
  const recent = [...s.orders].sort((a, b) => b.id - a.id).slice(0, 5);

  const tiles = [
    { to: "/admin/foods", icon: UtensilsCrossed, label: "Food items", value: String(foods.length), note: `${foods.filter((f) => f.isAvailable).length} enabled`, action: "Manage food items" },
    { to: "/admin/orders", icon: ClipboardList, label: "Current orders", value: String(current.length), note: `${s.orders.length} orders in total`, action: "Manage orders" },
    { to: "/admin/transactions", icon: CreditCard, label: "Total payments", value: formatEGP(revenue), note: `${s.payments.length} transactions`, action: "View transactions" },
    { to: "/admin/users", icon: Users, label: "Registered users", value: String(customers.length), note: "Customers", action: "View users" },
  ] as const;

  return (
    <div>
      <h1 className={pageTitle}>Admin Dashboard</h1>
      <p className="mt-1 text-muted-foreground">Manage the menu, follow orders and review payments.</p>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.to} className={`${card} flex flex-col p-5`}>
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-primary">
                <t.icon className="size-5" />
              </span>
              <p className="text-sm font-medium text-muted-foreground">{t.label}</p>
            </div>
            <p className="mt-4 font-display text-3xl font-semibold">{t.value}</p>
            <p className="text-sm text-muted-foreground">{t.note}</p>
            <Link to={t.to} className={`${textLink} mt-4 text-sm`}>
              {t.action} →
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex items-end justify-between gap-3">
        <h2 className="text-2xl font-semibold">Recent orders</h2>
        <Link to="/admin/orders" className={`${textLink} text-sm`}>
          All orders →
        </Link>
      </div>
      <div className={`${tableWrap} mt-4`}>
        <table className={table}>
          <thead>
            <tr>
              <th className={th}>Order no.</th>
              <th className={th}>Date</th>
              <th className={th}>Customer</th>
              <th className={`${th} text-right`}>Total</th>
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((o) => (
              <tr key={o.id}>
                <td className={td}>
                  <Link to="/admin/orders/$id" params={{ id: String(o.id) }} className={textLink}>
                    #{o.id}
                  </Link>
                </td>
                <td className={`${td} whitespace-nowrap`}>{formatDateTime(o.orderDate)}</td>
                <td className={td}>{s.accounts.find((a) => a.id === o.customerId)?.fullName ?? "—"}</td>
                <td className={`${td} text-right font-semibold whitespace-nowrap`}>{formatEGP(o.totalAmount)}</td>
                <td className={td}>
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
