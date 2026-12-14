import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Field } from "@/components/form-field";
import { Pill } from "@/components/order-status";
import { card, pageTitle, table, tableWrap, td, textLink, th } from "@/components/ui-classes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateTime, formatEGP, searchTransactions } from "@/lib/ofos-logic";
import { useOfos } from "@/lib/ofos-store";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/admin/transactions")({
  validateSearch: (search: Record<string, unknown>): { from?: string; to?: string } => {
    const from = search["from"];
    const to = search["to"];
    return {
      ...(typeof from === "string" && from !== "" ? { from } : {}),
      ...(typeof to === "string" && to !== "" ? { to } : {}),
    };
  },
  head: () => pageMeta("Transactions", "Previous OFOS payments with date search and the total amount."),
  component: TransactionsPage,
});

function TransactionsPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const s = useOfos();
  const [from, setFrom] = useState(search.from ?? "");
  const [to, setTo] = useState(search.to ?? "");
  const result = searchTransactions(s.payments, search.from, search.to);
  const filtered = Boolean(search.from || search.to);

  function submit(e: FormEvent) {
    e.preventDefault();
    void navigate({ to: ".", search: { ...(from ? { from } : {}), ...(to ? { to } : {}) } });
  }

  return (
    <div>
      <h1 className={pageTitle}>Transactions</h1>
      <p className="mt-1 text-muted-foreground">Search payments by one date or by a date range.</p>

      <form onSubmit={submit} className={`${card} mt-6 grid gap-4 p-5 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end`}>
        <Field id="from" label="From date">
          <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field id="to" label="To date">
          <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
        <Button type="submit">Search</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setFrom("");
            setTo("");
            void navigate({ to: ".", search: {} });
          }}
        >
          Reset
        </Button>
      </form>

      {!result.ok ? (
        <p role="alert" className="mt-5 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {result.error}
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium text-muted-foreground">
                {filtered ? "Total amount for this search" : "Total amount of all transactions"}
              </p>
              <p className="mt-1 font-display text-4xl font-semibold text-primary">{formatEGP(result.total)}</p>
            </div>
            <div className={`${card} p-5`}>
              <p className="text-sm font-medium text-muted-foreground">Transactions found</p>
              <p className="mt-1 font-display text-4xl font-semibold">{result.payments.length}</p>
            </div>
          </div>

          <div className={`${tableWrap} mt-5`}>
            <table className={`${table} min-w-[760px]`}>
              <thead>
                <tr>
                  <th className={th}>ID</th>
                  <th className={th}>Payment date</th>
                  <th className={th}>Order</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Method</th>
                  <th className={th}>Reference</th>
                  <th className={th}>Status</th>
                  <th className={`${th} text-right`}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {result.payments.map((p) => {
                  const order = s.orders.find((o) => o.id === p.orderId);
                  return (
                    <tr key={p.id}>
                      <td className={`${td} text-muted-foreground`}>{p.id}</td>
                      <td className={`${td} whitespace-nowrap`}>{formatDateTime(p.paymentDate)}</td>
                      <td className={td}>
                        <Link to="/admin/orders/$id" params={{ id: String(p.orderId) }} className={textLink}>
                          #{p.orderId}
                        </Link>
                      </td>
                      <td className={td}>{s.accounts.find((a) => a.id === order?.customerId)?.fullName ?? "—"}</td>
                      <td className={`${td} whitespace-nowrap`}>{p.paymentMethod}</td>
                      <td className={`${td} whitespace-nowrap text-muted-foreground`}>{p.transactionRef}</td>
                      <td className={td}>
                        <Pill tone="success">{p.paymentStatus}</Pill>
                      </td>
                      <td className={`${td} text-right font-semibold whitespace-nowrap`}>{formatEGP(p.amount)}</td>
                    </tr>
                  );
                })}
                {result.payments.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-muted-foreground">
                      No transactions found for these dates.
                    </td>
                  </tr>
                ) : null}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={7} className="px-4 py-3 text-right font-semibold">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right text-lg font-semibold whitespace-nowrap text-primary">
                    {formatEGP(result.total)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
