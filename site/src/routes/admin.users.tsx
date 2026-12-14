import { createFileRoute } from "@tanstack/react-router";

import { pageTitle, table, tableWrap, td, th } from "@/components/ui-classes";
import { formatDateTime } from "@/lib/ofos-logic";
import { useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/users")({
  head: () => pageMeta("Registered Users", "Registration details of OFOS customers."),
  component: UsersPage,
});

function UsersPage() {
  const s = useOfos();
  const customers = s.accounts.filter((a) => a.role === "customer");

  return (
    <div>
      <h1 className={pageTitle}>Registered Users</h1>
      <p className="mt-1 text-muted-foreground">
        Information given at registration. Passwords are never shown.
      </p>
      <div className={`${tableWrap} mt-6`}>
        <table className={`${table} min-w-[760px]`}>
          <thead>
            <tr>
              <th className={th}>ID</th>
              <th className={th}>Full name</th>
              <th className={th}>Email</th>
              <th className={th}>Phone</th>
              <th className={th}>Delivery address</th>
              <th className={th}>Registered</th>
              <th className={`${th} text-right`}>Orders</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td className={`${td} text-muted-foreground`}>{c.id}</td>
                <td className={`${td} font-semibold`}>{c.fullName}</td>
                <td className={td}>{c.email}</td>
                <td className={`${td} whitespace-nowrap`}>{c.phone}</td>
                <td className={td}>{c.address}</td>
                <td className={`${td} whitespace-nowrap`}>{formatDateTime(c.registeredAt)}</td>
                <td className={`${td} text-right`}>{s.orders.filter((o) => o.customerId === c.id).length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
